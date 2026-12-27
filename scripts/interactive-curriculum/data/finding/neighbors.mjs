// Finding: Neighbors. parentElement, children, nextElementSibling, previousElementSibling and closest.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, task, text } from '../_builders.mjs'
import { both, does, each, gives, listen, script } from '../_script.mjs'

const CARD = (name, sold = 'I want it') => `<div class="card">\n  <h2>${name}</h2>\n  <p>For sale</p>\n  <button>${sold}</button>\n</div>`
const CARDS = `${CARD('Red bike')}\n${CARD('Blue boat')}`
const SOLD = '.sold {\n  opacity: 0.4;\n}'
const FAQ = '<button class="question">Do you have cats?</button>\n<p hidden>Yes, two of them.</p>\n<button class="question">Do they bite?</button>\n<p hidden>Only on Mondays.</p>'
const AMOUNT = '<div class="item">\n  <button class="less">Less</button>\n  <span class="amount">1</span>\n  <button class="more">More</button>\n</div>\n<div class="item">\n  <button class="less">Less</button>\n  <span class="amount">5</span>\n  <button class="more">More</button>\n</div>'
const QUEUE = '<ol>\n  <li>Ana</li>\n  <li class="now">Ben</li>\n  <li>Cleo</li>\n  <li>Dan</li>\n</ol>\n<button id="next">Next, please</button>'
const NOW = '.now {\n  background-color: gold;\n}'
const FAMILY = '<ul id="family">\n  <li>Olga</li>\n  <li>Per</li>\n  <li>Kim</li>\n</ul>\n<p>Family: <span id="count"></span>, the oldest is <span id="oldest"></span></p>'

