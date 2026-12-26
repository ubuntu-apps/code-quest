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

  /** Short typed answer. With a list, each of its answers is right, and the first is the one that is shown. */
  qShort(prompt, expected, explanation, check) {
    if (!Array.isArray(expected)) return super.qShort(prompt, expected, explanation, check)
    const any = expected.map((answer) => answer.replace(/[^\w\s]/g, '\\$&').replace(/[a-z]/gi, (letter) => `[${letter.toLowerCase()}${letter.toUpperCase()}]`).replace(/\s+/g, '\\s+'))
    return { ...super.qPattern(prompt, `^\\s*(?:${any.join('|')})\\s*$`, expected[0], explanation), ...(check ? { check } : {}) }
  }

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

  /** A click in the middle, or at a place: `click('#field', 10, 20)`. */
  click(selector, ...at) {
    return { click: at.length ? [selector, ...at] : selector }
  }

  doubleClick(selector) {
    return { doubleClick: selector }
  }

  /** The mouse moves there, without a click. `point(null)` leaves the page. */
  point(selector, ...at) {
    return { point: at.length ? [selector, ...at] : selector }
  }

  /** The mouse or a finger goes down there, and stays. */
  down(selector, ...at) {
    return { down: at.length ? [selector, ...at] : selector }
  }

  up(selector, ...at) {
    return { up: at.length ? [selector, ...at] : selector }
  }

  type(selector, text) {
    return { type: [selector, text] }
  }

  /** One key, such as `Enter`, `Tab` or `Shift+Tab`. The browser does what it always does with it. */
  press(key) {
    return { press: key }
  }

  /** Lets this many milliseconds pass (at once: the page's clock is moved). */
  wait(ms) {
    return { wait: ms }
  }

  /** As if the page had saved this text earlier. Mostly followed by `reload()`. */
  store(key, value) {
    return { store: [key, value] }
  }

  /** The page starts again, with what it has saved. */
  reload() {
    return { reload: true }
  }

  /** Somebody closes the page, and comes back later: `sessionStorage` is empty. */
  reopen() {
    return { reopen: true }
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

  /** `localStorage` has this under the key: exactly this text, `null` for nothing, or anything else as JSON. */
  saved(key, value) {
    return JSON.stringify({ saved: [key, value] })
  }

  /** The cursor is in this field. */
  focused(selector) {
    return JSON.stringify({ focus: selector })
  }
}
