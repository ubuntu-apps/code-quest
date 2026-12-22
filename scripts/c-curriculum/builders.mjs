/**
 * Builders for C stages: the shared ones (../course-kit/CourseBuilders.mjs) plus `task` and the
 * test helpers. Stage files import them from data/_builders.mjs.
 *
 * Each test is a JSON object that src/features/languages/c/cHarness.ts reads (`CTest`): what the
 * program prints, prints for other input or other values, contains, or a C expression that must
 * be true. Gate questions can carry a `check` that the content checker runs (not published).
 */
import { CourseBuilders } from '../course-kit/CourseBuilders.mjs'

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

  /** A whole program around some lines of `main`. */
  program(...lines) {
    return ['#include <stdio.h>', '', 'int main(void) {', ...lines.map((line) => (line ? `    ${line}` : '')), '    return 0;', '}'].join('\n')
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
