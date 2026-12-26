// Finding: Nothing found? null, typos in selectors, one or many, ids that repeat, asking the page with the console.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, logged, makeTopic, mc, MDN, output, qShort, shown, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const LIGHTS = '<div class="room" id="kitchen">Kitchen <button class="lamp">Light</button></div>\n<div class="room" id="bath">Bathroom <button class="lamp">Light</button></div>'
const ON = '.on {\n  background-color: gold;\n}'
const LIGHT = each('.lamp', 'lamp', 'lamp.closest(".room").classList.toggle("on")')
const TASKS = '<ul>\n  <li class="task">Water the plants</li>\n  <li class="task">Feed the cat</li>\n</ul>\n<button id="done">All done</button>\n<p id="info">2 tasks</p>'

export default makeTopic({
  id: 'nothing_found',
  title: 'Nothing found?',
  paragraphs: [
    'When a page doesn\'t do what it should, the reason is often the first line: the element wasn\'t found, or another one was. This lesson is about finding out.',
    '**`null` means: nothing fits.** The error comes only when you go on with it:',
    output("TypeError: Cannot set properties of null (setting 'textContent')"),
    '**Ask the page.** Put the selector into the console: `console.log(document.querySelector("#total"))`. It shows the element, or `null`. With `querySelectorAll("…").length` you see how many fit.',
    '**The usual suspects:**',
    '- the sign in front is missing: `"total"` looks for an element `<total>`\n- the wrong sign: `.` is for classes, and `#` for ids\n- a typo or a capital letter: `#Total` isn\'t `#total`\n- the script stands above the element',
    '**One or many?** With a list from `querySelectorAll`, there is often no error at all. `list.textContent = "x"` just does nothing. `list.classList.add("x")` does stop, and says that it can\'t read `add` of `undefined`.',
    '**A space changes everything.** `.card.open` is an element with both classes. `.card .open` is an element with the class `open` **inside** a card.',
    '**Cut the way in half.** Is the element right? Does the listener run? Is the variable what you think? After each `console.log`, you know on which side the mistake is.',
  ],
  sandboxCode: live('<p>Total: <strong id="total">?</strong></p>', '// What does the console say? Then repair the last line.\nconsole.log(document.querySelector("total"))\nconsole.log(document.querySelector("#total"))\n\ndocument.querySelector("#total").textContent = 12'),
  sandboxSnippets: [
    snippet('With and without a space', live('<div class="card open">One</div>\n<div class="card">Two <b class="open">b</b></div>', 'console.log(document.querySelectorAll(".card.open").length, "with both classes")\nconsole.log(document.querySelector(".card.open"))\nconsole.log(document.querySelector(".card .open"))')),
    snippet('Nothing there', live('<p id="total">12</p>', '// A mistake: the # is missing\nconst total = document.querySelector("total")\ntotal.textContent = 15')),
  ],
  readMore: MDN('Web/JavaScript/Reference/Errors/Unexpected_type', 'MDN: "null" has no properties'),
  challenges: [
    task('easy', 'The wrong sign', {
      prompt: 'The page stops with an error. `score` is a class, and not an id. Change one character.',
      ...both('<p>Points: <span class="score">0</span></p>', 'document.querySelector("#score").textContent = 10', 'document.querySelector(".score").textContent = 10'),
      hint: 'For a class it is a dot.',
      tests: [['It shows 10', text('.score', '10')], ['The script does it', codeHas('textContent\\s*=')], ['It is still a class', count('#score', 0)]],
    }),
    task('easy', 'A space too many', {
      prompt: 'Both lamps are on, but the script can\'t find them. It looks for something **inside** a lamp. Repair the selector.',
      ...both('<p class="lamp on">Kitchen</p>\n<p class="lamp">Bathroom</p>\n<p class="lamp on">Attic</p>\n<p id="info"></p>', 'const lit = document.querySelectorAll(".lamp .on")\ndocument.querySelector("#info").textContent = `${lit.length} lamps are on`', 'const lit = document.querySelectorAll(".lamp.on")\ndocument.querySelector("#info").textContent = `${lit.length} lamps are on`'),
      hint: 'Without the space, both classes belong to the same element.',
      tests: [['Two lamps are on', text('#info', '2 lamps are on')], ['The script counts them', codeHas('length')]],
    }),
    task('easy', 'One or many?', {
      prompt: 'The button should hide the message, but nothing happens, and there is no error. `querySelectorAll` gives a list. You only need one element.',
      ...both('<p id="message">Good morning!</p>\n<button id="close">Close</button>', script('const message = document.querySelectorAll("#message")', listen('#close', 'message.hidden = true')), script('const message = document.querySelector("#message")', listen('#close', 'message.hidden = true'))),
      hint: 'Which function gives one element?',
      tests: [['It is there at first', shown('#message')], ['Then it is hidden', after([click('#close')], hidden('#message'))]],
    }),
    task('medium', 'Leave a note', {
      prompt: 'Find out how many elements fit. Write three lines into the console, each with `querySelectorAll` and `length`: first for `.task`, then for `li`, and then for `ol li`.',
      ...both('<ul>\n  <li class="task">Sweep</li>\n  <li>Rest</li>\n</ul>\n<ol>\n  <li class="task">Cook</li>\n  <li class="task">Eat</li>\n  <li>Sleep</li>\n</ol>', '', 'console.log(document.querySelectorAll(".task").length)\nconsole.log(document.querySelectorAll("li").length)\nconsole.log(document.querySelectorAll("ol li").length)'),
      hint: '`console.log(document.querySelectorAll(".task").length)`',
      tests: [['There are 5 items', logged('5')], ['3 of them are tasks, or in the numbered list', logged('3')], ['The script counts', codeHas('querySelectorAll[\\s\\S]*querySelectorAll[\\s\\S]*querySelectorAll')]],
    }),
    task('medium', 'All done', {
      prompt: 'This page has two mistakes. After the click, both tasks should have the class `done`, and `#info` should say `0 tasks`.',
      ...both(TASKS, listen('#done', 'const tasks = document.querySelector(".task")\nfor (const task of tasks) {\n  task.classList.add("done")\n}\ndocument.querySelector("#Info").textContent = "0 tasks"'), listen('#done', 'const tasks = document.querySelectorAll(".task")\nfor (const task of tasks) {\n  task.classList.add("done")\n}\ndocument.querySelector("#info").textContent = "0 tasks"'), '.done {\n  text-decoration: line-through;\n}'),
      hint: 'You can\'t go through a single element. And the second mistake is only a capital letter.',
      tests: [['Both are done', after([click('#done')], count('.task.done', 2))], ['It says 0 tasks', after([click('#done')], text('#info', '0 tasks'))]],
    }),
    task('medium', 'Maybe it isn\'t there', {
      prompt: 'The same script is used on several pages. Not all of them have the element `#cart`. On this one it is missing, and so the greeting doesn\'t come any more. Let the script only write into the cart if there is one.',
      ...both('<h1>Hello</h1>', 'const cart = document.querySelector("#cart")\ncart.textContent = "3 things"\ndocument.querySelector("h1").textContent = "Hello again!"', 'const cart = document.querySelector("#cart")\nif (cart) {\n  cart.textContent = "3 things"\n}\ndocument.querySelector("h1").textContent = "Hello again!"'),
      hint: '`if (cart) { … }` only runs if something was found.',
      tests: [['The greeting comes', text('h1', 'Hello again!')], ['The script asks first', codeHas('if\\s*\\(|\\?\\.|&&')], ['It still knows the cart', codeHas('3 things')]],
    }),
    task('hard', 'The wrong lamp', {
      prompt: 'Both buttons switch the light in the kitchen. No error, but wrong. Find the line that always finds the same room.',
      ...both(LIGHTS, each('.lamp', 'lamp', 'document.querySelector(".room").classList.toggle("on")'), LIGHT, ON),
      hint: '`document.querySelector(".room")` is always the first room. You need the one around `lamp`.',
      tests: [['The kitchen', after([click('#kitchen .lamp')], exists('#kitchen.on'))], ['The bathroom', after([click('#bath .lamp')], exists('#bath.on'))], ['Then the kitchen is dark', after([click('#bath .lamp')], count('#kitchen.on', 0))], ['Off again', after(clicks('#bath .lamp', 2), count('.on', 0))]],
    }),
    task('hard', 'Found too early', {
      prompt: 'The button writes a new list, and then marks the longest day. But nothing is marked. `items` was looked up when the list was still empty. Move one line.',
      ...both('<button id="load">Show the days</button>\n<ul id="days"></ul>', script('const days = document.querySelector("#days")\nconst items = document.querySelectorAll("#days li")', listen('#load', 'days.innerHTML = "<li>Friday</li><li>Wednesday</li><li>Sunday</li>"\nfor (const item of items) {\n  if (item.textContent.length > 6) {\n    item.classList.add("long")\n  }\n}')), script('const days = document.querySelector("#days")', listen('#load', 'days.innerHTML = "<li>Friday</li><li>Wednesday</li><li>Sunday</li>"\nconst items = document.querySelectorAll("#days li")\nfor (const item of items) {\n  if (item.textContent.length > 6) {\n    item.classList.add("long")\n  }\n}')), '.long {\n  background-color: gold;\n}'),
      hint: 'What `querySelectorAll` has found doesn\'t grow later. So look only when the items are there.',
      tests: [['The days are there', after([click('#load')], count('#days li', 3))], ['Wednesday is marked', after([click('#load')], text('.long', 'Wednesday'))], ['Only Wednesday', after([click('#load')], count('.long', 1))]],
    }),
    task('expert', 'Four mistakes', {
      prompt: 'The page counts how many letters are still allowed: 20 at the start. It has four mistakes. When it works, `Hello` gives `15 left`, and with more than 20 letters `#left` has the class `over`.',
      ...both('<label for="note">Note</label>\n<input id="note">\n<p id="left">20 left</p>', 'const note = document.querySelector("note")\nconst left = document.querySelectorAll("#left")\n\nnote.addEventListener("input", () => {\n  const rest = 20 - note.length\n  left.textContent = `${rest} left`\n  left.classList.toggle(".over", rest < 0)\n})', 'const note = document.querySelector("#note")\nconst left = document.querySelector("#left")\n\nnote.addEventListener("input", () => {\n  const rest = 20 - note.value.length\n  left.textContent = `${rest} left`\n  left.classList.toggle("over", rest < 0)\n})', '.over {\n  color: red;\n}'),
      hint: 'A missing `#`, a list instead of one element, a field that has no length itself, and a dot too many.',
      tests: [['Hello leaves 15', after([type('#note', 'Hello')], text('#left', '15 left'))], ['Too long', after([type('#note', 'This is a very long note')], exists('#left.over'))], ['It counts below 0', after([type('#note', 'This is a very long note')], text('#left', '-4 left'))], ['Short again', after([type('#note', 'This is a very long note'), type('#note', 'Hi')], count('.over', 0))]],
    }),
    task('expert', 'The helper', {
      prompt: 'Write a function `get(selector)`, that finds an element, but complains in plain words if there is none.\n\n- if it\'s there, the function gives it back\n- if not, it writes `Nothing fits #nme` into the console (with the selector), and gives back `null`\n\nThen use it: `#name` gets the text `Ada`. And ask for `#nme` once, to see the message.',
      ...both('<p id="name">?</p>', 'function get(selector) {\n  \n}\n', 'function get(selector) {\n  const element = document.querySelector(selector)\n  if (!element) {\n    console.log(`Nothing fits ${selector}`)\n  }\n  return element\n}\n\nget("#name").textContent = "Ada"\nget("#nme")'),
      hint: 'Keep the result in a variable. `!element` is true for `null`. At the end, `return element` is right in both cases.',
      tests: [['The name is Ada', text('#name', 'Ada')], ['The helper complains', logged('Nothing fits #nme')], ['The message has the selector', codeHas('\\$\\{\\s*\\w+\\s*\\}|\\+\\s*\\w+')], ['It gives the element back', codeHas('return')]],
    }),
  ],
  questions: [
    mc('What does `document.querySelector("#tree")` give if there is no tree?', ['`null`', '`undefined`', 'An empty list', 'An error'], 0, 'The error only comes when you go on with it.', gives('document.querySelector("#tree")', 'null')),
    mc('What does `".menu .open"` find?', ['An element `open` inside a `menu`', 'An element with both classes', 'An element `menu` inside an `open`', 'Two elements next to each other'], 0, 'The space means "inside".', gives('document.querySelectorAll(".menu .open").length', '1', '<p class="menu open"><b class="open">x</b></p>')),
    mc('And `".menu.open"`?', ['An element with both classes', 'An element `open` inside a `menu`', 'All menus', 'Nothing at all'], 0, 'Without a space, both belong to the same element.', gives('document.querySelector(".menu.open").localName', 'p', '<p class="menu open"><b class="open">x</b></p>')),
    mc('`for (const x of document.querySelector("li"))` stops with an error. Why?', ['It is one element, and not a list', 'There is no `li`', '`for` needs a number', '`li` has to be hidden'], 0, 'Use `querySelectorAll`.', { code: live('<ul><li>a</li></ul>', 'for (const x of document.querySelector("li")) {\n  console.log(x)\n}'), error: '' }),
    mc('How do you see in the console how many elements fit?', ['`console.log(document.querySelectorAll(".x").length)`', '`console.log(document.querySelector(".x"))`', '`console.count(".x")`', '`console.log(".x")`'], 0, 'It is a good first question if something goes wrong.', does('<p class="x">a</p>', 'console.log(document.querySelectorAll(".x").length)', logged('1'))),
    mc('A list from `querySelectorAll` was made before new items came. Are they in it?', ['No, you have to look again', 'Yes, it grows by itself', 'Only the first new one', 'Only if they have an id'], 0, 'It is like a photo: what comes later isn\'t in it.', does('<ul></ul><p></p>', 'const list = document.querySelector("ul")\nconst items = document.querySelectorAll("li")\nlist.innerHTML = "<li>a</li>"\ndocument.querySelector("p").textContent = items.length', text('p', '0'))),
    mc('What does `if (cart)` ask, when `cart` comes from `querySelector`?', ['Whether something was found', 'Whether the cart is full', 'Whether the cart is visible', 'Whether the cart is an id'], 0, '`null` counts as false, and an element counts as true.', gives('document.querySelector("#no") ? "yes" : "no"', 'no')),
    mc('The listener doesn\'t seem to run. What is the best first line in it?', ['`console.log("here")`', '`return`', '`reload()`', '`querySelector("here")`'], 0, 'If "here" never comes, look at the listener and its element.'),
    qShort('Which value does `querySelector` give when nothing fits?', 'null', 'Then "Cannot read properties of null" is the usual error.', gives('document.querySelector("video")', 'null')),
  ],
})
