/**
 * Checks a learner's page the way they see it: the page is opened in a sealed frame, and the tests
 * ask the browser what is on it, which colour it has and where it stands.
 *
 * The frame may not run scripts, load anything from the web, send forms or open other pages, so
 * nothing in a learner's page can reach the app. The app reads the page from outside.
 *
 * The content checker (scripts/content-check/PageEngine.mjs) loads this file into a browser of its own.
 */
import type { ChallengeCheckResult, ChallengeTestResult, CodeRunResult } from '../LanguagePack'
import { findMistake } from './htmlMistakes.ts'
import { FRAME_RIGHTS, pageSource, tidyPage, WIDE } from './pageFrame.ts'
import { writtenAttribute } from './pictures.ts'

/** One test, as JSON in the lesson file. `at` is the page's width (`WIDE` if not given). */
export type PageTest = { at?: number } & (
  | { exists: string }
  | { count: [selector: string, count: number] }
  /** One of these elements has exactly this text. */
  | { text: [selector: string, text: string] }
  /** The first of each stand in this order. */
  | { order: string[] }
  /** Each of these elements has the attribute, with this value if one is given. */
  | { attribute: [selector: string, name: string, value?: string] }
  /** Each of these elements has this style, however it was written (`red`, `#f00`). */
  | { style: [selector: string, property: string, value: string] }
  /** These elements stand side by side, or below each other. */
  | { layout: [selector: string, layout: 'row' | 'column'] }
  /** The space between neighbours is this many pixels. */
  | { gap: [selector: string, pixels: number] }
  /** Nothing sticks out at the side. */
  | { fits: true }
  /** One of these elements can be seen, or none of them can. */
  | { shown: string }
  | { hidden: string }
  /** The code matches (or doesn't match) this pattern. */
  | { code: string; not?: boolean }
)

export interface TestSource {
  id: string
  label: string
  assertion: string
}

export function openPage(code: string, width: number): Promise<{ page: Document; close: () => void }> {
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', FRAME_RIGHTS)
  frame.setAttribute('aria-hidden', 'true')
  frame.tabIndex = -1
  // As on a phone, where scroll bars take no room. Otherwise one that appears would change every width.
  frame.scrolling = 'no'
  frame.style.cssText = `position: fixed; left: -${width + 100}px; top: 0; width: ${width}px; height: 800px; border: 0; visibility: hidden; color-scheme: light`
  frame.srcdoc = pageSource(code)
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      frame.remove()
      reject(new Error('The page took too long to open.'))
    }, 10_000)
    frame.onload = () => {
      clearTimeout(timer)
      const page = frame.contentDocument
      if (!page) {
        frame.remove()
        return reject(new Error('The page could not be opened.'))
      }
      tidyPage(page)
      frame.getBoundingClientRect() // Gives the page its size now: a style that is asked for first would see a width of 0.
      resolve({ page, close: () => frame.remove() })
    }
    document.body.append(frame)
  })
}

/** The first mistake in the page's HTML and CSS, or null. */
export function mistakeIn(code: string) {
  return findMistake(code, {
    supports: (property, value) => CSS.supports(property, value),
    validSelector: (selector) => {
      try {
        document.createDocumentFragment().querySelector(selector)
        return true
      } catch {
        return false
      }
    },
  })
}

/** Looks for mistakes, without tests. */
export function runPage(code: string): CodeRunResult {
  const error = mistakeIn(code)
  return { output: error ? '' : 'No mistakes found.', error }
}

export async function checkPage(code: string, tests: TestSource[]): Promise<ChallengeCheckResult> {
  const error = mistakeIn(code)
  if (error) return { output: '', error, passed: false, tests: [] }
  const parsed = tests.map((test) => JSON.parse(test.assertion) as PageTest)
  const pages = new Map<number, Awaited<ReturnType<typeof openPage>>>()
  try {
    for (const width of new Set(parsed.map((test) => test.at ?? WIDE))) pages.set(width, await openPage(code, width))
    const results = parsed.map((test, i): ChallengeTestResult => {
      const problem = findProblem(test, pages.get(test.at ?? WIDE)!.page, code)
      return { id: tests[i]!.id, label: tests[i]!.label, passed: problem === null, ...(problem ? { detail: problem } : {}) }
    })
    return { output: '', error: null, tests: results, passed: results.length > 0 && results.every((result) => result.passed) }
  } finally {
    for (const { close } of pages.values()) close()
  }
}

const tidy = (text: string | null) => (text ?? '').replace(/\s+/g, ' ').trim()

