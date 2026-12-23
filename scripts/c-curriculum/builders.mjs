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
      validation: { mode: 'c_tests', setupCode: input, tests: this._tests(tests) },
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

  /** The same, with more headers than stdio.h: `programWith(['math.h'], 'printf(...);')`. */
  programWith(headers, ...parts) {
    const lines = parts.flatMap((part) => part.split('\n')).map((line) => (line ? `    ${line}` : ''))
    return [...['stdio.h', ...headers].map((h) => `#include <${h}>`), '', 'int main(void) {', ...lines, '    return 0;', '}'].join('\n')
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
   */
  inMain(difficulty, title, { given = '', add = '', starter, answer, headers = [], shows, again, tests = [], ...spec }) {
    const lines = shows.split('\n')
    return this.task(difficulty, title, {
      ...spec,
      starter: this.programWith(headers, starter ?? (given ? `${given}\n` : '')),
      solution: this.programWith(headers, answer ?? (given ? `${given}\n${add}` : add)),
      tests: [
        [lines.length === 1 ? `Shows ${shows}` : 'Shows the right lines', this.prints(...lines)],
        ...[again ?? []].flat().map(({ swap, input, shows: expected }, i) => {
          const other = i === 0 ? 'other' : i === 1 ? 'more' : 'even more'
          return swap
            ? [`Works with ${other} values`, this.printsWith(swap, ...linesOf(expected))]
            : [`Works for ${other} input`, this.printsFor(input, ...linesOf(expected))]
        }),
        ...tests,
      ],
    })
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
