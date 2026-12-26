// Lists that grow: Only what fits. Search, categories, several filters at once, the number of hits, marking.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const CITIES = '<label for="search">Search</label>\n<input id="search">\n<ul id="list">\n  <li>Oslo</li>\n  <li>Lisbon</li>\n  <li>Rome</li>\n  <li>London</li>\n</ul>'
const PARTS = find({ search: '#search', list: '#list' })
const SEARCH = on('search', 'input', 'const wanted = search.value.trim().toLowerCase()\nfor (const item of list.children) {\n  item.hidden = !item.textContent.toLowerCase().includes(wanted)\n}')
const SHOP = '<select id="kind" aria-label="Kind">\n  <option value="">All</option>\n  <option value="toy">Toys</option>\n  <option value="book">Books</option>\n</select>\n<label><input type="checkbox" id="cheap"> Under $10</label>\n<ul id="list">\n  <li data-kind="toy" data-price="8">Ball</li>\n  <li data-kind="book" data-price="12">Atlas</li>\n  <li data-kind="toy" data-price="25">Train</li>\n  <li data-kind="book" data-price="6">Poems</li>\n</ul>\n<p id="info"></p>'
const SHOP_PARTS = find({ kind: '#kind', cheap: '#cheap', list: '#list', info: '#info' })

