/** The sealed frame a learner's page is shown and checked in (PagePreview.tsx, pageHarness.ts). */
import { withPictures } from './pictures.ts'

/** The widths a page is shown and checked at. */
export const PHONE = 360
export const WIDE = 800

const HEAD =
  '<!doctype html><meta charset="utf-8" data-cq>' +
  `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:" data-cq>` +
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

/** The learner's code as a whole page, for a frame's `srcdoc`. */
export function pageSource(code: string): string {
  return HEAD + withPictures(withTargets(code))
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
