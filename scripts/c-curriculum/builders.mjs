/**
 * Builders for C stages: the shared ones (../course-kit/CourseBuilders.mjs) plus `task` and the
 * test helpers. Stage files import them from data/_builders.mjs.
 *
 * Lesson files write C with the `c` tag (String.raw), so `\n` in a C text stays as it is typed.
 *
 * Each test is a JSON object that src/features/languages/c/cHarness.ts reads (`CTest`): what the
 * program prints, prints for other input or other values, contains, or a C expression that must
 * be true. Gate questions can carry a `check` that the content checker runs (not published).
 */
import { CourseBuilders } from '../course-kit/CourseBuilders.mjs'

/** C code exactly as typed: c`printf("Hi\n");`. */
export const c = String.raw

/** Expected output as lines; an empty text is no output at all. */
const linesOf = (text) => (text ? text.split('\n') : [])

export class CBuilders extends CourseBuilders {
  static TEST_MODE = 'c_tests'

  /**
   * A C challenge. `tests` are [label, assertion] pairs, made with the helpers below. `input` is
   * what the program reads with `scanf` when it is run and checked. `typedOk: true` is for
   * challenges whose answer is a fixed value by nature; every other one needs a test that an
   * answer typed in as fixed text fails (`printsFor`, `printsWith` or `isTrue`).
   */
  task(difficulty, title, { prompt, starter = '', hint, solution, tests, input = '', typedOk = false }) {
    return {
      ...(typedOk ? { typedOk: true } : {}),
      title: this.challengeTitle(difficulty, title),
      promptMarkdown: prompt,
      starterCode: starter,
      hint,
      solution,
      validation: { mode: this.constructor.TEST_MODE, setupCode: input, tests: this._tests(tests) },
    }
  }

  /** `check` (optional, not published): `{ code, output }` or `{ code, error }`, run by the checker. */
  mc(prompt, options, correct, explanation, check) {
    return { ...super.mc(prompt, options, correct, explanation), ...(check ? { check } : {}) }
  }

  qShort(prompt, expected, explanation, check) {
    return { ...super.qShort(prompt, expected, explanation), ...(check ? { check } : {}) }
  }

  /** A whole program around some lines of `main` (each part may be several lines). */
  program(...parts) {
    return this.programWith([], ...parts)
  }

  /** The same, with more headers than stdio.h: `programWith(['math.h'], 'printf(...);')`. A header of the program's own is written `'"shapes.h"'`. */
  programWith(headers, ...parts) {
    const lines = parts.flatMap((part) => part.split('\n')).map((line) => (line ? `    ${line}` : ''))
    return [...['stdio.h', ...headers].map(CBuilders._include), '', 'int main(void) {', ...lines, '    return 0;', '}'].join('\n')
  }

  /** A program as a code block for lesson text, with a "Try it" button. */
  example(...parts) {
    return this.code(this.program(...parts))
  }

  exampleWith(headers, ...parts) {
    return this.code(this.programWith(headers, ...parts))
  }

  /** A question's check: these lines of `main` print `output`, or fail with an error containing `error`. */
  gives(output, body, headers = []) {
    return { code: this.programWith(headers, body), output }
  }

  fails(error, body) {
    return { code: this.program(body), error }
  }

  /**
   * A challenge whose code goes inside `main`, which most are. The parts are lines of `main`:
   * - `given` is in the starter code, and `add` is what the solution adds after it. For code to
   *   repair or change, give `starter` and `answer` (all the lines of `main`) instead.
   * - `shows` is what the program must print; `again` tries it with other values, so an answer
   *   typed in fails: `{ swap: [[from, to]], shows }`, or `{ input, shows }` for other input. Give
   *   an array of these to try every branch.
   * - `tests` are more [label, assertion] pairs, and `headers` more headers than stdio.h.
   * - `above` is what stands above `main`, such as a type.
   */
  inMain(difficulty, title, { above = '', given = '', add = '', starter, answer, headers = [], shows, again, tests = [], ...spec }) {
    const file = (main) => (above ? this.fnProgram(above, main, headers) : this.programWith(headers, main))
    return this.task(difficulty, title, {
      ...spec,
      starter: file(starter ?? (given ? `${given}\n` : '')),
      solution: file(answer ?? (given ? `${given}\n${add}` : add)),
      tests: [...this._showsTests(shows, again), ...tests],
    })
  }

  // ---- Programs with the learner's own functions ----

  /** A program with functions above `main`: `fnProgram('int twice(int n) {…}', 'printf(…);')`. */
  fnProgram(above, main, headers = []) {
    return this.programWith(headers, main).replace('\n\nint main', () => `\n\n${above}\n\nint main`)
  }

