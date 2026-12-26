/**
 * The sealed page a learner's JavaScript runs in. The frame has an origin of its own, so its scripts
 * can't reach the app, its pages or the saved progress, and its rules let nothing be loaded, sent or
 * opened. The app can't look inside either: inside.js, which runs before the learner's scripts, tells
 * it what happens with messages.
 */
import type { FriendlyCodeError } from '../LanguagePack'
import { pageSource } from '../html/pageFrame.ts'
import { picturesFor } from '../html/pictures.ts'
import { mistakeIn } from '../html/pageHarness.ts'
import { findScriptMistake, guardPage } from './guardScripts.ts'
import inside from './inside.js?raw'

/**
 * Scripts may run, but without `allow-same-origin` they belong to nobody. NEVER add that here: a
 * script could then read and change everything in the app. `allow-forms` only lets the `submit` event
 * happen; the page's rules (`form-action`) keep forms from being sent.
 */
export const LIVE_RIGHTS = 'allow-scripts allow-forms'

/** What a Check does on the page before it looks. */
/** An element, or a place in it: `['#field', 10, 20]`, in pixels from its top left corner. */
export type Where = string | [selector: string, x: number, y: number]

export type Step =
  | { click: Where }
  | { doubleClick: string }
  | { point: Where | null }
  | { down: Where }
  | { up: Where }
  | { type: [selector: string, text: string] }
  | { press: string }
  | { wait: number }

/** What inside.js tells the app. */
export type LiveMessage =
  | { type: 'start' }
  | { type: 'open' }
  | { type: 'height'; height: number }
  | { type: 'log'; lines: string[] }
  | { type: 'error'; name: string; message: string; line?: number }
  | { type: 'stopped' }
  | { type: 'sent' }
  /** From `listenTo`: it opened another page, or itself again. */
  | { type: 'left' }
  | { type: 'done'; html: string; lines: string[]; sent: boolean; problem: string | null }

export interface LivePage {
  /** For the frame's `srcdoc`. */
  source: string
  /** Listens to the page in this frame, until the function it gives back is called. */
  listenTo: (frame: HTMLIFrameElement, heard: (message: LiveMessage) => void) => () => void
}

/** How long the page's message may take after the frame has opened. */
const LATE_MS = 500

const secret = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join('')

/** The first mistake that can be seen without running the page. */
export function findPageMistake(code: string): FriendlyCodeError | null {
  return mistakeIn(code) ?? findScriptMistake(code)
}

/** The learner's page, ready for a frame's `srcdoc`. The code must have no mistake that `findPageMistake` finds. */
export function livePage(code: string, steps?: Step[]): LivePage {
  const nonce = secret()
  const token = secret()
  const rules = `default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'nonce-${nonce}'; form-action 'none'; base-uri 'none'`
  const page = pageSource(guardPage(code, nonce), rules, (linesBefore) => {
    const settings = JSON.stringify({ token, steps, linesBefore, pictures: picturesFor(code) }).replace(/</g, '\\u003c')
    return `<script nonce="${nonce}" data-cq>(${inside})(${settings})</script>`
  })
  return {
    source: page,
    listenTo: (frame, heard) => {
      let starts = 0
      let loads = 0
      let open = false
      let late: ReturnType<typeof setTimeout> | undefined
      const listen = (event: MessageEvent) => {
        const message = event.data as ({ cq?: unknown } & LiveMessage) | null
        if (event.source !== frame.contentWindow || !message || message.cq !== token) return
        if (message.type === 'open') open = true
        if (message.type === 'start') starts += 1
        heard(starts > 1 ? { type: 'left' } : message)
      }
      const load = () => {
        loads += 1
        if (loads > 1) heard({ type: 'left' })
        else late = setTimeout(() => !open && heard({ type: 'left' }), LATE_MS)
      }
      window.addEventListener('message', listen)
      frame.addEventListener('load', load)
      return () => {
        clearTimeout(late)
        window.removeEventListener('message', listen)
        frame.removeEventListener('load', load)
      }
    },
  }
}
