// Finding side quest (medium): A café menu. Prices from notes, a filter, a bill and a color for each part.
import { after, attribute, click, clicks, codeHas, count, exists, hidden, live, makeProject, mc, qShort, shown, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const DISH = (name, price, kind) => `<div class="dish" data-price="${price}" data-kind="${kind}">\n  <h3>${name}</h3>\n  <button class="add">Add</button>\n  <span class="many">0</span>\n</div>`
const DISHES = [['Tomato soup', 5, 'food'], ['Lemonade', 3, 'drink'], ['Cheese toast', 4, 'food']].map((dish) => DISH(...dish)).join('\n')
const FILTER = '<button data-show="food">Food</button>\n<button data-show="drink">Drinks</button>\n<button data-show="all">Everything</button>'
const ADD = 'const many = button.closest(".dish").querySelector(".many")\nmany.textContent = Number(many.textContent) + 1'
const BILL = 'function draw() {\n  let sum = 0\n  for (const dish of document.querySelectorAll(".dish")) {\n    sum += Number(dish.dataset.price) * Number(dish.querySelector(".many").textContent)\n  }\n  document.querySelector("#bill").textContent = `$${sum}`\n}'
const SHOW = 'for (const dish of document.querySelectorAll(".dish")) {\n  dish.hidden = button.dataset.show !== "all" && dish.dataset.kind !== button.dataset.show\n}'
const add = (n) => click(`.dish:nth-of-type(${n}) .add`)

export default makeProject('medium', {
  id: 'proj_menu',
  title: 'The menu of a café',
  paragraphs: [
    'Rosa has a small café, and wants a menu that people can use at their table. Each dish knows its price and its kind, as notes in the HTML:',
    '- a price next to each name, from the note\n- a button that adds one to your order\n- a bill that is always right\n- a filter: only food, or only drinks\n- a search',
    '**From the button to the dish.** Every button stands in its dish. So `button.closest(".dish")` is the way up, and `querySelector` the way down again.',
    '**The bill** is worked out anew each time, from what stands on the page. That\'s easier than to remember what has changed.',
  ],
  sandboxCode: live(`${DISHES}\n<p>Bill: <strong id="bill">$0</strong></p>`, script(BILL, each('.add', 'button', ADD + '\ndraw()'))),
  sandboxSnippets: [
    snippet('The filter', live(`${FILTER}\n${DISHES}`, each('[data-show]', 'button', SHOW))),
  ],
  challenges: [
    task('easy', 'What does it cost?', {
      prompt: 'Write the price behind each name, from the note of the dish: `Tomato soup, $5`.',
      ...both(DISHES, '', 'for (const dish of document.querySelectorAll(".dish")) {\n  dish.querySelector("h3").textContent += `, $${dish.dataset.price}`\n}'),
      hint: 'Go through the dishes. In each one, find the `h3`, and add something with `+=`.',
      tests: [['The soup', text('.dish:nth-of-type(1) h3', 'Tomato soup, $5')], ['The lemonade', text('.dish:nth-of-type(2) h3', 'Lemonade, $3')], ['The prices come from the notes', codeHas('dataset')]],
    }),
    task('medium', 'One more', {
      prompt: 'Each click on `Add` makes the number in **its** dish one bigger.',
      ...both(DISHES, '', each('.add', 'button', ADD)),
      hint: 'Up to `.dish`, and down to `.many`. The text there has to become a number before you add 1.',
      tests: [['One soup', after([add(1)], text('.dish:nth-of-type(1) .many', '1'))], ['Three toasts', after([add(3), add(3), add(3)], text('.dish:nth-of-type(3) .many', '3'))], ['Nobody wanted lemonade', after([add(1), add(3)], text('.dish:nth-of-type(2) .many', '0'))]],
    }),
    task('medium', 'Only drinks', {
      prompt: 'The buttons only show the dishes of their kind. `Everything` shows them all.',
      ...both(`${FILTER}\n${DISHES}`, '', each('[data-show]', 'button', SHOW)),
      hint: 'A dish is hidden if the button doesn\'t say `all`, **and** the kinds are different.',
      tests: [['Only the lemonade', after([click('[data-show="drink"]')], count('.dish:not([hidden])', 1))], ['Food', after([click('[data-show="food"]')], count('.dish:not([hidden])', 2))], ['Everything', after([click('[data-show="drink"]'), click('[data-show="all"]')], count('.dish:not([hidden])', 3))]],
    }),
    task('hard', 'The bill', {
      prompt: 'The numbers already go up. Now `#bill` shows after each click what everything costs together, such as `$14`.',
      ...both(`${DISHES}\n<p>Bill: <strong id="bill">$0</strong></p>`, each('.add', 'button', ADD), script(BILL, each('.add', 'button', ADD + '\ndraw()'))),
      hint: 'Write a function `draw()`. It goes through all the dishes, and adds up the price times the number. Call it at the end of the listener.',
      tests: [['One soup', after([add(1)], text('#bill', '$5'))], ['Soup and two lemonades', after([add(1), add(2), add(2)], text('#bill', '$11'))], ['The numbers are right, too', after([add(2), add(2)], text('.dish:nth-of-type(2) .many', '2'))]],
    }),
    task('hard', 'Where is the toast?', {
      prompt: 'While somebody types into the field, only the dishes can be seen that have these letters in their name. Capital letters don\'t matter. If none is left, the paragraph `#none` shows up, and otherwise it is hidden.',
      ...both(`<label for="search">Search</label>\n<input id="search">\n${DISHES}\n<p id="none" hidden>We don't have that.</p>`, `${find({ search: '#search', none: '#none' })}\n`, script(find({ search: '#search', none: '#none' }), on('search', 'input', 'let found = 0\nfor (const dish of document.querySelectorAll(".dish")) {\n  const name = dish.querySelector("h3").textContent.toLowerCase()\n  const fits = name.includes(search.value.toLowerCase())\n  dish.hidden = !fits\n  if (fits) {\n    found += 1\n  }\n}\nnone.hidden = found > 0'))),
      hint: '`name.includes("toa")` is `true` for `"cheese toast"`. Count the dishes that fit.',
      tests: [['The toast', after([type('#search', 'toast')], count('.dish:not([hidden])', 1))], ['Capital letters don\'t matter', after([type('#search', 'LEMON')], count('.dish[data-kind="drink"]:not([hidden])', 1))], ['Part of a word is enough', after([type('#search', 'to')], count('.dish:not([hidden])', 2))], ['Nothing found', after([type('#search', 'sushi')], shown('#none'))], ['Everything comes back', after([type('#search', 'sushi'), type('#search', '')], count('.dish:not([hidden])', 3))], ['The message goes away', after([type('#search', 'sushi'), type('#search', '')], hidden('#none'))]],
    }),
    task('expert', 'Take one back', {
      prompt: 'Now each dish also has a button `.less`. Write the whole script:\n\n- `.add` adds one, and `.less` takes one away, but never below 0\n- `.less` is disabled as long as the number is 0, right from the start\n- a dish that somebody has ordered has the class `ordered`\n- `#bill` is always right',
      ...both(`${DISHES.replaceAll('  <span class="many">0</span>', '  <span class="many">0</span>\n  <button class="less">Less</button>')}\n<p>Bill: <strong id="bill">$0</strong></p>`, 'const dishes = document.querySelectorAll(".dish")\n', script('const dishes = document.querySelectorAll(".dish")', 'function draw() {\n  let sum = 0\n  for (const dish of dishes) {\n    const many = Number(dish.querySelector(".many").textContent)\n    dish.querySelector(".less").disabled = many === 0\n    dish.classList.toggle("ordered", many > 0)\n    sum += Number(dish.dataset.price) * many\n  }\n  document.querySelector("#bill").textContent = `$${sum}`\n}', 'function change(dish, by) {\n  const many = dish.querySelector(".many")\n  many.textContent = Math.max(0, Number(many.textContent) + by)\n  draw()\n}', 'for (const dish of dishes) {\n  dish.querySelector(".add").addEventListener("click", () => change(dish, 1))\n  dish.querySelector(".less").addEventListener("click", () => change(dish, -1))\n}', 'draw()'), '.ordered {\n  background-color: honeydew;\n}'),
      hint: 'Go through the dishes, not through the buttons. Then `dish` is known in both listeners. Everything you see is decided in `draw()`.',
      tests: [['Less is off at first', count('.less:disabled', 3)], ['Two soups', after([add(1), add(1)], text('.dish:nth-of-type(1) .many', '2'))], ['One back', after([add(1), add(1), click('.dish:nth-of-type(1) .less')], text('#bill', '$5'))], ['The soup is ordered', after([add(1)], exists('.dish.ordered:nth-of-type(1)'))], ['Not any more', after([add(1), click('.dish:nth-of-type(1) .less')], count('.ordered', 0))], ['Less is off again', after([add(1), click('.dish:nth-of-type(1) .less')], count('.less:disabled', 3))], ['The bill is empty', after([add(1), click('.dish:nth-of-type(1) .less')], text('#bill', '$0'))]],
    }),
  ],
  questions: [
    mc('How do you get from a button to the price of its dish?', ['`button.closest(".dish").dataset.price`', '`button.dataset.dish.price`', '`document.querySelector(".dish").dataset.price`', '`button.price`'], 0, 'The third one would always be the first dish.', gives('document.querySelector("button").closest(".dish").dataset.price', '4', '<div class="dish" data-price="4"><button>x</button></div>')),
    mc('Why is the bill worked out from the beginning each time?', ['So a mistake can\'t stay and grow', 'It is the only way', 'The page is loaded again each time', 'It uses less memory'], 0, 'What counts is only what stands on the page now.'),
    mc('What does `"cheese toast".includes("toa")` give?', ['`true`', '`"toa"`', '`7`', '`false`'], 0, 'It asks whether the letters are somewhere in the text.', gives('"cheese toast".includes("toa")', 'true')),
    mc('What does every text include?', ['The empty text `""`', 'A space', 'The letter `a`', 'A capital letter'], 0, 'So an empty search field shows everything, without an extra `if`.', gives('"tea".includes("")', 'true')),
    mc('What does `dish.classList.toggle("ordered", many > 0)` do when `many` is 0?', ['It makes sure that the class isn\'t there', 'It adds the class', 'It switches the class', 'It deletes the dish'], 0, '`0 > 0` is `false`.', does('<p class="ordered">x</p>', 'document.querySelector("p").classList.toggle("ordered", 0 > 0)', count('.ordered', 0))),
    qShort('Which function of a text makes small letters of it? Write only its name.', 'toLowerCase', 'Do it on both sides before you compare.', gives('"TEA".toLowerCase()', 'tea')),
  ],
})