  fnExample(above, main, headers) {
    return this.code(this.fnProgram(above, main, headers))
  }

  /** Like `gives` and `fails`, with functions above `main`. */
  fnGives(output, above, main, headers) {
    return { code: this.fnProgram(above, main, headers), output }
  }

  fnFails(error, above, main, headers) {
    return { code: this.fnProgram(above, main, headers), error }
  }

  /**
   * A challenge to write a function. The starter has `above` (functions that are already there), a
   * place for the new one, and `main`, which calls it; the solution puts `write` in that place. For
   * code to repair or change, give `starter` and `answer` (whole programs) instead.
   * - `calls` are [call, result] pairs that must be true, such as `['add(2, 3)', 5]`. A result is a
   *   number (within 0.0001), true, false, or C code as text, such as `"'A'"`. Square brackets in a
   *   call are an array: `total([1, 2, 3], 3)`, `d[1.5, 2]` for doubles, `c['a', 'b']` for
   *   characters, and `[1, 2; 3, 4]` for a grid.
   * - `shows`, `again` and `tests` are as in `inMain`. A function that only prints has no calls to
   *   check, so swap the values in `main` with `again`.
   */
  fnTask(difficulty, title, { above = '', write = '', main = '', starter, answer, headers = [], shows, calls = [], again, tests = [], ...spec }) {
    const file = (own) => this.fnProgram(above ? `${above}\n\n${own}` : own, main, headers)
    return this.task(difficulty, title, {
      ...spec,
      starter: starter ?? file('// Write your function here'),
      solution: answer ?? file(write),
      tests: [...this._showsTests(shows, again), ...calls.map((call) => this._callTest(...call)), ...tests],
    })
  }

  // ---- Programs with several files (src/features/languages/c/cFiles.ts) ----

  static _include(header) {
    return `#include ${header.startsWith('"') ? header : `<${header}>`}`
  }

  /** Several files in one editor: `files({ 'shapes.h': …, 'shapes.c': …, 'main.c': … })`. `main.c` goes last. */
  files(contents) {
    return Object.entries(contents).map(([name, text]) => `// ---- ${name} ----\n${text}`).join('\n\n')
  }

  filesExample(contents) {
    return this.code(this.files(contents))
  }

  /** The text of a header with its guard: `header('shapes.h', 'int area(int w, int h);')`. */
  header(name, body, includes = []) {
    const guard = name.toUpperCase().replace(/\W/g, '_')
    const own = includes.length > 0 ? `${includes.map(CBuilders._include).join('\n')}\n\n` : ''
    return `#ifndef ${guard}\n#define ${guard}\n\n${own}${body}\n\n#endif`
  }

  /** The text of a `.c` file without `main`. */
  unit(includes, body) {
    return `${includes.map(CBuilders._include).join('\n')}\n\n${body}`
  }

  /**
   * A challenge with several files. `files` is the solution; `starter` holds the files that begin
   * differently (`null`: not there yet). The rest is as in `fnTask`.
   */
  filesTask(difficulty, title, { files, starter = {}, shows, calls = [], again, tests = [], ...spec }) {
    const begin = Object.fromEntries(Object.entries({ ...files, ...starter }).filter(([, text]) => text !== null))
    return this.task(difficulty, title, {
      ...spec,
      starter: this.files(begin),
      solution: this.files(files),
      tests: [...this._showsTests(shows, again), ...calls.map((call) => this._callTest(...call)), ...tests],
    })
  }

  _callTest(call, result) {
    const shown = CBuilders._shownArrays(call)
    const real = CBuilders._realArrays(call)
    if (typeof result === 'boolean') return [`${shown} is ${result}`, this.isTrue(result ? real : `!(${real})`)]
    if (typeof result === 'number') return [`${shown} gives ${result}`, this.isTrue(`__builtin_fabs((double)(${real}) - (${result})) < 0.0001`)]
    return [`${shown} gives ${result}`, this.isTrue(`(${real}) == ${result}`)]
  }

  /**
   * A test for a function that changes its array: `leaves([1, 2, 3], 'reverse(a, 3)', [3, 2, 1])`,
   * where `a` is the array. When fewer values are expected than there are, only those are compared.
   * It fails when the function also writes just before or after the array.
   */
  leaves(values, call, expected, type = 'int') {
    const list = (items) => `{${items.join(', ')}}`
    const guards = CBuilders.GUARDS[type]
    const setUp = `${type} all[] = ${list([guards[0], ...values, guards[1]])}, *a = all + 1, wanted[] = ${list(expected)}`
    const same = `for (int i = 0; i < ${expected.length}; i++) if (a[i] != wanted[i]) ok = 0`
    const guarded = `all[0] == ${guards[0]} && a[${values.length}] == ${guards[1]}`
    return [`${call.replace(/\ba\b/, list(values))} leaves ${list(expected)}`, this.isTrue(`({ ${setUp}; ${call}; int ok = 1; ${same}; ok && ${guarded}; })`)]
  }

