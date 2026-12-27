// Lists that grow: In order. sort with a comparing function, localeCompare, numbers, directions, tables of children.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const NAMES = '<button id="sort">Sort</button>\n<ul id="list">\n  <li>Pear</li>\n  <li>Apple</li>\n  <li>Plum</li>\n  <li>Fig</li>\n</ul>'
const BY_NAME = 'const items = [...list.children]\nitems.sort((a, b) => a.textContent.localeCompare(b.textContent))\nlist.append(...items)'
const PRICES = '<button id="cheap">Cheap first</button>\n<button id="dear">Expensive first</button>\n<ul id="list">\n  <li data-price="30">Lamp</li>\n  <li data-price="5">Cup</li>\n  <li data-price="100">Chair</li>\n</ul>'
const FILMS = '<select id="by" aria-label="Sort by">\n  <option value="title">Title</option>\n  <option value="year">Year</option>\n  <option value="stars">Stars</option>\n</select>\n<ul id="films">\n  <li data-title="Storm" data-year="1999" data-stars="3">Storm (1999) ★★★</li>\n  <li data-title="Apple pie" data-year="2020" data-stars="5">Apple pie (2020) ★★★★★</li>\n  <li data-title="Moon" data-year="1975" data-stars="4">Moon (1975) ★★★★</li>\n</ul>'

