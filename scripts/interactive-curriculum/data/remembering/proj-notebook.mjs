// Remembering things, easy side quest: The notebook. Several notes, one open, saving while typing, titles, pinning, deleting.
import { after, attribute, click, clicks, code, codeHas, count, exists, hidden, live, makeProject, mc, MDN, qShort, reload, saved, shown, snippet, store, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const ONE = '<textarea id="note" rows="5" aria-label="Note"></textarea>\n<p id="info"></p>'
const PAGE = '<button id="new">New note</button>\n<nav id="menu"></nav>\n<textarea id="note" rows="6" aria-label="Note"></textarea>'
const TITLE = 'function titleOf(note) {\n  return note.words.trim().split("\\n")[0].slice(0, 20) || "New note"\n}'
const STATE = 'const field = document.querySelector("#note")\nlet state = JSON.parse(localStorage.getItem("notebook")) ?? { open: 1, notes: [{ id: 1, words: "" }] }'
const CHANGE = 'function change(part) {\n  state = { ...state, ...part }\n  localStorage.setItem("notebook", JSON.stringify(state))\n  draw()\n}'
const DRAW = 'function draw() {\n  document.querySelector("#menu").replaceChildren(...state.notes.map((note) => {\n    const button = document.createElement("button")\n    button.textContent = titleOf(note)\n    button.classList.toggle("open", note.id === state.open)\n    button.addEventListener("click", () => show(note.id))\n    return button\n  }))\n}'
const SHOW = 'function show(id) {\n  change({ open: id })\n  field.value = state.notes.find((note) => note.id === id).words\n}'
const HEAR = on('field', 'input', 'change({\n  notes: state.notes.map((note) => (note.id === state.open ? { ...note, words: field.value } : note)),\n})')
const NEW = listen('#new', 'const id = Math.max(0, ...state.notes.map((note) => note.id)) + 1\nchange({ notes: [...state.notes, { id, words: "" }] })\nshow(id)')
const CSS = '.open {\n  background-color: gold;\n}'

export default makeProject('easy', {
  id: 'proj_notebook',
  title: 'The notebook',
  paragraphs: [
    'A notebook with as many pages as you like. It saves by itself, there is no "Save" button at all, and when you come back tomorrow, the same note is open.',
    'The state has two parts: the `notes`, and the `id` of the one that is `open`.',
    '**The title isn\'t stored.** It is the first line of the note, and is worked out when it is drawn:',
    code(...TITLE.split('\n')),
    '**The field is never drawn anew.** While somebody is typing, only the menu changes. The text in the field changes only when another note is opened.',
  ],
  sandboxCode: live(PAGE, script(STATE, TITLE, CHANGE, DRAW, SHOW, HEAR, NEW, 'show(state.open)'), CSS),
  sandboxSnippets: [
    snippet('The first line', live('<p>Look at the console.</p>', 'const words = "Shopping\\nMilk\\nBread"\nconsole.log(words.split("\\n")[0])\nconsole.log(words.split("\\n").length, "lines")\nconsole.log("".split("\\n")[0] || "New note")')),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/textarea', 'MDN: textarea'),
  challenges: [
    task('easy', 'One note', {
      prompt: 'Begin with one single note: the text in `#note` is saved under `note` at each `input`, and is there again after loading. `#info` says how many letters it has: `5 letters`, also right after loading.',
      ...both(ONE, 'const field = document.querySelector("#note")\n', script('const field = document.querySelector("#note")\nfield.value = localStorage.getItem("note") ?? ""', 'function draw() {\n  document.querySelector("#info").textContent = `${field.value.length} letters`\n}', on('field', 'input', 'localStorage.setItem("note", field.value)\ndraw()'), 'draw()')),
      hint: 'Load, listen, save. And a `draw()` for the number.',
      tests: [['Empty', text('#info', '0 letters')], ['Counted', after([type('#note', 'Hello')], text('#info', '5 letters'))], ['Still there', after([type('#note', 'Hello'), reload()], text('#note', 'Hello'))], ['With the number', after([type('#note', 'Hello'), reload()], text('#info', '5 letters'))]],
    }),
    task('easy', 'Its title', {
      prompt: 'Write `titleOf(note)`: the first line of `note.words`, at most 20 letters, without spaces at the ends. If there is nothing, it is `New note`.',
      ...both('<ul id="list"></ul>', script('const notes = [\n  { words: "Shopping\\nMilk\\nBread" },\n  { words: "" },\n  { words: "  A very long story about a cat\\nOnce" },\n]', 'function titleOf(note) {\n  return note.words\n}', 'for (const note of notes) {\n  const item = document.createElement("li")\n  item.textContent = titleOf(note)\n  document.querySelector("#list").append(item)\n}'), script('const notes = [\n  { words: "Shopping\\nMilk\\nBread" },\n  { words: "" },\n  { words: "  A very long story about a cat\\nOnce" },\n]', TITLE, 'for (const note of notes) {\n  const item = document.createElement("li")\n  item.textContent = titleOf(note)\n  document.querySelector("#list").append(item)\n}')),
      hint: '`note.words.trim().split("\\n")[0].slice(0, 20) || "New note"`',
      tests: [['The first line', text('li:nth-child(1)', 'Shopping')], ['Nothing in it', text('li:nth-child(2)', 'New note')], ['Not too long', text('li:nth-child(3)', 'A very long story ab')]],
    }),
    task('medium', 'Several notes', {
      prompt: 'The menu and the state are ready. Write `show(id)`: this note becomes `open`, and its words are in the field. And when somebody types, the words of the open note change. Use `change` for both.',
      ...both(PAGE.replace('<button id="new">New note</button>\n', ''), script(STATE.replace('notes: [{ id: 1, words: "" }]', 'notes: [{ id: 1, words: "Milk" }, { id: 2, words: "Bread" }]'), TITLE, CHANGE, DRAW, 'function show(id) {\n  \n}', 'show(state.open)\ndraw()'), script(STATE.replace('notes: [{ id: 1, words: "" }]', 'notes: [{ id: 1, words: "Milk" }, { id: 2, words: "Bread" }]'), TITLE, CHANGE, DRAW, SHOW, HEAR, 'show(state.open)'), CSS),
      hint: 'For typing: `state.notes.map((note) => (note.id === state.open ? { ...note, words: field.value } : note))`.',
      tests: [['The first one', text('#note', 'Milk')], ['The second one', after([click('#menu button:nth-child(2)')], text('#note', 'Bread'))], ['It is marked', after([click('#menu button:nth-child(2)')], text('#menu .open', 'Bread'))], ['Typed', after([type('#note', 'Tea')], text('#menu button:nth-child(1)', 'Tea'))], ['Only this one', after([click('#menu button:nth-child(2)'), type('#note', 'Tea')], text('#menu button:nth-child(1)', 'Milk'))], ['There and back', after([type('#note', 'Tea'), click('#menu button:nth-child(2)'), click('#menu button:nth-child(1)')], text('#note', 'Tea'))], ['After loading', after([click('#menu button:nth-child(2)'), type('#note', 'Tea'), reload()], text('#note', 'Tea'))]],
    }),
    task('medium', 'A new page', {
      prompt: '`#new` adds an empty note with a new `id`, and opens it. The focus is in the field then, so that people can write at once.',
      ...both(PAGE, script(STATE, TITLE, CHANGE, DRAW, SHOW, HEAR, 'show(state.open)'), script(STATE, TITLE, CHANGE, DRAW, SHOW, HEAR, NEW.replace('show(id)\n', 'show(id)\n  field.focus()\n'), 'show(state.open)'), CSS),
      hint: 'The new `id`: one more than the largest. Then `show(id)`, and `field.focus()`.',
      tests: [['One more', after([click('#new')], count('#menu button', 2))], ['It is open', after([type('#note', 'Milk'), click('#new')], text('#note', ''))], ['The old one stays', after([type('#note', 'Milk'), click('#new'), type('#note', 'Bread'), click('#menu button:nth-child(1)')], text('#note', 'Milk'))], ['Ready to write', after([click('#new')], exists('#note[data-cq-focus]'))], ['Saved', after([type('#note', 'Milk'), click('#new'), type('#note', 'Bread'), reload()], text('#menu button:nth-child(2)', 'Bread'))]],
    }),
    task('hard', 'Tear it out', {
      prompt: '`#away` deletes the open note. Then the one before it is open, or the first one. But there is always at least one: if the last one is deleted, there is an empty new one.',
      ...both(`${PAGE}\n<button id="away">Delete this note</button>`, script(STATE, TITLE, CHANGE, DRAW, SHOW, HEAR, NEW, 'show(state.open)'), script(STATE, TITLE, CHANGE, DRAW, SHOW, HEAR, NEW, listen('#away', 'const at = state.notes.findIndex((note) => note.id === state.open)\nlet notes = state.notes.filter((note) => note.id !== state.open)\nif (notes.length === 0) {\n  notes = [{ id: 1, words: "" }]\n}\nchange({ notes })\nshow(notes[Math.max(0, at - 1)].id)'), 'show(state.open)'), CSS),
      hint: 'Remember with `findIndex` where it was, before you delete it. Then `show(notes[Math.max(0, at - 1)].id)`.',
      tests: [['The one before', after([type('#note', 'Milk'), click('#new'), type('#note', 'Bread'), click('#away')], text('#note', 'Milk'))], ['One is left', after([type('#note', 'Milk'), click('#new'), click('#away')], count('#menu button', 1))], ['The first one deleted', after([type('#note', 'Milk'), click('#new'), type('#note', 'Bread'), click('#menu button:nth-child(1)'), click('#away')], text('#note', 'Bread'))], ['Never empty', after([type('#note', 'Milk'), click('#away')], text('#menu button', 'New note'))], ['And the field', after([type('#note', 'Milk'), click('#away')], text('#note', ''))], ['It stays away', after([type('#note', 'Milk'), click('#new'), click('#away'), reload()], count('#menu button', 1))]],
    }),
    task('expert', 'The whole notebook', {
      prompt: 'Write the whole page: a button `#new`, a `#search`, a list `#menu` with one button for each note, a `textarea` `#note`, a button `#pin` and a button `#away`.\n\n- everything is saved under `notebook` in one object, also which note is open; at first, there is one empty note\n- the title is the first line, or `New note`\n- `#pin` pins the open note, or takes the pin away: pinned ones come first, and have the class `pinned`\n- `#search` only shows buttons for notes that contain the words **anywhere**; what is searched for isn\'t saved\n- `#away` deletes the open note, but one is always left\n- broken data does no harm',
      hint: 'Sort only for the menu: `notes.toSorted((a, b) => b.pinned - a.pinned)`. The search is a variable of its own, outside of `state`.',
      solution: live('<button id="new">New note</button>\n<label>Search <input id="search"></label>\n<nav id="menu"></nav>\n<textarea id="note" rows="6" aria-label="Note"></textarea>\n<button id="pin">Pin</button>\n<button id="away">Delete</button>', script('const field = document.querySelector("#note")\nconst search = document.querySelector("#search")\nconst empty = (id) => ({ id, words: "", pinned: false })', 'function load() {\n  try {\n    const found = JSON.parse(localStorage.getItem("notebook"))\n    if (found?.notes.some((note) => note.id === found.open)) {\n      return found\n    }\n  } catch {\n    // Then we start with an empty one.\n  }\n  return { open: 1, notes: [empty(1)] }\n}', 'let state = load()', TITLE, 'function change(part) {\n  state = { ...state, ...part }\n  localStorage.setItem("notebook", JSON.stringify(state))\n  draw()\n}', 'function changeNote(part) {\n  change({ notes: state.notes.map((note) => (note.id === state.open ? { ...note, ...part } : note)) })\n}', 'const openNote = () => state.notes.find((note) => note.id === state.open)', 'function draw() {\n  const found = state.notes\n    .filter((note) => note.words.toLowerCase().includes(search.value.toLowerCase()))\n    .toSorted((a, b) => b.pinned - a.pinned)\n  document.querySelector("#menu").replaceChildren(...found.map((note) => {\n    const button = document.createElement("button")\n    button.textContent = titleOf(note)\n    button.classList.toggle("open", note.id === state.open)\n    button.classList.toggle("pinned", note.pinned)\n    button.addEventListener("click", () => show(note.id))\n    return button\n  }))\n  document.querySelector("#pin").textContent = openNote().pinned ? "Take the pin away" : "Pin"\n}', 'function show(id) {\n  change({ open: id })\n  field.value = openNote().words\n}', on('field', 'input', 'changeNote({ words: field.value })'), listen('#pin', 'changeNote({ pinned: !openNote().pinned })'), 'search.addEventListener("input", draw)', listen('#new', 'const id = Math.max(...state.notes.map((note) => note.id)) + 1\nchange({ notes: [...state.notes, empty(id)], open: id })\nshow(id)'), listen('#away', 'const left = state.notes.filter((note) => note.id !== state.open)\nconst notes = left.length > 0 ? left : [empty(1)]\nchange({ notes, open: notes[0].id })\nshow(notes[0].id)'), 'show(state.open)'), `${CSS}\n\n.pinned {\n  font-weight: bold;\n}`),
      tests: [['One empty note', text('#menu button', 'New note')], ['Two notes', after([type('#note', 'Milk\nand eggs'), click('#new'), type('#note', 'Bread')], count('#menu button', 2))], ['The title', after([type('#note', 'Milk\nand eggs')], text('#menu button', 'Milk'))], ['After loading', after([type('#note', 'Milk'), click('#new'), type('#note', 'Bread'), reload()], text('#note', 'Bread'))], ['Pinned first', after([type('#note', 'Milk'), click('#new'), type('#note', 'Bread'), click('#pin')], text('#menu button:nth-child(1).pinned', 'Bread'))], ['Not any more', after([type('#note', 'Milk'), click('#new'), type('#note', 'Bread'), ...clicks('#pin', 2)], text('#menu button:nth-child(1)', 'Milk'))], ['Found anywhere', after([type('#note', 'Milk\nand eggs'), click('#new'), type('#note', 'Bread'), type('#search', 'EGGS')], text('#menu button:only-child', 'Milk'))], ['Deleted', after([type('#note', 'Milk'), click('#new'), type('#note', 'Bread'), click('#away')], text('#menu button:only-child', 'Milk'))], ['One is always left', after([type('#note', 'Milk'), click('#away')], text('#menu button:only-child', 'New note'))], ['Broken data', after([store('notebook', '{oh'), reload()], count('#menu button', 1))]],
    }),
  ],
  questions: [
    mc('Why isn\'t the title stored?', ['It can be worked out from the first line', 'Titles are secret', 'It would be too long', 'The browser does it'], 0, 'Otherwise it could be forgotten when the text changes.'),
    mc('What does `"a\\nb".split("\\n")[0]` give?', ['`a`', '`b`', '`a\\nb`', '`2`'], 0, '`\\n` is the sign for a new line.', gives('"a\\nb".split("\\n")[0]', 'a')),
    mc('Why isn\'t the field drawn anew while somebody is typing?', ['The cursor would be lost', 'It would be empty', 'It isn\'t allowed', 'Then nothing would be saved'], 0, 'Only the menu changes.'),
    mc('What does `"" || "New note"` give?', ['`New note`', 'An empty text', '`true`', '`null`'], 0, 'An empty text counts as "no".', gives('"" || "New note"', 'New note')),
    mc('The note with the `id` 2 is deleted, and 1 and 3 are left. Which `id` does the next new one get?', ['4', '2', '3', '1'], 0, 'One more than the largest.', gives('Math.max(0, ...[1, 3]) + 1', '4')),
    qShort('What do you save, so that the same note is open tomorrow: the place in the list, or the `id`?', ['id', 'the id'], 'The place changes when something is deleted or sorted.'),
  ],
})
