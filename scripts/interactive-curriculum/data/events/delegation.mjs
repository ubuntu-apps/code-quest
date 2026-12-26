// Events: One listener for all. Event delegation with closest, for elements that come later, and actions as notes.
import { after, attribute, click, clicks, code, codeHas, codeHasNot, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const LIST = '<ul id="list">\n  <li>Bread</li>\n  <li>Milk</li>\n</ul>\n<button id="add">Add an egg</button>'
const DONE = '.done {\n  text-decoration: line-through;\n}'
const ADD = listen('#add', 'list.insertAdjacentHTML("beforeend", "<li>Egg</li>")')
const DELEGATE = on('list', 'click', 'const item = event.target.closest("li")\nif (item) {\n  item.classList.toggle("done")\n}', 'event')
const BOARD = `<div id="board">\n${Array.from({ length: 9 }, (_, i) => `  <button class="cell">${i + 1}</button>`).join('\n')}\n</div>\n<p id="info"></p>`
const TOOLS = '<div id="tools">\n  <button data-do="bigger"><b>A</b> bigger</button>\n  <button data-do="smaller">smaller</button>\n  <button data-do="reset">as before</button>\n</div>\n<p id="text">Read me</p>'

export default makeTopic({
  id: 'delegation',
  title: 'One listener for all',
  paragraphs: [
    'Every item in this list can be crossed out. But the egg that comes later can\'t, if you give each `li` a listener when the page opens. It wasn\'t there yet. The trick: **one** listener on the list, which is always there:',
    code(...DELEGATE.split('\n')),
    '**Why it works.** A click on an item rises up to the list. There you ask `event.target.closest("li")` which item it was.',
    '**Why `closest`?** There may be a picture or a bold word in the item. Then this is the target, and `closest` finds the item around it.',
    '**Why the `if`?** Between the items, there is only the list. Then `closest("li")` gives `null`, and nothing should happen.',
    '**It has a name:** event delegation. The items hand over the work to the element around them.',
    '**Several actions.** Put a note on each button that says what it does: `data-do="bigger"`. One listener reads the note, and decides.',
    '**When is it worth it?** When there are many elements, or when new ones come. For two buttons that are always there, two listeners are easier to read.',
    'New here: `list.insertAdjacentHTML("beforeend", "<li>Egg</li>")` adds HTML at the end, without touching what is there. In quest 4, you learn more ways.',
  ],
  sandboxCode: live(LIST, script(find({ list: '#list' }), DELEGATE, ADD), DONE),
  sandboxSnippets: [
    snippet('Notes for actions', live(TOOLS, script(`${find({ tools: '#tools', words: '#text' })}\nlet size = 16`, on('tools', 'click', 'const button = event.target.closest("[data-do]")\nif (!button) {\n  return\n}\nif (button.dataset.do === "bigger") {\n  size = size + 4\n} else if (button.dataset.do === "smaller") {\n  size = size - 4\n} else {\n  size = 16\n}\nwords.style.fontSize = `${size}px`', 'event')))),
  ],
  readMore: MDN('Learn_web_development/Core/Scripting/Event_bubbling#event_delegation', 'MDN: Event delegation'),
  challenges: [
    task('easy', 'The egg can\'t be crossed out', {
      prompt: 'Bread and milk can be crossed out, but the new egg can\'t. Replace the loop with one listener on `list`.',
      ...both(LIST, script(find({ list: '#list' }), each('li', 'item', 'item.classList.toggle("done")'), ADD), script(find({ list: '#list' }), DELEGATE, ADD), DONE),
      hint: 'In the listener on `list`: `const item = event.target.closest("li")`. If there is one, switch its class.',
      tests: [['Milk is done', after([click('li:nth-child(2)')], exists('li.done:nth-child(2)'))], ['The egg, too', after([click('#add'), click('li:nth-child(3)')], exists('li.done:nth-child(3)'))], ['Twice is back again', after(clicks('li:nth-child(1)', 2), count('.done', 0))]],
    }),
    task('easy', 'Which square?', {
      prompt: 'Nine squares, one listener on `#board`. `#info` says which one was clicked, such as `You chose 5`.',
      ...both(BOARD, `${find({ board: '#board', info: '#info' })}\n`, script(find({ board: '#board', info: '#info' }), on('board', 'click', 'const cell = event.target.closest(".cell")\nif (cell) {\n  info.textContent = `You chose ${cell.textContent}`\n}', 'event')), '#board {\n  width: 150px;\n  padding: 10px;\n  background-color: tan;\n}\n\n.cell {\n  width: 40px;\n}'),
      hint: '`event.target.closest(".cell")` is the square.',
      tests: [['Square 5', after([click('.cell:nth-child(5)')], text('#info', 'You chose 5'))], ['Square 9', after([click('.cell:nth-child(9)')], text('#info', 'You chose 9'))], ['There is no loop', codeHasNot('querySelectorAll')]],
    }),
    task('easy', 'Beside the items', {
      prompt: 'A click on the gray space beside the items stops this page with an error. Add the missing question.',
      ...both('<ul id="list">\n  <li>Bread</li>\n  <li>Milk</li>\n</ul>', script(find({ list: '#list' }), on('list', 'click', 'const item = event.target.closest("li")\nitem.classList.add("done")', 'event')), script(find({ list: '#list' }), on('list', 'click', 'const item = event.target.closest("li")\nif (item) {\n  item.classList.add("done")\n}', 'event')), '#list {\n  padding: 30px;\n  background-color: lightgray;\n}\n\n.done {\n  text-decoration: line-through;\n}'),
      hint: 'Beside the items, `item` is `null`.',
      tests: [['Beside the items, nothing happens', after([click('#list', 5, 5)], count('.done', 0))], ['The milk works', after([click('li:nth-child(2)')], exists('li.done:nth-child(2)'))]],
    }),
    task('medium', 'Bigger, smaller, as before', {
      prompt: 'Each button says in `data-do` what it does. One listener on `#tools`:\n\n- `bigger` makes the text 4 pixels bigger\n- `smaller` makes it 4 pixels smaller\n- `reset` makes it 16 pixels again',
      ...both(TOOLS, `${find({ tools: '#tools', words: '#text' })}\nlet size = 16\n`, script(`${find({ tools: '#tools', words: '#text' })}\nlet size = 16`, on('tools', 'click', 'const button = event.target.closest("[data-do]")\nif (!button) {\n  return\n}\nif (button.dataset.do === "bigger") {\n  size = size + 4\n} else if (button.dataset.do === "smaller") {\n  size = size - 4\n} else {\n  size = 16\n}\nwords.style.fontSize = `${size}px`', 'event'))),
      hint: '`closest("[data-do]")` also finds the button if somebody clicks on the bold `A`.',
      tests: [['Bigger', after([click('[data-do="bigger"]')], style('#text', 'font-size', '20px'))], ['On the bold letter, too', after([click('[data-do="bigger"] b')], style('#text', 'font-size', '20px'))], ['Smaller', after(clicks('[data-do="smaller"]', 2), style('#text', 'font-size', '8px'))], ['As before', after([...clicks('[data-do="bigger"]', 3), click('[data-do="reset"]')], style('#text', 'font-size', '16px'))]],
    }),
    task('medium', 'One seat only', {
      prompt: 'One listener on `#board`: the square that was clicked has the class `mine`, and no other one.',
      ...both(BOARD, `${find({ board: '#board' })}\n`, script(find({ board: '#board' }), on('board', 'click', 'const cell = event.target.closest(".cell")\nif (cell) {\n  board.querySelector(".mine")?.classList.remove("mine")\n  cell.classList.add("mine")\n}', 'event')), '.mine {\n  background-color: seagreen;\n  color: white;\n}'),
      hint: 'Clean up first, but only if it was a square: `board.querySelector(".mine")?.classList.remove("mine")`.',
      tests: [['Square 4', after([click('.cell:nth-child(4)')], text('.mine', '4'))], ['Then square 7', after([click('.cell:nth-child(4)'), click('.cell:nth-child(7)')], text('.mine', '7'))], ['Only one', after([click('.cell:nth-child(4)'), click('.cell:nth-child(7)')], count('.mine', 1))]],
    }),
    task('medium', 'Away with it', {
      prompt: 'Every item has a button that hides it. New ones come with `#add`, and their button has to work, too.',
      ...both('<ul id="list">\n  <li>Bread <button class="away">×</button></li>\n</ul>\n<button id="add">Add an egg</button>', script(find({ list: '#list' }), listen('#add', 'list.insertAdjacentHTML("beforeend", \'<li>Egg <button class="away">×</button></li>\')')) + '\n', script(find({ list: '#list' }), listen('#add', 'list.insertAdjacentHTML("beforeend", \'<li>Egg <button class="away">×</button></li>\')'), on('list', 'click', 'const button = event.target.closest(".away")\nif (button) {\n  button.closest("li").hidden = true\n}', 'event'))),
      hint: 'First ask whether it was a button: `event.target.closest(".away")`. From there, go up to the `li`.',
      tests: [['The bread is gone', after([click('li:nth-child(1) .away')], hidden('li:nth-child(1)'))], ['A new egg, too', after([click('#add'), click('li:nth-child(2) .away')], hidden('li:nth-child(2)'))], ['The bread stays then', after([click('#add'), click('li:nth-child(2) .away')], shown('li:nth-child(1)'))], ['A click on the word does nothing', after([click('li:nth-child(1)', 2, 5)], shown('li:nth-child(1)'))]],
    }),
    task('hard', 'Every field in the form', {
      prompt: '`input` rises, too. One listener on `#form` is enough for all the fields: `#info` always says how many of them are filled, such as `2 of 3`.',
      ...both('<form id="form">\n  <label>Name <input name="name"></label>\n  <label>Street <input name="street"></label>\n  <label>Town <input name="town"></label>\n</form>\n<p id="info">0 of 3</p>', `${find({ form: '#form', info: '#info' })}\n`, script(find({ form: '#form', info: '#info' }), on('form', 'input', 'const fields = form.querySelectorAll("input")\nlet full = 0\nfor (const field of fields) {\n  if (field.value.trim() !== "") {\n    full = full + 1\n  }\n}\ninfo.textContent = `${full} of ${fields.length}`'))),
      hint: 'Don\'t think about which field it was. Count them all again at each event.',
      tests: [['One', after([type('[name="town"]', 'Oslo')], text('#info', '1 of 3'))], ['Two', after([type('[name="town"]', 'Oslo'), type('[name="name"]', 'Bo')], text('#info', '2 of 3'))], ['One is empty again', after([type('[name="town"]', 'Oslo'), type('[name="name"]', 'Bo'), type('[name="town"]', ' ')], text('#info', '1 of 3'))]],
    }),
    task('hard', 'Tic-tac-toe', {
      prompt: 'Two people take turns on one board. The first click writes `X` into the square, the next `O`, and so on. A square that is taken can\'t be changed, and doesn\'t cost a turn. `#turn` says whose turn it is: `X` or `O`.',
      ...both(`<div id="board">\n${'  <button class="cell"></button>\n'.repeat(9)}</div>\n<p>Turn: <b id="turn">X</b></p>`, `${find({ board: '#board', turn: '#turn' })}\n`, script(find({ board: '#board', turn: '#turn' }), on('board', 'click', 'const cell = event.target.closest(".cell")\nif (!cell || cell.textContent !== "") {\n  return\n}\ncell.textContent = turn.textContent\nif (turn.textContent === "X") {\n  turn.textContent = "O"\n} else {\n  turn.textContent = "X"\n}', 'event')), '#board {\n  display: grid;\n  grid-template-columns: repeat(3, 50px);\n}\n\n.cell {\n  height: 50px;\n  font-size: 24px;\n}'),
      hint: 'Two reasons to leave right away with `return`: it was no square, or it is taken.',
      tests: [['X begins', after([click('.cell:nth-child(5)')], text('.cell:nth-child(5)', 'X'))], ['Then comes O', after([click('.cell:nth-child(5)'), click('.cell:nth-child(1)')], text('.cell:nth-child(1)', 'O'))], ['A taken square stays', after(clicks('.cell:nth-child(5)', 2), text('.cell:nth-child(5)', 'X'))], ['It doesn\'t cost a turn', after(clicks('.cell:nth-child(5)', 2), text('#turn', 'O'))], ['Then X again', after([click('.cell:nth-child(5)'), click('.cell:nth-child(1)')], text('#turn', 'X'))]],
    }),
    task('expert', 'A whole page of tabs', {
      prompt: 'There are two groups of tabs. One listener on `document` looks after both: a click on a button with `data-tab` shows the part with this `id`, and hides the other parts **of its group**. The class `on` moves to the button, only in its group.',
      ...both('<section class="group">\n  <button data-tab="soup" class="on">Soup</button>\n  <button data-tab="cake">Cake</button>\n  <p id="soup">Hot</p>\n  <p id="cake" hidden>Sweet</p>\n</section>\n<section class="group">\n  <button data-tab="bus" class="on">Bus</button>\n  <button data-tab="train">Train</button>\n  <p id="bus">Slow</p>\n  <p id="train" hidden>Fast</p>\n</section>', '', on('document', 'click', 'const tab = event.target.closest("[data-tab]")\nif (!tab) {\n  return\n}\nconst group = tab.closest(".group")\nfor (const part of group.querySelectorAll("p")) {\n  part.hidden = part.id !== tab.dataset.tab\n}\nfor (const other of group.querySelectorAll("[data-tab]")) {\n  other.classList.toggle("on", other === tab)\n}', 'event'), '.on {\n  background-color: gold;\n}'),
      hint: 'Find the tab, and from there its group. Everything else only searches in this group.',
      tests: [['Cake', after([click('[data-tab="cake"]')], shown('#cake'))], ['No soup', after([click('[data-tab="cake"]')], hidden('#soup'))], ['The bus stays', after([click('[data-tab="cake"]')], shown('#bus'))], ['The train', after([click('[data-tab="cake"]'), click('[data-tab="train"]')], shown('#train'))], ['One button on in each group', after([click('[data-tab="cake"]'), click('[data-tab="train"]')], count('.on', 2))], ['It is the right one', after([click('[data-tab="train"]')], exists('[data-tab="train"].on'))]],
    }),
    task('expert', 'The wish list', {
      prompt: 'Write the whole page: a field `#wish` with a label, a button `#add`, and a list `#wishes`.\n\n- `#add` puts the wish into the list as an `li`, shown as text\n- a click on a wish gives it the class `granted`, and the next click takes it away\n- there is only one listener for all the wishes, on the list',
      hint: '`list.insertAdjacentHTML("beforeend", "<li></li>")` adds an empty one, and `list.lastElementChild.textContent = …` fills it.',
      solution: live('<label for="wish">I wish for</label>\n<input id="wish">\n<button id="add">Add</button>\n<ul id="wishes"></ul>', script(find({ wish: '#wish', list: '#wishes' }), listen('#add', 'list.insertAdjacentHTML("beforeend", "<li></li>")\nlist.lastElementChild.textContent = wish.value\nwish.value = ""'), on('list', 'click', 'event.target.closest("li")?.classList.toggle("granted")', 'event')), '.granted {\n  color: seagreen;\n}'),
      tests: [['There is a label', exists('label')], ['A new wish', after([type('#wish', 'Snow'), click('#add')], text('#wishes li', 'Snow'))], ['It can be granted', after([type('#wish', 'Snow'), click('#add'), click('#wishes li')], exists('li.granted'))], ['A later wish doesn\'t change that', after([type('#wish', 'Snow'), click('#add'), click('#wishes li'), type('#wish', 'Sun'), click('#add')], count('li.granted', 1))], ['The second click takes it back', after([type('#wish', 'Snow'), click('#add'), ...clicks('#wishes li', 2)], count('li.granted', 0))], ['No HTML from strangers', after([type('#wish', '<b>x</b>'), click('#add')], count('#wishes b', 0))]],
    }),
  ],
  questions: [
    mc('Each `li` got a listener when the page opened. Then a new `li` comes. What happens at a click on it?', ['Nothing, it has no listener', 'It works like the others', 'There is an error', 'The first `li` reacts'], 0, 'The loop didn\'t know it. A listener on the list would.'),
    mc('What is event delegation?', ['One listener on the element around many others', 'A listener for each element', 'A listener that runs only once', 'Two events at the same time'], 0, 'It works because events rise.'),
    mc('Why `event.target.closest("li")` and not just `event.target`?', ['The click may have hit something inside the `li`', '`target` is always the list', '`closest` is shorter', 'Otherwise the click counts twice'], 0, 'For example a picture or a bold word.', does('<ul><li>a <b>b</b></li></ul><p></p>', 'document.querySelector("ul").addEventListener("click", (event) => {\n  document.querySelector("p").textContent = event.target.localName + event.target.closest("li").localName\n})', after([click('b')], text('p', 'bli')))),
    mc('A click lands on the list, but between its items. What is `event.target.closest("li")`?', ['`null`', 'The first item', 'The list', 'The next item'], 0, 'So ask with `if` before you use it.'),
    mc('What does `list.insertAdjacentHTML("beforeend", "<li>Egg</li>")` do?', ['It adds an item at the end of the list', 'It replaces the list', 'It adds a list after the list', 'It writes the text "<li>Egg</li>"'], 0, 'What is already there stays as it is.', does('<ul><li>a</li></ul>', 'document.querySelector("ul").insertAdjacentHTML("beforeend", "<li>Egg</li>")', count('li', 2))),
    mc('For which of these is one listener on the parent worth it?', ['A list that people add things to', 'A single button', 'The title of the page', 'Two buttons that never change'], 0, 'New elements work right away.'),
    mc('A button has `data-do="save"`. What is that good for?', ['One listener can read what to do', 'The button saves by itself', 'The button is styled', 'Visitors can read it'], 0, 'It is a note for your script.'),
    mc('Does `input` rise, so that one listener on the form hears all the fields?', ['Yes', 'No, only `click` does', 'Only for the first field', 'Only after `submit`'], 0, 'Almost all events do.', does('<form><input></form><p></p>', 'document.querySelector("form").addEventListener("input", () => {\n  document.querySelector("p").textContent = "heard"\n})', after([type('input', 'x')], text('p', 'heard')))),
    qShort('Which function goes up from `event.target` to the element you mean? Write only its name.', 'closest', 'If there is none, it gives `null`.'),
  ],
})
