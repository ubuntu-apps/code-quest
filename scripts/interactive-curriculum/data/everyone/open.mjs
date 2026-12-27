// Pages for everyone: Open and closed. aria-expanded, aria-controls, a menu with Escape, details, only one open.
import { after, attribute, click, clicks, code, codeHas, codeHasNot, count, exists, focused, hidden, live, logged, makeTopic, mc, MDN, press, qShort, reload, saved, shown, snippet, store, style, task, text, type, wait } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const MENU = '<button id="menu" aria-expanded="false" aria-controls="links">Menu</button>\n<ul id="links" hidden>\n  <li><a href="#a" id="first">Home</a></li>\n  <li><a href="#b">Food</a></li>\n</ul>'

export default makeTopic({
  id: 'open_closed',
  title: 'Open or closed?',
  paragraphs: [
    'A button "Menu" opens a list. To the eye, it is clear: now there is something that wasn\'t there before. A screen reader only says "Menu, button", and nothing about whether it is open.',
    '**`aria-expanded` tells it:** `"true"` when the part belonging to it is open, otherwise `"false"`. It is on the **button**, not on the part.',
    code('<button aria-expanded="false" aria-controls="links">Menu</button>', '<ul id="links" hidden>…</ul>'),
    '`aria-controls` says with an `id` which part it is.',
    '**The part itself gets `hidden`.** Then it is gone for everybody: for the eye, the keyboard, and the screen reader. With only `opacity: 0`, people would walk through invisible links with `Tab`.',
    '**One truth:** change both at the same time, in one function, so that they always fit together.',
    '**Escape closes a menu,** and the focus goes back to the button that has opened it.',
    '**For simple cases, HTML has it ready:** `<details>` with a `<summary>` opens and closes, can be used with the keyboard, and tells how it is. Without a line of JavaScript.',
  ],
  sandboxCode: live(MENU, script(find({ button: '#menu', links: '#links' }), 'function open(isOpen) {\n  links.hidden = !isOpen\n  button.ariaExpanded = isOpen\n}', on('button', 'click', 'open(links.hidden)'), on('document', 'keydown', 'if (event.key === "Escape" && !links.hidden) {\n  open(false)\n  button.focus()\n}', 'event'))),
  sandboxSnippets: [
    snippet('Ready-made: details', live('<details>\n  <summary>What does it cost?</summary>\n  <p>Nothing.</p>\n</details>\n<p id="info"></p>', 'const details = document.querySelector("details")\ndetails.addEventListener("toggle", () => {\n  document.querySelector("#info").textContent = details.open ? "Open" : "Closed"\n})')),
  ],
  readMore: MDN('Web/Accessibility/ARIA/Reference/Attributes/aria-expanded', 'MDN: aria-expanded'),
  challenges: [
    task('easy', 'Say that it is open', {
      prompt: 'The button opens and closes the list. Set `aria-expanded` with each click, too: `"true"` when it is open, `"false"` when it is closed.',
      ...both('<button id="menu" aria-expanded="false">Menu</button>\n<ul id="links" hidden>\n  <li>Home</li>\n  <li>Food</li>\n</ul>', script(find({ button: '#menu', links: '#links' }), on('button', 'click', 'links.hidden = !links.hidden')), script(find({ button: '#menu', links: '#links' }), on('button', 'click', 'links.hidden = !links.hidden\nbutton.ariaExpanded = !links.hidden'))),
      hint: 'It is open if it is **not** `hidden`: `!links.hidden`.',
      tests: [['Open', after([click('#menu')], attribute('#menu', 'aria-expanded', 'true'))], ['Closed again', after(clicks('#menu', 2), attribute('#menu', 'aria-expanded', 'false'))], ['It still opens', after([click('#menu')], shown('#links'))]],
    }),
    task('easy', 'Really gone', {
      prompt: 'The list is only made invisible with `opacity`. With `Tab`, people walk through invisible links. Use `hidden` instead, also at the beginning.',
      starter: live('<button id="menu">Menu</button>\n<p id="links" class="gone"><a href="#a">Home</a> <a href="#b">Food</a></p>\n<button id="after">After it</button>', listen('#menu', 'document.querySelector("#links").classList.toggle("gone")'), '.gone {\n  opacity: 0;\n}'),
      solution: live('<button id="menu">Menu</button>\n<p id="links" hidden><a href="#a">Home</a> <a href="#b">Food</a></p>\n<button id="after">After it</button>', listen('#menu', 'const links = document.querySelector("#links")\nlinks.hidden = !links.hidden')),
      hint: '`hidden` in the HTML, and `links.hidden = !links.hidden` in the script.',
      tests: [['Tab jumps over it', after([press('Tab'), press('Tab')], focused('#after'))], ['Open', after([click('#menu')], shown('#links'))], ['Now it can be reached', after([click('#menu'), press('Tab')], focused('#links a'))]],
    }),
    task('easy', 'Without a script', {
      prompt: 'Build it with `<details>` and `<summary>`, without any JavaScript: the question `Do you deliver?` can always be seen, and the answer `Yes, on Fridays.` in a paragraph `#answer` only after a click.',
      starter: live('<p>Do you deliver?</p>\n<p id="answer">Yes, on Fridays.</p>', '// You don\'t need anything here.'),
      solution: live('<details>\n  <summary>Do you deliver?</summary>\n  <p id="answer">Yes, on Fridays.</p>\n</details>', '// You don\'t need anything here.'),
      hint: '`<details>` is around everything. In it, `<summary>` is what can always be seen.',
      tests: [['The question', text('details summary', 'Do you deliver?')], ['Closed', hidden('#answer')], ['Opened', after([click('summary')], shown('details #answer'))], ['With the keyboard', after([press('Tab'), press('Enter')], shown('details #answer'))]],
    }),
    task('medium', 'Escape', {
      prompt: 'The key `Escape` closes the menu if it is open, and the focus goes back to `#menu`. If it is closed, `Escape` does nothing, and the focus stays where it is.',
      ...both(`${MENU}\n<button id="other">Something else</button>`, script(find({ button: '#menu', links: '#links' }), 'function open(isOpen) {\n  links.hidden = !isOpen\n  button.ariaExpanded = isOpen\n}', on('button', 'click', 'open(links.hidden)')), script(find({ button: '#menu', links: '#links' }), 'function open(isOpen) {\n  links.hidden = !isOpen\n  button.ariaExpanded = isOpen\n}', on('button', 'click', 'open(links.hidden)'), on('document', 'keydown', 'if (event.key === "Escape" && !links.hidden) {\n  open(false)\n  button.focus()\n}', 'event'))),
      hint: 'Listen on `document`, and ask for `!links.hidden`.',
      tests: [['Closed', after([click('#menu'), press('Tab'), press('Escape')], hidden('#links'))], ['The focus is back', after([click('#menu'), press('Tab'), press('Escape')], focused('#menu'))], ['It says so', after([click('#menu'), press('Escape')], attribute('#menu', 'aria-expanded', 'false'))], ['If it is closed', after([click('#other'), press('Escape')], focused('#other'))]],
    }),
    task('medium', 'Click next to it', {
      prompt: 'If the menu is open, a click anywhere else closes it. A click **in** the menu doesn\'t. A click on the button works as before.',
      ...both(`<p id="text">Some text</p>\n${MENU}`, script(find({ button: '#menu', links: '#links' }), 'function open(isOpen) {\n  links.hidden = !isOpen\n  button.ariaExpanded = isOpen\n}', on('button', 'click', 'open(links.hidden)')), script(find({ button: '#menu', links: '#links' }), 'function open(isOpen) {\n  links.hidden = !isOpen\n  button.ariaExpanded = isOpen\n}', on('button', 'click', 'open(links.hidden)'), on('document', 'click', 'if (!event.target.closest("#menu, #links")) {\n  open(false)\n}', 'event'))),
      hint: '`event.target.closest("#menu, #links")` is `null` if the click was somewhere else.',
      tests: [['Next to it', after([click('#menu'), click('#text')], hidden('#links'))], ['It says so', after([click('#menu'), click('#text')], attribute('#menu', 'aria-expanded', 'false'))], ['In it', after([click('#menu'), click('#links li')], shown('#links'))], ['The button', after(clicks('#menu', 2), hidden('#links'))]],
    }),
    task('medium', 'More text', {
      prompt: '`#more` shows the rest of the text, and hides it again. It has `aria-expanded` and `aria-controls`. Its words are `Show more` and `Show less`.',
      starter: live('<p>The mill is 200 years old.</p>\n<p id="rest" hidden>It was built by two sisters.</p>\n<button id="more">Show more</button>', script(find({ more: '#more', rest: '#rest' })) + '\n'),
      solution: live('<p>The mill is 200 years old.</p>\n<p id="rest" hidden>It was built by two sisters.</p>\n<button id="more" aria-expanded="false" aria-controls="rest">Show more</button>', script(find({ more: '#more', rest: '#rest' }), on('more', 'click', 'rest.hidden = !rest.hidden\nmore.ariaExpanded = !rest.hidden\nmore.textContent = rest.hidden ? "Show more" : "Show less"'))),
      hint: '`aria-controls="rest"` and `aria-expanded="false"` can be in the HTML.',
      tests: [['What it belongs to', attribute('#more', 'aria-controls', 'rest')], ['Closed at first', attribute('#more', 'aria-expanded', 'false')], ['Open', after([click('#more')], shown('#rest'))], ['It says so', after([click('#more')], attribute('#more', 'aria-expanded', 'true'))], ['Less', after([click('#more')], text('#more', 'Show less'))], ['And more', after(clicks('#more', 2), text('#more', 'Show more'))]],
    }),
    task('hard', 'Only one at a time', {
      prompt: 'Each question has a button in its heading, and an answer. If one is opened, all the others close. A click on the open one closes it. `aria-expanded` always fits.',
      ...both('<h3><button aria-expanded="false" aria-controls="a1">When?</button></h3>\n<p id="a1" hidden>At noon.</p>\n<h3><button aria-expanded="false" aria-controls="a2">Where?</button></h3>\n<p id="a2" hidden>At the mill.</p>\n<h3><button aria-expanded="false" aria-controls="a3">Who?</button></h3>\n<p id="a3" hidden>Everybody.</p>', 'const buttons = document.querySelectorAll("h3 button")\n', script('const buttons = document.querySelectorAll("h3 button")', 'function openOnly(which) {\n  for (const button of buttons) {\n    const isOpen = button === which\n    button.ariaExpanded = isOpen\n    document.getElementById(button.getAttribute("aria-controls")).hidden = !isOpen\n  }\n}', 'for (const button of buttons) {\n  button.addEventListener("click", () => {\n    openOnly(button.ariaExpanded === "true" ? null : button)\n  })\n}')),
      hint: 'A function `openOnly(which)` goes through all the buttons. With `null`, none is open.',
      tests: [['Open', after([click('h3:nth-of-type(1) button')], shown('#a1'))], ['The other one closes', after([click('h3:nth-of-type(1) button'), click('h3:nth-of-type(2) button')], hidden('#a1'))], ['Only one says open', after([click('h3:nth-of-type(1) button'), click('h3:nth-of-type(3) button')], count('[aria-expanded="true"]', 1))], ['Closed by itself', after(clicks('h3:nth-of-type(2) button', 2), hidden('#a2'))], ['None is open', after(clicks('h3:nth-of-type(2) button', 2), count('[aria-expanded="false"]', 3))]],
    }),
    task('hard', 'Leave with Tab', {
      prompt: 'If somebody walks with `Tab` out of the open menu, it should close, without moving the focus. As long as the focus is on the button or in the list, it stays open. The menu is in `#box`.',
      ...both(`<div id="box">\n  ${MENU.replaceAll('\n', '\n  ')}\n</div>\n<button id="other">Something else</button>`, script(find({ box: '#box', button: '#menu', links: '#links' }), 'function open(isOpen) {\n  links.hidden = !isOpen\n  button.ariaExpanded = isOpen\n}', on('button', 'click', 'open(links.hidden)')), script(find({ box: '#box', button: '#menu', links: '#links' }), 'function open(isOpen) {\n  links.hidden = !isOpen\n  button.ariaExpanded = isOpen\n}', on('button', 'click', 'open(links.hidden)'), on('box', 'focusout', 'if (event.relatedTarget && !box.contains(event.relatedTarget)) {\n  open(false)\n}', 'event'))),
      hint: '`focusout` bubbles. `event.relatedTarget` is where the focus goes. Ask with `box.contains(…)` whether that is still inside.',
      tests: [['Inside, it stays open', after([click('#menu'), press('Tab'), press('Tab')], shown('#links'))], ['Outside, it closes', after([click('#menu'), press('Tab'), press('Tab'), press('Tab')], hidden('#links'))], ['The focus goes on', after([click('#menu'), press('Tab'), press('Tab'), press('Tab')], focused('#other'))], ['It says so', after([click('#menu'), press('Tab'), press('Tab'), press('Tab')], attribute('#menu', 'aria-expanded', 'false'))]],
    }),
    task('expert', 'The tree', {
      prompt: 'Draw the folders as nested lists in `#tree`: a folder is an `li` with a button (its name) and a `ul` with what is in it. At first, all are closed: `aria-expanded="false"`, and the `ul` is `hidden`. Each button opens and closes only its own folder. A file is an `li` with only its name. `#all` opens all of them at once.',
      ...both('<button id="all">Open all</button>\n<ul id="tree"></ul>', script('const folders = [\n  { name: "Pictures", inside: [\n    { name: "Summer", inside: [{ name: "beach.svg" }] },\n    { name: "cat.svg" },\n  ] },\n  { name: "notes.txt" },\n]', 'function draw(things) {\n  return []\n}', 'document.querySelector("#tree").append(...draw(folders))'), script('const folders = [\n  { name: "Pictures", inside: [\n    { name: "Summer", inside: [{ name: "beach.svg" }] },\n    { name: "cat.svg" },\n  ] },\n  { name: "notes.txt" },\n]', 'function open(button, isOpen) {\n  button.ariaExpanded = isOpen\n  button.nextElementSibling.hidden = !isOpen\n}', 'function draw(things) {\n  return things.map(({ name, inside }) => {\n    const item = document.createElement("li")\n    if (!inside) {\n      item.textContent = name\n      return item\n    }\n    const button = document.createElement("button")\n    const list = document.createElement("ul")\n    button.textContent = name\n    list.append(...draw(inside))\n    item.append(button, list)\n    open(button, false)\n    button.addEventListener("click", () => open(button, list.hidden))\n    return item\n  })\n}', 'document.querySelector("#tree").append(...draw(folders))', listen('#all', 'document.querySelectorAll("#tree button").forEach((button) => open(button, true))'))),
      hint: '`draw` calls itself for what is inside: `list.append(...draw(inside))`.',
      tests: [['Two at the top', count('#tree > li', 2)], ['All closed', count('[aria-expanded="false"]', 2)], ['Nothing to see yet', hidden('#tree ul')], ['Open', after([click('#tree > li > button')], shown('#tree > li > ul'))], ['Only this one', after([click('#tree > li > button')], hidden('#tree ul ul'))], ['Deep inside', after([click('#all')], shown('#tree ul ul li'))], ['A file has no button', text('#tree > li:nth-child(2):not(:has(button))', 'notes.txt')], ['Closed again', after([click('#all'), click('#tree > li > button')], hidden('#tree > li > ul'))]],
    }),
    task('expert', 'The menu for the phone', {
      prompt: 'Write the whole page: a `nav` with the button `#menu` and the list `#links` with three links to parts of this page, and a `main` with these parts.\n\n- the button is called `Menu`, has `aria-expanded` and `aria-controls`, and shows `☰` or `✕` to see (so it needs `aria-label`)\n- `Escape` closes it, and the focus is back on `#menu`\n- a click next to it closes it\n- a click on one of the links closes it as well\n- when it opens, the focus stays on the button: `Tab` leads to the first link by itself',
      hint: 'One function `open(isOpen)` for everything, and one listener on `document` for the clicks.',
      solution: live('<nav>\n  <button id="menu" aria-label="Menu" aria-expanded="false" aria-controls="links">☰</button>\n  <ul id="links" hidden>\n    <li><a href="#food">Food</a></li>\n    <li><a href="#drinks">Drinks</a></li>\n    <li><a href="#way">How to find us</a></li>\n  </ul>\n</nav>\n<main>\n  <h1>The mill</h1>\n  <h2 id="food">Food</h2>\n  <h2 id="drinks">Drinks</h2>\n  <h2 id="way">How to find us</h2>\n</main>', script(find({ button: '#menu', links: '#links' }), 'function open(isOpen) {\n  links.hidden = !isOpen\n  button.ariaExpanded = isOpen\n  button.textContent = isOpen ? "✕" : "☰"\n}', on('document', 'click', 'if (event.target === button) {\n  open(links.hidden)\n} else if (event.target.closest("a") || !event.target.closest("#links")) {\n  open(false)\n}', 'event'), on('document', 'keydown', 'if (event.key === "Escape" && !links.hidden) {\n  open(false)\n  button.focus()\n}', 'event'))),
      tests: [['Its name', attribute('nav #menu', 'aria-label', 'Menu')], ['Belongs together', attribute('#menu', 'aria-controls', 'links')], ['Closed', hidden('#links')], ['Open', after([click('#menu')], shown('#links'))], ['To see', after([click('#menu')], text('#menu', '✕'))], ['Tab leads into it', after([click('#menu'), press('Tab')], focused('#links li:first-child a'))], ['Escape', after([click('#menu'), press('Tab'), press('Escape')], focused('#menu[aria-expanded="false"]'))], ['Next to it', after([click('#menu'), click('h1')], hidden('#links'))], ['A link', after([click('#menu'), click('#links a')], hidden('#links'))]],
    }),
  ],
  questions: [
    mc('Where does `aria-expanded` go?', ['On the button that opens it', 'On the part that opens', 'On the `body`', 'On every link in it'], 0, 'The button is what people reach first.'),
    mc('The menu is closed. What is `aria-expanded` then?', ['`"false"`', 'It is missing', '`"closed"`', '`"0"`'], 0, 'Without it, nobody knows that there is something to open.'),
    mc('Why isn\'t `opacity: 0` enough to close a menu?', ['The links in it can still be reached with `Tab`', 'It is too slow', 'It is still a little visible', 'It only works on phones'], 0, '`hidden` takes it away for everybody.'),
    mc('What does `Escape` do in an open menu?', ['It closes it, and the focus goes back to the button', 'It opens the next one', 'It deletes the menu', 'It leaves the page'], 0, 'That is what people expect.'),
    mc('Which element can open and close without JavaScript?', ['`<details>`', '`<div>`', '`<main>`', '`<open>`'], 0, 'With a `<summary>` in it.'),
    mc('What does `aria-controls="links"` say?', ['Which part the button opens: the one with this `id`', 'How many links there are', 'Who may press it', 'Where the link goes'], 0, 'It connects the button with the part.'),
    mc('What gives `event.target.closest("#links")`, if the click was outside of it?', ['`null`', '`false`', 'The `body`', 'An error'], 0, 'So you can find out whether somebody clicked next to it.', gives('document.querySelector("p").closest("#links")', 'null', '<p>Outside</p>')),
    mc('Why do you change `hidden` and `aria-expanded` in **one** function?', ['So that they always fit together', 'It is faster', 'HTML demands it', 'So that it opens slowly'], 0, 'Otherwise one is forgotten sooner or later.'),
    qShort('What is the element called that can always be seen in `<details>`? (Without the brackets)', ['summary', '<summary>'], 'A click on it opens the rest.'),
  ],
})
