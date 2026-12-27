// Forms: Everything at once. FormData, names, get and getAll, Object.fromEntries, reset.
import { after, click, code, codeHas, count, exists, live, logged, makeTopic, mc, MDN, press, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const ORDER = '<form id="order">\n  <label>Name <input name="name"></label>\n  <label>Pizza\n    <select name="pizza">\n      <option>Margherita</option>\n      <option>Funghi</option>\n    </select>\n  </label>\n  <label><input type="checkbox" name="extra" value="cheese"> Cheese</label>\n  <label><input type="checkbox" name="extra" value="olives"> Olives</label>\n  <button>Order</button>\n</form>\n<p id="info"></p>'
const PARTS = find({ order: '#order', info: '#info' })
const send = (body) => on('order', 'submit', `event.preventDefault()\n${body}`, 'event')
const DATA = 'const data = new FormData(order)'
const WHO = '<form id="form">\n  <label for="who">Name</label>\n  <input id="who" name="who">\n  <button>Send</button>\n</form>\n<p id="info"></p>'
const HELLO = listen('#form', 'event.preventDefault()\nconst data = new FormData(document.querySelector("#form"))\ndocument.querySelector("#info").textContent = `Hello, ${data.get("who")}!`', 'submit', 'event')
const fill = (name, pizza) => [type('[name="name"]', name), type('[name="pizza"]', pizza)]

export default makeTopic({
  id: 'form_data',
  title: 'Everything at once',
  paragraphs: [
    'A form with ten fields, and ten times `document.querySelector`? That\'s not necessary. `FormData` collects everything in a form in one go:',
    code(...send(`${DATA}\nconsole.log(data.get("name"), data.get("pizza"))`).split('\n')),
    '**The `name` counts.** `FormData` only takes fields that have a `name`. An `id` isn\'t enough. That\'s the most common mistake here.',
    '**`get`** gives you the value of a field, always as text. If there is no such field, it is `null`.',
    '**Boxes.** A box that isn\'t ticked isn\'t in there at all. If it is, you get its `value`, or `"on"` if it has none.',
    '**Several with the same name:** `data.getAll("extra")` gives a list of all the ticked ones.',
    '**As an object:** `Object.fromEntries(data)` makes `{ name: "Ada", pizza: "Funghi" }` of it. If a name is there several times, only the last one is left.',
    '**Everything empty again:** `order.reset()` puts all the fields back to how they were in the HTML.',
  ],
  sandboxCode: live(ORDER, script(PARTS, send(`${DATA}\ninfo.textContent = \`\${data.get("name")}: \${data.get("pizza")}\`\nconsole.log(data.getAll("extra"))`))),
  sandboxSnippets: [
    snippet('Go through all of them', live(ORDER, script(PARTS, send(`${DATA}\nfor (const [name, value] of data) {\n  console.log(name, "=", value)\n}`)))),
    snippet('As an object', live(ORDER, script(PARTS, send('console.log(Object.fromEntries(new FormData(order)))')))),
  ],
  readMore: MDN('Web/API/FormData', 'MDN: FormData'),
  challenges: [
    task('easy', 'Who wants what?', {
      prompt: 'After sending, `#info` says for example `Ada: Funghi`. Take the values from `data`.',
      ...both(ORDER, script(PARTS, send(DATA)), script(PARTS, send(`${DATA}\ninfo.textContent = \`\${data.get("name")}: \${data.get("pizza")}\``))),
      hint: '`data.get("name")` and `data.get("pizza")`',
      tests: [['Ada', after([...fill('Ada', 'Funghi'), click('button')], text('#info', 'Ada: Funghi'))], ['Bo', after([...fill('Bo', 'Margherita'), press('Enter'), click('button')], text('#info', 'Bo: Margherita'))]],
    }),
    task('easy', 'It says null', {
      prompt: 'The script is right, but after sending, the page says `Hello, null!`. The mistake is in the HTML.',
      starter: live(WHO.replace(' name="who"', ''), HELLO),
      solution: live(WHO, HELLO),
      hint: '`FormData` knows a field by its `name`, and not by its `id`.',
      tests: [['Hello', after([type('#who', 'Ada'), click('button')], text('#info', 'Hello, Ada!'))], ['The label still works', exists('label[for="who"] + #who')]],
    }),
    task('easy', 'And empty again', {
      prompt: 'After each order, the form is empty again, and ready for the next one. Use `reset()`.',
      ...both(ORDER, script(PARTS, send(`${DATA}\ninfo.textContent = \`Thank you, \${data.get("name")}!\``)), script(PARTS, send(`${DATA}\ninfo.textContent = \`Thank you, \${data.get("name")}!\`\norder.reset()`))),
      hint: '`order.reset()`, at the end.',
      tests: [['Thank you', after([...fill('Ada', 'Funghi'), click('button')], text('#info', 'Thank you, Ada!'))], ['The name is gone', after([...fill('Ada', 'Funghi'), click('button')], exists('[name="name"][value=""]'))], ['The box, too', after([click('[value="olives"]'), click('button')], count('[checked]', 0))]],
    }),
    task('medium', 'What goes on it?', {
      prompt: '`#info` lists what goes on the pizza: `cheese, olives`, or `nothing` if no box is ticked.',
      ...both(ORDER, script(PARTS, send(DATA)), script(PARTS, send(`${DATA}\nconst extras = data.getAll("extra")\ninfo.textContent = extras.join(", ") || "nothing"`))),
      hint: '`data.getAll("extra")` is a list, and `join(", ")` makes a text of it. An empty text counts as no.',
      tests: [['Both', after([click('[value="cheese"]'), click('[value="olives"]'), click('button')], text('#info', 'cheese, olives'))], ['Only one', after([click('[value="olives"]'), click('button')], text('#info', 'olives'))], ['None', after([click('button')], text('#info', 'nothing'))]],
    }),
    task('medium', 'Yes or no', {
      prompt: 'The box `news` has no `value`. After sending, `#info` says `With news` or `Without news`.',
      ...both('<form id="order">\n  <label>Email <input name="email"></label>\n  <label><input type="checkbox" name="news"> Send me news</label>\n  <button>Send</button>\n</form>\n<p id="info"></p>', script(PARTS, send(DATA)), script(PARTS, send(`${DATA}\ninfo.textContent = data.has("news") ? "With news" : "Without news"`))),
      hint: '`data.has("news")` says whether it is in there. Only a ticked box is.',
      tests: [['Ticked', after([click('[name="news"]'), click('button')], text('#info', 'With news'))], ['Not ticked', after([click('button')], text('#info', 'Without news'))]],
    }),
    task('medium', 'Check everything first', {
      prompt: 'Before the order is sent, show it once more: for each field, `#list` has an `li` such as `name: Ada`. Go through `data`. The old lines are gone each time.',
      ...both(ORDER.replace('<p id="info"></p>', '<ul id="list"></ul>'), script(find({ order: '#order', list: '#list' }), send(DATA)), script(find({ order: '#order', list: '#list' }), send(`${DATA}\nlist.replaceChildren()\nfor (const [name, value] of data) {\n  const item = document.createElement("li")\n  item.textContent = \`\${name}: \${value}\`\n  list.append(item)\n}`))),
      hint: '`for (const [name, value] of data)` goes through everything.',
      tests: [['The name', after([...fill('Ada', 'Funghi'), click('button')], text('#list li:nth-child(1)', 'name: Ada'))], ['The pizza', after([...fill('Ada', 'Funghi'), click('button')], text('#list li:nth-child(2)', 'pizza: Funghi'))], ['With an extra', after([click('[value="olives"]'), click('button')], count('#list li', 3))], ['Only once', after([click('button'), click('button')], count('#list li', 2))]],
    }),
    task('hard', 'What does it cost?', {
      prompt: 'A pizza costs $8, each extra $1, and the last field says how many. While somebody chooses, `#info` always shows the price: `$18`. Listen to the form, for `input`.',
      ...both('<form id="order">\n  <label><input type="checkbox" name="extra" value="cheese"> Cheese</label>\n  <label><input type="checkbox" name="extra" value="olives"> Olives</label>\n  <label>How many? <input name="many" type="number" value="1" min="1"></label>\n</form>\n<p id="info">$8</p>', `${PARTS}\n`, script(PARTS, on('order', 'input', `${DATA}\nconst one = 8 + data.getAll("extra").length\ninfo.textContent = \`$\${one * data.get("many")}\``))),
      hint: '`data.getAll("extra").length` is the number of extras. One pizza is 8 plus that. Then times the number.',
      tests: [['With cheese', after([click('[value="cheese"]')], text('#info', '$9'))], ['Two with cheese', after([click('[value="cheese"]'), type('[name="many"]', '2')], text('#info', '$18'))], ['Without it again', after([click('[value="cheese"]'), click('[value="cheese"]')], text('#info', '$8'))]],
    }),
    task('hard', 'Fill it in', {
      prompt: 'The other way round: `person` has the values, and a click on `#load` writes each one into the field with the same `name`. `order.elements.email` is the field with the name `email`. If there is no field for something, it is skipped.',
      ...both('<form id="order">\n  <label>Name <input name="name"></label>\n  <label>Email <input name="email"></label>\n  <label>Country\n    <select name="country">\n      <option>Italy</option>\n      <option>Norway</option>\n    </select>\n  </label>\n</form>\n<button id="load">Load</button>', 'const order = document.querySelector("#order")\nconst person = { name: "Ada", email: "ada@example.com", country: "Norway", age: 36 }\n', script('const order = document.querySelector("#order")\nconst person = { name: "Ada", email: "ada@example.com", country: "Norway", age: 36 }', listen('#load', 'for (const [name, value] of Object.entries(person)) {\n  const field = order.elements[name]\n  if (field) {\n    field.value = value\n  }\n}'))),
      hint: '`order.elements[name]` finds the field, or `undefined`.',
      tests: [['The name', after([click('#load')], exists('[name="name"][value="Ada"]'))], ['The email', after([click('#load')], exists('[name="email"][value="ada@example.com"]'))], ['The select', after([click('#load')], exists('[name="country"] option[selected]:nth-child(2)'))]],
    }),
    task('expert', 'Several with the same name', {
      prompt: 'Write a function `read(form)` that gives back an object with everything in the form. If a name is there several times, its value is a **list**. After sending, the console shows this object. For example `{ name: "Ada", pizza: "Funghi", extra: ["cheese", "olives"] }`.',
      ...both(ORDER, script(PARTS, 'function read(form) {\n  \n}', send('console.log(JSON.stringify(read(order)))')), script(PARTS, 'function read(form) {\n  const data = new FormData(form)\n  const result = {}\n  for (const name of data.keys()) {\n    const values = data.getAll(name)\n    result[name] = values.length > 1 ? values : values[0]\n  }\n  return result\n}', send('console.log(JSON.stringify(read(order)))'))),
      hint: '`data.keys()` gives the names. For each one, `getAll`: if there is only one value, take it alone.',
      tests: [['Both extras', after([...fill('Ada', 'Funghi'), click('[value="cheese"]'), click('[value="olives"]'), click('button')], logged('{"name":"Ada","pizza":"Funghi","extra":["cheese","olives"]}'))], ['Without extras', after([...fill('Bo', 'Margherita'), click('button')], logged('{"name":"Bo","pizza":"Margherita"}'))], ['One extra', after([...fill('Bo', 'Margherita'), click('[value="olives"]'), click('button')], logged('{"name":"Bo","pizza":"Margherita","extra":"olives"}'))]],
    }),
    task('expert', 'The ice cream shop', {
      prompt: 'Write the whole page: a form `#ice` with a field `name`, a select `size` (`small` or `large`), at least three checkboxes with the name `flavor`, and a button. And a list `#orders`.\n\n- sending adds an `li` such as `Ada: large, lemon and mint` to `#orders`\n- the flavors are joined with ` and `, and without any flavor nothing is added\n- after a good order, the form is empty again',
      hint: 'Leave with `return` if `getAll("flavor")` is empty. At the end, `reset()`.',
      solution: live('<form id="ice">\n  <label>Name <input name="name"></label>\n  <label>Size\n    <select name="size">\n      <option>small</option>\n      <option>large</option>\n    </select>\n  </label>\n  <label><input type="checkbox" name="flavor" value="lemon"> Lemon</label>\n  <label><input type="checkbox" name="flavor" value="mint"> Mint</label>\n  <label><input type="checkbox" name="flavor" value="nut"> Nut</label>\n  <button>Order</button>\n</form>\n<ul id="orders"></ul>', script(find({ ice: '#ice', orders: '#orders' }), on('ice', 'submit', 'event.preventDefault()\nconst data = new FormData(ice)\nconst flavors = data.getAll("flavor")\nif (flavors.length === 0) {\n  return\n}\nconst item = document.createElement("li")\nitem.textContent = `${data.get("name")}: ${data.get("size")}, ${flavors.join(" and ")}`\norders.append(item)\nice.reset()', 'event'))),
      tests: [['Three flavors', exists('#ice [name="flavor"]')], ['A select for the size', exists('#ice select[name="size"] option ~ option')], ['An order', after([type('[name="name"]', 'Ada'), type('[name="size"]', 'large'), click('[name="flavor"]'), click('#ice button')], count('#orders li', 1))], ['Nothing without a flavor', after([type('[name="name"]', 'Ada'), click('#ice button')], count('#orders li', 0))], ['Empty again', after([type('[name="name"]', 'Ada'), click('[name="flavor"]'), click('#ice button')], count('[name="flavor"][checked]', 0))], ['It uses FormData', codeHas('new FormData')]],
    }),
  ],
  questions: [
    mc('How does `FormData` know a field?', ['By its `name`', 'By its `id`', 'By its label', 'By its place'], 0, 'A field without a `name` isn\'t in there.', does('<form><input id="a" value="1"></form><p></p>', 'document.querySelector("p").textContent = String(new FormData(document.querySelector("form")).get("a"))', text('p', 'null'))),
    mc('A box isn\'t ticked. What is `data.get("news")`?', ['`null`', '`false`', '`"off"`', '`0`'], 0, 'It isn\'t in the data at all.', does('<form><input type="checkbox" name="news"></form><p></p>', 'document.querySelector("p").textContent = String(new FormData(document.querySelector("form")).get("news"))', text('p', 'null'))),
    mc('A ticked box has no `value`. What do you get?', ['`"on"`', '`true`', '`""`', '`"yes"`'], 0, 'So give it a `value` if there are several.', does('<form><input type="checkbox" name="a" checked></form><p></p>', 'document.querySelector("p").textContent = new FormData(document.querySelector("form")).get("a")', text('p', 'on'))),
    mc('Three ticked boxes have the same name. How do you get all three?', ['`data.getAll("extra")`', '`data.get("extra")`', '`data.extra`', '`data.get("extra", 3)`'], 0, '`get` only gives you the first.'),
    mc('`data.get("many")` of a number field. What kind of value is it?', ['A text', 'A number', 'A list', 'Yes or no'], 0, 'Make a number of it before you add.', does('<form><input type="number" name="n" value="4"></form><p></p>', 'document.querySelector("p").textContent = typeof new FormData(document.querySelector("form")).get("n")', text('p', 'string'))),
    mc('What does `form.reset()` do?', ['All fields are as in the HTML again', 'All fields are deleted from the page', 'The form is sent', 'The page is loaded again'], 0, 'If a field had a `value` in the HTML, that one comes back.', does('<form><input value="a"></form>', 'document.querySelector("input").value = "b"\ndocument.querySelector("form").reset()\ndocument.querySelector("input").setAttribute("data-now", document.querySelector("input").value)', exists('[data-now="a"]'))),
    mc('What does `Object.fromEntries(data)` give?', ['An object with the names and values', 'A list of names', 'A text for a link', 'The form itself'], 0, 'With several of the same name, only the last one is left.'),
    mc('What is `form.elements.email`?', ['The field with the name `email`', 'The text `"email"`', 'All the emails', 'A new field'], 0, 'With `.value`, you read it or fill it.'),
    qShort('Which attribute does a field need, so that `FormData` finds it?', 'name', 'The `id` is for the label, and the `name` for the data.'),
  ],
})
