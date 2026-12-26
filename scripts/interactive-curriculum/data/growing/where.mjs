// Lists that grow: Where does it go? prepend, append, before, after, and a place among the others.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const NEWS = '<button id="add">News</button>\n<ul id="news">\n  <li>We are open</li>\n</ul>'
const NEW = 'const item = document.createElement("li")'
const LINE = '<ul id="list">\n  <li>Bread</li>\n  <li id="milk">Milk</li>\n  <li>Tea</li>\n</ul>'
const STATIONS = '<ol id="trip">\n  <li>Berlin <button class="stop">Stop after this</button></li>\n  <li>Prague <button class="stop">Stop after this</button></li>\n  <li>Vienna <button class="stop">Stop after this</button></li>\n</ol>'
const POINTS = '<label for="points">Points</label>\n<input id="points" type="number">\n<button id="add">Add</button>\n<ol id="best">\n  <li>90</li>\n  <li>60</li>\n  <li>30</li>\n</ol>'

export default makeTopic({
  id: 'where_to',
  title: 'Where does it go?',
  paragraphs: [
    '`append` puts something at the end. But the newest message should be at the top, and a stop belongs between two others. There are four places:',
    code('list.prepend(item)   // in the list, at the start', 'list.append(item)    // in the list, at the end', 'milk.before(item)    // next to the milk, above it', 'milk.after(item)     // next to the milk, below it'),
    '**In or next to?** `prepend` and `append` put something **into** an element. `before` and `after` put it **next to** one, so that both have the same parent.',
    '**After the list** is not the same as **at the end of the list**. `list.after(item)` puts an `li` outside of the `ul`, and it doesn\'t belong there.',
    '**At the right place.** To keep an order, go through the items, and find the first one that has to come later. Put the new one before it. If there is none, it goes to the end:',
    code('const next = [...best.children].find((item) => Number(item.textContent) < points)', 'if (next) {', '  next.before(item)', '} else {', '  best.append(item)', '}'),
    '`[...best.children]` makes a real list of the children, so that you can use `find`.',
  ],
  sandboxCode: live(LINE, 'for (const place of ["prepend", "append"]) {\n  const item = document.createElement("li")\n  item.textContent = place\n  document.querySelector("#list")[place](item)\n}\nfor (const place of ["before", "after"]) {\n  const item = document.createElement("li")\n  item.textContent = place\n  document.querySelector("#milk")[place](item)\n}'),
  sandboxSnippets: [
    snippet('The newest at the top', live(NEWS, `let number = 1\n\n${listen('#add', `${NEW}\nitem.textContent = \`News \${number}\`\nnumber = number + 1\ndocument.querySelector("#news").prepend(item)`)}`)),
  ],
  readMore: MDN('Web/API/Element/before', 'MDN: before'),
  challenges: [
    task('easy', 'The newest at the top', {
      prompt: 'Each new message belongs at the **start** of the list, and not at the end.',
      ...both(NEWS, listen('#add', `${NEW}\nitem.textContent = "Just in"\ndocument.querySelector("#news").append(item)`), listen('#add', `${NEW}\nitem.textContent = "Just in"\ndocument.querySelector("#news").prepend(item)`)),
      hint: 'The opposite of `append` is `prepend`.',
      tests: [['It is the first', after([click('#add')], text('#news li:first-child', 'Just in'))], ['The old one is below', after([click('#add')], text('#news li:last-child', 'We are open'))]],
    }),
    task('easy', 'After the milk', {
      prompt: 'Put a new item `Eggs` right after the milk.',
      ...both(LINE, `${NEW}\nitem.textContent = "Eggs"\n`, `${NEW}\nitem.textContent = "Eggs"\ndocument.querySelector("#milk").after(item)`),
      hint: '`….after(item)`, called on the milk and not on the list.',
      tests: [['After the milk', text('#milk + li', 'Eggs')], ['Four items', count('#list > li', 4)]],
    }),
    task('easy', 'Out of the list', {
      prompt: 'This item landed **behind** the list, instead of at its end. Repair it.',
      ...both('<ul id="list">\n  <li>Bread</li>\n</ul>\n<p>That\'s all.</p>', `${NEW}\nitem.textContent = "Milk"\ndocument.querySelector("#list").after(item)`, `${NEW}\nitem.textContent = "Milk"\ndocument.querySelector("#list").append(item)`),
      hint: 'Into the list, at the end.',
      tests: [['In the list', text('#list > li:nth-child(2)', 'Milk')], ['Nothing in between', exists('#list + p')]],
    }),
    task('medium', 'A stop on the way', {
      prompt: 'Each city has a button. A click on it adds a new `li` with the text `Stop` right after **this** city. One listener on `#trip` is enough.',
      ...both(STATIONS, `${find({ trip: '#trip' })}\n`, script(find({ trip: '#trip' }), on('trip', 'click', `const button = event.target.closest(".stop")\nif (!button) {\n  return\n}\n${NEW}\nitem.textContent = "Stop"\nbutton.closest("li").after(item)`, 'event'))),
      hint: 'From the button up to its `li`, and there `.after(item)`.',
      tests: [['After Prague', after([click('#trip li:nth-child(2) .stop')], text('#trip li:nth-child(3)', 'Stop'))], ['Vienna moves on', after([click('#trip li:nth-child(2) .stop')], count('#trip li:nth-child(4) .stop', 1))], ['After the last one', after([click('#trip li:nth-child(3) .stop')], text('#trip li:nth-child(4)', 'Stop'))]],
    }),
    task('medium', 'A line for the date', {
      prompt: 'Put a paragraph with the class `date` and the text `Today` before **every** article.',
      ...both('<article>Snow in July</article>\n<article>A cat became mayor</article>\n<article>Cake is healthy</article>', '', 'for (const article of document.querySelectorAll("article")) {\n  const date = document.createElement("p")\n  date.classList.add("date")\n  date.textContent = "Today"\n  article.before(date)\n}'),
      hint: 'Make a new paragraph **inside** of the loop. One element can only be in one place.',
      tests: [['Three dates', count('.date', 3)], ['One before each', exists('.date + article + .date + article + .date + article')], ['With the text', text('.date', 'Today')]],
    }),
    task('medium', 'Only the last three', {
      prompt: 'New messages come in at the top. But the list never has more than three: if there is a fourth, the oldest one, at the end, is deleted with `.remove()`.',
      ...both('<button id="add">News</button>\n<ul id="news"></ul>', `const news = document.querySelector("#news")\nlet number = 0\n\n${listen('#add', `number = number + 1\n${NEW}\nitem.textContent = \`Number \${number}\`\nnews.prepend(item)`)}`, `const news = document.querySelector("#news")\nlet number = 0\n\n${listen('#add', `number = number + 1\n${NEW}\nitem.textContent = \`Number \${number}\`\nnews.prepend(item)\nif (news.children.length > 3) {\n  news.lastElementChild.remove()\n}`)}`),
      hint: '`news.children.length` says how many there are, and `news.lastElementChild` is the oldest one.',
      tests: [['Two', after(clicks('#add', 2), count('#news li', 2))], ['Five clicks, three items', after(clicks('#add', 5), count('#news li', 3))], ['The newest is at the top', after(clicks('#add', 5), text('#news li:first-child', 'Number 5'))], ['The oldest are gone', after(clicks('#add', 5), text('#news li:last-child', 'Number 3'))]],
    }),
    task('hard', 'The best list', {
      prompt: 'The best result is at the top. A new result goes to its right place, so that the list stays in order.',
      ...both(POINTS, `${find({ best: '#best' })}\n\n${listen('#add', `const points = Number(document.querySelector("#points").value)\n${NEW}\nitem.textContent = points\n`)}`, script(find({ best: '#best' }), listen('#add', `const points = Number(document.querySelector("#points").value)\n${NEW}\nitem.textContent = points\nconst next = [...best.children].find((other) => Number(other.textContent) < points)\nif (next) {\n  next.before(item)\n} else {\n  best.append(item)\n}`))),
      hint: 'Look for the first item with fewer points: `[...best.children].find((other) => …)`. Before that one. If there is none, at the end.',
      tests: [['In the middle', after([type('#points', '70'), click('#add')], text('#best li:nth-child(2)', '70'))], ['At the top', after([type('#points', '100'), click('#add')], text('#best li:first-child', '100'))], ['At the end', after([type('#points', '5'), click('#add')], text('#best li:last-child', '5'))], ['Numbers, not texts', after([type('#points', '7'), click('#add')], text('#best li:last-child', '7'))]],
    }),
    task('hard', 'Under the right heading', {
      prompt: 'The select says where a dish belongs. `Add` puts it at the end of the list under this heading, so into the `ul` that comes after it.',
      ...both('<label for="dish">Dish</label>\n<input id="dish">\n<select id="kind" aria-label="Kind">\n  <option value="start">Starters</option>\n  <option value="main">Mains</option>\n</select>\n<button id="add">Add</button>\n<h2 id="start">Starters</h2>\n<ul>\n  <li>Soup</li>\n</ul>\n<h2 id="main">Mains</h2>\n<ul></ul>', '', listen('#add', `${NEW}\nitem.textContent = document.querySelector("#dish").value\nconst heading = document.querySelector(\`#\${document.querySelector("#kind").value}\`)\nheading.nextElementSibling.append(item)`)),
      hint: 'The `value` of the select is the `id` of the heading. Its `nextElementSibling` is the list.',
      tests: [['A main', after([type('#dish', 'Pizza'), type('#kind', 'main'), click('#add')], text('#main + ul li', 'Pizza'))], ['A starter', after([type('#dish', 'Salad'), type('#kind', 'start'), click('#add')], text('#start + ul li:nth-child(2)', 'Salad'))], ['The other list stays', after([type('#dish', 'Salad'), type('#kind', 'start'), click('#add')], count('#main + ul li', 0))]],
    }),
    task('expert', 'Between every two', {
      prompt: 'Write a function `separate(list)`. It puts an `li` with the class `line` between every two items, but none at the start and none at the end. If it is called a second time, nothing changes. It is called twice here.',
      ...both('<ul id="menu">\n  <li>Home</li>\n  <li>Shop</li>\n  <li>Help</li>\n</ul>', 'function separate(list) {\n  \n}\n\nseparate(document.querySelector("#menu"))\nseparate(document.querySelector("#menu"))', 'function separate(list) {\n  for (const item of [...list.children]) {\n    const before = item.previousElementSibling\n    if (!before || before.classList.contains("line") || item.classList.contains("line")) {\n      continue\n    }\n    const line = document.createElement("li")\n    line.classList.add("line")\n    item.before(line)\n  }\n}\n\nseparate(document.querySelector("#menu"))\nseparate(document.querySelector("#menu"))', '.line {\n  list-style: none;\n  height: 1px;\n  background-color: gray;\n}'),
      hint: 'Go through a **copy** of the children, `[...list.children]`, because the list grows meanwhile. A line belongs before an item if there is something before it, and neither of the two is a line.',
      tests: [['Two lines', count('.line', 2)], ['Between the items', exists('li:not(.line):first-child + .line + li:not(.line) + .line + li:not(.line):last-child')], ['Five in all', count('#menu li', 5)]],
    }),
    task('expert', 'Who is next?', {
      prompt: 'Write the whole page for a waiting room: a field `#name` with a label, the buttons `#join`, `#urgent` and `#call`, a list `#line`, and a paragraph `#now`.\n\n- `#join` puts the name at the end of the line\n- `#urgent` puts it at the start, with the class `red`. But if others are urgent already, it comes after the last one of them\n- `#call` takes the first one out of the line, and writes the name into `#now`. If nobody is there, `#now` says `Nobody`',
      hint: 'The last urgent one is `[...line.querySelectorAll(".red")].at(-1)`. If there is one, `.after(item)`. Otherwise `line.prepend(item)`.',
      solution: live('<label for="name">Name</label>\n<input id="name">\n<button id="join">Join</button>\n<button id="urgent">Urgent</button>\n<ol id="line"></ol>\n<button id="call">Next</button>\n<p id="now"></p>', script(find({ field: '#name', line: '#line', now: '#now' }), 'function make() {\n  const item = document.createElement("li")\n  item.textContent = field.value\n  field.value = ""\n  return item\n}', listen('#join', 'line.append(make())'), listen('#urgent', 'const item = make()\nitem.classList.add("red")\nconst last = [...line.querySelectorAll(".red")].at(-1)\nif (last) {\n  last.after(item)\n} else {\n  line.prepend(item)\n}'), listen('#call', 'const first = line.firstElementChild\nnow.textContent = first ? first.textContent : "Nobody"\nfirst?.remove()')), '.red {\n  color: firebrick;\n}'),
      tests: [['Joined', after([type('#name', 'Ann'), click('#join'), type('#name', 'Bob'), click('#join')], text('#line li:nth-child(2)', 'Bob'))], ['Urgent goes first', after([type('#name', 'Ann'), click('#join'), type('#name', 'Cid'), click('#urgent')], text('#line li.red:first-child', 'Cid'))], ['The second urgent one', after([type('#name', 'Ann'), click('#join'), type('#name', 'Cid'), click('#urgent'), type('#name', 'Dot'), click('#urgent')], text('#line li:nth-child(2)', 'Dot'))], ['The next one', after([type('#name', 'Ann'), click('#join'), click('#call')], text('#now', 'Ann'))], ['Gone from the line', after([type('#name', 'Ann'), click('#join'), click('#call')], count('#line li', 0))], ['Nobody', after([click('#call')], text('#now', 'Nobody'))]],
    }),
  ],
  questions: [
    mc('Where does `list.prepend(item)` put the item?', ['Into the list, at the start', 'Before the list', 'Into the list, at the end', 'After the first item'], 0, 'Before the list would be `list.before(item)`.', does('<ul><li>a</li></ul>', 'const item = document.createElement("li")\nitem.textContent = "b"\ndocument.querySelector("ul").prepend(item)', text('li:first-child', 'b'))),
    mc('What is the difference between `list.append(x)` and `list.after(x)`?', ['`append` puts it into the list, `after` behind the list', 'There is none', '`after` is slower', '`append` is only for texts'], 0, 'After `after`, both have the same parent.', does('<div><ul></ul></div>', 'const p = document.createElement("p")\ndocument.querySelector("ul").after(p)', exists('div > ul + p'))),
    mc('The newest message should be at the top of `#news`. What do you write?', ['`news.prepend(item)`', '`news.before(item)`', '`news.append(item)`', '`item.prepend(news)`'], 0, 'At the start, inside of the list.'),
    mc('Why `[...list.children]` with the three dots?', ['It makes a real list, with functions such as `find`', 'It takes only the first three', 'It copies the elements on the page', 'It sorts them'], 0, 'The elements themselves are still the same ones.'),
    mc('One new element is put before three articles in a loop, but it was made **before** the loop. What can be seen?', ['It is only before the last one', 'It is before each of them', 'It is only before the first one', 'Nothing'], 0, 'An element can only be in one place. Each time, it moves on.', does('<i></i><i></i><i></i>', 'const b = document.createElement("b")\nfor (const i of document.querySelectorAll("i")) {\n  i.before(b)\n}', exists('i + i + b + i'))),
    mc('What does `find` give if no item fits?', ['`undefined`', 'The last item', 'An empty list', '`0`'], 0, 'So ask before you use it.', does('<p></p>', 'document.querySelector("p").textContent = String([1, 2].find((n) => n > 5))', text('p', 'undefined'))),
    mc('What is `list.lastElementChild`?', ['The last element in the list', 'The element after the list', 'The text at the end', 'The youngest item, wherever it is'], 0, 'Its partner is `firstElementChild`.'),
    mc('Why do you go through a copy of the children if you add some meanwhile?', ['Otherwise the list grows under your feet', 'It is faster', 'The browser asks for it', 'So that nobody sees it'], 0, '`list.children` always shows what is there right now.'),
    qShort('`milk` is in a list. Which function puts something right below it, next to it? Write only its name.', 'after', '`milk.after(item)`'),
  ],
})
