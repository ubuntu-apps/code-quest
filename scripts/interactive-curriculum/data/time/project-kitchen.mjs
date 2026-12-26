// Time and movement side quest (easy): The kitchen timer. Minutes, presets, pause, alarm, several timers.
import { after, click, clicks, count, exists, hidden, live, makeProject, mc, qShort, shown, snippet, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const PAGE = '<p id="time">3:00</p>\n<button id="start">Start</button>'
const FORMAT = 'const format = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`'
const TOP = `${find({ time: '#time' })}\n${FORMAT}\nlet left = 180\nlet clock`
const RUN = 'function run() {\n  clearInterval(clock)\n  clock = setInterval(() => {\n    left = left - 1\n    time.textContent = format(left)\n    if (left === 0) {\n      clearInterval(clock)\n    }\n  }, 1000)\n}'

export default makeProject('easy', {
  id: 'proj_timer',
  title: 'The kitchen timer',
  paragraphs: [
    'Tea needs 3 minutes, eggs need 7, and a pizza needs 12. Build the timer that you put next to the stove:',
    '- it counts down, in minutes and seconds\n- buttons for the usual things\n- a pause\n- an alarm that can\'t be missed\n- and at the end, several timers at once',
    '**Count in seconds.** Keep only one number, `left`. Minutes are only for showing: `format(left)`.',
    '**A page can\'t ring just like that.** Browsers only allow sounds after a click. So here, the alarm blinks.',
  ],
  sandboxCode: live(PAGE, script(TOP.replace('180', '5'), RUN, 'time.textContent = format(left)\ndocument.querySelector("#start").addEventListener("click", run)'), '#time {\n  font-size: 48px;\n}'),
  sandboxSnippets: [
    snippet('Minutes and seconds', live('<p>Look at the console.</p>', `${FORMAT}\nconsole.log(format(180), format(65), format(7))`)),
  ],
  challenges: [
    task('easy', 'Three minutes', {
      prompt: 'After a click on `#start`, `#time` counts down from `3:00`. At `0:00`, it stops. `format` is ready.',
      ...both(PAGE, `${TOP}\n`, script(TOP, RUN, 'document.querySelector("#start").addEventListener("click", run)')),
      hint: 'An interval of 1000: `left = left - 1`, then `time.textContent = format(left)`.',
      tests: [['One second', after([click('#start'), wait(1100)], text('#time', '2:59'))], ['Two minutes', after([click('#start'), wait(60100)], text('#time', '2:00'))], ['The end', after([click('#start'), wait(200000)], text('#time', '0:00'))]],
    }),
    task('easy', 'Tea, egg, pizza', {
      prompt: 'Each button has its time in seconds in `data-seconds`. A click shows that time in `#time`, and starts it right away. If another one was running, only the new one goes on.',
      ...both('<p id="time">0:00</p>\n<button data-seconds="180">Tea</button>\n<button data-seconds="420">Egg</button>\n<button data-seconds="720">Pizza</button>', script(TOP.replace('180', '0'), RUN) + '\n', script(TOP.replace('180', '0'), RUN, on('document', 'click', 'if (event.target.dataset.seconds) {\n  left = Number(event.target.dataset.seconds)\n  time.textContent = format(left)\n  run()\n}', 'event'))),
      hint: '`run()` stops the old clock by itself. Set `left`, show it, and call `run()`.',
      tests: [['The egg', after([click('[data-seconds="420"]')], text('#time', '7:00'))], ['It runs', after([click('[data-seconds="420"]'), wait(5100)], text('#time', '6:55'))], ['The pizza instead', after([click('[data-seconds="420"]'), wait(5100), click('[data-seconds="720"]'), wait(2100)], text('#time', '11:58'))]],
    }),
    task('medium', 'A pause', {
      prompt: '`#start` starts and stops: it says `Pause` while the clock runs, and `Go on` while it stands still. `#reset` stops it, shows `3:00`, and `#start` says `Start`.',
      ...both(`${PAGE}\n<button id="reset">Reset</button>`, script(`${find({ time: '#time', button: '#start' })}\n${FORMAT}\nlet left = 180\nlet clock = null`) + '\n', script(`${find({ time: '#time', button: '#start' })}\n${FORMAT}\nlet left = 180\nlet clock = null`, 'function stop() {\n  clearInterval(clock)\n  clock = null\n}', on('button', 'click', 'if (clock) {\n  stop()\n  button.textContent = "Go on"\n  return\n}\nbutton.textContent = "Pause"\nclock = setInterval(() => {\n  left = left - 1\n  time.textContent = format(left)\n  if (left === 0) {\n    stop()\n  }\n}, 1000)'), listen('#reset', 'stop()\nleft = 180\ntime.textContent = format(left)\nbutton.textContent = "Start"'))),
      hint: '`clock` is `null` while nothing runs. A function `stop()` for all three cases.',
      tests: [['Pause', after([click('#start')], text('#start', 'Pause'))], ['It stands still', after([click('#start'), wait(10100), click('#start'), wait(9000)], text('#time', '2:50'))], ['Go on', after([click('#start'), wait(10100), click('#start'), click('#start'), wait(5100)], text('#time', '2:45'))], ['Reset', after([click('#start'), wait(10100), click('#reset')], text('#time', '3:00'))], ['It doesn\'t run on', after([click('#start'), wait(10100), click('#reset'), wait(5000)], text('#time', '3:00'))], ['Start', after([click('#start'), click('#reset')], text('#start', 'Start'))]],
    }),
    task('medium', 'The alarm', {
      prompt: 'At `0:00`, `#time` blinks: every half second, the class `alarm` comes or goes, for the first time right away. `#stop` appears then. A click on it ends the blinking, takes the class away, and hides `#stop`.',
      ...both('<p id="time">0:03</p>\n<button id="stop" hidden>Stop the alarm</button>', script(`${find({ time: '#time', stopButton: '#stop' })}\n${FORMAT}\nlet left = 3`, 'const clock = setInterval(() => {\n  left = left - 1\n  time.textContent = format(left)\n  if (left === 0) {\n    clearInterval(clock)\n  }\n}, 1000)'), script(`${find({ time: '#time', stopButton: '#stop' })}\n${FORMAT}\nlet left = 3\nlet blinking`, 'function alarm() {\n  time.classList.add("alarm")\n  stopButton.hidden = false\n  blinking = setInterval(() => {\n    time.classList.toggle("alarm")\n  }, 500)\n}', 'const clock = setInterval(() => {\n  left = left - 1\n  time.textContent = format(left)\n  if (left === 0) {\n    clearInterval(clock)\n    alarm()\n  }\n}, 1000)', on('stopButton', 'click', 'clearInterval(blinking)\ntime.classList.remove("alarm")\nstopButton.hidden = true')), '.alarm {\n  color: white;\n  background-color: crimson;\n}'),
      hint: 'A second interval, with a name of its own, so that `#stop` can stop it.',
      tests: [['Quiet at first', after([wait(2900)], count('.alarm', 0))], ['Alarm', after([wait(3100)], exists('#time.alarm'))], ['It blinks', after([wait(3600)], count('.alarm', 0))], ['Again', after([wait(4100)], exists('#time.alarm'))], ['Stop appears', after([wait(3100)], shown('#stop'))], ['Stopped', after([wait(3100), click('#stop'), wait(600)], count('.alarm', 0))], ['For good', after([wait(3100), click('#stop'), wait(1100)], count('.alarm', 0))], ['Stop is hidden', after([wait(3100), click('#stop')], hidden('#stop'))]],
    }),
    task('hard', 'Your own time', {
      prompt: 'Whoever cooks something else types the time into the field: `4` means 4 minutes, `1:30` means one minute and 30 seconds. Sending the form starts it. If it isn\'t a time, `#error` says `Like this: 4 or 1:30`, and nothing starts; otherwise, `#error` is empty.',
      ...both('<form id="form">\n  <label>Time <input id="input"></label>\n  <button>Start</button>\n</form>\n<p id="error"></p>\n<p id="time">0:00</p>', script(TOP.replace('180', '0'), RUN) + '\n', script(TOP.replace('180', '0'), RUN, 'function seconds(words) {\n  if (!/^\\d+(:[0-5]\\d)?$/.test(words)) {\n    return 0\n  }\n  const [minutes, rest = "0"] = words.split(":")\n  return minutes * 60 + Number(rest)\n}', listen('#form', 'event.preventDefault()\nconst wanted = seconds(document.querySelector("#input").value.trim())\ndocument.querySelector("#error").textContent = wanted === 0 ? "Like this: 4 or 1:30" : ""\nif (wanted > 0) {\n  left = wanted\n  time.textContent = format(left)\n  run()\n}', 'submit', 'event'))),
      hint: '`words.split(":")` gives one or two parts. `Number("abc")` is `NaN`, and `NaN > 0` is `false`.',
      tests: [['4 minutes', after([type('#input', '4'), click('button')], text('#time', '4:00'))], ['A minute and a half', after([type('#input', '1:30'), click('button'), wait(1100)], text('#time', '1:29'))], ['Nonsense', after([type('#input', 'soon'), click('button')], text('#error', 'Like this: 4 or 1:30'))], ['Nothing starts then', after([type('#input', 'soon'), click('button'), wait(2000)], text('#time', '0:00'))], ['The message goes away', after([type('#input', 'soon'), click('button'), type('#input', '2'), click('button')], text('#error', ''))]],
    }),
    task('expert', 'Several pots', {
      prompt: 'Now for the whole kitchen: sending the form adds a timer to `#list`, as an `li` with the class `timer`, with a `span` for the name, a `b` for the time, and a button that removes it. All run at the same time, each for itself, and right away. When one is done, its `b` says `Ready!`, and the `li` has the class `done`. The field `#minutes` has whole minutes.',
      ...both('<form id="form">\n  <label>What? <input id="what" required></label>\n  <label>Minutes <input id="minutes" type="number" min="1" value="3"></label>\n  <button>Add</button>\n</form>\n<ul id="list"></ul>', `${FORMAT}\n`, script(FORMAT, 'function add(words, left) {\n  const item = document.createElement("li")\n  item.classList.add("timer")\n  item.innerHTML = "<span></span> <b></b> <button>Remove</button>"\n  const output = item.querySelector("b")\n  item.querySelector("span").textContent = words\n  output.textContent = format(left)\n  const clock = setInterval(() => {\n    left = left - 1\n    output.textContent = left === 0 ? "Ready!" : format(left)\n    if (left === 0) {\n      clearInterval(clock)\n      item.classList.add("done")\n    }\n  }, 1000)\n  item.querySelector("button").addEventListener("click", () => {\n    clearInterval(clock)\n    item.remove()\n  })\n  document.querySelector("#list").append(item)\n}', listen('#form', 'event.preventDefault()\nadd(document.querySelector("#what").value, document.querySelector("#minutes").value * 60)', 'submit', 'event')), '.done {\n  background-color: lightgreen;\n}'),
      hint: 'A function `add(words, left)` makes the `li` and starts its own interval. Each call has its own `left` and its own `clock`.',
      tests: [['A pot', after([type('#what', 'Rice'), click('#form button')], text('.timer span', 'Rice'))], ['Its time', after([type('#what', 'Rice'), click('#form button'), wait(1100)], text('.timer b', '2:59'))], ['Two at once', after([type('#what', 'Rice'), click('#form button'), wait(10000), type('#what', 'Egg'), type('#minutes', '1'), click('#form button'), wait(1100)], text('.timer:nth-child(2) b', '0:59'))], ['The first goes on', after([type('#what', 'Rice'), click('#form button'), wait(10000), type('#what', 'Egg'), type('#minutes', '1'), click('#form button'), wait(1100)], text('.timer:nth-child(1) b', '2:49'))], ['Ready', after([type('#what', 'Egg'), type('#minutes', '1'), click('#form button'), wait(60100)], text('.timer.done b', 'Ready!'))], ['Removed', after([type('#what', 'Egg'), click('#form button'), click('.timer button')], count('.timer', 0))]],
    }),
  ],
  questions: [
    mc('Why does the timer only keep seconds, and not minutes and seconds?', ['One number is easier to count down', 'Minutes aren\'t exact', 'The browser only knows seconds', 'It takes less space on the screen'], 0, 'Only `format` makes minutes of it.'),
    mc('What does `String(5).padStart(2, "0")` give?', ['`"05"`', '`"50"`', '`"5"`', '`"0.5"`'], 0, 'Otherwise, it would say 3:5.', gives('String(5).padStart(2, "0")', '05')),
    mc('Several timers run at once. Where does each one keep its time?', ['In its own variable, inside of the function that makes it', 'All in one variable', 'In the title of the page', 'In the name of the pot'], 0, 'Each call of the function has its own `left`.'),
    mc('A timer is removed from the page while it runs. What else do you have to do?', ['Stop its interval', 'Nothing, it stops by itself', 'Load the page again', 'Set its time to 0'], 0, 'Otherwise it goes on counting, and nobody sees it.'),
    mc('Why doesn\'t the page simply ring?', ['Browsers only allow sounds after a click', 'Pages can\'t make sounds', 'It would be too expensive', 'Because of the clock'], 0, 'Otherwise, every advertisement would shout at you.'),
    qShort('How many seconds are 12 minutes?', '720', '12 times 60.'),
  ],
})
