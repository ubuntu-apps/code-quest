// Events: No, thanks. preventDefault for links, forms, keys and right clicks, and shortcuts with Ctrl.
import { after, click, clicks, code, codeHas, codeHasNot, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const LINK = '<a id="more" href="#story">Read more</a>\n<p id="story" hidden>Once upon a time …</p>'
const LINK_JS = script(find({ story: '#story' }), listen('#more', 'event.preventDefault()\nstory.hidden = false', 'click', 'event'))
const FORM = '<form id="form">\n  <label for="name">Name</label>\n  <input id="name">\n  <button>Send</button>\n</form>\n<p id="info"></p>'
const EDITOR = '<label for="text">Letter</label>\n<textarea id="text">Dear Ada</textarea>\n<p id="info"></p>'
const SAVE = on('document', 'keydown', 'if ((event.ctrlKey || event.metaKey) && event.key === "s") {\n  event.preventDefault()\n  info.textContent = "Saved"\n}', 'event')

export default makeTopic({
  id: 'prevent',
  title: 'No, thanks',
  paragraphs: [
    'The browser does many things by itself: it follows links, sends forms, ticks checkboxes, and scrolls when you press the space bar. If you want to do something else instead, say no:',
    code(...LINK_JS.split('\n')),
    '**`event.preventDefault()`** means: don\'t do what you would normally do. Your own function runs on as usual.',
    '**Forms** are the most common case. Without it, the browser sends the form, and loads a new page. Then everything your script knows is gone.',
    '**Keys.** Arrow keys and the space bar scroll the page. In a game, that\'s in the way. So say no, but **only** for the keys that you use. Otherwise nobody can use Tab any more.',
    '**Shortcuts.** `event.ctrlKey` is `true` if Ctrl was held, `event.shiftKey` for Shift. On a Mac, people use the Command key instead, which is `event.metaKey`. So ask for both: `event.ctrlKey || event.metaKey`.',
    '**Two different things.** `preventDefault()` speaks to the **browser**, and `stopPropagation()` to the elements around. Neither does the other\'s work.',
    '**Be polite.** People expect that a link is a link. Don\'t take away what they know from everywhere else, such as copying or the right mouse button.',
  ],
  sandboxCode: live(LINK, LINK_JS),
  sandboxSnippets: [
    snippet('Your own form', live(FORM, script(find({ info: '#info' }), listen('#form', 'event.preventDefault()\ninfo.textContent = `Hello, ${document.querySelector("#name").value}!`', 'submit', 'event')))),
    snippet('Save with Ctrl and S', live(EDITOR, script(find({ info: '#info' }), SAVE))),
  ],
  readMore: MDN('Web/API/Event/preventDefault', 'MDN: preventDefault'),
  challenges: [
    task('easy', 'Stay here', {
      prompt: 'The form sends itself, and the greeting can\'t be seen. Say no to the browser.',
      ...both(FORM, script(find({ info: '#info' }), listen('#form', 'info.textContent = `Hello, ${document.querySelector("#name").value}!`', 'submit', 'event')), script(find({ info: '#info' }), listen('#form', 'event.preventDefault()\ninfo.textContent = `Hello, ${document.querySelector("#name").value}!`', 'submit', 'event'))),
      hint: 'The first line in the listener: `event.preventDefault()`.',
      tests: [['The greeting', after([type('#name', 'Ada'), click('button')], text('#info', 'Hello, Ada!'))], ['With Enter, too', after([type('#name', 'Bo'), press('Enter')], text('#info', 'Hello, Bo!'))], ['The browser stays', codeHas('preventDefault\\(\\)')]],
    }),
    task('easy', 'Read more', {
      prompt: 'A click on the link shows `#story`, but doesn\'t jump there.',
      ...both(LINK, `${find({ story: '#story' })}\n`, LINK_JS),
      hint: 'Two lines: say no to the browser, and show the story.',
      tests: [['Hidden at first', hidden('#story')], ['The click shows it', after([click('#more')], shown('#story'))], ['It doesn\'t jump', codeHas('preventDefault\\(\\)')]],
    }),
    task('easy', 'Never ticked', {
      prompt: 'This checkbox is for a joke: whoever clicks on it gets the answer `Nice try` in `#info`, and it stays empty.',
      ...both('<label><input type="checkbox" id="free"> Everything for free</label>\n<p id="info"></p>', '', listen('#free', 'event.preventDefault()\ndocument.querySelector("#info").textContent = "Nice try"', 'click', 'event')),
      hint: 'The tick is what the browser does by itself at a `click`.',
      tests: [['The answer', after([click('#free')], text('#info', 'Nice try'))], ['No tick', after([click('#free')], count('#free[checked]', 0))]],
    }),
    task('medium', 'Jump without scrolling', {
      prompt: 'The space bar makes the frog jump: `#jumps` counts. But the page scrolls as well. Say no, but **only** for the space bar: `Tab` still has to go to the button.',
      ...both('<p>🐸 <span id="jumps">0</span></p>\n<button id="help">Help</button>\n<p id="info"></p>', script(`${find({ output: '#jumps' })}\nlet jumps = 0`, on('document', 'keydown', 'if (event.key === " ") {\n  jumps = jumps + 1\n  output.textContent = jumps\n}', 'event'), listen('#help', 'document.querySelector("#info").textContent = "Press space"')), script(`${find({ output: '#jumps' })}\nlet jumps = 0`, on('document', 'keydown', 'if (event.key === " ") {\n  event.preventDefault()\n  jumps = jumps + 1\n  output.textContent = jumps\n}', 'event'), listen('#help', 'document.querySelector("#info").textContent = "Press space"'))),
      hint: 'Put `event.preventDefault()` **into** the `if`.',
      tests: [['It jumps', after([press(' '), press(' ')], text('#jumps', '2'))], ['The page doesn\'t scroll', codeHas('=== " "[^}]*preventDefault|preventDefault[^}]*jumps')], ['Tab and Enter still work', after([press('Tab'), press('Enter')], text('#info', 'Press space'))]],
    }),
    task('medium', 'Save with Ctrl and S', {
      prompt: 'Ctrl+S, or Command+S on a Mac, writes `Saved` into `#info`, and the browser doesn\'t open its own window. An `s` alone does nothing.',
      ...both(EDITOR, `${find({ info: '#info' })}\n`, script(find({ info: '#info' }), SAVE)),
      hint: '`if ((event.ctrlKey || event.metaKey) && event.key === "s")`',
      tests: [['Ctrl and S', after([press('Control+s')], text('#info', 'Saved'))], ['Only s', after([press('s')], text('#info', ''))], ['Ctrl and another letter', after([press('Control+c')], text('#info', ''))], ['On a Mac, too', codeHas('metaKey')], ['The browser stays quiet', codeHas('preventDefault')]],
    }),
    task('medium', 'Only digits', {
      prompt: 'The field should only take digits. `beforeinput` comes **before** something is written, and `event.data` is the new text (or `null` if something is deleted). Here a simpler way: at each `input`, take everything out that is no digit.',
      ...both('<label for="zip">Zip code</label>\n<input id="zip">', `${find({ zip: '#zip' })}\n`, script(find({ zip: '#zip' }), on('zip', 'input', 'zip.value = zip.value.replace(/[^0-9]/g, "")'))),
      hint: '`zip.value.replace(/[^0-9]/g, "")` is the text without everything that isn\'t a digit.',
      tests: [['Digits stay', after([type('#zip', '90210')], exists('#zip[value="90210"]'))], ['Letters don\'t', after([type('#zip', '9a0b2')], exists('#zip[value="902"]'))]],
    }),
    task('hard', 'Are you sure?', {
      prompt: 'The first click on a link with the class `away` doesn\'t follow it. Its text changes to `Really leave?` instead. The second click on the same link goes on as usual. All other links are left in peace.',
      ...both('<a class="away" href="#shop">To the shop</a>\n<a class="away" href="#blog">To the blog</a>\n<a href="#top">To the top</a>\n<p id="shop">The shop</p>', '', each('.away', 'link', 'if (link.textContent !== "Really leave?") {\n  event.preventDefault()\n  link.textContent = "Really leave?"\n}', 'click', 'event')),
      hint: 'The text of the link tells you whether it has already asked. Say no only the first time.',
      tests: [['It asks', after([click('.away')], text('.away', 'Really leave?'))], ['Only this link', after([click('.away')], text('.away:nth-of-type(2)', 'To the blog'))], ['The first time, it stays', after([click('.away')], count('#shop[data-cq-target]', 0))], ['The second time, it goes', after(clicks('.away', 2), exists('#shop[data-cq-target]'))]],
    }),
    task('hard', 'Your own menu', {
      prompt: 'A right click is called `contextmenu`. On the field `#map`, but nowhere else, it shows `#menu` instead of the menu of the browser. Because a phone or a keyboard may not have it, the button `#more` shows the same menu.',
      ...both('<div id="map">\n  <button id="more">More</button>\n</div>\n<ul id="menu" hidden>\n  <li>Bigger</li>\n  <li>Smaller</li>\n</ul>', `${find({ map: '#map', menu: '#menu' })}\n`, script(find({ map: '#map', menu: '#menu' }), 'function open() {\n  menu.hidden = false\n}', on('map', 'contextmenu', 'event.preventDefault()\nopen()', 'event'), 'document.querySelector("#more").addEventListener("click", open)'), '#map {\n  height: 100px;\n  background-color: lightgreen;\n}'),
      hint: 'One small function `open()`, and two listeners. Only the one for `contextmenu` says no to the browser.',
      tests: [['Hidden at first', hidden('#menu')], ['The button', after([click('#more')], shown('#menu'))], ['It listens to the right click', codeHas('contextmenu')], ['And says no', codeHas('preventDefault')], ['Not on the whole page', codeHasNot('document\\s*\\.\\s*addEventListener')]],
    }),
    task('expert', 'Three shortcuts', {
      prompt: 'The keys work for the whole page, but not while somebody is writing in the field:\n\n- `/` puts the focus into the field, and the `/` isn\'t written into it\n- `?` shows `#help`, and hides it again\n- `Escape` hides `#help`. In the field, it takes the focus away from it instead',
      ...both('<label for="search">Search</label>\n<input id="search">\n<p id="help" hidden>Press / to search.</p>', `${find({ search: '#search', help: '#help' })}\n`, script(find({ search: '#search', help: '#help' }), on('document', 'keydown', 'if (event.target === search) {\n  if (event.key === "Escape") {\n    search.blur()\n  }\n  return\n}\nif (event.key === "/") {\n  event.preventDefault()\n  search.focus()\n} else if (event.key === "?") {\n  help.hidden = !help.hidden\n} else if (event.key === "Escape") {\n  help.hidden = true\n}', 'event'))),
      hint: 'First deal with the field, and leave with `return`. `search.focus()` and `search.blur()` move the focus. If you don\'t say no, the browser writes the `/` into the field, because it has the focus by then.',
      tests: [['Into the field', after([press('/')], exists('#search[data-cq-focus]'))], ['Without the sign', codeHas('preventDefault')], ['The help', after([press('?')], shown('#help'))], ['Escape hides it', after([press('?'), press('Escape')], hidden('#help'))], ['In the field, ? is only a sign', after([click('#search'), press('?')], hidden('#help'))], ['Out of the field', after([press('/'), press('Escape')], count('#search[data-cq-focus]', 0))]],
    }),
    task('expert', 'The guest list', {
      prompt: 'Write the whole page: a form `#form` with a field `#guest` (with a label) and a button, a list `#guests`, and a paragraph `#info`.\n\n- sending the form adds the name to the list, as an `li`, and empties the field\n- an empty name isn\'t added, and `#info` says `Who is coming?`\n- the same name twice isn\'t added either, and `#info` says `Already on the list`\n- otherwise, `#info` is empty',
      hint: 'Work through the cases one after another, and leave with `return`. For the names, go through the `li`s and compare the text.',
      solution: live('<form id="form">\n  <label for="guest">Guest</label>\n  <input id="guest">\n  <button>Add</button>\n</form>\n<p id="info"></p>\n<ul id="guests"></ul>', script(find({ guest: '#guest', guests: '#guests', info: '#info' }), listen('#form', 'event.preventDefault()\nconst name = guest.value.trim()\nif (name === "") {\n  info.textContent = "Who is coming?"\n  return\n}\nfor (const item of guests.children) {\n  if (item.textContent === name) {\n    info.textContent = "Already on the list"\n    return\n  }\n}\ninfo.textContent = ""\nguests.insertAdjacentHTML("beforeend", "<li></li>")\nguests.lastElementChild.textContent = name\nguest.value = ""', 'submit', 'event'))),
      tests: [['There is a label', exists('#form label')], ['A guest', after([type('#guest', 'Ada'), click('#form button')], text('#guests li', 'Ada'))], ['With Enter, too', after([type('#guest', 'Ada'), press('Enter')], count('#guests li', 1))], ['The field is empty', after([type('#guest', 'Ada'), click('#form button')], exists('#guest[value=""]'))], ['Nobody', after([click('#form button')], text('#info', 'Who is coming?'))], ['Nobody isn\'t added', after([type('#guest', '  '), click('#form button')], count('#guests li', 0))], ['Twice', after([type('#guest', 'Ada'), press('Enter'), type('#guest', 'Ada'), press('Enter')], text('#info', 'Already on the list'))], ['The message goes away', after([click('#form button'), type('#guest', 'Bo'), press('Enter')], text('#info', ''))]],
    }),
  ],
  questions: [
    mc('What does `event.preventDefault()` say?', ['Browser, don\'t do what you normally do here', 'Stop this function', 'Don\'t tell the elements around', 'Never call this function again'], 0, 'Your function runs on to its end.', does('<a href="#x">a</a><p>0</p>', 'document.querySelector("a").addEventListener("click", (event) => {\n  event.preventDefault()\n  document.querySelector("p").textContent = "1"\n})', after([click('a')], text('p', '1')))),
    mc('A form is sent, and the browser loads a new page. What happens to your variables?', ['They are gone', 'They stay as they are', 'They are sent, too', 'They become 0'], 0, 'The new page starts from the beginning. That\'s why you say no first.'),
    mc('What does the browser do by itself at the space bar, if no field has the focus?', ['It scrolls down', 'It goes back', 'It closes the page', 'Nothing'], 0, 'In a game, you want to stop that.'),
    mc('Which question is `true` for Ctrl+K and also for Command+K on a Mac?', ['`(event.ctrlKey || event.metaKey) && event.key === "k"`', '`event.key === "Ctrl+K"`', '`event.ctrlKey && event.metaKey`', '`event.key === "k" || event.shiftKey`'], 0, 'One of the two helpers, **and** the letter.', does('<p></p>', 'document.addEventListener("keydown", (event) => {\n  document.querySelector("p").textContent = (event.ctrlKey || event.metaKey) && event.key === "k"\n})', after([press('Control+k')], text('p', 'true')))),
    mc('A page says `preventDefault()` for **every** key. What is bad about it?', ['Nobody can use Tab or write in a field any more', 'Nothing', 'The page gets darker', 'Only the mouse is slower'], 0, 'Say no only to the keys that you really use.'),
    mc('A click on a link in a card should not reach the card. What do you need?', ['`stopPropagation()`', '`preventDefault()`', 'Both of them always', '`return false`'], 0, '`preventDefault()` would only stop the browser from following the link.'),
    mc('What is a `contextmenu` event?', ['A right click, or a long press', 'A click on a menu', 'The first click on a page', 'Any click with Ctrl'], 0, 'Normally the browser then shows its own menu.'),
    mc('Is `event.shiftKey` a text or a yes or no?', ['Yes or no: `true` or `false`', 'A text, such as `"Shift"`', 'A number', 'The letter that was pressed'], 0, 'It says whether Shift was held at that moment.', does('<p></p>', 'document.addEventListener("keydown", (event) => {\n  document.querySelector("p").textContent = event.shiftKey\n})', after([press('Shift+a')], text('p', 'true')))),
    qShort('What do you write as the first line of a `submit` listener, so that the page isn\'t loaded anew?', ['event.preventDefault()', 'event.preventDefault();', 'e.preventDefault()'], 'With parentheses, because it is a function.'),
  ],
})
