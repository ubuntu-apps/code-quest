// Events: Up through the page. Bubbling, target and currentTarget, stopPropagation, clicks outside.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, logged, makeTopic, mc, MDN, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const NEST = '<div id="house">\n  House\n  <div id="room">\n    Room\n    <button id="bed">Bed</button>\n  </div>\n</div>\n<p id="log"></p>'
const NEST_CSS = 'div {\n  padding: 15px;\n  border: 2px solid gray;\n}'
const LOG = `${find({ log: '#log' })}\nfor (const id of ["bed", "room", "house"]) {\n  document.querySelector(\`#\${id}\`).addEventListener("click", () => {\n    log.textContent += \`\${id} \`\n  })\n}`
const CARD = '<div class="card">\n  <h2>Holidays</h2>\n  <button class="heart">♡</button>\n</div>'
const MENU = '<button id="open">Menu</button>\n<div id="menu" hidden>\n  <button>Home</button>\n  <button>Shop</button>\n</div>\n<p>Some text</p>'
const DIALOG = '<div id="back">\n  <div id="box">\n    <p>Are you hungry?</p>\n    <button id="yes">Yes</button>\n  </div>\n</div>'
const DIALOG_CSS = '#back {\n  padding: 40px;\n  background-color: gray;\n}\n\n#box {\n  padding: 20px;\n  background-color: white;\n}'

