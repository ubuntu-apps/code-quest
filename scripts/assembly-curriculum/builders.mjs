/**
 * Builders for assembly stages: the shared ones (../course-kit/CourseBuilders.mjs) plus `task` and
 * the test helpers. Each test is a JSON object that src/features/languages/assembly/asmHarness.ts
 * reads (`AsmTest`).
 */
import { CourseBuilders } from '../course-kit/CourseBuilders.mjs'

export class AssemblyBuilders extends CourseBuilders {
  static TEST_MODE = 'assembly_tests'

  /**
   * A challenge. `setup` is assembly that puts the first numbers into the registers. `typedOk: true`
   * is for challenges whose answer is a fixed value by nature; every other one needs a test with
   * other numbers (`starting`).
   */
  task(difficulty, title, { prompt, setup = '', starter = '', hint, solution, tests, typedOk = false }) {
    return {
      ...(typedOk ? { typedOk: true } : {}),
      title: this.challengeTitle(difficulty, title),
      promptMarkdown: prompt,
      starterCode: starter,
      hint,
      solution,
      validation: { mode: this.constructor.TEST_MODE, setupCode: setup, tests: this._tests(tests) },
    }
  }

  /** `check` (optional, not published): `{ code, output }` or `{ code, error }`, run by the checker. */
  mc(prompt, options, correct, explanation, check) {
    return { ...super.mc(prompt, options, correct, explanation), ...(check ? { check } : {}) }
  }

  qShort(prompt, expected, explanation, check) {
    return { ...super.qShort(prompt, expected, explanation), ...(check ? { check } : {}) }
  }

  // ---- Tests ----

  /** The register holds this number at the end. */
  register(name, value) {
    return JSON.stringify({ register: [name, value] })
  }

  /** The words at this label in `.data` are these at the end. */
  words(label, ...values) {
    return JSON.stringify({ words: [label, values] })
  }

  /** The bytes at this label. */
  bytes(label, ...values) {
    return JSON.stringify({ bytes: [label, values] })
  }

  /** The text at this label, up to its 0. */
  textAt(label, text) {
    return JSON.stringify({ text: [label, text] })
  }

  prints(text) {
    return JSON.stringify({ prints: text })
  }

  /** The code (without its comments) matches a regular expression. */
  matches(pattern) {
    return JSON.stringify({ matches: pattern })
  }

  avoids(pattern) {
    return JSON.stringify({ avoids: pattern })
  }

  /** The same test with other numbers at the start: `starting({ t0: 5 }, register('t1', 10))`. */
  starting(registers, assertion, data) {
    return JSON.stringify({ with: { registers, ...(data ? { data } : {}) }, ...JSON.parse(assertion) })
  }

  /**
   * Calls a function of the learner's: `calling(['add', 2, 3], register('a0', 5))`. A text among the
   * values is the address of a label. The function also has to leave `sp` and `s0` to `s11` as they were.
   */
  calling(call, assertion, data) {
    return JSON.stringify({ with: { call, ...(data ? { data } : {}) }, ...JSON.parse(assertion) })
  }

  /** `[label, test]` for a function that gives a number: `returns(['add', 2, 3], 5)`. */
  returns(call, value, data) {
    return [`${call[0]}(${call.slice(1).join(', ')}) gives ${value}`, this.calling(call, this.register('a0', value), data)]
  }

  /** Other values in `.data`: `holding({ numbers: [1, 2] }, register('t0', 3))`. */
  holding(data, assertion) {
    return JSON.stringify({ with: { data }, ...JSON.parse(assertion) })
  }
}
