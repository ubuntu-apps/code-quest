// Pages from data: From a list to a page. map, replaceChildren, spread, conditions, two places from one list.
import { after, attribute, click, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text } from '../_builders.mjs'
import { both, does, gives, listen, script } from '../_script.mjs'

const FILMS = 'const films = [\n  { title: "The Lighthouse", year: 2019, stars: 4 },\n  { title: "Paper Moon", year: 1973, stars: 5 },\n  { title: "Slow Bus", year: 2024, stars: 2 },\n]'
const LIST = '<ul id="films"></ul>'
const MAKE = 'function filmItem(film) {\n  const item = document.createElement("li")\n  item.textContent = `${film.title} (${film.year})`\n  return item\n}'
const SHOW = 'document.querySelector("#films").replaceChildren(...films.map(filmItem))'

export default makeTopic({
  id: 'from_list',
  title: 'From a list to a page',
  paragraphs: [
    'Until now, much of the content was in the HTML. On real pages, it is mostly in **data**: films, messages, products. The script makes the page from it. So one function turns **one** entry into **one** element:',
    code(...MAKE.split('\n')),
    'And one line does it for all of them:',
    code(SHOW),
    '**`map`** calls the function for each entry, and collects what it gives back: from a list of films, you get a list of elements.',
    '**The three dots** hand them over one by one, because `replaceChildren` wants elements, and not a list.',
    '**`replaceChildren`** also throws out what was there before. So you can call it as often as you like, and nothing comes twice.',
    '**The data stays plain.** There are no HTML tags in it, and no colors. How something looks is decided by the function. If you want it to look different, you change it in one place.',
  ],
  sandboxCode: live(LIST, script(FILMS, MAKE, SHOW)),
  sandboxSnippets: [
    snippet('What map does', live('<p>Look at the console.</p>', `${FILMS}\nconsole.log(films.map((film) => film.title))\nconsole.log(films.map((film) => film.stars * 2))`)),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/Array/map', 'MDN: map'),
  challenges: [
    task('easy', 'One film, one line', {
      prompt: 'The last line is ready. Write the function `filmItem(film)`: it gives back an `li` such as `Paper Moon (1973)`.',
      ...both(LIST, script(FILMS, 'function filmItem(film) {\n  const item = document.createElement("li")\n  return item\n}', SHOW), script(FILMS, MAKE, SHOW)),
      hint: '`item.textContent = `${film.title} (${film.year})``',
      tests: [['Three lines', count('#films li', 3)], ['The first', text('#films li:nth-child(1)', 'The Lighthouse (2019)')], ['The last', text('#films li:nth-child(3)', 'Slow Bus (2024)')]],
    }),
    task('easy', 'For all of them', {
      prompt: 'Now the function is ready, but nobody calls it. Fill `#films` with all the films, using `map`.',
      ...both(LIST, script(FILMS, MAKE), script(FILMS, MAKE, SHOW)),
      hint: '`replaceChildren(...films.map(filmItem))`. Don\'t forget the three dots.',
      tests: [['Three lines', count('#films li', 3)], ['The second', text('#films li:nth-child(2)', 'Paper Moon (1973)')], ['With map', codeHas('\\.map\\(')]],
    }),
    task('easy', '[object HTMLLIElement]', {
      prompt: 'The page shows strange words instead of the films. Three signs are missing in the last line.',
      ...both(LIST, script(FILMS, MAKE, SHOW.replace('...', '')), script(FILMS, MAKE, SHOW)),
      hint: '`map` gives a list. The three dots take the elements out of it.',
      tests: [['Three lines', count('#films li', 3)], ['The first', text('#films li:nth-child(1)', 'The Lighthouse (2019)')]],
    }),
    task('medium', 'Stars', {
      prompt: 'Behind the title, show the stars: always five signs, the full ones first. For 4 stars, that\'s `★★★★☆`. They are in a `span` with the class `stars`.',
      ...both(LIST, script(FILMS, 'function filmItem(film) {\n  const item = document.createElement("li")\n  item.textContent = `${film.title} `\n  return item\n}', SHOW), script(FILMS, 'function filmItem(film) {\n  const item = document.createElement("li")\n  const stars = document.createElement("span")\n  stars.classList.add("stars")\n  stars.textContent = "★".repeat(film.stars) + "☆".repeat(5 - film.stars)\n  item.append(`${film.title} `, stars)\n  return item\n}', SHOW)),
      hint: '`"★".repeat(4)` gives four of them. Then the rest up to five with `☆`.',
      tests: [['Four', text('li:nth-child(1) .stars', '★★★★☆')], ['Five', text('li:nth-child(2) .stars', '★★★★★')], ['Two', text('li:nth-child(3) .stars', '★★☆☆☆')]],
    }),
    task('medium', 'New and good', {
      prompt: 'Films from 2020 on get the class `new`. Films with 5 stars get the class `top`, and the text ` – a must!` at the end.',
      ...both(LIST, script(FILMS, 'function filmItem(film) {\n  const item = document.createElement("li")\n  item.textContent = film.title\n  return item\n}', SHOW), script(FILMS, 'function filmItem(film) {\n  const item = document.createElement("li")\n  item.textContent = film.title\n  item.classList.toggle("new", film.year >= 2020)\n  if (film.stars === 5) {\n    item.classList.add("top")\n    item.append(" – a must!")\n  }\n  return item\n}', SHOW), '.new {\n  color: seagreen;\n}\n\n.top {\n  font-weight: bold;\n}'),
      hint: 'Decide in the function, with the data of the one film: `classList.toggle("new", film.year >= 2020)`.',
      tests: [['New', text('.new', 'Slow Bus')], ['Only one is new', count('.new', 1)], ['A must', text('.top', 'Paper Moon – a must!')], ['Only one is top', count('.top', 1)]],
    }),
    task('medium', 'Two places, one list', {
      prompt: 'Make two things from the same data: the links in `#menu` (each an `a` with the `href` `#` and the `id`, such as `#rome`), and the sections in `#cities` (each a `section` with this `id`, and an `h2` with the name).',
      ...both('<nav id="menu"></nav>\n<main id="cities"></main>', 'const cities = [\n  { id: "rome", name: "Rome" },\n  { id: "oslo", name: "Oslo" },\n]\n', 'const cities = [\n  { id: "rome", name: "Rome" },\n  { id: "oslo", name: "Oslo" },\n]\n\nfunction menuLink(city) {\n  const link = document.createElement("a")\n  link.href = `#${city.id}`\n  link.textContent = city.name\n  return link\n}\n\nfunction citySection(city) {\n  const section = document.createElement("section")\n  const title = document.createElement("h2")\n  section.id = city.id\n  title.textContent = city.name\n  section.append(title)\n  return section\n}\n\ndocument.querySelector("#menu").replaceChildren(...cities.map(menuLink))\ndocument.querySelector("#cities").replaceChildren(...cities.map(citySection))', '#menu a {\n  margin-right: 10px;\n}'),
      hint: 'Two functions, and two times `map`.',
      tests: [['Two links', count('#menu a', 2)], ['To the right place', attribute('#menu a:nth-child(2)', 'href', '#oslo')], ['Two sections', count('#cities section', 2)], ['With a title', text('#oslo h2', 'Oslo')]],
    }),
    task('hard', 'A list in a list', {
      prompt: 'Each recipe has its own list of things. Show each as a `section` with an `h2`, and a `ul` with one `li` per thing. If there are more than 3 things, the section also has a `p` with the text `A lot of work`.',
      ...both('<main id="recipes"></main>', 'const recipes = [\n  { name: "Toast", things: ["bread", "butter"] },\n  { name: "Pizza", things: ["flour", "tomatoes", "cheese", "basil"] },\n]\n', 'const recipes = [\n  { name: "Toast", things: ["bread", "butter"] },\n  { name: "Pizza", things: ["flour", "tomatoes", "cheese", "basil"] },\n]\n\nfunction withText(tag, words) {\n  const element = document.createElement(tag)\n  element.textContent = words\n  return element\n}\n\nfunction recipeSection(recipe) {\n  const section = document.createElement("section")\n  const list = document.createElement("ul")\n  list.append(...recipe.things.map((thing) => withText("li", thing)))\n  section.append(withText("h2", recipe.name), list)\n  if (recipe.things.length > 3) {\n    section.append(withText("p", "A lot of work"))\n  }\n  return section\n}\n\ndocument.querySelector("#recipes").replaceChildren(...recipes.map(recipeSection))'),
      hint: 'In the function for one recipe, use `map` once more for its `things`.',
      tests: [['Two recipes', count('#recipes section', 2)], ['The things of the toast', count('section:nth-child(1) li', 2)], ['The things of the pizza', text('section:nth-child(2) li:nth-child(3)', 'cheese')], ['Work', text('section:nth-child(2) p', 'A lot of work')], ['Toast is easy', count('section:nth-child(1) p', 0)]],
    }),
    task('hard', 'What is it all together?', {
      prompt: 'Under the list, `#info` shows a sentence about the data: `3 films, from 1973 to 2024, 3.7 stars on average`. Work it out from the list, so that it is also right for other films.',
      ...both(`${LIST}\n<p id="info"></p>`, script(FILMS, MAKE, SHOW) + '\n', script(FILMS, MAKE, SHOW, 'const years = films.map((film) => film.year)\nconst stars = films.reduce((sum, film) => sum + film.stars, 0) / films.length\ndocument.querySelector("#info").textContent = `${films.length} films, from ${Math.min(...years)} to ${Math.max(...years)}, ${stars.toFixed(1)} stars on average`')),
      hint: 'First a list of the years with `map`, then `Math.min(...years)`. The average is the sum divided by how many there are.',
      tests: [['The sentence', text('#info', '3 films, from 1973 to 2024, 3.7 stars on average')], ['Worked out', codeHas('films\\.length')], ['The list is still there', count('#films li', 3)]],
    }),
    task('expert', 'A tree', {
      prompt: 'Folders have folders in them, which have folders in them … Write `branch(folder)`: it gives back an `li` with the name in it. If the folder has `inside`, there is also a `ul` with one `branch` for each of them. So the function calls itself.',
      ...both('<ul id="tree"></ul>', 'const disk = {\n  name: "Disk",\n  inside: [\n    { name: "Music", inside: [{ name: "Jazz" }, { name: "Rock", inside: [{ name: "Loud" }] }] },\n    { name: "Pictures" },\n  ],\n}\n\nfunction branch(folder) {\n  const item = document.createElement("li")\n  return item\n}\n\ndocument.querySelector("#tree").replaceChildren(branch(disk))', 'const disk = {\n  name: "Disk",\n  inside: [\n    { name: "Music", inside: [{ name: "Jazz" }, { name: "Rock", inside: [{ name: "Loud" }] }] },\n    { name: "Pictures" },\n  ],\n}\n\nfunction branch(folder) {\n  const item = document.createElement("li")\n  item.append(folder.name)\n  if (folder.inside) {\n    const list = document.createElement("ul")\n    list.append(...folder.inside.map(branch))\n    item.append(list)\n  }\n  return item\n}\n\ndocument.querySelector("#tree").replaceChildren(branch(disk))'),
      hint: '`list.append(...folder.inside.map(branch))`. A folder without `inside` ends it.',
      tests: [['All six', count('#tree li', 6)], ['Two in the disk', count('#tree > li > ul > li', 2)], ['Two in Music', count('#tree > li > ul > li:nth-child(1) > ul > li', 2)], ['Right at the bottom', text('#tree ul ul ul li', 'Loud')], ['No empty lists', count('ul:empty', 0)]],
    }),
    task('expert', 'The menu of the day', {
      prompt: 'Write the whole page: a list `dishes` in your script with at least four dishes, each with `name`, `price` (a number) and `vegan` (`true` or `false`). At least one is vegan.\n\n- `#menu` has an element with the class `dish` for each, with the name in a `.name` and the price in a `.price`, such as `$8.50`\n- vegan ones also have a `.leaf` with the text `vegan`\n- `#cheapest` says which one is the cheapest, only its name',
      hint: 'For the price `$${dish.price.toFixed(2)}`. The cheapest: `dishes.toSorted((a, b) => a.price - b.price)[0]`.',
      solution: live('<h1>Today</h1>\n<div id="menu"></div>\n<p>Cheapest: <b id="cheapest"></b></p>', 'const dishes = [\n  { name: "Soup", price: 4.5, vegan: true },\n  { name: "Pizza", price: 8.5, vegan: false },\n  { name: "Salad", price: 6, vegan: true },\n  { name: "Fish", price: 12, vegan: false },\n]\n\nfunction part(name, words) {\n  const element = document.createElement("span")\n  element.className = name\n  element.textContent = words\n  return element\n}\n\nfunction dishLine(dish) {\n  const line = document.createElement("p")\n  line.className = "dish"\n  line.append(part("name", dish.name), " ", part("price", `$${dish.price.toFixed(2)}`))\n  if (dish.vegan) {\n    line.append(" ", part("leaf", "vegan"))\n  }\n  return line\n}\n\ndocument.querySelector("#menu").replaceChildren(...dishes.map(dishLine))\ndocument.querySelector("#cheapest").textContent = dishes.toSorted((a, b) => a.price - b.price)[0].name'),
      tests: [['Four dishes', exists('.dish ~ .dish ~ .dish ~ .dish')], ['Names and prices', exists('.dish .name ~ .price, .dish .price ~ .name')], ['Vegan', text('.leaf', 'vegan')], ['Not all of them', exists('.dish:not(:has(.leaf))')], ['The cheapest', exists('#cheapest:not(:empty)')], ['From data', codeHas('dishes')], ['Two digits', codeHas('toFixed\\(\\s*2\\s*\\)')]],
    }),
  ],
  questions: [
    mc('What does `films.map(filmItem)` give?', ['A list with what the function gave back for each film', 'The first film', 'The number of films', 'Nothing, it only runs'], 0, 'Three films in, three elements out.', gives('[1, 2, 3].map((x) => x * 2).join(",")', '2,4,6')),
    mc('Why the three dots in `replaceChildren(...items)`?', ['It wants the elements one by one, and not a list', 'So that it is faster', 'They mean "and so on"', 'To sort them'], 0, 'Without them, you see a strange text.'),
    mc('The function for `map` has no `return`. What do you get?', ['A list full of `undefined`', 'The same list', 'An empty list', 'An error at once'], 0, 'So don\'t forget to give the element back.', gives('[1, 2].map((x) => { x * 2 })[0]', 'undefined')),
    mc('What belongs into the data?', ['The title and the year of a film', 'The color of the title', 'The HTML tags around the title', 'The place on the page'], 0, 'How it looks is decided by the function and the CSS.'),
    mc('What is `"★".repeat(3)`?', ['`★★★`', '`★3`', '`3`', 'An error'], 0, 'The same text, three times in a row.', gives('"★".repeat(3)', '★★★')),
    mc('You call `replaceChildren(...)` twice with the same films. How often is each film there?', ['Once', 'Twice', 'Never', 'It gives an error'], 0, 'It throws out the old ones first.', does('<ul><li>x</li></ul>', 'const list = document.querySelector("ul")\nconst make = () => document.createElement("li")\nlist.replaceChildren(make())\nlist.replaceChildren(make())', count('li', 1))),
    mc('What does a function need, so that it can draw folders in folders?', ['It calls itself', 'It is called twice', 'Two loops', 'A `while (true)`'], 0, 'And it stops where there is nothing inside.'),
    mc('Why one function for one entry?', ['You can read it, test it, and use it for each entry', 'More isn\'t allowed', '`map` can only do one', 'So that the page is longer'], 0, 'Small functions are easy to understand.'),
    qShort('Which function makes a new list out of a list, with one result per entry?', 'map', '`films.map(filmItem)`'),
  ],
})
