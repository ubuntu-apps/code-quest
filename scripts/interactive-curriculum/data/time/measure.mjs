// Time and movement: How long did it take? performance.now, stopwatch, laps, pauses, reactions.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, snippet, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const WATCH = '<p id="time">0.0</p>\n<button id="start">Start</button>\n<button id="stop">Stop</button>'
const TOP = `${find({ time: '#time' })}\nlet start = 0\nlet clock`
const SHOW = 'function show() {\n  time.textContent = ((performance.now() - start) / 1000).toFixed(1)\n}'
const RUN = listen('#start', 'clearInterval(clock)\nstart = performance.now()\nclock = setInterval(show, 100)')
const STOP = listen('#stop', 'clearInterval(clock)\nshow()')

export default makeTopic({
  id: 'how_long',
  title: 'How long did it take?',
  paragraphs: [
    'A stopwatch doesn\'t count. It looks at the clock twice, and subtracts. `performance.now()` is made for that: it gives the milliseconds since the page has opened, very exactly:',
    code('const start = performance.now()', '// … something happens …', 'const seconds = (performance.now() - start) / 1000'),
    '**The interval only shows it.** It may come every 100 milliseconds or every 37: the time is always right, because it is worked out anew.',
    code(...SHOW.split('\n')),
    '**With a pause.** Keep what has been before the pause in a variable: `before`. While it runs, the time is `before` plus the time since the last start.',
    '**`performance.now()` or `Date.now()`?** Both are milliseconds. But the clock of a computer can be set to another time while you measure. `performance.now()` doesn\'t care. For "what time is it?", you need `Date`.',
    '**One digit after the point** is enough for people: `toFixed(1)`.',
  ],
  sandboxCode: live(WATCH, script(TOP, SHOW, RUN, STOP)),
  sandboxSnippets: [
    snippet('Between two clicks', live('<button id="go">Click twice</button>', script('let last = null', listen('#go', 'const now = performance.now()\nif (last !== null) {\n  console.log(Math.round(now - last), "milliseconds")\n}\nlast = now')))),
  ],
  readMore: MDN('Web/API/Performance/now', 'MDN: performance.now'),
  challenges: [
    task('easy', 'How long between?', {
      prompt: '`#start` remembers the time, and `#stop` shows how many seconds have gone by, with one digit after the point: `2.5`.',
      ...both(WATCH, `${find({ time: '#time' })}\nlet start = 0\n`, script(`${find({ time: '#time' })}\nlet start = 0`, listen('#start', 'start = performance.now()'), listen('#stop', 'time.textContent = ((performance.now() - start) / 1000).toFixed(1)'))),
      hint: 'Subtract, divide by 1,000, and `toFixed(1)`.',
      tests: [['2.5 seconds', after([click('#start'), wait(2500), click('#stop')], text('#time', '2.5'))], ['Starting later', after([wait(3000), click('#start'), wait(400), click('#stop')], text('#time', '0.4'))], ['A second time', after([click('#start'), wait(2500), click('#stop'), click('#start'), wait(1000), click('#stop')], text('#time', '1.0'))]],
    }),
    task('easy', 'Watch it run', {
      prompt: 'The function `show` is ready. After the click on `#start`, it should run every 100 milliseconds, until somebody clicks on `#stop`.',
      ...both(WATCH, script(TOP, SHOW, listen('#start', 'start = performance.now()')), script(TOP, SHOW, RUN, STOP)),
      hint: '`clock = setInterval(show, 100)`, and `clearInterval(clock)`.',
      tests: [['It runs', after([click('#start'), wait(1350)], text('#time', '1.3'))], ['It stops', after([click('#start'), wait(1350), click('#stop'), wait(4000)], codeHas('clearInterval'))], ['After a stop, it stands still', after([click('#start'), wait(2000), click('#stop'), wait(4000)], text('#time', '2.0'))]],
    }),
    task('easy', 'Counted wrong', {
      prompt: 'This stopwatch counts its ticks, but they come every 130 milliseconds instead of 100. Leave the 130, and measure with `performance.now()`.',
      ...both('<p id="time">0.0</p>', 'const time = document.querySelector("#time")\nlet ticks = 0\n\nsetInterval(() => {\n  ticks = ticks + 1\n  time.textContent = (ticks / 10).toFixed(1)\n}, 130)', 'const time = document.querySelector("#time")\nconst start = performance.now()\n\nsetInterval(() => {\n  time.textContent = ((performance.now() - start) / 1000).toFixed(1)\n}, 130)'),
      hint: 'Remember the start once, outside. In the interval, subtract.',
      tests: [['After 2.6 seconds', after([wait(2610)], text('#time', '2.6'))], ['After 13 seconds', after([wait(13010)], text('#time', '13.0'))]],
    }),
    task('medium', 'With a pause', {
      prompt: '`#go` starts and stops. The time goes on where it stopped, and the pause doesn\'t count. `before` keeps what has been so far.',
      ...both('<p id="time">0.0</p>\n<button id="go">Start or stop</button>', `${find({ time: '#time' })}\nlet before = 0\nlet start = 0\nlet clock = null\n`, script(`${find({ time: '#time' })}\nlet before = 0\nlet start = 0\nlet clock = null`, 'function show(ms) {\n  time.textContent = (ms / 1000).toFixed(1)\n}', listen('#go', 'if (clock) {\n  clearInterval(clock)\n  clock = null\n  before = before + performance.now() - start\n  show(before)\n  return\n}\nstart = performance.now()\nclock = setInterval(() => show(before + performance.now() - start), 100)'))),
      hint: 'On stopping: `before = before + performance.now() - start`. While it runs, show `before + performance.now() - start`.',
      tests: [['Two seconds', after([click('#go'), wait(2000), click('#go')], text('#time', '2.0'))], ['The pause doesn\'t count', after([click('#go'), wait(2000), click('#go'), wait(7000)], text('#time', '2.0'))], ['It goes on', after([click('#go'), wait(2000), click('#go'), wait(7000), click('#go'), wait(1500), click('#go')], text('#time', '3.5'))], ['While it runs', after([click('#go'), wait(2000), click('#go'), wait(7000), click('#go'), wait(1050)], text('#time', '3.0'))]],
    }),
    task('medium', 'Lap by lap', {
      prompt: 'Each click on `#lap` adds an `li` to `#laps`, with the time of **this** lap: `Lap 1: 2.0`. The first one counts from the start.',
      ...both('<button id="start">Start</button>\n<button id="lap">Lap</button>\n<ol id="laps"></ol>', `${find({ laps: '#laps' })}\nlet last = 0\n\n${listen('#start', 'last = performance.now()\nlaps.replaceChildren()')}\n`, script(`${find({ laps: '#laps' })}\nlet last = 0`, listen('#start', 'last = performance.now()\nlaps.replaceChildren()'), listen('#lap', 'const now = performance.now()\nconst item = document.createElement("li")\nitem.textContent = `Lap ${laps.children.length + 1}: ${((now - last) / 1000).toFixed(1)}`\nlaps.append(item)\nlast = now')), 'ol {\n  list-style: none;\n}'),
      hint: 'After each lap, the end of this one is the start of the next: `last = now`.',
      tests: [['The first', after([click('#start'), wait(2000), click('#lap')], text('#laps li', 'Lap 1: 2.0'))], ['The second counts by itself', after([click('#start'), wait(2000), click('#lap'), wait(3500), click('#lap')], text('#laps li:nth-child(2)', 'Lap 2: 3.5'))], ['A new start', after([click('#start'), wait(2000), click('#lap'), click('#start')], count('#laps li', 0))]],
    }),
    task('medium', 'How fast do you type?', {
      prompt: 'Somebody types the word `elephant` into the field. The time starts with their **first** letter, and ends when the word is right. Then `#info` says `2.4 seconds`, and the field is disabled.',
      ...both('<label for="word">Type: elephant</label>\n<input id="word">\n<p id="info"></p>', `${find({ word: '#word', info: '#info' })}\nlet start = null\n`, script(`${find({ word: '#word', info: '#info' })}\nlet start = null`, on('word', 'input', 'if (start === null) {\n  start = performance.now()\n}\nif (word.value === "elephant") {\n  info.textContent = `${((performance.now() - start) / 1000).toFixed(1)} seconds`\n  word.disabled = true\n}'))),
      hint: '`start` is `null` as long as nobody has typed. Only then set it.',
      tests: [['Only the first letter starts it', after([wait(5000), type('#word', 'e'), wait(1400), type('#word', 'eleph'), wait(1000), type('#word', 'elephant')], text('#info', '2.4 seconds'))], ['Not before it is right', after([type('#word', 'e'), wait(1400), type('#word', 'elefant')], text('#info', ''))], ['The field is locked', after([type('#word', 'e'), wait(1000), type('#word', 'elephant')], exists('#word[disabled]'))]],
    }),
    task('hard', 'How quick are you?', {
      prompt: 'After a click on `#start`, `#sign` appears two seconds later. Whoever clicks on it then sees how long it took in `#info`: `350 ms`, rounded. After that, `#sign` is hidden again.',
      ...both('<button id="start">Start</button>\n<button id="sign" hidden>NOW!</button>\n<p id="info"></p>', `${find({ sign: '#sign', info: '#info' })}\nlet start = 0\n`, script(`${find({ sign: '#sign', info: '#info' })}\nlet start = 0`, listen('#start', 'info.textContent = "Wait …"\nsetTimeout(() => {\n  sign.hidden = false\n  start = performance.now()\n}, 2000)'), on('sign', 'click', 'info.textContent = `${Math.round(performance.now() - start)} ms`\nsign.hidden = true'))),
      hint: 'The time starts when the sign **appears**, so in the `setTimeout`.',
      tests: [['Not at once', after([click('#start')], hidden('#sign'))], ['Now', after([click('#start'), wait(2100)], shown('#sign'))], ['The time', after([click('#start'), wait(2350), click('#sign')], text('#info', '350 ms'))], ['Hidden again', after([click('#start'), wait(2350), click('#sign')], hidden('#sign'))], ['Once more', after([click('#start'), wait(2350), click('#sign'), click('#start'), wait(2500), click('#sign')], text('#info', '500 ms'))]],
    }),
    task('hard', 'Which one was the best?', {
      prompt: 'Extend the lap timer: the fastest lap has the class `best`, and `#average` shows the average, such as `2.5`. Both are right after each lap.',
      ...both('<button id="start">Start</button>\n<button id="lap">Lap</button>\n<ol id="laps"></ol>\n<p>Average: <b id="average"></b></p>', script(`${find({ laps: '#laps' })}\nconst times = []\nlet last = 0`, listen('#start', 'last = performance.now()'), listen('#lap', 'const now = performance.now()\ntimes.push((now - last) / 1000)\nlast = now\nconst item = document.createElement("li")\nitem.textContent = times.at(-1).toFixed(1)\nlaps.append(item)')), script(`${find({ laps: '#laps' })}\nconst times = []\nlet last = 0`, listen('#start', 'last = performance.now()'), listen('#lap', 'const now = performance.now()\ntimes.push((now - last) / 1000)\nlast = now\nconst item = document.createElement("li")\nitem.textContent = times.at(-1).toFixed(1)\nlaps.append(item)\nconst best = times.indexOf(Math.min(...times))\n;[...laps.children].forEach((lap, i) => lap.classList.toggle("best", i === best))\nconst sum = times.reduce((total, time) => total + time, 0)\ndocument.querySelector("#average").textContent = (sum / times.length).toFixed(1)')), '.best {\n  font-weight: bold;\n}'),
      hint: '`Math.min(...times)` is the smallest, and `times.indexOf(…)` says where it is.',
      tests: [['The first is the best', after([click('#start'), wait(3000), click('#lap')], exists('li:nth-child(1).best'))], ['Then the second', after([click('#start'), wait(3000), click('#lap'), wait(2000), click('#lap')], exists('li:nth-child(2).best'))], ['Only one', after([click('#start'), wait(3000), click('#lap'), wait(2000), click('#lap'), wait(4000), click('#lap')], count('.best', 1))], ['The average', after([click('#start'), wait(3000), click('#lap'), wait(2000), click('#lap')], text('#average', '2.5'))]],
    }),
    task('expert', 'Too early!', {
      prompt: 'The whole reaction game with one button, `#field`:\n\n- a click starts it: the text is `Wait …`\n- after 3 seconds, it says `Click!`, and has the class `now`\n- a click then shows the time, such as `420 ms`, and the class is gone\n- a click **while it says `Wait …`** says `Too early`, and no `Click!` comes any more\n- after a result, the next click starts a new game',
      ...both('<button id="field">Start</button>', `${find({ field: '#field' })}\n`, script(`${find({ field: '#field' })}\nlet state = "ready"\nlet start = 0\nlet clock`, on('field', 'click', 'if (state === "ready") {\n  state = "wait"\n  field.textContent = "Wait …"\n  clock = setTimeout(() => {\n    state = "now"\n    start = performance.now()\n    field.textContent = "Click!"\n    field.classList.add("now")\n  }, 3000)\n} else if (state === "wait") {\n  clearTimeout(clock)\n  state = "ready"\n  field.textContent = "Too early"\n} else {\n  state = "ready"\n  field.classList.remove("now")\n  field.textContent = `${Math.round(performance.now() - start)} ms`\n}')), '#field {\n  width: 100%;\n  padding: 40px;\n}\n\n.now {\n  background-color: gold;\n}'),
      hint: 'A variable `state` with three values: `"ready"`, `"wait"` and `"now"`. The listener asks for it first.',
      tests: [['Wait', after([click('#field'), wait(1000)], text('#field', 'Wait …'))], ['Click!', after([click('#field'), wait(3100)], exists('#field.now'))], ['The time', after([click('#field'), wait(3420), click('#field')], text('#field', '420 ms'))], ['Too early', after([click('#field'), wait(1000), click('#field')], text('#field', 'Too early'))], ['Nothing comes any more', after([click('#field'), wait(1000), click('#field'), wait(5000)], text('#field', 'Too early'))], ['A new game', after([click('#field'), wait(3420), click('#field'), click('#field'), wait(3200), click('#field')], text('#field', '200 ms'))]],
    }),
    task('expert', 'The work clock', {
      prompt: 'Write the whole page for two kinds of work: two buttons with the class `job`, and the notes `data-job="write"` and `data-job="read"`. For each, there is an output `#write` and `#read` with whole seconds, `0` at first.\n\n- a click on a job starts its time. It has the class `on`, and its output goes on every second\n- if the other one is running, that one stops: there is never more than one\n- a click on the running job stops it\n- the time of a job goes on where it stopped',
      hint: 'An object `total = { write: 0, read: 0 }`, a variable `running` with the name of the job or `null`, and `start`. On stopping, add the time to the total.',
      solution: live('<p><button class="job" data-job="write">Write</button> <span id="write">0</span> s</p>\n<p><button class="job" data-job="read">Read</button> <span id="read">0</span> s</p>', script('const total = { write: 0, read: 0 }\nlet running = null\nlet start = 0', 'function show() {\n  for (const job of Object.keys(total)) {\n    const more = job === running ? performance.now() - start : 0\n    document.querySelector(`#${job}`).textContent = Math.floor((total[job] + more) / 1000)\n    document.querySelector(`[data-job="${job}"]`).classList.toggle("on", job === running)\n  }\n}', on('document', 'click', 'const job = event.target.dataset.job\nif (!job) {\n  return\n}\nif (running) {\n  total[running] += performance.now() - start\n}\nrunning = running === job ? null : job\nstart = performance.now()\nshow()', 'event'), 'setInterval(show, 100)'), '.on {\n  background-color: gold;\n}'),
      tests: [['At the start', text('#write', '0')], ['It runs', after([click('[data-job="write"]'), wait(3200)], text('#write', '3'))], ['It is marked', after([click('[data-job="write"]')], exists('[data-job="write"].on'))], ['The other one stops it', after([click('[data-job="write"]'), wait(3200), click('[data-job="read"]'), wait(5200)], text('#write', '3'))], ['Its own time', after([click('[data-job="write"]'), wait(3200), click('[data-job="read"]'), wait(5200)], text('#read', '5'))], ['Only one is on', after([click('[data-job="write"]'), click('[data-job="read"]')], count('.on', 1))], ['Stopped', after([click('[data-job="read"]'), wait(2200), click('[data-job="read"]'), wait(9000)], text('#read', '2'))], ['It goes on', after([click('[data-job="read"]'), wait(2200), click('[data-job="read"]'), wait(9000), click('[data-job="read"]'), wait(2200)], text('#read', '4'))]],
    }),
  ],
  questions: [
    mc('What does `performance.now()` give?', ['Milliseconds since the page opened', 'The time of day', 'How fast the computer is', 'Seconds since 1970'], 0, 'Good for measuring, but not for "what time is it?".'),
    mc('How does a good stopwatch find the time?', ['It subtracts the start from now', 'It counts its ticks', 'It asks a server', 'It waits for `setTimeout`'], 0, 'Ticks can be late.'),
    mc('`performance.now() - start` is 2500. How many seconds is that?', ['2.5', '25', '2500', '0.25'], 0, 'Divide by 1,000.'),
    mc('What does `(3.14159).toFixed(1)` give?', ['`3.1`', '`3.2`', '`3`', '`3.14`'], 0, 'One digit after the point.', gives('(3.14159).toFixed(1)', '3.1')),
    mc('A stopwatch with a pause: what do you have to keep?', ['How much time went by before the pause', 'The time of day at the pause', 'The number of pauses', 'Nothing'], 0, 'The time since the last start is added to it.'),
    mc('Why isn\'t `Date.now()` perfect for measuring?', ['The clock of the computer can be set to another time', 'It counts in minutes', 'It is always wrong', 'It can only be called once'], 0, 'For most things, it is still good enough.'),
    mc('A reaction game. When does the time have to start?', ['When the sign appears', 'When the page opens', 'At the click on Start', 'At the click on the sign'], 0, 'Otherwise, the waiting would count as well.'),
    mc('`const times = [3, 2, 4]`. What is `Math.min(...times)`?', ['2', '3', '4', '9'], 0, 'The three dots hand over the numbers one by one.', gives('Math.min(...[3, 2, 4])', '2')),
    qShort('`performance.now()` counts in thousandths of a second. What are they called?', ['milliseconds', 'millisecond', 'ms'], '1,000 of them are one second.'),
  ],
})
