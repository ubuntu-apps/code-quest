// Time and movement: The countdown. Down to 0, minutes and seconds, padStart, progress, end times.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, logged, makeTopic, mc, MDN, qShort, shown, snippet, style, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const PAGE = '<p id="time">10</p>\n<button id="start">Start</button>'
const TOP = `${find({ time: '#time' })}\nlet left = 10\nlet clock`
const RUN = listen('#start', 'clearInterval(clock)\nclock = setInterval(() => {\n  left = left - 1\n  time.textContent = left\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 1000)')
const FORMAT = 'function format(seconds) {\n  const minutes = Math.floor(seconds / 60)\n  const rest = String(seconds % 60).padStart(2, "0")\n  return `${minutes}:${rest}`\n}'

export default makeTopic({
  id: 'countdown',
  title: 'The countdown',
  paragraphs: [
    'Eggs, exams and rockets: they all need a clock that runs backwards. It is an interval that knows when to stop:',
    code('left = left - 1', 'time.textContent = left', 'if (left === 0) {', '  clearInterval(clock)', '}'),
    '**Minutes and seconds.** 200 seconds are 3 minutes and 20 seconds. `Math.floor(200 / 60)` is 3, and `200 % 60` is what is left over: 20.',
    '**A zero in front.** Clocks show `3:05`, and not `3:5`. `String(5).padStart(2, "0")` fills the text up to two signs, with zeros at the front.',
    code(...FORMAT.split('\n')),
    '**An interval isn\'t exact.** If the page is in the background, or the computer is busy, a tick can be late, and in the end the clock is wrong. For long times, remember **when it should be over**, and work out what is left each time:',
    code('const end = Date.now() + 60 * 1000', 'const left = Math.ceil((end - Date.now()) / 1000)'),
    '`Date.now()` is the time now, in milliseconds. Then a late tick doesn\'t matter: the next one is right again.',
  ],
  sandboxCode: live(PAGE, script(TOP, RUN)),
  sandboxSnippets: [
    snippet('With an end time', live('<p id="time">1:30</p>', script(FORMAT, 'const time = document.querySelector("#time")\nconst end = Date.now() + 90 * 1000', 'const clock = setInterval(() => {\n  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000))\n  time.textContent = format(left)\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 200)'))),
    snippet('Minutes and seconds', live('<p>Look at the console.</p>', script(FORMAT, 'console.log(format(200))\nconsole.log(format(65))\nconsole.log(format(9))'))),
  ],
  readMore: MDN('Web/JavaScript/Reference/Global_Objects/String/padStart', 'MDN: padStart'),
  challenges: [
    task('easy', 'Ten, nine, eight', {
      prompt: 'After a click on `#start`, `#time` counts down from 10, one per second. At 0, it stops.',
      ...both(PAGE, `${TOP}\n`, script(TOP, RUN)),
      hint: 'In the interval: `left = left - 1`, show it, and at 0 `clearInterval(clock)`.',
      tests: [['Nine', after([click('#start'), wait(1100)], text('#time', '9'))], ['Zero', after([click('#start'), wait(10100)], text('#time', '0'))], ['Not below', after([click('#start'), wait(15000)], text('#time', '0'))]],
    }),
    task('easy', 'Below zero', {
      prompt: 'This countdown goes on after 0: -1, -2 … It should stop at 0, and then `#info` says `Liftoff!`.',
      ...both('<p id="time">5</p>\n<p id="info"></p>', script(`${find({ time: '#time', info: '#info' })}\nlet left = 5`, 'setInterval(() => {\n  left = left - 1\n  time.textContent = left\n}, 1000)'), script(`${find({ time: '#time', info: '#info' })}\nlet left = 5`, 'const clock = setInterval(() => {\n  left = left - 1\n  time.textContent = left\n  if (left === 0) {\n    clearInterval(clock)\n    info.textContent = "Liftoff!"\n  }\n}, 1000)')),
      hint: 'Keep the clock in a `const`. Then ask in the function: is it 0?',
      tests: [['Three', after([wait(2100)], text('#time', '3'))], ['It stays at 0', after([wait(9000)], text('#time', '0'))], ['Not too early', after([wait(4100)], text('#info', ''))], ['Liftoff', after([wait(5100)], text('#info', 'Liftoff!'))]],
    }),
    task('easy', 'A zero in front', {
      prompt: 'Write the function `two(number)`: it gives a text with at least two digits, so `"05"` for 5, and `"12"` for 12. The console shows some of them.',
      ...both('<p>Look at the console.</p>', 'function two(number) {\n  return String(number)\n}\n\nconsole.log(two(5))\nconsole.log(two(12))\nconsole.log(two(0))', 'function two(number) {\n  return String(number).padStart(2, "0")\n}\n\nconsole.log(two(5))\nconsole.log(two(12))\nconsole.log(two(0))'),
      hint: '`String(number).padStart(2, "0")`',
      tests: [['5', logged('05')], ['12 stays', logged('12')], ['0', logged('00')]],
    }),
    task('medium', 'Minutes and seconds', {
      prompt: 'Write the function `format(seconds)`: `"3:20"` for 200, `"1:05"` for 65, and `"0:09"` for 9. The countdown from 65 already uses it.',
      ...both('<p id="time"></p>', script('function format(seconds) {\n  return seconds\n}', 'const time = document.querySelector("#time")\nlet left = 65\ntime.textContent = format(left)', 'const clock = setInterval(() => {\n  left = left - 1\n  time.textContent = format(left)\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 1000)'), script(FORMAT, 'const time = document.querySelector("#time")\nlet left = 65\ntime.textContent = format(left)', 'const clock = setInterval(() => {\n  left = left - 1\n  time.textContent = format(left)\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 1000)')),
      hint: '`Math.floor(seconds / 60)` are the minutes, and `seconds % 60` is the rest. Only the rest gets a zero in front.',
      tests: [['At the start', text('#time', '1:05')], ['A full minute', after([wait(5100)], text('#time', '1:00'))], ['Below a minute', after([wait(6100)], text('#time', '0:59'))], ['The last seconds', after([wait(56100)], text('#time', '0:09'))]],
    }),
    task('medium', 'How far?', {
      prompt: 'The bar `#fill` gets shorter while the time runs: 100% at the start, 50% in the middle, and 0% at the end. The countdown is already there.',
      ...both('<p id="time">20</p>\n<div id="fill"></div>', script(`${find({ time: '#time', fill: '#fill' })}\nconst total = 20\nlet left = total`, 'const clock = setInterval(() => {\n  left = left - 1\n  time.textContent = left\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 1000)'), script(`${find({ time: '#time', fill: '#fill' })}\nconst total = 20\nlet left = total`, 'const clock = setInterval(() => {\n  left = left - 1\n  time.textContent = left\n  fill.style.width = `${left / total * 100}%`\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 1000)'), '#fill {\n  width: 100%;\n  height: 12px;\n  background-color: seagreen;\n}'),
      hint: '`${left / total * 100}%`',
      tests: [['In the middle', after([wait(10100)], style('#fill', 'width', '50%'))], ['Three quarters', after([wait(5100)], style('#fill', 'width', '75%'))], ['At the end', after([wait(20100)], style('#fill', 'width', '0%'))]],
    }),
    task('medium', 'It is getting serious', {
      prompt: 'During the last 5 seconds (from 5 on, and also at 0), `#time` has the class `soon`. The button `#more` adds 10 seconds, and shows them right away. If that is enough, the class goes away again.',
      ...both('<p id="time">15</p>\n<button id="more">10 more</button>', script(`${find({ time: '#time' })}\nlet left = 15`, 'const clock = setInterval(() => {\n  left = left - 1\n  time.textContent = left\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 1000)'), script(`${find({ time: '#time' })}\nlet left = 15`, 'function show() {\n  time.textContent = left\n  time.classList.toggle("soon", left <= 5)\n}', 'const clock = setInterval(() => {\n  left = left - 1\n  show()\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 1000)', listen('#more', 'left = left + 10\nshow()')), '.soon {\n  color: crimson;\n}'),
      hint: 'A function `show()` for the number and the class: `toggle("soon", left <= 5)`.',
      tests: [['Not yet', after([wait(9100)], count('.soon', 0))], ['From 5 on', after([wait(10100)], exists('#time.soon'))], ['More time', after([wait(3100), click('#more')], text('#time', '22'))], ['Calm again', after([wait(12100), click('#more')], count('.soon', 0))]],
    }),
    task('hard', 'Pause', {
      prompt: 'One button for everything: `#go` says `Start`, while it runs `Pause`, and in between `Go on`. The time goes on where it stopped. At 0, the button is disabled, and says `Over`.',
      ...both('<p id="time">10</p>\n<button id="go">Start</button>', `${find({ time: '#time', go: '#go' })}\nlet left = 10\nlet clock = null\n`, script(`${find({ time: '#time', go: '#go' })}\nlet left = 10\nlet clock = null`, 'function stop() {\n  clearInterval(clock)\n  clock = null\n}', on('go', 'click', 'if (clock) {\n  stop()\n  go.textContent = "Go on"\n  return\n}\ngo.textContent = "Pause"\nclock = setInterval(() => {\n  left = left - 1\n  time.textContent = left\n  if (left === 0) {\n    stop()\n    go.textContent = "Over"\n    go.disabled = true\n  }\n}, 1000)'))),
      hint: '`clock` is `null` while nothing runs. So the listener can ask: is it running?',
      tests: [['Running', after([click('#go'), wait(3100)], text('#time', '7'))], ['Pause', after([click('#go')], text('#go', 'Pause'))], ['It stands still', after([click('#go'), wait(3100), click('#go'), wait(5000)], text('#time', '7'))], ['Go on', after(clicks('#go', 2), text('#go', 'Go on'))], ['It goes on', after([click('#go'), wait(3100), click('#go'), wait(5000), click('#go'), wait(2100)], text('#time', '5'))], ['Over', after([click('#go'), wait(10100)], text('#go', 'Over'))]],
    }),
    task('hard', 'Even if a tick is late', {
      prompt: 'This countdown trusts its ticks, and they only come every 1.1 seconds here, so it is much too slow. Leave the 1100 as they are, and work with an end time: `Date.now()` at the start plus 60 seconds. What is left is rounded up, and never below 0.',
      ...both('<p id="time">60</p>', 'const time = document.querySelector("#time")\nlet left = 60\n\nsetInterval(() => {\n  left = left - 1\n  time.textContent = left\n}, 1100)', 'const time = document.querySelector("#time")\nconst end = Date.now() + 60 * 1000\n\nconst clock = setInterval(() => {\n  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000))\n  time.textContent = left\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 1100)'),
      hint: '`Math.ceil((end - Date.now()) / 1000)` are the seconds that are left. `Math.max(0, …)` keeps it from going below.',
      tests: [['After 11 seconds', after([wait(11050)], text('#time', '49'))], ['After 33 seconds', after([wait(33050)], text('#time', '27'))], ['Never below 0', after([wait(66100)], text('#time', '0'))], ['With an end time', codeHas('Date\\.now\\(\\)')]],
    }),
    task('expert', 'Days, hours, minutes', {
      prompt: 'Write the function `left(seconds)` for long times. It gives for example `2 days 3 h 5 min`. Parts that are 0 are left out, seconds don\'t count, and below one minute it says `now`. One is called `1 day`. The page shows it for four times.',
      ...both('<ul id="list"></ul>', 'function left(seconds) {\n  return ""\n}\n\nfor (const seconds of [183900, 86400, 3725, 30]) {\n  const item = document.createElement("li")\n  item.textContent = left(seconds)\n  document.querySelector("#list").append(item)\n}', 'function left(seconds) {\n  const days = Math.floor(seconds / 86400)\n  const hours = Math.floor(seconds % 86400 / 3600)\n  const minutes = Math.floor(seconds % 3600 / 60)\n  const parts = []\n  if (days > 0) {\n    parts.push(days === 1 ? "1 day" : `${days} days`)\n  }\n  if (hours > 0) {\n    parts.push(`${hours} h`)\n  }\n  if (minutes > 0) {\n    parts.push(`${minutes} min`)\n  }\n  return parts.join(" ") || "now"\n}\n\nfor (const seconds of [183900, 86400, 3725, 30]) {\n  const item = document.createElement("li")\n  item.textContent = left(seconds)\n  document.querySelector("#list").append(item)\n}'),
      hint: 'A day has 86,400 seconds, an hour 3,600. `seconds % 86400` is what is left over after the whole days. Collect the parts in a list, and `join(" ")` them.',
      tests: [['Everything', text('#list li:nth-child(1)', '2 days 3 h 5 min')], ['Exactly one day', text('#list li:nth-child(2)', '1 day')], ['An hour and a bit', text('#list li:nth-child(3)', '1 h 2 min')], ['Now', text('#list li:nth-child(4)', 'now')]],
    }),
    task('expert', 'The quiz clock', {
      prompt: 'Write the whole page: a question in `#question`, two buttons with the class `answer` (one of them also has the note `data-right`), the time in `#time`, and a paragraph `#info`.\n\n- there are 10 seconds, and `#time` starts with `0:10`\n- the right answer: `Right, with 7 seconds left`, as many as there are\n- the wrong one: `Sorry, that is wrong`\n- when the time is over: `Too late`\n- after each of these, the clock stands still, and both answers are disabled',
      hint: 'A function `finish(words)` does the end: stop the clock, lock the answers, write the text.',
      solution: live('<p id="question">What is the capital of Norway?</p>\n<button class="answer">Bergen</button>\n<button class="answer" data-right>Oslo</button>\n<p id="time">0:10</p>\n<p id="info"></p>', script(`${find({ time: '#time' })}\nlet left = 10`, 'function finish(words) {\n  clearInterval(clock)\n  document.querySelector("#info").textContent = words\n  for (const answer of document.querySelectorAll(".answer")) {\n    answer.disabled = true\n  }\n}', 'const clock = setInterval(() => {\n  left = left - 1\n  time.textContent = `0:${String(left).padStart(2, "0")}`\n  if (left === 0) {\n    finish("Too late")\n  }\n}, 1000)', on('document', 'click', 'if (event.target.matches(".answer")) {\n  const right = "right" in event.target.dataset\n  finish(right ? `Right, with ${left} seconds left` : "Sorry, that is wrong")\n}', 'event'))),
      tests: [['The start', text('#time', '0:10')], ['Nine', after([wait(1100)], text('#time', '0:09'))], ['Right', after([wait(3100), click('.answer[data-right]')], text('#info', 'Right, with 7 seconds left'))], ['Wrong', after([click('.answer:not([data-right])')], text('#info', 'Sorry, that is wrong'))], ['Too late', after([wait(10100)], text('#info', 'Too late'))], ['It stands still', after([wait(3100), click('.answer[data-right]'), wait(5000)], text('#time', '0:07'))], ['Both are locked', after([click('.answer')], count('.answer:not([disabled])', 0))]],
    }),
  ],
  questions: [
    mc('What is `200 % 60`?', ['20', '3', '3.33', '140'], 0, 'What is left over after the whole minutes.', gives('200 % 60', '20')),
    mc('What is `Math.floor(200 / 60)`?', ['3', '4', '20', '3.33'], 0, 'The whole minutes.', gives('Math.floor(200 / 60)', '3')),
    mc('What does `String(7).padStart(2, "0")` give?', ['`"07"`', '`"70"`', '`"7"`', '`"007"`'], 0, 'It fills up at the front, to two signs.', gives('String(7).padStart(2, "0")', '07')),
    mc('What does `"12".padStart(2, "0")` give?', ['`"12"`', '`"012"`', '`"0012"`', '`"120"`'], 0, 'It is long enough already.', gives('"12".padStart(2, "0")', '12')),
    mc('What is `Date.now()`?', ['The time now, in milliseconds', 'The date as a text', 'The hour', 'The seconds since the page opened'], 0, 'Counted from January 1, 1970.'),
    mc('Why is an end time better than counting the ticks?', ['A late tick doesn\'t make the clock wrong', 'It needs no interval', 'It is shorter to write', 'Then it also works without JavaScript'], 0, 'Each tick works out anew what is left.'),
    mc('A countdown goes below 0. What is missing?', ['A question for 0, with `clearInterval`', 'A second interval', '`padStart`', 'A button'], 0, 'An interval doesn\'t know when it is over.'),
    mc('How many seconds has an hour?', ['3,600', '60', '1,000', '86,400'], 0, '60 minutes of 60 seconds. A day has 86,400.', gives('60 * 60', '3600')),
    qShort('How would a clock show 125 seconds, in minutes and seconds with a colon?', ['2:05', '02:05'], 'Two whole minutes, and 5 seconds with a zero in front.'),
  ],
})
