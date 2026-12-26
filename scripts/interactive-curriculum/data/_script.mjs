/** Short ways to write the scripts that stand in almost every page of this course. */
import { live } from './_builders.mjs'

const indent = (text) => text.split('\n').map((line) => (line ? `  ${line}` : '')).join('\n')

/** `find({ button: '#go', out: 'p' })` → one `const … = document.querySelector("…")` line each. */
export const find = (names) => Object.entries(names).map(([name, selector]) => `const ${name} = document.querySelector("${selector}")`).join('\n')

/** `on('button', 'click', 'draw()')` → an `addEventListener` with this body. */
export const on = (name, event, body, parameter = '') => `${name}.addEventListener("${event}", (${parameter}) => {\n${indent(body)}\n})`

/** Parts of a script, with an empty line between them. */
export const script = (...parts) => parts.join('\n\n')

/** A challenge's starter and solution: the same HTML and CSS, with another script. */
export const both = (html, before, after, css) => ({ starter: live(html, before, css), solution: live(html, after, css) })
