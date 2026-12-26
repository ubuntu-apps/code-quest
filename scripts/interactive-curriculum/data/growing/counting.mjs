// Lists that grow: How many are there? children.length, one function for the message, empty lists, sums, progress.
import { after, attribute, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const LIST = '<button id="add">Add</button>\n<ul id="list"></ul>\n<p id="info"></p>'
const PARTS = find({ list: '#list', info: '#info' })
const ADD = 'const item = document.createElement("li")\nitem.textContent = "Egg"\nlist.append(item)'
const REMOVE = on('list', 'click', 'if (event.target.matches("li")) {\n  event.target.remove()\n  update()\n}', 'event')
const UPDATE = 'function update() {\n  const many = list.children.length\n  if (many === 0) {\n    info.textContent = "Nothing here yet"\n  } else if (many === 1) {\n    info.textContent = "1 egg"\n  } else {\n    info.textContent = `${many} eggs`\n  }\n}'
const TASKS = '<ul id="tasks">\n  <li><label><input type="checkbox"> Wash up</label></li>\n  <li><label><input type="checkbox"> Shop</label></li>\n  <li><label><input type="checkbox"> Cook</label></li>\n  <li><label><input type="checkbox"> Sleep</label></li>\n</ul>\n<p id="info"></p>'

export default makeTopic({
  id: 'counting',
  title: 'How many are there?',
  paragraphs: [
    'A list that grows needs some help around it: how many items are there? What does it say when it is empty? The simplest way is **one** function that looks at the list, and writes down what is true:',
    code(...UPDATE.split('\n')),
    '**Call it after every change:** after adding, after deleting, and once at the start. Then the message is always right.',
    '**Count, don\'t remember.** You could also keep a number, and add 1 or subtract 1 each time. But if you forget it in one place, it is wrong from then on. The list itself is never wrong.',
    '**What to count.** `list.children.length` counts all the items. `list.querySelectorAll(":checked").length` counts only the ticked ones.',
    '**An empty list** shouldn\'t just be a blank space. Say what belongs there, and what people can do.',
    '**1 egg, 2 eggs.** The little things show that somebody has taken care.',
    '**Add it up.** Start with 0, go through the items, and add the number from each one, for example from a note.',
  ],
  sandboxCode: live(LIST, script(PARTS, UPDATE, listen('#add', `${ADD}\nupdate()`), REMOVE, 'update()')),
  sandboxSnippets: [
    snippet('How much is done?', live(TASKS, script(find({ tasks: '#tasks', info: '#info' }), on('tasks', 'change', 'const done = tasks.querySelectorAll(":checked").length\ninfo.textContent = `${done} of ${tasks.children.length}`')))),
  ],
  readMore: MDN('Web/API/Element/children', 'MDN: children'),
  challenges: [
    task('easy', 'Count them', {
      prompt: 'After each click on `Add`, `#info` says how many items there are, only the number.',
      ...both(LIST, script(PARTS, listen('#add', ADD)), script(PARTS, listen('#add', `${ADD}\ninfo.textContent = list.children.length`))),
      hint: '`list.children.length`, after the new one is in the list.',
      tests: [['One', after([click('#add')], text('#info', '1'))], ['Four', after(clicks('#add', 4), text('#info', '4'))]],
    }),
    task('easy', 'Nothing here yet', {
      prompt: 'The paragraph `#empty` can only be seen as long as the list is empty.',
      ...both('<button id="add">Add</button>\n<ul id="list"></ul>\n<p id="empty">Nothing here yet. Add the first egg!</p>', script(find({ list: '#list', empty: '#empty' }), listen('#add', ADD)), script(find({ list: '#list', empty: '#empty' }), listen('#add', `${ADD}\nempty.hidden = true`))),
      hint: 'There is no way to delete here. So after the first egg, it is hidden for good.',
      tests: [['At first', shown('#empty')], ['After the first egg', after([click('#add')], hidden('#empty'))]],
    }),
    task('easy', 'One egg, two eggs', {
      prompt: 'Now it always says `eggs`, also for one. Repair the function `update`: `1 egg`, but `2 eggs`.',
      ...both(LIST, script(PARTS, 'function update() {\n  info.textContent = `${list.children.length} eggs`\n}', listen('#add', `${ADD}\nupdate()`)), script(PARTS, 'function update() {\n  const many = list.children.length\n  info.textContent = many === 1 ? "1 egg" : `${many} eggs`\n}', listen('#add', `${ADD}\nupdate()`))),
      hint: 'Ask whether there is exactly one.',
      tests: [['One', after([click('#add')], text('#info', '1 egg'))], ['Two', after(clicks('#add', 2), text('#info', '2 eggs'))]],
    }),
    task('medium', 'Always right', {
      prompt: 'A click on an egg deletes it. But the message isn\'t right at the start, and not after deleting. Call `update()` wherever something changes.',
      ...both(LIST, script(PARTS, UPDATE, listen('#add', `${ADD}\nupdate()`), on('list', 'click', 'if (event.target.matches("li")) {\n  event.target.remove()\n}', 'event')), script(PARTS, UPDATE, listen('#add', `${ADD}\nupdate()`), REMOVE, 'update()')),
      hint: 'Two places are missing: after `remove()`, and once at the end of the script.',
      tests: [['At the start', text('#info', 'Nothing here yet')], ['After deleting', after([...clicks('#add', 3), click('#list li')], text('#info', '2 eggs'))], ['Empty again', after([click('#add'), click('#list li')], text('#info', 'Nothing here yet'))]],
    }),
    task('medium', 'How much is done?', {
      prompt: '`#info` always says how many tasks are ticked: `2 of 4`. Also right at the start: `0 of 4`.',
      ...both(TASKS, `${find({ tasks: '#tasks', info: '#info' })}\n`, script(find({ tasks: '#tasks', info: '#info' }), 'function update() {\n  const done = tasks.querySelectorAll(":checked").length\n  info.textContent = `${done} of ${tasks.children.length}`\n}', 'tasks.addEventListener("change", update)\nupdate()')),
      hint: '`change` rises up to the list. Count with `tasks.querySelectorAll(":checked").length`.',
      tests: [['At the start', text('#info', '0 of 4')], ['Two', after([click('li:nth-child(1) input'), click('li:nth-child(3) input')], text('#info', '2 of 4'))], ['One is taken back', after([click('li:nth-child(1) input'), click('li:nth-child(3) input'), click('li:nth-child(1) input')], text('#info', '1 of 4'))]],
    }),
    task('medium', 'What does it cost?', {
      prompt: 'Each item has its price as a note. `#sum` shows what they cost together, such as `$9`: at the start, and after an item was deleted with a click.',
      ...both('<ul id="list">\n  <li data-price="4">Cheese</li>\n  <li data-price="3">Honey</li>\n  <li data-price="2">Milk</li>\n</ul>\n<p>Together: <b id="sum"></b></p>', `${find({ list: '#list', sum: '#sum' })}\n`, script(find({ list: '#list', sum: '#sum' }), 'function update() {\n  let total = 0\n  for (const item of list.children) {\n    total += Number(item.dataset.price)\n  }\n  sum.textContent = `$${total}`\n}', REMOVE, 'update()')),
      hint: 'Start with `let total = 0`, and add `Number(item.dataset.price)` for each item. Without `Number`, you would glue texts together.',
      tests: [['Together', text('#sum', '$9')], ['Without the cheese', after([click('#list li')], text('#sum', '$5'))], ['Nothing left', after(clicks('#list li', 3), text('#sum', '$0'))]],
    }),
    task('hard', 'The bar grows', {
      prompt: 'Show with a bar how much is done: `#fill` is as wide in percent as the part of the tasks that is ticked. When everything is done, the bar also has the class `full`.',
      ...both(TASKS.replace('<p id="info"></p>', '<div id="bar">\n  <div id="fill"></div>\n</div>'), `${find({ tasks: '#tasks', fill: '#fill' })}\n`, script(find({ tasks: '#tasks', fill: '#fill' }), on('tasks', 'change', 'const done = tasks.querySelectorAll(":checked").length\nconst all = tasks.children.length\nfill.style.width = `${done / all * 100}%`\nfill.classList.toggle("full", done === all)')), '#bar {\n  height: 12px;\n  background-color: lightgray;\n}\n\n#fill {\n  width: 0;\n  height: 12px;\n  background-color: steelblue;\n}\n\n#fill.full {\n  background-color: seagreen;\n}'),
      hint: 'The part is `done / all`, times 100. `toggle` with a second value decides about the class.',
      tests: [['A quarter', after([click('li:nth-child(1) input')], style('#fill', 'width', '25%'))], ['Three quarters', after([click('li:nth-child(1) input'), click('li:nth-child(2) input'), click('li:nth-child(3) input')], style('#fill', 'width', '75%'))], ['Not full yet', after([click('li:nth-child(1) input')], count('.full', 0))], ['Everything', after([1, 2, 3, 4].map((n) => click(`li:nth-child(${n}) input`)), exists('#fill.full'))], ['And back', after([1, 2, 3, 4, 4].map((n) => click(`li:nth-child(${n}) input`)), count('.full', 0))]],
    }),
    task('hard', 'Only five seats', {
      prompt: 'There are five seats. `#info` says how many are still free: `5 free`. When all are taken, it says `Full`, and `#join` is disabled. A click on a name frees the seat again.',
      ...both('<button id="join">Join</button>\n<p id="info"></p>\n<ol id="list"></ol>', `${PARTS}\nconst seats = 5\n`, script(`${PARTS}\nconst seats = 5`, 'function update() {\n  const free = seats - list.children.length\n  info.textContent = free === 0 ? "Full" : `${free} free`\n  document.querySelector("#join").disabled = free === 0\n}', listen('#join', 'const item = document.createElement("li")\nitem.textContent = "Guest"\nlist.append(item)\nupdate()'), REMOVE, 'update()')),
      hint: 'Everything in one function `update()`: `free` is the seats minus the items.',
      tests: [['At the start', text('#info', '5 free')], ['Two guests', after(clicks('#join', 2), text('#info', '3 free'))], ['Full', after(clicks('#join', 5), text('#info', 'Full'))], ['No more', after(clicks('#join', 5), exists('#join[disabled]'))], ['One goes', after([...clicks('#join', 5), click('#list li')], text('#info', '1 free'))], ['Open again', after([...clicks('#join', 5), click('#list li')], count('#join[disabled]', 0))]],
    }),
    task('expert', 'How many of each?', {
      prompt: 'Each click on a fruit adds it to `#list`. `#info` says how many there are of each kind, in the order in which they came first: `Apple 2, Pear 1`. A click on an item in the list deletes it. At the start and when it is empty, `#info` says nothing.',
      ...both('<button class="fruit">Apple</button>\n<button class="fruit">Pear</button>\n<button class="fruit">Plum</button>\n<ul id="list"></ul>\n<p id="info"></p>', `${PARTS}\n`, script(PARTS, 'function update() {\n  const kinds = {}\n  for (const item of list.children) {\n    const name = item.textContent\n    kinds[name] = (kinds[name] ?? 0) + 1\n  }\n  info.textContent = Object.entries(kinds).map(([name, many]) => `${name} ${many}`).join(", ")\n}', each('.fruit', 'button', 'const item = document.createElement("li")\nitem.textContent = button.textContent\nlist.append(item)\nupdate()'), REMOVE)),
      hint: 'Count in an object: `kinds[name] = (kinds[name] ?? 0) + 1`. `Object.entries(kinds)` gives pairs of name and number, that you can join to a text.',
      tests: [['Two kinds', after([click('.fruit:nth-of-type(1)'), click('.fruit:nth-of-type(2)'), click('.fruit:nth-of-type(1)')], text('#info', 'Apple 2, Pear 1'))], ['The order', after([click('.fruit:nth-of-type(3)'), click('.fruit:nth-of-type(1)')], text('#info', 'Plum 1, Apple 1'))], ['After deleting', after([click('.fruit:nth-of-type(1)'), click('.fruit:nth-of-type(2)'), click('#list li')], text('#info', 'Pear 1'))], ['Nothing', after([click('.fruit'), click('#list li')], text('#info', ''))]],
    }),
    task('expert', 'The vote', {
      prompt: 'Write the whole page: three buttons with the class `vote` and the notes `data-for="cat"`, `"dog"` and `"fish"`, a list `#votes`, and a paragraph `#winner`.\n\n- each click adds an `li` with the name of the animal to `#votes`\n- `#winner` says who has the most votes: `cat`\n- if two or more share the first place, it says `Nobody yet`, and also at the start\n- a click on a vote takes it back',
      hint: 'Count each animal in the list. `Math.max(a, b, c)` is the most. How many animals have that many?',
      solution: live('<button class="vote" data-for="cat">Cat</button>\n<button class="vote" data-for="dog">Dog</button>\n<button class="vote" data-for="fish">Fish</button>\n<p id="winner"></p>\n<ul id="votes"></ul>', script(`${find({ votes: '#votes', winner: '#winner' })}\nconst animals = ["cat", "dog", "fish"]`, 'function update() {\n  const all = [...votes.children].map((item) => item.textContent)\n  const many = animals.map((animal) => all.filter((vote) => vote === animal).length)\n  const best = animals.filter((animal, i) => many[i] === Math.max(...many))\n  winner.textContent = best.length === 1 ? best[0] : "Nobody yet"\n}', each('.vote', 'button', 'const item = document.createElement("li")\nitem.textContent = button.dataset.for\nvotes.append(item)\nupdate()'), on('votes', 'click', 'if (event.target.matches("li")) {\n  event.target.remove()\n  update()\n}', 'event'), 'update()')),
      tests: [['At the start', text('#winner', 'Nobody yet')], ['The dog', after([click('[data-for="dog"]')], text('#winner', 'dog'))], ['Two share it', after([click('[data-for="dog"]'), click('[data-for="cat"]')], text('#winner', 'Nobody yet'))], ['The most', after([click('[data-for="dog"]'), ...clicks('[data-for="fish"]', 2)], text('#winner', 'fish'))], ['Taken back', after([click('[data-for="dog"]'), click('[data-for="cat"]'), click('#votes li')], text('#winner', 'cat'))]],
    }),
  ],
  questions: [
    mc('What does `list.children.length` give?', ['How many elements are in the list', 'How long the text is', 'How wide the list is', 'The last element'], 0, 'Only the direct children, not what is inside them.', does('<ul><li>a <b>x</b></li><li>b</li></ul><p></p>', 'document.querySelector("p").textContent = document.querySelector("ul").children.length', text('p', '2'))),
    mc('Why is counting better than remembering a number?', ['The list itself is never wrong', 'Counting is shorter', 'A variable can\'t get smaller', 'Numbers are deleted after a click'], 0, 'If you forget `+ 1` in one place, a number you keep is wrong from then on.'),
    mc('When do you call `update()`?', ['After every change, and once at the start', 'Only at the start', 'Only after adding', 'Every second'], 0, 'Then the message is always right.'),
    mc('What does `list.querySelectorAll(":checked").length` count?', ['The boxes that are ticked right now', 'All the boxes', 'The boxes that were ticked in the HTML', 'The clicks'], 0, 'It looks at how it is now.'),
    mc('`let total = "0"`, then `total += 5`. What is `total`?', ['`"05"`', '`5`', '`0`', '`"0 + 5"`'], 0, 'With a text, `+` glues things together. Start with the number 0.', does('<p></p>', 'let total = "0"\ntotal += 5\ndocument.querySelector("p").textContent = total', text('p', '05'))),
    mc('What should a page show when the list is empty?', ['What belongs there, and what to do', 'Nothing at all', 'An error', 'A list with one empty item'], 0, 'A blank space looks as if something were broken.'),
    mc('What is `(kinds.apple ?? 0) + 1` if `kinds` is still empty?', ['`1`', '`0`', '`NaN`', '`undefined`'], 0, '`??` takes the 0 if there is nothing there yet.', does('<p></p>', 'const kinds = {}\ndocument.querySelector("p").textContent = (kinds.apple ?? 0) + 1', text('p', '1'))),
    mc('3 of 12 tasks are done. How many percent is that?', ['25', '3', '36', '4'], 0, '3 / 12 * 100.', does('<p></p>', 'document.querySelector("p").textContent = 3 / 12 * 100', text('p', '25'))),
    qShort('Which property says how many items are in `list.children`? Write only its name.', 'length', 'Texts and lists have it as well.'),
  ],
})
