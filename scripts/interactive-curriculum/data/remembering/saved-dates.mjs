// Remembering things: What happened when? Dates in JSON, last visit, old enough to forget, days in a row, once a day.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, logged, makeTopic, mc, MDN, qShort, reload, reopen, saved, shown, snippet, store, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const DAY = 24 * 60 * 60 * 1000
const DAY_LINE = 'const DAY = 24 * 60 * 60 * 1000'
const DAY_OF = 'function dayOf(date) {\n  return Math.round(new Date(date).setHours(12, 0, 0, 0) / DAY)\n}'
const STREAK = '<button id="done">I have practiced</button>\n<p><b id="days"></b> days in a row</p>'

export default makeTopic({
  id: 'saved_dates',
  title: 'What happened when?',
  paragraphs: [
    '"You were here three days ago." "Your code is only good for ten minutes." "Five days in a row!" For all of that, you save a moment, and compare it later.',
    '**The simplest way: a number.** `Date.now()` gives the milliseconds since 1970. Numbers survive JSON, and are easy to subtract:',
    code('localStorage.setItem("last", Date.now())', '', 'const ago = Date.now() - Number(localStorage.getItem("last"))', 'const minutes = Math.floor(ago / 60_000)'),
    '**A real date** becomes a text in JSON, and **stays** a text: `"2026-05-01T10:00:00.000Z"`. Make a date of it again with `new Date(text)`.',
    '**Milliseconds in a day:** `24 * 60 * 60 * 1000`. Write it as a calculation, then everybody can see what is meant.',
    '**"Yesterday" isn\'t "24 hours ago".** Whoever was here at 11 pm and comes back at 7 am came on the next **day**, after only 8 hours. So compare the days, and not the hours:',
    code(...DAY_OF.split('\n')),
    'This sets each date to noon of its day, and counts the days from there. Noon, because in spring and in fall, a day can have 23 or 25 hours.',
    '**Don\'t trust it blindly.** The clock on a device can be wrong. For anything that matters, a server has to check.',
  ],
  sandboxCode: live('<p id="info"></p>', 'const last = localStorage.getItem("last")\nconst info = document.querySelector("#info")\nif (last === null) {\n  info.textContent = "Welcome! Now press Start again."\n} else {\n  info.textContent = `You were here ${Math.floor((Date.now() - last) / 1000)} seconds ago.`\n}\nlocalStorage.setItem("last", Date.now())'),
  sandboxSnippets: [
    snippet('A date becomes a text', live('<p>Look at the console.</p>', 'const words = JSON.stringify({ when: new Date(2026, 4, 1) })\nconsole.log(words)\nconst { when } = JSON.parse(words)\nconsole.log(typeof when)\nconsole.log(new Date(when).getFullYear())')),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/Date/now', 'MDN: Date.now'),
  challenges: [
    task('easy', 'Seconds ago', {
      prompt: '`#save` saves the moment under `last`. `#look` says how many whole seconds ago that was, such as `5 seconds ago`.',
      ...both('<button id="save">Now!</button>\n<button id="look">How long ago?</button>\n<p id="info"></p>', script(listen('#save', ''), listen('#look', '')), script(listen('#save', 'localStorage.setItem("last", Date.now())'), listen('#look', 'const ago = Date.now() - Number(localStorage.getItem("last"))\ndocument.querySelector("#info").textContent = `${Math.floor(ago / 1000)} seconds ago`'))),
      hint: '`Date.now() - Number(localStorage.getItem("last"))` gives milliseconds.',
      tests: [['5 seconds', after([click('#save'), wait(5000), click('#look')], text('#info', '5 seconds ago'))], ['Only whole ones', after([click('#save'), wait(2900), click('#look')], text('#info', '2 seconds ago'))], ['Also after loading', after([click('#save'), wait(3000), reload(), wait(4000), click('#look')], text('#info', '7 seconds ago'))]],
    }),
    task('easy', 'The last visit', {
      prompt: 'At the start, `#info` says how many whole **hours** ago the last visit was: `5 hours ago`. On the first visit: `Welcome!`. After that, save this visit under `last`.',
      ...both('<p id="info"></p>', 'const info = document.querySelector("#info")\nconst last = localStorage.getItem("last")\n', 'const info = document.querySelector("#info")\nconst last = localStorage.getItem("last")\nif (last === null) {\n  info.textContent = "Welcome!"\n} else {\n  const hours = Math.floor((Date.now() - Number(last)) / (60 * 60 * 1000))\n  info.textContent = `${hours} hours ago`\n}\nlocalStorage.setItem("last", Date.now())'),
      hint: 'First read, and only then save. An hour has `60 * 60 * 1000` milliseconds.',
      tests: [['The first visit', text('#info', 'Welcome!')], ['5 hours', after([wait(5 * 3600e3 + 1000), reopen()], text('#info', '5 hours ago'))], ['From the last one', after([wait(5 * 3600e3), reopen(), wait(2 * 3600e3), reopen()], text('#info', '2 hours ago'))]],
    }),
    task('easy', 'It is only a text', {
      prompt: 'The date was saved with JSON, and now `getFullYear` isn\'t a function any more. Make a real date of it again.',
      ...both('<p id="info"></p>', 'localStorage.setItem("trip", JSON.stringify({ town: "Rome", when: new Date(2027, 5, 1) }))\n\nconst trip = JSON.parse(localStorage.getItem("trip"))\ndocument.querySelector("#info").textContent = `${trip.town} in ${trip.when.getFullYear()}`', 'localStorage.setItem("trip", JSON.stringify({ town: "Rome", when: new Date(2027, 5, 1) }))\n\nconst trip = JSON.parse(localStorage.getItem("trip"))\ndocument.querySelector("#info").textContent = `${trip.town} in ${new Date(trip.when).getFullYear()}`'),
      hint: '`new Date(trip.when)` takes the text, and gives a date.',
      tests: [['The year', text('#info', 'Rome in 2027')]],
    }),
    task('medium', 'Good for ten minutes', {
      prompt: '`#get` makes a code and saves it under `code`, as an object with `code` and `until`, the moment when it ends: in 10 minutes. `#check` says `Good` as long as it is valid, then `Too old`, and `No code` if there is none.',
      ...both('<button id="get">Get a code</button>\n<button id="check">Is it good?</button>\n<p id="info"></p>', script('const info = document.querySelector("#info")', listen('#get', 'const code = Math.floor(Math.random() * 9000) + 1000\nlocalStorage.setItem("code", JSON.stringify({ code }))'), listen('#check', '')), script('const info = document.querySelector("#info")', listen('#get', 'const code = Math.floor(Math.random() * 9000) + 1000\nconst until = Date.now() + 10 * 60 * 1000\nlocalStorage.setItem("code", JSON.stringify({ code, until }))'), listen('#check', 'const found = JSON.parse(localStorage.getItem("code"))\nif (found === null) {\n  info.textContent = "No code"\n} else {\n  info.textContent = Date.now() < found.until ? "Good" : "Too old"\n}'))),
      hint: '`until` is `Date.now() + 10 * 60 * 1000`. Later you only have to compare it with the clock.',
      tests: [['None', after([click('#check')], text('#info', 'No code'))], ['Good', after([click('#get'), wait(9 * 60e3), click('#check')], text('#info', 'Good'))], ['Too old', after([click('#get'), wait(10 * 60e3), click('#check')], text('#info', 'Too old'))], ['Also after closing', after([click('#get'), wait(60e3), reopen(), click('#check')], text('#info', 'Good'))], ['Then too old', after([click('#get'), wait(60e3), reopen(), wait(9 * 60e3), click('#check')], text('#info', 'Too old'))]],
    }),
    task('medium', 'Ask again later', {
      prompt: '`#ask` appears on every visit. Whoever clicks on `#later` shouldn\'t see it for 7 days, and then once more. Save the moment under `ask-again`.',
      ...both('<div id="ask">\n  <p>Do you like this page?</p>\n  <button id="later">Later</button>\n</div>\n<p>The page</p>', script('const ask = document.querySelector("#ask")', listen('#later', 'ask.hidden = true')), script(DAY_LINE + '\nconst ask = document.querySelector("#ask")', 'ask.hidden = Date.now() < Number(localStorage.getItem("ask-again"))', listen('#later', 'ask.hidden = true\nlocalStorage.setItem("ask-again", Date.now() + 7 * DAY)'))),
      hint: 'Save the moment **when** it may appear again. `Number(null)` is 0, and that is long ago.',
      tests: [['The first visit', shown('#ask')], ['The next day', after([click('#later'), wait(DAY), reopen()], hidden('#ask'))], ['After 6 days', after([click('#later'), wait(6 * DAY), reopen()], hidden('#ask'))], ['After 7 days', after([click('#later'), wait(7 * DAY), reopen()], shown('#ask'))]],
    }),
    task('medium', 'Something new since then', {
      prompt: 'Each news item has the moment when it came. Those that are newer than the last visit get the class `new`. On the first visit, none is new. Save this visit under `last` afterwards. `news` is ready, and you may use `ago(hours)`.',
      ...both('<ul id="news"></ul>', script('const ago = (hours) => Date.now() - hours * 60 * 60 * 1000\nconst news = [\n  { words: "Rain in Rome", when: ago(1) },\n  { words: "A cat has won", when: ago(30) },\n]', 'for (const one of news) {\n  const item = document.createElement("li")\n  item.textContent = one.words\n  document.querySelector("#news").append(item)\n}'), script('const ago = (hours) => Date.now() - hours * 60 * 60 * 1000\nconst news = [\n  { words: "Rain in Rome", when: ago(1) },\n  { words: "A cat has won", when: ago(30) },\n]', 'const last = Number(localStorage.getItem("last") ?? Date.now())\nfor (const one of news) {\n  const item = document.createElement("li")\n  item.textContent = one.words\n  item.classList.toggle("new", one.when > last)\n  document.querySelector("#news").append(item)\n}\nlocalStorage.setItem("last", Date.now())'), '.new {\n  font-weight: bold;\n}'),
      hint: 'If there is no last visit, take `Date.now()`. Nothing is newer than now.',
      tests: [['The first visit', count('.new', 0)], ['Right after it', after([reload()], count('.new', 0))], ['After 10 hours', after([wait(10 * 3600e3), reopen()], text('.new:nth-child(1)', 'Rain in Rome'))], ['Only this one', after([wait(10 * 3600e3), reopen()], count('.new', 1))], ['After two days', after([wait(2 * DAY), reopen()], count('.new', 2))]],
    }),
    task('hard', 'Once a day', {
      prompt: 'There is a present each day, but only one: a click on `#present` adds 10 to `#coins`, and then the button is disabled until the next **day**. Not for 24 hours: whoever comes at 11 pm gets the next one after midnight. Keys: `coins`, and `day` with the text of `new Date().toDateString()`.',
      ...both('<button id="present">Today\'s present</button>\n<p>Coins: <b id="coins"></b></p>', 'let coins = Number(localStorage.getItem("coins"))\n', script('let coins = Number(localStorage.getItem("coins"))', 'function draw() {\n  document.querySelector("#coins").textContent = coins\n  document.querySelector("#present").disabled = localStorage.getItem("day") === new Date().toDateString()\n}', listen('#present', 'coins = coins + 10\nlocalStorage.setItem("coins", coins)\nlocalStorage.setItem("day", new Date().toDateString())\ndraw()'), 'draw()')),
      hint: '`toDateString()` gives a text such as `Fri May 01 2026`. If it is the same as the saved one, it is still the same day.',
      tests: [['Nothing at first', text('#coins', '0')], ['A present', after([click('#present')], text('#coins', '10'))], ['Not twice', after([...clicks('#present', 2)], text('#coins', '10'))], ['Not after loading', after([click('#present'), reload(), click('#present')], text('#coins', '10'))], ['The next day', after([click('#present'), wait(DAY), reopen(), click('#present')], text('#coins', '20'))], ['Compared by the day', codeHas('toDateString|setHours|getDate')]],
    }),
    task('hard', 'Days in a row', {
      prompt: 'A click on `#done` counts at most once a day. If the last time was **yesterday**, it is one more day in a row; if it is longer ago, it starts from 1. `#days` shows it. If a day was missed, it already shows 0 at the start. Save `{ day, days }` under `streak`. `dayOf(date)` gives a number for each day.',
      ...both(STREAK, script(DAY_LINE, DAY_OF, 'function draw() {\n  document.querySelector("#days").textContent = 0\n}', 'draw()'), script(DAY_LINE, DAY_OF, 'let streak = JSON.parse(localStorage.getItem("streak")) ?? { day: 0, days: 0 }', 'const gap = () => dayOf(Date.now()) - streak.day', 'function draw() {\n  document.querySelector("#days").textContent = gap() > 1 ? 0 : streak.days\n}', listen('#done', 'if (gap() === 0) {\n  return\n}\nstreak = { day: dayOf(Date.now()), days: gap() === 1 ? streak.days + 1 : 1 }\nlocalStorage.setItem("streak", JSON.stringify(streak))\ndraw()'), 'draw()')),
      hint: 'How many days ago was it? `dayOf(Date.now()) - streak.day`. 0 is today, 1 is yesterday, and more is too long.',
      tests: [['0 at first', text('#days', '0')], ['The first day', after([click('#done')], text('#days', '1'))], ['Only once a day', after(clicks('#done', 3), text('#days', '1'))], ['Two days', after([click('#done'), wait(DAY), reopen(), click('#done')], text('#days', '2'))], ['Not yet lost', after([click('#done'), wait(DAY), reopen()], text('#days', '1'))], ['A day missed', after([click('#done'), wait(2 * DAY), reopen()], text('#days', '0'))], ['From the beginning', after([click('#done'), wait(DAY), reopen(), click('#done'), wait(3 * DAY), reopen(), click('#done')], text('#days', '1'))]],
    }),
    task('expert', 'With an end', {
      prompt: 'Write `keep(key, value, ms)` and `recall(key)`: what is kept is only valid for `ms` milliseconds. After that, `recall` gives `null`, **and** takes the key out of the cupboard. Without `ms`, it stays for good.',
      ...both('<button id="short">For a minute</button>\n<button id="long">For good</button>\n<button id="look">Look</button>\n<p id="info"></p>', script('function keep(key, value, ms) {\n  localStorage.setItem(key, JSON.stringify(value))\n}', 'function recall(key) {\n  return JSON.parse(localStorage.getItem(key))\n}', listen('#short', 'keep("a", { word: "short" }, 60_000)'), listen('#long', 'keep("a", { word: "long" })'), listen('#look', 'document.querySelector("#info").textContent = recall("a")?.word ?? "nothing"')), script('function keep(key, value, ms) {\n  const until = ms === undefined ? null : Date.now() + ms\n  localStorage.setItem(key, JSON.stringify({ value, until }))\n}', 'function recall(key) {\n  const found = JSON.parse(localStorage.getItem(key))\n  if (found === null) {\n    return null\n  }\n  if (found.until !== null && Date.now() >= found.until) {\n    localStorage.removeItem(key)\n    return null\n  }\n  return found.value\n}', listen('#short', 'keep("a", { word: "short" }, 60_000)'), listen('#long', 'keep("a", { word: "long" })'), listen('#look', 'document.querySelector("#info").textContent = recall("a")?.word ?? "nothing"'))),
      hint: 'Put a wrapping around it: `{ value, until }`. For "for good", `until` is `null`. (`Infinity` would become `null` in JSON anyway.)',
      tests: [['Nothing', after([click('#look')], text('#info', 'nothing'))], ['Still good', after([click('#short'), wait(59_000), click('#look')], text('#info', 'short'))], ['Over', after([click('#short'), wait(60_000), click('#look')], text('#info', 'nothing'))], ['Taken out', after([click('#short'), wait(60_000), click('#look')], saved('a', null))], ['For good', after([click('#long'), wait(400 * DAY), reopen(), click('#look')], text('#info', 'long'))]],
    }),
    task('expert', 'Watering the plants', {
      prompt: 'Write the whole page: at least two plants, each an `li.plant` with a `.name`, a `.when` and a button `.water`. Each plant needs water after some days; the first one after exactly 3, and each has its own number.\n\n- `.when` says `never`, `today`, or for example `2 days ago`; one day is `1 days ago`\n- a click on `.water` saves the day under `plants`, in one object with the names as keys, or a list: as you like\n- plants that need water have the class `thirsty`: if they were never watered, or if it is as many days ago as their number, or more\n- compare days, and not hours; after loading, everything is right',
      hint: 'Use `dayOf` from the lesson, and save its number: `watered[plant.name] = dayOf(Date.now())`.',
      solution: live('<ul id="plants"></ul>', script(DAY_LINE + '\nconst plants = [\n  { name: "Basil", days: 3 },\n  { name: "Cactus", days: 14 },\n]\nconst watered = JSON.parse(localStorage.getItem("plants")) ?? {}', DAY_OF, 'function part(tag, className, words) {\n  const element = document.createElement(tag)\n  element.className = className\n  element.textContent = words\n  return element\n}', 'function row(plant) {\n  const last = watered[plant.name]\n  const ago = last === undefined ? Infinity : dayOf(Date.now()) - last\n  const words = ago === Infinity ? "never" : ago === 0 ? "today" : `${ago} days ago`\n  const item = part("li", ago >= plant.days ? "plant thirsty" : "plant", "")\n  const button = part("button", "water", "Water")\n  button.addEventListener("click", () => {\n    watered[plant.name] = dayOf(Date.now())\n    localStorage.setItem("plants", JSON.stringify(watered))\n    draw()\n  })\n  item.append(part("b", "name", plant.name), " ", part("span", "when", words), " ", button)\n  return item\n}', 'function draw() {\n  document.querySelector("#plants").replaceChildren(...plants.map(row))\n}', 'draw()'), '.thirsty {\n  background-color: mistyrose;\n}'),
      tests: [['Two plants', exists('.plant ~ .plant')], ['Never', text('.plant:nth-child(1) .when', 'never')], ['So they are thirsty', exists('.plant:nth-child(1).thirsty')], ['Today', after([click('.plant:nth-child(1) .water')], text('.plant:nth-child(1) .when', 'today'))], ['Not thirsty', after([click('.plant:nth-child(1) .water')], count('.plant:nth-child(1).thirsty', 0))], ['Two days', after([click('.plant:nth-child(1) .water'), wait(2 * DAY), reopen()], text('.plant:nth-child(1) .when', '2 days ago'))], ['Not yet', after([click('.plant:nth-child(1) .water'), wait(2 * DAY), reopen()], count('.plant:nth-child(1).thirsty', 0))], ['After three days', after([click('.plant:nth-child(1) .water'), wait(3 * DAY), reopen()], exists('.plant:nth-child(1).thirsty'))], ['The other was never watered', after([click('.plant:nth-child(1) .water')], text('.plant:nth-child(2) .when', 'never'))]],
    }),
  ],
  questions: [
    mc('What does `Date.now()` give?', ['The milliseconds since 1970, as a number', 'A text with the date', 'The hour', 'The seconds since the page started'], 0, 'Easy to save, and to subtract.', gives('typeof Date.now()', 'number')),
    mc('A date goes through JSON and back. What is it then?', ['A text', 'A date', 'A number', '`null`'], 0, 'Make a date of it with `new Date(text)`.', gives('typeof JSON.parse(JSON.stringify({ a: new Date() })).a', 'string')),
    mc('What should you save for "good for ten minutes"?', ['The moment when it ends', 'The number 10', 'Nothing', 'A timer'], 0, 'Then one comparison is enough, also after closing the page.'),
    mc('Why isn\'t a `setTimeout` enough for "not again for 7 days"?', ['It is gone when the page is closed', '7 days are too long for a number', 'It is too exact', 'It would be too loud'], 0, 'A saved moment is still there.'),
    mc('Somebody was here at 11 pm, and comes back at 7 am. How many days later is that?', ['1, because it is the next day', '0, because it is only 8 hours', '2', 'It depends on the browser'], 0, 'People count in days, and not in 24 hours.'),
    mc('How many milliseconds does a minute have?', ['60 × 1000', '60', '1000', '24 × 60'], 0, '60 seconds with 1000 each.', gives('60 * 1000', '60000')),
    mc('Somebody sets the clock of their phone forward. What happens to "one present a day"?', ['They get the next one too early', 'Nothing, the page notices it', 'The page is deleted', 'The present is lost'], 0, 'So a server has to check whatever really matters.'),
    mc('What is `Date.now() < Number(null)`?', ['`false`, because now is much later than 0', '`true`', 'An error', '`null`'], 0, 'So "never saved" counts as "long ago".', gives('Date.now() < Number(null)', 'false')),
    qShort('How do you make a real date again out of the saved text `when`? `new ___(when)`', ['Date', 'new Date'], '`new Date(when)`'),
  ],
})
