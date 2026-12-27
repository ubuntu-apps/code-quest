// Events: Which key is it? keydown, event.key, arrow keys, document as the listener, keys in a field.
import { after, attribute, click, code, codeHas, count, exists, live, makeTopic, mc, MDN, press, qShort, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const SHOW = '<p>Press a key: <b id="key">–</b></p>'
const SHOW_JS = script(find({ output: '#key' }), on('document', 'keydown', 'output.textContent = event.key', 'event'))
const LANE = '<div id="lane">\n  <div id="car">🚗</div>\n</div>\n<p id="info">0</p>'
const LANE_CSS = '#lane {\n  position: relative;\n  width: 220px;\n  height: 40px;\n  background-color: lightgray;\n}\n\n#car {\n  position: absolute;\n  left: 0;\n  font-size: 24px;\n}'
const DRIVE = script(`${find({ car: '#car' })}\nlet x = 0`, on('document', 'keydown', 'if (event.key === "ArrowRight") {\n  x = x + 10\n} else if (event.key === "ArrowLeft") {\n  x = x - 10\n}\ncar.style.left = `${x}px`', 'event'))
const LAMPS = '<p id="lamp">Off</p>'

export default makeTopic({
  id: 'keyboard',
  title: 'Which key is it?',
  paragraphs: [
    'Every key tells the page when it goes down. The event is called `keydown`, and `event.key` says which key it was:',
    code(...DRIVE.split('\n')),
    '**What the keys are called.** Letters and digits are simply themselves: `"a"`, `"7"`. The others have names: `"Enter"`, `"Escape"`, `"ArrowLeft"`, `"ArrowUp"`, `"Tab"`, `"Backspace"`. The space bar is `" "`, a space.',
    '**Capital letters.** With Shift, `event.key` is `"A"`, and not `"a"`. If you don\'t mind, compare `event.key.toLowerCase()`.',
    '**Who hears it?** The key goes to the element that has the focus, and rises from there. With a listener on `document`, your page hears every key, wherever the focus is.',
    '**In a field?** Then your key would also react while somebody is writing. So a listener on a field only hears the keys that are pressed there.',
    '**Held down.** `keydown` comes again and again as long as a key is held. `event.repeat` is then `true`. `keyup` comes once, at the end.',
    '**What for?** Games, shortcuts, and `Escape` to close something. For the text in a field, use `input`. It also notices when somebody pastes something.',
    'In the preview, first click into the page. Otherwise it doesn\'t get your keys.',
  ],
  sandboxCode: live(LANE, DRIVE, LANE_CSS),
  sandboxSnippets: [
    snippet('What is this key called?', live(SHOW, SHOW_JS)),
    snippet('Held down', live('<p id="count">0</p>', script(`${find({ output: '#count' })}\nlet times = 0`, on('document', 'keydown', 'times = times + 1\noutput.textContent = `${times}, repeat: ${event.repeat}`', 'event')))),
  ],
  readMore: MDN('Web/API/KeyboardEvent/key', 'MDN: KeyboardEvent.key'),
  challenges: [
    task('easy', 'Tell me the key', {
      prompt: '`#key` shows the name of the last key that was pressed, anywhere on the page.',
      ...both(SHOW, `${find({ output: '#key' })}\n`, SHOW_JS),
      hint: 'A listener for `keydown` on `document`. The name is in `event.key`.',
      tests: [['The g', after([press('g')], text('#key', 'g'))], ['An arrow', after([press('g'), press('ArrowUp')], text('#key', 'ArrowUp'))]],
    }),
    task('easy', 'L is for light', {
      prompt: 'The key `l` turns the lamp on and off: `#lamp` says `On` or `Off`. No other key does anything.',
      ...both(LAMPS, `${find({ lamp: '#lamp' })}\n`, script(find({ lamp: '#lamp' }), on('document', 'keydown', 'if (event.key === "l") {\n  lamp.textContent = lamp.textContent === "Off" ? "On" : "Off"\n}', 'event'))),
      hint: 'First ask for the key. Then look at what the lamp says, and write the other word.',
      tests: [['On', after([press('l')], text('#lamp', 'On'))], ['Off again', after([press('l'), press('l')], text('#lamp', 'Off'))], ['The k doesn\'t matter', after([press('k')], text('#lamp', 'Off'))]],
    }),
    task('easy', 'Away with Escape', {
      prompt: 'The message `#box` can be closed with the button. Let the key `Escape` do it, too.',
      ...both('<div id="box">\n  <p>We are closed on Monday.</p>\n  <button id="close">Close</button>\n</div>', script(find({ box: '#box' }), listen('#close', 'box.hidden = true')) + '\n', script(find({ box: '#box' }), listen('#close', 'box.hidden = true'), on('document', 'keydown', 'if (event.key === "Escape") {\n  box.hidden = true\n}', 'event'))),
      hint: 'The key is called `"Escape"`.',
      tests: [['Escape', after([press('Escape')], exists('#box[hidden]'))], ['Not with every key', after([press('x')], count('#box[hidden]', 0))], ['The button still works', after([click('#close')], exists('#box[hidden]'))]],
    }),
    task('medium', 'Drive', {
      prompt: 'The right arrow moves the car 10 pixels to the right, and the left arrow 10 to the left. But it can\'t go further left than 0.',
      ...both(LANE, `${find({ car: '#car' })}\nlet x = 0\n`, DRIVE.replace('x = x - 10', 'x = Math.max(0, x - 10)'), LANE_CSS),
      hint: '`"ArrowRight"` and `"ArrowLeft"`. For the left one, `Math.max(0, x - 10)`.',
      tests: [['Three times right', after([press('ArrowRight'), press('ArrowRight'), press('ArrowRight')], style('#car', 'left', '30px'))], ['One back', after([press('ArrowRight'), press('ArrowRight'), press('ArrowLeft')], style('#car', 'left', '10px'))], ['Not out of the page', after([press('ArrowLeft'), press('ArrowRight')], style('#car', 'left', '10px'))]],
    }),
    task('medium', 'Any size', {
      prompt: 'This page only knows the small `y` and `n`. With Shift or Caps Lock, nothing happens. Repair it.',
      ...both('<p>Do you like cheese? Press y or n.</p>\n<p id="answer"></p>', script(find({ answer: '#answer' }), on('document', 'keydown', 'if (event.key === "y") {\n  answer.textContent = "Yes!"\n} else if (event.key === "n") {\n  answer.textContent = "No!"\n}', 'event')), script(find({ answer: '#answer' }), on('document', 'keydown', 'const key = event.key.toLowerCase()\nif (key === "y") {\n  answer.textContent = "Yes!"\n} else if (key === "n") {\n  answer.textContent = "No!"\n}', 'event'))),
      hint: '`event.key.toLowerCase()` makes a small letter of a capital one.',
      tests: [['Y', after([press('Y')], text('#answer', 'Yes!'))], ['n', after([press('n')], text('#answer', 'No!'))], ['N', after([press('y'), press('N')], text('#answer', 'No!'))]],
    }),
    task('medium', 'Enter adds it', {
      prompt: 'The button adds the word to the list. Let `Enter` **in the field** do the same. Write one function `add()` that both use.',
      ...both('<label for="word">Word</label>\n<input id="word">\n<button id="add">Add</button>\n<ul id="list"></ul>', script(find({ word: '#word', list: '#list' }), listen('#add', 'list.insertAdjacentHTML("beforeend", "<li></li>")\nlist.lastElementChild.textContent = word.value\nword.value = ""')), script(find({ word: '#word', list: '#list' }), 'function add() {\n  list.insertAdjacentHTML("beforeend", "<li></li>")\n  list.lastElementChild.textContent = word.value\n  word.value = ""\n}', 'document.querySelector("#add").addEventListener("click", add)', on('word', 'keydown', 'if (event.key === "Enter") {\n  add()\n}', 'event'))),
      hint: 'The listener for the key belongs on the field, and not on `document`. Otherwise, Enter on the button would add it twice.',
      tests: [['Enter', after([type('#word', 'Moon'), press('Enter')], text('#list li', 'Moon'))], ['The button', after([type('#word', 'Sun'), click('#add')], text('#list li', 'Sun'))], ['The field is empty', after([type('#word', 'Moon'), press('Enter'), press('Enter')], exists('#word[value=""]'))], ['Other keys add nothing', after([type('#word', 'Moon'), press('n')], count('#list li', 0))]],
    }),
    task('hard', 'Four directions', {
      prompt: 'The four arrow keys move the ghost through the room, 20 pixels at a time. It stays inside: `left` goes from 0 to 180, and `top` from 0 to 80.',
      ...both('<div id="room">\n  <div id="ghost">👻</div>\n</div>', `${find({ ghost: '#ghost' })}\nlet x = 0\nlet y = 0\n`, script(`${find({ ghost: '#ghost' })}\nlet x = 0\nlet y = 0`, on('document', 'keydown', 'if (event.key === "ArrowRight") x = x + 20\nif (event.key === "ArrowLeft") x = x - 20\nif (event.key === "ArrowDown") y = y + 20\nif (event.key === "ArrowUp") y = y - 20\nx = Math.max(0, Math.min(180, x))\ny = Math.max(0, Math.min(80, y))\nghost.style.left = `${x}px`\nghost.style.top = `${y}px`', 'event')), '#room {\n  position: relative;\n  width: 200px;\n  height: 100px;\n  background-color: midnightblue;\n}\n\n#ghost {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 20px;\n  height: 20px;\n  line-height: 20px;\n}'),
      hint: 'Down means that `y` gets bigger. Keep both numbers inside before you show them.',
      tests: [['Right and down', after([press('ArrowRight'), press('ArrowDown'), press('ArrowDown')], style('#ghost', 'top', '40px'))], ['It has moved to the right', after([press('ArrowRight'), press('ArrowDown'), press('ArrowDown')], style('#ghost', 'left', '20px'))], ['Not out at the top', after([press('ArrowUp'), press('ArrowDown')], style('#ghost', 'top', '20px'))], ['Not out at the bottom', after(Array(7).fill(press('ArrowDown')), style('#ghost', 'top', '80px'))]],
    }),
    task('hard', 'Not while I am writing', {
      prompt: 'On this page, the key `d` makes everything dark. But it also does that when somebody types a `d` into the field. Repair it: if the key comes from a field, nothing happens.',
      ...both('<label for="note">Note</label>\n<input id="note">\n<p>Press d for dark.</p>', on('document', 'keydown', 'if (event.key === "d") {\n  document.body.classList.toggle("dark")\n}', 'event'), on('document', 'keydown', 'if (event.target.matches("input, textarea")) {\n  return\n}\nif (event.key === "d") {\n  document.body.classList.toggle("dark")\n}', 'event'), '.dark {\n  background-color: black;\n  color: white;\n}'),
      hint: '`event.target` is the element with the focus. `event.target.matches("input, textarea")` says whether it is a field.',
      tests: [['In the page, it works', after([press('d')], exists('body.dark'))], ['In the field, it doesn\'t', after([click('#note'), press('d')], count('body.dark', 0))], ['After the field, it works again', after([click('#note'), press('d'), press('Tab'), press('d')], exists('body.dark'))]],
    }),
    task('expert', 'Guess the word', {
      prompt: 'The word is `cat`. The page shows one `_` for each letter that is missing: `_ _ _`. When somebody presses a letter of the word, it appears in all its places: `_ a _`. Every other **letter** makes `#wrong` one bigger, also if it is pressed twice. Keys such as `Shift` or `Enter` don\'t count. When everything is there, `#info` says `You win!`',
      ...both('<p id="word"></p>\n<p>Wrong: <span id="wrong">0</span></p>\n<p id="info"></p>', 'const secret = "cat"\nlet found = ""\nlet wrong = 0\n', script('const secret = "cat"\nlet found = ""\nlet wrong = 0', 'function draw() {\n  const letters = [...secret].map((letter) => (found.includes(letter) ? letter : "_"))\n  document.querySelector("#word").textContent = letters.join(" ")\n  document.querySelector("#wrong").textContent = wrong\n  if (!letters.includes("_")) {\n    document.querySelector("#info").textContent = "You win!"\n  }\n}', on('document', 'keydown', 'const key = event.key.toLowerCase()\nif (!/^[a-z]$/.test(key)) {\n  return\n}\nif (secret.includes(key)) {\n  found += key\n} else {\n  wrong = wrong + 1\n}\ndraw()', 'event'), 'draw()')),
      hint: '`[...secret]` makes a list of the letters. A single letter has `event.key.length === 1`, but so do digits. `/^[a-z]$/.test(key)` is `true` for one small letter only.',
      tests: [['Three gaps', text('#word', '_ _ _')], ['The a', after([press('a')], text('#word', '_ a _'))], ['A wrong letter', after([press('x'), press('x')], text('#wrong', '2'))], ['Shift doesn\'t count', after([press('Shift'), press('Enter'), press('7')], text('#wrong', '0'))], ['The whole word', after([press('t'), press('C'), press('a')], text('#info', 'You win!'))]],
    }),
    task('expert', 'The typing coach', {
      prompt: 'Write the whole page: a paragraph `#word` with a word of small letters, at least four long, and a paragraph `#info` that says `0 of 4` (or however long it is).\n\n- the right next letter makes the number one bigger\n- a wrong letter puts it back to 0\n- keys with long names, such as `Shift`, change nothing\n- after the last letter, `#info` says `Done!`',
      hint: 'A variable `at` counts the letters that are right. The next one is `word[at]`.',
      solution: live('<p id="word">snow</p>\n<p id="info">0 of 4</p>', script('const word = document.querySelector("#word").textContent\nconst info = document.querySelector("#info")\nlet at = 0', on('document', 'keydown', 'if (event.key.length > 1) {\n  return\n}\nif (event.key === word[at]) {\n  at = at + 1\n} else {\n  at = 0\n}\ninfo.textContent = at === word.length ? "Done!" : `${at} of ${word.length}`', 'event'))),
      tests: [['There is a word', exists('#word:not(:empty)')], ['It listens to keys', codeHas('keydown')], ['A wrong key gives 0', after([press('#')], exists('#info:not(:empty)'))], ['Shift is let through', codeHas('length|Shift|test\\(')], ['It can be done', codeHas('Done!')]],
    }),
  ],
  questions: [
    mc('What is `event.key` when somebody presses the Enter key?', ['`"Enter"`', '`"\\n"`', '`13`', '`"Return key"`'], 0, 'The keys without a sign of their own have names.', does('<p></p>', 'document.addEventListener("keydown", (event) => {\n  document.querySelector("p").textContent = event.key\n})', after([press('Enter')], text('p', 'Enter')))),
    mc('What is the name of the left arrow key?', ['`"ArrowLeft"`', '`"Left"`', '`"LeftArrow"`', '`"<"`'], 0, 'And so on: `"ArrowRight"`, `"ArrowUp"`, `"ArrowDown"`.'),
    mc('Somebody presses Shift and `a`. What is `event.key` for the letter?', ['The capital letter, `"A"`', 'The small letter, `"a"`', 'Both keys, `"Shift+a"`', 'Only `"Shift"`'], 0, 'With `toLowerCase()`, you get the small one. (Shift itself is a `keydown` of its own, before that.)'),
    mc('Your page should hear a key wherever the focus is. Where do you listen?', ['On `document`', 'On the first button', 'On every paragraph', 'On the `<style>`'], 0, 'Every key rises up to it.'),
    mc('What is `event.key` for the space bar?', ['A text with one space in it, `" "`', 'The word `"Space"`', 'An empty text', 'The number `32`'], 0, 'It is a letter like any other, only that you don\'t see it.'),
    mc('A key is held down. What happens?', ['`keydown` comes again and again', '`keydown` comes once, and `keyup` again and again', 'Nothing until it is let go', 'The page stops'], 0, '`event.repeat` is `true` from the second time on.'),
    mc('You want to react to everything that gets into a field. Which event is best?', ['`input`', '`keydown`', '`keyup`', '`click`'], 0, 'Text can also be pasted, spoken or filled in by the browser, without any key.'),
    mc('Which question is `true` when somebody is writing in a field?', ['`event.target.matches("input, textarea")`', '`event.key === "input"`', '`document.input`', '`event.type === "field"`'], 0, 'The target of a key is the element that has the focus.', does('<input><p></p>', 'document.addEventListener("keydown", (event) => {\n  document.querySelector("p").textContent = event.target.matches("input, textarea")\n})', after([click('input'), press('a')], text('p', 'true')))),
    qShort('Which event comes when a key is let go? Write only its name.', 'keyup', 'It comes once, however long the key was held.'),
  ],
})
