/**
 * Runs learners' Rust and checks it: the part shared by the app (RustRuntime.ts, with Web Workers)
 * and the content checker (scripts/content-check/RustEngine.mjs, in Node), so a check runs the same
 * way everywhere. Imports name their file in full, so Node can load this file directly.
 *
 * Rust itself finds most mistakes when it compiles, and stops the program at the others: an index
 * outside a list, a number that gets too large, a double borrow of a RefCell. Code marked `unsafe`
 * would switch that off, so it is an error here.
 *
 * A challenge's test is one JSON object, written by scripts/rust-curriculum/builders.mjs (RustTest).
 */
import type { RuntimeAssertionTest } from '../../curriculum/content/types.ts'
import { filesOf, type SourceFile } from '../c/cFiles.ts'
import { compareLines, trimmedLines, type CTestLine } from '../c/cHarness.ts'
import type { RustOutcome } from './RustCompiler.ts'
import type { RustFailure, RustRun, RustRunOptions } from './rustProgram.ts'

/** What a challenge's test checks. Lines are compared without spaces at their ends. */
export type RustTest =
  /** The program prints exactly these lines. */
  | { prints: string[] }
  /** Run again with other input, or with some of the code swapped, it prints exactly these lines. */
  | { again: { input?: string; swap?: [from: string, to: string][]; prints: string[] } }
  /** The code contains, or doesn't contain, this text; or it matches a regular expression. */
  | { uses: string }
  | { avoids: string }
  | { matches: string }
  /** A Rust expression that is true after the learner's code: `add(2, 3) == 5`. */
  | { expr: string }
  /** A Rust expression that must panic: `half(3)`. */
  | { panics: string }

export interface RustHost {
  compile(sources: SourceFile[], more?: string[]): Promise<RustOutcome>
  execute(program: Uint8Array, options: Pick<RustRunOptions, 'input' | 'test'>): Promise<RustRun>
}

export interface CompileError {
  stage: 'compile'
  message: string
  /** Rust's number for this kind of error, such as E0382. */
  code?: string
  line?: number
  column?: number
  /** What the compiler says next to its marks, such as "value moved here", with the line. */
  labels: { line: number; text: string }[]
  /** What it suggests. */
  help: string[]
}
export type RustError = CompileError | ({ stage: 'run' } & RustFailure)

export interface RustResult {
  output: string
  error: RustError | null
  tests?: CTestLine[]
}

// ---- What the compiler says ----

interface Span {
  file_name: string
  line_start: number
  column_start: number
  is_primary: boolean
  label: string | null
  suggested_replacement: string | null
  expansion: { span: Span } | null
}
interface Diagnostic {
  message: string
  level: string
  code: { code: string } | null
  spans: Span[]
  children: Diagnostic[]
}

/** A place inside a macro such as `println!` belongs to the line that uses it. */
const ownPlace = (span: Span): Span | null => (span.file_name.startsWith('/w/') ? span : span.expansion ? ownPlace(span.expansion.span) : null)

/** The first error. `lastLine`: the code after it isn't the learner's. */
export function firstError(output: string): CompileError | null {
  for (const line of output.split('\n')) {
    if (!line.startsWith('{')) continue
    const found = JSON.parse(line) as Diagnostic
    if (found.level !== 'error' || /^aborting due to/.test(found.message)) continue
    const places = found.spans.flatMap((span) => {
      const place = ownPlace(span)
      return place ? [{ ...place, is_primary: span.is_primary, label: span.label }] : []
    })
    const first = places.find(({ is_primary }) => is_primary) ?? places[0]
    const help = found.children.flatMap(({ level, message, spans }) => {
      if (level !== 'help') return []
      const fix = spans.length === 1 ? spans[0]!.suggested_replacement?.trim() : ''
      return [fix && !message.includes(fix) ? `${message}: \`${fix}\`` : message]
    })
    return {
      stage: 'compile',
      message: found.message,
      ...(found.code ? { code: found.code.code } : {}),
      ...(first ? { line: first.line_start, column: first.column_start } : {}),
      labels: places.flatMap(({ label, line_start }) => (label ? [{ line: line_start, text: label }] : [])),
      help,
    }
  }
  return null
}

// ---- Compiling ----

/** Warnings stay quiet, except for mistakes that a learner should fix. */
const LINTS = ['-Awarnings', '-Dunsafe_code', '-Dunused_must_use', '-Dunconditional_recursion']

/**
 * The tests, in a module of their own after the learner's `main.rs`, so they can use everything in it.
 * The host calls this function instead of `main`.
 */
function testCode(expressions: string[]): string {
  const cases = expressions.map((expression, i) => `            ${i} => { ${expression} }`).join('\n')
  return `
#[allow(warnings, unsafe_code)]
mod codequest_tests {
    use super::*;
    #[unsafe(no_mangle)]
    extern "C" fn codequest_test(test: i32) -> i32 {
        let passed: bool = match test {
${cases}
            _ => false,
        };
        passed as i32
    }
}
`
}

const MAIN = 'main.rs'
type Built = { program: Uint8Array; testsMissing: boolean } | { error: RustError }

