// Pages from data: In groups. Object.groupBy, sums per group, order of groups, nested groups, folding.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, logged, makeTopic, mc, MDN, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'
import { EL } from './edit.mjs'

const SPENT = 'const spent = [\n  { what: "Bread", kind: "food", price: 3 },\n  { what: "Bus", kind: "travel", price: 2 },\n  { what: "Cheese", kind: "food", price: 6 },\n  { what: "Cinema", kind: "fun", price: 12 },\n  { what: "Train", kind: "travel", price: 20 },\n]'
const PLACE = '<main id="groups"></main>'
const GROUP = 'const groups = Object.groupBy(spent, (one) => one.kind)'
const SECTION = 'function section(kind, list) {\n  return el("section", {},\n    el("h2", {}, kind),\n    el("ul", {}, ...list.map((one) => el("li", {}, one.what))),\n  )\n}'
const SHOW = 'document.querySelector("#groups").append(\n  ...Object.entries(groups).map(([kind, list]) => section(kind, list)),\n)'

export default makeTopic({
  id: 'in_groups',
  title: 'In groups',
  paragraphs: [
    'A long list is easier to read in groups: films by year, people by first letter, spending by kind. `Object.groupBy` does it in one line. For each entry, you say which group it belongs to:',
    code(GROUP),
    'You get an object. Each group has its name, and under it the list of its entries:',
    code('{', '  food: [ … Bread, … Cheese ],', '  travel: [ … Bus, … Train ],', '  fun: [ … Cinema ]', '}'),
    '**Go through the groups** with `Object.entries(groups)`: that gives pairs of name and list.',
    code(...SHOW.split('\n')),
    '**What belongs to it?** You can also work it out: `(person) => person.name[0]` groups by first letter, and `(one) => (one.price > 10 ? "expensive" : "cheap")` makes two groups.',
    '**The order** is that in which the groups first appear. Whoever wants another one sorts the data before, or the pairs after.',
    '**Sums per group:** `list.reduce((sum, one) => sum + one.price, 0)`.',
    '**With numbers as names, watch out:** 2024 comes before 2025, wherever it was in the list. Objects put whole numbers in order by themselves.',
  ],
  sandboxCode: live(PLACE, script(SPENT, EL, GROUP, SECTION, SHOW)),
  sandboxSnippets: [
    snippet('By first letter', live('<p>Look at the console.</p>', 'const names = ["Ada", "Bo", "Amir", "Bea"]\nconst groups = Object.groupBy(names, (name) => name[0])\nconsole.log(groups.A)\nconsole.log(Object.keys(groups))')),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/Object/groupBy', 'MDN: Object.groupBy'),
  challenges: [
    task('easy', 'By kind', {
      prompt: 'Only the line that makes the groups is missing: `groups`, by `kind`.',
      ...both(PLACE, script(SPENT, EL, 'const groups = {}', SECTION, SHOW), script(SPENT, EL, GROUP, SECTION, SHOW)),
      hint: '`Object.groupBy(spent, (one) => one.kind)`',
      tests: [['Three groups', count('#groups section', 3)], ['Food', text('section:nth-child(1) h2', 'food')], ['Two in it', count('section:nth-child(1) li', 2)], ['The train', text('section:nth-child(2) li:nth-child(2)', 'Train')]],
    }),
    task('easy', 'Cheap and expensive', {
      prompt: 'Now two groups, by price: up to 5 dollars `cheap`, above that `expensive`.',
      ...both(PLACE, script(SPENT, EL, GROUP, SECTION, SHOW), script(SPENT, EL, 'const groups = Object.groupBy(spent, (one) => (one.price <= 5 ? "cheap" : "expensive"))', SECTION, SHOW)),
      hint: 'The function gives back the name of the group: `one.price <= 5 ? "cheap" : "expensive"`.',
      tests: [['Two groups', count('#groups section', 2)], ['Cheap', text('section:nth-child(1) h2', 'cheap')], ['Two are cheap', count('section:nth-child(1) li', 2)], ['Three are expensive', count('section:nth-child(2) li', 3)]],
    }),
    task('easy', 'How many are there?', {
      prompt: 'Behind the name of each group, show in brackets how many entries it has: `food (2)`.',
      ...both(PLACE, script(SPENT, EL, GROUP, SECTION, SHOW), script(SPENT, EL, GROUP, SECTION.replace('kind),', '`${kind} (${list.length})`),'), SHOW)),
      hint: '`${kind} (${list.length})`, in the `h2`.',
      tests: [['Food', text('section:nth-child(1) h2', 'food (2)')], ['Fun', text('section:nth-child(3) h2', 'fun (1)')]],
    }),
    task('medium', 'What did it cost?', {
      prompt: 'Each section also gets a `p` with the class `sum`: `$9` for the food. And `#all` shows the sum of everything.',
      ...both(`${PLACE}\n<p>In all: <b id="all"></b></p>`, script(SPENT, EL, GROUP, SECTION, SHOW), script(SPENT, EL, GROUP, 'const sum = (list) => list.reduce((total, one) => total + one.price, 0)', SECTION.replace('one.what))),\n', () => 'one.what))),\n    el("p", { className: "sum" }, `$${sum(list)}`),\n'), SHOW, 'document.querySelector("#all").textContent = `$${sum(spent)}`')),
      hint: 'A function `sum(list)` for both: `list.reduce((total, one) => total + one.price, 0)`.',
      tests: [['Food', text('section:nth-child(1) .sum', '$9')], ['Travel', text('section:nth-child(2) .sum', '$22')], ['Fun', text('section:nth-child(3) .sum', '$12')], ['Everything', text('#all', '$43')]],
    }),
    task('medium', 'By first letter', {
      prompt: 'The address book: one section for each first letter, in the order of the alphabet, and the names in it from A to Z as well.',
      ...both(PLACE, script('const names = ["Cid", "Bo", "Ada", "Bea", "Amir"]', EL, 'function section(letter, list) {\n  return el("section", {},\n    el("h2", {}, letter),\n    el("ul", {}, ...list.map((name) => el("li", {}, name))),\n  )\n}') + '\n', script('const names = ["Cid", "Bo", "Ada", "Bea", "Amir"]', EL, 'function section(letter, list) {\n  return el("section", {},\n    el("h2", {}, letter),\n    el("ul", {}, ...list.map((name) => el("li", {}, name))),\n  )\n}', 'const groups = Object.groupBy(names.toSorted(), (name) => name[0])', 'document.querySelector("#groups").append(\n  ...Object.entries(groups).map(([letter, list]) => section(letter, list)),\n)')),
      hint: 'Sort first, then group: `Object.groupBy(names.toSorted(), (name) => name[0])`. So both are in order.',
      tests: [['Three letters', count('#groups section', 3)], ['A comes first', text('section:nth-child(1) h2', 'A')], ['Ada before Amir', text('section:nth-child(1) li:nth-child(1)', 'Ada')], ['Bea before Bo', text('section:nth-child(2) li:nth-child(1)', 'Bea')], ['C at the end', text('section:nth-child(3) li', 'Cid')]],
    }),
    task('medium', 'The largest first', {
      prompt: 'Now the group for which the most was spent comes first. The names stay as they are.',
      ...both(PLACE, script(SPENT, EL, GROUP, 'const sum = (list) => list.reduce((total, one) => total + one.price, 0)', SECTION, SHOW), script(SPENT, EL, GROUP, 'const sum = (list) => list.reduce((total, one) => total + one.price, 0)', SECTION, 'const pairs = Object.entries(groups).toSorted((a, b) => sum(b[1]) - sum(a[1]))\ndocument.querySelector("#groups").append(...pairs.map(([kind, list]) => section(kind, list)))')),
      hint: 'Sort the pairs: `Object.entries(groups).toSorted((a, b) => sum(b[1]) - sum(a[1]))`. In a pair, `[1]` is the list.',
      tests: [['Travel first', text('section:nth-child(1) h2', 'travel')], ['Then fun', text('section:nth-child(2) h2', 'fun')], ['Then food', text('section:nth-child(3) h2', 'food')], ['With their entries', count('section:nth-child(3) li', 2)]],
    }),
    task('hard', 'Fold it', {
      prompt: 'Each title is a button now, and opens or closes its group. Which ones are closed is in the state, as a list of names. All are open at first. When something new is added with `#add`, the closed ones stay closed.',
      ...both(`${PLACE}\n<button id="add">Buy an apple</button>`, script(SPENT.replace('const', 'let') + '\nlet closed = []', EL, 'function draw() {\n  const groups = Object.groupBy(spent, (one) => one.kind)\n  document.querySelector("#groups").replaceChildren(\n    ...Object.entries(groups).map(([kind, list]) => section(kind, list)),\n  )\n}', 'function section(kind, list) {\n  return el("section", {},\n    el("button", {}, kind),\n    el("ul", {}, ...list.map((one) => el("li", {}, one.what))),\n  )\n}', listen('#add', 'spent = [...spent, { what: "Apple", kind: "food", price: 1 }]\ndraw()'), 'draw()'), script(SPENT.replace('const', 'let') + '\nlet closed = []', EL, 'function draw() {\n  const groups = Object.groupBy(spent, (one) => one.kind)\n  document.querySelector("#groups").replaceChildren(\n    ...Object.entries(groups).map(([kind, list]) => section(kind, list)),\n  )\n}', 'function fold(kind) {\n  closed = closed.includes(kind) ? closed.filter((one) => one !== kind) : [...closed, kind]\n  draw()\n}', 'function section(kind, list) {\n  return el("section", {},\n    el("button", { onclick: () => fold(kind) }, kind),\n    el("ul", { hidden: closed.includes(kind) }, ...list.map((one) => el("li", {}, one.what))),\n  )\n}', listen('#add', 'spent = [...spent, { what: "Apple", kind: "food", price: 1 }]\ndraw()'), 'draw()')),
      hint: 'In the list `closed`: if the name is in it, take it out, otherwise put it in. In the section: `el("ul", { hidden: closed.includes(kind) }, …)`.',
      tests: [['All open', count('ul:not([hidden])', 3)], ['Closed', after([click('section:nth-child(1) button')], hidden('section:nth-child(1) ul'))], ['The others stay open', after([click('section:nth-child(1) button')], count('ul:not([hidden])', 2))], ['Still closed after the apple', after([click('section:nth-child(1) button'), click('#add')], hidden('section:nth-child(1) ul'))], ['The apple is in it', after([click('#add')], count('section:nth-child(1) li', 3))], ['Open again', after(clicks('section:nth-child(1) button', 2), shown('section:nth-child(1) ul'))]],
    }),
    task('hard', 'Groups in groups', {
      prompt: 'First by year, then by month: for each year a `section` with an `h2`, and in it for each month a `div` with an `h3` and a `ul` of the titles. The years go from the newest to the oldest, and the months as they come in the list.',
      ...both(PLACE, script('const photos = [\n  { title: "Snow", year: 2025, month: "January" },\n  { title: "Beach", year: 2026, month: "July" },\n  { title: "Boat", year: 2026, month: "July" },\n  { title: "Party", year: 2026, month: "October" },\n]', EL) + '\n', script('const photos = [\n  { title: "Snow", year: 2025, month: "January" },\n  { title: "Beach", year: 2026, month: "July" },\n  { title: "Boat", year: 2026, month: "July" },\n  { title: "Party", year: 2026, month: "October" },\n]', EL, 'function monthPart([month, list]) {\n  return el("div", {}, el("h3", {}, month), el("ul", {}, ...list.map((photo) => el("li", {}, photo.title))))\n}', 'function yearPart([year, list]) {\n  const months = Object.groupBy(list, (photo) => photo.month)\n  return el("section", {}, el("h2", {}, year), ...Object.entries(months).map(monthPart))\n}', 'const years = Object.groupBy(photos, (photo) => photo.year)\ndocument.querySelector("#groups").append(...Object.entries(years).toReversed().map(yearPart))')),
      hint: 'In the function for a year, group its list once more, by month. Whole numbers are in order by themselves, from small to large. `toReversed()` turns them around.',
      tests: [['Two years', count('#groups section', 2)], ['The newest first', text('section:nth-child(1) h2', '2026')], ['Two months', count('section:nth-child(1) div', 2)], ['Two in July', count('section:nth-child(1) div:nth-of-type(1) li', 2)], ['October', text('section:nth-child(1) div:nth-of-type(2) h3', 'October')], ['Snow', text('section:nth-child(2) li', 'Snow')]],
    }),
    task('expert', 'Write it yourself', {
      prompt: '`Object.groupBy` is quite new, and older browsers don\'t know it. Write `group(list, nameOf)`, which does the same, with a loop. And because people often need it, a second one: `sums(list, nameOf, valueOf)`, which gives an object with the sum per group.',
      ...both('<p>Look at the console.</p>', script(SPENT, 'function group(list, nameOf) {\n  return {}\n}', 'function sums(list, nameOf, valueOf) {\n  return {}\n}', 'const groups = group(spent, (one) => one.kind)\nconsole.log(Object.keys(groups).join(" "))\nconsole.log(groups.food?.length)\nconsole.log(JSON.stringify(sums(spent, (one) => one.kind, (one) => one.price)))\nconsole.log(JSON.stringify(group([], (one) => one)))'), script(SPENT, 'function group(list, nameOf) {\n  const groups = {}\n  for (const one of list) {\n    const name = nameOf(one)\n    groups[name] ??= []\n    groups[name].push(one)\n  }\n  return groups\n}', 'function sums(list, nameOf, valueOf) {\n  const result = {}\n  for (const one of list) {\n    const name = nameOf(one)\n    result[name] = (result[name] ?? 0) + valueOf(one)\n  }\n  return result\n}', 'const groups = group(spent, (one) => one.kind)\nconsole.log(Object.keys(groups).join(" "))\nconsole.log(groups.food?.length)\nconsole.log(JSON.stringify(sums(spent, (one) => one.kind, (one) => one.price)))\nconsole.log(JSON.stringify(group([], (one) => one)))')),
      hint: '`groups[name] ??= []` makes an empty list, but only if there is none yet. Then `push`.',
      tests: [['The names', logged('food travel fun')], ['The food', logged('2')], ['The sums', logged('{"food":9,"travel":22,"fun":12}')], ['Nothing in, nothing out', logged('{}')]],
    }),
    task('expert', 'The week', {
      prompt: 'Write the whole page. In the data are at least five appointments, each with `day` (`"Mon"`, `"Tue"`, `"Wed"`, `"Thu"` or `"Fri"`), `time` (such as `"09:00"`) and `what`. At least one day has two, and at least one has none.\n\n- `#week` always has **five** `section.day`, from Monday to Friday, each with an `h2`, also those without appointments\n- in each, the appointments are `li`s such as `09:00 Dentist`, in the order of their time\n- days without any have a `p.free` with `Free!` instead\n- `#busy` says which day has the most, only its name',
      hint: 'Go through your own list `["Mon", "Tue", …]`, and not through the groups: `groups[day] ?? []`. Times can be sorted as texts.',
      solution: live('<main id="week"></main>\n<p>Busiest: <b id="busy"></b></p>', script('const days = ["Mon", "Tue", "Wed", "Thu", "Fri"]\nconst dates = [\n  { day: "Tue", time: "14:00", what: "Dentist" },\n  { day: "Mon", time: "09:00", what: "Meeting" },\n  { day: "Tue", time: "08:30", what: "Swimming" },\n  { day: "Fri", time: "20:00", what: "Party" },\n  { day: "Thu", time: "12:00", what: "Lunch" },\n]', EL, 'const groups = Object.groupBy(dates, (date) => date.day)\nconst of = (day) => (groups[day] ?? []).toSorted((a, b) => a.time.localeCompare(b.time))', 'function section(day) {\n  const list = of(day)\n  return el("section", { className: "day" },\n    el("h2", {}, day),\n    list.length === 0\n      ? el("p", { className: "free" }, "Free!")\n      : el("ul", {}, ...list.map((date) => el("li", {}, `${date.time} ${date.what}`))),\n  )\n}', 'document.querySelector("#week").append(...days.map(section))\ndocument.querySelector("#busy").textContent = days.toSorted((a, b) => of(b).length - of(a).length)[0]')),
      tests: [['Five days', count('#week .day', 5)], ['Monday first', text('.day:nth-child(1) h2', 'Mon')], ['Friday last', text('.day:nth-child(5) h2', 'Fri')], ['A free day', text('.free', 'Free!')], ['A day with two', exists('.day li ~ li')], ['Free days have no list', count('.day:has(.free) li', 0)], ['The busiest', exists('#busy:not(:empty)')], ['Grouped', codeHas('groupBy|filter\\(')]],
    }),
  ],
  questions: [
    mc('What does `Object.groupBy(list, nameOf)` give?', ['An object: a list for each group', 'A sorted list', 'The names of the groups', 'The largest group'], 0, 'The names of the groups are its keys.'),
    mc('What does the function in `groupBy` give back?', ['The name of the group for this entry', '`true` or `false`', 'The entry itself', 'A list'], 0, 'It is asked for every entry.'),
    mc('What does `Object.entries({ a: 1, b: 2 })` give?', ['A list of pairs of name and value', 'Only the names', 'Only the values', 'The number 2'], 0, 'Good for `map`, and for loops.', gives('Object.entries({ a: 1, b: 2 })[1].join("")', 'b2')),
    mc('What is `"Ada"[0]`?', ['`"A"`', '`"Ada"`', '`0`', '`undefined`'], 0, 'The first letter.', gives('"Ada"[0]', 'A')),
    mc('In which order are the groups, if their names are texts?', ['As they first appear in the data', 'From A to Z', 'By size', 'By chance'], 0, 'So sort the data before, if you want another order.', gives('Object.keys(Object.groupBy(["b", "a", "b"], (x) => x)).join("")', 'ba')),
    mc('A day without appointments isn\'t in the groups. What do you do?', ['Go through your own list of days: `groups[day] ?? []`', 'Invent an appointment', 'Leave the day out', 'Group twice'], 0, 'Groups only exist where there is something.'),
    mc('What does `groups[name] ??= []` do?', ['It makes an empty list, if there is none yet', 'It empties the list', 'It compares two lists', 'It deletes the group'], 0, 'If there is something already, nothing changes.', does('<p></p>', 'const groups = { a: [1] }\ngroups.a ??= []\ndocument.querySelector("p").textContent = groups.a.length', text('p', '1'))),
    mc('What does `[1, 2, 3].reduce((sum, x) => sum + x, 0)` give?', ['6', '`[1, 2, 3]`', '3', '0'], 0, 'It goes through all of them, and takes the sum along.', gives('[1, 2, 3].reduce((sum, x) => sum + x, 0)', '6')),
    qShort('Which function of `Object` gives the names **and** the values as pairs? Only the word after `Object.`', ['entries', 'Object.entries'], 'And `keys` only gives the names.'),
  ],
})
