// Forms: Help while typing. Counters, formatting, strength, suggestions, waiting until somebody stops typing.
import { after, attribute, click, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, snippet, style, task, text, type, wait } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const TWEET = '<label for="words">Message</label>\n<textarea id="words" maxlength="50"></textarea>\n<p id="info">50 left</p>'
const PARTS = find({ words: '#words', info: '#info' })
const LEFT = on('words', 'input', 'info.textContent = `${50 - words.value.length} left`')
const SEARCH = '<label for="search">Search</label>\n<input id="search">\n<p id="info"></p>'
const LATER = script(`${find({ search: '#search', info: '#info' })}\nlet clock`, on('search', 'input', 'clearTimeout(clock)\nclock = setTimeout(() => {\n  info.textContent = `Searching for ${search.value}`\n}, 500)'))
const CITY = '<label for="city">City</label>\n<input id="city">\n<ul id="ideas"></ul>'
const CITIES = 'const cities = ["Lima", "Lisbon", "London", "Oslo", "Rome"]'

export default makeTopic({
  id: 'while_typing',
  title: 'Help while typing',
  paragraphs: [
    'A good form doesn\'t wait until the end. It helps while somebody is typing: how much space is left, is it long enough, did you mean this?',
    code(...LEFT.split('\n')),
    '**`input`** is the right event. It comes at each change, also when somebody pastes or dictates something.',
    '**Help, don\'t nag.** While somebody types, tell them how it is going: `3 more letters`. Keep the red messages for when they leave the field.',
    '**Wait for a pause.** Some things are too much work for each letter, for example a search. So start a clock at each letter, and stop the old one. Only when nobody types for half a second does it get through:',
    code(...LATER.split('\n').slice(-6)),
    'It is called **debounce**.',
    '**Tidy up with care.** You can change `field.value` while somebody types, for example to capital letters. But the cursor then jumps to the end. So it is better at `blur`, except for very short fields.',
    '**Suggestions** without any script: `<datalist>`. Your own list can do more, but it needs more work.',
  ],
  sandboxCode: live(TWEET, script(PARTS, LEFT)),
  sandboxSnippets: [
    snippet('Wait for a pause', live(SEARCH, LATER)),
    snippet('Suggestions from the browser', live('<label for="city">City</label>\n<input id="city" list="cities">\n<datalist id="cities"></datalist>', `${CITIES}\nfor (const name of cities) {\n  document.querySelector("#cities").append(new Option(name))\n}`)),
  ],
  readMore: MDN('Web/API/Element/input_event', 'MDN: input'),
  challenges: [
    task('easy', 'How much is left?', {
      prompt: 'The message may have 50 letters. While somebody types, `#info` says how many are left: `45 left`.',
      ...both(TWEET, `${PARTS}\n`, script(PARTS, LEFT)),
      hint: '`words.value.length` is how many there are.',
      tests: [['After Hello', after([type('#words', 'Hello')], text('#info', '45 left'))], ['Deleted', after([type('#words', 'Hello'), type('#words', '')], text('#info', '50 left'))]],
    }),
    task('easy', 'Three more', {
      prompt: 'A password needs 8 letters. While it is too short, `#info` says how many are missing: `3 more`. From 8 on, it says `Long enough`.',
      ...both('<label for="words">Password</label>\n<input id="words" type="password">\n<p id="info"></p>', `${PARTS}\n`, script(PARTS, on('words', 'input', 'const missing = 8 - words.value.length\ninfo.textContent = missing > 0 ? `${missing} more` : "Long enough"'))),
      hint: '`8 - words.value.length`. If that is above 0, some are missing.',
      tests: [['Five letters', after([type('#words', 'moons')], text('#info', '3 more'))], ['Eight', after([type('#words', 'moonrise')], text('#info', 'Long enough'))], ['More than eight', after([type('#words', 'moonrise at sea')], text('#info', 'Long enough'))]],
    }),
    task('easy', 'Capital letters', {
      prompt: 'The code is always written in capital letters, even if somebody types small ones. Change the value at each `input`.',
      ...both('<label for="code">Code</label>\n<input id="code">', `${find({ code: '#code' })}\n`, script(find({ code: '#code' }), on('code', 'input', 'code.value = code.value.toUpperCase()'))),
      hint: '`code.value = code.value.toUpperCase()`',
      tests: [['Small ones', after([type('#code', 'ab12')], exists('#code[value="AB12"]'))], ['Capital ones stay', after([type('#code', 'XY')], exists('#code[value="XY"]'))]],
    }),
    task('medium', 'It is getting tight', {
      prompt: 'If fewer than 10 letters are left, `#info` has the class `tight`. If somebody deletes something, the class goes away again. And there is no `maxlength` here: below 0, `#send` is disabled.',
      ...both('<label for="words">Message</label>\n<textarea id="words"></textarea>\n<p id="info">30 left</p>\n<button id="send">Send</button>', script(PARTS, on('words', 'input', 'const left = 30 - words.value.length\ninfo.textContent = `${left} left`')), script(PARTS, on('words', 'input', 'const left = 30 - words.value.length\ninfo.textContent = `${left} left`\ninfo.classList.toggle("tight", left < 10)\ndocument.querySelector("#send").disabled = left < 0')), '.tight {\n  color: firebrick;\n}'),
      hint: '`toggle("tight", left < 10)`, and `disabled = left < 0`.',
      tests: [['Enough space', after([type('#words', 'Hello')], count('.tight', 0))], ['Tight', after([type('#words', 'This is a longer message')], exists('#info.tight'))], ['Still fine to send', after([type('#words', 'This is a longer message')], count('#send[disabled]', 0))], ['Too long', after([type('#words', 'This message is much too long for this')], exists('#send[disabled]'))], ['Shorter again', after([type('#words', 'This message is much too long for this'), type('#words', 'Hi')], count('.tight, #send[disabled]', 0))]],
    }),
    task('medium', 'How strong is it?', {
      prompt: 'The password gets a point for each of these: at least 8 letters, a digit, a capital letter. `#bar` is as wide as the points: 0%, 33%, 66% or 100%.',
      ...both('<label for="words">Password</label>\n<input id="words" type="password">\n<div id="bar"></div>', `${find({ words: '#words', bar: '#bar' })}\n`, script(find({ words: '#words', bar: '#bar' }), on('words', 'input', 'let points = 0\nif (words.value.length >= 8) {\n  points = points + 1\n}\nif (/[0-9]/.test(words.value)) {\n  points = points + 1\n}\nif (/[A-Z]/.test(words.value)) {\n  points = points + 1\n}\nbar.style.width = ["0%", "33%", "66%", "100%"][points]')), '#bar {\n  width: 0;\n  height: 10px;\n  background-color: seagreen;\n}'),
      hint: '`/[0-9]/.test(text)` is `true` if there is a digit in it, and `/[A-Z]/.test(text)` the same for a capital letter.',
      tests: [['Only long', after([type('#words', 'moonrise')], style('#bar', 'width', '33%'))], ['A digit and a capital letter', after([type('#words', 'M4')], style('#bar', 'width', '66%'))], ['Everything', after([type('#words', 'Moonrise7')], style('#bar', 'width', '100%'))], ['Weak again', after([type('#words', 'Moonrise7'), type('#words', 'm')], style('#bar', 'width', '0%'))]],
    }),
    task('medium', 'Wait for a pause', {
      prompt: 'This search starts at every letter. Change it: it should only start when nobody has typed for 500 milliseconds. `#info` counts the searches.',
      ...both('<label for="search">Search</label>\n<input id="search">\n<p id="info">0</p>', script(`${find({ search: '#search', info: '#info' })}\nlet searches = 0`, on('search', 'input', 'searches = searches + 1\ninfo.textContent = searches')), script(`${find({ search: '#search', info: '#info' })}\nlet searches = 0\nlet clock`, on('search', 'input', 'clearTimeout(clock)\nclock = setTimeout(() => {\n  searches = searches + 1\n  info.textContent = searches\n}, 500)'))),
      hint: 'At each letter: `clearTimeout(clock)`, and then start a new clock.',
      tests: [['Not at once', after([type('#search', 'c')], text('#info', '0'))], ['One search for three letters', after([type('#search', 'c'), wait(200), type('#search', 'ca'), wait(200), type('#search', 'cat'), wait(600)], text('#info', '1'))], ['After a pause, another one', after([type('#search', 'cat'), wait(600), type('#search', 'cats'), wait(600)], text('#info', '2'))]],
    }),
    task('hard', 'Did you mean this?', {
      prompt: 'While somebody types, `#ideas` shows the cities that **start** with it, as buttons in `li`s. A click on one puts it into the field, and the ideas are gone. With an empty field, there are none. Capital letters don\'t matter.',
      ...both(CITY, `${find({ city: '#city', ideas: '#ideas' })}\n${CITIES}\n`, script(`${find({ city: '#city', ideas: '#ideas' })}\n${CITIES}`, on('city', 'input', 'const start = city.value.trim().toLowerCase()\nideas.replaceChildren()\nif (start === "") {\n  return\n}\nfor (const name of cities) {\n  if (name.toLowerCase().startsWith(start)) {\n    const button = document.createElement("button")\n    button.textContent = name\n    const item = document.createElement("li")\n    item.append(button)\n    ideas.append(item)\n  }\n}'), on('ideas', 'click', 'if (event.target.matches("button")) {\n  city.value = event.target.textContent\n  ideas.replaceChildren()\n}', 'event'))),
      hint: 'Empty the list first, each time. Then go through the cities. One listener on `ideas` is enough for the clicks.',
      tests: [['Two with li', after([type('#city', 'li')], count('#ideas button', 2))], ['Only one', after([type('#city', 'li'), type('#city', 'lis')], text('#ideas', 'Lisbon'))], ['Chosen', after([type('#city', 'o'), click('#ideas button')], exists('#city[value="Oslo"]'))], ['Then they are gone', after([type('#city', 'o'), click('#ideas button')], count('#ideas li', 0))], ['Empty', after([type('#city', 'o'), type('#city', '')], count('#ideas li', 0))]],
    }),
    task('hard', 'In groups of four', {
      prompt: 'A card number is easier to read in groups of four: when somebody leaves the field, `1234567812345678` becomes `1234 5678 1234 5678`. Everything that isn\'t a digit is taken out first. When they come back into the field, the spaces are gone, so that it is easy to change.',
      ...both('<label for="card">Card number (please not a real one!)</label>\n<input id="card">\n<button>Next</button>', `${find({ card: '#card' })}\n`, script(find({ card: '#card' }), on('card', 'blur', 'const digits = card.value.replace(/[^0-9]/g, "")\ncard.value = digits.replace(/(.{4})(?=.)/g, "$1 ")'), on('card', 'focus', 'card.value = card.value.replaceAll(" ", "")'))),
      hint: '`digits.match(/.{1,4}/g)` cuts it into parts of four (or `null` if it is empty). Then `join(" ")`.',
      tests: [['Four groups', after([type('#card', '1234567812345678'), press('Tab')], exists('#card[value="1234 5678 1234 5678"]'))], ['The last one is shorter', after([type('#card', '123456'), press('Tab')], exists('#card[value="1234 56"]'))], ['Only digits', after([type('#card', '12-34-ab-56'), press('Tab')], exists('#card[value="1234 56"]'))], ['Without spaces in the field', after([type('#card', '123456'), press('Tab'), click('#card')], exists('#card[value="123456"]'))], ['Empty stays empty', after([click('#card'), press('Tab')], exists('#card[value=""]'))]],
    }),
    task('expert', 'With the arrow keys', {
      prompt: 'The ideas are already there. Now with the keyboard: `ArrowDown` and `ArrowUp` choose an idea (it has the class `on`), and `Enter` takes it into the field and empties the list. After the last one, it goes on with the first, and the other way round. `Escape` empties the list, and nothing is chosen.',
      ...both(CITY, script(`${find({ city: '#city', ideas: '#ideas' })}\n${CITIES}`, on('city', 'input', 'const start = city.value.trim().toLowerCase()\nideas.replaceChildren()\nfor (const name of cities) {\n  if (start !== "" && name.toLowerCase().startsWith(start)) {\n    const item = document.createElement("li")\n    item.textContent = name\n    ideas.append(item)\n  }\n}')) + '\n', script(`${find({ city: '#city', ideas: '#ideas' })}\n${CITIES}`, on('city', 'input', 'const start = city.value.trim().toLowerCase()\nideas.replaceChildren()\nfor (const name of cities) {\n  if (start !== "" && name.toLowerCase().startsWith(start)) {\n    const item = document.createElement("li")\n    item.textContent = name\n    ideas.append(item)\n  }\n}'), on('city', 'keydown', 'const chosen = ideas.querySelector(".on")\nif (event.key === "Enter" && chosen) {\n  event.preventDefault()\n  city.value = chosen.textContent\n  ideas.replaceChildren()\n} else if (event.key === "Escape") {\n  ideas.replaceChildren()\n} else if (event.key === "ArrowDown" || event.key === "ArrowUp") {\n  event.preventDefault()\n  const down = event.key === "ArrowDown"\n  const next = (down ? chosen?.nextElementSibling : chosen?.previousElementSibling) ?? (down ? ideas.firstElementChild : ideas.lastElementChild)\n  chosen?.classList.remove("on")\n  next?.classList.add("on")\n}', 'event')), '.on {\n  background-color: gold;\n}'),
      hint: 'The chosen one is `ideas.querySelector(".on")`. Its neighbor is next, or, if there is none, the first or the last one: `?? ideas.firstElementChild`.',
      tests: [['The first', after([type('#city', 'l'), press('ArrowDown')], text('.on', 'Lima'))], ['The second', after([type('#city', 'l'), press('ArrowDown'), press('ArrowDown')], text('.on', 'Lisbon'))], ['From the top to the end', after([type('#city', 'l'), press('ArrowUp')], text('.on', 'London'))], ['Around', after([type('#city', 'l'), ...Array(4).fill(press('ArrowDown'))], text('.on', 'Lima'))], ['Enter', after([type('#city', 'l'), press('ArrowDown'), press('Enter')], exists('#city[value="Lima"]'))], ['Then the list is empty', after([type('#city', 'l'), press('ArrowDown'), press('Enter')], count('#ideas li', 0))], ['Escape', after([type('#city', 'l'), press('ArrowDown'), press('Escape')], exists('#city[value="l"]'))]],
    }),
    task('expert', 'The writing coach', {
      prompt: 'Write the whole page: a `textarea` `#text` with a label, and the elements `#words`, `#minutes` and `#saved`.\n\n- `#words` always says how many words there are: `0 words`, `1 word`, `2 words`. Several spaces in a row don\'t count as words\n- `#minutes` says how long it takes to read, at 100 words a minute, rounded up: `2 min`\n- one second after the last letter, `#saved` says `Saved`. As soon as somebody goes on typing, it is empty',
      hint: '`text.trim().split(/\\s+/)` cuts at all the spaces. But an empty text gives a list with one empty word. `filter(Boolean)` takes it out. `Math.ceil` rounds up.',
      solution: live('<label for="text">Your text</label>\n<textarea id="text"></textarea>\n<p><span id="words">0 words</span>, <span id="minutes">0 min</span></p>\n<p id="saved"></p>', script(`${find({ field: '#text', saved: '#saved' })}\nlet clock`, on('field', 'input', 'const many = field.value.split(/\\s+/).filter(Boolean).length\ndocument.querySelector("#words").textContent = many === 1 ? "1 word" : `${many} words`\ndocument.querySelector("#minutes").textContent = `${Math.ceil(many / 100)} min`\nsaved.textContent = ""\nclearTimeout(clock)\nclock = setTimeout(() => {\n  saved.textContent = "Saved"\n}, 1000)'))),
      tests: [['There is a label', exists('label')], ['Two words', after([type('#text', 'Hello world')], text('#words', '2 words'))], ['One word', after([type('#text', 'Hello ')], text('#words', '1 word'))], ['Many spaces', after([type('#text', '  a   b  ')], text('#words', '2 words'))], ['None', after([type('#text', 'a'), type('#text', '')], text('#words', '0 words'))], ['The time', after([type('#text', 'a '.repeat(101))], text('#minutes', '2 min'))], ['Saved', after([type('#text', 'a'), wait(1100)], text('#saved', 'Saved'))], ['Not yet', after([type('#text', 'a'), wait(1100), type('#text', 'ab'), wait(500)], text('#saved', ''))]],
    }),
  ],
  questions: [
    mc('Which event is best for help while typing?', ['`input`', '`change`', '`keyup`', '`submit`'], 0, 'It also comes when something is pasted.'),
    mc('What does debounce mean?', ['Wait until nothing has happened for a while', 'Do it twice, to be sure', 'Do it at every letter', 'Never do it'], 0, 'Each letter stops the old clock, and starts a new one.'),
    mc('Why is there a `clearTimeout` before each new `setTimeout`?', ['So that only the last clock gets through', 'Otherwise the clock doesn\'t start', 'To make it faster', 'To empty the field'], 0, 'Otherwise there would be one search for each letter, just later.'),
    mc('What is better while somebody is still typing?', ['`3 more letters`', '`Wrong!`', '`Error in field 2`', 'A window that has to be closed'], 0, 'It isn\'t wrong yet. It just isn\'t finished.'),
    mc('Your script changes `field.value` at every letter. What can be annoying?', ['The cursor jumps to the end', 'The field is locked', 'The color changes', 'The page is sent'], 0, 'If somebody corrects something in the middle, they are thrown out each time.'),
    mc('What does `/[0-9]/.test("ab3")` give?', ['`true`', '`3`', '`false`', '`null`'], 0, 'There is a digit somewhere in it.', gives('/[0-9]/.test("ab3")', 'true')),
    mc('What does `<datalist>` do?', ['It gives the browser suggestions for a field', 'It shows a list of data', 'It makes a table', 'It saves what was typed'], 0, 'The field names it in its attribute `list`.'),
    mc('`"a  b".split(/\\s+/)`. How many parts are there?', ['2', '3', '4', '1'], 0, '`\\s+` means one or more spaces, all together.', gives('"a  b".split(/\\s+/).length', '2')),
    qShort('Which function stops a clock that was started with `setTimeout`? Write only its name.', 'clearTimeout', 'It needs the value that `setTimeout` gave you.'),
  ],
})