export default makeTopic({
  id: 'filtering',
  title: 'Only what fits',
  paragraphs: [
    'In a long list, nobody wants to read everything. A field to search in shows only what fits, while people are still typing:',
    code(...SEARCH.split('\n')),
    '**Hide, don\'t delete.** What doesn\'t fit now may fit one letter later. So go through **all** the items each time, and decide for each one anew.',
    '**Small letters on both sides.** `"Oslo".includes("os")` is `false`, because of the capital letter. So make both small first.',
    '**An empty field shows everything,** by itself: every text includes the empty text `""`.',
    '**Several filters.** An item can only be seen if it fits **all** of them: `fitsKind && fitsPrice`. And if a filter says "All", everything fits: `kind.value === "" || …`.',
    '**One function for all filters.** Whichever one changes, the same function looks at all of them. Otherwise, one filter would show what the other has hidden.',
    '**Say how many** were found. And if there is nothing, say that, too.',
  ],
  sandboxCode: live(CITIES, script(PARTS, SEARCH)),
  sandboxSnippets: [
    snippet('Two filters', live(SHOP, script(SHOP_PARTS, 'function filter() {\n  for (const item of list.children) {\n    const fitsKind = kind.value === "" || item.dataset.kind === kind.value\n    const fitsPrice = !cheap.checked || item.dataset.price < 10\n    item.hidden = !(fitsKind && fitsPrice)\n  }\n}', 'kind.addEventListener("change", filter)\ncheap.addEventListener("change", filter)'))),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/String/includes', 'MDN: includes'),
  challenges: [
    task('easy', 'Capital letters', {
      prompt: 'This search finds nothing for `os`, although there is Oslo. Repair it, so that capital letters don\'t matter.',
      ...both(CITIES, script(PARTS, on('search', 'input', 'const wanted = search.value.trim()\nfor (const item of list.children) {\n  item.hidden = !item.textContent.includes(wanted)\n}')), script(PARTS, SEARCH)),
      hint: '`toLowerCase()` for both: for what is wanted, and for the text of the item.',
      tests: [['Small letters', after([type('#search', 'os')], shown('#list li:nth-child(1)'))], ['Capital letters', after([type('#search', 'LON')], shown('#list li:nth-child(4)'))], ['Only what fits', after([type('#search', 'LON')], count('#list li:not([hidden])', 1))]],
    }),
    task('easy', 'Only toys', {
      prompt: 'The select shows only the things of its kind. With `All` (its `value` is empty), everything can be seen.',
      ...both(SHOP, `${SHOP_PARTS}\n`, script(SHOP_PARTS, on('kind', 'change', 'for (const item of list.children) {\n  item.hidden = kind.value !== "" && item.dataset.kind !== kind.value\n}'))),
      hint: 'Hide an item if a kind was chosen, **and** the item has another one.',
      tests: [['Two toys', after([type('#kind', 'toy')], count('#list li:not([hidden])', 2))], ['No books', after([type('#kind', 'toy')], count('[data-kind="book"]:not([hidden])', 0))], ['All again', after([type('#kind', 'toy'), type('#kind', '')], count('#list li:not([hidden])', 4))]],
    }),
    task('easy', 'Begins with', {
      prompt: 'Search in another way: only the cities that **start** with what was typed. Capital letters still don\'t matter.',
      ...both(CITIES, script(PARTS, SEARCH), script(PARTS, SEARCH.replace('.includes(', '.startsWith('))),
      hint: '`startsWith` instead of `includes`.',
      tests: [['With l', after([type('#search', 'l')], count('#list li:not([hidden])', 2))], ['Not in the middle', after([type('#search', 'o')], count('#list li:not([hidden])', 1))], ['Everything at first', after([type('#search', '')], count('#list li:not([hidden])', 4))]],
    }),
    task('medium', 'How many hits?', {
      prompt: 'Below the list, `#info` says how many cities were found: `2 found`. If there is none, it says `Nothing found`. If the field is empty, `#info` is empty, too.',
      ...both(`${CITIES}\n<p id="info"></p>`, script(PARTS, SEARCH), script(PARTS, on('search', 'input', 'const wanted = search.value.trim().toLowerCase()\nlet hits = 0\nfor (const item of list.children) {\n  const fits = item.textContent.toLowerCase().includes(wanted)\n  item.hidden = !fits\n  if (fits) {\n    hits = hits + 1\n  }\n}\nconst info = document.querySelector("#info")\nif (wanted === "") {\n  info.textContent = ""\n} else {\n  info.textContent = hits === 0 ? "Nothing found" : `${hits} found`\n}'))),
      hint: 'Count while you go through them. Or count the ones that can be seen afterwards: `#list li:not([hidden])`.',
      tests: [['Three', after([type('#search', 'l')], text('#info', '3 found'))], ['None', after([type('#search', 'xyz')], text('#info', 'Nothing found'))], ['Empty', after([type('#search', 'l'), type('#search', '')], text('#info', ''))]],
    }),
    task('medium', 'Two filters', {
      prompt: 'The kind **and** the price: an item can only be seen if it fits both. `Under $10` only counts if it is ticked. Write one function `filter()`, and call it for both.',
      ...both(SHOP, `${SHOP_PARTS}\n\nfunction filter() {\n  \n}\n`, script(SHOP_PARTS, 'function filter() {\n  for (const item of list.children) {\n    const fitsKind = kind.value === "" || item.dataset.kind === kind.value\n    const fitsPrice = !cheap.checked || Number(item.dataset.price) < 10\n    item.hidden = !(fitsKind && fitsPrice)\n  }\n}', 'kind.addEventListener("change", filter)\ncheap.addEventListener("change", filter)')),
      hint: 'Work out two answers for each item, `fitsKind` and `fitsPrice`. Then `item.hidden = !(fitsKind && fitsPrice)`.',
      tests: [['Cheap toys', after([type('#kind', 'toy'), click('#cheap')], count('#list li:not([hidden])', 1))], ['The ball', after([click('#cheap'), type('#kind', 'toy')], shown('#list li:nth-child(1)'))], ['Everything cheap', after([click('#cheap')], count('#list li:not([hidden])', 2))], ['Not cheap any more', after([click('#cheap'), type('#kind', 'book'), click('#cheap')], count('#list li:not([hidden])', 2))]],
    }),
    task('medium', 'Everything again', {
      prompt: '`#reset` puts both filters back, and shows everything. Remember: if a script changes a field, there is no `change` event.',
      ...both(`${SHOP}\n<button id="reset">Reset</button>`, script(SHOP_PARTS, 'function filter() {\n  for (const item of list.children) {\n    const fitsKind = kind.value === "" || item.dataset.kind === kind.value\n    const fitsPrice = !cheap.checked || Number(item.dataset.price) < 10\n    item.hidden = !(fitsKind && fitsPrice)\n  }\n}', 'kind.addEventListener("change", filter)\ncheap.addEventListener("change", filter)') + '\n', script(SHOP_PARTS, 'function filter() {\n  for (const item of list.children) {\n    const fitsKind = kind.value === "" || item.dataset.kind === kind.value\n    const fitsPrice = !cheap.checked || Number(item.dataset.price) < 10\n    item.hidden = !(fitsKind && fitsPrice)\n  }\n}', 'kind.addEventListener("change", filter)\ncheap.addEventListener("change", filter)', listen('#reset', 'kind.value = ""\ncheap.checked = false\nfilter()'))),
      hint: '`kind.value = ""`, `cheap.checked = false`, and then call `filter()` yourself.',
      tests: [['All four', after([type('#kind', 'toy'), click('#cheap'), click('#reset')], count('#list li:not([hidden])', 4))], ['The box is empty', after([click('#cheap'), click('#reset')], count('#cheap[checked]', 0))], ['The select says All', after([type('#kind', 'toy'), click('#reset')], exists('#kind option[value=""][selected]'))]],
    }),
    task('hard', 'Several words', {
      prompt: 'Somebody types `red shoe`, and wants everything that has **both** words in it, in any order. Extra spaces don\'t matter.',
      ...both('<label for="search">Search</label>\n<input id="search">\n<ul id="list">\n  <li>Shoes, red</li>\n  <li>Red hat</li>\n  <li>Shoes, blue</li>\n  <li>Small red shoes</li>\n</ul>', script(PARTS, SEARCH), script(PARTS, on('search', 'input', 'const words = search.value.toLowerCase().split(" ")\nfor (const item of list.children) {\n  const name = item.textContent.toLowerCase()\n  item.hidden = !words.every((word) => name.includes(word))\n}'))),
      hint: '`….split(" ")` makes a list of words, and `words.every((word) => name.includes(word))` is true if all of them are in there. An empty word is in every text.',
      tests: [['Both words', after([type('#search', 'red shoe')], count('#list li:not([hidden])', 2))], ['In any order', after([type('#search', 'shoes red')], shown('#list li:nth-child(4)'))], ['Extra spaces', after([type('#search', ' blue  sh ')], count('#list li:not([hidden])', 1))], ['One word', after([type('#search', 'red')], count('#list li:not([hidden])', 3))]],
    }),
    task('hard', 'Tags', {
      prompt: 'Several tags can be on at the same time: a click switches the class `on` of a button. An item can be seen if it has **at least one** of the chosen tags. If none is on, everything can be seen. The tags of an item are in `data-tags`, with spaces between them.',
      ...both('<div id="tags">\n  <button>quick</button>\n  <button>cheap</button>\n  <button>sweet</button>\n</div>\n<ul id="list">\n  <li data-tags="quick cheap">Toast</li>\n  <li data-tags="sweet">Cake</li>\n  <li data-tags="quick sweet">Fruit</li>\n  <li data-tags="">Goose</li>\n</ul>', `${find({ tags: '#tags', list: '#list' })}\n`, script(find({ tags: '#tags', list: '#list' }), on('tags', 'click', 'if (!event.target.matches("button")) {\n  return\n}\nevent.target.classList.toggle("on")\nconst chosen = [...tags.querySelectorAll(".on")].map((button) => button.textContent)\nfor (const item of list.children) {\n  const own = item.dataset.tags.split(" ")\n  item.hidden = chosen.length > 0 && !chosen.some((tag) => own.includes(tag))\n}', 'event')), '.on {\n  background-color: gold;\n}'),
      hint: 'Collect the texts of the buttons that are on. `chosen.some((tag) => own.includes(tag))` is true if at least one fits.',
      tests: [['Quick', after([click('#tags button:nth-child(1)')], count('#list li:not([hidden])', 2))], ['Cheap or sweet', after([click('#tags button:nth-child(2)'), click('#tags button:nth-child(3)')], count('#list li:not([hidden])', 3))], ['None on, everything there', after(clicks('#tags button:nth-child(1)', 2), count('#list li:not([hidden])', 4))], ['The button shows it', after([click('#tags button:nth-child(3)')], text('.on', 'sweet'))]],
    }),
    task('expert', 'Mark what was found', {
      prompt: 'In each item that fits, what was typed is marked: `Li<mark>sb</mark>on`. Only the first place in each item. The other items are hidden. If the field is empty, nothing is marked. Take care that nobody can bring in HTML of their own: work with texts and elements, and not with `innerHTML`.',
      ...both(CITIES, script(PARTS, SEARCH), script(PARTS, on('search', 'input', 'const wanted = search.value.trim().toLowerCase()\nfor (const item of list.children) {\n  const name = item.textContent\n  const at = name.toLowerCase().indexOf(wanted)\n  item.hidden = at === -1\n  if (at === -1 || wanted === "") {\n    item.replaceChildren(name)\n    continue\n  }\n  const mark = document.createElement("mark")\n  mark.textContent = name.slice(at, at + wanted.length)\n  item.replaceChildren(name.slice(0, at), mark, name.slice(at + wanted.length))\n}'))),
      hint: '`indexOf` says where it is, or −1. Then there are three parts: `name.slice(0, at)`, the marked one, and the rest. `item.replaceChildren(a, mark, b)` puts them in.',
      tests: [['Marked', after([type('#search', 'sb')], text('#list li:nth-child(2) mark', 'sb'))], ['Capital letters stay', after([type('#search', 'lo')], text('#list li:nth-child(4) mark', 'Lo'))], ['The word is whole', after([type('#search', 'sb')], text('#list li:nth-child(2)', 'Lisbon'))], ['Only what fits', after([type('#search', 'sb')], count('#list li:not([hidden])', 1))], ['Empty again', after([type('#search', 'sb'), type('#search', '')], count('mark', 0))], ['One after the other', after([type('#search', 'l'), type('#search', 'lon')], text('#list li:nth-child(4) mark', 'Lon'))]],
    }),
    task('expert', 'Find a friend', {
      prompt: 'Write the whole page: a field `#search` (with a label), a checkbox `#online`, a paragraph `#none` with a friendly message, and a list `#friends` with at least five people. The people who are online have the note `data-online="yes"`; that\'s at least two, but not all.\n\n- the list only shows who has the typed letters in the name, and, if the box is ticked, is online\n- `#none` can only be seen if nobody is left',
      hint: 'One function `filter()` for both. Count how many are left, and decide about `#none` at the end.',
      solution: live('<label for="search">Name</label>\n<input id="search">\n<label><input type="checkbox" id="online"> Only who is online</label>\n<p id="none" hidden>Nobody here. Try fewer letters.</p>\n<ul id="friends">\n  <li data-online="yes">Ann</li>\n  <li>Bob</li>\n  <li>Cid</li>\n  <li data-online="yes">Dot</li>\n  <li>Eve</li>\n</ul>', script(find({ search: '#search', online: '#online', friends: '#friends' }), 'function filter() {\n  let left = 0\n  for (const friend of friends.children) {\n    const fitsName = friend.textContent.toLowerCase().includes(search.value.trim().toLowerCase())\n    const fitsOnline = !online.checked || friend.dataset.online === "yes"\n    friend.hidden = !(fitsName && fitsOnline)\n    if (!friend.hidden) {\n      left = left + 1\n    }\n  }\n  document.querySelector("#none").hidden = left > 0\n}', 'search.addEventListener("input", filter)\nonline.addEventListener("change", filter)')),
      tests: [['At least five people', exists('#friends li:nth-child(5)')], ['Two are online', exists('#friends [data-online="yes"] ~ [data-online="yes"]')], ['No message at first', hidden('#none')], ['Only who is online', after([click('#online')], count('#friends li:not([data-online="yes"]):not([hidden])', 0))], ['Somebody is online', after([click('#online')], hidden('#none'))], ['Nobody', after([type('#search', 'qqqq')], shown('#none'))], ['Everybody again', after([type('#search', 'qqqq'), type('#search', '')], count('#friends li[hidden]', 0))], ['The message goes away', after([type('#search', 'qqqq'), type('#search', '')], hidden('#none'))]],
    }),
  ],
  questions: [
    mc('Why does a search hide the items instead of deleting them?', ['One letter later, they may fit again', 'Deleting is forbidden in lists', 'Hidden items are faster', 'So that they are counted twice'], 0, 'Each time, all the items are looked at anew.'),
    mc('What is `"Lisbon".includes("")`?', ['`true`', '`false`', '`0`', 'An error'], 0, 'That\'s why an empty field shows everything.', gives('"Lisbon".includes("")', 'true')),
    mc('Why `toLowerCase()` on both sides?', ['So that capital letters don\'t matter', 'So that it looks nicer', '`includes` only knows small letters', 'To take out the spaces'], 0, '`"Oslo".includes("os")` is `false`.', gives('"Oslo".includes("os")', 'false')),
    mc('An item should fit the kind **and** the price. What do you write?', ['`fitsKind && fitsPrice`', '`fitsKind || fitsPrice`', '`fitsKind + fitsPrice`', '`!fitsKind`'], 0, '`||` would be enough with one of them.'),
    mc('`kind.value === "" || item.dataset.kind === kind.value`. What does the first part do?', ['With "All", every item fits', 'Items without a kind are hidden', 'It empties the select', 'It is an error'], 0, 'If the first part is true, the second isn\'t asked any more.'),
    mc('A script sets `kind.value = ""`. Does the `change` listener run?', ['No, only if a person changes it', 'Yes, always', 'Yes, but later', 'Only for a select'], 0, 'So call your function yourself.', does('<input><p>0</p>', 'const input = document.querySelector("input")\ninput.addEventListener("change", () => {\n  document.querySelector("p").textContent = "1"\n})\ninput.value = "x"', text('p', '0'))),
    mc('What is the difference between `every` and `some`?', ['`every`: all of them fit. `some`: at least one does', '`some`: all of them fit. `every`: one does', 'There is none', '`some` counts how many fit'], 0, 'Both give `true` or `false`.', gives('`${[1, 5].every((n) => n > 3)} ${[1, 5].some((n) => n > 3)}`', 'false true')),
    mc('What does `"Lisbon".indexOf("x")` give?', ['`-1`', '`0`', '`null`', '`false`'], 0, '−1 means that it isn\'t in there. 0 would be the first letter.', gives('"Lisbon".indexOf("x")', '-1')),
    qShort('Which function asks whether a text is part of another one? Write only its name.', 'includes', 'It gives `true` or `false`.'),
  ],
})
