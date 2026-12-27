/** Short ways to write the scripts that stand in almost every page of this course. */
import { live, shows, text } from './_builders.mjs'

const indent = (text) => text.split('\n').map((line) => (line ? `  ${line}` : '')).join('\n')

/** `find({ button: '#go', out: 'p' })` → one `const … = document.querySelector("…")` line each. */
export const find = (names) => Object.entries(names).map(([name, selector]) => `const ${name} = document.querySelector("${selector}")`).join('\n')

/** `on('button', 'click', 'draw()')` → an `addEventListener` with this body. */
export const on = (name, event, body, parameter = '') => `${name}.addEventListener("${event}", (${parameter}) => {\n${indent(body)}\n})`

/** Parts of a script, with an empty line between them. */
export const script = (...parts) => parts.join('\n\n')

/** A challenge's starter and solution: the same HTML and CSS, with another script. */
export const both = (html, before, after, css) => ({ starter: live(html, before, css), solution: live(html, after, css) })

/** `listen('#go', 'draw()')` → the element is only needed for this listener. */
export const listen = (selector, body, event = 'click', parameter = '') => `document.querySelector("${selector}")${on('', event, body, parameter)}`

/** For a question: this expression has this value, written as text. `html` stands above. */
export const gives = (expression, value, html = '', before = '') =>
  shows(live(`${html}<output></output>`, `${before ? `${before}\n` : ''}document.querySelector("output").textContent = String(${expression})`), text('output', value))

/** For a question: after this script, the page passes the test. */
export const does = (html, js, assertion, css) => shows(live(html, js, css), assertion)

const deeper = (text) => text.split('\n').map((line) => (line ? `    ${line}` : '')).join('\n')
/** `each('.card', 'card', 'card.remove()')` → a loop that gives each of them a listener. */
export const each = (selector, name, body, event = 'click', parameter = '') =>
  `for (const ${name} of document.querySelectorAll("${selector}")) {\n  ${name}.addEventListener("${event}", (${parameter}) => {\n${deeper(body)}\n  })\n}`
