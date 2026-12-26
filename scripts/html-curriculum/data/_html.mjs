/** Short ways to write tables and forms, for the stages of "Forms and tables". */

const cells = (tag, row, attributes = '') => row.map((cell) => (cell.startsWith('<') ? `    ${cell}` : `    <${tag}${attributes}>${cell}</${tag}>`)).join('\n')

/** One row. A cell that starts with `<` is taken as it is. */
export const tr = (tag, row, attributes) => `  <tr>\n${cells(tag, row, attributes)}\n  </tr>`

const deeper = (text) => text.replace(/^/gm, '  ')
const part = (name, rows) => (rows ? `  <${name}>\n${deeper(rows)}\n  </${name}>` : '')

/** A table with `thead`, `tbody` and maybe `tfoot`. The first row is the head. */
export const table = ({ caption, head, rows, foot, first = 'td', scope = false }) => {
  const line = (row) => (first === 'th' ? [`<th${scope ? ' scope="row"' : ''}>${row[0]}</th>`, ...row.slice(1)] : row)
  return ['<table>', caption && `  <caption>${caption}</caption>`, part('thead', tr('th', head, scope ? ' scope="col"' : '')), part('tbody', rows.map((row) => tr('td', line(row))).join('\n')), foot && part('tfoot', tr('td', line(foot))), '</table>'].filter(Boolean).join('\n')
}

/** A label with its field. `rest` are more attributes. */
export const field = (id, label, type = 'text', rest = '') => `  <label for="${id}">${label}</label>\n  <input id="${id}" name="${id}" type="${type}"${rest ? ` ${rest}` : ''}>`

/** A form with these parts. */
export const form = (...parts) => `<form>\n${parts.join('\n')}\n</form>`

/** A checkbox or radio button in its label. */
export const choice = (type, name, value, words, rest = '') => `  <label><input type="${type}" name="${name}" value="${value}"${rest ? ` ${rest}` : ''}> ${words}</label>`

/** A group of fields with a title. */
export const group = (title, ...parts) => `  <fieldset>\n    <legend>${title}</legend>\n${deeper(parts.join('\n'))}\n  </fieldset>`

/** A list to open. Options are words, or `[value, words]`. */
export const select = (id, label, options, rest = '') =>
  `  <label for="${id}">${label}</label>\n  <select id="${id}" name="${id}"${rest ? ` ${rest}` : ''}>\n${options.map((option) => (Array.isArray(option) ? `    <option value="${option[0]}">${option[1]}</option>` : `    <option>${option}</option>`)).join('\n')}\n  </select>`

/** A field for several lines. */
export const area = (id, label, rest = '') => `  <label for="${id}">${label}</label>\n  <textarea id="${id}" name="${id}"${rest ? ` ${rest}` : ''}></textarea>`
