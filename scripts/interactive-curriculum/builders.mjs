/**
 * Builders for interactive pages: the HTML course's (../html-curriculum/builders.mjs), plus what a
 * test does on the page before it looks. src/features/languages/interactive/liveHarness.ts reads
 * them (`LiveTest`).
 *
 *   ['It counts', after([click('#more'), click('#more')], text('#count', '2'))]
 */
import { HtmlBuilders } from '../html-curriculum/builders.mjs'

const indent = (text) => text.split('\n').map((line) => (line ? `  ${line}` : '')).join('\n')

export class InteractiveBuilders extends HtmlBuilders {
  static TEST_MODE = 'interactive_tests'

  /** CSS rules (if any), HTML, and then the script, as one page. */
  live(html, js, css = '') {
    return `${css ? `<style>\n${indent(css)}\n</style>\n\n` : ''}${html}\n\n<script>\n${indent(js)}\n</script>`
  }

  // ---- What a test does first ----

  after(steps, assertion) {
    return JSON.stringify({ do: steps, ...JSON.parse(assertion) })
  }

  /** `...clicks('#more', 3)` clicks three times. */
  clicks(selector, times) {
    return Array.from({ length: times }, () => ({ click: selector }))
  }

  click(selector) {
    return { click: selector }
  }

  type(selector, text) {
    return { type: [selector, text] }
  }

  press(key) {
    return { press: key }
  }

  /** Lets this many milliseconds pass (at once: the page's clock is moved). */
  wait(ms) {
    return { wait: ms }
  }

  // ---- What it looks for, besides the HTML course's tests ----

  shown(selector) {
    return JSON.stringify({ shown: selector })
  }

  hidden(selector) {
    return JSON.stringify({ hidden: selector })
  }

  /** The console has exactly this line. */
  logged(line) {
    return JSON.stringify({ logged: line })
  }

  /** The cursor is in this field. */
  focused(selector) {
    return JSON.stringify({ focus: selector })
  }
}
