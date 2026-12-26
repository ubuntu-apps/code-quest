// Lists that grow: Make something new. createElement, append, classes and notes on new elements.
import { after, attribute, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const LIST = '<label for="word">New</label>\n<input id="word">\n<button id="add">Add</button>\n<ul id="list">\n  <li>Bread</li>\n</ul>'
const PARTS = find({ word: '#word', list: '#list' })
const ADD = 'const item = document.createElement("li")\nitem.textContent = word.value\nlist.append(item)'

export default makeTopic({
  id: 'make_new',
  title: 'Make something new',
  paragraphs: [
    'So far, everything on the page was in the HTML already. But a list that people add to can\'t know its items in advance. Your script has to make them, in three steps:',
    code(...ADD.split('\n')),
    '**1. Make it.** `document.createElement("li")` gives you a new, empty element. Nobody can see it yet: it isn\'t on the page.',
    '**2. Fill it.** It is an element like any other. You can give it `textContent`, classes, notes, an `id`, and listeners.',
    '**3. Put it in.** `list.append(item)` puts it into the list, at the end. Now it can be seen.',
    '**Safe.** With `textContent`, whatever somebody types stays text. So this way is better than `innerHTML` for things that come from people.',
    '**More than one.** `item.append("Bread ", button)` takes several things at once: elements, and also plain text.',
    '**Don\'t forget step 3.** An element that was made but not put in is the most common mistake here. There is no error. There is just nothing to see.',
  ],
  sandboxCode: live(LIST, script(PARTS, listen('#add', ADD))),
  sandboxSnippets: [
    snippet('With a class and a note', live('<ul id="list"></ul>', 'const item = document.createElement("li")\nitem.textContent = "Milk"\nitem.classList.add("cold")\nitem.dataset.price = 2\ndocument.querySelector("#list").append(item)\nconsole.log(item)', '.cold {\n  color: steelblue;\n}')),
    snippet('Something in something', live('<div id="box"></div>', 'const card = document.createElement("article")\nconst title = document.createElement("h2")\ntitle.textContent = "Tomato soup"\nconst text = document.createElement("p")\ntext.textContent = "With basil"\ncard.append(title, text)\ndocument.querySelector("#box").append(card)')),
  ],
  readMore: MDN('Web/API/Document/createElement', 'MDN: createElement'),
  challenges: [
    task('easy', 'Put it in', {
      prompt: 'The new item has been made and filled, but nobody can see it. One line is missing.',
      ...both('<ul id="list">\n  <li>Bread</li>\n</ul>', 'const item = document.createElement("li")\nitem.textContent = "Milk"\n', 'const item = document.createElement("li")\nitem.textContent = "Milk"\ndocument.querySelector("#list").append(item)'),
      hint: '`….append(item)` on the list.',
      tests: [['Two items', count('#list li', 2)], ['The milk is at the end', text('#list li:nth-child(2)', 'Milk')]],
    }),
    task('easy', 'What somebody types', {
      prompt: 'A click on `Add` puts what is in the field at the end of the list, as a new `li`.',
      ...both(LIST, script(PARTS, listen('#add', '')), script(PARTS, listen('#add', ADD))),
      hint: 'Make an `li`, give it `word.value` as its text, and append it to `list`.',
      tests: [['Milk', after([type('#word', 'Milk'), click('#add')], text('#list li:nth-child(2)', 'Milk'))], ['Bread is still there', after([type('#word', 'Milk'), click('#add')], text('#list li:nth-child(1)', 'Bread'))], ['Only text', after([type('#word', '<b>x</b>'), click('#add')], count('#list b', 0))]],
    }),
    task('easy', 'With a class', {
      prompt: 'Each click on `#rain` adds a `div` with the class `drop` to `#sky`. It has no text.',
      ...both('<button id="rain">Rain</button>\n<div id="sky"></div>', `${find({ sky: '#sky' })}\n`, script(find({ sky: '#sky' }), listen('#rain', 'const drop = document.createElement("div")\ndrop.classList.add("drop")\nsky.append(drop)')), '#sky {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 5px;\n}\n\n.drop {\n  width: 10px;\n  height: 20px;\n  background-color: steelblue;\n}'),
      hint: '`drop.classList.add("drop")`, before or after it goes into the sky.',
      tests: [['No rain at first', count('.drop', 0)], ['Three drops', after(clicks('#rain', 3), count('#sky > div.drop', 3))]],
    }),
    task('medium', 'Empty again, and not empty', {
      prompt: 'Two improvements for the list: after adding, the field is empty and has the focus. And if there is nothing in the field (or only spaces), nothing is added.',
      ...both(LIST, script(PARTS, listen('#add', ADD)), script(PARTS, listen('#add', `if (word.value.trim() === "") {\n  return\n}\n${ADD}\nword.value = ""\nword.focus()`))),
      hint: 'First ask, and leave with `return`. At the end, `word.value = ""` and `word.focus()`.',
      tests: [['It is added', after([type('#word', 'Milk'), click('#add')], count('#list li', 2))], ['The field is empty', after([type('#word', 'Milk'), click('#add')], exists('#word[value=""]'))], ['It has the focus', after([type('#word', 'Milk'), click('#add')], exists('#word[data-cq-focus]'))], ['Nothing isn\'t added', after([type('#word', '  '), click('#add')], count('#list li', 1))]],
    }),
    task('medium', 'A picture', {
      prompt: 'Each click on an animal adds its picture to `#zoo`: an `img` with the right `src` (`cat.svg` or `dog.svg`), with the text of the button as its `alt`, and `width` 80.',
      ...both('<button data-file="cat.svg">A cat</button>\n<button data-file="dog.svg">A dog</button>\n<div id="zoo"></div>', '', 'for (const button of document.querySelectorAll("button")) {\n  button.addEventListener("click", () => {\n    const picture = document.createElement("img")\n    picture.src = button.dataset.file\n    picture.alt = button.textContent\n    picture.width = 80\n    document.querySelector("#zoo").append(picture)\n  })\n}'),
      hint: 'A new element has all its properties: `picture.src`, `picture.alt` and `picture.width`.',
      tests: [['The dog', after([click('[data-file="dog.svg"]')], attribute('#zoo img', 'src', 'dog.svg'))], ['It has an alt', after([click('[data-file="dog.svg"]')], attribute('#zoo img', 'alt', 'A dog'))], ['Its width', after([click('[data-file="cat.svg"]')], attribute('#zoo img', 'width', '80'))], ['Three pictures', after([...clicks('[data-file="cat.svg"]', 2), click('[data-file="dog.svg"]')], count('#zoo img', 3))]],
    }),
    task('medium', 'Two parts', {
      prompt: 'Each new item has two parts: the name in a `<b>`, and behind it the price as plain text: `<li><b>Milk</b>, $2</li>`.',
      ...both('<label for="name">What?</label>\n<input id="name">\n<label for="price">How much?</label>\n<input id="price" type="number">\n<button id="add">Add</button>\n<ul id="list"></ul>', `${find({ name: '#name', price: '#price', list: '#list' }).replace('const name', 'const field')}\n`, script(find({ name: '#name', price: '#price', list: '#list' }).replace('const name', 'const field'), listen('#add', 'const item = document.createElement("li")\nconst bold = document.createElement("b")\nbold.textContent = field.value\nitem.append(bold, `, $${price.value}`)\nlist.append(item)'))),
      hint: '`` item.append(bold, `, $${price.value}`) `` takes an element and a text.',
      tests: [['The whole line', after([type('#name', 'Milk'), type('#price', '2'), click('#add')], text('#list li', 'Milk, $2'))], ['The name is bold', after([type('#name', 'Milk'), type('#price', '2'), click('#add')], text('#list li b', 'Milk'))], ['Only text', after([type('#name', '<i>x</i>'), type('#price', '2'), click('#add')], count('#list i', 0))]],
    }),
    task('hard', 'Its own button', {
      prompt: 'Each new item also gets a button `Like`. A click on it writes `♥` behind the button, in its own item only: `Milk Like♥♥`. The new button gets its listener right where it is made.',
      ...both(LIST, `${PARTS}\n`, script(PARTS, listen('#add', 'const item = document.createElement("li")\nconst button = document.createElement("button")\nbutton.textContent = "Like"\nbutton.addEventListener("click", () => {\n  item.append("♥")\n})\nitem.append(`${word.value} `, button)\nlist.append(item)'))),
      hint: 'Inside of the listener for `Add`, you know the new `item` and the new `button`. So `button.addEventListener("click", …)` fits in there.',
      tests: [['There is a button', after([type('#word', 'Milk'), click('#add')], text('#list li:nth-child(2) button', 'Like'))], ['Two hearts', after([type('#word', 'Milk'), click('#add'), ...clicks('#list li:nth-child(2) button', 2)], text('#list li:nth-child(2)', 'Milk Like♥♥'))], ['Only in its item', after([type('#word', 'Milk'), click('#add'), type('#word', 'Tea'), click('#add'), click('#list li:nth-child(2) button')], text('#list li:nth-child(3)', 'Tea Like'))]],
    }),
    task('hard', 'A whole card', {
      prompt: 'A click on `#add` builds a card in `#cards`: an `article` with an `h3` (from `#title`) and a `p` (from `#words`), in this order. If the title is empty, it says `Untitled`.',
      ...both('<label for="title">Title</label>\n<input id="title">\n<label for="words">Text</label>\n<textarea id="words"></textarea>\n<button id="add">Add</button>\n<section id="cards"></section>', `${find({ title: '#title', words: '#words', cards: '#cards' })}\n`, script(find({ title: '#title', words: '#words', cards: '#cards' }), listen('#add', 'const card = document.createElement("article")\nconst heading = document.createElement("h3")\nheading.textContent = title.value.trim() || "Untitled"\nconst paragraph = document.createElement("p")\nparagraph.textContent = words.value\ncard.append(heading, paragraph)\ncards.append(card)'))),
      hint: 'Make three elements. Put the heading and the paragraph into the card, and the card into `#cards`. `title.value.trim() || "Untitled"` takes the second one if the first is empty.',
      tests: [['The title', after([type('#title', 'Rome'), type('#words', 'Sunny'), click('#add')], text('#cards article h3', 'Rome'))], ['The text comes after it', after([type('#title', 'Rome'), type('#words', 'Sunny'), click('#add')], text('#cards article h3 + p', 'Sunny'))], ['Without a title', after([type('#words', 'Sunny'), click('#add')], text('#cards h3', 'Untitled'))], ['Two cards', after(clicks('#add', 2), count('#cards > article', 2))]],
    }),
    task('expert', 'One function that builds', {
      prompt: 'Write a function `make(tag, text, className)` that gives back a new element with this text, and with the class if there is one. Then use it to build the business card in `#card`: an `h2` with `Ada Lovelace`, a `p` with the class `job` and the text `Mathematician`, and a `p` without a class: `London`.',
      ...both('<div id="card"></div>', 'function make(tag, text, className) {\n  \n}\n', 'function make(tag, text, className) {\n  const element = document.createElement(tag)\n  element.textContent = text\n  if (className) {\n    element.classList.add(className)\n  }\n  return element\n}\n\ndocument.querySelector("#card").append(\n  make("h2", "Ada Lovelace"),\n  make("p", "Mathematician", "job"),\n  make("p", "London"),\n)'),
      hint: 'At the end of the function: `return element`. `append` can take all three at once.',
      tests: [['The name', text('#card h2', 'Ada Lovelace')], ['The job', text('#card h2 + p.job', 'Mathematician')], ['The town', text('#card .job + p', 'London')], ['It has no class', exists('#card .job + p:not([class])')], ['The function is used', codeHas('make\\([\\s\\S]*make\\([\\s\\S]*make\\([\\s\\S]*make\\(')]],
    }),
    task('expert', 'The chat', {
      prompt: 'Write the whole page: a form `#form` with a field `#message` (with a label) and a button, and an element `#chat`.\n\n- sending the form adds a paragraph with the class `me` and the text of the message\n- right after it comes the answer, a paragraph with the class `bot`: `You said 5 letters` (with the right number)\n- the field is empty then, and an empty message does nothing',
      hint: 'Don\'t forget `event.preventDefault()`. Make both paragraphs, and append them together.',
      solution: live('<div id="chat"></div>\n<form id="form">\n  <label for="message">Message</label>\n  <input id="message">\n  <button>Send</button>\n</form>', script(find({ chat: '#chat', message: '#message' }), 'function say(who, words) {\n  const paragraph = document.createElement("p")\n  paragraph.classList.add(who)\n  paragraph.textContent = words\n  chat.append(paragraph)\n}', listen('#form', 'event.preventDefault()\nconst words = message.value.trim()\nif (words === "") {\n  return\n}\nsay("me", words)\nsay("bot", `You said ${words.length} letters`)\nmessage.value = ""', 'submit', 'event')), '.me {\n  text-align: right;\n}\n\n.bot {\n  color: seagreen;\n}'),
      tests: [['There is a label', exists('#form label')], ['My message', after([type('#message', 'Hello'), click('#form button')], text('#chat .me', 'Hello'))], ['The answer comes after it', after([type('#message', 'Hello'), click('#form button')], text('#chat .me + .bot', 'You said 5 letters'))], ['The field is empty', after([type('#message', 'Hello'), click('#form button')], exists('#message[value=""]'))], ['Nothing to say', after([click('#form button')], count('#chat p', 0))], ['Two messages', after([type('#message', 'Hi'), click('#form button'), type('#message', 'Bye'), click('#form button')], count('#chat p', 4))]],
    }),
  ],
  questions: [
    mc('What does `document.createElement("li")` do?', ['It makes a new `li` that isn\'t on the page yet', 'It puts a new `li` at the end of the page', 'It finds the first `li`', 'It turns an element into an `li`'], 0, 'You still have to fill it, and to put it in.', does('<ul></ul>', 'document.createElement("li")', count('li', 0))),
    mc('An element has been made and filled, but nobody sees it, and there is no error. What was forgotten?', ['To put it in, with `append`', 'To give it a class', 'To give it an `id`', 'To load the page again'], 0, 'That happens to everybody.'),
    mc('Where does `list.append(item)` put the item?', ['At the end of the list', 'At the start of the list', 'After the list', 'In place of the first item'], 0, 'Inside of the list, behind everything that is there.', does('<ul><li>a</li></ul>', 'const item = document.createElement("li")\nitem.textContent = "b"\ndocument.querySelector("ul").append(item)', text('li:last-child', 'b'))),
    mc('Why is `item.textContent = word.value` better than `innerHTML` here?', ['What people type stays text', 'It is shorter', 'It adds a line break', '`innerHTML` doesn\'t work for new elements'], 0, 'Nobody can bring in HTML of their own.'),
    mc('What can `append` take?', ['Elements and texts, also several at once', 'Only one element', 'Only texts', 'Only the name of a tag'], 0, '`item.append("Bread ", button)`', does('<p></p>', 'const bold = document.createElement("b")\nbold.textContent = "c"\ndocument.querySelector("p").append("a", bold, "d")', text('p', 'acd'))),
    mc('When can you give a new element a listener?', ['Right after it has been made', 'Only when it is on the page', 'Only after a click', 'Never'], 0, 'It is an element like any other.'),
    mc('`list.append("<b>Milk</b>")`. What can be seen?', ['The text with its angle brackets', 'The word Milk in bold', 'Nothing', 'An error'], 0, 'A text stays a text.', does('<p></p>', 'document.querySelector("p").append("<b>Milk</b>")', text('p', '<b>Milk</b>'))),
    mc('What does `return element` do at the end of a function that builds?', ['It gives the element to whoever called the function', 'It puts it on the page', 'It deletes it', 'It shows it in the console'], 0, 'Then you can append it where you like.'),
    qShort('Which function puts an element into another one, at the end? Write only its name.', ['append', 'appendChild'], '`appendChild` is the older one. It only takes one element.'),
  ],
})
