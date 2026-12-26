// Lists side quest (easy): The shopping list. Add, tick, delete, count, clear what is in the basket.
import { after, click, clicks, count, exists, hidden, live, makeProject, mc, press, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const PAGE = '<form id="form">\n  <label for="thing">What do we need?</label>\n  <input id="thing">\n  <button>Add</button>\n</form>\n<ul id="list"></ul>'
const PARTS = find({ thing: '#thing', list: '#list' })
const ADD = listen('#form', 'event.preventDefault()\nconst name = thing.value.trim()\nif (name === "") {\n  return\n}\nconst item = document.createElement("li")\nitem.textContent = name\nlist.append(item)\nthing.value = ""\nthing.focus()', 'submit', 'event')
const TICK = on('list', 'click', 'const item = event.target.closest("li")\nif (item) {\n  item.classList.toggle("done")\n}', 'event')
const CSS = '.done {\n  text-decoration: line-through;\n  color: gray;\n}'
const add = (...names) => names.flatMap((name) => [type('#thing', name), press('Enter')])

export default makeProject('easy', {
  id: 'proj_shopping',
  title: 'The shopping list',
  paragraphs: [
    'The shopping list is the "Hello World" of lists that grow. Build one that you would really like to use:',
    '- type something, press Enter, and it is on the list\n- a click crosses it out, when it is in the basket\n- it always says how much is still missing\n- one button clears away what is done',
    '**One thing at a time.** Each challenge adds one part, and the rest is already there.',
    '**Two listeners** are enough for everything in the list: one for the form, and one for the clicks in the list.',
  ],
  sandboxCode: live(PAGE, script(PARTS, ADD, TICK), CSS),
  sandboxSnippets: [
    snippet('Only adding', live(PAGE, script(PARTS, ADD))),
  ],
  challenges: [
    task('easy', 'On the list', {
      prompt: 'Sending the form puts a new `li` with the text at the end of the list. After that, the field is empty. An empty field adds nothing.',
      ...both(PAGE, script(PARTS, listen('#form', 'event.preventDefault()\n', 'submit', 'event')), script(PARTS, ADD)),
      hint: 'Make it, fill it, put it in. Before that, leave with `return` if there is nothing.',
      tests: [['Milk', after(add('Milk'), text('#list li', 'Milk'))], ['Bread is below', after(add('Milk', 'Bread'), text('#list li:nth-child(2)', 'Bread'))], ['The field is empty', after(add('Milk'), exists('#thing[value=""]'))], ['Nothing', after(add('  '), count('#list li', 0))]],
    }),
    task('easy', 'In the basket', {
      prompt: 'A click on an item crosses it out: it gets the class `done`. The next click takes it back. It has to work for items that come later.',
      ...both(PAGE, script(PARTS, ADD) + '\n', script(PARTS, ADD, TICK), CSS),
      hint: 'One listener on `list`, and `event.target.closest("li")`.',
      tests: [['Crossed out', after([...add('Milk', 'Bread'), click('#list li:nth-child(2)')], exists('#list li.done:nth-child(2)'))], ['Only this one', after([...add('Milk', 'Bread'), click('#list li:nth-child(2)')], count('.done', 1))], ['And back', after([...add('Milk'), ...clicks('#list li', 2)], count('.done', 0))]],
    }),
    task('medium', 'How much is missing?', {
      prompt: '`#info` always says how many things are **not** crossed out: `2 to go`. If nothing is missing, it says `Done!`, also when the list is empty, right at the start.',
      ...both(`${PAGE}\n<p id="info"></p>`, script(PARTS, ADD, TICK), script(PARTS, 'function update() {\n  const missing = list.querySelectorAll("li:not(.done)").length\n  document.querySelector("#info").textContent = missing === 0 ? "Done!" : `${missing} to go`\n}', ADD.replace('thing.focus()', 'thing.focus()\n  update()'), TICK.replace('toggle("done")', 'toggle("done")\n    update()'), 'update()'), CSS),
      hint: 'Count `li:not(.done)`. Call `update()` after adding, after a click, and once at the start.',
      tests: [['At the start', text('#info', 'Done!')], ['Two', after(add('Milk', 'Bread'), text('#info', '2 to go'))], ['One', after([...add('Milk', 'Bread'), click('#list li')], text('#info', '1 to go'))], ['Everything', after([...add('Milk'), click('#list li')], text('#info', 'Done!'))]],
    }),
    task('medium', 'Clear away', {
      prompt: '`#clean` removes everything that is crossed out. The button can only be seen if there is something to clear away.',
      ...both(`${PAGE}\n<button id="clean" hidden>Clear away</button>`, script(`${PARTS}\nconst clean = document.querySelector("#clean")`, ADD, TICK), script(`${PARTS}\nconst clean = document.querySelector("#clean")`, ADD, TICK.replace('toggle("done")', 'toggle("done")\n    clean.hidden = !list.querySelector(".done")'), on('clean', 'click', 'for (const item of list.querySelectorAll(".done")) {\n  item.remove()\n}\nclean.hidden = true')), CSS),
      hint: '`clean.hidden = !list.querySelector(".done")`: hidden if there is none.',
      tests: [['Hidden at first', hidden('#clean')], ['Then it is there', after([...add('Milk'), click('#list li')], shown('#clean'))], ['Hidden again if taken back', after([...add('Milk'), ...clicks('#list li', 2)], hidden('#clean'))], ['Cleared', after([...add('Milk', 'Bread'), click('#list li'), click('#clean')], text('#list li', 'Bread'))], ['Nothing left to clear', after([...add('Milk', 'Bread'), click('#list li'), click('#clean')], hidden('#clean'))]],
    }),
    task('hard', 'Again this week', {
      prompt: 'Some things are needed every week. A click on a button in `#often` puts its text on the list, unless it is there already. If it is there but crossed out, it is no longer crossed out.',
      ...both(`${PAGE}\n<div id="often">\n  <button>Milk</button>\n  <button>Eggs</button>\n</div>`, script(PARTS, ADD, TICK) + '\n', script(PARTS, ADD, TICK, listen('#often', 'if (!event.target.matches("button")) {\n  return\n}\nconst name = event.target.textContent\nconst twin = [...list.children].find((item) => item.textContent === name)\nif (twin) {\n  twin.classList.remove("done")\n  return\n}\nconst item = document.createElement("li")\nitem.textContent = name\nlist.append(item)', 'click', 'event')), CSS),
      hint: 'First look for a twin with `find`. If there is one, `classList.remove("done")` is enough.',
      tests: [['Eggs', after([click('#often button:nth-child(2)')], text('#list li', 'Eggs'))], ['Not twice', after(clicks('#often button:nth-child(1)', 2), count('#list li', 1))], ['Needed again', after([click('#often button:nth-child(1)'), click('#list li'), click('#often button:nth-child(1)')], count('.done', 0))], ['A twin that was typed', after([...add('Milk'), click('#often button:nth-child(1)')], count('#list li', 1))]],
    }),
    task('expert', 'The whole list', {
      prompt: 'Now without any help. Each item has a text in a `span`, and two buttons: `.more` and `.away`. Behind the text, a `b` shows how many are needed.\n\n- a new thing starts with 1\n- a thing that is there already is counted one up instead\n- `.more` counts one up\n- `.away` counts one down, and at 0 the item is gone\n- the list is always sorted from A to Z',
      ...both(PAGE, `${PARTS}\n`, script(PARTS, 'function change(item, by) {\n  const many = item.querySelector("b")\n  many.textContent = Number(many.textContent) + by\n  if (many.textContent === "0") {\n    item.remove()\n  }\n}', 'function make(name) {\n  const item = document.createElement("li")\n  item.innerHTML = \'<span></span> <b>1</b> <button class="more">+</button> <button class="away">−</button>\'\n  item.querySelector("span").textContent = name\n  return item\n}', 'const nameOf = (item) => item.querySelector("span").textContent', listen('#form', 'event.preventDefault()\nconst name = thing.value.trim()\nthing.value = ""\nif (name === "") {\n  return\n}\nconst items = [...list.children]\nconst twin = items.find((item) => nameOf(item) === name)\nif (twin) {\n  change(twin, 1)\n  return\n}\nitems.push(make(name))\nitems.sort((a, b) => nameOf(a).localeCompare(nameOf(b)))\nlist.append(...items)', 'submit', 'event'), on('list', 'click', 'const item = event.target.closest("li")\nif (event.target.matches(".more")) {\n  change(item, 1)\n} else if (event.target.matches(".away")) {\n  change(item, -1)\n}', 'event'))),
      hint: 'Three small functions help: `make(name)` builds an item, `change(item, by)` changes its number, and `nameOf(item)` reads its name.',
      tests: [['A new thing', after(add('Milk'), text('#list li span', 'Milk'))], ['It starts with 1', after(add('Milk'), text('#list li b', '1'))], ['Twice', after(add('Milk', 'Milk'), text('#list li b', '2'))], ['Sorted', after(add('Milk', 'Bread', 'Eggs'), text('#list li:nth-child(2) span', 'Eggs'))], ['One more', after([...add('Milk'), click('.more')], text('#list li b', '2'))], ['One less', after([...add('Milk', 'Milk'), click('.away')], text('#list li b', '1'))], ['Gone', after([...add('Milk'), click('.away')], count('#list li', 0))]],
    }),
  ],
  questions: [
    mc('Why is the listener for the clicks on the list, and not on each item?', ['New items work right away', 'Items can\'t have listeners', 'Then it runs twice', 'The list is larger'], 0, 'The click rises up to it.'),
    mc('What does `li:not(.done)` find?', ['The items that aren\'t crossed out', 'The items that are crossed out', 'Everything but items', 'The last item'], 0, '`:not(…)` turns a selector around.', does('<ul><li class="done">a</li><li>b</li></ul><p></p>', 'document.querySelector("p").textContent = document.querySelector("li:not(.done)").textContent', text('p', 'b'))),
    mc('Why does the field get the focus after adding?', ['The next thing can be typed right away', 'So that it is empty', 'Otherwise nothing is added', 'It looks better'], 0, 'Nobody has to click into it again.'),
    mc('Where does the text of a new item come from, so that it is safe?', ['From `textContent`', 'From `innerHTML`', 'From `className`', 'From `document.write`'], 0, 'Even if somebody types HTML, it stays text.'),
    mc('What is the best moment to call `update()`?', ['After each change to the list', 'Once an hour', 'Before each change', 'Only when the page opens'], 0, 'And once at the start, so that it is right from the beginning.'),
    qShort('Which event comes when somebody presses Enter in a form? Write only its name.', 'submit', 'And don\'t forget `event.preventDefault()`.'),
  ],
})
