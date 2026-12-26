/** Short ways to write the CSS and the tests of a stage. */
import { code, codeHas, page, style, task } from './_builders.mjs'

/** One CSS rule. */
export const rule = (selector, ...lines) => `${selector} {\n${lines.map((line) => `  ${line};`).join('\n')}\n}`

/** Several rules, with an empty line between them. */
export const css = (...rules) => rules.filter(Boolean).join('\n\n')

/** `sheet('p{color:red;margin:0} @media (...){...}')`: compact CSS, written out the way learners see it. */
export function sheet(compact) {
  const lines = []
  let depth = 0
  const add = (line) => lines.push('  '.repeat(depth) + line)
  for (const [, words, end] of compact.replace(/\s+/g, ' ').matchAll(/([^{};]*)([{};]|$)/g)) {
    const text = words.trim()
    if (end === '{') {
      if (/[;}]$/.test(lines.at(-1) ?? '')) lines.push('')
      add(`${text.replace(/, (?![^(]*\))/g, `,\n${'  '.repeat(depth)}`)} {`)
      depth++
      continue
    }
    if (/^grid-template-areas:\s*"/.test(text)) add(`grid-template-areas:\n${text.match(/"[^"]*"/g).map((line) => `${'  '.repeat(depth + 1)}${line}`).join('\n')};`)
    else if (text) add(`${text.replace(/:\s*/, ': ')};`)
    if (end === '}') {
      depth--
      add('}')
    }
  }
  return lines.join('\n')
}

/** A page as an example in the text, with "Try it". */
export const demo = (styles, html) => code(...page(styles, html).split('\n'))

/** Tests for one selector: `on('p', { 'It is red': 'color: red' })`. */
export const on = (selector, tests, at) =>
  Object.entries(tests).map(([label, line]) => {
    const colon = line.indexOf(':')
    return [label, style(selector, line.slice(0, colon).trim(), line.slice(colon + 1).trim(), at)]
  })

/** A challenge where only the CSS changes: `html` stays, `before` becomes `after`. */
export const styled = (difficulty, title, { html, before = '', after, ...rest }) =>
  task(difficulty, title, { starter: page(before, html), solution: page(after, html), ...rest })

/** A rule for this selector (a pattern) sets this property to this value (a pattern). For what can't be measured, such as `auto`. */
export const has = (selector, property, value) => codeHas(`(?:${selector})\\s*(,[^{}]*)?\\{[^}]*(?<![\\w-])${property}\\s*:\\s*${value}`)

/** Elements with the same class. */
export const boxes = (name, ...words) => words.map((word) => `  <div class="${name}">${word}</div>`).join('\n')

/** `item('a', 'One')`: one box with these classes, in a container. */
export const item = (classes, words = '') => `  <div class="${classes}">${words}</div>`

/** A container with these lines. */
export const box = (name, ...lines) => `<div class="${name}">\n${lines.join('\n')}\n</div>`

/** Boxes in a box. */
export const inside = (outer, name, ...words) => `<div class="${outer}">\n${boxes(name, ...words)}\n</div>`

/** The same, in a rule that stands within `@media (…)` or another block whose first line matches `query`. */
export const within = (query, selector, property, value) =>
  codeHas(`@[^{}]*${query}[^{}]*\\{(?:[^{}]*\\{[^{}]*\\})*[^{}]*?(?:${selector})\\s*(,[^{}]*)?\\{[^}]*(?<![\\w-])${property}\\s*:\\s*${value}`)

/** In `@keyframes name`, this step (a pattern such as `from|0%`) sets this property to this value. */
export const frame = (name, step, property, value) =>
  codeHas(`@keyframes\\s+${name}\\s*\\{(?:[^{}]*\\{[^{}]*\\})*?[^{}]*(?<![\\w.])(?:${step})\\s*(,[^{}]*)?\\{[^}]*(?<![\\w-])${property}\\s*:\\s*${value}`)

/** The same as `within`, for people who don't want to see movement. */
export const calm = (selector, property, value) => within('prefers-reduced-motion\\s*:\\s*reduce', selector, property, value)