export default makeTopic({
  id: 'bubbling',
  title: 'Up through the page',
  paragraphs: [
    'A button stands in a room, and the room in a house. If you click on the button, you have also clicked on the room and on the house. So all three hear about it, from the inside to the outside. It is like a bubble that rises in water, and that\'s why it is called **bubbling**:',
    code(...LOG.split('\n')),
    'A click on the bed writes `bed room house`. A click on the room writes `room house`.',
    '**Two elements in the event.** `event.target` is where the click was, deep inside. `event.currentTarget` is the element that is listening. With a listener on a button that has a `<b>` in it, the target may be the `<b>`!',
    '**Stop the bubble.** `event.stopPropagation()` keeps the event from rising further. A heart on a card needs that, if a click on the card opens it.',
    '**A better way, often:** let the event rise, and ask at the top where it came from. `if (event.target === back)` is only true for a click on the gray background, and not on the box in it.',
    '**Click outside.** A listener on `document` hears every click on the page. `menu.contains(event.target)` says whether it was inside the menu. If not, close it.',
    '**Almost all events rise.** `focus`, `blur`, `pointerenter` and `pointerleave` don\'t.',
  ],
  sandboxCode: live(NEST, LOG, NEST_CSS),
  sandboxSnippets: [
    snippet('Target and currentTarget', live('<button id="save">Save <b>now</b></button>', 'document.querySelector("#save").addEventListener("click", (event) => {\n  console.log("clicked:", event.target)\n  console.log("listening:", event.currentTarget)\n})')),
    snippet('Close from outside', live(DIALOG, script(find({ back: '#back' }), on('back', 'click', 'if (event.target === back) {\n  back.hidden = true\n}', 'event')), DIALOG_CSS)),
  ],
  readMore: MDN('Learn_web_development/Core/Scripting/Event_bubbling', 'MDN: Event bubbling'),
  challenges: [
    task('easy', 'Who hears it?', {
      prompt: 'Don\'t add a listener to the button. The one on the **card** is enough to count its clicks, too. `#count` shows how often somebody has clicked anywhere on the card.',
      ...both('<div id="card">\n  <h2>Click me</h2>\n  <button>Or me</button>\n</div>\n<p id="count">0</p>', `${find({ card: '#card', output: '#count' })}\nlet clicks = 0\n`, script(`${find({ card: '#card', output: '#count' })}\nlet clicks = 0`, on('card', 'click', 'clicks = clicks + 1\noutput.textContent = clicks'))),
      hint: 'One listener on `card`. The click on the button rises up to it.',
      tests: [['A click on the heading', after([click('#card h2')], text('#count', '1'))], ['A click on the button', after([click('#card button')], text('#count', '1'))], ['Both', after([click('#card h2'), click('#card button')], text('#count', '2'))]],
    }),
    task('easy', 'Only the heart', {
      prompt: 'A click on the card opens it (class `open`). But a click on the heart should only fill the heart, and not open the card as well.',
      ...both(CARD, script(find({ card: '.card', heart: '.heart' }), on('card', 'click', 'card.classList.add("open")'), on('heart', 'click', 'heart.textContent = "♥"', 'event')), script(find({ card: '.card', heart: '.heart' }), on('card', 'click', 'card.classList.add("open")'), on('heart', 'click', 'event.stopPropagation()\nheart.textContent = "♥"', 'event')), '.card {\n  border: 2px solid gray;\n  padding: 10px;\n}\n\n.open {\n  background-color: lightyellow;\n}'),
      hint: '`event.stopPropagation()` in the listener of the heart.',
      tests: [['The heart is full', after([click('.heart')], text('.heart', '♥'))], ['The card stays closed', after([click('.heart')], count('.open', 0))], ['The heading opens it', after([click('.card h2')], exists('.card.open'))]],
    }),
    task('easy', 'The bold word', {
      prompt: 'If you click on the word `now`, `event.target` is the `<b>`, and it has no `data-do`. Repair the function with `event.currentTarget`.',
      ...both('<button data-do="save">Save <b>now</b></button>\n<p id="info"></p>', script('function act(event) {\n  document.querySelector("#info").textContent = event.target.dataset.do\n}', 'document.querySelector("button").addEventListener("click", act)'), script('function act(event) {\n  document.querySelector("#info").textContent = event.currentTarget.dataset.do\n}', 'document.querySelector("button").addEventListener("click", act)')),
      hint: '`currentTarget` is always the element with the listener.',
      tests: [['A click on the button', after([click('button')], text('#info', 'save'))], ['A click on the bold word', after([click('button b')], text('#info', 'save'))]],
    }),
    task('medium', 'From the inside out', {
      prompt: 'Make the way of the click visible. Each of the three elements adds its own `id` and a space to `#log`. After a click on the button, it says `bed room house`.',
      ...both(NEST, `${find({ log: '#log' })}\n`, LOG, NEST_CSS),
      hint: 'Three listeners, on `#bed`, `#room` and `#house`. The order comes by itself.',
      tests: [['From the bed', after([click('#bed')], text('#log', 'bed room house'))], ['From the room', after([click('#room', 5, 5)], text('#log', 'room house'))], ['From the house', after([click('#house', 5, 5)], text('#log', 'house'))]],
    }),
    task('medium', 'Close from outside', {
      prompt: 'A click on the gray background hides it, together with the box. A click **in** the box doesn\'t.',
      ...both(DIALOG, `${find({ back: '#back' })}\n`, script(find({ back: '#back' }), on('back', 'click', 'if (event.target === back) {\n  back.hidden = true\n}', 'event')), DIALOG_CSS),
      hint: 'The click in the box rises to the background, too. But then `event.target` isn\'t `back`.',
      tests: [['The background closes it', after([click('#back', 5, 5)], hidden('#back'))], ['The question doesn\'t', after([click('#box p')], shown('#box'))], ['The button doesn\'t', after([click('#yes')], shown('#box'))]],
    }),
    task('medium', 'Twice?', {
      prompt: 'One click on `Add` counts twice, because the button and the box around it both have a listener. Find the better solution: keep only one of them.',
      ...both('<div id="box">\n  <button id="add">Add</button>\n</div>\n<p id="sum">0</p>', script(`${find({ sum: '#sum' })}\nlet total = 0`, 'function add() {\n  total = total + 1\n  sum.textContent = total\n}', 'document.querySelector("#add").addEventListener("click", add)\ndocument.querySelector("#box").addEventListener("click", add)'), script(`${find({ sum: '#sum' })}\nlet total = 0`, 'function add() {\n  total = total + 1\n  sum.textContent = total\n}', 'document.querySelector("#add").addEventListener("click", add)'), '#box {\n  padding: 20px;\n  background-color: lightblue;\n}'),
      hint: 'Only a click on the button should count, so take away the listener of the box.',
      tests: [['One click is 1', after([click('#add')], text('#sum', '1'))], ['Three clicks are 3', after(clicks('#add', 3), text('#sum', '3'))], ['The box alone doesn\'t count', after([click('#box', 5, 5)], text('#sum', '0'))]],
    }),
    task('hard', 'The menu closes', {
      prompt: 'The button `#open` opens the menu, and closes it again. And a click **anywhere else** on the page closes it, too, but not a click in the menu itself.',
      ...both(MENU, `${find({ open: '#open', menu: '#menu' })}\n`, script(find({ open: '#open', menu: '#menu' }), on('document', 'click', 'if (open.contains(event.target)) {\n  menu.hidden = !menu.hidden\n} else if (!menu.contains(event.target)) {\n  menu.hidden = true\n}', 'event'))),
      hint: 'One listener on `document` is enough. Was it the button? Then switch. Was it outside the menu? Then close. `menu.contains(event.target)` says whether it was inside.',
      tests: [['It opens', after([click('#open')], shown('#menu'))], ['The button closes it', after(clicks('#open', 2), hidden('#menu'))], ['A click on the text closes it', after([click('#open'), click('p')], hidden('#menu'))], ['A click in the menu doesn\'t', after([click('#open'), click('#menu button')], shown('#menu'))]],
    }),
    task('hard', 'Boxes in boxes', {
      prompt: 'A click on a box colors only **this** box, with the class `hit`, and not the ones around it. Only one box has the class at a time. All boxes share one loop.',
      ...both('<div class="box">\n  Large\n  <div class="box">\n    Medium\n    <div class="box">Small</div>\n  </div>\n</div>', '', each('.box', 'box', 'event.stopPropagation()\ndocument.querySelector(".hit")?.classList.remove("hit")\nbox.classList.add("hit")', 'click', 'event'), '.box {\n  padding: 15px;\n  border: 2px solid gray;\n  background-color: white;\n}\n\n.hit {\n  background-color: gold;\n}'),
      hint: 'Without a stop, the large box always wins, because it hears the click last.',
      tests: [['The small one', after([click('.box .box .box')], exists('.box .box .box.hit'))], ['Only the small one', after([click('.box .box .box')], count('.hit', 1))], ['The large one', after([click('.box', 5, 5)], exists('body > .box.hit, .box.hit > .box:not(.hit)'))], ['One at a time', after([click('.box .box .box'), click('.box', 5, 5)], count('.hit', 1))]],
    }),
    task('expert', 'Delete or open?', {
      prompt: 'One single listener, on the list `#mails`. Look at `event.target` to decide what to do:\n\n- a click on a button with the class `delete` hides its mail\n- a click anywhere else on a mail opens it: the mail has the class `open`\n- a click on the list itself, between the mails, does nothing',
      ...both('<ul id="mails">\n  <li class="mail"><b>Mom</b> Call me! <button class="delete">Delete</button></li>\n  <li class="mail"><b>Bank</b> Your bill <button class="delete">Delete</button></li>\n</ul>', 'const mails = document.querySelector("#mails")\n', script('const mails = document.querySelector("#mails")', on('mails', 'click', 'const mail = event.target.closest(".mail")\nif (!mail) {\n  return\n}\nif (event.target.closest(".delete")) {\n  mail.hidden = true\n} else {\n  mail.classList.add("open")\n}', 'event')), '#mails {\n  padding: 20px;\n  background-color: lightgray;\n}\n\n.mail {\n  padding: 10px;\n  background-color: white;\n}\n\n.open {\n  background-color: lightyellow;\n}'),
      hint: '`event.target.closest(".mail")` is the mail, or `null` if the click was beside them. Then ask the same with `.delete`.',
      tests: [['The bank is gone', after([click('.mail:nth-child(2) .delete')], hidden('.mail:nth-child(2)'))], ['It wasn\'t opened', after([click('.mail:nth-child(2) .delete')], count('.open', 0))], ['Mom\'s mail opens', after([click('.mail:nth-child(1)', 5, 5)], exists('.mail.open:nth-child(1)'))], ['On her name, too', after([click('.mail:nth-child(1) b')], exists('.mail.open:nth-child(1)'))], ['Beside the mails, nothing happens', after([click('#mails', 3, 3)], count('.open, .mail[hidden]', 0))]],
    }),
    task('expert', 'A question on top', {
      prompt: 'Write the whole page: a button `#ask`, and an element `#layer` that is hidden at first. In it there is an element `#box` with a question, and the buttons `#yes` and `#no`. A paragraph `#answer` is outside of the layer.\n\n- `#ask` shows the layer\n- `#yes` and `#no` write `Yes` or `No` into `#answer`, and hide the layer\n- a click on the layer beside the box hides it, without an answer\n- a click on the box itself does nothing\n\nGive the layer some padding, so that there is something beside the box.',
      hint: 'One listener on the layer: is the target the layer itself, or a button in it?',
      solution: live('<button id="ask">Ask me</button>\n<p id="answer"></p>\n<div id="layer" hidden>\n  <div id="box">\n    <p>Do you like snow?</p>\n    <button id="yes">Yes</button>\n    <button id="no">No</button>\n  </div>\n</div>', script(find({ layer: '#layer', answer: '#answer' }), listen('#ask', 'layer.hidden = false'), on('layer', 'click', 'const button = event.target.closest("button")\nif (button) {\n  answer.textContent = button.textContent\n}\nif (button || event.target === layer) {\n  layer.hidden = true\n}', 'event')), '#layer {\n  padding: 40px;\n  background-color: gray;\n}\n\n#box {\n  background-color: white;\n}'),
      tests: [['Hidden at first', hidden('#layer')], ['The button shows it', after([click('#ask')], shown('#layer #box'))], ['Yes', after([click('#ask'), click('#yes')], text('#answer', 'Yes'))], ['Then it is hidden', after([click('#ask'), click('#no')], hidden('#layer'))], ['Beside the box', after([click('#ask'), click('#layer', 4, 4)], hidden('#layer'))], ['On the box, nothing happens', after([click('#ask'), click('#box')], shown('#layer'))]],
    }),
  ],
  questions: [
    mc('A button is in a `div`, and both have a listener for `click`. You click the button. What runs?', ['First that of the button, then that of the `div`', 'Only that of the button', 'First that of the `div`, then that of the button', 'Only that of the `div`'], 0, 'The event rises from the inside to the outside.', does('<div><button>x</button></div><p></p>', 'const p = document.querySelector("p")\ndocument.querySelector("div").addEventListener("click", () => (p.textContent += "div"))\ndocument.querySelector("button").addEventListener("click", () => (p.textContent += "button "))', after([click('button')], text('p', 'button div')))),
    mc('What does `event.stopPropagation()` do?', ['The elements around don\'t hear of the event any more', 'The function stops at once', 'The browser doesn\'t follow a link', 'All listeners are deleted'], 0, 'Your own function runs on to its end.', does('<div><button>x</button></div><p>a</p>', 'document.querySelector("div").addEventListener("click", () => {\n  document.querySelector("p").textContent = "b"\n})\ndocument.querySelector("button").addEventListener("click", (event) => event.stopPropagation())', after([click('button')], text('p', 'a')))),
    mc('What is the difference between `target` and `currentTarget`?', ['`currentTarget` is the element that is listening', '`currentTarget` is always the page', '`target` is always a button', 'There is none'], 0, '`target` can be something deeper inside.', does('<button>x <b>y</b></button><p></p>', 'document.querySelector("button").addEventListener("click", (event) => {\n  document.querySelector("p").textContent = event.target.localName + event.currentTarget.localName\n})', after([click('b')], text('p', 'bbutton')))),
    mc('Which clicks does a listener on `document` hear?', ['All clicks on the page', 'Only clicks beside the elements', 'Only the first click', 'None'], 0, 'They all rise up to it, unless somebody stops them.'),
    mc('What does `menu.contains(event.target)` ask?', ['Whether the click was inside the menu', 'Whether the menu is open', 'Whether the menu has a button', 'Whether the menu was clicked twice'], 0, 'It is also `true` if the target is the menu itself.', does('<div><b>x</b></div><p></p>', 'const div = document.querySelector("div")\ndocument.querySelector("p").textContent = `${div.contains(document.querySelector("b"))} ${div.contains(div)}`', text('p', 'true true'))),
    mc('A box closes when you click its gray background. Which question is right?', ['`event.target === back`', '`event.type === back`', '`back.closest(event)`', '`event.target !== back`'], 0, 'For a click on something in the box, the target is another element.'),
    mc('Why does an event rise at all?', ['Whoever clicks a button has also clicked what is around it', 'It is a mistake in the browser', 'So that each click counts twice', 'Because pages are read from the bottom'], 0, 'It lets one listener look after everything inside. The next lesson is about that.'),
    mc('Which of these events doesn\'t rise?', ['`focus`', '`click`', '`input`', '`keydown`'], 0, 'For that, there is `focusin`, which does.'),
    qShort('What is it called when an event rises from element to element? One word, in English.', ['bubbling', 'bubble', 'event bubbling'], 'Like a bubble in water.'),
  ],
})
