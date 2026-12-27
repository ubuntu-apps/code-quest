// Finding: HTML from a script. innerHTML, why it is dangerous with text from people, textContent instead.
import { after, attribute, click, clicks, code, codeHas, codeHasNot, count, exists, live, makeTopic, mc, MDN, qShort, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const MENU = '<h2>Today</h2>\n<ul id="menu"></ul>'
const SOUP = 'const menu = document.querySelector("#menu")\nmenu.innerHTML = "<li>Soup</li><li>Bread</li>"'
const BOOK = '<label for="name">Name</label>\n<input id="name">\n<label for="message">Message</label>\n<input id="message">\n<button id="send">Write it</button>\n<p><b id="who">Nobody</b>: <span id="what"></span></p>'
const PARTS = find({ name: '#name', message: '#message', who: '#who', what: '#what' })
const sign = (name, message) => [type('#name', name), type('#message', message), click('#send')]

export default makeTopic({
  id: 'safe_text',
  title: 'HTML from a script',
  paragraphs: [
    '`textContent` only writes text. With `innerHTML`, a script can write whole **elements**:',
    code(...SOUP.split('\n')),
    '**The difference.** The browser reads the text for `innerHTML` as HTML. With `textContent`, the visitor would see the letters `<li>` on the page.',
    '**Everything old is gone.** `innerHTML` replaces what was inside, together with all the listeners. `menu.innerHTML = ""` empties an element.',
    '**Danger!** Imagine a guest book that shows with `innerHTML` what people write. Somebody writes no greeting, but HTML. Then the page does what this stranger wants. They can change it, or even let a script of their own run in the browsers of all the others. This attack has a name: **cross-site scripting**, or XSS.',
    code('what.innerHTML = message.value    // Never!', 'what.textContent = message.value  // Always safe'),
    '**The rule:** what comes from people goes into `textContent`. That\'s also true for names, for addresses, and for everything that comes from the internet. Only HTML that you have written yourself may go into `innerHTML`.',
    '**Both together.** First build the frame with `innerHTML`, with empty places. Then fill the places with `textContent`.',
    'So nobody has to forbid the sign `<`. Somebody who writes `I <3 you` should see just that.',
  ],
  sandboxCode: live(BOOK, script(`// Write <h1>Boo!</h1> as your message. Then change innerHTML to textContent.\n${PARTS}`, listen('#send', 'who.textContent = name.value\nwhat.innerHTML = message.value'))),
  sandboxSnippets: [
    snippet('A menu', live(MENU, SOUP)),
    snippet('A frame, then the text', live('<div id="card"></div>', 'const name = "Ada <3"\nconst card = document.querySelector("#card")\ncard.innerHTML = "<h2></h2><p>Welcome back!</p>"\ncard.querySelector("h2").textContent = name')),
  ],
  readMore: MDN('Web/API/Element/innerHTML', 'MDN: innerHTML'),
  challenges: [
    task('easy', 'Not the letters, please', {
      prompt: 'Visitors of this page see `<strong>`. Change one word, so that `Open` is really strong.',
      ...both('<p id="sign"></p>', 'const sign = document.querySelector("#sign")\nsign.textContent = "We are <strong>open</strong> today"', 'const sign = document.querySelector("#sign")\nsign.innerHTML = "We are <strong>open</strong> today"'),
      hint: 'Which property reads the text as HTML?',
      tests: [['`open` is strong', text('#sign strong', 'open')], ['The sentence is right', text('#sign', 'We are open today')]],
    }),
    task('easy', 'Today\'s menu', {
      prompt: 'Let the script write three items into the list `#menu`: `Soup`, `Fish` and `Cake`.',
      ...both(MENU, 'const menu = document.querySelector("#menu")\n', 'const menu = document.querySelector("#menu")\nmenu.innerHTML = "<li>Soup</li><li>Fish</li><li>Cake</li>"'),
      hint: 'Each item is an `<li>…</li>`, and all of them stand in one text.',
      tests: [['There are three items', count('#menu > li', 3)], ['The first is soup', text('#menu li:nth-child(1)', 'Soup')], ['The last is cake', text('#menu li:nth-child(3)', 'Cake')]],
    }),
    task('easy', 'Eat it all', {
      prompt: 'The button empties the plate: nothing is left in `#plate`, but the plate itself is still there.',
      ...both('<ul id="plate">\n  <li>Carrot</li>\n  <li>Potato</li>\n</ul>\n<button id="eat">Eat</button>', '', listen('#eat', 'document.querySelector("#plate").innerHTML = ""')),
      hint: 'Give `innerHTML` an empty text, `""`.',
      tests: [['The plate is full at first', count('#plate li', 2)], ['Then it is empty', after([click('#eat')], count('#plate li', 0))], ['The plate is there', after([click('#eat')], exists('#plate'))]],
    }),
    task('medium', 'The dangerous guest book', {
      prompt: 'Write `<h1>Boo!</h1>` as a message, and see what happens to this guest book. Then make it safe, so that everybody sees exactly what was typed.',
      ...both(BOOK, script(PARTS, listen('#send', 'who.innerHTML = name.value\nwhat.innerHTML = message.value')), script(PARTS, listen('#send', 'who.textContent = name.value\nwhat.textContent = message.value'))),
      hint: 'Both the name and the message come from people.',
      tests: [['Messages still work', after(sign('Bo', 'Nice page'), text('#what', 'Nice page'))], ['No HTML in the message', after(sign('Bo', '<h1>Boo!</h1>'), count('h1', 0))], ['You see what was typed', after(sign('Bo', '<h1>Boo!</h1>'), text('#what', '<h1>Boo!</h1>'))], ['No HTML in the name', after(sign('<i>Bo</i>', 'Hi'), text('#who', '<i>Bo</i>'))], ['Hearts are fine', after(sign('Bo', 'I <3 you'), text('#what', 'I <3 you'))]],
    }),
    task('medium', 'A frame, then the text', {
      prompt: 'After a click, the card has an `h2` with the name from the field, and a paragraph `Welcome!`. Write the elements with `innerHTML`, and the name with `textContent`.',
      ...both('<label for="name">Your name</label>\n<input id="name">\n<button id="go">Make a card</button>\n<div id="card"></div>', `${find({ name: '#name', card: '#card' })}\n`, script(find({ name: '#name', card: '#card' }), listen('#go', 'card.innerHTML = "<h2></h2><p>Welcome!</p>"\ncard.querySelector("h2").textContent = name.value'))),
      hint: 'First `card.innerHTML = "<h2></h2><p>Welcome!</p>"`. Then find the empty `h2` in the card.',
      tests: [['The name is in the heading', after([type('#name', 'Kim'), click('#go')], text('#card h2', 'Kim'))], ['It says Welcome!', after([type('#name', 'Kim'), click('#go')], text('#card p', 'Welcome!'))], ['A name can\'t bring its own HTML', after([type('#name', '<b>Kim</b>'), click('#go')], count('#card b', 0))]],
    }),
    task('medium', 'A list from an array', {
      prompt: 'These are your own words, so `innerHTML` is fine. Go through the array, and build a text with one `<li>` for each day. Then put it into `#days`.',
      ...both('<ul id="days"></ul>', 'const days = ["Monday", "Tuesday", "Friday", "Sunday"]\nlet html = ""\n', 'const days = ["Monday", "Tuesday", "Friday", "Sunday"]\nlet html = ""\nfor (const day of days) {\n  html += `<li>${day}</li>`\n}\ndocument.querySelector("#days").innerHTML = html'),
      hint: 'In the loop: `` html += `<li>${day}</li>` ``. Only after the loop does it go into the page.',
      tests: [['There are four days', count('#days > li', 4)], ['Friday is the third', text('#days li:nth-child(3)', 'Friday')], ['They come from the array', codeHas('of\\s+days|days\\.(map|forEach)|days\\[')]],
    }),
    task('hard', 'Only the text', {
      prompt: 'This page takes a text with HTML, and shows two things: in `#look` how it looks, and in `#source` how it is written, with all the tags. The text is your own, so both are safe.',
      ...both('<div id="look"></div>\n<pre id="source"></pre>', 'const html = "<h2>Tea</h2><p>Hot &amp; sweet</p>"\n', 'const html = "<h2>Tea</h2><p>Hot &amp; sweet</p>"\ndocument.querySelector("#look").innerHTML = html\ndocument.querySelector("#source").textContent = html'),
      hint: 'The same text, once with `innerHTML`, and once with `textContent`.',
      tests: [['It looks right', text('#look h2', 'Tea')], ['The & is just an &', text('#look p', 'Hot & sweet')], ['The source has its tags', text('#source', '<h2>Tea</h2><p>Hot &amp; sweet</p>')], ['The source has no elements', count('#source *', 0)]],
    }),
    task('hard', 'Why does the button stop working?', {
      prompt: 'After the first click on `Add`, the button is dead. `innerHTML +=` writes **everything** in the box anew, so the button is a new one, without a listener. Add the line only in `#notes`.',
      ...both('<div id="box">\n  <button id="add">Add</button>\n  <div id="notes"></div>\n</div>', listen('#add', 'document.querySelector("#box").innerHTML += "<p>A note</p>"'), listen('#add', 'document.querySelector("#notes").innerHTML += "<p>A note</p>"')),
      hint: 'The button isn\'t in `#notes`, so nothing happens to it there.',
      tests: [['One note', after([click('#add')], count('p', 1))], ['Three notes', after(clicks('#add', 3), count('p', 3))], ['They are in #notes', after(clicks('#add', 2), count('#notes > p', 2))]],
    }),
    task('expert', 'A safe helper', {
      prompt: 'Sometimes text from people has to go in the middle of HTML. Write the function `escape(text)`, that makes these signs harmless: `&` becomes `&amp;`, `<` becomes `&lt;`, and `>` becomes `&gt;`. The page already uses it.',
      ...both('<label for="word">Say something</label>\n<input id="word">\n<button id="go">Show</button>\n<div id="out"></div>', script('function escape(text) {\n  return text\n}', listen('#go', 'const word = document.querySelector("#word").value\ndocument.querySelector("#out").innerHTML = `<p>You said: <em>${escape(word)}</em></p>`')), script('function escape(text) {\n  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")\n}', listen('#go', 'const word = document.querySelector("#word").value\ndocument.querySelector("#out").innerHTML = `<p>You said: <em>${escape(word)}</em></p>`'))),
      hint: 'Three times `replaceAll`. The `&` has to come first. Otherwise it would change the `&` of the others.',
      tests: [['Normal words stay', after([type('#word', 'Hello'), click('#go')], text('#out em', 'Hello'))], ['HTML is only text', after([type('#word', '<b>Boo</b>'), click('#go')], text('#out em', '<b>Boo</b>'))], ['No new element', after([type('#word', '<b>Boo</b>'), click('#go')], count('#out b', 0))], ['The & is right, too', after([type('#word', 'a &lt; b & c'), click('#go')], text('#out em', 'a &lt; b & c'))]],
    }),
    task('expert', 'The wall of wishes', {
      prompt: 'Write the whole page: a field `#wish` with a label, a button `#hang`, and an element `#wall`.\n\nEach click hangs one more `<p class="wish">` on the wall, with exactly what was typed. The old wishes stay. HTML in a wish is only shown as text.',
      hint: 'Two steps for each wish: `wall.innerHTML += \'<p class="wish"></p>\'` makes an empty one. The last one on the wall is `wall.lastElementChild`, and it gets the text.',
      solution: live('<label for="wish">I wish for</label>\n<input id="wish">\n<button id="hang">Hang it up</button>\n<div id="wall"></div>', script(find({ wish: '#wish', wall: '#wall' }), listen('#hang', 'wall.innerHTML += \'<p class="wish"></p>\'\nwall.lastElementChild.textContent = wish.value'))),
      tests: [['There is a label', exists('label')], ['One wish', after([type('#wish', 'Snow'), click('#hang')], text('#wall p.wish', 'Snow'))], ['Two wishes', after([type('#wish', 'Snow'), click('#hang'), type('#wish', 'A dog'), click('#hang')], count('#wall p.wish', 2))], ['The old one is still right', after([type('#wish', 'Snow'), click('#hang'), type('#wish', 'A dog'), click('#hang')], text('#wall p.wish:nth-child(1)', 'Snow'))], ['No HTML from strangers', after([type('#wish', '<h1>Me!</h1>'), click('#hang')], count('#wall h1', 0))], ['It is shown as text, even later', after([type('#wish', '<h1>Me!</h1>'), click('#hang'), type('#wish', 'Snow'), click('#hang')], text('#wall p.wish:nth-child(1)', '<h1>Me!</h1>'))]],
    }),
  ],
  questions: [
    mc('What is the difference between `innerHTML` and `textContent`?', ['`innerHTML` reads the text as HTML', '`textContent` reads the text as HTML', '`innerHTML` is only for headings', 'There is none'], 0, 'With `textContent`, a `<` is just a sign on the page.', does('<p></p>', 'document.querySelector("p").innerHTML = "<b>x</b>"', exists('p > b'))),
    mc('`p.textContent = "<b>Hi</b>"`. What does the visitor see?', ['The letters `<b>Hi</b>`', '**Hi**, in bold', 'Nothing', 'An error'], 0, 'It is shown just as it is.', does('<p></p>', 'document.querySelector("p").textContent = "<b>Hi</b>"', count('b', 0))),
    mc('A guest book shows what people write. Which property does it use?', ['`textContent`', '`innerHTML`', '`className`', '`value`'], 0, 'Otherwise, strangers could write HTML into your page.'),
    mc('What is cross-site scripting (XSS)?', ['Strangers get their own code into your page', 'A page with two scripts', 'A link between two sites', 'A script that is too slow'], 0, 'It is one of the most common security holes of the web.'),
    mc('What happens to the old content with `box.innerHTML = "<p>New</p>"`?', ['It is gone, together with its listeners', 'It moves down', 'It moves into the console', 'It is hidden'], 0, 'Everything inside is replaced.', does('<div><i>old</i></div>', 'document.querySelector("div").innerHTML = "<p>New</p>"', count('i', 0))),
    mc('For which text is `innerHTML` fine?', ['For HTML that you have written yourself', 'For names from a form', 'For comments', 'For search words of visitors'], 0, 'All the others come from people.'),
    mc('What does `list.innerHTML = ""` do?', ['It empties the list', 'It deletes the list itself', 'It hides the list', 'Nothing'], 0, 'The list is still there, with nothing in it.', does('<ul><li>a</li></ul>', 'document.querySelector("ul").innerHTML = ""', exists('ul:empty'))),
    mc('How is `<` written in HTML, so that it is only a sign?', ['`&lt;`', '`&amp;`', '`/less/`', '`<<`'], 0, '`lt` stands for "less than".', does('<p></p>', 'document.querySelector("p").innerHTML = "&lt;"', text('p', '<'))),
    qShort('Which property is always safe for text from people? Write only its name.', 'textContent', 'The browser never reads it as HTML.', does('<p></p>', 'document.querySelector("p").textContent = "<i>x</i>"', count('i', 0))),
  ],
})
