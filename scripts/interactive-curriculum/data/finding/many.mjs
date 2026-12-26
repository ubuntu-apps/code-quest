// Finding: All of them. querySelectorAll, forEach, for…of, length and picking one by its number.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, style, task, text } from '../_builders.mjs'
import { both, does, find, gives, listen, script } from '../_script.mjs'

const FRUIT = '<ul>\n  <li>Apple</li>\n  <li>Banana</li>\n  <li>Cherry</li>\n</ul>\n<button id="go">Ripe!</button>'
const RIPE = '.ripe {\n  background-color: gold;\n}'
const SHOP = '<p>Tea <span class="price">3</span></p>\n<p>Cake <span class="price">5</span></p>\n<p>Juice <span class="price">4</span></p>\n<p>Total: <strong id="total"></strong></p>'
const ANSWERS = '<p>What is 6 times 7?</p>\n<p class="answer" hidden>42</p>\n<p>What is the capital of Norway?</p>\n<p class="answer" hidden>Oslo</p>\n<button id="show">Show the answers</button>'
const STARS = '<p><button class="star">☆</button><button class="star">☆</button><button class="star">☆</button></p>\n<p id="count">0 stars</p>'

export default makeTopic({
  id: 'many',
  title: 'All of them',
  paragraphs: [
    '`querySelector` finds one element, the first that fits. Often you want **all** of them. For that there is `querySelectorAll`:',
    code(...live(FRUIT, listen('#go', 'const fruits = document.querySelectorAll("li")\nfruits.forEach((fruit) => {\n  fruit.classList.add("ripe")\n})')).split('\n')),
    '**What you get** is a list, even if only one element fits, or none at all. The list itself has no text and no classes. `fruits.textContent = "Ripe"` changes nothing on the page, and there is no error.',
    '**One after the other.** `forEach` takes a function, and calls it once for each element. A loop does the same: `for (const fruit of fruits) { … }`.',
    '**The number, too.** `fruits.forEach((fruit, index) => …)` also tells you which one it is, starting at 0.',
    '**Only one of them.** `fruits[0]` is the first, and `fruits.length` is how many there are. The last one is `fruits[fruits.length - 1]`.',
    '**A listener for each.** With several buttons of the same kind, go through them and give each its own listener. Inside, the variable of the loop is the button that was clicked.',
    '**Looking inside an element.** `card.querySelectorAll("li")` only searches in that card, and not on the whole page.',
  ],
  sandboxCode: live(FRUIT, listen('#go', 'const fruits = document.querySelectorAll("li")\nfruits.forEach((fruit) => {\n  fruit.classList.add("ripe")\n})'), RIPE),
  sandboxSnippets: [
    snippet('With numbers', live('<p>Ann</p>\n<p>Bo</p>\n<p>Cy</p>', 'document.querySelectorAll("p").forEach((person, index) => {\n  person.textContent = `${index + 1}. ${person.textContent}`\n})')),
    snippet('Which button?', live('<button>Red</button>\n<button>Blue</button>\n<p id="out">?</p>', 'const out = document.querySelector("#out")\nfor (const button of document.querySelectorAll("button")) {\n  button.addEventListener("click", () => {\n    out.textContent = button.textContent\n  })\n}')),
  ],
  readMore: MDN('Web/API/Document/querySelectorAll', 'MDN: querySelectorAll'),
  challenges: [
    task('easy', 'How many cats?', {
      prompt: 'Count the cats on this page, and show the number in `#count`.',
      ...both('<ul>\n  <li class="cat">Tiger</li>\n  <li class="dog">Rex</li>\n  <li class="cat">Mia</li>\n  <li class="cat">Socks</li>\n</ul>\n<p>Cats: <strong id="count"></strong></p>', '', 'const cats = document.querySelectorAll(".cat")\ndocument.querySelector("#count").textContent = cats.length'),
      hint: '`document.querySelectorAll(".cat")` gives a list, and a list has a `length`.',
      tests: [['There are 3', text('#count', '3')], ['The script counts them', codeHas('\\.length')]],
    }),
    task('easy', 'Everything is ripe', {
      prompt: 'This button only makes the first fruit ripe. Let it give the class `ripe` to **all** of them.',
      ...both(FRUIT, listen('#go', 'const fruit = document.querySelector("li")\nfruit.classList.add("ripe")'), listen('#go', 'const fruits = document.querySelectorAll("li")\nfruits.forEach((fruit) => {\n  fruit.classList.add("ripe")\n})'), RIPE),
      hint: 'Two changes: `querySelectorAll`, and then `forEach` around the last line.',
      tests: [['Nothing is ripe at first', count('.ripe', 0)], ['All three are ripe', after([click('#go')], count('li.ripe', 3))]],
    }),
    task('easy', 'First and last', {
      prompt: 'Give the class `gold` to the first runner, and the class `red` to the last one. Use the list `runners`.',
      ...both('<ol>\n  <li>Ana</li>\n  <li>Ben</li>\n  <li>Cleo</li>\n  <li>Dan</li>\n</ol>', 'const runners = document.querySelectorAll("li")\n', 'const runners = document.querySelectorAll("li")\nrunners[0].classList.add("gold")\nrunners[runners.length - 1].classList.add("red")', '.gold {\n  background-color: gold;\n}\n\n.red {\n  color: red;\n}'),
      hint: 'The first is `runners[0]`. The last is `runners[runners.length - 1]`.',
      tests: [['Ana gets the gold', text('li.gold', 'Ana')], ['Nobody else does', count('.gold', 1)], ['Dan is red', text('li.red', 'Dan')], ['Only Dan', count('.red', 1)]],
    }),
    task('medium', 'The answers', {
      prompt: 'One click on the button shows all the elements with the class `answer`. It should also work when there are more of them.',
      ...both(ANSWERS, '', listen('#show', 'document.querySelectorAll(".answer").forEach((answer) => {\n  answer.hidden = false\n})')),
      hint: 'Go through `document.querySelectorAll(".answer")`, and set `hidden` to `false` for each.',
      tests: [['They are hidden at first', hidden('.answer')], ['The first one shows up', after([click('#show')], shown('.answer:nth-of-type(2)'))], ['The other one, too', after([click('#show')], count('.answer[hidden]', 0))], ['It goes through all of them', codeHas('querySelectorAll')]],
    }),
    task('medium', 'The bill', {
      prompt: 'Add up all the prices on the page, and show the sum in `#total`. Read them from the elements.',
      ...both(SHOP, 'let sum = 0\n', 'let sum = 0\nfor (const price of document.querySelectorAll(".price")) {\n  sum = sum + Number(price.textContent)\n}\ndocument.querySelector("#total").textContent = sum'),
      hint: 'The text of an element is text, so turn it into a number: `Number(price.textContent)`.',
      tests: [['The total is 12', text('#total', '12')], ['The prices come from the page', codeHas('querySelectorAll')], ['The prices are still there', count('.price', 3)]],
    }),
    task('medium', 'Numbers in front', {
      prompt: 'Write a number in front of each step: `1. Boil water`, `2. Add the tea`, `3. Wait`.',
      ...both('<p class="step">Boil water</p>\n<p class="step">Add the tea</p>\n<p class="step">Wait</p>', '', 'document.querySelectorAll(".step").forEach((step, index) => {\n  step.textContent = `${index + 1}. ${step.textContent}`\n})'),
      hint: '`forEach((step, index) => …)` gives you the number, too. It starts at 0.',
      tests: [['The first step', text('.step:nth-of-type(1)', '1. Boil water')], ['The second', text('.step:nth-of-type(2)', '2. Add the tea')], ['The third', text('.step:nth-of-type(3)', '3. Wait')], ['A script counts', codeHas('\\+\\s*1|\\+\\+|\\+=')]],
    }),
    task('hard', 'Whose birthday?', {
      prompt: 'There is a button for each guest. Whoever is clicked gets a song: `#song` shows `Happy birthday, Bo!` Write one loop, not three listeners.',
      ...both('<button class="guest">Ann</button>\n<button class="guest">Bo</button>\n<button class="guest">Cy</button>\n<p id="song"></p>', find({ song: '#song' }) + '\n', script(find({ song: '#song' }), 'for (const guest of document.querySelectorAll(".guest")) {\n  guest.addEventListener("click", () => {\n    song.textContent = `Happy birthday, ${guest.textContent}!`\n  })\n}')),
      hint: 'In the loop, add a listener to `guest`. Its name is `guest.textContent`.',
      tests: [['A song for Bo', after([click('.guest:nth-of-type(2)')], text('#song', 'Happy birthday, Bo!'))], ['Then one for Ann', after([click('.guest:nth-of-type(2)'), click('.guest:nth-of-type(1)')], text('#song', 'Happy birthday, Ann!'))], ['And one for Cy', after([click('.guest:nth-of-type(3)')], text('#song', 'Happy birthday, Cy!'))]],
    }),
    task('hard', 'Only in this box', {
      prompt: 'The button should cross out the toys in `#attic`, by giving them the class `gone`. The toys in the other box stay as they are.',
      ...both('<ul id="attic">\n  <li class="toy">Old bear</li>\n  <li class="toy">Train</li>\n  <li class="tool">Ladder</li>\n</ul>\n<ul id="room">\n  <li class="toy">Robot</li>\n</ul>\n<button id="clear">Clear the attic</button>', '', listen('#clear', 'const attic = document.querySelector("#attic")\nattic.querySelectorAll(".toy").forEach((toy) => {\n  toy.classList.add("gone")\n})'), '.gone {\n  text-decoration: line-through;\n}'),
      hint: 'Find `#attic` first, and then call `querySelectorAll` on it. Or use a selector as in CSS: `"#attic .toy"`.',
      tests: [['Two toys are gone', after([click('#clear')], count('#attic .toy.gone', 2))], ['The ladder stays', after([click('#clear')], count('.tool.gone', 0))], ['The robot stays', after([click('#clear')], count('#room .gone', 0))]],
    }),
    task('expert', 'Three stars', {
      prompt: 'Whoever clicks a star gives this many stars. After a click on the second one, the first two show `★`, and the third one `☆`. `#count` says `2 stars` (and `1 stars` is fine). A click on another star changes it.',
      ...both(STARS, 'const stars = document.querySelectorAll(".star")\n', 'const stars = document.querySelectorAll(".star")\n\nstars.forEach((star, index) => {\n  star.addEventListener("click", () => {\n    stars.forEach((other, i) => {\n      if (i <= index) {\n        other.textContent = "★"\n      } else {\n        other.textContent = "☆"\n      }\n    })\n    document.querySelector("#count").textContent = `${index + 1} stars`\n  })\n})'),
      hint: 'You need `forEach` twice: outside to give each star a listener, and inside to draw all of them again. A star is full if its number isn\'t bigger than that of the clicked one.',
      tests: [['The second star is full', after([click('.star:nth-child(2)')], text('.star:nth-child(2)', '★'))], ['The first one, too', after([click('.star:nth-child(2)')], text('.star:nth-child(1)', '★'))], ['The third isn\'t', after([click('.star:nth-child(2)')], text('.star:nth-child(3)', '☆'))], ['It says 2 stars', after([click('.star:nth-child(2)')], text('#count', '2 stars'))], ['You can change your mind', after([click('.star:nth-child(3)'), click('.star:nth-child(1)')], text('.star:nth-child(2)', '☆'))]],
    }),
    task('expert', 'All or nothing', {
      prompt: 'Write the whole page: four checkboxes with the class `day`, each in a `label`, a button `#all` and a paragraph `#info`.\n\n- `#all` ticks every box\n- whenever a box changes, and after a click on `#all`, `#info` says how many are ticked, such as `3 of 4`',
      hint: 'A box is ticked if `box.checked` is `true`. Its event is `change`. Write one function that counts, and call it from everywhere.',
      solution: live('<label><input type="checkbox" class="day"> Monday</label>\n<label><input type="checkbox" class="day"> Tuesday</label>\n<label><input type="checkbox" class="day"> Wednesday</label>\n<label><input type="checkbox" class="day"> Thursday</label>\n<button id="all">All of them</button>\n<p id="info"></p>', script('const days = document.querySelectorAll(".day")', 'function draw() {\n  let ticked = 0\n  for (const day of days) {\n    if (day.checked) {\n      ticked = ticked + 1\n    }\n  }\n  document.querySelector("#info").textContent = `${ticked} of ${days.length}`\n}', 'for (const day of days) {\n  day.addEventListener("change", draw)\n}', listen('#all', 'for (const day of days) {\n  day.checked = true\n}\ndraw()'))),
      tests: [['There are four boxes', count('input[type="checkbox"].day', 4)], ['Each has a label', count('label', 4)], ['One tick', after([click('label:nth-of-type(1) .day, .day')], text('#info', '1 of 4'))], ['The button ticks them all', after([click('#all')], count('.day[checked]', 4))], ['Then it says 4 of 4', after([click('#all')], text('#info', '4 of 4'))], ['Take one away again', after([click('#all'), click('.day')], text('#info', '3 of 4'))]],
    }),
  ],
  questions: [
    mc('What does `document.querySelectorAll("p")` give?', ['A list of all paragraphs', 'The first paragraph', 'The text of all paragraphs', 'The number of paragraphs'], 0, 'It is a list, even if there is only one paragraph.', gives('document.querySelectorAll("p").length', '2', '<p>a</p><p>b</p>')),
    mc('No element fits. What does `querySelectorAll` give?', ['An empty list', '`null`', 'An error', 'The whole page'], 0, 'Its `length` is 0, and a loop over it does nothing. `querySelector` would give `null`.', gives('document.querySelectorAll(".no").length', '0')),
    mc('What does `document.querySelectorAll("p").textContent = "Hi"` change on the page?', ['Nothing', 'All paragraphs', 'The first paragraph', 'The last paragraph'], 0, 'The list isn\'t an element. You have to go through it.', does('<p>a</p>', 'document.querySelectorAll("p").textContent = "Hi"', text('p', 'a'))),
    mc('`const items = document.querySelectorAll("li")`. How do you get the second item?', ['`items[1]`', '`items[2]`', '`items.second`', '`items("li:2")`'], 0, 'Counting starts at 0, as in an array.', gives('document.querySelectorAll("li")[1].textContent', 'b', '<ul><li>a</li><li>b</li></ul>')),
    mc('There are 5 elements in `items`. How often does `items.forEach(paint)` call `paint`?', ['5 times', 'Once', '4 times', 'Never'], 0, 'Once for each of them.'),
    mc('In `items.forEach((item, index) => …)`, what is `index` for the first item?', ['`0`', '`1`', '`"first"`', '`undefined`'], 0, 'Show `index + 1` if people should read it.', does('<p>a</p>', 'document.querySelectorAll("p").forEach((item, index) => {\n  item.textContent = index\n})', text('p', '0'))),
    mc('What does `menu.querySelectorAll("a")` find?', ['The links inside `menu`', 'All links of the page', 'The links after `menu`', 'The first link of the page'], 0, 'It only searches in that element.', gives('document.querySelector("nav").querySelectorAll("a").length', '1', '<nav><a>x</a></nav><a>y</a>')),
    mc('Ten buttons do almost the same. What is the best way?', ['A loop that gives each button a listener', 'Ten scripts', 'Ten ids and ten functions', 'One button instead'], 0, 'When an eleventh button comes, it already works.'),
    qShort('Which property of a list tells you how many elements are in it? Write only its name.', 'length', 'It works for arrays, texts and these lists.', gives('document.querySelectorAll("b").length', '1', '<b>x</b>')),
  ],
})
