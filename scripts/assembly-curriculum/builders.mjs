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

  /** Other words in `.data`: `holding({ numbers: [1, 2] }, register('t0', 3))`. */
  holding(data, assertion) {
    return JSON.stringify({ with: { data }, ...JSON.parse(assertion) })
  }
}
