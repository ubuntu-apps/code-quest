/**
 * Runs learners' C (and C++, with the Dialect of ../cpp/cppDialect.ts) and checks it: the part shared by the app (CRuntime.ts, with Web Workers)
 * and the content checker (scripts/content-check/ClangEngine.mjs, in Node), so a check runs
 * the same way everywhere. Imports name their file in full, so Node can load this file directly.
 *
 * C is compiled by Clang (compiled to WebAssembly), then the program runs. Two things make it
 * kinder than a plain C compiler:
 * - Clang's undefined-behaviour checks are on. A bad pointer, an index outside an array, an
 *   int overflow or a division by zero stops the program and says on which line, where C would
 *   quietly carry on with a wrong value.
 * - Every use of memory is checked, also of memory from `malloc`: see cMemory.ts.
 * - A failed `assert` says what wasn't true, and where.
 * - Warnings that are nearly always bugs (`printf("%d", 2.5)`, a missing `return`, a variable
 *   used before it has a value, `if (x = 5)`, `if (x);`) are errors.
 *
 * A challenge's test is one JSON object, written by scripts/c-curriculum/builders.mjs (CTest).
 */
import type { RuntimeAssertionTest } from '../../curriculum/content/types.ts'
import { fileProblem, filesOf, isHeader, mainFile, withItsHeaders, type SourceFile } from './cFiles.ts'
import { MEMORY_ARGS, MEMORY_DECLARATIONS, MEMORY_MACROS, memorySettings, REPLACED_FUNCTIONS } from './cMemory.ts'

/** What a challenge's test checks. Lines are compared without spaces at their ends. */
export type CTest =
  /** The program prints exactly these lines. */
  | { prints: string[] }
  /** Run again with other input, or with some of the code swapped, it prints exactly these lines. */
  | { again: AgainTest }
  /** The same, but one of the learner's `assert`s must stop it. */
  | { stops: Omit<AgainTest, 'prints'> }
  /** The code contains, or doesn't contain, this text. */
  | { uses: string }
  | { avoids: string }
  /** The code matches a regular expression. */
  | { matches: string }
  /** A C expression that is true after the learner's code, usually a call: `add(2, 3) == 5`. */
  | { expr: string }

interface AgainTest {
  input?: string
  swap?: [from: string, to: string][]
  prints: string[]
}

export interface CompileOptions {
  args: string[]
  /** The compiler's name for the language; C when left out. */
  language?: 'C' | 'CPP'
  /** Link the library of memory checks (cMemory.ts), which `args` make the code call. */
  checked?: boolean
}

export interface Compiled {
  /** The program, or null when it didn't compile. */
  program: Uint8Array | null
  /** What the compiler said, one line each. */
  messages: string[]
}

/** Why a program stopped early. */
export interface CFailure {
  /** One of cMemory.ts's kinds, or `trap`, `stack`, `output`. */
  kind: string
  line?: number
  /** `freed`, `double-free`: the line of the `free`. `leak`: how many blocks are left. */
  other?: number
  /** `assert`: the condition that wasn't true. */
  message?: string
}

export interface Executed {
  output: string
  failure: CFailure | null
  /** What the test chosen with `test` gave. */
  testPassed?: boolean
}

/** What does the work: Web Workers in the app, Node for the content checker. */
export interface CHost {
  compile(files: SourceFile[], options: CompileOptions): Promise<Compiled>
  /** `test` runs that C expression test (its index) instead of `main`. */
  execute(program: Uint8Array, options: { input: string; test?: number }): Promise<Executed>
}

export type CError = { stage: 'compile'; message: string; line?: number; column?: number } | ({ stage: 'run' } & CFailure)

export interface CTestLine {
  id: string
  label: string
  passed: boolean
  detail?: string
  diff?: { expected: string; actual: string; text: boolean }
}

export interface CResult {
  output: string
  error: CError | null
  tests?: CTestLine[]
}

// ---- Compiling ----

