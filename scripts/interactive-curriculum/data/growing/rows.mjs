// Lists that grow: Rows and choices. Tables from data, tbody, options in a select, many elements at once.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const TABLE = '<table>\n  <thead>\n    <tr><th>Name</th><th>Points</th></tr>\n  </thead>\n  <tbody id="rows"></tbody>\n</table>'
const PLAYERS = 'const players = [["Ann", 12], ["Bob", 7], ["Cid", 9]]'
const FILL = 'for (const player of players) {\n  const row = document.createElement("tr")\n  for (const value of player) {\n    const cell = document.createElement("td")\n    cell.textContent = value\n    row.append(cell)\n  }\n  document.querySelector("#rows").append(row)\n}'
const SELECT = '<label for="day">Day</label>\n<select id="day"></select>\n<p id="info"></p>'
const DAYS = 'const days = ["Monday", "Tuesday", "Wednesday"]'
const OPTIONS = 'for (const name of days) {\n  const option = document.createElement("option")\n  option.textContent = name\n  day.append(option)\n}'
const PLACES = 'const cities = {\n  Italy: ["Rome", "Milan"],\n  Norway: ["Oslo", "Bergen", "Tromsø"],\n}'
const TWO = '<label for="country">Country</label>\n<select id="country">\n  <option>Italy</option>\n  <option>Norway</option>\n</select>\n<label for="city">City</label>\n<select id="city"></select>'

