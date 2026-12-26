// Pages from data: Tables from data. Columns as data, formats, sort by a click, totals, highlighting, choosing columns.
import { after, attribute, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'
import { EL } from './edit.mjs'

const TEAMS = 'const teams = [\n  { name: "Lions", won: 4, goals: 11 },\n  { name: "Bears", won: 6, goals: 9 },\n  { name: "Foxes", won: 1, goals: 3 },\n]'
const TABLE = '<table>\n  <thead id="head"></thead>\n  <tbody id="body"></tbody>\n</table>'
const COLUMNS = 'const columns = [\n  { key: "name", title: "Team" },\n  { key: "won", title: "Won" },\n  { key: "goals", title: "Goals" },\n]'
const HEAD = 'document.querySelector("#head").replaceChildren(\n  el("tr", {}, ...columns.map((column) => el("th", {}, column.title))),\n)'
const BODY = 'document.querySelector("#body").replaceChildren(...teams.map((team) =>\n  el("tr", {}, ...columns.map((column) => el("td", {}, team[column.key]))),\n))'
const CSS = 'th,\ntd {\n  padding: 4px 10px;\n  border-bottom: 1px solid lightgray;\n  text-align: left;\n}'
const SORTED = 'let by = "name"\nlet up = true'
const COMPARE = 'function compare(a, b) {\n  const order = typeof a[by] === "number" ? a[by] - b[by] : a[by].localeCompare(b[by])\n  return up ? order : -order\n}'
const CHOOSE = 'function sortBy(key) {\n  up = key === by ? !up : true\n  by = key\n  draw()\n}'
const DRAW_SORT = 'function draw() {\n  document.querySelector("#head").replaceChildren(\n    el("tr", {}, ...columns.map((column) =>\n      el("th", {}, el("button", { onclick: () => sortBy(column.key) }, column.title)),\n    )),\n  )\n  document.querySelector("#body").replaceChildren(...teams.toSorted(compare).map((team) =>\n    el("tr", {}, ...columns.map((column) => el("td", {}, team[column.key]))),\n  ))\n}'

export default makeTopic({
  id: 'data_tables',
  title: 'Tables from data',
  paragraphs: [
    'In a table, there is a pattern in both directions: each entry is a row, and each of its values a cell. So it takes two `map`s, one inside the other:',
    code(...BODY.split('\n')),
    '**The columns are data as well.** A list says which ones there are, in which order, and what they are called:',
    code(...COLUMNS.split('\n')),
    '**`team[column.key]`** takes the value whose name is in a variable. With `team.key`, JavaScript would look for something that is really called "key".',
    '**A new column** is then just one line in this list. The rest of the script stays as it is.',
    '**Each column can have its own format:** `show: (team) => `$${team.price}``. A function in the data is no problem.',
    '**Sort by a click** on the title: the state has the column, `by`, and the direction, `up`. A second click on the same one turns it around.',
    '**Titles that can be clicked are buttons.** Otherwise, nobody reaches them with the keyboard.',
  ],
  sandboxCode: live(TABLE, script(TEAMS, COLUMNS, SORTED, EL, COMPARE, CHOOSE, DRAW_SORT, 'draw()'), CSS),
  sandboxSnippets: [
    snippet('A name in a variable', live('<p>Look at the console.</p>', 'const team = { name: "Lions", won: 4 }\nconst key = "won"\nconsole.log(team[key])\nconsole.log(team.key)')),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/table', 'MDN: table'),
  challenges: [
    task('easy', 'Row by row', {
      prompt: 'Fill `#body`: one `tr` for each team, with three `td`s: the name, how often they won, and the goals.',
      ...both(`<table>\n  <thead>\n    <tr><th>Team</th><th>Won</th><th>Goals</th></tr>\n  </thead>\n  <tbody id="body"></tbody>\n</table>`, script(TEAMS, EL) + '\n', script(TEAMS, EL, 'document.querySelector("#body").replaceChildren(...teams.map((team) =>\n  el("tr", {}, el("td", {}, team.name), el("td", {}, team.won), el("td", {}, team.goals)),\n))'), CSS),
      hint: '`el("tr", {}, el("td", {}, team.name), …)`, for each team.',
      tests: [['Three rows', count('#body tr', 3)], ['Nine cells', count('#body td', 9)], ['The bears have won 6', text('#body tr:nth-child(2) td:nth-child(2)', '6')]],
    }),
    task('easy', 'Always undefined', {
      prompt: 'The table is there, but it is empty, or full of `undefined`. The key is in a variable. Repair one place.',
      ...both(TABLE, script(TEAMS, COLUMNS, EL, HEAD, BODY.replace('team[column.key]', 'team.key')), script(TEAMS, COLUMNS, EL, HEAD, BODY), CSS),
      hint: '`team[column.key]`, with square brackets.',
      tests: [['The lions', text('#body tr:nth-child(1) td', 'Lions')], ['Their goals', text('#body tr:nth-child(1) td:nth-child(3)', '11')]],
    }),
    task('easy', 'One more column', {
      prompt: 'The teams also have a `city`. Show it as the **second** column, with the title `City`. You only have to change `columns`.',
      ...both(TABLE, script(TEAMS.replace('won: 4', 'city: "Rome", won: 4').replace('won: 6', 'city: "Oslo", won: 6').replace('won: 1', 'city: "Lima", won: 1'), COLUMNS, EL, HEAD, BODY), script(TEAMS.replace('won: 4', 'city: "Rome", won: 4').replace('won: 6', 'city: "Oslo", won: 6').replace('won: 1', 'city: "Lima", won: 1'), COLUMNS.replace('{ key: "won"', '{ key: "city", title: "City" },\n  { key: "won"'), EL, HEAD, BODY), CSS),
      hint: '`{ key: "city", title: "City" }`, after the first one.',
      tests: [['Four titles', count('#head th', 4)], ['The second is City', text('#head th:nth-child(2)', 'City')], ['Oslo', text('#body tr:nth-child(2) td:nth-child(2)', 'Oslo')]],
    }),
    task('medium', 'Each its own format', {
      prompt: 'Some columns have a function `show`. If there is one, it says what is in the cell, and otherwise it is the value as before. Prices look like `$2.50` then, and `stock` says `yes` or `no`.',
      ...both(TABLE, script('const things = [\n  { name: "Tea", price: 2.5, stock: true },\n  { name: "Cake", price: 4, stock: false },\n]\nconst columns = [\n  { key: "name", title: "Name" },\n  { key: "price", title: "Price", show: (thing) => `$${thing.price.toFixed(2)}` },\n  { key: "stock", title: "In stock", show: (thing) => (thing.stock ? "yes" : "no") },\n]', EL, HEAD, BODY.replace('teams', 'things').replaceAll('team', 'thing')), script('const things = [\n  { name: "Tea", price: 2.5, stock: true },\n  { name: "Cake", price: 4, stock: false },\n]\nconst columns = [\n  { key: "name", title: "Name" },\n  { key: "price", title: "Price", show: (thing) => `$${thing.price.toFixed(2)}` },\n  { key: "stock", title: "In stock", show: (thing) => (thing.stock ? "yes" : "no") },\n]', EL, HEAD, BODY.replace('teams', 'things').replaceAll('team', 'thing').replace('thing[column.key]', 'column.show ? column.show(thing) : thing[column.key]')), CSS),
      hint: '`column.show ? column.show(thing) : thing[column.key]`',
      tests: [['A price', text('#body tr:nth-child(1) td:nth-child(2)', '$2.50')], ['Yes', text('#body tr:nth-child(1) td:nth-child(3)', 'yes')], ['No', text('#body tr:nth-child(2) td:nth-child(3)', 'no')], ['The name as before', text('#body tr:nth-child(2) td:nth-child(1)', 'Cake')]],
    }),
    task('medium', 'All together', {
      prompt: 'At the bottom, in `#foot`, there is a row with the sums: `All` in the first cell, and then the sum of each column of numbers.',
      ...both(TABLE.replace('</table>', '  <tfoot id="foot"></tfoot>\n</table>'), script(TEAMS, COLUMNS, EL, HEAD, BODY), script(TEAMS, COLUMNS, EL, HEAD, BODY, 'const sum = (key) => teams.reduce((total, team) => total + team[key], 0)\ndocument.querySelector("#foot").replaceChildren(\n  el("tr", {}, ...columns.map((column) => el("td", {}, column.key === "name" ? "All" : sum(column.key)))),\n)'), CSS),
      hint: 'A function `sum(key)` adds up `team[key]` for all teams. The first column says `All` instead.',
      tests: [['One row', count('#foot tr', 1)], ['All', text('#foot td:nth-child(1)', 'All')], ['Won', text('#foot td:nth-child(2)', '11')], ['Goals', text('#foot td:nth-child(3)', '23')]],
    }),
    task('medium', 'The best one', {
      prompt: 'In each column of numbers, the cell with the largest value gets the class `best`. It should also be right for other data.',
      ...both(TABLE, script(TEAMS, COLUMNS, EL, HEAD, BODY), script(TEAMS, COLUMNS, EL, HEAD, 'const best = (key) => Math.max(...teams.map((team) => team[key]))', BODY.replace('el("td", {}, team[column.key])', '{\n    const value = team[column.key]\n    return el("td", { className: value === best(column.key) ? "best" : "" }, value)\n  }')), `${CSS}\n\n.best {\n  font-weight: bold;\n  background-color: gold;\n}`),
      hint: '`Math.max(...teams.map((team) => team[key]))` is the largest. For names, this is `NaN`, and nothing is equal to `NaN`.',
      tests: [['Two best ones', count('.best', 2)], ['The bears have won most', exists('#body tr:nth-child(2) td:nth-child(2).best')], ['The lions have most goals', exists('#body tr:nth-child(1) td:nth-child(3).best')]],
    }),
    task('hard', 'Sort by a click', {
      prompt: 'The titles are buttons already. A click sorts by this column, from small to large, or from A to Z. A second click on the same one turns it around. At first, it is sorted by name.',
      ...both(TABLE, script(TEAMS, COLUMNS, SORTED, EL, 'function sortBy(key) {\n  \n}', DRAW_SORT.replace('.toSorted(compare)', ''), 'draw()'), script(TEAMS, COLUMNS, SORTED, EL, COMPARE, CHOOSE, DRAW_SORT, 'draw()'), CSS),
      hint: 'In `sortBy`: if `key === by`, then `up = !up`, otherwise `up = true`. Subtract numbers, and compare texts with `localeCompare`.',
      tests: [['By name', text('#body tr:nth-child(1) td', 'Bears')], ['By wins', after([click('th:nth-child(2) button')], text('#body tr:nth-child(1) td', 'Foxes'))], ['Turned around', after(clicks('th:nth-child(2) button', 2), text('#body tr:nth-child(1) td', 'Bears'))], ['Numbers as numbers', after(clicks('th:nth-child(3) button', 2), text('#body tr:nth-child(1) td', 'Lions'))], ['Another column starts from small', after([...clicks('th:nth-child(2) button', 2), click('th:nth-child(3) button')], text('#body tr:nth-child(1) td', 'Foxes'))]],
    }),
    task('hard', 'Everybody can see it', {
      prompt: 'Show how it is sorted: the title of this column has an arrow, ` ▲` or ` ▼`, in its button. And its `th` has the attribute `aria-sort`, `ascending` or `descending`, for screen readers. The other titles have neither.',
      ...both(TABLE, script(TEAMS, COLUMNS, SORTED, EL, COMPARE, CHOOSE, DRAW_SORT, 'draw()'), script(TEAMS, COLUMNS, SORTED, EL, COMPARE, CHOOSE, 'function title(column) {\n  const arrow = up ? " ▲" : " ▼"\n  const words = column.key === by ? column.title + arrow : column.title\n  const cell = el("th", {}, el("button", { onclick: () => sortBy(column.key) }, words))\n  if (column.key === by) {\n    cell.setAttribute("aria-sort", up ? "ascending" : "descending")\n  }\n  return cell\n}', DRAW_SORT.replace(/\.\.\.columns\.map\(\(column\) =>\n.*\n {4}\)\),/, '...columns.map(title)),'), 'draw()'), CSS),
      hint: 'A function of its own for a title. `cell.setAttribute("aria-sort", …)`, but only if `column.key === by`.',
      tests: [['The arrow', text('th:nth-child(1) button', 'Team ▲')], ['For the ears', attribute('th:nth-child(1)', 'aria-sort', 'ascending')], ['The others have none', text('th:nth-child(2) button', 'Won')], ['Turned around', after([click('th:nth-child(1) button')], attribute('th:nth-child(1)', 'aria-sort', 'descending'))], ['Another column', after([click('th:nth-child(2) button')], text('th:nth-child(2) button', 'Won ▲'))], ['Only one', after([click('th:nth-child(2) button')], count('[aria-sort]', 1))]],
    }),
    task('expert', 'Which columns?', {
      prompt: 'Above the table, there is a checkbox for each column, made from `columns`. All are ticked at first. Whoever unticks one hides this column, in the head and in the body. The last one can\'t be unticked: it is disabled then.',
      ...both(`<div id="choice"></div>\n${TABLE}`, script(TEAMS, COLUMNS, EL, 'let hiddenKeys = []', 'function draw() {\n  \n}', 'draw()'), script(TEAMS, COLUMNS, EL, 'let hiddenKeys = []', 'function flip(key) {\n  hiddenKeys = hiddenKeys.includes(key) ? hiddenKeys.filter((one) => one !== key) : [...hiddenKeys, key]\n  draw()\n}', 'function draw() {\n  const visible = columns.filter((column) => !hiddenKeys.includes(column.key))\n  document.querySelector("#choice").replaceChildren(...columns.map((column) => {\n    const checked = visible.includes(column)\n    return el("label", {},\n      el("input", {\n        type: "checkbox",\n        value: column.key,\n        checked,\n        disabled: checked && visible.length === 1,\n        onchange: () => flip(column.key),\n      }),\n      ` ${column.title} `,\n    )\n  }))\n  document.querySelector("#head").replaceChildren(\n    el("tr", {}, ...visible.map((column) => el("th", {}, column.title))),\n  )\n  document.querySelector("#body").replaceChildren(...teams.map((team) =>\n    el("tr", {}, ...visible.map((column) => el("td", {}, team[column.key]))),\n  ))\n}', 'draw()'), CSS),
      hint: 'Work out the visible columns first, with `filter`. The head and the body only use those. Disabled is: ticked, and `visible.length === 1`.',
      tests: [['Three checkboxes', count('#choice input[checked]', 3)], ['Without wins', after([click('[value="won"]')], count('#head th', 2))], ['Also in the body', after([click('[value="won"]')], text('#body td:nth-child(2)', '11'))], ['Back', after(clicks('[value="won"]', 2), text('#head th:nth-child(2)', 'Won'))], ['The last one is locked', after([click('[value="won"]'), click('[value="name"]')], exists('[value="goals"][disabled]'))], ['The others are free', after([click('[value="won"]'), click('[value="name"]')], count('#choice [disabled]', 1))]],
    }),
    task('expert', 'Any table at all', {
      prompt: 'Write the whole page with a function `table(columns, rows)`, which gives back a complete `table` element: with `thead`, titles in `th`, `tbody` and cells in `td`. Use it for **two** quite different lists in `#page`: `#one table` and `#two table`, with different columns.\n\n- each table has at least two columns and two rows\n- numbers have the class `number` in their cell, texts don\'t\n- a missing value (`undefined`) is shown as `–`; there is at least one',
      hint: '`typeof value === "number"` for the class, and `value ?? "–"` for what is missing.',
      solution: live('<main id="page">\n  <section id="one"></section>\n  <section id="two"></section>\n</main>', script(EL, 'function cell(value) {\n  return el("td", { className: typeof value === "number" ? "number" : "" }, value ?? "–")\n}', 'function table(columns, rows) {\n  return el("table", {},\n    el("thead", {}, el("tr", {}, ...columns.map((column) => el("th", {}, column.title)))),\n    el("tbody", {}, ...rows.map((row) => el("tr", {}, ...columns.map((column) => cell(row[column.key]))))),\n  )\n}', 'document.querySelector("#one").append(table(\n  [{ key: "name", title: "Animal" }, { key: "legs", title: "Legs" }],\n  [{ name: "Cat", legs: 4 }, { name: "Snake" }],\n))\ndocument.querySelector("#two").append(table(\n  [{ key: "town", title: "Town" }, { key: "people", title: "People" }, { key: "river", title: "River" }],\n  [{ town: "Rome", people: 2800000, river: "Tiber" }, { town: "Oslo", people: 700000 }],\n))'), `${CSS}\n\n.number {\n  text-align: right;\n}`),
      tests: [['Two tables', exists('#one table tbody tr ~ tr')], ['The second', exists('#two table tbody tr ~ tr')], ['Titles', exists('#one thead th ~ th')], ['Numbers', exists('td.number')], ['Texts aren\'t numbers', exists('td:not(.number)')], ['One function', codeHas('table\\([\\s\\S]*table\\([\\s\\S]*table\\(')], ['Something is missing', codeHas('\\?\\?|undefined')]],
    }),
  ],
  questions: [
    mc('`key` is `"won"`. How do you get the value of `team`?', ['`team[key]`', '`team.key`', '`team("won")`', '`key.team`'], 0, 'With square brackets, the name comes from the variable.', gives('team[key]', '4', '', 'const team = { won: 4 }\nconst key = "won"')),
    mc('How many `map`s does a table need for its cells?', ['Two, one inside the other', 'One', 'None', 'One for each cell'], 0, 'One for the rows, and in it one for the columns.'),
    mc('Why write the columns as a list?', ['A new column is then only one more line', 'Because tables need it', 'It is faster', 'So that they are sorted'], 0, 'The head, the body and the sums all follow it.'),
    mc('What does `value ?? "–"` give if `value` is 0?', ['0', '–', 'An error', '`undefined`'], 0, '`??` only steps in for `null` and `undefined`. With `||`, it would be the dash.', gives('0 ?? "–"', '0')),
    mc('Somebody clicks on the same title twice. What do they expect?', ['The order turns around', 'Nothing', 'The column disappears', 'The table is emptied'], 0, 'That\'s how it works everywhere.'),
    mc('Why is there a `button` in a title that can be clicked?', ['It can also be reached with the keyboard', 'It looks better', '`th` can\'t have listeners', 'Because of the arrow'], 0, 'And a screen reader says that something can be done here.'),
    mc('What is `typeof 4`?', ['`"number"`', '`"digit"`', '`true`', '`"text"`'], 0, 'A text with the kind of value.', gives('typeof 4', 'number')),
    mc('What does `-order` do in a function that compares?', ['It turns the order around', 'It makes everything negative', 'It deletes the last one', 'Nothing'], 0, 'What was larger is now smaller.', gives('[1, 3, 2].toSorted((a, b) => -(a - b)).join("")', '321')),
    qShort('Which attribute tells a screen reader by which column a table is sorted?', 'aria-sort', 'With `ascending` or `descending`.'),
  ],
})
