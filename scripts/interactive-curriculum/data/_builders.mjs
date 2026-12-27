/** What the stage files import. The builders themselves are in ../builders.mjs. */
import { InteractiveBuilders } from '../builders.mjs'

export { MDN, PHONE } from '../../html-curriculum/data/_builders.mjs'

export const {
  makeTopic, makeProject, snippet, mc, qShort, code, output, task, live, shows, mistake,
  exists, count, text, order, attribute, style, row, column, gap, fits, codeHas, codeHasNot,
  after, click, clicks, doubleClick, point, down, up, type, press, wait, store, reload, reopen, shown, hidden, logged, focused, saved,
} = new InteractiveBuilders().exports()
