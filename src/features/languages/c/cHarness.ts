/**
 * Runs learners' C and checks it: the part shared by the app (CRuntime.ts, with Web Workers)
 * and the content checker (scripts/content-check/ClangEngine.mjs, in Node), so a check runs
 * the same way everywhere. No imports apart from types, so Node can load this file directly.
 *
 * C is compiled by Clang (compiled to WebAssembly), then the program runs. Two things make it
 * kinder than a plain C compiler:
 * - Clang's undefined-behaviour checks are on. A bad pointer, an index outside an array, an
 *   int overflow or a division by zero stops the program and says on which line, where C would
 *   quietly carry on with a wrong value. `CHECKS` receives those reports.
 * - Warnings that are nearly always bugs (`printf("%d", 2.5)`, a missing `return`, a variable
 *   used before it has a value, `if (x = 5)`, `if (x);`) are errors.
 *
 * A challenge's test is one JSON object, written by scripts/c-curriculum/builders.mjs (CTest).
 */
import type { RuntimeAssertionTest } from '../../curriculum/content/types.ts'

/** What a challenge's test checks. Lines are compared without spaces at their ends. */
export type CTest =
  /** The program prints exactly these lines. */
  | { prints: string[] }
  /** Run again with other input, or with some of the code swapped, it prints exactly these lines. */
  | { again: { input?: string; swap?: [from: string, to: string][]; prints: string[] } }
  /** The code contains, or doesn't contain, this text. */
  | { uses: string }
  | { avoids: string }
  /** The code matches a regular expression. */
  | { matches: string }
  /** A C expression that is true after the learner's code, usually a call: `add(2, 3) == 5`. */
  | { expr: string }

export interface CompileOptions {
  args: string[]
}

export interface Compiled {
  /** The program, or null when it didn't compile. */
  program: Uint8Array | null
  /** What the compiler said, one line each. */
  messages: string[]
}

