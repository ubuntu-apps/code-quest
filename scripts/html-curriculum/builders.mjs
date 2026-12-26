/**
 * Builders for HTML and CSS stages: the shared ones (../course-kit/CourseBuilders.mjs) plus `task`
 * and the tests. Stage files import them from data/_builders.mjs.
 *
 * A test asks about the finished page, not about the code, so every way of writing it that looks
 * right is right. Each is a JSON object that src/features/languages/html/pageHarness.ts reads
 * (`PageTest`). The last argument `at` is the page's width in pixels, if it matters.
 */
import { CourseBuilders } from '../course-kit/CourseBuilders.mjs'

const test = (what, at) => JSON.stringify({ ...what, ...(at ? { at } : {}) })

export class HtmlBuilders extends CourseBuilders {
  static TEST_MODE = 'html_tests'

  /** @param {{ prompt: string, starter?: string, hint: string, solution: string, tests: [string, string][] }} spec */
  task(difficulty, title, { prompt, starter = '', hint, solution, tests }) {
    return {
      title: this.challengeTitle(difficulty, title),
      promptMarkdown: prompt,
      starterCode: starter,
      hint,
      solution,
      validation: { mode: this.constructor.TEST_MODE, tests: this._tests(tests) },
    }
  }

  /** `check` (optional, not published) proves the answer: `shows` or `mistake`. */
  mc(prompt, options, correct, explanation, check) {
    return { ...super.mc(prompt, options, correct, explanation), ...(check ? { check } : {}) }
  }

  qShort(prompt, expected, explanation, check) {
    return { ...super.qShort(prompt, expected, explanation), ...(check ? { check } : {}) }
  }

  /** For a question: this page passes this test. */
  shows(code, assertion) {
    return { code, test: assertion }
  }

  /** For a question: this page has the mistake with this title. */
  mistake(error, code) {
    return { code, error }
  }

  /** CSS rules and then HTML, as one page. */
  page(css, html) {
    return `<style>\n${css.split('\n').map((line) => (line ? `  ${line}` : '')).join('\n')}\n</style>\n\n${html}`
  }

  // ---- Tests ----

  exists(selector, at) {
    return test({ exists: selector }, at)
  }

  count(selector, count, at) {
    return test({ count: [selector, count] }, at)
  }

  /** One of these elements has exactly this text. */
  text(selector, text, at) {
    return test({ text: [selector, text] }, at)
  }

  order(...selectors) {
    return test({ order: selectors })
  }

  attribute(selector, name, value) {
    return test({ attribute: [selector, name, ...(value === undefined ? [] : [value])] })
  }

  /** `style('h1', 'color', 'teal')`: any way of writing the same value passes. */
  style(selector, property, value, at) {
    return test({ style: [selector, property, value] }, at)
  }

  row(selector, at) {
    return test({ layout: [selector, 'row'] }, at)
  }

  column(selector, at) {
    return test({ layout: [selector, 'column'] }, at)
  }

  gap(selector, pixels, at) {
    return test({ gap: [selector, pixels] }, at)
  }

  /** Nothing sticks out at the side. */
  fits(at) {
    return test({ fits: true }, at)
  }

  /** The code itself, for the few things the page can't tell. */
  codeHas(pattern) {
    return test({ code: pattern })
  }

  codeHasNot(pattern) {
    return test({ code: pattern, not: true })
  }
}
