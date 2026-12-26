// Time and movement: What time is it? Date, hours and minutes, names of days, toLocale…, greetings, hands of a clock.
import { after, click, code, codeHas, count, exists, live, logged, makeTopic, mc, MDN, qShort, snippet, style, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const CLOCK = '<p id="time"></p>'
const TWO = 'const two = (number) => String(number).padStart(2, "0")'
const FORMAT = 'function format(date) {\n  return `${two(date.getHours())}:${two(date.getMinutes())}`\n}'
const DAYS = 'const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]'
const HANDS = '<div id="clock">\n  <div class="hand" id="hours"></div>\n  <div class="hand" id="minutes"></div>\n</div>\n<label>Time <input id="time" type="time"></label>'
const HANDS_CSS = '#clock {\n  position: relative;\n  width: 160px;\n  height: 160px;\n  border: 4px solid black;\n  border-radius: 50%;\n}\n\n.hand {\n  position: absolute;\n  bottom: 80px;\n  left: 78px;\n  width: 4px;\n  height: 70px;\n  background-color: black;\n  transform-origin: bottom;\n}\n\n#hours {\n  height: 45px;\n}'

export default makeTopic({
  id: 'what_time',
  title: 'What time is it?',
  paragraphs: [
    '`new Date()` is the moment right now. You can ask it for its parts:',
    code('const now = new Date()', 'now.getHours()     // 0 to 23', 'now.getMinutes()   // 0 to 59', 'now.getDay()       // 0 is Sunday', 'now.getMonth()     // 0 is January!', 'now.getDate()      // the day, 1 to 31', 'now.getFullYear()'),
    '**Watch out for the month:** it starts at 0. December is 11. The day starts at 1, though.',
    '**It stands still.** A `Date` is one moment. For a clock that goes, you need a **new** one each time, in the interval.',
    '**Fixed moments** for trying things out: `new Date(2027, 4, 3, 9, 5)` is May 3, 2027, 9:05.',
    '**The browser can write dates itself,** the way people do it in their country: `now.toLocaleTimeString()`, `now.toLocaleDateString()`. With `"en-US"` in the parentheses, you choose the country yourself, and with a second value, what should be in it: `{ weekday: "long" }`.',
    '**Whose time?** It is the time on the computer of whoever looks at the page. In New York, it is another one than in Rome.',
  ],
  sandboxCode: live(CLOCK, script(TWO, 'function tick() {\n  const now = new Date()\n  document.querySelector("#time").textContent = `${two(now.getHours())}:${two(now.getMinutes())}:${two(now.getSeconds())}`\n}', 'tick()\nsetInterval(tick, 1000)'), '#time {\n  font-size: 40px;\n}'),
  sandboxSnippets: [
    snippet('The browser writes it', live('<p>Look at the console.</p>', 'const day = new Date(2027, 4, 3, 9, 5)\nconsole.log(day.toLocaleTimeString("en-US"))\nconsole.log(day.toLocaleDateString("en-US"))\nconsole.log(day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }))\nconsole.log(day.toLocaleDateString("de-DE"))')),
    snippet('Its parts', live('<p>Look at the console.</p>', 'const now = new Date()\nconsole.log(now.getHours(), now.getMinutes())\nconsole.log("month", now.getMonth() + 1)')),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/Date', 'MDN: Date'),
  challenges: [
    task('easy', '9:5?', {
      prompt: 'At five past nine, this clock says `9:5`. It should say `09:05`. The function `two` is already there. Use it.',
      ...both('<p>Look at the console.</p>', script(TWO, 'function format(date) {\n  return `${date.getHours()}:${date.getMinutes()}`\n}', 'console.log(format(new Date(2027, 4, 3, 9, 5)))\nconsole.log(format(new Date(2027, 4, 3, 21, 30)))\nconsole.log(format(new Date(2027, 4, 3, 0, 0)))'), script(TWO, FORMAT, 'console.log(format(new Date(2027, 4, 3, 9, 5)))\nconsole.log(format(new Date(2027, 4, 3, 21, 30)))\nconsole.log(format(new Date(2027, 4, 3, 0, 0)))')),
      hint: '`two(date.getHours())`, and the same for the minutes.',
      tests: [['Five past nine', logged('09:05')], ['Half past nine in the evening', logged('21:30')], ['Midnight', logged('00:00')]],
    }),
    task('easy', 'The wrong month', {
      prompt: 'The third of May is shown as `4/3/2027`. Repair the function.',
      ...both('<p>Look at the console.</p>', 'function day(date) {\n  return `${date.getMonth()}/${date.getDate()}/${date.getFullYear()}`\n}\n\nconsole.log(day(new Date(2027, 4, 3)))\nconsole.log(day(new Date(2027, 11, 24)))', 'function day(date) {\n  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`\n}\n\nconsole.log(day(new Date(2027, 4, 3)))\nconsole.log(day(new Date(2027, 11, 24)))'),
      hint: 'The months are counted from 0, so add 1.',
      tests: [['May', logged('5/3/2027')], ['December', logged('12/24/2027')]],
    }),
    task('easy', 'Good morning', {
      prompt: 'Write the function `greet(hour)`: before 12 `Good morning`, before 18 `Good afternoon`, and after that `Good evening`. The page greets for the hour in the field.',
      ...both('<label>Hour <input id="hour" type="number" min="0" max="23"></label>\n<h1 id="hello"></h1>', script('function greet(hour) {\n  return ""\n}', listen('#hour', 'document.querySelector("#hello").textContent = greet(Number(event.target.value))', 'input', 'event')), script('function greet(hour) {\n  if (hour < 12) {\n    return "Good morning"\n  }\n  return hour < 18 ? "Good afternoon" : "Good evening"\n}', listen('#hour', 'document.querySelector("#hello").textContent = greet(Number(event.target.value))', 'input', 'event'))),
      hint: 'Ask from the top: below 12? If not, below 18? Otherwise, it is the evening.',
      tests: [['At 8', after([type('#hour', '8')], text('#hello', 'Good morning'))], ['At 12', after([type('#hour', '12')], text('#hello', 'Good afternoon'))], ['At 18', after([type('#hour', '18')], text('#hello', 'Good evening'))], ['At 23', after([type('#hour', '23')], text('#hello', 'Good evening'))]],
    }),
    task('medium', 'It stands still', {
      prompt: 'This clock always shows the same second. Move one line, so that it runs.',
      ...both('<p id="seconds"></p>\n<p id="same"></p>', 'const now = new Date()\nconst start = Date.now()\n\nsetInterval(() => {\n  document.querySelector("#seconds").textContent = now.getSeconds()\n  document.querySelector("#same").textContent = now.getTime() > start + 500 ? "It runs" : "It stands still"\n}, 1000)', 'const start = Date.now()\n\nsetInterval(() => {\n  const now = new Date()\n  document.querySelector("#seconds").textContent = now.getSeconds()\n  document.querySelector("#same").textContent = now.getTime() > start + 500 ? "It runs" : "It stands still"\n}, 1000)'),
      hint: 'Each tick needs its own `new Date()`.',
      tests: [['It runs', after([wait(1100)], text('#same', 'It runs'))], ['Still', after([wait(5100)], text('#same', 'It runs'))]],
    }),
    task('medium', 'Which day?', {
      prompt: 'Write `describe(date)`. For May 3, 2027, it gives `Monday, 5/3`. The names of the days are there.',
      ...both('<p>Look at the console.</p>', script(DAYS, 'function describe(date) {\n  return ""\n}', 'console.log(describe(new Date(2027, 4, 3)))\nconsole.log(describe(new Date(2027, 0, 31)))'), script(DAYS, 'function describe(date) {\n  return `${days[date.getDay()]}, ${date.getMonth() + 1}/${date.getDate()}`\n}', 'console.log(describe(new Date(2027, 4, 3)))\nconsole.log(describe(new Date(2027, 0, 31)))')),
      hint: '`days[date.getDay()]` is the name. `getDay` is the day of the week, and `getDate` the day of the month.',
      tests: [['A Monday', logged('Monday, 5/3')], ['A Sunday', logged('Sunday, 1/31')]],
    }),
    task('medium', 'Open or closed?', {
      prompt: 'The shop is open from Monday to Friday, from 9 to 17 o\'clock (at 17:00, it closes). Write `isOpen(date)`, which gives `true` or `false`.',
      ...both('<p>Look at the console.</p>', 'function isOpen(date) {\n  return true\n}\n\nconsole.log("Monday, 9:00", isOpen(new Date(2027, 4, 3, 9, 0)))\nconsole.log("Monday, 8:59", isOpen(new Date(2027, 4, 3, 8, 59)))\nconsole.log("Friday, 17:00", isOpen(new Date(2027, 4, 7, 17, 0)))\nconsole.log("Sunday, 12:00", isOpen(new Date(2027, 4, 2, 12, 0)))\nconsole.log("Saturday, 12:00", isOpen(new Date(2027, 4, 8, 12, 0)))', 'function isOpen(date) {\n  const day = date.getDay()\n  const hour = date.getHours()\n  return day >= 1 && day <= 5 && hour >= 9 && hour < 17\n}\n\nconsole.log("Monday, 9:00", isOpen(new Date(2027, 4, 3, 9, 0)))\nconsole.log("Monday, 8:59", isOpen(new Date(2027, 4, 3, 8, 59)))\nconsole.log("Friday, 17:00", isOpen(new Date(2027, 4, 7, 17, 0)))\nconsole.log("Sunday, 12:00", isOpen(new Date(2027, 4, 2, 12, 0)))\nconsole.log("Saturday, 12:00", isOpen(new Date(2027, 4, 8, 12, 0)))'),
      hint: 'Four conditions with `&&`: the day from 1 to 5, and the hour from 9 to below 17.',
      tests: [['Monday morning', logged('Monday, 9:00 true')], ['A minute too early', logged('Monday, 8:59 false')], ['At closing time', logged('Friday, 17:00 false')], ['Sunday', logged('Sunday, 12:00 false')], ['Saturday', logged('Saturday, 12:00 false')]],
    }),
    task('hard', 'A real clock', {
      prompt: 'The hands should show the time from the field. The big hand turns 6 degrees per minute, the small one 30 degrees per hour, and half a degree more for each minute. A hand turns with `hand.style.rotate = "90deg"`.',
      ...both(HANDS, `${find({ time: '#time', hours: '#hours', minutes: '#minutes' })}\n`, script(find({ time: '#time', hours: '#hours', minutes: '#minutes' }), on('time', 'input', 'const [hour, minute] = time.value.split(":").map(Number)\nminutes.style.rotate = `${minute * 6}deg`\nhours.style.rotate = `${hour % 12 * 30 + minute / 2}deg`')), HANDS_CSS),
      hint: '`time.value.split(":").map(Number)` gives two numbers. After 12, the small hand starts from the beginning: `hour % 12`.',
      tests: [['Three o\'clock', after([type('#time', '03:00')], style('#hours', 'rotate', '90deg'))], ['The big hand', after([type('#time', '03:15')], style('#minutes', 'rotate', '90deg'))], ['Half past four', after([type('#time', '04:30')], style('#hours', 'rotate', '135deg'))], ['In the afternoon', after([type('#time', '15:00')], style('#hours', 'rotate', '90deg'))]],
    }),
    task('hard', 'How long ago?', {
      prompt: 'Write `ago(date, now)`: below a minute `just now`, below an hour `5 minutes ago`, below a day `3 hours ago`, and otherwise `2 days ago`. One is `1 minute ago`, `1 hour ago` and `1 day ago`. Always rounded down.',
      ...both('<p>Look at the console.</p>', 'const now = new Date(2027, 4, 3, 12, 0, 0)\n\nfunction ago(date, now) {\n  return ""\n}\n\nconsole.log("A", ago(new Date(2027, 4, 3, 11, 59, 30), now))\nconsole.log("B", ago(new Date(2027, 4, 3, 11, 55, 0), now))\nconsole.log("C", ago(new Date(2027, 4, 3, 10, 30, 0), now))\nconsole.log("D", ago(new Date(2027, 4, 1, 8, 0, 0), now))\nconsole.log("E", ago(new Date(2027, 4, 3, 11, 58, 10), now))', 'const now = new Date(2027, 4, 3, 12, 0, 0)\n\nfunction words(many, unit) {\n  return `${many} ${unit}${many === 1 ? "" : "s"} ago`\n}\n\nfunction ago(date, now) {\n  const minutes = Math.floor((now - date) / 60000)\n  if (minutes < 1) {\n    return "just now"\n  }\n  if (minutes < 60) {\n    return words(minutes, "minute")\n  }\n  const hours = Math.floor(minutes / 60)\n  return hours < 24 ? words(hours, "hour") : words(Math.floor(hours / 24), "day")\n}\n\nconsole.log("A", ago(new Date(2027, 4, 3, 11, 59, 30), now))\nconsole.log("B", ago(new Date(2027, 4, 3, 11, 55, 0), now))\nconsole.log("C", ago(new Date(2027, 4, 3, 10, 30, 0), now))\nconsole.log("D", ago(new Date(2027, 4, 1, 8, 0, 0), now))\nconsole.log("E", ago(new Date(2027, 4, 3, 11, 58, 10), now))'),
      hint: 'You can subtract two dates: `now - date` are milliseconds. Divide by 60,000 for minutes. A small function for the `s` at the end saves a lot of work.',
      tests: [['Seconds', logged('A just now')], ['Minutes', logged('B 5 minutes ago')], ['One hour', logged('C 1 hour ago')], ['Days', logged('D 2 days ago')], ['One minute', logged('E 1 minute ago')]],
    }),
    task('expert', 'A calendar page', {
      prompt: 'Write `month(year, number)`: it fills `#days` with one `li` for each day of the month. The first one gets `style.gridColumnStart`, so that it is under the right weekday (1 is Sunday, 7 is Saturday). The page shows May 2027, and with `#next` the next month. `#title` says `5/2027`.',
      ...both('<h2 id="title"></h2>\n<ol id="days"></ol>\n<button id="next">Next</button>', script(`${find({ title: '#title', days: '#days' })}\nlet year = 2027\nlet number = 5`, 'function month(year, number) {\n  \n}', 'month(year, number)'), script(`${find({ title: '#title', days: '#days' })}\nlet year = 2027\nlet number = 5`, 'function month(year, number) {\n  title.textContent = `${number}/${year}`\n  days.replaceChildren()\n  const many = new Date(year, number, 0).getDate()\n  for (let day = 1; day <= many; day += 1) {\n    const item = document.createElement("li")\n    item.textContent = day\n    days.append(item)\n  }\n  days.firstElementChild.style.gridColumnStart = new Date(year, number - 1, 1).getDay() + 1\n}', listen('#next', 'number = number + 1\nif (number > 12) {\n  number = 1\n  year = year + 1\n}\nmonth(year, number)'), 'month(year, number)'), '#days {\n  display: grid;\n  grid-template-columns: repeat(7, 1fr);\n  padding: 0;\n  list-style: none;\n}'),
      hint: 'How many days has a month? The day 0 of the **next** month is the last one of this month: `new Date(2027, 5, 0).getDate()` is 31, for May.',
      tests: [['31 days in May', count('#days li', 31)], ['May starts on a Saturday', style('#days li:first-child', 'grid-column-start', '7')], ['June', after([click('#next')], text('#title', '6/2027'))], ['30 days', after([click('#next')], count('#days li', 30))], ['June starts on a Tuesday', after([click('#next')], style('#days li:first-child', 'grid-column-start', '3'))], ['The next year', after(Array(8).fill(click('#next')), text('#title', '1/2028'))], ['A leap year', after(Array(9).fill(click('#next')), count('#days li', 29))]],
    }),
    task('expert', 'Three cities', {
      prompt: 'Write the whole page: a field `#time` of the type `time` for the time in New York, and three elements `#rome` (6 hours later), `#tokyo` (13 hours later) and `#denver` (2 hours earlier).\n\n- while somebody types, each shows its own time, such as `15:30`\n- after midnight, it starts from 0, and the next day is marked: `04:30 +1`. The day before gets `-1`\n- if the field is empty, all three are empty',
      hint: 'Add the hours. If it is 24 or more, take 24 away, and add ` +1`. If it is below 0, add 24, and ` -1`. One function for all three.',
      solution: live('<label>New York <input id="time" type="time"></label>\n<p>Rome: <b id="rome"></b></p>\n<p>Tokyo: <b id="tokyo"></b></p>\n<p>Denver: <b id="denver"></b></p>', script(`${find({ time: '#time' })}\nconst cities = { rome: 6, tokyo: 13, denver: -2 }`, 'function shift(value, by) {\n  if (value === "") {\n    return ""\n  }\n  const [hour, minute] = value.split(":")\n  const sum = Number(hour) + by\n  const words = `${String((sum + 24) % 24).padStart(2, "0")}:${minute}`\n  if (sum >= 24) {\n    return `${words} +1`\n  }\n  return sum < 0 ? `${words} -1` : words\n}', on('time', 'input', 'for (const [id, by] of Object.entries(cities)) {\n  document.querySelector(`#${id}`).textContent = shift(time.value, by)\n}'))),
      tests: [['Rome', after([type('#time', '09:30')], text('#rome', '15:30'))], ['Tokyo', after([type('#time', '09:30')], text('#tokyo', '22:30'))], ['Denver, with a zero', after([type('#time', '09:30')], text('#denver', '07:30'))], ['The next day', after([type('#time', '15:30')], text('#tokyo', '04:30 +1'))], ['Exactly midnight', after([type('#time', '18:00')], text('#rome', '00:00 +1'))], ['The day before', after([type('#time', '01:15')], text('#denver', '23:15 -1'))], ['Empty', after([type('#time', '09:30'), type('#time', '')], text('#rome', ''))]],
    }),
  ],
  questions: [
    mc('What is `getMonth()` in January?', ['0', '1', '12', '`"January"`'], 0, 'The months are counted from 0.', gives('new Date(2027, 0, 15).getMonth()', '0')),
    mc('Which one gives the day of the **month**?', ['`getDate()`', '`getDay()`', '`getMonth()`', '`getToday()`'], 0, '`getDay()` is the day of the week.', gives('new Date(2027, 4, 3).getDate()', '3')),
    mc('What does `getDay()` give for a Saturday?', ['6', '7', '0', '5'], 0, 'Sunday is 0, and Saturday comes last.', gives('new Date(2027, 4, 1).getDay()', '6')),
    mc('`const now = new Date()` stands outside of the interval. What does the clock show?', ['Always the same time', 'The right time', 'Nothing', 'The time in Rome'], 0, 'A `Date` is one moment, and doesn\'t go on.'),
    mc('What do you get with `later - earlier`, with two dates?', ['The milliseconds between them', 'The days between them', 'A new date', 'An error'], 0, 'Divide by 1,000 for seconds.', gives('new Date(2027, 4, 3, 0, 1) - new Date(2027, 4, 3, 0, 0)', '60000')),
    mc('What does `new Date(2027, 11, 24)` mean?', ['December 24, 2027', 'November 24, 2027', 'The 11th of the 24th month', 'An error'], 0, '11 is December, because January is 0.', gives('new Date(2027, 11, 24).getMonth() + 1', '12')),
    mc('What does `toLocaleDateString()` do?', ['It writes the date the way it is done in the country of the reader', 'It changes the date', 'It finds out where somebody lives', 'It gives the time in milliseconds'], 0, 'In Germany, the day comes first, for example.'),
    mc('Somebody in Tokyo opens your clock. Which time do they see?', ['The time on their computer', 'The time where you live', 'The time in London', 'The time when you wrote the page'], 0, 'The script runs in their browser.'),
    qShort('Which function gives the hour of a date? Write only its name.', 'getHours', 'From 0 to 23.'),
  ],
})