export default makeTopic({
  id: 'neighbors',
  title: 'Neighbors',
  paragraphs: [
    'Two cards with the same button. Which card should change after a click? The one the button is in. So you don\'t search the whole page. You start at the button, and look around:',
    code(...each('.card button', 'button', 'const card = button.closest(".card")\ncard.classList.add("sold")').split('\n')),
    '**Up.** `button.parentElement` is the element directly around it. `button.closest(".card")` goes further up, until something fits the selector. If nothing does, it gives `null`.',
    '**Down.** `card.children` is the list of the elements directly inside. `card.querySelector("p")` finds something further inside.',
    '**To the side.** `nextElementSibling` is the next element with the same parent, and `previousElementSibling` the one before. At the end of the row, both give `null`.',
    '**Which way is best?** `closest` and `querySelector` still work when somebody puts another `div` around the button. `parentElement.parentElement.children[2]` breaks at once. So go to a card with `closest`, and search from there.',
    '**Ask before you go on.** The last element has no next one. If you call something on `null`, the page stops with an error. An `if (next)` is enough.',
  ],
  sandboxCode: live(CARDS, each('.card button', 'button', 'const card = button.closest(".card")\ncard.classList.toggle("sold")'), SOLD),
  sandboxSnippets: [
    snippet('Open and close', live(FAQ, each('.question', 'question', 'const answer = question.nextElementSibling\nanswer.hidden = !answer.hidden'))),
    snippet('Up, down, aside', live('<ul>\n  <li>One</li>\n  <li id="here">Two</li>\n  <li>Three</li>\n</ul>', 'const here = document.querySelector("#here")\nconsole.log(here.parentElement)\nconsole.log(here.previousElementSibling.textContent)\nconsole.log(here.nextElementSibling.textContent)\nconsole.log(here.parentElement.children.length)')),
  ],
  readMore: MDN('Web/API/Element/closest', 'MDN: closest'),
  challenges: [
    task('easy', 'A family', {
      prompt: 'Show in `#count` how many children the list `#family` has, and in `#oldest` the name of the first one. Use `family.children`.',
      ...both(FAMILY, 'const family = document.querySelector("#family")\n', 'const family = document.querySelector("#family")\ndocument.querySelector("#count").textContent = family.children.length\ndocument.querySelector("#oldest").textContent = family.children[0].textContent'),
      hint: '`family.children` is a list. It has a `length`, and its first element is `family.children[0]`.',
      tests: [['There are 3', text('#count', '3')], ['The oldest is Olga', text('#oldest', 'Olga')], ['It asks the family', codeHas('children|firstElementChild')]],
    }),
    task('easy', 'Before and after', {
      prompt: 'Ben has the class `now`. Give his neighbor above the class `before`, and his neighbor below the class `after`. Start at `now`.',
      ...both('<ol>\n  <li>Ana</li>\n  <li class="now">Ben</li>\n  <li>Cleo</li>\n  <li>Dan</li>\n</ol>', 'const now = document.querySelector(".now")\n', 'const now = document.querySelector(".now")\nnow.previousElementSibling.classList.add("before")\nnow.nextElementSibling.classList.add("after")', NOW),
      hint: '`now.previousElementSibling` is Ana.',
      tests: [['Ana comes before', text('li.before', 'Ana')], ['Cleo comes after', text('li.after', 'Cleo')], ['Nobody else does', count('.before, .after', 2)]],
    }),
    task('easy', 'Around the button', {
      prompt: 'After a click, the box around the button gets the class `open`. Start at the button, and go one step up.',
      ...both('<div>\n  <button id="lid">Open the box</button>\n</div>\n<div>Another box</div>', 'const lid = document.querySelector("#lid")\n', 'const lid = document.querySelector("#lid")\nlid.addEventListener("click", () => {\n  lid.parentElement.classList.add("open")\n})', 'div {\n  padding: 20px;\n  background-color: tan;\n}\n\n.open {\n  background-color: gold;\n}'),
      hint: 'One step up is `lid.parentElement`.',
      tests: [['Everything is closed at first', count('.open', 0)], ['The box opens', after([click('#lid')], exists('div.open > #lid'))], ['The other one stays closed', after([click('#lid')], count('.open', 1))]],
    }),
    task('medium', 'Sold', {
      prompt: 'Each card has a button. After a click, **its** card gets the class `sold`, and the others stay as they are.',
      ...both(CARDS, '', each('.card button', 'button', 'button.closest(".card").classList.add("sold")'), SOLD),
      hint: 'Give each button a listener with a loop. Inside, `button.closest(".card")` is the right card.',
      tests: [['The bike is sold', after([click('.card:nth-of-type(1) button')], exists('.card.sold:nth-of-type(1)'))], ['The boat isn\'t', after([click('.card:nth-of-type(1) button')], count('.sold', 1))], ['The boat can be sold, too', after([click('.card:nth-of-type(2) button')], exists('.card.sold:nth-of-type(2)'))]],
    }),
    task('medium', 'Questions and answers', {
      prompt: 'A click on a question shows the answer that comes right after it. Another click hides it again.',
      ...both(FAQ, '', each('.question', 'question', 'const answer = question.nextElementSibling\nanswer.hidden = !answer.hidden')),
      hint: 'The answer is `question.nextElementSibling`.',
      tests: [['The first answer', after([click('.question:nth-of-type(1)')], shown('p:nth-of-type(1)'))], ['The second stays hidden', after([click('.question:nth-of-type(1)')], hidden('p:nth-of-type(2)'))], ['The second answer', after([click('.question:nth-of-type(2)')], shown('p:nth-of-type(2)'))], ['It can be closed', after(clicks('.question:nth-of-type(1)', 2), hidden('p:nth-of-type(1)'))]],
    }),
    task('medium', 'Next, please', {
      prompt: 'The class `now` moves on to the next one in the queue with each click. When nobody comes after, nothing happens, and there is no error.',
      ...both(QUEUE, '', listen('#next', 'const now = document.querySelector(".now")\nconst next = now.nextElementSibling\nif (next) {\n  now.classList.remove("now")\n  next.classList.add("now")\n}'), NOW),
      hint: 'Look for `.now` at each click again. If `nextElementSibling` is there, take the class from one and give it to the other.',
      tests: [['Cleo is next', after([click('#next')], text('.now', 'Cleo'))], ['It is only one', after([click('#next')], count('.now', 1))], ['Then Dan', after(clicks('#next', 2), text('.now', 'Dan'))], ['Dan is the last', after(clicks('#next', 4), text('.now', 'Dan'))]],
    }),
    task('hard', 'More and less', {
      prompt: 'Both items have a number, and a button on each side. `More` adds 1 to the number **in the same item**, and `Less` takes 1 away. It never goes below 0.',
      ...both(AMOUNT, '', script(each('.more', 'button', 'const amount = button.closest(".item").querySelector(".amount")\namount.textContent = Number(amount.textContent) + 1'), each('.less', 'button', 'const amount = button.closest(".item").querySelector(".amount")\namount.textContent = Math.max(0, Number(amount.textContent) - 1)'))),
      hint: 'First up, then down: `button.closest(".item").querySelector(".amount")`. Turn the text into a number before you add.',
      tests: [['The first is 2', after([click('.item:nth-of-type(1) .more')], text('.item:nth-of-type(1) .amount', '2'))], ['The second is still 5', after([click('.item:nth-of-type(1) .more')], text('.item:nth-of-type(2) .amount', '5'))], ['The second goes down', after(clicks('.item:nth-of-type(2) .less', 2), text('.item:nth-of-type(2) .amount', '3'))], ['Nothing goes below 0', after(clicks('.item:nth-of-type(1) .less', 3), text('.item:nth-of-type(1) .amount', '0'))]],
    }),
    task('hard', 'Somebody moved the button', {
      prompt: 'This page worked until somebody put a `div` around each button. Now the wrong thing is crossed out. Repair the script so that it still works if that happens again.',
      ...both('<div class="task">\n  <span class="text">Water the plants</span>\n  <div class="tools">\n    <button>Done</button>\n  </div>\n</div>\n<div class="task">\n  <span class="text">Feed the fish</span>\n  <div class="tools">\n    <button>Done</button>\n  </div>\n</div>', each('button', 'button', 'button.parentElement.classList.add("done")'), each('button', 'button', 'button.closest(".task").classList.add("done")'), '.done {\n  text-decoration: line-through;\n}'),
      hint: '`parentElement` is now the new `div`. Which word goes up until it finds `.task`?',
      tests: [['The plants are done', after([click('.task:nth-of-type(1) button')], exists('.task.done:nth-of-type(1)'))], ['The fish aren\'t', after([click('.task:nth-of-type(1) button')], count('.task.done', 1))], ['Only the task has the class', after([click('.task:nth-of-type(2) button')], count('.tools.done', 0))], ['It works at any depth', codeHas('closest')]],
    }),
    task('expert', 'Up in the list', {
      prompt: 'Each song has a button. A click swaps the **name** of the song with the one above it. The first song has nobody above, so nothing happens there.',
      ...both('<ol>\n  <li><span>Rain</span> <button>Up</button></li>\n  <li><span>Sun</span> <button>Up</button></li>\n  <li><span>Snow</span> <button>Up</button></li>\n</ol>', '', each('button', 'button', 'const song = button.closest("li")\nconst above = song.previousElementSibling\nif (above) {\n  const mine = song.querySelector("span")\n  const other = above.querySelector("span")\n  const name = mine.textContent\n  mine.textContent = other.textContent\n  other.textContent = name\n}')),
      hint: 'From the button to its `li`, and from there to `previousElementSibling`. To swap two texts, you need a third variable.',
      tests: [['Sun goes up', after([click('li:nth-child(2) button')], text('li:nth-child(1) span', 'Sun'))], ['Rain goes down', after([click('li:nth-child(2) button')], text('li:nth-child(2) span', 'Rain'))], ['Snow goes to the top', after([click('li:nth-child(3) button'), click('li:nth-child(2) button')], text('li:nth-child(1) span', 'Snow'))], ['The first one stays', after([click('li:nth-child(1) button')], text('li:nth-child(1) span', 'Rain'))]],
    }),
    task('expert', 'Two pets', {
      prompt: 'Write the whole page: two elements with the class `pet`. In each there is an `h2` with a name, a paragraph with the class `mood` that says `Hungry`, and a button.\n\nAfter a click on its button, a pet is `Happy`, its button is disabled, and the other pet isn\'t changed. Use one loop for both.',
      hint: 'Go through all the buttons in a pet. `button.closest(".pet").querySelector(".mood")` is the right paragraph.',
      solution: live('<div class="pet">\n  <h2>Momo</h2>\n  <p class="mood">Hungry</p>\n  <button>Feed</button>\n</div>\n<div class="pet">\n  <h2>Kiki</h2>\n  <p class="mood">Hungry</p>\n  <button>Feed</button>\n</div>', each('.pet button', 'button', 'const pet = button.closest(".pet")\npet.querySelector(".mood").textContent = "Happy"\nbutton.disabled = true')),
      tests: [['There are two pets with names', count('.pet h2', 2)], ['Both are hungry', count('.pet .mood', 2)], ['The first one is happy', after([click('.pet button')], text('.pet .mood', 'Happy'))], ['The other is still hungry', after([click('.pet button')], text('.pet .mood', 'Hungry'))], ['One button is off', after([click('.pet button')], count('.pet button:disabled', 1))], ['It is one loop', codeHas('querySelectorAll')]],
    }),
  ],
  questions: [
    mc('What is `button.parentElement`?', ['The element directly around the button', 'The first element of the page', 'The element before the button', 'The text of the button'], 0, 'One step up.', gives('document.querySelector("b").parentElement.id', 'a', '<div id="a"><b>x</b></div>')),
    mc('What does `button.closest(".card")` do?', ['It goes up until it finds `.card`', 'It finds the nearest card on the screen', 'It closes the card', 'It searches inside the button'], 0, 'It starts at the element itself, and stops at the first that fits.', gives('document.querySelector("b").closest(".card").id', 'x', '<div class="card" id="x"><p><b>y</b></p></div>')),
    mc('`last` is the last item of a list. What is `last.nextElementSibling`?', ['`null`', 'The first item', 'The list', '`undefined`'], 0, 'There is nobody after it. So ask with `if` first.', gives('document.querySelector("li").nextElementSibling', 'null', '<ul><li>a</li></ul>')),
    mc('What are the `children` of a list with three items?', ['The three items', 'The items, and everything in them', 'The text of the items', 'The lists after it'], 0, 'Only what stands directly inside.', gives('document.querySelector("ul").children.length', '2', '<ul><li><b>a</b></li><li>b</li></ul>')),
    mc('Why is `closest(".card")` safer than `parentElement.parentElement`?', ['It still works when an element is added in between', 'It is always faster', 'It never gives `null`', 'It also finds hidden cards'], 0, 'It says what you mean, and not how many steps it takes.'),
    mc('`el.closest(".menu")`, but there is no `.menu` around it. What do you get?', ['`null`', 'The whole page', 'An empty list', 'An error at once'], 0, 'The error only comes when you go on with it.', gives('document.querySelector("b").closest(".menu")', 'null', '<b>x</b>')),
    mc('How do you find the price inside `card`?', ['`card.querySelector(".price")`', '`document.querySelector("card .price")`', '`card.closest(".price")`', '`card.price`'], 0, '`closest` goes up. For things inside, use `querySelector`.', gives('document.querySelector("div").querySelector(".price").textContent', '3', '<div><i class="price">3</i></div>')),
    mc('Between two paragraphs there is a comment. What is `nextElementSibling` of the first?', ['The second paragraph', 'The comment', '`null`', 'The text between them'], 0, 'Only elements count.', gives('document.querySelector("p").nextElementSibling.textContent', 'b', '<p>a</p><!-- hi --><p>b</p>')),
    qShort('Which property gives the element that comes right before this one? Write only its name.', 'previousElementSibling', 'The other direction is `nextElementSibling`.', gives('document.querySelector("#b").previousElementSibling.id', 'a', '<i id="a"></i><i id="b"></i>')),
  ],
})
