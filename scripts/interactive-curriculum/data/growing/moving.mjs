// Lists that grow: Move it. An element is only in one place; up and down, between two lists, to the front.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const SIDES = '<h2>Left</h2>\n<ul id="left">\n  <li>Cat</li>\n  <li>Dog</li>\n</ul>\n<h2>Right</h2>\n<ul id="right">\n  <li>Fish</li>\n</ul>'
const song = (name) => `  <li>${name} <button class="up">↑</button> <button class="down">↓</button></li>`
const SONGS = `<ol id="songs">\n${['Rain', 'Sun', 'Moon'].map(song).join('\n')}\n</ol>`
const UP = 'if (event.target.matches(".up")) {\n  item.previousElementSibling?.before(item)\n}'
const DOWN = 'if (event.target.matches(".down")) {\n  item.nextElementSibling?.after(item)\n}'
const MOVE = on('songs', 'click', `const item = event.target.closest("li")\n${UP}\n${DOWN}`, 'event')

export default makeTopic({
  id: 'moving',
  title: 'Move it',
  paragraphs: [
    'What happens if you put an element somewhere that is already on the page? It isn\'t copied. It **moves**. An element can only be in one place:',
    code('right.append(cat)   // the cat is now on the right, and no longer on the left'),
    'So you never have to delete it first. `append`, `prepend`, `before` and `after` all do that.',
    '**One up.** The item goes before the one above it. `previousElementSibling` is that one, and for the first item it is `null`. The question mark in `?.` then simply does nothing:',
    code(...MOVE.split('\n')),
    '**Everything comes along.** The text, the classes, what was typed into a field, and also the listeners.',
    '**To the end.** `list.append(list.firstElementChild)` puts the first one at the end, like in a card game.',
    '**The focus gets lost.** While it moves, the element is gone for a moment. If a button in it had the focus, give it back with `button.focus()`. Somebody who uses the keyboard will thank you.',
  ],
  sandboxCode: live(SONGS, script(find({ songs: '#songs' }), MOVE)),
  sandboxSnippets: [
    snippet('From side to side', live(SIDES, each('li', 'item', 'const other = item.closest("#left") ? "#right" : "#left"\ndocument.querySelector(other).append(item)'))),
    snippet('Like cards', live('<ul id="cards">\n  <li>Ace</li>\n  <li>King</li>\n  <li>Queen</li>\n</ul>\n<button id="next">Next</button>', listen('#next', 'const cards = document.querySelector("#cards")\ncards.append(cards.firstElementChild)'))),
  ],
  readMore: MDN('Web/API/Element/append', 'MDN: append'),
  challenges: [
    task('easy', 'To the right', {
      prompt: 'A click on `#go` moves the first item of `#left` to the end of `#right`.',
      ...both(`${SIDES}\n<button id="go">Go</button>`, '', listen('#go', 'document.querySelector("#right").append(document.querySelector("#left li"))')),
      hint: 'Append it to the right list. You don\'t have to take it away on the left.',
      tests: [['The cat is on the right', after([click('#go')], text('#right li:nth-child(2)', 'Cat'))], ['It is gone on the left', after([click('#go')], count('#left li', 1))], ['Three in all', after([click('#go')], count('li', 3))]],
    }),
    task('easy', 'The next card', {
      prompt: 'Each click on `#next` puts the first card at the end of the list.',
      ...both('<ul id="cards">\n  <li>Ace</li>\n  <li>King</li>\n  <li>Queen</li>\n</ul>\n<button id="next">Next</button>', `${find({ cards: '#cards' })}\n`, script(find({ cards: '#cards' }), listen('#next', 'cards.append(cards.firstElementChild)'))),
      hint: '`cards.firstElementChild` is the first one.',
      tests: [['The king is first', after([click('#next')], text('#cards li:first-child', 'King'))], ['The ace is last', after([click('#next')], text('#cards li:last-child', 'Ace'))], ['Three times is once around', after(clicks('#next', 3), text('#cards li:first-child', 'Ace'))]],
    }),
    task('easy', 'To the top', {
      prompt: 'A click on an item puts it at the top of the list.',
      ...both('<ul id="list">\n  <li>Rain</li>\n  <li>Sun</li>\n  <li>Moon</li>\n</ul>', '', each('#list li', 'item', 'document.querySelector("#list").prepend(item)')),
      hint: '`prepend` moves it to the start.',
      tests: [['The moon', after([click('li:nth-child(3)')], text('li:first-child', 'Moon'))], ['The others keep their order', after([click('li:nth-child(3)')], text('li:nth-child(2)', 'Rain'))], ['Still three', after([click('li:nth-child(3)'), click('li:nth-child(2)')], count('li', 3))]],
    }),
    task('medium', 'One up', {
      prompt: 'The arrow `↑` moves its song one place up. At the top, it does nothing.',
      ...both(SONGS, script(find({ songs: '#songs' }), on('songs', 'click', 'const item = event.target.closest("li")\n', 'event')), script(find({ songs: '#songs' }), on('songs', 'click', `const item = event.target.closest("li")\n${UP}`, 'event'))),
      hint: '`item.previousElementSibling?.before(item)`, if the target is an `.up`.',
      tests: [['The moon goes up', after([click('li:nth-child(3) .up')], text('li:nth-child(2)', 'Moon ↑ ↓'))], ['The sun goes down', after([click('li:nth-child(3) .up')], text('li:nth-child(3)', 'Sun ↑ ↓'))], ['At the top, nothing happens', after([click('li:nth-child(1) .up')], text('li:nth-child(1)', 'Rain ↑ ↓'))]],
    }),
    task('medium', 'Up and down', {
      prompt: 'Now both arrows. At the end, `↓` does nothing.',
      ...both(SONGS, script(find({ songs: '#songs' }), on('songs', 'click', `const item = event.target.closest("li")\n${UP}`, 'event')), script(find({ songs: '#songs' }), MOVE)),
      hint: 'The same with `nextElementSibling` and `after`.',
      tests: [['The rain goes down', after([click('li:nth-child(1) .down')], text('li:nth-child(2)', 'Rain ↑ ↓'))], ['At the end, nothing happens', after([click('li:nth-child(3) .down')], text('li:nth-child(3)', 'Moon ↑ ↓'))], ['Down and up again', after([click('li:nth-child(1) .down'), click('li:nth-child(2) .up')], text('li:nth-child(1)', 'Rain ↑ ↓'))]],
    }),
    task('medium', 'From side to side', {
      prompt: 'A click on an animal moves it to the other side, and the next click back. A listener for each `li` is enough. It comes along.',
      ...both(SIDES, `${find({ left: '#left', right: '#right' })}\n`, script(find({ left: '#left', right: '#right' }), each('li', 'item', 'if (left.contains(item)) {\n  right.append(item)\n} else {\n  left.append(item)\n}'))),
      hint: '`left.contains(item)` says whether it is on the left right now. Ask at each click.',
      tests: [['The dog', after([click('#left li:nth-child(2)')], text('#right li:nth-child(2)', 'Dog'))], ['The fish', after([click('#right li')], text('#left li:nth-child(3)', 'Fish'))], ['There and back', after([click('#right li'), click('#left li:nth-child(3)')], text('#right li', 'Fish'))]],
    }),
    task('hard', 'Arrows that know', {
      prompt: 'The arrows already work. Now the `↑` of the first song and the `↓` of the last one should be disabled, at the start and after each move.',
      ...both(SONGS, script(find({ songs: '#songs' }), MOVE), script(find({ songs: '#songs' }), 'function update() {\n  for (const item of songs.children) {\n    item.querySelector(".up").disabled = item === songs.firstElementChild\n    item.querySelector(".down").disabled = item === songs.lastElementChild\n  }\n}', on('songs', 'click', `const item = event.target.closest("li")\n${UP}\n${DOWN}\nupdate()`, 'event'), 'update()')),
      hint: 'Write a function `update()` that goes through all the songs. Call it once at the start, and at the end of each move.',
      tests: [['At the start', exists('li:first-child .up[disabled]')], ['Only two are disabled', count('button[disabled]', 2)], ['After a move', after([click('li:nth-child(3) .up')], exists('li:last-child .down[disabled]'))], ['The one that moved is free', after([click('li:nth-child(3) .up')], count('li:nth-child(2) [disabled]', 0))], ['Still two', after([click('li:nth-child(3) .up'), click('li:nth-child(2) .up')], count('button[disabled]', 2))]],
    }),
    task('hard', 'Turn it around', {
      prompt: '`#turn` puts the whole list in the opposite order. The next click turns it back.',
      ...both('<ol id="list">\n  <li>One</li>\n  <li>Two</li>\n  <li>Three</li>\n  <li>Four</li>\n</ol>\n<button id="turn">Turn around</button>', `${find({ list: '#list' })}\n`, script(find({ list: '#list' }), listen('#turn', 'for (const item of [...list.children]) {\n  list.prepend(item)\n}'))),
      hint: 'Go through a copy of the items, and put each one at the **start**. The last one ends up at the top.',
      tests: [['Four is first', after([click('#turn')], text('li:first-child', 'Four'))], ['Then three', after([click('#turn')], text('li:nth-child(2)', 'Three'))], ['One is last', after([click('#turn')], text('li:last-child', 'One'))], ['And back', after(clicks('#turn', 2), text('li:first-child', 'One'))]],
    }),
    task('expert', 'The focus comes along', {
      prompt: 'Somebody moves a song up with the keyboard. After each move, the focus is gone, and they have to start from the beginning. Change it so that the button they pressed still has the focus. If this button is disabled now (because the song is at the top or at the end), the **other** arrow of this song gets it.',
      ...both(SONGS, script(find({ songs: '#songs' }), 'function update() {\n  for (const item of songs.children) {\n    item.querySelector(".up").disabled = item === songs.firstElementChild\n    item.querySelector(".down").disabled = item === songs.lastElementChild\n  }\n}', on('songs', 'click', `const item = event.target.closest("li")\n${UP}\n${DOWN}\nupdate()\ndocument.activeElement.blur()`, 'event'), 'update()'), script(find({ songs: '#songs' }), 'function update() {\n  for (const item of songs.children) {\n    item.querySelector(".up").disabled = item === songs.firstElementChild\n    item.querySelector(".down").disabled = item === songs.lastElementChild\n  }\n}', on('songs', 'click', `const button = event.target\nif (!button.matches("button")) {\n  return\n}\nconst item = button.closest("li")\n${UP}\n${DOWN}\nupdate()\nif (button.disabled) {\n  item.querySelector("button:not([disabled])").focus()\n} else {\n  button.focus()\n}`, 'event'), 'update()')),
      hint: 'Replace the last line of the listener. First `update()`, and only then ask whether the button is disabled. `item.querySelector("button:not([disabled])")` is the other one.',
      tests: [['Still on the arrow', after([click('li:nth-child(1) .down')], exists('li:nth-child(2) .down[data-cq-focus]'))], ['At the top, the other arrow', after([click('li:nth-child(2) .up')], exists('li:nth-child(1) .down[data-cq-focus]'))], ['At the end, too', after([click('li:nth-child(2) .down')], exists('li:nth-child(3) .up[data-cq-focus]'))], ['It has moved', after([click('li:nth-child(2) .up')], text('li:nth-child(1)', 'Sun ↑ ↓'))]],
    }),
    task('expert', 'Two teams', {
      prompt: 'Write the whole page: a list `#all` with at least four names, two empty lists `#red` and `#blue`, and the buttons `#deal` and `#back`.\n\n- `#deal` moves all the names into the teams, in turns: the first to red, the second to blue, the third to red …\n- `#back` brings them all back into `#all`, in alphabetical order or in the order of the teams, as you like\n- a click on a name in a team moves it to the other team',
      hint: 'Go through a copy of the children. `i % 2 === 0` is true for every second one.',
      solution: live('<ul id="all">\n  <li>Ann</li>\n  <li>Bob</li>\n  <li>Cid</li>\n  <li>Dot</li>\n</ul>\n<button id="deal">Deal</button>\n<button id="back">Back</button>\n<h2>Red</h2>\n<ul id="red"></ul>\n<h2>Blue</h2>\n<ul id="blue"></ul>', script(find({ all: '#all', red: '#red', blue: '#blue' }), listen('#deal', '[...all.children].forEach((item, i) => {\n  if (i % 2 === 0) {\n    red.append(item)\n  } else {\n    blue.append(item)\n  }\n})'), listen('#back', 'all.append(...red.children, ...blue.children)'), on('red', 'click', 'if (event.target.matches("li")) {\n  blue.append(event.target)\n}', 'event'), on('blue', 'click', 'if (event.target.matches("li")) {\n  red.append(event.target)\n}', 'event'))),
      tests: [['At least four names', exists('#all li:nth-child(4)')], ['The teams are empty at first', count('#red li, #blue li', 0)], ['Everybody has a team', after([click('#deal')], count('#all li', 0))], ['In turns', after([click('#deal')], exists('#red li:nth-child(2)'))], ['Blue has two as well', after([click('#deal')], exists('#blue li:nth-child(2)'))], ['And back', after([click('#deal'), click('#back')], count('#red li, #blue li', 0))], ['Nobody got lost', after([click('#deal'), click('#back')], exists('#all li:nth-child(4)'))], ['Change the team', after([click('#deal'), click('#red li'), click('#red li')], exists('#blue li:nth-child(4)'))]],
    }),
  ],
  questions: [
    mc('`right.append(cat)`, and the cat is already in the left list. What happens?', ['It moves to the right list', 'There are two cats now', 'An error', 'Nothing'], 0, 'An element can only be in one place.', does('<ul id="l"><li>a</li></ul><ul id="r"></ul>', 'document.querySelector("#r").append(document.querySelector("li"))', count('li', 1))),
    mc('Do you have to call `remove()` before you move something?', ['No, it leaves its old place by itself', 'Yes, always', 'Only for lists', 'Only if it has a listener'], 0, '`append` and the others do that.'),
    mc('What is `previousElementSibling` of the first item?', ['`null`', 'The last item', 'The list', 'The item itself'], 0, 'That\'s why there is a `?.` before `before`.', does('<ul><li>a</li></ul><p></p>', 'document.querySelector("p").textContent = String(document.querySelector("li").previousElementSibling)', text('p', 'null'))),
    mc('Which line moves `item` one place down?', ['`item.nextElementSibling?.after(item)`', '`item.nextElementSibling?.before(item)`', '`item.previousElementSibling?.after(item)`', '`item.after(item)`'], 0, 'Behind the one that comes next. The second line changes nothing, because it is there already.', does('<ul><li>a</li><li>b</li><li>c</li></ul>', 'const item = document.querySelector("li")\nitem.nextElementSibling?.after(item)', text('li:nth-child(2)', 'a'))),
    mc('An item with a listener moves to another list. Does the listener still work?', ['Yes, it comes along', 'No, it has to be added again', 'Only if both lists have the same class', 'Only once'], 0, 'It is still the same element.'),
    mc('What does `list.append(list.firstElementChild)` do?', ['The first item goes to the end', 'The first item is copied to the end', 'The last item goes to the start', 'The list is sorted'], 0, 'Like the top card that goes under the pile.'),
    mc('You press an arrow with the keyboard, and the song moves. What can get lost?', ['The focus', 'The text', 'The classes', 'The listener'], 0, 'While it moves, the element is gone from the page for a moment.'),
    mc('What does `i % 2 === 0` say about `i`?', ['Whether it is even', 'Whether it is 2', 'Whether it is smaller than 2', 'Whether it is 0'], 0, '`%` gives what is left after dividing.', does('<p></p>', 'document.querySelector("p").textContent = `${4 % 2 === 0} ${5 % 2 === 0}`', text('p', 'true false'))),
    qShort('Which function of a list moves an item to its start? Write only its name.', 'prepend', '`list.prepend(item)`'),
  ],
})
