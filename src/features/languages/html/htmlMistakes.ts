/**
 * Finds the first mistake in a page's HTML and CSS. A browser never complains: it guesses what was
 * meant, so a missing `>` or `}` just looks odd. This tells learners what is wrong, and where.
 *
 * It is stricter than browsers are on purpose: every element that can be closed must be closed.
 */
import type { FriendlyCodeError } from '../LanguagePack'

/** What only a browser knows about CSS. */
export interface CssRules {
  supports: (property: string, value: string) => boolean
  validSelector: (selector: string) => boolean
}

type Mistake = FriendlyCodeError & { line: number }

const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '))

const KNOWN = new Set(
  (
    'a abbr address article aside audio b bdi bdo blockquote body button canvas caption cite code colgroup data datalist dd del details dfn dialog div dl dt em ' +
    'fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header hgroup html i iframe ins kbd label legend li main map mark menu meter nav noscript object ' +
    'ol optgroup option output p picture pre progress q rp rt ruby s samp script search section select slot small span strong style sub summary sup svg table tbody ' +
    'td template textarea tfoot th thead time title tr u ul var video'
  ).split(' '),
)

/** Elements that end a paragraph: a browser closes the `<p>` before them. */
const NOT_IN_P = new Set(
  'address article aside blockquote details div dl fieldset figure footer form h1 h2 h3 h4 h5 h6 header hr main nav ol p pre section table ul'.split(' '),
)

/** The first mistake in this code, or null. */
export function findMistake(code: string, css: CssRules): Mistake | null {
  try {
    checkHtml(code, css)
    return null
  } catch (error) {
    if (error instanceof Found) return error.mistake
    throw error
  }
}

class Found extends Error {
  readonly mistake: Mistake

  constructor(mistake: Mistake) {
    super(mistake.title)
    this.mistake = mistake
  }
}

