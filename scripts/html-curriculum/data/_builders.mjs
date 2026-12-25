/** What HTML and CSS stage files import. The builders themselves are in ../builders.mjs. */
import { HtmlBuilders } from '../builders.mjs'

export const {
  makeTopic, makeProject, snippet, mc, qShort, code, output, task, page, shows, mistake,
  exists, count, text, order, attribute, style, row, column, gap, fits, codeHas, codeHasNot,
} = new HtmlBuilders().exports()

/** The widths that tests use (src/features/languages/html/pageFrame.ts). */
export const PHONE = 360

/** A page of MDN, the reference that web developers use. */
export const MDN = (path, label) => ({ label, url: `https://developer.mozilla.org/en-US/docs/${path}`, source: 'developer.mozilla.org' })
