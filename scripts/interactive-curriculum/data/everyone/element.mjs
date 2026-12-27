// Pages for everyone: The right element. A button instead of a div, what the browser does by itself, links and buttons, aria-pressed, disabled.
import { after, attribute, click, clicks, code, codeHas, codeHasNot, count, exists, focused, hidden, live, logged, makeTopic, mc, MDN, press, qShort, reload, saved, shown, snippet, store, style, task, text, type, wait } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

export default makeTopic({
  id: 'right_element',
  title: 'The right element',
  paragraphs: [
    'With a click listener, everything can become a button, even a `div`. With the mouse, it works. But try it with the keyboard: `Tab` jumps over it, `Enter` does nothing, and a screen reader only says "Save", not that you can press it.',
    '**A real `button` can do all of that by itself:** it can be reached with `Tab`, it hears `Enter` and the space bar, it shows where you are, and it can be `disabled`.',
    code('<div class="button">Save</div>     <!-- no -->', '<button class="button">Save</button> <!-- yes -->'),
    '**If you don\'t like how it looks,** change it with CSS. That is much easier than building a button anew.',
    '**Link or button?** A link goes **somewhere**: another page, another place. A button **does** something: it saves, opens, counts.',
    '**A button that is on or off,** such as "Bold", gets `aria-pressed`: `"true"` or `"false"`. Its name stays the same then.',
    '**Never take the outline away.** The frame around a button shows people with a keyboard where they are. Who removes it with `outline: none` has to give something better, with `:focus-visible`.',
    'And that is the first rule of all: **if there is an element for it, take that one.** `aria-…` is only for what HTML doesn\'t have.',
  ],
  sandboxCode: live('<div class="box" id="false">Not a real one</div>\n<button class="box" id="real">A real one</button>\n<p>Press Tab, then Enter: <b id="info"></b></p>', each('.box', 'one', 'document.querySelector("#info").textContent = one.textContent'), '.box {\n  display: inline-block;\n  padding: 8px 14px;\n  border: 1px solid gray;\n  background-color: lavender;\n  color: black;\n  font: inherit;\n}'),
  sandboxSnippets: [
    snippet('Bold: on or off', live('<button id="bold" aria-pressed="false">Bold</button>\n<p id="words">Some words</p>', listen('#bold', 'const button = document.querySelector("#bold")\nconst on = button.getAttribute("aria-pressed") !== "true"\nbutton.setAttribute("aria-pressed", on)\ndocument.querySelector("#words").style.fontWeight = on ? "bold" : "normal"'), '[aria-pressed="true"] {\n  background-color: gold;\n}')),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/button', 'MDN: button'),
  challenges: [
    task('easy', 'A real button', {
      prompt: '`#save` is a `div`. Turn it into a real `button`, so that it can be reached with `Tab` and pressed with `Enter`. The script stays as it is.',
      starter: live('<div id="save">Save</div>\n<p id="info"></p>', listen('#save', 'document.querySelector("#info").textContent = "Saved"')),
      solution: live('<button id="save">Save</button>\n<p id="info"></p>', listen('#save', 'document.querySelector("#info").textContent = "Saved"')),
      hint: 'Only change the HTML: `<button id="save">Save</button>`.',
      tests: [['With the mouse', after([click('#save')], text('#info', 'Saved'))], ['With the keyboard', after([press('Tab'), press('Enter')], text('#info', 'Saved'))], ['With the space bar', after([press('Tab'), press(' ')], text('#info', 'Saved'))]],
    }),
    task('easy', 'Built with a script', {
      prompt: 'The script builds three colors to choose from, but as `span`. Build buttons instead.',
      ...both('<div id="colors"></div>\n<p id="info"></p>', 'for (const color of ["red", "green", "blue"]) {\n  const one = document.createElement("span")\n  one.textContent = color\n  one.addEventListener("click", () => {\n    document.querySelector("#info").textContent = color\n  })\n  document.querySelector("#colors").append(one, " ")\n}', 'for (const color of ["red", "green", "blue"]) {\n  const one = document.createElement("button")\n  one.textContent = color\n  one.addEventListener("click", () => {\n    document.querySelector("#info").textContent = color\n  })\n  document.querySelector("#colors").append(one, " ")\n}'),
      hint: 'One word in `createElement` is enough.',
      tests: [['Three buttons', count('#colors button', 3)], ['The second one, by keyboard', after([press('Tab'), press('Tab'), press('Enter')], text('#info', 'green'))]],
    }),
    task('easy', 'On or off', {
      prompt: 'A click on `#mute` switches `aria-pressed` between `"false"` and `"true"`. The text always stays `Mute`.',
      ...both('<button id="mute" aria-pressed="false">Mute</button>', 'const button = document.querySelector("#mute")\n', script('const button = document.querySelector("#mute")', on('button', 'click', 'const isOn = button.getAttribute("aria-pressed") === "true"\nbutton.setAttribute("aria-pressed", !isOn)')), '[aria-pressed="true"] {\n  background-color: gold;\n}'),
      hint: 'Attributes are always texts: compare with `"true"`, not with `true`.',
      tests: [['On', after([click('#mute')], attribute('#mute', 'aria-pressed', 'true'))], ['Off', after(clicks('#mute', 2), attribute('#mute', 'aria-pressed', 'false'))], ['The same name', after([click('#mute')], text('#mute', 'Mute'))]],
    }),
    task('medium', 'Link or button?', {
      prompt: 'On this page, both are mixed up. `#more` shows the text `#box`: it does something, so it has to be a button. `#help` goes to the part `#questions` of the page: it goes somewhere, so it has to be a link, and needs no script.',
      starter: live('<a id="more" href="#">Show more</a>\n<p id="box" hidden>Here is more.</p>\n<button id="help">To the questions</button>\n<h2 id="questions">Questions</h2>', script(listen('#more', 'event.preventDefault()\ndocument.querySelector("#box").hidden = false', 'click', 'event'), listen('#help', 'location.href = "#questions"'))),
      solution: live('<button id="more">Show more</button>\n<p id="box" hidden>Here is more.</p>\n<a id="help" href="#questions">To the questions</a>\n<h2 id="questions">Questions</h2>', listen('#more', 'document.querySelector("#box").hidden = false')),
      hint: 'Then you don\'t need `preventDefault` any more either.',
      tests: [['A button', exists('button#more')], ['It shows more', after([click('#more')], shown('#box'))], ['A link', attribute('a#help', 'href', '#questions')], ['No script for it', codeHasNot('location')]],
    }),
    task('medium', 'Where am I?', {
      prompt: 'Somebody has taken the outline away, "because it is ugly". Now nobody with a keyboard knows where they are. Take the rule out, and give buttons with `:focus-visible` an `outline` of `3px solid darkorange`.',
      starter: live('<button>One</button>\n<button>Two</button>\n<button>Three</button>', 'document.querySelector("button").focus()', 'button {\n  outline: none;\n}'),
      solution: live('<button>One</button>\n<button>Two</button>\n<button>Three</button>', 'document.querySelector("button").focus()', 'button:focus-visible {\n  outline: 3px solid darkorange;\n}'),
      hint: '`:focus-visible` is only there when it helps: mostly with the keyboard, not after a click.',
      tests: [['Not taken away', codeHasNot('outline:\\s*(none|0)')], ['With focus-visible', codeHas(':focus-visible')], ['The outline', codeHas('outline:\\s*3px solid darkorange')]],
    }),
    task('medium', 'The whole card', {
      prompt: 'A click anywhere on the card opens it. For that, the whole `article` has a listener, but with the keyboard, nobody gets in. Put the heading\'s words into a button instead, which does it. A click on the rest of the card should still work, too, but each click only counts once.',
      starter: live('<article id="card">\n  <h2>The old mill</h2>\n  <p>A walk of two hours.</p>\n</article>\n<p>Opened: <b id="many">0</b></p>', script('let many = 0', listen('#card', 'many = many + 1\ndocument.querySelector("#many").textContent = many')), '#card {\n  border: 1px solid gray;\n  padding: 10px;\n}'),
      solution: live('<article id="card">\n  <h2><button>The old mill</button></h2>\n  <p>A walk of two hours.</p>\n</article>\n<p>Opened: <b id="many">0</b></p>', script('let many = 0', listen('#card', 'many = many + 1\ndocument.querySelector("#many").textContent = many')), '#card {\n  border: 1px solid gray;\n  padding: 10px;\n}\n\nh2 button {\n  border: 0;\n  background: none;\n  color: inherit;\n  font: inherit;\n}'),
      hint: 'The click of the button bubbles up to the card. So the button needs no listener of its own!',
      tests: [['A button in the heading', text('h2 button', 'The old mill')], ['With the keyboard', after([press('Tab'), press('Enter')], text('#many', '1'))], ['With the mouse', after([click('h2 button')], text('#many', '1'))], ['On the rest', after([click('#card p')], text('#many', '1'))]],
    }),
    task('hard', 'Build it anew after all', {
      prompt: 'Just to see how much a real button does: give the `div` everything it needs. `role="button"`, `tabindex="0"`, and it also hears the keys `Enter` and the space bar. The space bar mustn\'t scroll the page then. Any other key does nothing.',
      ...both('<div id="fake">Count</div>\n<p id="many">0</p>', script('const fake = document.querySelector("#fake")\nlet many = 0', 'function add() {\n  many = many + 1\n  document.querySelector("#many").textContent = many\n}', 'fake.addEventListener("click", add)'), script('const fake = document.querySelector("#fake")\nlet many = 0', 'function add() {\n  many = many + 1\n  document.querySelector("#many").textContent = many\n}', 'fake.role = "button"\nfake.tabIndex = 0\nfake.addEventListener("click", add)', on('fake', 'keydown', 'if (event.key === "Enter" || event.key === " ") {\n  event.preventDefault()\n  add()\n}', 'event'))),
      hint: '`event.preventDefault()` keeps the space bar from scrolling. And next time, take a real button.',
      tests: [['It says what it is', attribute('#fake', 'role', 'button')], ['Tab and Enter', after([press('Tab'), press('Enter')], text('#many', '1'))], ['The space bar', after([press('Tab'), press(' ')], text('#many', '1'))], ['The mouse', after([click('#fake')], text('#many', '1'))], ['Not every key', after([press('Tab'), press('a')], text('#many', '0'))], ['No scrolling', codeHas('preventDefault')]],
    }),
    task('hard', 'Why can\'t I press it?', {
      prompt: 'With `disabled`, a button can\'t even be reached with `Tab`, and nobody learns **why** it doesn\'t work. Use `aria-disabled` instead: `#send` always can be pressed, but as long as `#agree` isn\'t ticked, it has `aria-disabled="true"`, and a click only shows `Please tick the box first` in `#info`. When it is ticked, `aria-disabled` is `"false"`, and a click says `Sent`.',
      ...both('<label><input type="checkbox" id="agree"> I have read it</label>\n<button id="send" disabled>Send</button>\n<p id="info" role="status"></p>', script(find({ agree: '#agree', send: '#send', info: '#info' }), on('agree', 'change', 'send.disabled = !agree.checked'), on('send', 'click', 'info.textContent = "Sent"')), script(find({ agree: '#agree', send: '#send', info: '#info' }), 'function draw() {\n  send.setAttribute("aria-disabled", !agree.checked)\n}', 'agree.addEventListener("change", draw)', on('send', 'click', 'info.textContent = agree.checked ? "Sent" : "Please tick the box first"'), 'send.disabled = false\ndraw()'), '[aria-disabled="true"] {\n  opacity: 0.6;\n}'),
      hint: '`aria-disabled` only says it. What the click does is up to you. And don\'t forget to take `disabled` away.',
      tests: [['It says so', attribute('#send', 'aria-disabled', 'true')], ['It can be reached', after([press('Tab'), press('Tab')], focused('#send'))], ['It says why', after([click('#send')], text('#info', 'Please tick the box first'))], ['Ticked', after([click('#agree')], attribute('#send', 'aria-disabled', 'false'))], ['Sent', after([click('#agree'), click('#send')], text('#info', 'Sent'))], ['Taken back', after([...clicks('#agree', 2), click('#send')], text('#info', 'Please tick the box first'))]],
    }),
    task('expert', 'Repair the page', {
      prompt: 'Here, everything is a `div` or a `span`. Turn it into a page for everyone, without changing what it does:\n\n- `#title` is a heading `h1`\n- `#menu` is a `nav`, with two links in it to `#food` and `#drinks`\n- `#food` and `#drinks` are `section`\n- `#order` is a button, and each click counts\n- `#hot` is a button that is on or off, with `aria-pressed`, `"false"` at first',
      starter: live('<div id="title">Snack bar</div>\n<div id="menu"><span>Food</span> <span>Drinks</span></div>\n<div id="food">Soup</div>\n<div id="drinks">Tea</div>\n<div id="hot">Extra hot</div>\n<div id="order">Order</div>\n<p id="info">0 ordered</p>', script('let many = 0', listen('#order', 'many = many + 1\ndocument.querySelector("#info").textContent = `${many} ordered`'), listen('#hot', 'document.querySelector("#hot").classList.toggle("on")')), '.on {\n  background-color: orange;\n}'),
      solution: live('<h1 id="title">Snack bar</h1>\n<nav id="menu"><a href="#food">Food</a> <a href="#drinks">Drinks</a></nav>\n<section id="food">Soup</section>\n<section id="drinks">Tea</section>\n<button id="hot" aria-pressed="false">Extra hot</button>\n<button id="order">Order</button>\n<p id="info">0 ordered</p>', script('let many = 0', listen('#order', 'many = many + 1\ndocument.querySelector("#info").textContent = `${many} ordered`'), listen('#hot', 'const hot = document.querySelector("#hot")\nhot.setAttribute("aria-pressed", hot.getAttribute("aria-pressed") !== "true")')), '[aria-pressed="true"] {\n  background-color: orange;\n}'),
      hint: 'With `aria-pressed`, you don\'t need the class `on` any more: CSS can ask for `[aria-pressed="true"]`.',
      tests: [['The heading', text('h1#title', 'Snack bar')], ['The links', attribute('nav#menu a:nth-of-type(2)', 'href', '#drinks')], ['Sections', count('section', 2)], ['Ordered by keyboard', after([press('Tab'), press('Tab'), press('Tab'), press('Tab'), press('Enter')], text('#info', '1 ordered'))], ['Not hot', attribute('button#hot', 'aria-pressed', 'false')], ['Extra hot', after([click('#hot')], attribute('button#hot', 'aria-pressed', 'true'))], ['And not any more', after(clicks('#hot', 2), attribute('button#hot', 'aria-pressed', 'false'))]],
    }),
    task('expert', 'The toolbar', {
      prompt: 'Write the whole page: a `#words` (a paragraph with some text), and above it a `div` with `role="toolbar"` and an `aria-label`. In it are four real buttons:\n\n- `#bold`, `#italic` and `#large` switch the class with the same name on `#words`, and have `aria-pressed`\n- `#plain` takes all three away again; if none is on, it is `disabled`\n\nButtons that are on look different, and `:focus-visible` has an outline of its own.',
      hint: 'A list `["bold", "italic", "large"]`, one listener each, and a `draw()` that sets `aria-pressed` from `classList.contains(…)`.',
      solution: live('<div role="toolbar" aria-label="How it looks">\n  <button id="bold">Bold</button>\n  <button id="italic">Italic</button>\n  <button id="large">Large</button>\n  <button id="plain">Plain</button>\n</div>\n<p id="words">Once upon a time</p>', script('const kinds = ["bold", "italic", "large"]\nconst { classList } = document.querySelector("#words")', 'function draw() {\n  for (const kind of kinds) {\n    document.querySelector(`#${kind}`).setAttribute("aria-pressed", classList.contains(kind))\n  }\n  document.querySelector("#plain").disabled = !kinds.some((kind) => classList.contains(kind))\n}', 'for (const kind of kinds) {\n  document.querySelector(`#${kind}`).addEventListener("click", () => {\n    classList.toggle(kind)\n    draw()\n  })\n}', listen('#plain', 'classList.remove(...kinds)\ndraw()'), 'draw()'), '.bold {\n  font-weight: bold;\n}\n\n.italic {\n  font-style: italic;\n}\n\n.large {\n  font-size: 1.6em;\n}\n\n[aria-pressed="true"] {\n  background-color: gold;\n}\n\nbutton:focus-visible {\n  outline: 3px solid royalblue;\n}'),
      tests: [['A toolbar', exists('[role="toolbar"][aria-label] #bold')], ['All off', count('[aria-pressed="false"]', 3)], ['Bold', after([click('#bold')], style('#words', 'font-weight', '700'))], ['It says so', after([click('#bold')], attribute('#bold', 'aria-pressed', 'true'))], ['Two at once', after([click('#bold'), click('#italic')], count('[aria-pressed="true"]', 2))], ['Plain again', after([click('#bold'), click('#large'), click('#plain')], count('[aria-pressed="true"]', 0))], ['Nothing to undo', exists('#plain[disabled]')], ['Now there is', after([click('#large')], exists('#plain:not([disabled])'))], ['Where am I?', codeHas(':focus-visible')]],
    }),
  ],
  questions: [
    mc('What is missing in `<div onclick="save()">Save</div>`?', ['It can\'t be reached with the keyboard', 'The mouse doesn\'t work', 'The text can\'t be read', 'Nothing'], 0, 'And a screen reader doesn\'t know that it can be pressed.'),
    mc('Which keys press a real button?', ['`Enter` and the space bar', 'Only `Enter`', 'Every key', 'Only `Tab`'], 0, 'And you don\'t have to write a single line for it.'),
    mc('"To the contact page": link or button?', ['A link', 'A button', 'A `div`', 'Both at once'], 0, 'It goes somewhere.'),
    mc('"Add to basket": link or button?', ['A button', 'A link', 'A heading', 'A `span`'], 0, 'It does something.'),
    mc('What is `aria-pressed` for?', ['It says whether a button is on or off', 'It presses the button', 'It counts the clicks', 'It makes the button flat'], 0, 'Such as "Bold", "On" or "Mute".'),
    mc('What does `outline: none` do to people with a keyboard?', ['They no longer see where they are', 'Nothing', 'The keyboard gets faster', 'They can\'t type any more'], 0, 'So give them something better with `:focus-visible`.'),
    mc('You don\'t like how a button looks. What do you do?', ['Change it with CSS', 'Take a `div`', 'Use a picture', 'Leave it out'], 0, 'All the abilities stay.'),
    mc('What does `button.getAttribute("aria-pressed")` give, if it is on?', ['The text `"true"`', '`true`', '`1`', '`"on"`'], 0, 'Attributes are always texts.', gives('typeof document.querySelector("button").getAttribute("aria-pressed")', 'string', '<button aria-pressed="true">On</button>')),
    qShort('With which value of `tabindex` can an element be reached with `Tab`, in its normal place? `tabindex="___"`', '0', 'And with `-1`, only a script can get there.'),
  ],
})
