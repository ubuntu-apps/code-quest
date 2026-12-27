// Lists that grow: Change what is there. Editing in place, twins and limits, undo, keeping what somebody typed.
import { after, attribute, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const LIST = '<ul id="list">\n  <li>Bread</li>\n  <li>Milk</li>\n  <li>Tea</li>\n</ul>'
const FIND = find({ list: '#list' })
const EDIT = 'function edit(item) {\n  const old = item.textContent\n  const field = document.createElement("input")\n  field.value = old\n  field.setAttribute("aria-label", "New text")\n  item.replaceChildren(field)\n  field.focus()\n  field.addEventListener("blur", () => {\n    item.textContent = field.value.trim() || old\n  }, { once: true })\n}'
const START = on('list', 'dblclick', 'if (event.target.matches("li")) {\n  edit(event.target)\n}', 'event')
const FORM = '<form id="form">\n  <label for="word">New</label>\n  <input id="word">\n  <button>Add</button>\n</form>\n<p id="info"></p>\n<ul id="list"></ul>'
const FORM_PARTS = find({ word: '#word', info: '#info', list: '#list' })
const PUT = 'const item = document.createElement("li")\nitem.textContent = text\nlist.append(item)\nword.value = ""'

export default makeTopic({
  id: 'changing',
  title: 'Change what is there',
  paragraphs: [
    'People make mistakes when they type, and change their minds. So an item should be easy to correct, right where it is. With a double click, it turns into a field, and back again when they leave it:',
    code(...EDIT.split('\n')),
    '**Keep the old one.** `old` is still known inside of the inner function. So if the field is empty, the old text comes back: `field.value.trim() || old`.',
    '**Enter and Escape.** Enter should keep the new text, and Escape the old one. For Enter, `field.blur()` is enough, because everything happens at `blur`.',
    '**No twins.** Before you add something, see whether it is there already. `[...list.children].some((item) => …)` gives `true` if one of them fits.',
    '**Undo.** Keep in a list what has to be done to take a step back: a small function for each step. `steps.pop()` gives you the last one, and with `()` it is done:',
    code('steps.push(() => list.append(item))', 'steps.pop()?.()'),
    '**Say what happened.** A short message, such as `Already on the list`, is better than a page that seems to do nothing.',
  ],
  sandboxCode: live(LIST, script(FIND, EDIT, START)),
  sandboxSnippets: [
    snippet('Steps that can be undone', live(`${LIST}\n<button id="undo">Undo</button>`, script(`${FIND}\nconst steps = []`, on('list', 'click', 'const item = event.target.closest("li")\nif (!item) {\n  return\n}\nconst next = item.nextElementSibling\nitem.remove()\nsteps.push(() => (next ? next.before(item) : list.append(item)))', 'event'), listen('#undo', 'steps.pop()?.()')))),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/Array/some', 'MDN: some'),
  challenges: [
    task('easy', 'No twins', {
      prompt: 'If the word is already on the list, it isn\'t added again, and `#info` says `Already there`. Otherwise, `#info` is empty.',
      ...both(FORM, script(FORM_PARTS, listen('#form', `event.preventDefault()\nconst text = word.value.trim()\n${PUT}`, 'submit', 'event')), script(FORM_PARTS, listen('#form', `event.preventDefault()\nconst text = word.value.trim()\nif ([...list.children].some((item) => item.textContent === text)) {\n  info.textContent = "Already there"\n  return\n}\ninfo.textContent = ""\n${PUT}`, 'submit', 'event'))),
      hint: '`[...list.children].some((item) => item.textContent === text)` is `true` if it is there.',
      tests: [['The first', after([type('#word', 'Tea'), press('Enter')], count('#list li', 1))], ['The twin', after([type('#word', 'Tea'), press('Enter'), type('#word', 'Tea'), press('Enter')], count('#list li', 1))], ['The message', after([type('#word', 'Tea'), press('Enter'), type('#word', 'Tea'), press('Enter')], text('#info', 'Already there'))], ['Then something else', after([type('#word', 'Tea'), press('Enter'), type('#word', 'Tea'), press('Enter'), type('#word', 'Milk'), press('Enter')], text('#info', ''))]],
    }),
    task('easy', 'Ask for the new text', {
      prompt: 'A click on an item puts its text into the field `#word`, and a click on `#change` writes what is in the field back into **this** item.',
      ...both(`<label for="word">Text</label>\n<input id="word">\n<button id="change">Change</button>\n${LIST}`, `${find({ word: '#word', list: '#list' })}\nlet chosen = null\n`, script(`${find({ word: '#word', list: '#list' })}\nlet chosen = null`, on('list', 'click', 'if (event.target.matches("li")) {\n  chosen = event.target\n  word.value = chosen.textContent\n}', 'event'), listen('#change', 'if (chosen) {\n  chosen.textContent = word.value\n}'))),
      hint: 'Remember the item in the variable `chosen`.',
      tests: [['The text is in the field', after([click('#list li:nth-child(2)')], exists('#word[value="Milk"]'))], ['The new text', after([click('#list li:nth-child(2)'), type('#word', 'Oat milk'), click('#change')], text('#list li:nth-child(2)', 'Oat milk'))], ['The others stay', after([click('#list li:nth-child(2)'), type('#word', 'Oat milk'), click('#change')], text('#list li:nth-child(1)', 'Bread'))], ['Without a choice, nothing happens', after([type('#word', 'x'), click('#change')], text('#list li:nth-child(1)', 'Bread'))]],
    }),
    task('easy', 'Not too many', {
      prompt: 'There are never more than three items. With the fourth, `#info` says `That is enough`, and it isn\'t added.',
      ...both(FORM, script(FORM_PARTS, listen('#form', `event.preventDefault()\nconst text = word.value.trim()\n${PUT}`, 'submit', 'event')), script(FORM_PARTS, listen('#form', `event.preventDefault()\nif (list.children.length >= 3) {\n  info.textContent = "That is enough"\n  return\n}\nconst text = word.value.trim()\n${PUT}`, 'submit', 'event'))),
      hint: 'Before you add anything: `if (list.children.length >= 3)`.',
      tests: [['Three', after(['a', 'b', 'c'].flatMap((w) => [type('#word', w), press('Enter')]), count('#list li', 3))], ['Not four', after(['a', 'b', 'c', 'd'].flatMap((w) => [type('#word', w), press('Enter')]), count('#list li', 3))], ['The message', after(['a', 'b', 'c', 'd'].flatMap((w) => [type('#word', w), press('Enter')]), text('#info', 'That is enough'))], ['Not too early', after(['a', 'b', 'c'].flatMap((w) => [type('#word', w), press('Enter')]), text('#info', ''))]],
    }),
    task('medium', 'Turn into a field', {
      prompt: 'Write the function `edit(item)`: it puts a field with the old text into the item, and gives it the focus. When somebody leaves the field, the item shows the new text. If the field is empty, the old text comes back. The double click is already there.',
      ...both(LIST, script(FIND, 'function edit(item) {\n  \n}', START), script(FIND, EDIT, START)),
      hint: 'Keep the old text in a variable. `item.replaceChildren(field)`, then `field.focus()`. At `blur`, `item.textContent = …`.',
      tests: [['There is a field', after([{ doubleClick: '#list li:nth-child(2)' }], exists('#list li:nth-child(2) input[value="Milk"]'))], ['It has the focus', after([{ doubleClick: '#list li:nth-child(2)' }], exists('#list input[data-cq-focus]'))], ['The new text', after([{ doubleClick: '#list li:nth-child(2)' }, type('#list input', 'Juice'), press('Tab')], text('#list li:nth-child(2)', 'Juice'))], ['Empty keeps the old one', after([{ doubleClick: '#list li:nth-child(2)' }, type('#list input', ' '), press('Tab')], text('#list li:nth-child(2)', 'Milk'))]],
    }),
    task('medium', 'Enter and Escape', {
      prompt: 'The field from the last challenge also listens to keys now: `Enter` keeps the new text, and `Escape` brings back the old one.',
      ...both(LIST, script(FIND, EDIT, START), script(FIND, EDIT.replace('  field.addEventListener("blur"', '  field.addEventListener("keydown", (event) => {\n    if (event.key === "Escape") {\n      field.value = old\n    }\n    if (event.key === "Enter" || event.key === "Escape") {\n      field.blur()\n    }\n  })\n  field.addEventListener("blur"'), START)),
      hint: 'Both end with `field.blur()`. For Escape, put the old text into the field first.',
      tests: [['Enter', after([{ doubleClick: '#list li:nth-child(1)' }, type('#list input', 'Cake'), press('Enter')], text('#list li:nth-child(1)', 'Cake'))], ['Escape', after([{ doubleClick: '#list li:nth-child(1)' }, type('#list input', 'Cake'), press('Escape')], text('#list li:nth-child(1)', 'Bread'))], ['The field is gone', after([{ doubleClick: '#list li:nth-child(1)' }, press('Enter')], count('#list input', 0))]],
    }),
    task('medium', 'One more, instead of a twin', {
      prompt: 'If the word is already on the list, its number goes up instead: `Tea × 2`. A new word starts with `Tea × 1`. Capital letters don\'t matter.',
      ...both(FORM, script(FORM_PARTS, listen('#form', 'event.preventDefault()\nconst text = word.value.trim()\n', 'submit', 'event')), script(FORM_PARTS, listen('#form', 'event.preventDefault()\nconst text = word.value.trim()\nword.value = ""\nconst twin = [...list.children].find((item) => item.dataset.name === text.toLowerCase())\nif (twin) {\n  const many = twin.querySelector("b")\n  many.textContent = Number(many.textContent) + 1\n  return\n}\nconst item = document.createElement("li")\nitem.dataset.name = text.toLowerCase()\nconst many = document.createElement("b")\nmany.textContent = 1\nitem.append(`${text} × `, many)\nlist.append(item)', 'submit', 'event'))),
      hint: 'Give each item its name as a note, in small letters. Then `find` can look for it. Put the number into a `<b>` of its own, so that it is easy to change.',
      tests: [['New', after([type('#word', 'Tea'), press('Enter')], text('#list li', 'Tea × 1'))], ['Twice', after([type('#word', 'Tea'), press('Enter'), type('#word', 'tea'), press('Enter')], text('#list li', 'Tea × 2'))], ['Still one item', after([type('#word', 'Tea'), press('Enter'), type('#word', 'tea'), press('Enter')], count('#list li', 1))], ['Another word', after([type('#word', 'Tea'), press('Enter'), type('#word', 'Milk'), press('Enter')], text('#list li:nth-child(2)', 'Milk × 1'))]],
    }),
    task('hard', 'Back to its place', {
      prompt: 'A click on an item deletes it. `#undo` brings it back **to the same place**, and with more clicks, all the ones before that, too. If there is nothing to undo, it does nothing.',
      ...both(`${LIST}\n<button id="undo">Undo</button>`, `${FIND}\nconst steps = []\n`, script(`${FIND}\nconst steps = []`, on('list', 'click', 'const item = event.target.closest("li")\nif (!item) {\n  return\n}\nconst next = item.nextElementSibling\nitem.remove()\nsteps.push(() => {\n  if (next) {\n    next.before(item)\n  } else {\n    list.append(item)\n  }\n})', 'event'), listen('#undo', 'const step = steps.pop()\nif (step) {\n  step()\n}'))),
      hint: 'Before you remove it, remember `item.nextElementSibling`. The way back is a function: before this one, or at the end if there was none.',
      tests: [['A click deletes it', after([click('#list li:nth-child(2)')], count('#list li', 2))], ['The milk is back', after([click('#list li:nth-child(2)'), click('#undo')], text('#list li:nth-child(2)', 'Milk'))], ['The last one, too', after([click('#list li:nth-child(3)'), click('#undo')], text('#list li:nth-child(3)', 'Tea'))], ['Two steps', after([click('#list li:nth-child(1)'), click('#list li:nth-child(1)'), ...clicks('#undo', 2)], text('#list li:nth-child(1)', 'Bread'))], ['All there', after([click('#list li:nth-child(1)'), click('#list li:nth-child(1)'), ...clicks('#undo', 3)], count('#list li', 3))]],
    }),
    task('hard', 'Did something change?', {
      prompt: 'Each field knows its old value, in `data-old`. `#save` is disabled, and only becomes active when at least one field is different now. If somebody types the old value again, it is disabled again. After a click on `#save`, the new values are the old ones, and it is disabled.',
      ...both('<ul id="list">\n  <li><input value="Bread" data-old="Bread" aria-label="Item 1"></li>\n  <li><input value="Milk" data-old="Milk" aria-label="Item 2"></li>\n</ul>\n<button id="save" disabled>Save</button>', `${find({ list: '#list', save: '#save' })}\n`, script(find({ list: '#list', save: '#save' }), 'function update() {\n  const fields = [...list.querySelectorAll("input")]\n  save.disabled = !fields.some((field) => field.value !== field.dataset.old)\n}', 'list.addEventListener("input", update)', on('save', 'click', 'for (const field of list.querySelectorAll("input")) {\n  field.dataset.old = field.value\n}\nupdate()'))),
      hint: '`fields.some((field) => field.value !== field.dataset.old)`: is at least one different?',
      tests: [['Changed', after([type('li:nth-child(2) input', 'Tea')], count('#save[disabled]', 0))], ['Changed back', after([type('li:nth-child(2) input', 'Tea'), type('li:nth-child(2) input', 'Milk')], exists('#save[disabled]'))], ['Saved', after([type('li:nth-child(2) input', 'Tea'), click('#save')], exists('#save[disabled]'))], ['The new one is the old one now', after([type('li:nth-child(2) input', 'Tea'), click('#save'), type('li:nth-child(2) input', 'Milk')], count('#save[disabled]', 0))]],
    }),
    task('expert', 'Undo and redo', {
      prompt: 'A click on a box switches its class `on`. `#undo` takes back the last step, and `#redo` does it again. After a **new** click on a box, there is nothing left to redo. Both buttons are disabled if they can\'t do anything, also at the start.',
      ...both('<div id="boxes">\n  <button class="box">A</button>\n  <button class="box">B</button>\n  <button class="box">C</button>\n</div>\n<button id="undo">Undo</button>\n<button id="redo">Redo</button>', `${find({ boxes: '#boxes', undo: '#undo', redo: '#redo' })}\n`, script(`${find({ boxes: '#boxes', undo: '#undo', redo: '#redo' })}\nconst done = []\nconst undone = []`, 'function update() {\n  undo.disabled = done.length === 0\n  redo.disabled = undone.length === 0\n}', 'function move(from, to) {\n  const box = from.pop()\n  box.classList.toggle("on")\n  to.push(box)\n  update()\n}', on('boxes', 'click', 'if (!event.target.matches(".box")) {\n  return\n}\nevent.target.classList.toggle("on")\ndone.push(event.target)\nundone.length = 0\nupdate()', 'event'), 'undo.addEventListener("click", () => move(done, undone))\nredo.addEventListener("click", () => move(undone, done))\nupdate()'), '.on {\n  background-color: gold;\n}'),
      hint: 'Two lists of boxes: `done` and `undone`. Undo takes the last box from the first, switches it, and puts it into the second. Redo does the same the other way round. `undone.length = 0` empties a list.',
      tests: [['Nothing to do at first', count('#undo[disabled], #redo[disabled]', 2)], ['On', after([click('.box:nth-child(2)')], exists('.box.on:nth-child(2)'))], ['Undone', after([click('.box:nth-child(2)'), click('#undo')], count('.on', 0))], ['Done again', after([click('.box:nth-child(2)'), click('#undo'), click('#redo')], exists('.box.on:nth-child(2)'))], ['The last one first', after([click('.box:nth-child(1)'), click('.box:nth-child(3)'), click('#undo')], text('.on', 'A'))], ['Nothing to redo after a new step', after([click('.box:nth-child(1)'), click('#undo'), click('.box:nth-child(2)')], exists('#redo[disabled]'))]],
    }),
    task('expert', 'The reading list', {
      prompt: 'Write the whole page: a form `#form` with a field `#book` (with a label) and a button, a paragraph `#info`, a list `#books`, and a button `#undo`.\n\n- a new book goes to the end of the list; empty ones and twins are refused, with a message in `#info`\n- a click on a book gives it the class `read`, or takes it away\n- `#undo` takes back the last step, whatever it was: adding a book, or a click on one\n- after each step that works, `#info` is empty',
      hint: 'One list `steps` with small functions. After adding: `() => item.remove()`. After a click: `() => item.classList.toggle("read")`.',
      solution: live('<form id="form">\n  <label for="book">Book</label>\n  <input id="book">\n  <button>Add</button>\n</form>\n<p id="info"></p>\n<ul id="books"></ul>\n<button id="undo">Undo</button>', script(`${find({ field: '#book', info: '#info', books: '#books' })}\nconst steps = []`, listen('#form', 'event.preventDefault()\nconst title = field.value.trim()\nif (title === "") {\n  info.textContent = "Which book?"\n  return\n}\nif ([...books.children].some((item) => item.textContent === title)) {\n  info.textContent = "Already on the list"\n  return\n}\ninfo.textContent = ""\nconst item = document.createElement("li")\nitem.textContent = title\nbooks.append(item)\nsteps.push(() => item.remove())\nfield.value = ""', 'submit', 'event'), on('books', 'click', 'const item = event.target.closest("li")\nif (item) {\n  item.classList.toggle("read")\n  steps.push(() => item.classList.toggle("read"))\n  info.textContent = ""\n}', 'event'), listen('#undo', 'steps.pop()?.()')), '.read {\n  text-decoration: line-through;\n}'),
      tests: [['There is a label', exists('#form label')], ['A book', after([type('#book', 'Emma'), press('Enter')], text('#books li', 'Emma'))], ['No twins', after([type('#book', 'Emma'), press('Enter'), type('#book', 'Emma'), press('Enter')], count('#books li', 1))], ['With a message', after([type('#book', 'Emma'), press('Enter'), type('#book', 'Emma'), press('Enter')], exists('#info:not(:empty)'))], ['Read', after([type('#book', 'Emma'), press('Enter'), click('#books li')], exists('#books li.read'))], ['Undo the click', after([type('#book', 'Emma'), press('Enter'), click('#books li'), click('#undo')], count('.read', 0))], ['Undo the book, too', after([type('#book', 'Emma'), press('Enter'), click('#books li'), ...clicks('#undo', 2)], count('#books li', 0))], ['Undo nothing', after([click('#undo')], count('#books li', 0))]],
    }),
  ],
  questions: [
    mc('What does `field.value.trim() || old` give if the field is empty?', ['The old text', 'An empty text', '`true`', 'An error'], 0, 'An empty text counts as no, so the second one is taken.', does('<p></p>', 'document.querySelector("p").textContent = "  ".trim() || "old"', text('p', 'old'))),
    mc('What does `some` tell you about a list?', ['Whether at least one item fits', 'How many items fit', 'Which item fits', 'Whether all the items fit'], 0, '`find` gives you the item itself.'),
    mc('Why does Enter only call `field.blur()`?', ['Everything else happens at `blur` already', 'Enter can\'t do anything else', '`blur` deletes the field', 'So that the text gets blurry'], 0, 'One way for all: leaving with the mouse, with Tab or with Enter.'),
    mc('`steps.push(() => item.remove())`. When is the item removed?', ['When the function is taken from the list and called', 'Right now', 'After one second', 'Never'], 0, 'A function in a list just waits.', does('<b>a</b>', 'const steps = []\nsteps.push(() => document.querySelector("b").remove())', count('b', 1))),
    mc('What do you have to remember to bring an item back to its place?', ['The item that came after it', 'Its text', 'The length of the list', 'Its color'], 0, '`next.before(item)`. If there was none, `append`.'),
    mc('What does `steps.pop()?.()` do if `steps` is empty?', ['Nothing', 'It stops with an error', 'It calls the first step', 'It adds a step'], 0, '`pop()` gives `undefined`, and `?.` stops there.', does('<p>a</p>', '[].pop()?.()\ndocument.querySelector("p").textContent = "b"', text('p', 'b'))),
    mc('Somebody adds a twin, and the page does nothing. What is missing?', ['A message that says why', 'A second list', 'A louder click', 'Nothing, that is fine'], 0, 'Otherwise, people click again and again.'),
    mc('Undo was clicked, and then something **new** was done. What about redo?', ['There is nothing left to redo', 'Redo does the new thing', 'Redo does the old thing', 'Both are done'], 0, 'The old way doesn\'t fit any more.'),
    qShort('Which function of an array takes the last value away and gives it to you? Write only its name.', 'pop', 'Its partner is `push`.'),
  ],
})