/** What is wrong with the page, or null when the test passes. */
export function findProblem(test: PageTest, page: Document, code: string): string | null {
  if ('code' in test) {
    const found = new RegExp(test.code, 'i').test(code.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, ''))
    return found === !test.not ? null : ''
  }
  if ('fits' in test) {
    const { scrollWidth, clientWidth } = page.documentElement
    return scrollWidth <= clientWidth ? null : `The page is ${scrollWidth - clientWidth} pixels too wide.`
  }
  if ('shown' in test || 'hidden' in test) {
    const selector = 'shown' in test ? test.shown : test.hidden
    const elements = [...page.querySelectorAll(selector)]
    // What is in a closed `<details>` still has its place, but can't be seen.
    const seen = elements.some((element) => element.getClientRects().length > 0 && (element.checkVisibility?.() ?? true))
    if ('hidden' in test) return seen ? `${selector} can still be seen.` : null
    return seen ? null : elements.length ? `${selector} can't be seen.` : none(selector)
  }
  if ('order' in test) {
    const elements = test.order.map((selector) => page.querySelector(selector))
    const missing = elements.indexOf(null)
    if (missing >= 0) return none(test.order[missing]!)
    const wrong = elements.findIndex((element, i) => i > 0 && !(elements[i - 1]!.compareDocumentPosition(element!) & Node.DOCUMENT_POSITION_FOLLOWING))
    return wrong < 0 ? null : `${test.order[wrong]} comes before ${test.order[wrong - 1]}.`
  }

  const selector = 'exists' in test ? test.exists : ('count' in test ? test.count : 'text' in test ? test.text : 'attribute' in test ? test.attribute : 'style' in test ? test.style : 'layout' in test ? test.layout : test.gap)[0]
  const elements = [...page.querySelectorAll<HTMLElement>(selector)]
  if ('count' in test) return elements.length === test.count[1] ? null : `There ${elements.length === 1 ? 'is' : 'are'} ${elements.length}, not ${test.count[1]}.`
  if (elements.length === 0) return none(selector)
  if ('exists' in test) return null
  if ('text' in test) {
    return elements.some((element) => tidy(element.textContent) === test.text[1]) ? null : `It says “${tidy(elements[0]!.textContent)}”.`
  }
  if ('attribute' in test) {
    const [, name, value] = test.attribute
    for (const element of elements) {
      const given = writtenAttribute(element, name)
      if (given === null) return `${name} is missing.`
      if (value === undefined ? given.trim() === '' : given.trim() !== value) return `${name} is “${given}”.`
    }
    return null
  }
  if ('style' in test) {
    const [, property, value] = test.style
    for (const element of elements) {
      const given = styleOf(element, property)
      if (!sameStyle(given, wantedStyle(element, property, value))) return `${property} is ${given}.`
    }
    return null
  }

  // Where the elements stand.
  if (elements.length < 2) return `There is only one ${selector}.`
  const boxes = elements.map((element) => element.getBoundingClientRect())
  const pairs = boxes.slice(1).map((box, i) => [boxes[i]!, box] as const)
  if ('layout' in test) {
    // Half a pixel of tolerance, for rounding.
    const fine = pairs.every(([a, b]) => (test.layout[1] === 'row' ? b.left >= a.right - 0.5 && b.top < a.bottom - 0.5 : b.top >= a.bottom - 0.5))
    return fine ? null : test.layout[1] === 'row' ? 'They don\'t stand side by side.' : 'They don\'t stand below each other.'
  }
  const gaps = pairs.map(([a, b]) => Math.round(Math.max(b.left - a.right, b.top - a.bottom)))
  const wrong = gaps.find((gap) => Math.abs(gap - test.gap[1]) > 1)
  return wrong === undefined ? null : `The space is ${Math.max(0, wrong)} pixels.`
}

const none = (selector: string) => `There is no ${selector} on the page.`

const styleOf = (element: Element, property: string) => element.ownerDocument.defaultView!.getComputedStyle(element).getPropertyValue(property)

/** Equal, apart from tiny differences: three columns that share 1000px can be 333.328px and 333.344px wide. */
function sameStyle(given: string, wanted: string): boolean {
  const LENGTH = /-?\d+(?:\.\d+)?px/g
  if (given.replace(LENGTH, 'px') !== wanted.replace(LENGTH, 'px')) return false
  const lengths = wanted.match(LENGTH) ?? []
  return (given.match(LENGTH) ?? []).every((length, i) => Math.abs(parseFloat(length) - parseFloat(lengths[i]!)) < 0.05)
}

/** What the browser makes of this value on this element, so `red` and `#ff0000` are the same. */
function wantedStyle(element: HTMLElement, property: string, value: string): string {
  const twin = element.cloneNode(false) as HTMLElement
  twin.removeAttribute('id')
  // In a row that is full, the twin would be squeezed.
  twin.style.setProperty('flex-shrink', '0', 'important')
  twin.style.setProperty(property, value, 'important')
  element.after(twin)
  const wanted = styleOf(twin, property)
  twin.remove()
  return wanted
}
