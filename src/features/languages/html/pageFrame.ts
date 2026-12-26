/** The sealed frame a learner's page is shown and checked in (PagePreview.tsx, pageHarness.ts). */
import { withPictures } from './pictures.ts'

/** The widths a page is shown and checked at. */
export const PHONE = 360
export const WIDE = 800

/** A page may show itself and the app's pictures. It can't load or send anything, and no script runs. */
const RULES = "default-src 'none'; style-src 'unsafe-inline'; img-src data:"

const head = (rules: string) =>
  '<!doctype html><meta charset="utf-8" data-cq>' +
  `<meta http-equiv="Content-Security-Policy" content="${rules}" data-cq>` +
  '<meta name="viewport" content="width=device-width, initial-scale=1" data-cq>'

/** What a frame may do: nothing. The app may read it (same origin), but no script runs in it. */
export const FRAME_RIGHTS = 'allow-same-origin'

/**
 * Marks the element a link has led to. A real jump would make the browser scroll the app, too, so
 * the page's `:target` rules look for this attribute instead (it weighs the same as `:target`).
 */
const TARGET = 'data-cq-target'

function withTargets(code: string): string {
  return code.replace(/<style\b[^>]*>[\s\S]*?(<\/style|$)/gi, (styles) => styles.replace(/:target(?![-\w])/gi, `[${TARGET}]`))
}

/**
 * The learner's code as a whole page, for a frame's `srcdoc`. An interactive page
 * (interactive/livePage.ts) has `rules` of its own and a script `before` the learner's code, which
 * is told how many lines stand before that code.
 */
export function pageSource(code: string, rules = RULES, before?: (linesBefore: number) => string): string {
  const lines = before ? before(0).split('\n').length - 1 : 0
  return head(rules) + (before?.(lines) ?? '') + withPictures(withTargets(code))
}

/** Takes out what `pageSource` added, once the page is open (its rules stay in force). */
export function tidyPage(page: Document): void {
  page.querySelectorAll('[data-cq]').forEach((element) => element.remove())
}

/** Follows a link to a place on the same page (`#prices`), without leaving the frame. */
export function jumpTo(page: Document, href: string): void {
  if (!href.startsWith('#')) return
  const view = page.defaultView!
  const place = page.getElementById(decodeURIComponent(href.slice(1)))
  page.querySelectorAll(`[${TARGET}]`).forEach((element) => element.removeAttribute(TARGET))
  place?.setAttribute(TARGET, '')
  if (!place && href !== '#' && href !== '#top') return
  const top = place ? place.getBoundingClientRect().top + view.scrollY - parseFloat(view.getComputedStyle(place).scrollMarginTop) : 0
  view.scrollTo({ top })
}
