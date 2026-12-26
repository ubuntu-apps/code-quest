/**
 * Checks an interactive page the way a visitor would: open it, click and type, and then look at what
 * is on it. The looking is the same as in the HTML course (html/pageHarness.ts): the page sends back
 * its HTML as it is after the steps, and that is opened as a page without scripts.
 *
 * The content checker (scripts/content-check/PageEngine.mjs) loads this file into a browser of its own.
 */
import type { ChallengeCheckResult, ChallengeTestResult, CodeRunResult, FriendlyCodeError } from '../LanguagePack'
import { findProblem, openPage, type PageTest, type TestSource } from '../html/pageHarness.ts'
import { WIDE } from '../html/pageFrame.ts'
import { findPageMistake, LIVE_RIGHTS, livePage, type LiveMessage, type Step } from './livePage.ts'
import { explainPageError, FORM_SENT, LEFT, TOO_LONG } from './pageErrors.ts'

/** One test, as JSON in the lesson file: what to do first, then what must be true. */
export type LiveTest = { do?: Step[]; at?: number } & (PageTest | { logged: string } | { focus: string })

type Visit = { error: FriendlyCodeError } | { error: null; done: Extract<LiveMessage, { type: 'done' }> }

type Done = Extract<Visit, { error: null }>['done']

const LONGEST_MS = 10_000
/** Pages that are open at the same time during a Check. */
const AT_ONCE = 3

/** Opens the page, does the steps, and gives back what has become of it. */
export function visit(code: string, steps: Step[], width: number, signal?: AbortSignal): Promise<Visit> {
  const page = livePage(code, steps)
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', LIVE_RIGHTS)
  frame.setAttribute('aria-hidden', 'true')
  frame.tabIndex = -1
  frame.scrolling = 'no'
  frame.style.cssText = `width: ${width}px; height: 800px; border: 0; color-scheme: light`
  frame.srcdoc = page.source
  // Nobody sees it, but it has to be on the screen: browsers neglect a page that isn't.
  const holder = document.createElement('div')
  holder.style.cssText = 'position: fixed; inset: 0; z-index: -1; overflow: hidden; opacity: 0; pointer-events: none'
  holder.append(frame)
  return new Promise((resolve, reject) => {
    const end = () => {
      clearTimeout(timer)
      stop()
      signal?.removeEventListener('abort', abort)
      holder.remove()
    }
    const finish = (visit: Visit) => {
      end()
      resolve(visit)
    }
    const abort = () => {
      end()
      reject(new DOMException('Stopped', 'AbortError'))
    }
    const stop = page.listenTo(frame, (message) => {
      if (message.type === 'error') finish({ error: explainPageError(message) })
      else if (message.type === 'stopped') finish({ error: TOO_LONG })
      else if (message.type === 'left') finish({ error: LEFT })
      else if (message.type === 'done') finish({ error: null, done: message })
    })
    const timer = setTimeout(() => finish({ error: TOO_LONG }), LONGEST_MS)
    if (signal?.aborted) return abort()
    signal?.addEventListener('abort', abort, { once: true })
    document.body.append(holder)
    frame.getBoundingClientRect() // Gives the page its room now, and not only when the app is drawn next.
  })
}

/** Does something that moves the focus into a page, and brings it back to the button that was pressed. */
async function keepingFocus<T>(work: () => Promise<T>): Promise<T> {
  const focused = document.activeElement
  try {
    return await work()
  } finally {
    if (focused instanceof HTMLElement && document.activeElement !== focused) focused.focus({ preventScroll: true })
  }
}

/** Opens the page without tests: what it logs, or its first error. */
export async function runPage(code: string): Promise<CodeRunResult> {
  const mistake = findPageMistake(code)
  if (mistake) return { output: '', error: mistake }
  const result = await keepingFocus(() => visit(code, [], WIDE))
  return result.error ? { output: '', error: result.error } : { output: result.done.lines.join('\n'), error: null }
}

export async function checkPage(code: string, tests: TestSource[], signal?: AbortSignal): Promise<ChallengeCheckResult> {
  const failed = (error: FriendlyCodeError): ChallengeCheckResult => ({ output: '', error, passed: false, tests: [] })
  const mistake = findPageMistake(code)
  if (mistake) return failed(mistake)

  // Tests that do the same first share a visit.
  const parsed = tests.map(({ assertion }) => JSON.parse(assertion) as LiveTest)
  const keyOf = ({ do: steps = [], at = WIDE }: LiveTest) => JSON.stringify([steps, at])
  const visits = new Map(parsed.map((test) => [keyOf(test), test]))
  const pages = new Map<string, Done>()
  const error = await keepingFocus(async () => {
    const waiting = [...visits]
    while (waiting.length > 0) {
      // The first one alone: most mistakes show there already.
      const next = waiting.splice(0, pages.size === 0 ? 1 : AT_ONCE)
      const opened = await Promise.all(next.map(([, test]) => visit(code, test.do ?? [], test.at ?? WIDE, signal)))
      for (const [i, result] of opened.entries()) {
        if (result.error) return result.error
        pages.set(next[i]![0], result.done)
      }
    }
    return null
  })
  if (error) return failed(error)

  const results: ChallengeTestResult[] = []
  for (const [i, test] of parsed.entries()) {
    const problem = await look(test, pages.get(keyOf(test))!, code, test.at ?? WIDE)
    results.push({ id: tests[i]!.id, label: tests[i]!.label, passed: problem === null, ...(problem ? { detail: problem } : {}) })
  }
  return { output: '', error: null, tests: results, passed: results.length > 0 && results.every((result) => result.passed) }
}

async function look(test: LiveTest, { html, lines, sent, problem }: Done, code: string, width: number): Promise<string | null> {
  if (problem !== null) return problem
  if (sent) return FORM_SENT
  if ('logged' in test) return lines.includes(test.logged) ? null : lines.length ? `The console says “${lines[lines.length - 1]}”.` : 'Nothing was logged.'
  const { page, close } = await openPage(html, width)
  try {
    if ('focus' in test) return page.querySelector(test.focus)?.hasAttribute('data-cq-focus') ? null : 'The cursor is somewhere else.'
    return findProblem(test, page, code)
  } finally {
    close()
  }
}