/** What differs between C and C++. */
export interface Dialect {
  language: 'C' | 'CPP'
  /** The name of a program that is one file. */
  file: string
  /** The compiler's options for the learner's code by itself, and with the checks. */
  languageArgs: string[]
  programArgs: string[]
  /** The learner's files with what the checks need. Called again without `macros` when that doesn't compile. */
  withChecks(files: SourceFile[], macros: boolean, tests: string): SourceFile[]
  /** Runs one of these expressions instead of `main` when the host asks for one (CQ_TEST). */
  testCode(expressions: string[]): string
}

export const BUG_WARNINGS = ['format', 'return-type', 'uninitialized', 'array-bounds', 'int-conversion', 'incompatible-pointer-types', 'implicit-function-declaration', 'division-by-zero', 'empty-body', 'parentheses', 'sizeof-array-argument', 'sizeof-pointer-div', 'tautological-compare', 'array-compare', 'excess-initializers', 'string-compare', 'multichar', 'fortify-source', 'unterminated-string-initialization', 'return-stack-address', 'unused-value', 'pointer-integer-compare']
export const asErrors = (warnings: string[]) => warnings.flatMap((w) => [`-W${w}`, `-Werror=${w}`])
const LANGUAGE_ARGS = ['-std=gnu17', ...asErrors(BUG_WARNINGS), '-Wno-logical-op-parentheses']
const SANITIZERS = 'null,alignment,object-size,array-bounds,signed-integer-overflow,integer-divide-by-zero,shift-base,shift-exponent,pointer-overflow,vla-bound'
export const CHECK_ARGS = ['-O0', `-fsanitize=${SANITIZERS}`, ...MEMORY_ARGS]

/** The learner's files with what the memory checks need (cMemory.ts), and the tests after the file with
 * `main`. Only headers the code itself includes are used, so a forgotten one is still an error. */
function withChecks(files: SourceFile[], macros: boolean, tests: string): SourceFile[] {
  const source = withoutComments(files.map(({ code }) => code).join('\n'))
  // A function of the learner's own with the name of a library function gets another name.
  const own = REPLACED_FUNCTIONS.filter((name) => new RegExp(`\\b${name}\\s*\\([^;{}()]*\\)\\s*\\{`).test(source))
  const before = (file: SourceFile) => {
    const included = withItsHeaders(file, files)
    const wanted = macros ? MEMORY_MACROS.flatMap(([header, lines]) => (header.test(included) ? [lines] : [])) : []
    return [MEMORY_DECLARATIONS, ...wanted, ...own.flatMap((name) => [`#undef ${name}`, `#define ${name} own_${name}`]), ''].join('\n')
  }
  // Setting a bit field reads its neighbours, which may have no value yet.
  const hasBitFields = /\w\s*:\s*\d+\s*[;,]/.test(source)
  const main = mainFile(files)
  return files.map((file) => {
    if (isHeader(file)) return file
    const after = file === main ? ['#line 1 "codequest.c"', memorySettings(macros, !hasBitFields), tests] : []
    return { ...file, before: before(file), code: [file.code, ...after].join('\n') }
  })
}

/**
 * The C expression tests, run before `main` when the host asks for one (CQ_TEST), so the
 * learner's `main` stays as it is.
 */
function testCode(expressions: string[]): string {
  if (expressions.length === 0) return ''
  return `
#include <string.h>
#include <stdlib.h>
extern void __cq_from_here(void);
extern void __cq_check_leaks(void);
extern char *__cq_getenv(const char *) __asm__("getenv");
_Noreturn extern void __cq_exit(int) __asm__("_Exit");
__attribute__((import_module("codequest"), import_name("result"))) extern void __cq_result(int);
__attribute__((constructor)) static void __cq_tests(void) {
  const char *test = __cq_getenv("CQ_TEST");
  __cq_from_here(); /* The library made some memory for getenv. */
  if (!test) return;
  int passed = 0;
  switch (*test - '0') {
${expressions.map((e, i) => `    case ${i}: passed = !!(${e}); break;`).join('\n')}
  }
  __cq_check_leaks();
  __cq_result(passed);
  __cq_exit(0);
}
`
}