  /**
   * A test for a function that changes a text: `changes('hi', 'shout(t)', 'HI')`, where `t` is the
   * text. For a function that writes its result into an empty array, the text is `''`. The array is
   * just large enough (or has `room` places), and writing outside it fails.
   */
  changes(text, call, expected, room = Math.max(text.length, expected.length) + 1) {
    const quoted = (s) => JSON.stringify(s)
    const shown = text ? call.replace(/"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\bt\b/g, (part) => (part === 't' ? quoted(text) : part)) : call
    const label = `${shown} ${text ? 'leaves' : 'puts'} ${quoted(expected)}${text ? '' : ' in t'}`
    const setUp = `char all[${room + 2}], *t = all + 1; memset(all, '#', sizeof(all)); strcpy(t, ${quoted(text)})`
    return [label, this.isTrue(`({ ${setUp}; ${call}; all[0] == '#' && all[${room + 1}] == '#' && strcmp(t, ${quoted(expected)}) == 0; })`)]
  }

  /**
   * A test for a function that changes its caller's variables:
   * `after('int a = 1, b = 2', 'swap(&a, &b)', 'a == 2 && b == 1')`.
   */
  after(setUp, call, check) {
    return [`With ${setUp}: after ${call}, ${check.replaceAll(' && ', ' and ')}`, this.isTrue(`({ ${setUp}; ${call}; ${check}; })`)]
  }

  /**
   * What stands just before and after every array in a test. C can't see that a function reads one
   * value too many, so these make its answer wrong.
   */
  static GUARDS = { int: ['-77777', '77777'], double: ['-77777.0', '77777.0'], char: ["'<'", "'>'"] }
  static ARRAY = /\b([dc])?\[([^\]]*)\]|\[([^\]]*)\]/g

  static _shownArrays(call) {
    return call.replace(this.ARRAY, (_, _type, typed, plain) => {
      const rows = (typed ?? plain).split(';').map((row) => `{${row.trim()}}`)
      return rows.length > 1 ? `{${rows.join(', ')}}` : rows[0]
    })
  }

  static _realArrays(call) {
    return call.replace(this.ARRAY, (_, letter, typed, plain) => {
      const type = { d: 'double', c: 'char' }[letter] ?? 'int'
      const rows = (typed ?? plain).split(';').map((row) => row.trim())
      if (rows.length > 1) return `(${type}[][${rows[0].split(',').length}]){${rows.map((row) => `{${row}}`).join(', ')}}`
      const [before, after] = this.GUARDS[type]
      return `((${type}[]){${[before, rows[0], after].filter(Boolean).join(', ')}} + 1)`
    })
  }

  /** The tests for what a program prints, with its own values and with others. */
  _showsTests(shows, again) {
    const lines = shows.split('\n')
    return [
      [lines.length === 1 ? `Shows ${shows}` : 'Shows the right lines', this.prints(...lines)],
      ...[again ?? []].flat().map(({ swap, input, shows: expected }, i) => {
        const other = i === 0 ? 'other' : i === 1 ? 'more' : 'even more'
        return swap
          ? [`Works with ${other} values`, this.printsWith(swap, ...linesOf(expected))]
          : [`Works for ${other} input`, this.printsFor(input, ...linesOf(expected))]
      }),
    ]
  }

  // ---- Test helpers ----

  /** The program prints exactly these lines (spaces at line ends don't count). */
  prints(...lines) {
    return JSON.stringify({ prints: lines })
  }

  /** Run again with other input, it prints exactly these lines. */
  printsFor(input, ...lines) {
    return JSON.stringify({ again: { input, prints: lines } })
  }

  /** With some of the starter's text swapped (`[[from, to]]`), it prints exactly these lines. */
  printsWith(swap, ...lines) {
    return JSON.stringify({ again: { swap, prints: lines } })
  }

  /** With some of the starter's text swapped, one of the learner's asserts stops the program. */
  stopsWith(...swap) {
    return JSON.stringify({ stops: { swap } })
  }

  /** The code (without its comments) contains this text. */
  uses(text) {
    return JSON.stringify({ uses: text })
  }

  avoids(text) {
    return JSON.stringify({ avoids: text })
  }

  /** The code (without its comments) matches a regular expression. */
  matches(pattern) {
    return JSON.stringify({ matches: pattern })
  }

  /** A C expression that must be true, usually a call to the learner's function: `add(2, 3) == 5`. */
  isTrue(expression) {
    return JSON.stringify({ expr: expression })
  }
}