function fileProblem(files: SourceFile[]): string | null {
  const names = files.map(({ name }) => name)
  const twice = names.find((name, i) => names.indexOf(name) < i)
  if (twice) return `two files are called ${twice}`
  return names.includes(MAIN) ? null : 'there is no main.rs'
}

async function build(host: RustHost, code: string, expressions: string[] = []): Promise<Built> {
  const files = filesOf(code, MAIN)
  const problem = fileProblem(files)
  if (problem) return { error: { stage: 'compile', message: problem, labels: [], help: [] } }
  if (expressions.length > 0) {
    const { program } = await host.compile(files.map((file) => (file.name === MAIN ? { ...file, code: `${file.code}\n${testCode(expressions)}` } : file)), LINTS)
    if (program) return { program, testsMissing: false }
    // The learner's code by itself, so the message is about their code. When that is fine, the tests
    // don't fit it (a function they ask for isn't there yet).
  }
  const { program, output } = await host.compile(files, LINTS)
  if (program) return { program, testsMissing: expressions.length > 0 }
  return { error: firstError(output) ?? { stage: 'compile', message: output || 'The compiler stopped without a message.', labels: [], help: [] } }
}

// ---- Running ----

const runError = (failure: RustFailure | null): RustError | null => (failure ? { stage: 'run', ...failure } : null)

export async function runRust(host: RustHost, code: string, input = ''): Promise<RustResult> {
  const built = await build(host, code)
  if ('error' in built) return { output: '', error: built.error }
  const { output, failure } = await host.execute(built.program, { input })
  return { output, error: runError(failure) }
}

/** Code without its comments, so a word in a comment doesn't count as using it. A `'` may also begin a lifetime. */
export function withoutComments(code: string): string {
  return code.replace(/r(#*)"[\s\S]*?"\1|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[^']*|[^'\\\n])'|\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/g, (part) => (part.startsWith('/') ? ' ' : part))
}

type Outcome = Pick<CTestLine, 'passed' | 'detail' | 'diff'>

async function runAgain(host: RustHost, code: string, program: Uint8Array, { input = '', swap = [], prints }: Extract<RustTest, { again: object }>['again']): Promise<Outcome> {
  let changed = code
  for (const [from, to] of swap) {
    // Without the starter's value there is nothing to swap, and an answer typed in would pass.
    if (!changed.includes(from)) return { passed: false, detail: `Keep \`${from}\` from the starter code: the check tries other values there.` }
    changed = changed.replace(from, () => to)
  }
  let other = program
  if (changed !== code) {
    const built = await build(host, changed)
    if ('error' in built) return { passed: false, detail: 'The program stopped working when a value in it was changed.' }
    other = built.program
  }
  const { output, failure } = await host.execute(other, { input })
  if (!failure && compareLines(prints, output).passed) return { passed: true }
  const shown = (lines: string[]) => lines.join(' / ') || '(nothing)'
  const when = swap.length > 0 ? `With \`${swap.map(([, to]) => to).join('` and `')}\`` : `With the input \`${input.trim().replace(/\n/g, ' ')}\``
  return { passed: false, detail: `${when}, expected ${shown(prints)} but got ${failure ? 'an error' : shown(trimmedLines(output))}` }
}

/** A challenge's Check. `input` is what the program reads when it runs. */
export async function checkRust(host: RustHost, code: string, input: string, tests: RuntimeAssertionTest[]): Promise<RustResult> {
  const parsed = tests.map((t) => ({ id: t.id, label: t.label, test: JSON.parse(t.assertion) as RustTest }))
  // An expression that should panic gives a value of any type, or none.
  const expressions = parsed.flatMap(({ test }) => ('expr' in test ? [test.expr] : 'panics' in test ? [`let _ = { ${test.panics} }; false`] : []))
  const built = await build(host, code, expressions)
  if ('error' in built) return { output: '', error: built.error }
  const { program, testsMissing } = built
  const main = await host.execute(program, { input })
  const error = runError(main.failure)
  if (error) return { output: main.output, error }

  const source = withoutComments(code)
  const results: CTestLine[] = []
  let expression = 0
  for (const { id, label, test } of parsed) {
    let result: Outcome
    if ('prints' in test) result = compareLines(test.prints, main.output)
    else if ('again' in test) result = await runAgain(host, code, program, test.again)
    else if ('uses' in test) result = { passed: source.includes(test.uses) }
    else if ('avoids' in test) result = { passed: !source.includes(test.avoids) }
    else if ('matches' in test) result = { passed: new RegExp(test.matches).test(source) }
    else if (testsMissing) result = { passed: false, detail: 'The check couldn\'t use your code. Is everything there, with the names and types the challenge asks for?' }
    else {
      const { testPassed, failure } = await host.execute(program, { input: '', test: expression++ })
      const panicked = failure?.kind === 'panic'
      if ('panics' in test) result = panicked ? { passed: true } : { passed: false, detail: failure ? 'Your code stopped with another error here.' : 'Your code should panic here, but it went on.' }
      else result = { passed: testPassed === true, ...(failure ? { detail: `Your code stopped with an error here${panicked ? `: ${failure.message}` : ''}.` } : {}) }
    }
    results.push({ id, label, ...result })
  }
  return { output: main.output, error: null, tests: results }
}