export const C: Dialect = { language: 'C', file: 'main.c', languageArgs: LANGUAGE_ARGS, programArgs: [...LANGUAGE_ARGS, ...CHECK_ARGS], withChecks, testCode }

/**
 * The first error in the compiler's messages, in the learner's own code if there is one there.
 * C++ often finds a mistake inside the library's code; the notes after it say which line of the
 * learner's led there.
 */
export function firstError(messages: string[]): { message: string; line?: number; column?: number } | null {
  let linker: string | null = null
  let library: string | null = null
  for (const text of messages) {
    const own = /^(?:\.\/)?[\w-]+\.(?:c|h|cpp|hpp):(\d+):(\d+): ((?:fatal )?error|note): (.*)$/.exec(text)
    const message = (own?.[4] ?? '').replace(/ \[-W[^\]]*\]$/, '')
    if (own && own[3] !== 'note') return { line: Number(own[1]), column: Number(own[2]), message }
    if (own && library && /requested here|required (?:here|from)/.test(message)) return { line: Number(own[1]), column: Number(own[2]), message: library }
    library ??= /^\/?[^:]*\/[^:]*:\d+:\d+: (?:fatal )?error: (.*)$/.exec(text)?.[1]?.replace(/ \[-W[^\]]*\]$/, '') ?? null
    const problem = /wasm-ld: error: .*?((?:undefined|duplicate) symbol: .*)$/.exec(text)
    if (problem) linker ??= problem[1]!
  }
  const other = library ?? linker
  return other ? { message: other } : null
}

type Built = { program: Uint8Array; testsMissing: boolean } | { error: CError }

async function build(host: CHost, dialect: Dialect, code: string, expressions: string[] = []): Promise<Built> {
  const { language, languageArgs, programArgs } = dialect
  const files = filesOf(code, dialect.file)
  const problem = fileProblem(files)
  if (problem) return { error: { stage: 'compile', ...problem } }
  const compileChecked = (macros: boolean) => host.compile(dialect.withChecks(files, macros, dialect.testCode(expressions)), { args: programArgs, language, checked: true })
  const full = await compileChecked(true)
  if (full.program) return { program: full.program, testsMissing: false }
  // Something is wrong. Compile the learner's code on its own, so the message is about their
  // code (a missing bracket at the end would otherwise be reported in ours).
  const own = await host.compile(files, { args: languageArgs, language })
  if (!own.program) {
    const error = firstError(own.messages) ?? { message: own.messages.join('\n') || 'The compiler stopped without a message.' }
    return { error: { stage: 'compile', ...error } }
  }
  // Their code is fine: the tests don't fit it (a function they ask for isn't there yet).
  if (expressions.length > 0) {
    const plain = await build(host, dialect, code)
    return 'error' in plain ? plain : { ...plain, testsMissing: true }
  }
  // Our lines before the code don't suit it. Without them, only a few messages are less exact.
  const checked = await compileChecked(false)
  if (checked.program) return { program: checked.program, testsMissing: false }
  const message = firstError(checked.messages)?.message ?? 'The code could not be checked.'
  return { error: { stage: 'compile', message } }
}

// ---- Running ----

const hasMain = (code: string) => /\bmain\s*\(/.test(code)

function runError(code: string, failure: CFailure | null): CError | null {
  if (!failure) return null
  if (failure.kind === 'trap' && !hasMain(code)) return { stage: 'compile', message: 'no main function' }
  return { stage: 'run', ...failure }
}

export async function runC(host: CHost, code: string, input = '', dialect = C): Promise<CResult> {
  const built = await build(host, dialect, code)
  if ('error' in built) return { output: '', error: built.error }
  const { output, failure } = await host.execute(built.program, { input })
  return { output, error: runError(code, failure) }
}

export const trimmedLines = (text: string) => {
  const lines = text.split('\n').map((line) => line.replace(/\s+$/, ''))
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop()
  return lines
}

export function compareLines(expected: string[], output: string): Pick<CTestLine, 'passed' | 'diff'> {
  const actual = trimmedLines(output)
  const passed = actual.length === expected.length && actual.every((line, i) => line === expected[i])
  return passed ? { passed } : { passed, diff: { expected: expected.join('\n'), actual: actual.join('\n'), text: true } }
}

/** Code without its comments, so a word in a comment doesn't count as using it. */
export function withoutComments(code: string): string {
  return code.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/g, (part) => (part.startsWith('/') ? ' ' : part))
}

