// Finding: Only one at a time. Taking a class from the old one, tabs, aria-selected, accordions.
import { after, attribute, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, style, task, text } from '../_builders.mjs'
import { both, does, each, find, gives, listen, script } from '../_script.mjs'

const SEATS = '<button class="seat">A1</button>\n<button class="seat">A2</button>\n<button class="seat">A3</button>\n<p id="info">No seat yet</p>'
const CHOSEN = '.chosen {\n  background-color: seagreen;\n  color: white;\n}'
const PICK = 'const old = document.querySelector(".chosen")\nif (old) {\n  old.classList.remove("chosen")\n}\nseat.classList.add("chosen")'
const TABS = '<button data-tab="food" aria-pressed="true">Food</button>\n<button data-tab="drinks" aria-pressed="false">Drinks</button>\n<button data-tab="cakes" aria-pressed="false">Cakes</button>\n<div class="part" id="food">Soup and bread</div>\n<div class="part" id="drinks" hidden>Tea and juice</div>\n<div class="part" id="cakes" hidden>Apple cake</div>'
const TABS_JS = each('[data-tab]', 'tab', 'for (const part of document.querySelectorAll(".part")) {\n  part.hidden = part.id !== tab.dataset.tab\n}\nfor (const other of document.querySelectorAll("[data-tab]")) {\n  other.setAttribute("aria-pressed", other === tab)\n}')
const TABS_CSS = '[aria-pressed="true"] {\n  background-color: gold;\n}'
const FOLDS = '<details>\n  <summary>Monday</summary>\n  <p>Swimming</p>\n</details>\n<details>\n  <summary>Tuesday</summary>\n  <p>Chess</p>\n</details>\n<details>\n  <summary>Friday</summary>\n  <p>Nothing!</p>\n</details>'

