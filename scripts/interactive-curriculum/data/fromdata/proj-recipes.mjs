// Pages from data, easy side quest: The recipe book. Cards, one open recipe, for how many people, favorites, search.
import { after, attribute, click, clicks, code, codeHas, count, exists, hidden, live, makeProject, mc, MDN, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'
import { EL } from './edit.mjs'

const BOOK = 'const recipes = [\n  { id: 1, name: "Pancakes", picture: "cake.svg", minutes: 20, people: 2, things: [\n    { name: "eggs", many: 2 },\n    { name: "g flour", many: 200 },\n  ] },\n  { id: 2, name: "Pizza", picture: "pizza.svg", minutes: 60, people: 4, things: [\n    { name: "g flour", many: 500 },\n    { name: "tomatoes", many: 6 },\n  ] },\n  { id: 3, name: "Iced coffee", picture: "coffee.svg", minutes: 5, people: 1, things: [\n    { name: "cups of coffee", many: 1 },\n    { name: "ice cubes", many: 4 },\n  ] },\n]'
const CARDS = '<main id="cards"></main>'
const CSS = '#cards {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n}\n\n.card {\n  width: 140px;\n  padding: 8px;\n  border: 1px solid lightgray;\n  border-radius: 8px;\n}\n\nimg {\n  width: 60px;\n}'
const CARD = 'function card(recipe) {\n  return el("article", { className: "card" },\n    el("img", { src: recipe.picture, alt: "" }),\n    el("h2", {}, recipe.name),\n    el("p", {}, `${recipe.minutes} minutes`),\n  )\n}'
const SHOW = 'document.querySelector("#cards").replaceChildren(...recipes.map(card))'
const OPEN_PAGE = '<nav id="menu"></nav>\n<h2 id="name"></h2>\n<ul id="things"></ul>'
const MENU = 'document.querySelector("#menu").append(...recipes.map((recipe) =>\n  el("button", { onclick: () => show(recipe) }, recipe.name),\n))'

export default makeProject('easy', {
  id: 'proj_recipes',
  title: 'The recipe book',
  paragraphs: [
    'A recipe book from data: cards with pictures, a page for each recipe, the right amounts for any number of people, and a heart for the best ones.',
    'Each recipe is an object, and has a list of `things` in it. The script never needs to know which recipes there are. If you add one to the data, it appears everywhere.',
    '**The right amounts:** the recipe is for `people`. For another number, it is `many / recipe.people * wanted`. Always calculate from the recipe, and never from what is on the page, otherwise small mistakes add up.',
    '**What is open, and for how many,** belongs into the state. **What is in a recipe,** belongs into the data, and never changes.',
  ],
  sandboxCode: live(CARDS, script(BOOK, EL, CARD, SHOW), CSS),
  sandboxSnippets: [
    snippet('For more people', live('<p>Look at the console.</p>', 'const flour = 200\nconst people = 2\nfor (const wanted of [1, 2, 3, 5]) {\n  console.log(wanted, "people:", flour / people * wanted, "g")\n}')),
  ],
  readMore: MDN('Web/JavaScript/Guide/Working_with_objects', 'MDN: Working with objects'),
  challenges: [
    task('easy', 'The cards', {
      prompt: 'Write `card(recipe)`: an `article` with the class `card`, in it an `img` with the picture (and an empty `alt`), an `h2` with the name, and a `p` such as `20 minutes`.',
      ...both(CARDS, script(BOOK, EL, 'function card(recipe) {\n  return el("article", { className: "card" })\n}', SHOW), script(BOOK, EL, CARD, SHOW), CSS),
      hint: '`el("img", { src: recipe.picture, alt: "" })`, then the `h2` and the `p`.',
      tests: [['Three cards', count('.card h2', 3)], ['A name', text('.card:nth-child(2) h2', 'Pizza')], ['Its picture', attribute('.card:nth-child(2) img', 'src', 'pizza.svg')], ['The time', text('.card:nth-child(1) p', '20 minutes')]],
    }),
    task('easy', 'Open a recipe', {
      prompt: 'Write `show(recipe)`: `#name` gets the name, and `#things` an `li` for each thing, such as `2 eggs`. The first recipe is open at the start.',
      ...both(OPEN_PAGE, script(BOOK, EL, 'function show(recipe) {\n  \n}', MENU), script(BOOK, EL, 'function show(recipe) {\n  document.querySelector("#name").textContent = recipe.name\n  document.querySelector("#things").replaceChildren(...recipe.things.map((thing) =>\n    el("li", {}, `${thing.many} ${thing.name}`),\n  ))\n}', MENU, 'show(recipes[0])')),
      hint: 'And in the last line: `show(recipes[0])`.',
      tests: [['Pancakes at first', text('#name', 'Pancakes')], ['With eggs', text('#things li:nth-child(1)', '2 eggs')], ['Pizza', after([click('#menu button:nth-child(2)')], text('#name', 'Pizza'))], ['Tomatoes', after([click('#menu button:nth-child(2)')], text('#things li:nth-child(2)', '6 tomatoes'))], ['Nothing is left over', after([click('#menu button:nth-child(2)')], count('#things li', 2))]],
    }),
    task('medium', 'For how many?', {
      prompt: 'The pancakes are for 2 people. `#less` and `#more` change the number in `people`, but not below 1. Write `draw()`: it shows the number in `#people`, and the right amounts in `#things`.',
      ...both('<h2>Pancakes</h2>\n<button id="less">−</button>\n<b id="people"></b> people\n<button id="more">+</button>\n<ul id="things"></ul>', script(BOOK, EL, 'const recipe = recipes[0]\nlet people = recipe.people', 'function draw() {\n  \n}', 'draw()'), script(BOOK, EL, 'const recipe = recipes[0]\nlet people = recipe.people', 'function draw() {\n  document.querySelector("#people").textContent = people\n  document.querySelector("#things").replaceChildren(...recipe.things.map((thing) =>\n    el("li", {}, `${thing.many / recipe.people * people} ${thing.name}`),\n  ))\n}', listen('#less', 'people = Math.max(1, people - 1)\ndraw()'), listen('#more', 'people = people + 1\ndraw()'), 'draw()')),
      hint: '`thing.many / recipe.people * people`',
      tests: [['Two at first', text('#people', '2')], ['For three', after([click('#more')], text('#things li:nth-child(2)', '300 g flour'))], ['For one', after([click('#less')], text('#things li:nth-child(1)', '1 eggs'))], ['Not for nobody', after(clicks('#less', 3), text('#people', '1'))], ['There and back', after([...clicks('#more', 3), ...clicks('#less', 3)], text('#things li:nth-child(1)', '2 eggs'))]],
    }),
    task('medium', 'With a heart', {
      prompt: 'Each card has a button `.heart`: `♡`, and after a click `♥`. The `id`s of the loved ones are in the list `loved`. Those come **first**, and otherwise the order stays. `#many` says how many there are.',
      ...both(`<p>Loved: <b id="many"></b></p>\n${CARDS}`, script(BOOK, EL, 'let loved = []', 'function draw() {\n  document.querySelector("#cards").replaceChildren(...recipes.map((recipe) =>\n    el("article", { className: "card" },\n      el("h2", {}, recipe.name),\n    ),\n  ))\n}', 'draw()'), script(BOOK, EL, 'let loved = []', 'function love(id) {\n  loved = loved.includes(id) ? loved.filter((one) => one !== id) : [...loved, id]\n  draw()\n}', 'function draw() {\n  const sorted = recipes.toSorted((a, b) => loved.includes(b.id) - loved.includes(a.id))\n  document.querySelector("#cards").replaceChildren(...sorted.map((recipe) =>\n    el("article", { className: "card" },\n      el("h2", {}, recipe.name),\n      el("button", { className: "heart", onclick: () => love(recipe.id) }, loved.includes(recipe.id) ? "♥" : "♡"),\n    ),\n  ))\n  document.querySelector("#many").textContent = loved.length\n}', 'draw()'), CSS),
      hint: '`true - false` is 1. So `loved.includes(b.id) - loved.includes(a.id)` puts the loved ones to the front.',
      tests: [['Three empty hearts', count('.heart', 3)], ['None yet', text('#many', '0')], ['Pizza comes first', after([click('.card:nth-child(2) .heart')], text('.card:nth-child(1) h2', 'Pizza'))], ['With a full heart', after([click('.card:nth-child(2) .heart')], text('.card:nth-child(1) .heart', '♥'))], ['One', after([click('.card:nth-child(2) .heart')], text('#many', '1'))], ['Not any more', after([click('.card:nth-child(2) .heart'), click('.card:nth-child(1) .heart')], text('.card:nth-child(1) h2', 'Pancakes'))]],
    }),
    task('hard', 'What do I have at home?', {
      prompt: 'Above the cards, there is a checkbox for each thing that is needed in any recipe, each only once, with its name as the `value`. Whoever ticks some only sees the recipes in which **all** of them are needed. `#none` can only be seen if there is no such recipe.',
      ...both('<div id="kitchen"></div>\n<p id="none">Nothing fits.</p>\n<ul id="found"></ul>', script(BOOK, EL) + '\n', script(BOOK, EL, 'const things = [...new Set(recipes.flatMap((recipe) => recipe.things.map((thing) => thing.name)))]\ndocument.querySelector("#kitchen").append(...things.map((thing) =>\n  el("label", {}, el("input", { type: "checkbox", value: thing, onchange: draw }), ` ${thing} `),\n))', 'function draw() {\n  const wanted = [...document.querySelectorAll("#kitchen :checked")].map((box) => box.value)\n  const found = recipes.filter((recipe) =>\n    wanted.every((name) => recipe.things.some((thing) => thing.name === name)),\n  )\n  document.querySelector("#found").replaceChildren(...found.map((recipe) => el("li", {}, recipe.name)))\n  document.querySelector("#none").hidden = found.length > 0\n}', 'draw()'), 'label {\n  display: block;\n}'),
      hint: '`recipes.flatMap((recipe) => …)` makes one list out of several. And then: `wanted.every((name) => recipe.things.some((thing) => thing.name === name))`.',
      tests: [['Five things, each once', count('#kitchen input[type="checkbox"]', 5)], ['All at first', count('#found li', 3)], ['With flour', after([click('[value="g flour"]')], count('#found li', 2))], ['With flour and eggs', after([click('[value="g flour"]'), click('[value="eggs"]')], text('#found li:only-child', 'Pancakes'))], ['Nothing fits', after([click('[value="eggs"]'), click('[value="tomatoes"]')], shown('#none'))], ['Otherwise hidden', hidden('#none')]],
    }),
    task('expert', 'The whole book', {
      prompt: 'Write the whole page: at least three recipes in the data, each with `name`, `minutes`, `people` and a list `things` with `name` and `many`.\n\n- `#cards` shows each as a `.card` with an `h2` and a button `.open`\n- `#quick` is a checkbox: only recipes up to 30 minutes. There is at least one, and at least one takes longer\n- `.open` shows the recipe in `#page`: `h2`, and an `li` for each thing. `#cards` is hidden then\n- in `#page`, there is a button `.back`, which leads back to the cards, and a field `.people` (a number) with the number of people; when it changes, the amounts change as well\n- `#page` is hidden as long as no recipe is open',
      hint: 'The state: `{ open: null, people: 0, quick: false }`. When the number changes, only draw the list anew, and not the field.',
      solution: live('<label><input id="quick" type="checkbox"> Quick ones only</label>\n<main id="cards"></main>\n<section id="page" hidden></section>', script('const recipes = [\n  { name: "Pancakes", minutes: 20, people: 2, things: [{ name: "eggs", many: 2 }, { name: "g flour", many: 200 }] },\n  { name: "Pizza", minutes: 60, people: 4, things: [{ name: "g flour", many: 500 }, { name: "tomatoes", many: 6 }] },\n  { name: "Salad", minutes: 10, people: 1, things: [{ name: "tomatoes", many: 2 }, { name: "onions", many: 1 }] },\n]', EL, `${find({ cards: '#cards', page: '#page', quick: '#quick' })}`, 'function lines(recipe, people) {\n  return recipe.things.map((thing) => el("li", {}, `${thing.many / recipe.people * people} ${thing.name}`))\n}', 'function open(recipe) {\n  const list = el("ul", {}, ...lines(recipe, recipe.people))\n  const people = el("input", {\n    className: "people",\n    type: "number",\n    min: 1,\n    value: recipe.people,\n    ariaLabel: "People",\n    oninput: () => list.replaceChildren(...lines(recipe, Number(people.value))),\n  })\n  page.replaceChildren(el("h2", {}, recipe.name), people, list, el("button", { className: "back", onclick: back }, "Back"))\n  page.hidden = false\n  cards.hidden = true\n}', 'function back() {\n  page.hidden = true\n  cards.hidden = false\n}', 'function draw() {\n  const found = recipes.filter((recipe) => !quick.checked || recipe.minutes <= 30)\n  cards.replaceChildren(...found.map((recipe) =>\n    el("article", { className: "card" },\n      el("h2", {}, recipe.name),\n      el("button", { className: "open", onclick: () => open(recipe) }, "Open"),\n    ),\n  ))\n}', 'quick.addEventListener("change", draw)\ndraw()')),
      tests: [['Three cards', exists('.card:nth-child(3) h2')], ['No recipe is open', hidden('#page')], ['Open', after([click('.open')], shown('#page'))], ['With its things', after([click('.open')], exists('#page h2:not(:empty) ~ * li, #page h2:not(:empty) ~ li, #page li'))], ['The cards are gone', after([click('.open')], hidden('#cards'))], ['Back', after([click('.open'), click('.back')], shown('#cards'))], ['The list stays when the number changes', after([click('.open'), type('.people', '0')], exists('#page li'))], ['Quick ones', after([click('#quick')], exists('.card'))], ['Not all of them', codeHas('30')], ['A field', after([click('.open')], exists('#page input.people[type="number"]'))]],
    }),
  ],
  questions: [
    mc('A recipe for 4 people needs 6 tomatoes. How many are they for 2?', ['3', '6', '12', '2'], 0, '6 / 4 * 2', gives('6 / 4 * 2', '3')),
    mc('Why always calculate from the recipe, and not from the last number on the page?', ['Otherwise small mistakes add up', 'It is shorter', 'The page has no numbers', 'Because of the colors'], 0, 'And whoever goes down to 0 could never come back.'),
    mc('What does `flatMap` do?', ['It makes one single list out of the lists for each entry', 'It draws a map', 'It sorts a list', 'It turns a list around'], 0, 'With `map`, you would get lists in a list.', gives('[1, 2].flatMap((x) => [x, x]).join("")', '1122')),
    mc('What does `wanted.every(…)` give if `wanted` is empty?', ['`true`', '`false`', '`undefined`', 'An error'], 0, 'There is nothing that doesn\'t fit. So without a tick, you see everything.', gives('[].every((x) => false)', 'true')),
    mc('What is `true - false`?', ['1', '`true`', '`NaN`', '0'], 0, 'Good for sorting by yes or no.', gives('true - false', '1')),
    qShort('Which function asks whether **all** entries fit?', 'every', 'And `some` asks whether at least one does.'),
  ],
})