export default makeTopic({
  id: 'sorting',
  title: 'In order',
  paragraphs: [
    'The longer a list gets, the more people want to have it in order. That takes three steps:',
    code(...BY_NAME.split('\n')),
    '**1. A real list.** `[...list.children]` makes an array of the items. Only that has `sort`.',
    '**2. Sort it.** `sort` asks your function again and again about two of them, `a` and `b`. If the answer is less than 0, `a` comes first. If it is more than 0, `b` does.',
    '**3. Put them back.** `list.append(...items)` puts all of them in, in their new order. Because each one is already on the page, it simply moves.',
    '**Texts:** `x.localeCompare(y)` compares two texts as in a dictionary, also with accents and capital letters.',
    '**Numbers:** `x - y`, and that\'s all. Make numbers of the texts first: `Number(a.dataset.price) - Number(b.dataset.price)`.',
    '**The other way round:** swap `a` and `b`.',
    '**A trap:** without a function, `sort()` compares everything as text. Then 100 comes before 30, because `"1"` comes before `"3"`.',
  ],
  sandboxCode: live(NAMES, script(find({ list: '#list' }), listen('#sort', BY_NAME))),
  sandboxSnippets: [
    snippet('The trap with numbers', live('<p>Look at the console.</p>', 'console.log([30, 5, 100].sort())\nconsole.log([30, 5, 100].sort((a, b) => a - b))')),
    snippet('What is asked?', live('<p>Look at the console.</p>', '["Pear", "Apple", "Fig"].sort((a, b) => {\n  const answer = a.localeCompare(b)\n  console.log(a, "or", b, "?", answer)\n  return answer\n})')),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/Array/sort', 'MDN: sort'),
  challenges: [
    task('easy', 'A to Z', {
      prompt: 'The items are already sorted in `items`. But on the page, nothing changes. Put them back into the list.',
      ...both(NAMES, script(find({ list: '#list' }), listen('#sort', 'const items = [...list.children]\nitems.sort((a, b) => a.textContent.localeCompare(b.textContent))')), script(find({ list: '#list' }), listen('#sort', BY_NAME))),
      hint: '`list.append(...items)`, with the three dots.',
      tests: [['Apple is first', after([click('#sort')], text('#list li:nth-child(1)', 'Apple'))], ['Plum is last', after([click('#sort')], text('#list li:nth-child(4)', 'Plum'))], ['Four items', after([click('#sort')], count('#list li', 4))]],
    }),
    task('easy', 'Cheap first', {
      prompt: '`#cheap` sorts by the price from the note, the cheapest first.',
      ...both(PRICES, script(find({ list: '#list' }), listen('#cheap', 'const items = [...list.children]\n\nlist.append(...items)')), script(find({ list: '#list' }), listen('#cheap', 'const items = [...list.children]\nitems.sort((a, b) => a.dataset.price - b.dataset.price)\nlist.append(...items)'))),
      hint: '`items.sort((a, b) => a.dataset.price - b.dataset.price)`. A minus makes numbers of the texts by itself.',
      tests: [['The cup', after([click('#cheap')], text('#list li:nth-child(1)', 'Cup'))], ['The lamp', after([click('#cheap')], text('#list li:nth-child(2)', 'Lamp'))], ['The chair', after([click('#cheap')], text('#list li:nth-child(3)', 'Chair'))]],
    }),
    task('easy', 'Sorted wrong', {
      prompt: 'This list of numbers ends up as 100, 30, 5. That\'s because `sort` compares texts here. Repair it: the smallest first.',
      ...both('<button id="sort">Sort</button>\n<ul id="list">\n  <li>30</li>\n  <li>5</li>\n  <li>100</li>\n</ul>', script(find({ list: '#list' }), listen('#sort', 'const items = [...list.children]\nitems.sort((a, b) => a.textContent.localeCompare(b.textContent))\nlist.append(...items)')), script(find({ list: '#list' }), listen('#sort', 'const items = [...list.children]\nitems.sort((a, b) => Number(a.textContent) - Number(b.textContent))\nlist.append(...items)'))),
      hint: 'For numbers, subtract instead of `localeCompare`.',
      tests: [['5 is first', after([click('#sort')], text('#list li:nth-child(1)', '5'))], ['100 is last', after([click('#sort')], text('#list li:nth-child(3)', '100'))]],
    }),
    task('medium', 'Both ways', {
      prompt: '`#cheap` shows the cheapest first, and `#dear` the most expensive. Write a function `sortBy(compare)` that does the common work.',
      ...both(PRICES, `${find({ list: '#list' })}\n\nfunction sortBy(compare) {\n  \n}\n`, script(find({ list: '#list' }), 'function sortBy(compare) {\n  list.append(...[...list.children].sort(compare))\n}', listen('#cheap', 'sortBy((a, b) => a.dataset.price - b.dataset.price)'), listen('#dear', 'sortBy((a, b) => b.dataset.price - a.dataset.price)'))),
      hint: 'For the other direction, swap `a` and `b`.',
      tests: [['Cheap', after([click('#cheap')], text('#list li:nth-child(1)', 'Cup'))], ['Expensive', after([click('#dear')], text('#list li:nth-child(1)', 'Chair'))], ['One after the other', after([click('#dear'), click('#cheap')], text('#list li:nth-child(3)', 'Chair'))]],
    }),
    task('medium', 'And back', {
      prompt: 'The first click on `#sort` sorts from A to Z, the second from Z to A, the third from A to Z again … The button says what the **next** click does: `A to Z` or `Z to A`.',
      ...both(NAMES.replace('>Sort<', '>A to Z<'), `${find({ list: '#list', button: '#sort' })}\n`, script(find({ list: '#list', button: '#sort' }), on('button', 'click', 'const up = button.textContent === "A to Z"\nconst items = [...list.children]\nitems.sort((a, b) => a.textContent.localeCompare(b.textContent))\nif (!up) {\n  items.reverse()\n}\nlist.append(...items)\nbutton.textContent = up ? "Z to A" : "A to Z"'))),
      hint: 'What the button says is also what you should do now. `items.reverse()` turns a list around.',
      tests: [['A to Z', after([click('#sort')], text('#list li:nth-child(1)', 'Apple'))], ['The button', after([click('#sort')], text('#sort', 'Z to A'))], ['Z to A', after(clicks('#sort', 2), text('#list li:nth-child(1)', 'Plum'))], ['Around once', after(clicks('#sort', 3), text('#list li:nth-child(1)', 'Apple'))]],
    }),
    task('medium', 'What is done goes down', {
      prompt: 'Whenever a box is ticked, the tasks are sorted again: the ones that aren\'t done are at the top, the others at the bottom. Within each group, the order stays as it is.',
      ...both('<ul id="list">\n  <li><label><input type="checkbox"> Wash up</label></li>\n  <li><label><input type="checkbox"> Shop</label></li>\n  <li><label><input type="checkbox"> Cook</label></li>\n</ul>', `${find({ list: '#list' })}\n`, script(find({ list: '#list' }), on('list', 'change', 'const items = [...list.children]\nconst done = (item) => item.querySelector("input").checked\nitems.sort((a, b) => done(a) - done(b))\nlist.append(...items)'))),
      hint: '`true - false` is 1, and `false - true` is −1. So you can subtract yes and no. If both are the same, it is 0, and the order stays.',
      tests: [['Washing up is last', after([click('li:nth-child(1) input')], text('li:nth-child(3)', 'Wash up'))], ['Shopping is first', after([click('li:nth-child(1) input')], text('li:nth-child(1)', 'Shop'))], ['Two are done', after([click('li:nth-child(1) input'), click('li:nth-child(1) input')], text('li:nth-child(1)', 'Cook'))]],
    }),
    task('hard', 'Sort by what?', {
      prompt: 'The select says what to sort by: `title` from A to Z, `year` with the oldest first, `stars` with the **most** first. The notes have the same names.',
      ...both(FILMS, `${find({ films: '#films', by: '#by' })}\n`, script(find({ films: '#films', by: '#by' }), 'const compare = {\n  title: (a, b) => a.dataset.title.localeCompare(b.dataset.title),\n  year: (a, b) => a.dataset.year - b.dataset.year,\n  stars: (a, b) => b.dataset.stars - a.dataset.stars,\n}', on('by', 'change', 'films.append(...[...films.children].sort(compare[by.value]))'))),
      hint: 'Put the three comparing functions into an object. `compare[by.value]` is the right one.',
      tests: [['By year', after([type('#by', 'year')], text('#films li:nth-child(1)', 'Moon (1975) ★★★★'))], ['By stars', after([type('#by', 'stars')], text('#films li:nth-child(1)', 'Apple pie (2020) ★★★★★'))], ['By title', after([type('#by', 'year'), type('#by', 'title')], text('#films li:nth-child(2)', 'Moon (1975) ★★★★'))]],
    }),
    task('hard', 'If it is a tie', {
      prompt: '`#sort` puts the players in order: the most points first. If two have the same number of points, the names decide, from A to Z.',
      ...both('<button id="sort">Sort</button>\n<ol id="list">\n  <li data-points="10">Zoe</li>\n  <li data-points="30">Max</li>\n  <li data-points="10">Ann</li>\n  <li data-points="30">Lea</li>\n</ol>', `${find({ list: '#list' })}\n`, script(find({ list: '#list' }), listen('#sort', 'const items = [...list.children]\nitems.sort((a, b) => b.dataset.points - a.dataset.points || a.textContent.localeCompare(b.textContent))\nlist.append(...items)'))),
      hint: '`first || second`: if the first is 0, so the same, the second one counts.',
      tests: [['Lea before Max', after([click('#sort')], text('#list li:nth-child(1)', 'Lea'))], ['Max is second', after([click('#sort')], text('#list li:nth-child(2)', 'Max'))], ['Ann before Zoe', after([click('#sort')], text('#list li:nth-child(3)', 'Ann'))]],
    }),
    task('expert', 'As it was', {
      prompt: '`#sort` sorts from A to Z, and `#back` brings back the order from the start. Items that were added later come after the old ones, in the order in which they came. `#add` is already there.',
      ...both('<button id="add">Add a date</button>\n<button id="sort">Sort</button>\n<button id="back">As before</button>\n<ul id="list">\n  <li>Pear</li>\n  <li>Fig</li>\n  <li>Apple</li>\n</ul>', script(find({ list: '#list' }), listen('#add', 'const item = document.createElement("li")\nitem.textContent = "Date"\nlist.append(item)')) + '\n', script(`${find({ list: '#list' })}\nlet next = 0`, 'function number(item) {\n  next = next + 1\n  item.dataset.number = next\n}', 'for (const item of list.children) {\n  number(item)\n}', listen('#add', 'const item = document.createElement("li")\nitem.textContent = "Date"\nnumber(item)\nlist.append(item)'), listen('#sort', 'list.append(...[...list.children].sort((a, b) => a.textContent.localeCompare(b.textContent)))'), listen('#back', 'list.append(...[...list.children].sort((a, b) => a.dataset.number - b.dataset.number))'))),
      hint: 'Give each item a number as a note: the old ones at the start, and each new one when it is added. Then `#back` just sorts by this number.',
      tests: [['Sorted', after([click('#sort')], text('#list li:nth-child(1)', 'Apple'))], ['As before', after([click('#sort'), click('#back')], text('#list li:nth-child(1)', 'Pear'))], ['The apple, too', after([click('#sort'), click('#back')], text('#list li:nth-child(3)', 'Apple'))], ['The new one is last', after([click('#sort'), click('#add'), click('#sort'), click('#back')], text('#list li:nth-child(4)', 'Date'))]],
    }),
    task('expert', 'The race', {
      prompt: 'Write the whole page: the fields `#name` and `#time` (seconds, both with labels), a button `#add`, and a list `#results`.\n\n- `#add` puts in an `li` such as `Ann: 12.5 s`\n- the list is always sorted, the fastest at the top\n- the fastest one, and only this one, has the class `gold`\n- both fields are empty after that',
      hint: 'Keep the time as a note on the item. After each `append`, sort the list, and then give out the class anew.',
      solution: live('<label for="name">Name</label>\n<input id="name">\n<label for="time">Seconds</label>\n<input id="time" type="number" step="0.1">\n<button id="add">Add</button>\n<ol id="results"></ol>', script(find({ field: '#name', time: '#time', results: '#results' }), listen('#add', 'const item = document.createElement("li")\nitem.textContent = `${field.value}: ${time.value} s`\nitem.dataset.time = time.value\nconst items = [...results.children, item]\nitems.sort((a, b) => a.dataset.time - b.dataset.time)\nresults.append(...items)\nitems.forEach((one, i) => one.classList.toggle("gold", i === 0))\nfield.value = ""\ntime.value = ""')), '.gold {\n  background-color: gold;\n}'),
      tests: [['Two labels', exists('label ~ label')], ['A result', after([type('#name', 'Ann'), type('#time', '12.5'), click('#add')], text('#results li', 'Ann: 12.5 s'))], ['The faster one is at the top', after([type('#name', 'Ann'), type('#time', '12.5'), click('#add'), type('#name', 'Bob'), type('#time', '9'), click('#add')], text('#results li:nth-child(1)', 'Bob: 9 s'))], ['Gold for one', after([type('#name', 'Ann'), type('#time', '12.5'), click('#add'), type('#name', 'Bob'), type('#time', '9'), click('#add')], count('.gold', 1))], ['For the right one', after([type('#name', 'Ann'), type('#time', '12.5'), click('#add'), type('#name', 'Bob'), type('#time', '9'), click('#add')], text('.gold', 'Bob: 9 s'))], ['The fields are empty', after([type('#name', 'Ann'), type('#time', '12.5'), click('#add')], exists('#name[value=""]'))]],
    }),
  ],
  questions: [
    mc('Why do you need `[...list.children]` before you sort?', ['`list.children` has no `sort`', 'So that the list on the page is empty', 'To make it faster', 'So that the items are copied'], 0, 'The array has it. The items in it are the same ones.'),
    mc('What does `[30, 5, 100].sort()` give, without a function?', ['100, 30, 5', '5, 30, 100', '30, 5, 100', '100, 5, 30'], 0, 'It compares them as texts: 1 comes before 3, and 3 before 5.', gives('[30, 5, 100].sort().join(", ")', '100, 30, 5')),
    mc('Which function sorts numbers with the smallest first?', ['`(a, b) => a - b`', '`(a, b) => b - a`', '`(a, b) => a + b`', '`(a, b) => a`'], 0, 'If `a` is smaller, the result is less than 0, and `a` comes first.', gives('[30, 5, 100].sort((a, b) => a - b).join(", ")', '5, 30, 100')),
    mc('What is `localeCompare` for?', ['It compares two texts, as in a dictionary', 'It compares two places on a map', 'It changes the language', 'It looks for a word in a text'], 0, 'Also with accents and capital letters.'),
    mc('The items are sorted in the array. Why does the page still look the same?', ['They have to be put back, with `append`', 'You have to load the page again', 'The array is too short', 'Sorting takes a second'], 0, '`list.append(...items)` moves them all.'),
    mc('What do the three dots do in `list.append(...items)`?', ['They hand over the items one by one', 'They leave out the rest', 'They copy the items', 'They wait'], 0, 'Otherwise, `append` would get one array.'),
    mc('Two players have the same points: `b.points - a.points` is 0. What does `|| a.name.localeCompare(b.name)` do then?', ['The names decide', 'The first one wins', 'Nothing', 'There is an error'], 0, '0 counts as no, so the second part is used.', gives('0 || -1', '-1')),
    mc('What does `items.reverse()` do?', ['It turns the order around', 'It sorts from Z to A', 'It takes the last one away', 'It undoes the last change'], 0, 'It doesn\'t compare anything.', gives('[2, 9, 4].reverse().join(" ")', '4 9 2')),
    qShort('Which function puts an array in order? Write only its name.', 'sort', 'Give it a comparing function, especially for numbers.'),
  ],
})
