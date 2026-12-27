// Events: What has happened? The event object: type, target, currentTarget, and one function for several events.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const BUTTONS = '<button>Red</button>\n<button>Green</button>\n<button>Blue</button>\n<p id="out">?</p>'
const OUT = find({ out: '#out' })
const forAll = (fn) => `for (const button of document.querySelectorAll("button")) {\n  button.addEventListener("click", ${fn})\n}`
const TELL = 'function tell(event) {\n  out.textContent = event.target.textContent\n}'
const HISTORY = '<button id="tea">Tea</button>\n<label for="name">Name</label>\n<input id="name">\n<p id="last">Nothing yet</p>'
const KEYS = '<p id="number">0</p>\n<button data-by="1">+1</button>\n<button data-by="5">+5</button>\n<button data-by="-1">−1</button>'

export default makeTopic({
  id: 'event_object',
  title: 'What has happened?',
  paragraphs: [
    'When something happens, the browser calls your function. It also hands something over: an object that tells you all about it. Most people call it `event`:',
    code(...script(TELL, forAll('tell')).split('\n')),
    '**Which element was it?** `event.target` is the element that was clicked. So one function is enough for all three buttons.',
    '**What was it?** `event.type` is the name of the event: `"click"`, `"input"`, `"keydown"`. That helps when one function listens to several things.',
    '**It depends on the event** what else is in there. A click knows where the mouse was, a key knows which one it is, and a `submit` knows the form.',
    '**You decide about the name.** `(event) => …`, `(e) => …`, `(whatHappened) => …`: it\'s simply the first parameter of your function. If you don\'t need it, leave it out.',
    '**Don\'t mix it up:** `event` is what happened, and `event.target` is where. `event.textContent` doesn\'t exist.',
    '**Look into it.** `console.log(event.type, event.target)` in the first line shows you what has arrived.',
  ],
  sandboxCode: live(BUTTONS, script(OUT, TELL, forAll('tell'))),
  sandboxSnippets: [
    snippet('Two kinds of events', live(HISTORY, script(find({ last: '#last' }), 'function remember(event) {\n  last.textContent = `${event.type} at ${event.target.id}`\n}', 'document.querySelector("#tea").addEventListener("click", remember)\ndocument.querySelector("#name").addEventListener("input", remember)'))),
    snippet('Notes and target', live(KEYS, script('let number = 0', 'for (const button of document.querySelectorAll("button")) {\n  button.addEventListener("click", (event) => {\n    number += Number(event.target.dataset.by)\n    document.querySelector("#number").textContent = number\n  })\n}'))),
  ],
  readMore: MDN('Web/API/Event', 'MDN: Event'),
  challenges: [
    task('easy', 'Which color?', {
      prompt: 'Finish the function `tell`: `#out` shows the text of the button that was clicked.',
      ...both(BUTTONS, script(OUT, 'function tell(event) {\n  \n}', forAll('tell')), script(OUT, TELL, forAll('tell'))),
      hint: 'The button is `event.target`.',
      tests: [['Green', after([click('button:nth-of-type(2)')], text('#out', 'Green'))], ['Blue', after([click('button:nth-of-type(2)'), click('button:nth-of-type(3)')], text('#out', 'Blue'))]],
    }),
    task('easy', 'Gone with a click', {
      prompt: 'A click on a balloon hides just this balloon. There is one function for all of them.',
      ...both('<button class="balloon">🎈</button>\n<button class="balloon">🎈</button>\n<button class="balloon">🎈</button>', 'function pop(event) {\n  \n}\n\nfor (const balloon of document.querySelectorAll(".balloon")) {\n  balloon.addEventListener("click", pop)\n}', 'function pop(event) {\n  event.target.hidden = true\n}\n\nfor (const balloon of document.querySelectorAll(".balloon")) {\n  balloon.addEventListener("click", pop)\n}'),
      hint: '`event.target.hidden = true`',
      tests: [['Three balloons', count('.balloon:not([hidden])', 3)], ['One is gone', after([click('.balloon:nth-of-type(2)')], exists('.balloon[hidden]:nth-of-type(2)'))], ['Two are left', after([click('.balloon:nth-of-type(2)')], count('.balloon:not([hidden])', 2))]],
    }),
    task('easy', 'What or where?', {
      prompt: 'This page stops with an error, because `event` itself has no classes. Repair the function: the button that was clicked gets the class `done`.',
      ...both('<button>Wash</button>\n<button>Dry</button>', 'function finish(event) {\n  event.classList.add("done")\n}\n\n' + forAll('finish'), 'function finish(event) {\n  event.target.classList.add("done")\n}\n\n' + forAll('finish'), '.done {\n  text-decoration: line-through;\n}'),
      hint: '`event` is what happened. Where did it happen?',
      tests: [['Washing is done', after([click('button:nth-of-type(1)')], exists('button.done:nth-of-type(1)'))], ['Drying isn\'t', after([click('button:nth-of-type(1)')], count('.done', 1))]],
    }),
    task('medium', 'Plus and minus', {
      prompt: 'Each button has a note: `data-by` says how much it adds. One function adds it to `number`, and shows the result in `#number`.',
      ...both(KEYS, 'let number = 0\n', script('let number = 0', 'function change(event) {\n  number += Number(event.target.dataset.by)\n  document.querySelector("#number").textContent = number\n}', forAll('change'))),
      hint: '`event.target.dataset.by` is a text. Make a number of it first.',
      tests: [['+5', after([click('[data-by="5"]')], text('#number', '5'))], ['+5, +1, −1, −1', after([click('[data-by="5"]'), click('[data-by="1"]'), ...clicks('[data-by="-1"]', 2)], text('#number', '4'))], ['It uses the notes', codeHas('dataset|data-by"\\)')]],
    }),
    task('medium', 'What was the last thing?', {
      prompt: 'One function for two events: after a click on `#tea`, `#last` shows `click at tea`, and after typing into `#name`, it shows `input at name`. The words come from the event and from the `id`.',
      ...both(HISTORY, `${find({ last: '#last' })}\n\nfunction remember(event) {\n  \n}\n`, script(find({ last: '#last' }), 'function remember(event) {\n  last.textContent = `${event.type} at ${event.target.id}`\n}', 'document.querySelector("#tea").addEventListener("click", remember)\ndocument.querySelector("#name").addEventListener("input", remember)')),
      hint: '`event.type` is the name of the event, and `event.target.id` is the id of the element.',
      tests: [['A click', after([click('#tea')], text('#last', 'click at tea'))], ['Typing', after([type('#name', 'Bo')], text('#last', 'input at name'))], ['The event says it', codeHas('\\.type')]],
    }),
    task('medium', 'Every field', {
      prompt: 'Three fields, one function. As soon as a field has something in it, it has the class `full`. When it is empty again, the class is gone.',
      ...both('<label>First name <input></label>\n<label>Last name <input></label>\n<label>Town <input></label>', '', 'function look(event) {\n  const field = event.target\n  field.classList.toggle("full", field.value !== "")\n}\n\nfor (const field of document.querySelectorAll("input")) {\n  field.addEventListener("input", look)\n}', '.full {\n  background-color: honeydew;\n}'),
      hint: '`event.target` is the field, so `event.target.value` is what is in it. `toggle` can take a second value.',
      tests: [['The second is full', after([type('label:nth-of-type(2) input', 'Lovelace')], exists('label:nth-of-type(2) input.full'))], ['The others aren\'t', after([type('label:nth-of-type(2) input', 'Lovelace')], count('.full', 1))], ['Empty again', after([type('label:nth-of-type(2) input', 'x'), type('label:nth-of-type(2) input', '')], count('.full', 0))]],
    }),
    task('hard', 'The volume', {
      prompt: 'The slider and the number field show the same volume. Whichever somebody changes, the other one follows, and `#info` says `Volume: 30`. Write **one** function for both.',
      ...both('<label for="slider">Slider</label>\n<input id="slider" type="range" max="100" value="50">\n<label for="field">Number</label>\n<input id="field" type="number" max="100" value="50">\n<p id="info">Volume: 50</p>', `${find({ slider: '#slider', field: '#field', info: '#info' })}\n`, script(find({ slider: '#slider', field: '#field', info: '#info' }), 'function change(event) {\n  const volume = event.target.value\n  slider.value = volume\n  field.value = volume\n  info.textContent = `Volume: ${volume}`\n}', 'slider.addEventListener("input", change)\nfield.addEventListener("input", change)')),
      hint: 'The new value is in `event.target`, whichever it was. Give it to both of them. For one of them, that changes nothing.',
      tests: [['Move the slider', after([type('#slider', '30')], exists('#field[value="30"]'))], ['Type a number', after([type('#field', '80')], exists('#slider[value="80"]'))], ['The text fits', after([type('#field', '80')], text('#info', 'Volume: 80'))], ['One function', codeHas('target')]],
    }),
    task('hard', 'How long was the break?', {
      prompt: 'After each click, `#gap` shows how much time has passed since the last one, rounded to whole seconds, such as `3 seconds`. After the first click it says `First click`. `Date.now()` gives the time right now, in milliseconds.',
      ...both('<button id="bell">Ring</button>\n<p id="gap"></p>', 'const gap = document.querySelector("#gap")\nlet last = 0\n', script('const gap = document.querySelector("#gap")\nlet last = 0', listen('#bell', 'const now = Date.now()\nif (last === 0) {\n  gap.textContent = "First click"\n} else {\n  gap.textContent = `${Math.round((now - last) / 1000)} seconds`\n}\nlast = now'))),
      hint: 'Keep the time of the last click in a variable. The difference is in milliseconds, so divide it by 1,000.',
      tests: [['The first one', after([click('#bell')], text('#gap', 'First click'))], ['Three seconds later', after([click('#bell'), { wait: 3000 }, click('#bell')], text('#gap', '3 seconds'))], ['It starts again each time', after([click('#bell'), { wait: 3000 }, click('#bell'), { wait: 7000 }, click('#bell')], text('#gap', '7 seconds'))]],
    }),
    task('expert', 'The diary', {
      prompt: 'Write one function `write(event)` that adds a line to `#diary` for each event: a `<li>` with the number, the event and the `id`, such as `1. click on bread`. All three elements call it: the button and the checkbox at `click`, and the select at `change`.',
      ...both('<button id="bread">Bread</button>\n<label><input type="checkbox" id="butter"> Butter</label>\n<select id="jam" aria-label="Jam">\n  <option>Plum</option>\n  <option>Cherry</option>\n</select>\n<ul id="diary"></ul>', 'const diary = document.querySelector("#diary")\n', script('const diary = document.querySelector("#diary")', 'function write(event) {\n  const number = diary.children.length + 1\n  diary.innerHTML += `<li>${number}. ${event.type} on ${event.target.id}</li>`\n}', 'document.querySelector("#bread").addEventListener("click", write)\ndocument.querySelector("#butter").addEventListener("click", write)\ndocument.querySelector("#jam").addEventListener("change", write)')),
      hint: 'The next number is `diary.children.length + 1`. The `id`s are your own words, so `innerHTML` is fine here.',
      tests: [['The bread', after([click('#bread')], text('#diary li', '1. click on bread'))], ['Then the jam', after([click('#bread'), type('#jam', 'Cherry')], text('#diary li:nth-child(2)', '2. change on jam'))], ['The butter', after([click('#butter')], text('#diary li', '1. click on butter'))], ['Three things, three lines', after([click('#bread'), click('#butter'), type('#jam', 'Cherry')], count('#diary li', 3))]],
    }),
    task('expert', 'The calculator', {
      prompt: 'Write the whole page: a paragraph `#screen` with `0`, a button `#clear`, and at least four buttons with the class `digit`, among them `1`, `2` and `0`.\n\n- a click on a digit puts it behind the number on the screen: `1`, `2`, `0` gives `120`\n- a 0 at the front goes away: it says `7`, and not `07`\n- `#clear` brings back the `0`\n- all the digits share one function',
      hint: '`event.target.textContent` is the digit. If the screen shows `0`, replace it. Otherwise put the digit behind it.',
      solution: live('<p id="screen">0</p>\n<button class="digit">1</button>\n<button class="digit">2</button>\n<button class="digit">3</button>\n<button class="digit">0</button>\n<button id="clear">Clear</button>', script(find({ screen: '#screen' }), 'function press(event) {\n  const digit = event.target.textContent\n  if (screen.textContent === "0") {\n    screen.textContent = digit\n  } else {\n    screen.textContent += digit\n  }\n}', 'for (const button of document.querySelectorAll(".digit")) {\n  button.addEventListener("click", press)\n}', listen('#clear', 'screen.textContent = "0"')).replace('const screen', 'const display').replaceAll('screen.textContent', 'display.textContent')),
      tests: [['It starts with 0', text('#screen', '0')], ['There are at least four digits', exists('.digit ~ .digit ~ .digit ~ .digit')], ['One digit replaces the 0', after([click('.digit')], exists('#screen:not(:empty)'))], ['Clear brings it back', after([...clicks('.digit', 3), click('#clear')], text('#screen', '0'))], ['One function for all', codeHas('target|for\\s*\\(')]],
    }),
  ],
  questions: [
    mc('What does the browser hand over to your function?', ['An object that tells about the event', 'The whole page', 'The number of clicks', 'Nothing'], 0, 'It is the first parameter.'),
    mc('Three buttons share one function. How does it know which one was clicked?', ['`event.target`', '`event.button`', '`event.type`', '`this.event`'], 0, 'The target is the element where it happened.', does('<button>a</button><p></p>', 'document.querySelector("button").addEventListener("click", (event) => {\n  document.querySelector("p").textContent = event.target.textContent\n})', after([click('button')], text('p', 'a')))),
    mc('What is `event.type` after somebody has typed into a field?', ['`"input"`', '`"text"`', '`"field"`', '`"type"`'], 0, 'The name of the event, as in `addEventListener`.', does('<input><p></p>', 'document.querySelector("input").addEventListener("input", (event) => {\n  document.querySelector("p").textContent = event.type\n})', after([type('input', 'x')], text('p', 'input')))),
    mc('Does the parameter have to be called `event`?', ['No, any name works', 'Yes, always', 'Only for clicks', 'It has to be `e`'], 0, 'It is a parameter like any other. But `event` is easy to read.', does('<button>a</button><p></p>', 'document.querySelector("button").addEventListener("click", (what) => {\n  document.querySelector("p").textContent = what.type\n})', after([click('button')], text('p', 'click')))),
    mc('What is wrong with `event.textContent`?', ['The text belongs to `event.target`', 'It needs parentheses', 'It has to be `event.text`', 'Nothing'], 0, 'An event has no text. The element has.', does('<button>a</button><p></p>', 'document.querySelector("button").addEventListener("click", (event) => {\n  document.querySelector("p").textContent = String(event.textContent)\n})', after([click('button')], text('p', 'undefined')))),
    mc('Your function doesn\'t need to know anything about the event. What do you write?', ['`() => { … }`', '`(null) => { … }`', '`(event) = null`', 'You have to use it anyway'], 0, 'Leave the parameter out.'),
    mc('What is `event.target.value` good for?', ['To read a field that has just been changed', 'To read the text of a paragraph', 'To see the name of the event', 'To change the color'], 0, 'The target is the field, and `value` is what is in it.'),
    mc('Which line helps you to find out what has arrived?', ['`console.log(event.type, event.target)`', '`event.show()`', '`console.log("event")`', '`alert.target`'], 0, 'The third one only writes the word "event".'),
    qShort('A function gets `event`. What do you write for the element where it happened?', 'event.target', 'With it, one function can serve a hundred buttons.'),
  ],
})