export default makeTopic({
  id: 'rows_choices',
  title: 'Rows and choices',
  paragraphs: [
    'Not every list is a `ul`. A table grows by rows, and a select by its options. It works the same way, only the elements have other names:',
    code(...FILL.split('\n')),
    '**Two loops.** The outer one makes a row for each player, and the inner one a cell for each value.',
    '**The head stays.** The titles are in the `thead`, and the rows go into the `tbody`. So you can empty the `tbody` without losing the titles.',
    '**A select** is filled with `option`s. If you give an option only a text, that\'s its `value`, too. For something else, set `option.value`.',
    '**Short for lists:** `map` makes an element of each value, and `append(...)` takes them all at once:',
    code('day.replaceChildren(...days.map((name) => new Option(name)))'),
    '`new Option(name)` is a short way to make an option. The second value, if you give one, is its `value`.',
    '**All at once.** For hundreds of elements, collect them first, and put them in with one `append`. The browser then draws the page only once.',
  ],
  sandboxCode: live(TABLE, `${PLAYERS}\n\n${FILL}`),
  sandboxSnippets: [
    snippet('Fill a select', live(SELECT, script(find({ day: '#day' }), DAYS, OPTIONS))),
    snippet('One select fills the other', live(TWO, script(`${find({ country: '#country', city: '#city' })}\n${PLACES}`, 'function fill() {\n  city.replaceChildren(...cities[country.value].map((name) => new Option(name)))\n}', 'country.addEventListener("change", fill)\nfill()'))),
  ],
  readMore: MDN('Learn_web_development/Core/Structuring_content/HTML_table_basics', 'MDN: Tables'),
  challenges: [
    task('easy', 'One row more', {
      prompt: 'Add a row to `#rows`, with two cells: `Dot` and `15`.',
      ...both(TABLE.replace('<tbody id="rows"></tbody>', '<tbody id="rows">\n    <tr><td>Ann</td><td>12</td></tr>\n  </tbody>'), 'const row = document.createElement("tr")\n', 'const row = document.createElement("tr")\nfor (const value of ["Dot", 15]) {\n  const cell = document.createElement("td")\n  cell.textContent = value\n  row.append(cell)\n}\ndocument.querySelector("#rows").append(row)'),
      hint: 'Make two `td` elements, put them into the row, and the row into the `tbody`.',
      tests: [['Two rows', count('#rows tr', 2)], ['Dot', text('#rows tr:nth-child(2) td:nth-child(1)', 'Dot')], ['15', text('#rows tr:nth-child(2) td:nth-child(2)', '15')]],
    }),
    task('easy', 'Three days', {
      prompt: 'Fill the select with the days from the list, in their order.',
      ...both(SELECT, `${script(find({ day: '#day' }), DAYS)}\n`, script(find({ day: '#day' }), DAYS, OPTIONS)),
      hint: 'In a loop: an `option` with the name as its text, and append it to `day`.',
      tests: [['Three options', count('#day option', 3)], ['Monday is first', text('#day option:nth-child(1)', 'Monday')], ['It works as a choice', after([type('#day', 'Wednesday')], exists('#day option[selected]:nth-child(3)'))]],
    }),
    task('easy', 'Clean up first', {
      prompt: 'Each click on `Load` adds the same three rows once more. Empty the `tbody` first, so that there are always three.',
      ...both(`<button id="load">Load</button>\n${TABLE}`, script(PLAYERS, listen('#load', FILL)), script(PLAYERS, listen('#load', `document.querySelector("#rows").replaceChildren()\n${FILL}`))),
      hint: '`replaceChildren()` empties an element. The titles in the `thead` stay.',
      tests: [['Three rows', after([click('#load')], count('#rows tr', 3))], ['Still three', after(clicks('#load', 3), count('#rows tr', 3))], ['The titles are still there', after(clicks('#load', 2), count('thead th', 2))]],
    }),
    task('medium', 'The whole table', {
      prompt: 'Make a row with two cells for each player: the name and the points.',
      ...both(TABLE, `${PLAYERS}\n`, `${PLAYERS}\n\n${FILL}`),
      hint: 'A loop in a loop: `for (const player of players)`, and in it `for (const value of player)`.',
      tests: [['Three rows', count('#rows tr', 3)], ['Six cells', count('#rows td', 6)], ['Bob has 7', text('#rows tr:nth-child(2) td:nth-child(2)', '7')]],
    }),
    task('medium', 'Another value', {
      prompt: 'The select shows the names of the countries, but its `value` is the short code. Fill it: the text is the name, and the `value` is the code. After a choice, `#info` shows the code.',
      ...both('<label for="country">Country</label>\n<select id="country"></select>\n<p id="info"></p>', `${find({ country: '#country' })}\nconst countries = { it: "Italy", no: "Norway", pe: "Peru" }\n`, script(`${find({ country: '#country' })}\nconst countries = { it: "Italy", no: "Norway", pe: "Peru" }`, 'for (const [short, name] of Object.entries(countries)) {\n  country.append(new Option(name, short))\n}', on('country', 'change', 'document.querySelector("#info").textContent = country.value'))),
      hint: '`Object.entries(countries)` gives pairs such as `["it", "Italy"]`. `new Option(name, short)` takes the text first.',
      tests: [['Three countries', count('#country option', 3)], ['The names can be seen', text('#country option:nth-child(3)', 'Peru')], ['The code is the value', exists('#country option[value="no"]')], ['After a choice', after([type('#country', 'pe')], text('#info', 'pe'))]],
    }),
    task('medium', 'The multiplication table', {
      prompt: 'Fill the table with 5 rows and 5 columns. In row 3 and column 4, there is 12, and so on.',
      ...both('<table>\n  <tbody id="rows"></tbody>\n</table>', '', 'for (let row = 1; row <= 5; row += 1) {\n  const line = document.createElement("tr")\n  for (let column = 1; column <= 5; column += 1) {\n    const cell = document.createElement("td")\n    cell.textContent = row * column\n    line.append(cell)\n  }\n  document.querySelector("#rows").append(line)\n}', 'td {\n  width: 40px;\n  text-align: right;\n}'),
      hint: 'Two loops from 1 to 5. The cell shows `row * column`.',
      tests: [['Five rows', count('#rows tr', 5)], ['25 cells', count('#rows td', 25)], ['3 times 4', text('#rows tr:nth-child(3) td:nth-child(4)', '12')], ['5 times 5', text('#rows tr:nth-child(5) td:nth-child(5)', '25')]],
    }),
    task('hard', 'One fills the other', {
      prompt: 'The second select always shows the cities of the chosen country, and nothing else. Also right at the start.',
      ...both(TWO, `${find({ country: '#country', city: '#city' })}\n${PLACES}\n`, script(`${find({ country: '#country', city: '#city' })}\n${PLACES}`, 'function fill() {\n  city.replaceChildren(...cities[country.value].map((name) => new Option(name)))\n}', 'country.addEventListener("change", fill)\nfill()')),
      hint: 'A function `fill()`: empty `city`, and add an option for each name in `cities[country.value]`. Call it once yourself.',
      tests: [['Italy at the start', text('#city option:nth-child(2)', 'Milan')], ['Norway has three', after([type('#country', 'Norway')], count('#city option', 3))], ['And back', after([type('#country', 'Norway'), type('#country', 'Italy')], count('#city option', 2))]],
    }),
    task('hard', 'The sum below', {
      prompt: 'The form adds a row with the thing, the number and the price. `#total`, in the `tfoot`, always shows what everything costs together (number times price). Each row also has a button `×` in a fourth cell that deletes it.',
      ...both('<form id="form">\n  <input id="thing" aria-label="Thing">\n  <input id="many" type="number" aria-label="Number">\n  <input id="price" type="number" aria-label="Price">\n  <button>Add</button>\n</form>\n<table>\n  <tbody id="rows"></tbody>\n  <tfoot>\n    <tr><td colspan="4" id="total">0</td></tr>\n  </tfoot>\n</table>', `${find({ rows: '#rows', total: '#total' })}\n`, script(find({ rows: '#rows', total: '#total' }), 'function update() {\n  let sum = 0\n  for (const row of rows.children) {\n    sum += row.children[1].textContent * row.children[2].textContent\n  }\n  total.textContent = sum\n}', listen('#form', 'event.preventDefault()\nconst row = document.createElement("tr")\nfor (const id of ["thing", "many", "price"]) {\n  const cell = document.createElement("td")\n  cell.textContent = document.querySelector(`#${id}`).value\n  row.append(cell)\n}\nconst last = document.createElement("td")\nconst button = document.createElement("button")\nbutton.textContent = "×"\nlast.append(button)\nrow.append(last)\nrows.append(row)\nupdate()', 'submit', 'event'), on('rows', 'click', 'if (event.target.matches("button")) {\n  event.target.closest("tr").remove()\n  update()\n}', 'event')), 'input {\n  width: 70px;\n}'),
      hint: '`row.children[1]` is the second cell. `update()` goes through all the rows, after adding and after deleting.',
      tests: [['One row', after([type('#thing', 'Cup'), type('#many', '3'), type('#price', '4'), click('#form button')], text('#total', '12'))], ['Two rows', after([type('#thing', 'Cup'), type('#many', '3'), type('#price', '4'), click('#form button'), type('#thing', 'Pot'), type('#many', '1'), type('#price', '20'), click('#form button')], text('#total', '32'))], ['One is deleted', after([type('#thing', 'Cup'), type('#many', '3'), type('#price', '4'), click('#form button'), type('#thing', 'Pot'), type('#many', '1'), type('#price', '20'), click('#form button'), click('#rows tr button')], text('#total', '20'))], ['Four cells', after([type('#thing', 'Cup'), type('#many', '3'), type('#price', '4'), click('#form button')], count('#rows td', 4))]],
    }),
    task('expert', 'Sort by the title', {
      prompt: 'A click on a title sorts the rows by this column: names from A to Z, and numbers with the smallest first. A column is a column of numbers if its title has the note `data-number`. The title gets the attribute `aria-sort="ascending"`, and no other one has it.',
      ...both('<table>\n  <thead>\n    <tr>\n      <th><button>Name</button></th>\n      <th data-number><button>Points</button></th>\n    </tr>\n  </thead>\n  <tbody id="rows">\n    <tr><td>Cid</td><td>100</td></tr>\n    <tr><td>Ann</td><td>25</td></tr>\n    <tr><td>Bob</td><td>3</td></tr>\n  </tbody>\n</table>', `${find({ rows: '#rows' })}\n`, script(find({ rows: '#rows' }), 'const titles = [...document.querySelectorAll("th")]', 'titles.forEach((title, i) => {\n  title.querySelector("button").addEventListener("click", () => {\n    const value = (row) => row.children[i].textContent\n    const number = title.dataset.number !== undefined\n    const sorted = [...rows.children].sort((a, b) => (number ? value(a) - value(b) : value(a).localeCompare(value(b))))\n    rows.append(...sorted)\n    document.querySelector("[aria-sort]")?.removeAttribute("aria-sort")\n    title.setAttribute("aria-sort", "ascending")\n  })\n})')),
      hint: 'With `forEach((title, i) => …)` you know the number of the column. The value of a row is then `row.children[i].textContent`.',
      tests: [['By name', after([click('th:nth-child(1) button')], text('#rows tr:nth-child(1) td', 'Ann'))], ['By points', after([click('th:nth-child(2) button')], text('#rows tr:nth-child(1) td', 'Bob'))], ['100 is the most', after([click('th:nth-child(2) button')], text('#rows tr:nth-child(3) td', 'Cid'))], ['The title shows it', after([click('th:nth-child(2) button')], exists('th:nth-child(2)[aria-sort="ascending"]'))], ['Only one title', after([click('th:nth-child(2) button'), click('th:nth-child(1) button')], count('[aria-sort]', 1))]],
    }),
    task('expert', 'Seats in the cinema', {
      prompt: 'Write the whole page: the script builds a table `#hall` with 4 rows and 6 seats in each row, every seat as a button with the class `seat` in its own cell. The first button says `A1`, the last one `D6`.\n\n- a click on a seat gives it the class `mine`, or takes it away\n- `#info` lists the chosen seats: `A1, B3` (in the order of the hall), or `None`\n- `None` is also there at the start',
      hint: 'Two loops: `for (const letter of "ABCD")` works, because a text is also a list of letters. For `#info`, collect the texts of `.mine`.',
      solution: live('<table id="hall"></table>\n<p id="info"></p>', script(find({ hall: '#hall', info: '#info' }), 'for (const letter of "ABCD") {\n  const row = document.createElement("tr")\n  for (let i = 1; i <= 6; i += 1) {\n    const cell = document.createElement("td")\n    const seat = document.createElement("button")\n    seat.classList.add("seat")\n    seat.textContent = `${letter}${i}`\n    cell.append(seat)\n    row.append(cell)\n  }\n  hall.append(row)\n}', 'function update() {\n  const mine = [...hall.querySelectorAll(".mine")].map((seat) => seat.textContent)\n  info.textContent = mine.join(", ") || "None"\n}', on('hall', 'click', 'if (event.target.matches(".seat")) {\n  event.target.classList.toggle("mine")\n  update()\n}', 'event'), 'update()'), '.mine {\n  background-color: seagreen;\n  color: white;\n}'),
      tests: [['24 seats', count('#hall .seat', 24)], ['The last one', text('#hall tr:nth-child(4) td:nth-child(6) .seat', 'D6')], ['None at the start', text('#info', 'None')], ['Two seats', after([click('#hall tr:nth-child(2) td:nth-child(3) .seat'), click('#hall tr:nth-child(1) td:nth-child(1) .seat')], text('#info', 'A1, B3'))], ['They can be seen', after([click('#hall tr:nth-child(1) td:nth-child(1) .seat')], text('.mine', 'A1'))], ['And given back', after(clicks('#hall .seat', 2), text('#info', 'None'))]],
    }),
  ],
  questions: [
    mc('Which element is a row of a table?', ['`tr`', '`td`', '`th`', '`row`'], 0, 'In it, `td` is a cell, and `th` a title.'),
    mc('Why do the new rows go into the `tbody`?', ['So you can empty it, and the titles stay', 'The `thead` can\'t have rows', 'A table needs a `tbody` for its border', 'So that they are sorted'], 0, 'The titles are in the `thead`.'),
    mc('An option has only a text, `Monday`. What is the `value` of the select if it is chosen?', ['`"Monday"`', '`""`', '`0`', '`true`'], 0, 'Without a `value`, the text counts.', does('<select><option>Monday</option></select><p></p>', 'document.querySelector("p").textContent = document.querySelector("select").value', text('p', 'Monday'))),
    mc('What does `new Option("Italy", "it")` make?', ['An option that shows Italy, with the value it', 'An option that shows it, with the value Italy', 'Two options', 'A select'], 0, 'First the text, then the `value`.', does('<select></select><p></p>', 'const select = document.querySelector("select")\nselect.append(new Option("Italy", "it"))\ndocument.querySelector("p").textContent = select.value', text('p', 'it'))),
    mc('What does `row.children[1]` give for a `tr` with three cells?', ['The second cell', 'The first cell', 'The first row', 'One cell more'], 0, 'We count from 0.', does('<table><tr><td>a</td><td>b</td></tr></table><p></p>', 'document.querySelector("p").textContent = document.querySelector("tr").children[1].textContent', text('p', 'b'))),
    mc('A table has 4 rows with 6 cells. How often does the inner loop run in all?', ['24 times', '10 times', '6 times', '4 times'], 0, 'For each of the 4 rows, 6 times.'),
    mc('Why should you put in many elements with one `append`?', ['The browser draws the page only once', 'Otherwise they are in the wrong order', 'More isn\'t allowed', 'It is safer'], 0, 'With a few elements, nobody notices the difference.'),
    mc('What does `for (const letter of "ABC")` go through?', ['The three letters, one by one', 'The word, once', 'The numbers 0 to 2', 'Nothing, it is an error'], 0, 'A text is also a list of letters.', gives('[..."ABC"].join("-")', 'A-B-C')),
    qShort('Which element is a choice in a select? Write only its name.', 'option', 'Your script can make it like any other element.'),
  ],
})