export default makeTopic({
  id: 'only_one',
  title: 'Only one at a time',
  paragraphs: [
    'You can only sit on one seat. If you choose another one, the first is free again. Many things on a page work like that: tabs, menus, stars, sizes.',
    '**First clean up, then set.** Look for the old one and take its class away. Then give it to the new one:',
    code(...each('.seat', 'seat', PICK).split('\n')),
    '**The `if` is for the first click.** Then nobody has the class yet, and `old` is `null`. You can also write `old?.classList.remove("chosen")`: the `?.` stops there if `old` is `null`, without an error.',
    '**Or go through all of them.** A loop decides for each one whether it is the one:',
    code('for (const other of seats) {', '  other.classList.toggle("chosen", other === seat)', '}'),
    '`other === seat` is `true` for exactly one element. The second value of `toggle` says whether the class should be there. This way never forgets anybody.',
    '**Tabs** are the same with two lists: only one button is on, and only one part can be seen. A `data-tab` on the button says which part belongs to it.',
    '**Say it to everybody.** A color doesn\'t help somebody who can\'t see it. With `aria-pressed="true"`, a screen reader says that this button is on. And CSS can use the same attribute for the color.',
  ],
  sandboxCode: live(SEATS, each('.seat', 'seat', PICK + '\ndocument.querySelector("#info").textContent = `Your seat: ${seat.textContent}`'), CHOSEN),
  sandboxSnippets: [
    snippet('Tabs', live(TABS, TABS_JS, TABS_CSS)),
    snippet('A loop decides', live(SEATS, script('const seats = document.querySelectorAll(".seat")', 'for (const seat of seats) {\n  seat.addEventListener("click", () => {\n    for (const other of seats) {\n      other.classList.toggle("chosen", other === seat)\n    }\n  })\n}'), CHOSEN)),
  ],
  readMore: MDN('Web/JavaScript/Reference/Operators/Optional_chaining', 'MDN: Optional chaining (?.)'),
  challenges: [
    task('easy', 'Two seats for one person', {
      prompt: 'On this page you can take all the seats at once. Make sure that the old one is free again when you choose another.',
      ...both(SEATS, each('.seat', 'seat', 'seat.classList.add("chosen")'), each('.seat', 'seat', PICK), CHOSEN),
      hint: 'Before `add`, look for `.chosen`, and take the class away. At the first click, there is none yet.',
      tests: [['You can take a seat', after([click('.seat:nth-of-type(1)')], text('.chosen', 'A1'))], ['You can change it', after([click('.seat:nth-of-type(1)'), click('.seat:nth-of-type(3)')], text('.chosen', 'A3'))], ['It is always just one', after([click('.seat:nth-of-type(1)'), click('.seat:nth-of-type(3)')], count('.chosen', 1))]],
    }),
    task('easy', 'The first click', {
      prompt: 'This page stops with an error at the first click, because nobody is `now` yet. Repair it with an `if` or with `?.`',
      ...both('<ul>\n  <li>Rain</li>\n  <li>Sun</li>\n</ul>', each('li', 'song', 'document.querySelector(".now").classList.remove("now")\nsong.classList.add("now")'), each('li', 'song', 'document.querySelector(".now")?.classList.remove("now")\nsong.classList.add("now")'), '.now {\n  font-weight: bold;\n}'),
      hint: 'A question mark before the dot is enough: `document.querySelector(".now")?.classList.remove("now")`.',
      tests: [['The first click works', after([click('li:nth-child(1)')], text('.now', 'Rain'))], ['The second, too', after([click('li:nth-child(1)'), click('li:nth-child(2)')], text('.now', 'Sun'))], ['Only one plays', after([click('li:nth-child(1)'), click('li:nth-child(2)')], count('.now', 1))]],
    }),
    task('easy', 'Which one is it?', {
      prompt: 'Finish the loop: every button gets the class `chosen` if it is the one that was clicked, and loses it otherwise. Use `toggle` with a second value.',
      ...both(SEATS, 'const seats = document.querySelectorAll(".seat")\nfor (const seat of seats) {\n  seat.addEventListener("click", () => {\n    for (const other of seats) {\n      \n    }\n  })\n}', 'const seats = document.querySelectorAll(".seat")\nfor (const seat of seats) {\n  seat.addEventListener("click", () => {\n    for (const other of seats) {\n      other.classList.toggle("chosen", other === seat)\n    }\n  })\n}', CHOSEN),
      hint: '`other.classList.toggle("chosen", other === seat)`',
      tests: [['A2 is chosen', after([click('.seat:nth-of-type(2)')], text('.chosen', 'A2'))], ['Then only A1', after([click('.seat:nth-of-type(2)'), click('.seat:nth-of-type(1)')], count('.chosen', 1))], ['It is A1', after([click('.seat:nth-of-type(2)'), click('.seat:nth-of-type(1)')], text('.chosen', 'A1'))], ['A second click on it changes nothing', after(clicks('.seat:nth-of-type(1)', 2), text('.chosen', 'A1'))]],
    }),
    task('medium', 'One day at a time', {
      prompt: 'When somebody opens a day, all the other days close. The event of a `details` is `toggle`, and it comes when it opens **and** when it closes. So ask first whether it is open.',
      ...both(FOLDS, 'const days = document.querySelectorAll("details")\n', 'const days = document.querySelectorAll("details")\n\nfor (const day of days) {\n  day.addEventListener("toggle", () => {\n    if (day.open) {\n      for (const other of days) {\n        if (other !== day) {\n          other.open = false\n        }\n      }\n    }\n  })\n}'),
      hint: 'If `day.open` is true, go through all the days, and close those that aren\'t `day`.',
      tests: [['Monday opens', after([click('details:nth-of-type(1) summary')], exists('details:nth-of-type(1)[open]'))], ['Then Friday', after([click('details:nth-of-type(1) summary'), click('details:nth-of-type(3) summary')], exists('details:nth-of-type(3)[open]'))], ['Monday has closed', after([click('details:nth-of-type(1) summary'), click('details:nth-of-type(3) summary')], count('details[open]', 1))]],
    }),
    task('medium', 'Food, drinks, cakes', {
      prompt: 'A click on a button shows the part whose `id` is in its `data-tab`, and hides the others.',
      ...both(TABS.replace(/ aria-pressed="\w+"/g, ''), '', each('[data-tab]', 'tab', 'for (const part of document.querySelectorAll(".part")) {\n  part.hidden = part.id !== tab.dataset.tab\n}')),
      hint: 'In the listener, go through `.part`. A part is hidden if its `id` isn\'t `tab.dataset.tab`.',
      tests: [['Food at first', shown('#food')], ['Drinks', after([click('[data-tab="drinks"]')], shown('#drinks'))], ['No food any more', after([click('[data-tab="drinks"]')], hidden('#food'))], ['Then cakes', after([click('[data-tab="drinks"]'), click('[data-tab="cakes"]')], shown('#cakes'))], ['It is only one', after([click('[data-tab="drinks"]'), click('[data-tab="cakes"]')], count('.part:not([hidden])', 1))]],
    }),
    task('medium', 'Take it back', {
      prompt: 'A click on another seat changes the choice. A click on the **same** seat gives it back, so that none is chosen. `#info` says `Your seat: A2`, or `No seat yet`.',
      ...both(SEATS, 'const seats = document.querySelectorAll(".seat")\nconst info = document.querySelector("#info")\n', 'const seats = document.querySelectorAll(".seat")\nconst info = document.querySelector("#info")\n\nfor (const seat of seats) {\n  seat.addEventListener("click", () => {\n    const wasMine = seat.classList.contains("chosen")\n    for (const other of seats) {\n      other.classList.remove("chosen")\n    }\n    if (wasMine) {\n      info.textContent = "No seat yet"\n    } else {\n      seat.classList.add("chosen")\n      info.textContent = `Your seat: ${seat.textContent}`\n    }\n  })\n}', CHOSEN),
      hint: 'Before you clean up, remember whether this seat was the chosen one.',
      tests: [['A2 is yours', after([click('.seat:nth-of-type(2)')], text('#info', 'Your seat: A2'))], ['You can give it back', after(clicks('.seat:nth-of-type(2)', 2), count('.chosen', 0))], ['It says so', after(clicks('.seat:nth-of-type(2)', 2), text('#info', 'No seat yet'))], ['Or change it', after([click('.seat:nth-of-type(2)'), click('.seat:nth-of-type(3)')], text('.chosen', 'A3'))]],
    }),
    task('hard', 'Say it to everybody', {
      prompt: 'The tabs work, but only the eyes can see which one is on. Let the buttons say it, too: `aria-pressed` is `true` for the one that was clicked, and `false` for the others.',
      ...both(TABS, each('[data-tab]', 'tab', 'for (const part of document.querySelectorAll(".part")) {\n  part.hidden = part.id !== tab.dataset.tab\n}'), TABS_JS, TABS_CSS),
      hint: 'One more loop, over the buttons: `other.setAttribute("aria-pressed", other === tab)`.',
      tests: [['Cakes is on', after([click('[data-tab="cakes"]')], attribute('[data-tab="cakes"]', 'aria-pressed', 'true'))], ['Food is off', after([click('[data-tab="cakes"]')], attribute('[data-tab="food"]', 'aria-pressed', 'false'))], ['It has the color', after([click('[data-tab="cakes"]')], style('[data-tab="cakes"]', 'background-color', 'gold'))], ['The parts still work', after([click('[data-tab="cakes"]')], shown('#cakes'))]],
    }),
    task('hard', 'Back and forth', {
      prompt: 'Two buttons move the class `chosen` through the pictures: `#next` to the one after, and `#back` to the one before. At both ends, it goes round.',
      ...both('<p>\n  <img src="cat.svg" alt="Cat" width="60" class="chosen">\n  <img src="dog.svg" alt="Dog" width="60">\n  <img src="cake.svg" alt="Cake" width="60">\n</p>\n<button id="back">Back</button>\n<button id="next">Next</button>', 'const pictures = document.querySelectorAll("img")\nlet index = 0\n', script('const pictures = document.querySelectorAll("img")\nlet index = 0', 'function choose(next) {\n  pictures[index].classList.remove("chosen")\n  index = (next + pictures.length) % pictures.length\n  pictures[index].classList.add("chosen")\n}', listen('#next', 'choose(index + 1)'), listen('#back', 'choose(index - 1)')), '.chosen {\n  outline: 4px solid gold;\n}'),
      hint: 'Write a function `choose(next)`. `(next + pictures.length) % pictures.length` is right for 3 (it gives 0) and for -1 (it gives 2).',
      tests: [['The dog', after([click('#next')], exists('.chosen[alt="Dog"]'))], ['Round to the cat', after(clicks('#next', 3), exists('.chosen[alt="Cat"]'))], ['Back from the cat', after([click('#back')], exists('.chosen[alt="Cake"]'))], ['It is always one', after([click('#back'), ...clicks('#next', 2)], count('.chosen', 1))]],
    }),
    task('expert', 'Two questions', {
      prompt: 'Each question allows one answer, but the two questions have nothing to do with each other. Right now, an answer to the second question deletes the first one.',
      ...both('<div class="question">\n  <p>Tea or coffee?</p>\n  <button>Tea</button>\n  <button>Coffee</button>\n</div>\n<div class="question">\n  <p>Milk or sugar?</p>\n  <button>Milk</button>\n  <button>Sugar</button>\n</div>', each('button', 'button', 'document.querySelector(".chosen")?.classList.remove("chosen")\nbutton.classList.add("chosen")'), each('button', 'button', 'const question = button.closest(".question")\nquestion.querySelector(".chosen")?.classList.remove("chosen")\nbutton.classList.add("chosen")'), CHOSEN),
      hint: 'Don\'t look for `.chosen` on the whole page, but only in the question around the button: `button.closest(".question")`.',
      tests: [['Two answers', after([click('.question:nth-of-type(1) button:nth-of-type(1)'), click('.question:nth-of-type(2) button:nth-of-type(2)')], count('.chosen', 2))], ['Tea stays', after([click('.question:nth-of-type(1) button:nth-of-type(1)'), click('.question:nth-of-type(2) button:nth-of-type(2)')], text('.question:nth-of-type(1) .chosen', 'Tea'))], ['In one question, there is only one', after([click('.question:nth-of-type(1) button:nth-of-type(1)'), click('.question:nth-of-type(1) button:nth-of-type(2)')], text('.chosen', 'Coffee'))], ['Tea isn\'t chosen any more', after([click('.question:nth-of-type(1) button:nth-of-type(1)'), click('.question:nth-of-type(1) button:nth-of-type(2)')], count('.chosen', 1))]],
    }),
    task('expert', 'Three rooms', {
      prompt: 'Write the whole page: three buttons with `data-room`, and three elements with the class `room`, each with a fitting `id` and some text.\n\n- only one room can be seen, and at first it\'s the first one\n- a click on a button shows its room\n- the button of this room has `aria-pressed="true"`, and the others have `"false"`, right from the start',
      hint: 'It is the same as the tabs. Write a function `show(id)` that goes through the rooms and the buttons, and call it once at the start.',
      solution: live('<button data-room="kitchen">Kitchen</button>\n<button data-room="bath">Bathroom</button>\n<button data-room="attic">Attic</button>\n<p class="room" id="kitchen">It smells of soup.</p>\n<p class="room" id="bath">Somebody is singing.</p>\n<p class="room" id="attic">It is dark in here.</p>', script('const buttons = document.querySelectorAll("[data-room]")', 'function show(id) {\n  for (const room of document.querySelectorAll(".room")) {\n    room.hidden = room.id !== id\n  }\n  for (const button of buttons) {\n    button.setAttribute("aria-pressed", button.dataset.room === id)\n  }\n}', 'for (const button of buttons) {\n  button.addEventListener("click", () => show(button.dataset.room))\n}', 'show("kitchen")')),
      tests: [['There are three buttons', count('button[data-room]', 3)], ['There are three rooms', count('.room[id]', 3)], ['One button is on at the start', count('button[data-room][aria-pressed="true"]', 1)], ['The others say false', count('button[data-room][aria-pressed="false"]', 2)], ['After a click, another button is on', after([click('button[data-room][aria-pressed="false"]')], count('button[data-room][aria-pressed="true"]', 1))], ['Only one room can be seen', after([click('button[data-room][aria-pressed="false"]')], exists('.room:not([hidden])'))]],
    }),
  ],
  questions: [
    mc('Somebody chooses another seat. What comes first?', ['Take the class away from the old one', 'Reload the page', 'Disable all the seats', 'Count the seats'], 0, 'Otherwise two of them are chosen.'),
    mc('`old` is `null`. What does `old?.classList.remove("a")` do?', ['Nothing, and there is no error', 'It stops with an error', 'It takes the class from all elements', 'It makes a new element'], 0, 'At `?.` it stops if there is nothing before it.', gives('document.querySelector(".no")?.id', 'undefined')),
    mc('What does `box.classList.toggle("on", 2 > 1)` do?', ['It makes sure that the class is there', 'It always switches the class', 'It takes the class away', 'It gives two classes'], 0, '`2 > 1` is `true`, so the class has to be there.', does('<p class="on">x</p>', 'document.querySelector("p").classList.toggle("on", 2 > 1)', exists('p.on'))),
    mc('When is `other === seat` true for two elements?', ['When both are the very same element', 'When both have the same text', 'When both have the same class', 'Always'], 0, 'Two buttons with the same text are still two buttons.', gives('document.querySelectorAll("b")[0] === document.querySelectorAll("b")[1]', 'false', '<b>x</b><b>x</b>')),
    mc('A page has tabs. What does `aria-pressed="true"` add to the color?', ['A screen reader says that the button is on', 'The button is bigger', 'The button can\'t be pressed again', 'Nothing'], 0, 'So everybody knows which one is on.'),
    mc('There are 4 tabs, and `index` is 0. What is `(index - 1 + 4) % 4`?', ['`3`', '`-1`', '`0`', '`4`'], 0, 'From the first one back to the last one.', gives('(0 - 1 + 4) % 4', '3')),
    mc('Two groups of buttons, one choice in each. Where do you look for the old choice?', ['In the group around the button', 'On the whole page', 'In the first group', 'In the next group'], 0, 'With `button.closest(".group")`, and then `querySelector` on it.'),
    mc('Which part is hidden after `part.hidden = part.id !== "food"`?', ['Each one whose id isn\'t `food`', 'The one with the id `food`', 'None', 'All'], 0, '"Hidden, if it isn\'t the food."', does('<p id="food">a</p><p id="tea">b</p>', 'for (const part of document.querySelectorAll("p")) {\n  part.hidden = part.id !== "food"\n}', hidden('#tea'))),
    qShort('Which two characters do you write instead of the dot, if there may be `null` before it?', '?.', 'It is called optional chaining.'),
  ],
})