/** Why a program stopped early. */
export interface CFailure {
  /** One of CHECKS' kinds, or `trap`, `stack`, `output`. */
  kind: string
  line?: number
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
  compile(source: string, options: CompileOptions): Promise<Compiled>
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

const BUG_WARNINGS = ['format', 'return-type', 'uninitialized', 'array-bounds', 'int-conversion', 'incompatible-pointer-types', 'implicit-function-declaration', 'division-by-zero', 'empty-body', 'parentheses', 'sizeof-array-argument', 'sizeof-pointer-div', 'tautological-compare', 'array-compare', 'excess-initializers', 'string-compare', 'multichar', 'fortify-source', 'unterminated-string-initialization', 'return-stack-address', 'unused-value', 'pointer-integer-compare']
const LANGUAGE_ARGS = ['-std=gnu17', ...BUG_WARNINGS.flatMap((w) => [`-W${w}`, `-Werror=${w}`]), '-Wno-logical-op-parentheses']
const SANITIZERS = 'null,alignment,object-size,array-bounds,signed-integer-overflow,integer-divide-by-zero,shift-base,shift-exponent,pointer-overflow,vla-bound'
const PROGRAM_ARGS = [...LANGUAGE_ARGS, '-O1', `-fsanitize=${SANITIZERS}`]

/**
 * What Clang calls when a check fails, added after the learner's code. Each handler gets the
 * place in the source, passes it to the page (`codequest.fail`) and stops the program. The
 * names under `__asm__` keep it free of any header the learner may or may not have included.
 */
const CHECKS = `
#line 1 "codequest.c"
typedef struct { const char *file; unsigned line, column; } __cq_place;
extern int __cq_fflush(void *) __asm__("fflush");
__attribute__((import_module("codequest"), import_name("fail"))) extern void __cq_report(const char *, unsigned);
_Noreturn static void __cq_fail(const char *kind, __cq_place *at) { __cq_fflush(0); __cq_report(kind, at->line - __CQ_LINES); __builtin_trap(); }
#define __CQ_ONE(name, kind) void __ubsan_handle_##name##_abort(__cq_place *at, unsigned long a) { __cq_fail(kind, at); }
#define __CQ_TWO(name, kind) void __ubsan_handle_##name##_abort(__cq_place *at, unsigned long a, unsigned long b) { __cq_fail(kind, at); }
__CQ_ONE(type_mismatch_v1, "pointer")
__CQ_TWO(pointer_overflow, "pointer")
__CQ_ONE(out_of_bounds, "index")
__CQ_ONE(vla_bound_not_positive, "size")
__CQ_TWO(add_overflow, "overflow")
__CQ_TWO(sub_overflow, "overflow")
__CQ_TWO(mul_overflow, "overflow")
__CQ_ONE(negate_overflow, "overflow")
__CQ_TWO(divrem_overflow, "divide")
__CQ_TWO(shift_out_of_bounds, "shift")
__attribute__((unused)) static void __cq_fits(unsigned long needed, unsigned long room, unsigned line) { if (needed > room) __cq_fail("room", &(__cq_place){0, line, 0}); }
`

/**
 * Clang doesn't check the library's own functions, so a text copied into an array that is too
 * small would go unnoticed. These lines go before the learner's code and check the room first,
 * wherever the compiler knows the array. Only headers the code itself includes are used, so a
 * forgotten one is still an error. `__CQ_LINES` is how many lines come before the learner's: the
 * checks take them off again (after a `#line`, Clang no longer sees `if (x);` as a mistake).
 */
const ROOM_CHECKS: [RegExp, string][] = [
  [/#\s*include\s*<stdio\.h>/, `#include <stdio.h>
#define fgets(t, n, from) (__cq_fits(n, __builtin_object_size(t, 1), __LINE__), fgets(t, n, from))`],
  [/#\s*include\s*<string\.h>/, `#include <string.h>
#define strcpy(t, s) (__cq_fits(__builtin_strlen(s) + 1, __builtin_object_size(t, 1), __LINE__), strcpy(t, s))
#define strcat(t, s) (__cq_fits(__builtin_strlen(t) + __builtin_strlen(s) + 1, __builtin_object_size(t, 1), __LINE__), strcat(t, s))`],
]

function withRoomChecks(code: string): string {
  const wanted = ROOM_CHECKS.flatMap(([header, lines]) => (header.test(code) ? [lines] : []))
  const before = ['static void __cq_fits(unsigned long, unsigned long, unsigned);', ...wanted].join('\n').split('\n')
  return [`#define __CQ_LINES ${before.length + 1}`, ...before, code].join('\n')
}

/**
 * The C expression tests, run before `main` when the host asks for one (CQ_TEST), so the
 * learner's `main` stays as it is.
 */
function testCode(expressions: string[]): string {
  if (expressions.length === 0) return ''
  return `
#include <string.h>
extern char *__cq_getenv(const char *) __asm__("getenv");
_Noreturn extern void __cq_exit(int) __asm__("_Exit");
__attribute__((import_module("codequest"), import_name("result"))) extern void __cq_result(int);
__attribute__((constructor)) static void __cq_tests(void) {
  const char *test = __cq_getenv("CQ_TEST");
  if (!test) return;
  int passed = 0;
  switch (*test - '0') {
${expressions.map((e, i) => `    case ${i}: passed = !!(${e}); break;`).join('\n')}
  }
  __cq_result(passed);
  __cq_exit(0);
}
`
}

/** The first error in the compiler's messages, in the learner's own code if there is one there. */
export function firstError(messages: string[]): { message: string; line?: number; column?: number } | null {
  let linker: string | null = null
  for (const text of messages) {
    const own = /^main\.c:(\d+):(\d+): (?:fatal )?error: (.*)$/.exec(text)
    if (own) return { line: Number(own[1]), column: Number(own[2]), message: own[3]!.replace(/ \[-W[^\]]*\]$/, '') }
    const missing = /wasm-ld: error: .*undefined symbol: (.*)$/.exec(text)
    if (missing) linker ??= `undefined symbol: ${missing[1]}`
  }
  return linker ? { message: linker } : null
}

type Built = { program: Uint8Array; testsMissing: boolean } | { error: CError }

async function build(host: CHost, code: string, expressions: string[] = []): Promise<Built> {
  const full = await host.compile(`${withRoomChecks(code)}\n${CHECKS}${testCode(expressions)}`, { args: PROGRAM_ARGS })
  if (full.program) return { program: full.program, testsMissing: false }
  // Something is wrong. Compile the learner's code on its own, so the message is about their
  // code (a missing bracket at the end would otherwise be reported in ours).
  const own = await host.compile(code, { args: LANGUAGE_ARGS })
  if (!own.program) {
    const error = firstError(own.messages) ?? { message: own.messages.join('\n') || 'The compiler stopped without a message.' }
    return { error: { stage: 'compile', ...error } }
  }
  // Their code is fine: the tests don't fit it (a function they ask for isn't there yet).
  if (expressions.length > 0) {
    const plain = await build(host, code)
    return 'error' in plain ? plain : { ...plain, testsMissing: true }
  }
  return { program: own.program, testsMissing: false }
}

// ---- Running ----

const hasMain = (code: string) => /\bmain\s*\(/.test(code)

function runError(code: string, failure: CFailure | null): CError | null {
  if (!failure) return null
  if (failure.kind === 'trap' && !hasMain(code)) return { stage: 'compile', message: 'no main function' }
  return { stage: 'run', ...failure }
}

export async function runC(host: CHost, code: string, input = ''): Promise<CResult> {
  const built = await build(host, code)
  if ('error' in built) return { output: '', error: built.error }
  const { output, failure } = await host.execute(built.program, { input })
  return { output, error: runError(code, failure) }
}

const trimmedLines = (text: string) => {
  const lines = text.split('\n').map((line) => line.replace(/\s+$/, ''))
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop()
  return lines
}

function compareLines(expected: string[], output: string): Pick<CTestLine, 'passed' | 'diff'> {
  const actual = trimmedLines(output)
  const passed = actual.length === expected.length && actual.every((line, i) => line === expected[i])
  return passed ? { passed } : { passed, diff: { expected: expected.join('\n'), actual: actual.join('\n'), text: true } }
}

/** Code without its comments, so a word in a comment doesn't count as using it. */
export function withoutComments(code: string): string {
  return code.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/g, (part) => (part.startsWith('/') ? ' ' : part))
}

async function runAgain(host: CHost, code: string, program: Uint8Array, { input = '', swap = [], prints }: Extract<CTest, { again: unknown }>['again']): Promise<Pick<CTestLine, 'passed' | 'detail'>> {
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
  const shown = (text: string) => text || '(nothing)'
  const when = swap.length > 0 ? `With \`${swap.map(([, to]) => to).join('` and `')}\`` : `With the input \`${input.trim().replace(/\n/g, ' ')}\``
  return { passed: false, detail: `${when}, expected ${shown(prints.join(' / '))} but got ${failure ? 'an error' : shown(trimmedLines(output).join(' / '))}` }
}

/** A challenge's Check. `input` is what the program reads when it runs. */
export async function checkC(host: CHost, code: string, input: string, tests: RuntimeAssertionTest[]): Promise<CResult> {
  const parsed = tests.map((t) => ({ id: t.id, label: t.label, test: JSON.parse(t.assertion) as CTest }))
  const expressions = parsed.flatMap(({ test }) => ('expr' in test ? [test.expr] : []))
  const built = await build(host, code, expressions)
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
    else if ('again' in test) result = await runAgain(host, code, program, test.again)
    else if ('uses' in test) result = { passed: source.includes(test.uses) }
    else if ('avoids' in test) result = { passed: !source.includes(test.avoids) }
    else if ('matches' in test) result = { passed: new RegExp(test.matches).test(source) }
    else if (testsMissing) {
      expression++
      result = { passed: false, detail: 'The check couldn\'t use your code. Is the function there, with the name and parameters the challenge asks for?' }
    } else {
      const run = await host.execute(program, { input: '', test: expression++ })
      result = { passed: run.testPassed === true, ...(run.failure ? { detail: 'Your function stopped with an error here.' } : {}) }
    }
    results.push({ id, label, ...result })
  }
  return { output: main.output, error: null, tests: results }
}