async function runAgain(host: CHost, dialect: Dialect, code: string, program: Uint8Array, { input = '', swap = [], prints }: Omit<AgainTest, 'prints'> & { prints?: string[] }): Promise<Pick<CTestLine, 'passed' | 'detail'>> {
  let changed = code
  for (const [from, to] of swap) {
    // Without the starter's value there is nothing to swap, and an answer typed in would pass.
    if (!changed.includes(from)) return { passed: false, detail: `Keep \`${from}\` from the starter code: the check tries other values there.` }
    changed = changed.replace(from, () => to)
  }
  let other = program
  if (changed !== code) {
    const built = await build(host, dialect, changed)
    if ('error' in built) return { passed: false, detail: 'The program stopped working when a value in it was changed.' }
    other = built.program
  }
  const { output, failure } = await host.execute(other, { input })
  if (prints ? !failure && compareLines(prints, output).passed : failure?.kind === 'assert') return { passed: true }
  const shown = (text: string) => text || '(nothing)'
  const when = swap.length > 0 ? `With \`${swap.map(([, to]) => to).join('` and `')}\`` : `With the input \`${input.trim().replace(/\n/g, ' ')}\``
  if (!prints) return { passed: false, detail: `${when}, an \`assert\` should stop the program, but ${failure ? 'it stopped with another error' : 'it went on'}.` }
  return { passed: false, detail: `${when}, expected ${shown(prints.join(' / '))} but got ${failure ? 'an error' : shown(trimmedLines(output).join(' / '))}` }
}

/** A challenge's Check. `input` is what the program reads when it runs. */
export async function checkC(host: CHost, code: string, input: string, tests: RuntimeAssertionTest[], dialect = C): Promise<CResult> {
  const parsed = tests.map((t) => ({ id: t.id, label: t.label, test: JSON.parse(t.assertion) as CTest }))
  const expressions = parsed.flatMap(({ test }) => ('expr' in test ? [test.expr] : []))
  const built = await build(host, dialect, code, expressions)
  if ('error' in built) return { output: '', error: built.error }
  const { program, testsMissing } = built
  const main = await host.execute(program, { input })
  const error = runError(code, main.failure)
  if (error) return { output: main.output, error }

  const source = withoutComments(code)
  const results: CTestLine[] = []
  let expression = 0
  for (const { id, label, test } of parsed) {
    let result: Pick<CTestLine, 'passed' | 'detail' | 'diff'>
    if ('prints' in test) result = compareLines(test.prints, main.output)
    else if ('again' in test) result = await runAgain(host, dialect, code, program, test.again)
    else if ('stops' in test) result = await runAgain(host, dialect, code, program, test.stops)
    else if ('uses' in test) result = { passed: source.includes(test.uses) }
    else if ('avoids' in test) result = { passed: !source.includes(test.avoids) }
    else if ('matches' in test) result = { passed: new RegExp(test.matches).test(source) }
    else if (testsMissing) {
      expression++
      result = { passed: false, detail: 'The check couldn\'t use your code. Is the function there, with the name and parameters the challenge asks for?' }
    } else {
      const run = await host.execute(program, { input: '', test: expression++ })
      result = { passed: run.testPassed === true, ...(run.failure ? { detail: run.failure.kind === 'leak' ? `Memory from \`${dialect === C ? 'malloc' : 'new'}\` was left over here: something is never ${dialect === C ? 'freed' : 'deleted'}.` : 'Your function stopped with an error here.' } : {}) }
    }
    results.push({ id, label, ...result })
  }
  return { output: main.output, error: null, tests: results }
}
