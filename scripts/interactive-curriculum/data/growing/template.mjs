// Lists that grow: A pattern in the HTML. template, content, cloneNode, firstElementChild, importNode.
import { after, attribute, click, clicks, code, codeHas, codeHasNot, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const CARD = '<template id="card">\n  <article class="card">\n    <h3></h3>\n    <p></p>\n    <button class="away">Delete</button>\n  </article>\n</template>\n<section id="cards"></section>'
const COPY = 'const card = document.querySelector("#card").content.firstElementChild.cloneNode(true)'
const PEOPLE = 'const people = [\n  { name: "Ada", job: "Mathematician" },\n  { name: "Grace", job: "Admiral" },\n  { name: "Alan", job: "Runner" },\n]'
const LOOP = `for (const person of people) {\n  ${COPY}\n  card.querySelector("h3").textContent = person.name\n  card.querySelector("p").textContent = person.job\n  document.querySelector("#cards").append(card)\n}`
const ROW = '<label for="name">Name</label>\n<input id="name">\n<button id="add">Add</button>\n<ul id="list"></ul>\n<template id="row">\n  <li>\n    <span class="name"></span>\n    <button class="less" aria-label="Less">−</button>\n    <span class="many">1</span>\n    <button class="more" aria-label="More">+</button>\n  </li>\n</template>'
const COPY_ROW = 'const row = document.querySelector("#row").content.firstElementChild.cloneNode(true)'

export default makeTopic({
  id: 'template',
  title: 'A pattern in the HTML',
  paragraphs: [
    'A card with a title, a text and a button is a lot of work with `createElement`. It is easier if the pattern is in the HTML, where it can also be read easily:',
    code(...CARD.split('\n').slice(0, 7)),
    '**`<template>`** is never shown. It just waits there. Its pictures aren\'t loaded, and `querySelector` doesn\'t find what is in it.',
    '**Copy it.** `template.content` is what is in it. `firstElementChild` is the card, and `cloneNode(true)` makes a copy, with everything inside:',
    code(COPY),
    '**Fill the copy.** `card.querySelector("h3").textContent = …`. The copy isn\'t on the page yet, but you can already search in it.',
    '**Put it in,** with `append` as always.',
    '**`true` is important.** Without it, you only get the outer element, and it is empty.',
    '**Listeners aren\'t copied.** Give each copy its own, or use one listener on the element around them.',
    '**No `id` in the pattern.** Otherwise it would be on the page several times after that. Use classes.',
  ],
  sandboxCode: live(CARD, `${PEOPLE}\n\n${LOOP}`),
  sandboxSnippets: [
    snippet('A copy without true', live('<div id="box">Hello <b>you</b></div>', 'const box = document.querySelector("#box")\nconsole.log(box.cloneNode())\nconsole.log(box.cloneNode(true))')),
    snippet('A shopping list', live(ROW, script(find({ field: '#name', list: '#list' }), listen('#add', `${COPY_ROW}\nrow.querySelector(".name").textContent = field.value\nlist.append(row)`)))),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/template', 'MDN: template'),
  challenges: [
    task('easy', 'The first copy', {
      prompt: 'The copy has already been made. Fill its `h3` with `Ada`, and put it into `#cards`.',
      ...both(CARD, `${COPY}\n`, `${COPY}\ncard.querySelector("h3").textContent = "Ada"\ndocument.querySelector("#cards").append(card)`),
      hint: 'Search **in the card**: `card.querySelector("h3")`.',
      tests: [['There is a card', count('#cards .card', 1)], ['With the name', text('#cards h3', 'Ada')], ['With its button', count('#cards .away', 1)]],
    }),
    task('easy', 'Empty cards', {
      prompt: 'This page makes cards, but there is nothing in them. And the console complains, because there is no `h3`. One word is missing.',
      ...both(CARD, 'const pattern = document.querySelector("#card").content.firstElementChild\nconst card = pattern.cloneNode()\ncard.querySelector("h3").textContent = "Grace"\ndocument.querySelector("#cards").append(card)', 'const pattern = document.querySelector("#card").content.firstElementChild\nconst card = pattern.cloneNode(true)\ncard.querySelector("h3").textContent = "Grace"\ndocument.querySelector("#cards").append(card)'),
      hint: '`cloneNode(true)` also copies what is inside.',
      tests: [['The name', text('#cards .card h3', 'Grace')], ['Everything has come along', count('#cards .card button', 1)]],
    }),
    task('easy', 'Snow', {
      prompt: 'Each click on `#more` adds a copy of the snowflake to `#sky`.',
      ...both('<button id="more">Snow</button>\n<div id="sky"></div>\n<template id="flake">\n  <span class="flake">❄</span>\n</template>', '', listen('#more', 'const flake = document.querySelector("#flake").content.firstElementChild.cloneNode(true)\ndocument.querySelector("#sky").append(flake)')),
      hint: 'Make a **new** copy at each click, so inside of the listener.',
      tests: [['No snow at first', count('.flake', 0)], ['Three flakes', after(clicks('#more', 3), count('#sky .flake', 3))]],
    }),
    task('medium', 'One card for each', {
      prompt: 'Make a card for each person in `people`, with the name in the `h3` and the job in the `p`.',
      ...both(CARD, `${PEOPLE}\n`, `${PEOPLE}\n\n${LOOP}`),
      hint: 'In a loop: copy, fill, put in.',
      tests: [['Three cards', count('#cards .card', 3)], ['Grace', text('#cards .card:nth-child(2) h3', 'Grace')], ['Her job', text('#cards .card:nth-child(2) p', 'Admiral')], ['From the pattern', codeHas('cloneNode\\(true\\)')]],
    }),
    task('medium', 'Pictures from a pattern', {
      prompt: 'For each file in the list, add a figure to `#album`: the `img` gets the `src` (such as `cat.svg`) and the name as its `alt`, and the `figcaption` shows the name, too.',
      ...both('<section id="album"></section>\n<template id="photo">\n  <figure>\n    <img width="100">\n    <figcaption></figcaption>\n  </figure>\n</template>', 'const names = ["cat", "dog", "cake"]\n', 'const names = ["cat", "dog", "cake"]\n\nfor (const name of names) {\n  const figure = document.querySelector("#photo").content.firstElementChild.cloneNode(true)\n  figure.querySelector("img").src = `${name}.svg`\n  figure.querySelector("img").alt = name\n  figure.querySelector("figcaption").textContent = name\n  document.querySelector("#album").append(figure)\n}'),
      hint: '`` figure.querySelector("img").src = `${name}.svg` ``',
      tests: [['Three figures', count('#album figure', 3)], ['The dog', attribute('#album figure:nth-child(2) img', 'src', 'dog.svg')], ['Its alt', attribute('#album figure:nth-child(2) img', 'alt', 'dog')], ['The caption', text('#album figure:nth-child(3) figcaption', 'cake')]],
    }),
    task('medium', 'Delete works, too', {
      prompt: 'Each card has a button `.away` that doesn\'t do anything yet. Let it remove its card.',
      ...both(CARD, `${PEOPLE}\n\n${LOOP}\n`, `${PEOPLE}\n\n${LOOP}\n\n${listen('#cards', 'if (event.target.matches(".away")) {\n  event.target.closest(".card").remove()\n}', 'click', 'event')}`),
      hint: 'Either one listener on `#cards`, or one for each copy, in the loop.',
      tests: [['Three at first', count('#cards .card', 3)], ['Grace is gone', after([click('#cards .card:nth-child(2) .away')], text('#cards .card:nth-child(2) h3', 'Alan'))], ['Two are left', after([click('#cards .card:nth-child(2) .away')], count('#cards .card', 2))]],
    }),
    task('hard', 'More and less', {
      prompt: '`Add` puts a new row into the list, with the name from the field. In each row, `+` and `−` change the number `.many`. With `−` at 1, the whole row is removed.',
      ...both(ROW, `${find({ field: '#name', list: '#list' })}\n`, script(find({ field: '#name', list: '#list' }), listen('#add', `${COPY_ROW}\nrow.querySelector(".name").textContent = field.value\nlist.append(row)`), on('list', 'click', 'const row = event.target.closest("li")\nif (!event.target.matches("button")) {\n  return\n}\nconst many = row.querySelector(".many")\nconst number = Number(many.textContent) + (event.target.matches(".more") ? 1 : -1)\nif (number === 0) {\n  row.remove()\n} else {\n  many.textContent = number\n}', 'event'))),
      hint: 'One listener on the list. Which button was it? Then change the number in **its** row.',
      tests: [['A new row', after([type('#name', 'Tea'), click('#add')], text('#list .name', 'Tea'))], ['Three teas', after([type('#name', 'Tea'), click('#add'), ...clicks('#list .more', 2)], text('#list .many', '3'))], ['One less', after([type('#name', 'Tea'), click('#add'), ...clicks('#list .more', 2), click('#list .less')], text('#list .many', '2'))], ['Then none', after([type('#name', 'Tea'), click('#add'), click('#list .less')], count('#list li', 0))], ['Each row for itself', after([type('#name', 'Tea'), click('#add'), type('#name', 'Milk'), click('#add'), click('#list li:nth-child(2) .more')], text('#list li:nth-child(1) .many', '1'))]],
    }),
    task('hard', 'One more person', {
      prompt: 'The form asks for one guest. `#more` adds the same two fields once more, at the end of `#guests`. Each new block has the next number in its `legend`: `Guest 2`, `Guest 3`. The first block is made from the pattern, too, right when the page opens.',
      ...both('<form>\n  <div id="guests"></div>\n  <button type="button" id="more">One more</button>\n</form>\n<template id="guest">\n  <fieldset>\n    <legend></legend>\n    <label>Name <input name="name"></label>\n    <label>Age <input name="age" type="number"></label>\n  </fieldset>\n</template>', `${find({ guests: '#guests' })}\n`, script(find({ guests: '#guests' }), 'function add() {\n  const block = document.querySelector("#guest").content.firstElementChild.cloneNode(true)\n  block.querySelector("legend").textContent = `Guest ${guests.children.length + 1}`\n  guests.append(block)\n}', 'document.querySelector("#more").addEventListener("click", add)\nadd()')),
      hint: 'Write a function `add()`. The button calls it, and you call it once yourself. The next number is `guests.children.length + 1`.',
      tests: [['One at first', text('#guests legend', 'Guest 1')], ['The third one', after(clicks('#more', 2), text('#guests fieldset:nth-child(3) legend', 'Guest 3'))], ['New fields are empty', after([type('#guests input[name="name"]', 'Ann'), click('#more')], exists('#guests fieldset:nth-child(2) input[name="name"][value=""]'))], ['What was typed stays', after([type('#guests input[name="name"]', 'Ann'), click('#more')], exists('#guests fieldset:nth-child(1) input[value="Ann"]'))]],
    }),
    task('expert', 'Only one button more', {
      prompt: 'Each recipe has a button `.copy` that puts a copy of the **whole recipe** right after it, with everything that was typed into it. The title of the copy ends with ` (copy)`. The buttons in the copy work as well. Without a template this time: copy the recipe itself.',
      ...both('<section id="recipes">\n  <article class="recipe">\n    <h3>Soup</h3>\n    <label>Note <input class="note"></label>\n    <button class="copy">Copy</button>\n  </article>\n</section>', `${find({ recipes: '#recipes' })}\n`, script(find({ recipes: '#recipes' }), on('recipes', 'click', 'if (!event.target.matches(".copy")) {\n  return\n}\nconst recipe = event.target.closest(".recipe")\nconst copy = recipe.cloneNode(true)\ncopy.querySelector("h3").textContent += " (copy)"\ncopy.querySelector(".note").value = recipe.querySelector(".note").value\nrecipe.after(copy)', 'event'))),
      hint: '`cloneNode(true)` works for every element. To be sure about the field, set its `value` yourself. With one listener on `#recipes`, the new buttons work right away.',
      tests: [['Two recipes', after([click('.copy')], count('.recipe', 2))], ['The title', after([click('.copy')], text('.recipe:nth-child(2) h3', 'Soup (copy)'))], ['The note, too', after([type('.note', 'More salt'), click('.copy')], exists('.recipe:nth-child(2) .note[value="More salt"]'))], ['A copy of the copy', after([click('.copy'), click('.recipe:nth-child(2) .copy')], text('.recipe:nth-child(3) h3', 'Soup (copy) (copy)'))], ['The first one stays', after([click('.copy')], text('.recipe:nth-child(1) h3', 'Soup'))]],
    }),
    task('expert', 'The guest book', {
      prompt: 'Write the whole page: a form `#form` with the fields `#name` and `#words` (with labels) and a button, an element `#book`, and a `template` for an entry: an `article` with an `h3`, a `p`, and a button with the class `like` that says `0`.\n\n- sending the form puts a new entry at the **top** of the book\n- each click on `.like` makes its own number one bigger\n- whoever has no name is called `Somebody`',
      hint: '`prepend` for the top. The number on the button is a text: `Number(button.textContent) + 1`.',
      solution: live('<form id="form">\n  <label for="name">Name</label>\n  <input id="name">\n  <label for="words">Text</label>\n  <input id="words">\n  <button>Send</button>\n</form>\n<section id="book"></section>\n<template id="entry">\n  <article>\n    <h3></h3>\n    <p></p>\n    <button class="like">0</button>\n  </article>\n</template>', script(find({ field: '#name', words: '#words', book: '#book' }), listen('#form', 'event.preventDefault()\nconst entry = document.querySelector("#entry").content.firstElementChild.cloneNode(true)\nentry.querySelector("h3").textContent = field.value.trim() || "Somebody"\nentry.querySelector("p").textContent = words.value\nbook.prepend(entry)\nfield.value = ""\nwords.value = ""', 'submit', 'event'), on('book', 'click', 'if (event.target.matches(".like")) {\n  event.target.textContent = Number(event.target.textContent) + 1\n}', 'event'))),
      tests: [['There is a template', exists('template')], ['Two labels', exists('#form label ~ label')], ['An entry', after([type('#name', 'Ann'), type('#words', 'Nice!'), click('#form button')], text('#book article h3', 'Ann'))], ['The text', after([type('#name', 'Ann'), type('#words', 'Nice!'), click('#form button')], text('#book article p', 'Nice!'))], ['The newest is at the top', after([type('#name', 'Ann'), click('#form button'), type('#name', 'Bob'), click('#form button')], text('#book article:first-child h3', 'Bob'))], ['Two likes', after([type('#name', 'Ann'), click('#form button'), ...clicks('#book .like', 2)], text('#book .like', '2'))], ['Without a name', after([type('#name', ''), click('#form button')], text('#book h3', 'Somebody'))]],
    }),
  ],
  questions: [
    mc('What can be seen of a `<template>` on the page?', ['Nothing', 'Everything', 'Only its pictures', 'Only its first line'], 0, 'It is a pattern that waits for your script.', does('<template><p>a</p></template><b></b>', 'document.querySelector("b").textContent = String(document.querySelector("p"))', text('b', 'null'))),
    mc('What does `true` do in `cloneNode(true)`?', ['It also copies what is inside', 'It puts the copy on the page', 'It copies the listeners', 'It deletes the original'], 0, 'Without it, you get an empty element.', does('<div><b>a</b></div><p></p>', 'document.querySelector("p").textContent = document.querySelector("div").cloneNode().childNodes.length', text('p', '0'))),
    mc('Where do you find what is in a template?', ['In `template.content`', 'In `template.children`', 'In `template.textContent`', 'In `document.body`'], 0, '`children` of a template is empty.'),
    mc('The pattern has a button with a listener. Does the copy have it, too?', ['No, listeners aren\'t copied', 'Yes, always', 'Yes, with `true`', 'Only the first copy'], 0, 'One listener on the element around them solves that.', does('<button>a</button><p>0</p>', 'const button = document.querySelector("button")\nbutton.addEventListener("click", () => {\n  document.querySelector("p").textContent = "1"\n})\nbutton.replaceWith(button.cloneNode(true))', after([click('button')], text('p', '0')))),
    mc('Why should there be no `id` in the pattern?', ['After two copies, it would be there twice', 'A template can\'t have an `id`', 'It would be shown', 'It makes the page slow'], 0, 'An `id` belongs to one element only. Use classes.'),
    mc('In which order does it work?', ['Copy, fill, put in', 'Fill, put in, copy', 'Put in, copy, fill', 'Copy, put in, delete'], 0, 'If you fill the pattern itself, the next copies have the old text.'),
    mc('Can you search in a copy that isn\'t on the page yet?', ['Yes, with `card.querySelector`', 'No, never', 'Only with `document.querySelector`', 'Only by its `id`'], 0, '`document.querySelector` wouldn\'t find it.'),
    mc('What is good about a pattern in the HTML?', ['You can see how it is built', 'It needs no CSS', 'It works without a script', 'It is always shown first'], 0, 'And whoever changes the look doesn\'t have to touch the script.'),
    qShort('Which function copies an element? Write only its name.', 'cloneNode', 'With `true`, everything inside comes along.'),
  ],
})
