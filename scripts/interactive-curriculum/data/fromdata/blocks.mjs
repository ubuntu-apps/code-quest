// Pages from data: Your own building blocks. A helper el(), children, options, blocks made of blocks, listeners in blocks.
import { after, attribute, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text } from '../_builders.mjs'
import { both, does, gives, listen, script } from '../_script.mjs'

const EL = 'function el(tag, settings = {}, ...children) {\n  const element = Object.assign(document.createElement(tag), settings)\n  element.append(...children)\n  return element\n}'
const PEOPLE = 'const people = [\n  { name: "Ada", job: "Writer", online: true },\n  { name: "Bo", job: "Baker", online: false },\n]'
const CARD = 'function card(person) {\n  return el("article", { className: "card" },\n    el("h3", {}, person.name),\n    el("p", {}, person.job),\n  )\n}'
const SHOW = 'document.querySelector("#people").append(...people.map(card))'
const PLACE = '<main id="people"></main>'

export default makeTopic({
  id: 'own_blocks',
  title: 'Your own building blocks',
  paragraphs: [
    '`createElement`, `textContent`, `append`, again and again: that\'s a lot to type and to read. So write a small helper once, and from then on, the script looks like the page it makes:',
    code(...EL.split('\n')),
    code(...CARD.split('\n')),
    '**`Object.assign(element, settings)`** sets everything from the object on the element: `className`, `id`, `href`, `hidden`, `disabled`, and also `onclick`.',
    '**`...children`** collects everything that comes after the settings. These can be texts or elements. `append` takes both.',
    '**It is safe.** Texts stay texts, even if somebody has `<b>` in their name.',
    '**Blocks made of blocks.** `card` uses `el`, a list uses `card`, and the page uses the list. Each function has one job.',
    '**`onclick` in the settings:** `el("button", { onclick: () => remove(person.id) }, "Delete")`. The function knows right away which person it is about. No searching with `closest` any more.',
    '**With attributes, be careful:** `Object.assign` sets properties. For `aria-…` and `data-…`, you still need `setAttribute` or `dataset`.',
  ],
  sandboxCode: live(PLACE, script(PEOPLE, EL, CARD, SHOW), '.card {\n  margin: 8px;\n  padding: 8px;\n  border: 1px solid gray;\n}'),
  sandboxSnippets: [
    snippet('A button that knows its person', live(PLACE, script(PEOPLE, EL, 'for (const person of people) {\n  document.querySelector("#people").append(\n    el("button", { onclick: () => console.log("Hello,", person.name) }, person.name),\n  )\n}'))),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/Object/assign', 'MDN: Object.assign'),
  challenges: [
    task('easy', 'Use the helper', {
      prompt: '`el` is ready. Put an `h1` with the text `Hello` and a `p` with the class `small` and the text `Nice to see you` into `#page`.',
      ...both('<main id="page"></main>', `${EL}\n`, script(EL, 'document.querySelector("#page").append(\n  el("h1", {}, "Hello"),\n  el("p", { className: "small" }, "Nice to see you"),\n)')),
      hint: '`el("p", { className: "small" }, "Nice to see you")`',
      tests: [['The title', text('#page h1', 'Hello')], ['The paragraph', text('#page p.small', 'Nice to see you')]],
    }),
    task('easy', 'One card', {
      prompt: 'Write `card(person)` with `el`: an `article` with the class `card`, in it an `h3` with the name and a `p` with the job.',
      ...both(PLACE, script(PEOPLE, EL, 'function card(person) {\n  return el("article")\n}', SHOW), script(PEOPLE, EL, CARD, SHOW)),
      hint: 'The children come after the settings: `el("article", { className: "card" }, el("h3", {}, person.name), …)`.',
      tests: [['Two cards', count('article.card', 2)], ['A name', text('.card:nth-child(1) h3', 'Ada')], ['A job', text('.card:nth-child(2) p', 'Baker')]],
    }),
    task('easy', 'It has no settings', {
      prompt: 'The links appear, but lead nowhere and have no class. The helper forgets its `settings`. Repair `el`.',
      ...both('<nav id="menu"></nav>', script('function el(tag, settings = {}, ...children) {\n  const element = document.createElement(tag)\n  element.append(...children)\n  return element\n}', 'document.querySelector("#menu").append(\n  el("a", { href: "#home", className: "link" }, "Home"),\n  el("a", { href: "#shop", className: "link" }, "Shop"),\n)'), script(EL, 'document.querySelector("#menu").append(\n  el("a", { href: "#home", className: "link" }, "Home"),\n  el("a", { href: "#shop", className: "link" }, "Shop"),\n)'), '.link {\n  margin-right: 10px;\n}'),
      hint: '`Object.assign(element, settings)` sets them all.',
      tests: [['The first link', attribute('#menu a:nth-child(1)', 'href', '#home')], ['The second', attribute('#menu a:nth-child(2)', 'href', '#shop')], ['The class', count('#menu .link', 2)]],
    }),
    task('medium', 'Only sometimes', {
      prompt: 'Whoever is online also has a `span` with the class `dot` and the text `online` in the card. The others don\'t have it at all. Use `...(person.online ? [ … ] : [])`.',
      ...both(PLACE, script(PEOPLE, EL, CARD, SHOW), script(PEOPLE, EL, 'function card(person) {\n  return el("article", { className: "card" },\n    el("h3", {}, person.name),\n    el("p", {}, person.job),\n    ...(person.online ? [el("span", { className: "dot" }, "online")] : []),\n  )\n}', SHOW)),
      hint: 'The three dots put in either one element or none.',
      tests: [['Ada is online', text('.card:nth-child(1) .dot', 'online')], ['Bo isn\'t', count('.dot', 1)], ['No strange texts', text('.card:nth-child(2)', 'BoBaker')]],
    }),
    task('medium', 'A button that knows', {
      prompt: 'Each card has a button `Greet`. A click shows `Hello, Ada!` in `#info`, with the right name. Give the button its `onclick` in the settings.',
      ...both(`${PLACE}\n<p id="info"></p>`, script(PEOPLE, EL, CARD, SHOW), script(PEOPLE, EL, 'function greet(person) {\n  document.querySelector("#info").textContent = `Hello, ${person.name}!`\n}', 'function card(person) {\n  return el("article", { className: "card" },\n    el("h3", {}, person.name),\n    el("p", {}, person.job),\n    el("button", { onclick: () => greet(person) }, "Greet"),\n  )\n}', SHOW)),
      hint: '`{ onclick: () => greet(person) }`. The arrow function remembers its person.',
      tests: [['Two buttons', count('.card button', 2)], ['Ada', after([click('.card:nth-child(1) button')], text('#info', 'Hello, Ada!'))], ['Bo', after([click('.card:nth-child(2) button')], text('#info', 'Hello, Bo!'))]],
    }),
    task('medium', 'Notes as well', {
      prompt: 'Extend `el`: if the settings have `data`, each entry becomes a note on the element. `el("li", { data: { id: 7 } }, "Tea")` gives `<li data-id="7">Tea</li>`. Everything else stays as it is.',
      ...both('<ul id="list"></ul>', script(EL, 'document.querySelector("#list").append(\n  el("li", { data: { id: 7, kind: "drink" } }, "Tea"),\n  el("li", { className: "last" }, "Cake"),\n)'), script('function el(tag, { data = {}, ...settings } = {}, ...children) {\n  const element = Object.assign(document.createElement(tag), settings)\n  Object.assign(element.dataset, data)\n  element.append(...children)\n  return element\n}', 'document.querySelector("#list").append(\n  el("li", { data: { id: 7, kind: "drink" } }, "Tea"),\n  el("li", { className: "last" }, "Cake"),\n)')),
      hint: '`Object.assign(element.dataset, settings.data)` sets all the notes. If there are none, it does no harm.',
      tests: [['The first note', attribute('#list li:nth-child(1)', 'data-id', '7')], ['The second', attribute('#list li:nth-child(1)', 'data-kind', 'drink')], ['Without notes, it still works', text('.last', 'Cake')]],
    }),
    task('hard', 'Blocks made of blocks', {
      prompt: 'Write two blocks: `badge(words)` gives a `span` with the class `badge`. `product(thing)` gives an `li` with a `b` for the name, and a `badge` for each of its `labels`. Then show all products in `#shop`.',
      ...both('<ul id="shop"></ul>', script('const things = [\n  { name: "Tent", labels: ["new", "light"] },\n  { name: "Map", labels: [] },\n  { name: "Lamp", labels: ["sale"] },\n]', EL) + '\n', script('const things = [\n  { name: "Tent", labels: ["new", "light"] },\n  { name: "Map", labels: [] },\n  { name: "Lamp", labels: ["sale"] },\n]', EL, 'const badge = (words) => el("span", { className: "badge" }, words)\nconst product = (thing) => el("li", {}, el("b", {}, thing.name), ...thing.labels.map(badge))', 'document.querySelector("#shop").append(...things.map(product))'), '.badge {\n  margin-left: 6px;\n  padding: 0 6px;\n  border-radius: 8px;\n  background-color: gold;\n}'),
      hint: '`...thing.labels.map(badge)` as the last children. With an empty list, there is simply nothing.',
      tests: [['Three products', count('#shop > li', 3)], ['The name', text('li:nth-child(1) b', 'Tent')], ['Two labels', count('li:nth-child(1) .badge', 2)], ['None', count('li:nth-child(2) .badge', 0)], ['The right one', text('li:nth-child(3) .badge', 'sale')], ['A block for labels', codeHas('map\\(\\s*badge|badge\\(')]],
    }),
    task('hard', 'A block with its own life', {
      prompt: '`counter(name)` gives a `div` with the class `counter`: the name, a `b` with its number (0 at first), and a button `+`. Each counter counts for itself. Three of them are on the page.',
      ...both('<main id="page"></main>', script(EL, 'function counter(name) {\n  return el("div", { className: "counter" }, `${name} `)\n}', 'document.querySelector("#page").append(...["Cats", "Dogs", "Birds"].map(counter))'), script(EL, 'function counter(name) {\n  let many = 0\n  const output = el("b", {}, "0")\n  const add = () => {\n    many = many + 1\n    output.textContent = many\n  }\n  return el("div", { className: "counter" }, `${name} `, output, " ", el("button", { onclick: add }, "+"))\n}', 'document.querySelector("#page").append(...["Cats", "Dogs", "Birds"].map(counter))').replace('.map(counter)', '.map((name) => counter(name))')),
      hint: 'The variable `let many = 0` **in** the function: each call has its own.',
      tests: [['Three', count('.counter', 3)], ['Zero at first', text('.counter:nth-child(1) b', '0')], ['Two cats', after(clicks('.counter:nth-child(1) button', 2), text('.counter:nth-child(1) b', '2'))], ['No dogs', after(clicks('.counter:nth-child(1) button', 2), text('.counter:nth-child(2) b', '0'))], ['One bird', after([click('.counter:nth-child(1) button'), click('.counter:nth-child(3) button')], text('.counter:nth-child(3) b', '1'))]],
    }),
    task('expert', 'Short names', {
      prompt: 'Make it even shorter. `el` also accepts a name such as `"p.note"` or `"li.item.big"`: the first part is the tag, and the rest are classes. And whoever leaves out the settings can write the children right away: `el("p.note", "Hello")`. Everything in `#page` should work then.',
      ...both('<main id="page"></main>', script(EL, 'document.querySelector("#page").append(\n  el("p.note", "Hello"),\n  el("div.box.big", el("b", "Bold"), " and plain"),\n  el("a.link", { href: "#top" }, "Up"),\n  el("hr"),\n)'), script('function el(name, ...rest) {\n  const [tag, ...classes] = name.split(".")\n  const element = document.createElement(tag)\n  element.classList.add(...classes)\n  const [first] = rest\n  if (first && typeof first === "object" && !(first instanceof Node)) {\n    Object.assign(element, rest.shift())\n  }\n  element.append(...rest)\n  return element\n}', 'document.querySelector("#page").append(\n  el("p.note", "Hello"),\n  el("div.box.big", el("b", "Bold"), " and plain"),\n  el("a.link", { href: "#top" }, "Up"),\n  el("hr"),\n)')),
      hint: '`name.split(".")` gives the tag and the classes. Settings are an object that is **not** a `Node`: elements are objects as well, so ask `first instanceof Node`.',
      tests: [['A class', text('p.note', 'Hello')], ['Two classes', exists('div.box.big')], ['Element and text', text('.box', 'Bold and plain')], ['The bold one', text('.box b', 'Bold')], ['With settings', attribute('a.link', 'href', '#top')], ['Without anything', count('#page > hr', 1)]],
    }),
    task('expert', 'The team page', {
      prompt: 'Write the whole page. The data: a list of at least two teams, each with `name` and a list `people`, and each person has `name` and `boss` (`true` or `false`). Every team has exactly one boss.\n\n- `#teams` has a `section.team` for each team: an `h2` with its name, and in it a `ul` with one `li.person` each\n- a boss also has the class `boss`, and comes first in the list\n- under it a `p.many` such as `3 people`\n- a click on a person shows their name in `#info`\n- use at least two blocks of your own',
      hint: 'Sort the boss to the front: `people.toSorted((a, b) => b.boss - a.boss)`. `true` counts as 1.',
      solution: live('<main id="teams"></main>\n<p id="info"></p>', script('const teams = [\n  { name: "Kitchen", people: [{ name: "Bo", boss: false }, { name: "Ada", boss: true }, { name: "Cid", boss: false }] },\n  { name: "Garden", people: [{ name: "Dee", boss: true }, { name: "Eli", boss: false }] },\n]', EL, 'function person(one) {\n  return el("li", {\n    className: one.boss ? "person boss" : "person",\n    onclick: () => {\n      document.querySelector("#info").textContent = one.name\n    },\n  }, one.name)\n}', 'function team(one) {\n  const people = one.people.toSorted((a, b) => b.boss - a.boss)\n  return el("section", { className: "team" },\n    el("h2", {}, one.name),\n    el("ul", {}, ...people.map(person)),\n    el("p", { className: "many" }, `${people.length} people`),\n  )\n}', 'document.querySelector("#teams").append(...teams.map(team))'), '.boss {\n  font-weight: bold;\n}'),
      tests: [['Two teams', exists('.team ~ .team')], ['Titles', exists('.team h2:not(:empty)')], ['The boss comes first', exists('.team .person:first-child.boss')], ['Only there', count('.person:not(:first-child).boss', 0)], ['How many', exists('.team .many')], ['A click', after([click('.person')], exists('#info:not(:empty)'))], ['Two blocks', codeHas('map\\([\\s\\S]*map\\(')]],
    }),
  ],
  questions: [
    mc('What does `Object.assign(element, { id: "a", hidden: true })` do?', ['It sets both on the element', 'It makes a copy of the element', 'It compares both', 'It deletes the `id`'], 0, 'One line for many settings.', does('<p>x</p>', 'Object.assign(document.querySelector("p"), { id: "a", title: "b" })', exists('#a[title="b"]'))),
    mc('What does `...children` mean in the brackets of a function?', ['All the remaining values, as a list', 'Exactly three children', 'The children are left out', 'The function calls itself'], 0, 'However many there are.', gives('((first, ...rest) => rest.length)(1, 2, 3, 4)', '3')),
    mc('Somebody\'s name is `<b>Bo</b>`. What does `el("p", {}, name)` show?', ['Exactly this text, with its signs', 'Bo in bold', 'Nothing', 'An error'], 0, '`append` makes a text of it, and no HTML.', does('<div></div>', 'document.querySelector("div").append("<b>Bo</b>")', count('b', 0))),
    mc('What is good about `onclick: () => remove(person.id)` in a block?', ['The function knows its person right away', 'It is faster than a listener', 'It only works once', 'It needs no function'], 0, 'You don\'t have to search for it in the page.'),
    mc('Which class setting is right with `el`?', ['`{ className: "card" }`', '`{ class: "card" }`', '`{ classList: "card" }`', '`{ css: "card" }`'], 0, 'As a property, it is called `className`.', does('<p>x</p>', 'Object.assign(document.querySelector("p"), { className: "card" })', exists('p.card'))),
    mc('Why doesn\'t `{ "aria-label": "Close" }` work with `Object.assign`?', ['It sets properties, and not attributes', 'Because of the minus sign in the name', 'It is forbidden', 'It works'], 0, 'For attributes, there is `setAttribute`.', does('<p>x</p>', 'Object.assign(document.querySelector("p"), { "aria-label": "Close" })', count('[aria-label]', 0))),
    mc('What does `...(yes ? [a] : [])` put in?', ['`a`, or nothing at all', 'A list', '`true` or `false`', 'An empty text'], 0, 'An empty list has nothing to hand over.', gives('[1, ...(false ? [2] : []), 3].length', '2')),
    mc('Three counters are made with the same function. Why does each count for itself?', ['Each call has its own variables', 'They have different names', 'Because of `el`', 'They don\'t'], 0, '`let many = 0` is made anew for each.'),
    qShort('Which function sets several properties on an element at once? Write it as `Object.___`, only the missing word.', ['assign', 'Object.assign'], '`Object.assign(element, settings)`'),
  ],
})
