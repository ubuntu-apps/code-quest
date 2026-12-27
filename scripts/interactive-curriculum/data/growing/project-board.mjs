// Lists side quest (medium): The task board. Three columns, cards that move, limits, colors, search.
import { after, click, clicks, count, exists, hidden, live, makeProject, mc, press, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const column = (id, title, cards = '') => `  <section class="column" id="${id}">\n    <h2>${title}</h2>\n    <div class="cards">${cards}</div>\n  </section>`
const card = (name) => `\n      <article class="card">\n        <p>${name}</p>\n        <button class="left">←</button>\n        <button class="right">→</button>\n      </article>`
const BOARD = `<div id="board">\n${column('todo', 'To do', `${card('Paint the door')}${card('Buy nails')}\n    `)}\n${column('doing', 'Doing')}\n${column('done', 'Done')}\n</div>`
const CSS = '#board {\n  display: flex;\n  gap: 8px;\n}\n\n.column {\n  flex: 1;\n  min-width: 0;\n  padding: 6px;\n  background-color: whitesmoke;\n}\n\nh2 {\n  margin: 0;\n  font-size: 16px;\n}\n\n.card {\n  margin-top: 6px;\n  padding: 4px;\n  background-color: lightyellow;\n}\n\n.card p {\n  margin: 0;\n}'
const FIND = find({ board: '#board' })
const MOVE = on('board', 'click', 'const card = event.target.closest(".card")\nconst column = event.target.closest(".column")\nif (event.target.matches(".right")) {\n  column.nextElementSibling?.querySelector(".cards").append(card)\n}\nif (event.target.matches(".left")) {\n  column.previousElementSibling?.querySelector(".cards").append(card)\n}', 'event')
const first = '#todo .card:nth-child(1)'

export default makeProject('medium', {
  id: 'proj_board',
  title: 'The task board',
  paragraphs: [
    'Teams all over the world plan their work with a board: each task is a card, and it wanders from left to right, from `To do` to `Done`. Build one:',
    '- cards that move one column to the left or to the right\n- new cards from a form\n- a number above each column\n- no more than two tasks at the same time in the middle\n- a search over the whole board',
    '**Where is it?** Nobody has to remember that. `card.closest(".column")` is always the column the card is in right now.',
    '**Two levels.** The cards aren\'t directly in the column, but in its `.cards`. So go to the next column first, and then look for `.cards` in it.',
  ],
  sandboxCode: live(BOARD, script(FIND, MOVE), CSS),
  sandboxSnippets: [
    snippet('Only to the right', live(BOARD, script(FIND, on('board', 'click', 'if (event.target.matches(".right")) {\n  const card = event.target.closest(".card")\n  document.querySelector("#doing .cards").append(card)\n}', 'event')), CSS)),
  ],
  challenges: [
    task('easy', 'Start with it', {
      prompt: 'A click on `→` moves the card into the next column. In the last one, nothing happens. Use one listener on `board`.',
      ...both(BOARD, `${FIND}\n`, script(FIND, on('board', 'click', 'if (event.target.matches(".right")) {\n  const card = event.target.closest(".card")\n  const next = card.closest(".column").nextElementSibling\n  next?.querySelector(".cards").append(card)\n}', 'event')), CSS),
      hint: 'From the card up to its column, over to the next one, and down to its `.cards`.',
      tests: [['In the middle', after([click(`${first} .right`)], text('#doing .card p', 'Paint the door'))], ['One is left', after([click(`${first} .right`)], count('#todo .card', 1))], ['Done', after([click(`${first} .right`), click('#doing .right')], count('#done .card', 1))], ['At the end, it stays', after([click(`${first} .right`), click('#doing .right'), click('#done .right')], count('#done .card', 1))]],
    }),
    task('medium', 'Back again', {
      prompt: 'Now `←` as well. In the first column, it does nothing.',
      ...both(BOARD, script(FIND, on('board', 'click', 'const card = event.target.closest(".card")\nconst column = event.target.closest(".column")\nif (event.target.matches(".right")) {\n  column.nextElementSibling?.querySelector(".cards").append(card)\n}', 'event')), script(FIND, MOVE), CSS),
      hint: 'The same with `previousElementSibling`.',
      tests: [['There and back', after([click(`${first} .right`), click('#doing .left')], count('#todo .card', 2))], ['In the first column, it stays', after([click(`${first} .left`)], count('#todo .card', 2))], ['The right one still works', after([click(`${first} .right`)], count('#doing .card', 1))]],
    }),
    task('medium', 'A new card', {
      prompt: 'The form puts a new card at the end of `To do`. It has to look like the others and work like them. Use the pattern.',
      ...both(`<form id="form">\n  <label for="task">Task</label>\n  <input id="task">\n  <button>Add</button>\n</form>\n${BOARD}\n<template id="pattern">${card('').replace('<p></p>', '<p></p>')}\n</template>`, script(FIND, MOVE) + '\n', script(FIND, MOVE, listen('#form', 'event.preventDefault()\nconst field = document.querySelector("#task")\nif (field.value.trim() === "") {\n  return\n}\nconst card = document.querySelector("#pattern").content.firstElementChild.cloneNode(true)\ncard.querySelector("p").textContent = field.value\ndocument.querySelector("#todo .cards").append(card)\nfield.value = ""', 'submit', 'event')), CSS),
      hint: '`document.querySelector("#pattern").content.firstElementChild.cloneNode(true)` is a new card.',
      tests: [['Three cards', after([type('#task', 'Sleep'), press('Enter')], count('#todo .card', 3))], ['With its text', after([type('#task', 'Sleep'), press('Enter')], text('#todo .card:nth-child(3) p', 'Sleep'))], ['It can move', after([type('#task', 'Sleep'), press('Enter'), click('#todo .card:nth-child(3) .right')], text('#doing .card p', 'Sleep'))], ['Not without a text', after([click('#form button')], count('#todo .card', 2))]],
    }),
    task('hard', 'Not too much at once', {
      prompt: 'Each title shows how many cards are in its column: `To do (2)`. And in the middle, there are never more than **two** cards: a third one isn\'t let in, and stays where it is. `#info` then says `Finish something first`. After a move that works, `#info` is empty.',
      ...both(`${BOARD.replace('Buy nails', 'Buy nails').replace(`${card('Buy nails')}`, `${card('Buy nails')}${card('Clean up')}`)}\n<p id="info"></p>`, script(FIND, MOVE), script(FIND, 'function update() {\n  for (const column of board.children) {\n    const title = column.querySelector("h2")\n    title.dataset.name ??= title.textContent\n    title.textContent = `${title.dataset.name} (${column.querySelectorAll(".card").length})`\n  }\n}', on('board', 'click', 'const card = event.target.closest(".card")\nif (!event.target.matches("button")) {\n  return\n}\nconst column = card.closest(".column")\nconst next = event.target.matches(".right") ? column.nextElementSibling : column.previousElementSibling\nif (!next) {\n  return\n}\nconst info = document.querySelector("#info")\nif (next.id === "doing" && next.querySelectorAll(".card").length >= 2) {\n  info.textContent = "Finish something first"\n  return\n}\ninfo.textContent = ""\nnext.querySelector(".cards").append(card)\nupdate()', 'event'), 'update()'), CSS),
      hint: 'Keep the name of each column as a note, so that you can write the title anew. Before you move a card, ask where it is going, and how many are there already.',
      tests: [['The titles', text('#todo h2', 'To do (3)')], ['After a move', after([click(`${first} .right`)], text('#doing h2', 'Doing (1)'))], ['Two are fine', after([click(`${first} .right`), click(`${first} .right`)], count('#doing .card', 2))], ['The third one stays', after(clicks(`${first} .right`, 3), count('#todo .card', 1))], ['The message', after(clicks(`${first} .right`, 3), text('#info', 'Finish something first'))], ['Then one is finished', after([...clicks(`${first} .right`, 3), click('#doing .right'), click(`${first} .right`)], count('#doing .card', 2))]],
    }),
    task('hard', 'Where is it?', {
      prompt: 'The search field shows only the cards that have the typed letters in them, in all the columns. A column in which no card can be seen has the class `empty`, also at the start.',
      ...both(`<label for="search">Search</label>\n<input id="search">\n${BOARD}`, script(find({ board: '#board', search: '#search' }), MOVE) + '\n', script(find({ board: '#board', search: '#search' }), 'function filter() {\n  const wanted = search.value.trim().toLowerCase()\n  for (const card of board.querySelectorAll(".card")) {\n    card.hidden = !card.querySelector("p").textContent.toLowerCase().includes(wanted)\n  }\n  for (const column of board.children) {\n    column.classList.toggle("empty", !column.querySelector(".card:not([hidden])"))\n  }\n}', MOVE.replace(/\n}\)$/, '\n  filter()\n})'), 'search.addEventListener("input", filter)\nfilter()'), `${CSS}\n\n.empty {\n  opacity: 0.4;\n}`),
      hint: 'One function `filter()`: first all the cards, then all the columns. It has to run after a move, too.',
      tests: [['Only the nails', after([type('#search', 'NAIL')], count('.card:not([hidden])', 1))], ['Two columns are empty at the start', count('.empty', 2)], ['Nothing found', after([type('#search', 'xyz')], count('.empty', 3))], ['After a move', after([click(`${first} .right`)], count('#doing.empty', 0))], ['Everything again', after([type('#search', 'xyz'), type('#search', '')], count('.card[hidden]', 0))]],
    }),
    task('expert', 'With the keyboard', {
      prompt: 'The cards have no buttons any more, but `tabindex="0"`: they can get the focus themselves. The keys work on the card that has the focus:\n\n- the left and right arrows move it to the next column\n- the up and down arrows move it within its column\n- `Delete` removes it\n- after each move, the card still has the focus',
      ...both(BOARD.replaceAll('<article class="card">', '<article class="card" tabindex="0">').replace(/\n\s*<button[^\n]*/g, ''), `${FIND}\n`, script(FIND, on('board', 'keydown', 'const card = event.target.closest(".card")\nif (!card) {\n  return\n}\nconst column = card.closest(".column")\nconst moves = {\n  ArrowRight: () => column.nextElementSibling?.querySelector(".cards").append(card),\n  ArrowLeft: () => column.previousElementSibling?.querySelector(".cards").append(card),\n  ArrowUp: () => card.previousElementSibling?.before(card),\n  ArrowDown: () => card.nextElementSibling?.after(card),\n  Delete: () => card.remove(),\n}\nif (moves[event.key]) {\n  event.preventDefault()\n  moves[event.key]()\n  card.focus()\n}', 'event')), CSS),
      hint: '`event.target` is the card with the focus. An object with a function for each key is easier to read than five `if`s. At the end, `card.focus()`.',
      tests: [['To the right', after([click(first), press('ArrowRight')], text('#doing .card p', 'Paint the door'))], ['It still has the focus', after([click(first), press('ArrowRight')], exists('#doing .card[data-cq-focus]'))], ['Two times', after([click(first), press('ArrowRight'), press('ArrowRight')], count('#done .card', 1))], ['Down', after([click(first), press('ArrowDown')], text('#todo .card:nth-child(2) p', 'Paint the door'))], ['Up', after([click('#todo .card:nth-child(2)'), press('ArrowUp')], text('#todo .card:nth-child(1) p', 'Buy nails'))], ['Deleted', after([click(first), press('Delete')], count('.card', 1))]],
    }),
  ],
  questions: [
    mc('How does the script know in which column a card is?', ['It asks with `card.closest(".column")`', 'It remembers it in a variable', 'The card has a number', 'It counts the clicks'], 0, 'The page itself always knows.'),
    mc('What does `column.nextElementSibling?.querySelector(".cards")` give in the last column?', ['`undefined`', 'The first column', 'The cards of the last column', 'An error'], 0, 'There is no next one, so `?.` stops there. And `?.append` isn\'t called either.', does('<b>x</b>', 'document.querySelector("b").textContent = String(document.querySelector("b").nextElementSibling?.nextElementSibling)'.replace('nextElementSibling?.nextElementSibling', 'previousElementSibling?.localName'), text('b', 'undefined'))),
    mc('A card is appended to another column. What happens in the old one?', ['It is gone there', 'A copy stays', 'An empty space stays', 'The column is deleted'], 0, 'It can only be in one place.'),
    mc('What does `tabindex="0"` do for a card?', ['It can get the focus', 'It is the first card', 'It is hidden', 'It can\'t be clicked'], 0, 'Then the Tab key goes there, and keys work on it.'),
    mc('Why is there a limit in the middle column?', ['A team finishes more if it does fewer things at once', 'The page can\'t show more', 'Lists can only have two items', 'It is faster to count'], 0, 'That\'s an idea from the car industry in Japan.'),
    qShort('Which property is the column to the right of `column`? Write only its name.', 'nextElementSibling', 'In the last column, it is `null`.'),
  ],
})
