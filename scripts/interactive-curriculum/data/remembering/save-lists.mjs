// Remembering things: Lists and objects. JSON.stringify, JSON.parse, what gets lost, one key per thing.
import { after, click, clicks, code, codeHas, count, exists, live, logged, makeTopic, mc, MDN, qShort, reload, saved, snippet, store, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, script } from '../_script.mjs'

const PAGE = '<button class="add">Tea</button>\n<button class="add">Cake</button>\n<ul id="list"></ul>'
const LOAD = 'const things = JSON.parse(localStorage.getItem("things") ?? "[]")'
const DRAW = 'function draw() {\n  document.querySelector("#list").replaceChildren(...things.map((thing) => {\n    const item = document.createElement("li")\n    item.textContent = thing\n    return item\n  }))\n}'
const ADD = 'for (const button of document.querySelectorAll(".add")) {\n  button.addEventListener("click", () => {\n    things.push(button.textContent)\n    localStorage.setItem("things", JSON.stringify(things))\n    draw()\n  })\n}'

export default makeTopic({
  id: 'save_lists',
  title: 'Lists and objects',
  paragraphs: [
    'The cupboard only takes texts. If you put in an object, you get `"[object Object]"` back, and everything is lost. So turn it into a text first, and back again afterwards. The form for that is **JSON**:',
    code('const things = ["Tea", "Cake"]', '', 'JSON.stringify(things)            // \'["Tea","Cake"]\', a text', 'JSON.parse(\'["Tea","Cake"]\')     // the list again'),
    '**Saving:**',
    code('localStorage.setItem("things", JSON.stringify(things))'),
    '**Loading.** On the first visit there is nothing, so give `parse` an empty list as a text:',
    code(LOAD),
    '**What JSON can do:** texts, numbers, `true` and `false`, `null`, lists and objects, as deep as you like. Numbers stay numbers.',
    '**What gets lost:** functions and `undefined` disappear. A date becomes a text. Elements of the page can\'t be saved at all. So save the **data**, and draw the page from it.',
    '**It is a copy.** If you change the list afterwards, nothing happens in the cupboard. Save again after each change.',
  ],
  sandboxCode: live(PAGE, script(LOAD, DRAW, ADD, 'draw()')),
  sandboxSnippets: [
    snippet('There and back', live('<p>Look at the console.</p>', 'const cat = { name: "Mia", age: 3, likes: ["fish", "sun"] }\nconst words = JSON.stringify(cat)\nconsole.log(words)\nconst again = JSON.parse(words)\nconsole.log(again.age + 1, again.likes[1])')),
    snippet('Without JSON', live('<p>Look at the console.</p>', 'localStorage.setItem("cat", { name: "Mia" })\nconsole.log(localStorage.getItem("cat"))')),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/JSON', 'MDN: JSON'),
  challenges: [
    task('easy', 'Save the list', {
      prompt: 'The list grows, but nothing is saved. After each click, save `things` as JSON under the key `things`.',
      ...both(PAGE, script('const things = []', DRAW, ADD.replace('    localStorage.setItem("things", JSON.stringify(things))\n', '')), script('const things = []', DRAW, ADD)),
      hint: '`localStorage.setItem("things", JSON.stringify(things))`, after `push`.',
      tests: [['One', after([click('.add:nth-of-type(1)')], saved('things', ['Tea']))], ['Two', after([click('.add:nth-of-type(1)'), click('.add:nth-of-type(2)')], saved('things', ['Tea', 'Cake']))]],
    }),
    task('easy', 'And load it', {
      prompt: 'Now the other half: when the page starts, `things` is what was saved, or an empty list on the first visit.',
      ...both(PAGE, script('const things = []', DRAW, ADD, 'draw()'), script(LOAD, DRAW, ADD, 'draw()')),
      hint: '`JSON.parse(localStorage.getItem("things") ?? "[]")`',
      tests: [['Empty at first', count('#list li', 0)], ['Still there', after([click('.add'), reload()], text('#list li', 'Tea'))], ['And it goes on', after([click('.add'), reload(), click('.add:nth-of-type(2)')], count('#list li', 2))], ['All are saved', after([click('.add'), reload(), click('.add:nth-of-type(2)')], saved('things', ['Tea', 'Cake']))]],
    }),
    task('easy', '[object Object]', {
      prompt: 'The cat is saved, but only as `[object Object]`. Repair saving and loading, so that `#info` says `Mia is 3`.',
      ...both('<p id="info"></p>', 'localStorage.setItem("cat", { name: "Mia", age: 3 })\n\nconst cat = localStorage.getItem("cat")\ndocument.querySelector("#info").textContent = `${cat.name} is ${cat.age}`', 'localStorage.setItem("cat", JSON.stringify({ name: "Mia", age: 3 }))\n\nconst cat = JSON.parse(localStorage.getItem("cat"))\ndocument.querySelector("#info").textContent = `${cat.name} is ${cat.age}`'),
      hint: '`JSON.stringify(…)` on the way in, and `JSON.parse(…)` on the way out.',
      tests: [['The cat', text('#info', 'Mia is 3')], ['Saved as JSON', saved('cat', { name: 'Mia', age: 3 })]],
    }),
    task('medium', 'Only once saved', {
      prompt: 'Deleting works, but after loading again, everything is back. One line is missing. While you are at it, put saving into a function `save()`, and use it in both places.',
      ...both('<button id="add">Add</button>\n<button id="away">Remove the last</button>\n<ul id="list"></ul>', script(LOAD, DRAW, listen('#add', 'things.push(`Thing ${things.length + 1}`)\nlocalStorage.setItem("things", JSON.stringify(things))\ndraw()'), listen('#away', 'things.pop()\ndraw()'), 'draw()'), script(LOAD, DRAW, 'function save() {\n  localStorage.setItem("things", JSON.stringify(things))\n}', listen('#add', 'things.push(`Thing ${things.length + 1}`)\nsave()\ndraw()'), listen('#away', 'things.pop()\nsave()\ndraw()'), 'draw()')),
      hint: 'The cupboard has a copy. After `things.pop()`, it still has the old one.',
      tests: [['One is gone', after([...clicks('#add', 2), click('#away')], count('#list li', 1))], ['It stays gone', after([...clicks('#add', 2), click('#away'), reload()], count('#list li', 1))], ['Saved', after([...clicks('#add', 2), click('#away')], saved('things', ['Thing 1']))], ['A function', codeHas('save\\(\\)[\\s\\S]*save\\(\\)[\\s\\S]*save\\(\\)')]],
    }),
    task('medium', 'With all its things', {
      prompt: 'Each task has `words` and `done`. A click on a task switches `done`. Save the whole list under `tasks`, and load it at the start. If nothing is saved, the two in `first` are there.',
      ...both('<ul id="list"></ul>', script('const first = [\n  { words: "Cook", done: false },\n  { words: "Eat", done: false },\n]\nconst tasks = first', 'function draw() {\n  document.querySelector("#list").replaceChildren(...tasks.map((task) => {\n    const item = document.createElement("li")\n    const button = document.createElement("button")\n    button.textContent = task.words\n    button.classList.toggle("done", task.done)\n    button.addEventListener("click", () => {\n      task.done = !task.done\n      draw()\n    })\n    item.append(button)\n    return item\n  }))\n}', 'draw()'), script('const first = [\n  { words: "Cook", done: false },\n  { words: "Eat", done: false },\n]\nconst tasks = JSON.parse(localStorage.getItem("tasks")) ?? first', 'function draw() {\n  document.querySelector("#list").replaceChildren(...tasks.map((task) => {\n    const item = document.createElement("li")\n    const button = document.createElement("button")\n    button.textContent = task.words\n    button.classList.toggle("done", task.done)\n    button.addEventListener("click", () => {\n      task.done = !task.done\n      localStorage.setItem("tasks", JSON.stringify(tasks))\n      draw()\n    })\n    item.append(button)\n    return item\n  }))\n}', 'draw()'), '.done {\n  text-decoration: line-through;\n}'),
      hint: '`JSON.parse(null)` gives `null`. So `JSON.parse(localStorage.getItem("tasks")) ?? first` works as well.',
      tests: [['Two at first', count('#list li', 2)], ['Done', after([click('li:nth-child(2) button')], count('.done', 1))], ['Still done', after([click('li:nth-child(2) button'), reload()], exists('li:nth-child(2) .done'))], ['Not the other one', after([click('li:nth-child(2) button'), reload()], count('.done', 1))], ['With the words', after([click('li:nth-child(2) button')], saved('tasks', [{ words: 'Cook', done: false }, { words: 'Eat', done: true }]))]],
    }),
    task('medium', 'Read it from a text', {
      prompt: 'This text came from another program. Turn it into a list, and show for each town an `li` such as `Rome: 24°`. Below, `#warm` is the average, rounded.',
      ...both('<ul id="list"></ul>\n<p>On average: <b id="warm"></b></p>', 'const words = \'[{"town":"Rome","degrees":24},{"town":"Oslo","degrees":8},{"town":"Cairo","degrees":33}]\'\n', 'const words = \'[{"town":"Rome","degrees":24},{"town":"Oslo","degrees":8},{"town":"Cairo","degrees":33}]\'\n\nconst towns = JSON.parse(words)\nlet sum = 0\nfor (const { town, degrees } of towns) {\n  const item = document.createElement("li")\n  item.textContent = `${town}: ${degrees}°`\n  document.querySelector("#list").append(item)\n  sum = sum + degrees\n}\ndocument.querySelector("#warm").textContent = Math.round(sum / towns.length)'),
      hint: '`JSON.parse(words)` gives a list of objects. The degrees are numbers already.',
      tests: [['Three towns', count('#list li', 3)], ['Rome', text('#list li:nth-child(1)', 'Rome: 24°')], ['Cairo', text('#list li:nth-child(3)', 'Cairo: 33°')], ['The average', text('#warm', '22')], ['Read as JSON', codeHas('JSON\\.parse')]],
    }),
    task('hard', 'What gets lost?', {
      prompt: 'This function counts how many things in an object don\'t survive JSON: they are missing in the copy. Write `lost(object)`: it gives a list of their names. Then the console shows `price hello`.',
      ...both('<p>Look at the console.</p>', 'const tea = {\n  name: "Tea",\n  price: undefined,\n  warm: true,\n  hello: () => "Hi",\n  notes: null,\n}\n\nfunction lost(object) {\n  return []\n}\n\nconsole.log(lost(tea).join(" "))\nconsole.log(lost({ a: 1 }).length)', 'const tea = {\n  name: "Tea",\n  price: undefined,\n  warm: true,\n  hello: () => "Hi",\n  notes: null,\n}\n\nfunction lost(object) {\n  const copy = JSON.parse(JSON.stringify(object))\n  return Object.keys(object).filter((key) => !(key in copy))\n}\n\nconsole.log(lost(tea).join(" "))\nconsole.log(lost({ a: 1 }).length)'),
      hint: 'Make a copy with `stringify` and `parse`. Then compare: `Object.keys(object).filter((key) => !(key in copy))`.',
      tests: [['Two are lost', logged('price hello')], ['Nothing is lost', logged('0')], ['Really with JSON', codeHas('JSON\\.stringify')]],
    }),
    task('hard', 'The cart', {
      prompt: 'The cart is an object: the name of the thing is the key, and how many the value, such as `{ Tea: 2 }`. Each click on a `.buy` makes it one more. `#cart` shows `Tea × 2` in an `li` each. Save it under `cart`, so that it is still there after loading.',
      ...both('<button class="buy">Tea</button>\n<button class="buy">Cake</button>\n<ul id="cart"></ul>', '', script('const cart = JSON.parse(localStorage.getItem("cart") ?? "{}")', 'function draw() {\n  document.querySelector("#cart").replaceChildren(...Object.entries(cart).map(([name, many]) => {\n    const item = document.createElement("li")\n    item.textContent = `${name} × ${many}`\n    return item\n  }))\n}', 'for (const button of document.querySelectorAll(".buy")) {\n  button.addEventListener("click", () => {\n    const name = button.textContent\n    cart[name] = (cart[name] ?? 0) + 1\n    localStorage.setItem("cart", JSON.stringify(cart))\n    draw()\n  })\n}', 'draw()')),
      hint: 'On the first visit: `?? "{}"`, an empty object as a text. Go through it with `Object.entries(cart)`.',
      tests: [['Two teas', after(clicks('.buy:nth-of-type(1)', 2), text('#cart li', 'Tea × 2'))], ['Saved', after([...clicks('.buy:nth-of-type(1)', 2), click('.buy:nth-of-type(2)')], saved('cart', { Tea: 2, Cake: 1 }))], ['After loading', after([...clicks('.buy:nth-of-type(1)', 2), reload()], text('#cart li', 'Tea × 2'))], ['Numbers stay numbers', after([...clicks('.buy:nth-of-type(1)', 2), reload(), click('.buy:nth-of-type(1)')], text('#cart li', 'Tea × 3'))]],
    }),
    task('expert', 'Is it the same?', {
      prompt: '`===` says "no" for two different objects, even if the same things are in them. Write `same(a, b)` with JSON. But `{ a: 1, b: 2 }` and `{ b: 2, a: 1 }` should also be the same: so sort the keys first. The values here are only texts and numbers.',
      ...both('<p>Look at the console.</p>', 'function same(a, b) {\n  return a === b\n}\n\nconsole.log("1", same({ a: 1 }, { a: 1 }))\nconsole.log("2", same({ a: 1, b: 2 }, { b: 2, a: 1 }))\nconsole.log("3", same({ a: 1 }, { a: "1" }))\nconsole.log("4", same({ a: 1 }, { a: 1, b: 2 }))', 'function inOrder(object) {\n  return JSON.stringify(Object.entries(object).toSorted(([a], [b]) => a.localeCompare(b)))\n}\n\nfunction same(a, b) {\n  return inOrder(a) === inOrder(b)\n}\n\nconsole.log("1", same({ a: 1 }, { a: 1 }))\nconsole.log("2", same({ a: 1, b: 2 }, { b: 2, a: 1 }))\nconsole.log("3", same({ a: 1 }, { a: "1" }))\nconsole.log("4", same({ a: 1 }, { a: 1, b: 2 }))'),
      hint: '`Object.entries(object)` gives pairs. Sort them by the first part, and then turn them into a text.',
      tests: [['The same things', logged('1 true')], ['In another order', logged('2 true')], ['A number isn\'t a text', logged('3 false')], ['One more', logged('4 false')]],
    }),
    task('expert', 'The wish list', {
      prompt: 'Write the whole page: a form `#form` with the fields `#wish` and `#price` (a number), a list `#wishes` and a `#sum`.\n\n- sending adds a wish as an `li` with a `.name`, a `.price` such as `$20`, and a button `.away`\n- `#sum` is the sum of all prices, such as `$50`; at first `$0`\n- everything is saved under `wishes`, as a list of objects with `name` and `price`, where `price` is a number\n- after loading again, everything is there, and deleted things stay deleted',
      hint: 'One function `save()`, one `draw()`, and one list. Turn the price into a number **before** you save it.',
      solution: live('<form id="form">\n  <label>Wish <input id="wish" required></label>\n  <label>Price <input id="price" type="number" required></label>\n  <button>Add</button>\n</form>\n<ul id="wishes"></ul>\n<p>All together: <b id="sum"></b></p>', script('let wishes = JSON.parse(localStorage.getItem("wishes") ?? "[]")', 'function make(tag, className, words) {\n  const element = document.createElement(tag)\n  element.className = className\n  element.textContent = words\n  return element\n}', 'function change(next) {\n  wishes = next\n  localStorage.setItem("wishes", JSON.stringify(wishes))\n  draw()\n}', 'function draw() {\n  document.querySelector("#wishes").replaceChildren(...wishes.map((wish) => {\n    const item = document.createElement("li")\n    const away = make("button", "away", "Delete")\n    away.addEventListener("click", () => change(wishes.filter((one) => one !== wish)))\n    item.append(make("span", "name", wish.name), " ", make("b", "price", `$${wish.price}`), " ", away)\n    return item\n  }))\n  document.querySelector("#sum").textContent = `$${wishes.reduce((sum, wish) => sum + wish.price, 0)}`\n}', listen('#form', 'event.preventDefault()\nconst name = document.querySelector("#wish").value\nconst price = Number(document.querySelector("#price").value)\nchange([...wishes, { name, price }])\nevent.target.reset()', 'submit', 'event'), 'draw()')),
      tests: [['Nothing yet', text('#sum', '$0')], ['A wish', after([type('#wish', 'Ball'), type('#price', '20'), click('#form button')], text('#wishes .name', 'Ball'))], ['Saved with a number', after([type('#wish', 'Ball'), type('#price', '20'), click('#form button')], saved('wishes', [{ name: 'Ball', price: 20 }]))], ['After loading', after([type('#wish', 'Ball'), type('#price', '20'), click('#form button'), reload()], text('#wishes .price', '$20'))], ['And one more', after([type('#wish', 'Ball'), type('#price', '20'), click('#form button'), reload(), type('#wish', 'Kite'), type('#price', '30'), click('#form button')], text('#sum', '$50'))], ['Deleted for good', after([type('#wish', 'Ball'), type('#price', '20'), click('#form button'), click('.away'), reload()], count('#wishes li', 0))]],
    }),
  ],
  questions: [
    mc('What does `JSON.stringify([1, 2])` give?', ['The text `[1,2]`', 'The list with 1 and 2', 'The number 12', 'An error'], 0, 'A text can be saved.', gives('typeof JSON.stringify([1, 2])', 'string')),
    mc('What does `JSON.parse(\'{"a":1}\').a` give?', ['The number 1', 'The text `a`', '`{"a":1}`', '`undefined`'], 0, 'Numbers stay numbers.', gives('typeof JSON.parse(\'{"a":1}\').a', 'number')),
    mc('Why `?? "[]"` when loading a list?', ['On the first visit nothing is saved, and then you get an empty list', 'It makes the list longer', 'JSON needs brackets at the end', 'It deletes the old list'], 0, 'It is a text, because `parse` wants a text.'),
    mc('What happens to a function in an object, with `JSON.stringify`?', ['It is left out', 'It is called', 'It becomes a number', 'It is saved as well'], 0, 'JSON is only for data.', gives('JSON.stringify({ a: 1, b: () => 2 })', '{"a":1}')),
    mc('You save a list, and then `push` something. What is in the cupboard?', ['The old list, until you save again', 'The new list', 'Nothing', 'Both'], 0, 'The cupboard has a copy, as a text.', does('<p></p>', 'const list = [1]\nlocalStorage.setItem("a", JSON.stringify(list))\nlist.push(2)\ndocument.querySelector("p").textContent = localStorage.getItem("a")', text('p', '[1]'))),
    mc('What do you see if you save an object without JSON?', ['`[object Object]`', 'The object', '`null`', '`{}`'], 0, 'And what was in it is lost.', does('<p></p>', 'localStorage.setItem("a", { b: 1 })\ndocument.querySelector("p").textContent = localStorage.getItem("a")', text('p', '[object Object]'))),
    mc('What should you save: the `li`s on the page, or the list of names?', ['The list of names, and draw the page from it', 'The `li`s, because people see them', 'Both', 'Neither'], 0, 'Elements can\'t be turned into JSON.'),
    mc('Which one is right JSON?', ['`{"name":"Ada"}`', '`name is Ada`', '`<name>Ada</name>`', '`let name = "Ada"`'], 0, 'In JSON, the names are always in double quotes.', gives('JSON.parse(\'{"name":"Ada"}\').name', 'Ada')),
    qShort('Which function turns a JSON text back into a list or an object? `JSON.___`', ['parse', 'JSON.parse'], 'And `stringify` goes the other way.'),
  ],
})