/** The messages are shown as plain text: `code` gets quotes, and a tag needs none. */
const plain = (text: string) => text.replace(/`(<[^`]*)`/g, '$1').replace(/`([^`]+)`/g, '“$1”')

/** Stops at a mistake at this place in the code. The panel shows the title and the tip; the detail stands under the line. */
function stop(code: string, at: number, title: string, detail: string, tip?: string): never {
  const before = code.slice(0, at).split('\n')
  throw new Found({
    title,
    detail: plain(detail),
    tip: plain(tip ? `${detail} ${tip}` : detail),
    line: before.length,
    column: before[before.length - 1]!.length + 1,
  })
}

// ---- HTML ----

function checkHtml(code: string, css: CssRules): void {
  const open: { name: string; at: number }[] = []
  const inSvg = () => open.some((tag) => tag.name === 'svg')
  let at = 0
  while ((at = code.indexOf('<', at)) >= 0) {
    if (code.startsWith('<!--', at)) {
      const end = code.indexOf('-->', at + 4)
      if (end < 0) stop(code, at, 'Comment not closed', 'This comment has no end, so the rest of the page disappears.', 'A comment ends with `-->`.')
      at = end + 3
      continue
    }
    if (/^<!doctype/i.test(code.slice(at, at + 9))) {
      const end = code.indexOf('>', at)
      if (end < 0) stop(code, at, 'A > is missing', 'The first line has no `>` at its end.', 'Write `<!doctype html>`.')
      at = end + 1
      continue
    }
    const spaced = /^<(?:\s+\/?|\/\s+)([a-zA-Z][\w-]*)/.exec(code.slice(at, at + 40))
    if (spaced && isElement(spaced[1]!)) {
      stop(code, at, 'Space in a tag', `There is a space at the start of the tag \`${spaced[1]}\`, so the browser shows it as text.`, 'Nothing may stand between `<` and the name.')
    }
    const tag = /^<(\/?)([a-zA-Z][\w-]*)/.exec(code.slice(at, at + 60))
    if (!tag) {
      at += 1 // A `<` in the text.
      continue
    }
    const closing = tag[1] === '/'
    const name = tag[2]!.toLowerCase()
    const { end, selfClosed } = tagEnd(code, at, `<${tag[1]}${name}`)

    if (!inSvg() && !isElement(name)) {
      stop(code, at, 'Unknown element', `HTML has no element called \`${name}\`.`, 'Check the spelling.')
    }
    if (closing) {
      closeTag(code, at, name, open)
    } else {
      if (NOT_IN_P.has(name) && open[open.length - 1]?.name === 'p') {
        const p = open[open.length - 1]!
        stop(code, p.at, 'Paragraph not closed', `A paragraph can't hold \`<${name}>\`. The \`<p>\` has to be closed first.`, 'Write `</p>` where the paragraph ends.')
      }
      if (!VOID.has(name) && !(selfClosed && inSvg())) open.push({ name, at })
    }
    at = end

    if (!closing && (name === 'style' || name === 'script')) {
      const close = new RegExp(`</${name}\\s*>`, 'i').exec(code.slice(at))
      if (!close) stop(code, tagStart(open), `<${name}> not closed`, `\`<${name}>\` has no \`</${name}>\`, so the rest of the page is read as part of it.`, `Write \`</${name}>\` after the last \`}\`.`)
      if (name === 'style') checkCss(code, at, at + close.index, css)
      at += close.index
    }
  }
  const last = open[open.length - 1]
  if (last) notClosed(code, last)
}

const tagStart = (open: { at: number }[]) => open[open.length - 1]!.at

const isElement = (name: string) => KNOWN.has(name.toLowerCase()) || VOID.has(name.toLowerCase()) || name.includes('-')

/** Where a tag ends, checking its attributes. */
function tagEnd(code: string, start: number, name: string): { end: number; selfClosed: boolean } {
  let i = start + name.length
  while (i < code.length) {
    const c = code[i]!
    if (c === '>') return { end: i + 1, selfClosed: code[i - 1] === '/' }
    if (c === '<') break
    if (c === '"' || c === "'") {
      const close = code.indexOf(c, i + 1)
      const value = close < 0 ? null : code.slice(i + 1, close)
      if (value === null || /[<\n]/.test(value) || !/[\s/>]/.test(code[close + 1] ?? '>')) {
        stop(code, i, 'Quote not closed', `A value in \`${name}\` starts with ${c} but doesn't end with one.`, 'Quotes always come in pairs.')
      }
      i = close
    }
    i += 1
  }
  return stop(code, start, 'A > is missing', `The tag \`${name}\` isn't finished: its \`>\` is missing.`, `Write \`${name}>\`.`)
}

function closeTag(code: string, at: number, name: string, open: { name: string; at: number }[]): void {
  if (VOID.has(name)) stop(code, at, 'Nothing to close', `\`<${name}>\` stands alone: it has no closing tag.`, `Delete \`</${name}>\`.`)
  const last = open[open.length - 1]
  if (last?.name === name) {
    open.pop()
    return
  }
  if (last && open.some((tag) => tag.name === name)) notClosed(code, last)
  stop(code, at, 'Nothing to close', `\`</${name}>\` closes something that was never opened.`, last ? `The tag that is open here is \`<${last.name}>\`.` : `Is \`<${name}>\` missing before it?`)
}

function notClosed(code: string, tag: { name: string; at: number }): never {
  return stop(code, tag.at, `<${tag.name}> not closed`, `\`<${tag.name}>\` has no \`</${tag.name}>\`.`, 'The closing tag has a `/` before the name.')
}

// ---- CSS ----

/** Checks the CSS between two places in the code. */
function checkCss(code: string, from: number, to: number, css: CssRules): void {
  const openComment = /\/\*(?![\s\S]*?\*\/)/.exec(code.slice(from, to))
  if (openComment) stop(code, from + openComment.index, 'Comment not closed', 'This comment has no end.', 'A comment in CSS ends with `*/`.')
  // Blanked out, so that every place stays the same.
  const text = code.slice(0, to).replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
  let i = from

  const skipSpace = () => {
    while (i < to && /\s/.test(text[i]!)) i += 1
  }
  /** Reads up to one of these signs, but not inside quotes or parentheses. */
  const readTo = (signs: string) => {
    const start = i
    let depth = 0
    while (i < to) {
      const c = text[i]!
      if (depth === 0 && signs.includes(c)) break
      if (c === '(') depth += 1
      else if (c === ')') depth = Math.max(0, depth - 1)
      else if (c === '"' || c === "'") {
        const close = text.indexOf(c, i + 1)
        if (close < 0 || close >= to || text.slice(i, close).includes('\n')) stop(code, i, 'Quote not closed', `This text starts with ${c} but doesn't end with one.`)
        i = close
      } else if (c === '{' || c === '}') break // A parenthesis that isn't closed.
      i += 1
    }
    return { start, value: text.slice(start, i).trim() }
  }

  const rules = (inside: boolean) => {
    for (;;) {
      skipSpace()
      if (i >= to) return
      if (text[i] === '}') {
        if (inside) return
        stop(code, i, 'One } too many', 'This `}` closes nothing.', 'Each `{` has exactly one `}`.')
      }
      const { start, value } = readTo('{;}')
      if (value.startsWith('@') && text[i] === ';') {
        i += 1
        continue
      }
      if (text[i] !== '{') stop(code, start, 'A { is missing', `After \`${value.split('\n')[0]}\`, CSS expects \`{\`.`, 'A rule looks like this: `h1 { color: red; }`')
      const opened = i
      i += 1
      if (/^@(media|supports|container|layer)\b/.test(value)) rules(true)
      else if (/^@(-webkit-)?keyframes\b/.test(value)) rules(true)
      else {
        if (value === '') stop(code, start, 'Selector missing', 'Nothing stands before this `{`.', 'Say what the rule is for, such as `h1`.')
        const step = /^(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*$/.test(value)
        if (!value.startsWith('@') && !step && !css.validSelector(value)) {
          stop(code, start, 'Selector not understood', `\`${value}\` isn't a selector that CSS knows.`, 'An element is just its name (`h1`), a class starts with a dot (`.card`).')
        }
        declarations()
      }
      if (text[i] !== '}') stop(code, opened, 'A } is missing', 'This `{` is never closed.', 'Write `}` after the last line of the rule.')
      i += 1
    }
  }

  const declarations = () => {
    for (;;) {
      skipSpace()
      if (i >= to || text[i] === '}') return
      const { start, value } = readTo(';{}')
      if (text[i] === '{') stop(code, start, 'A } is missing', 'A new rule starts here, but the one before it isn\'t closed.', 'Write `}` after the last line of the rule.')
      if (value !== '') declaration(start, value)
      if (text[i] === ';') i += 1
    }
  }

  const declaration = (start: number, whole: string) => {
    const colon = whole.indexOf(':')
    if (colon < 0) stop(code, start, 'A : is missing', `\`${whole.split('\n')[0]}\` has no colon.`, 'It is always `property: value;`')
    const property = whole.slice(0, colon).trim()
    const value = whole.slice(colon + 1).replace(/!\s*important\s*$/, '').trim()
    if (property.startsWith('--')) return
    const next = /\n[ \t]*[\w-]+[ \t]*:/.exec(value)
    if (next || /[a-z\d%)][ \t]+[a-z-]+[ \t]*:/i.test(value)) {
      stop(code, start, 'A ; is missing', `The semicolon after \`${property}: ${(next ? value.slice(0, next.index) : value.split(/\s/)[0]!).trim()}\` is missing.`, 'Each line in a rule ends with `;`.')
    }
    if (!css.supports(property, 'inherit')) stop(code, start, 'Unknown property', `CSS has no property called \`${property}\`.`, 'Check the spelling. CSS uses American spelling: `color`, `center`.')
    if (value === '') stop(code, start, 'A value is missing', `\`${property}\` has no value.`, 'It is always `property: value;`')
    if (!value.includes('var(') && !css.supports(property, value)) {
      stop(code, start, 'Value not understood', `\`${property}\` can't be \`${value}\`.`, /\d\s+(px|rem|em|%)/.test(value) ? 'There is no space between a number and its unit: `16px`.' : /^\d+$/.test(value) ? 'Is a unit missing, such as `px`?' : 'Check the spelling of the value.')
    }
  }

  rules(false)
}
