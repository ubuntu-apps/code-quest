// Time and movement: Again and again. setInterval, clearInterval, a counter, a slide show, not twice.
import { after, attribute, click, clicks, code, count, down, exists, live, makeTopic, mc, MDN, point, qShort, snippet, task, text, type, up, wait } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const COUNT = '<p id="number">0</p>\n<button id="start">Start</button>\n<button id="stop">Stop</button>'
const TOP = `${find({ number: '#number' })}\nlet seconds = 0\nlet clock`
const TICK = 'seconds = seconds + 1\nnumber.textContent = seconds'
const tick = (indent) => TICK.split('\n').map((line) => indent + line).join('\n')
const START = listen('#start', `clearInterval(clock)\nclock = setInterval(() => {\n${tick('  ')}\n}, 1000)`)
const STOP = listen('#stop', 'clearInterval(clock)')
const SHOW = '<img id="picture" src="cat.svg" alt="A picture">\n<button id="next">Next</button>'
const SHOW_TOP = 'const picture = document.querySelector("#picture")\nconst files = ["cat.svg", "dog.svg", "pizza.svg"]\nlet at = 0'
const NEXT = 'function next() {\n  at = (at + 1) % files.length\n  picture.src = files[at]\n}'

export default makeTopic({
  id: 'again',
  title: 'Again and again',
  paragraphs: [
    '`setInterval` runs a function again and again, always after the same time. So a page can count, or change its pictures:',
    code('const clock = setInterval(() => {', ...tick('  ').split('\n'), '}, 1000)'),
    '**The first time comes after the pause,** and not right away. If something should be there at once, show it before.',
    '**Stop it.** `clearInterval(clock)` ends it. Without that, it goes on as long as the page is open.',
    '**It can also stop itself:** ask in the function whether the end is reached, and call `clearInterval(clock)`.',
    '**Never two at the same time.** Whoever clicks on Start twice gets two clocks, and everything runs twice as fast. And you only know the second one, so the first can\'t be stopped any more. So **first stop, then start**.',
    '**Round and round.** `at = (at + 1) % files.length` starts from 0 again after the last one.',
    '**Moving things distract.** Give people a way to stop them, and stop by yourself while the mouse is on it.',
  ],
  sandboxCode: live(COUNT, script(TOP, START, STOP)),
  sandboxSnippets: [
    snippet('A slide show', live(SHOW, script(SHOW_TOP, NEXT, 'setInterval(next, 1500)', 'document.querySelector("#next").addEventListener("click", next)'), 'img {\n  width: 120px;\n}')),
    snippet('It stops by itself', live('<p id="info"></p>', 'const info = document.querySelector("#info")\nconst clock = setInterval(() => {\n  info.textContent += "★"\n  if (info.textContent.length === 5) {\n    clearInterval(clock)\n  }\n}, 500)')),
  ],
  readMore: MDN('Web/API/Window/setInterval', 'MDN: setInterval'),
  challenges: [
    task('easy', 'Every second', {
      prompt: '`#number` counts the seconds since the page has opened: 1, 2, 3 …',
      ...both('<p>You have been here for <b id="number">0</b> seconds.</p>', `${find({ number: '#number' })}\nlet seconds = 0\n`, script(`${find({ number: '#number' })}\nlet seconds = 0`, `setInterval(() => {\n${tick('  ')}\n}, 1000)`)),
      hint: '`setInterval(() => { … }, 1000)`',
      tests: [['Nothing yet', text('#number', '0')], ['One', after([wait(1100)], text('#number', '1'))], ['Seven', after([wait(7100)], text('#number', '7'))]],
    }),
    task('easy', 'Stop!', {
      prompt: 'The counter runs by itself. The button `#stop` should stop it.',
      ...both('<p id="number">0</p>\n<button id="stop">Stop</button>', script(`${find({ number: '#number' })}\nlet seconds = 0`, `setInterval(() => {\n${tick('  ')}\n}, 1000)`), script(`${find({ number: '#number' })}\nlet seconds = 0`, `const clock = setInterval(() => {\n${tick('  ')}\n}, 1000)`, STOP)),
      hint: 'Keep what `setInterval` gives you, and hand it to `clearInterval`.',
      tests: [['It counts', after([wait(3100)], text('#number', '3'))], ['It stops', after([wait(3100), click('#stop'), wait(4000)], text('#number', '3'))]],
    }),
    task('easy', 'Blinking', {
      prompt: 'Every half second, `#sign` changes between having the class `on` and not having it.',
      ...both('<p id="sign">OPEN</p>', '', 'setInterval(() => {\n  document.querySelector("#sign").classList.toggle("on")\n}, 500)', '.on {\n  color: white;\n  background-color: crimson;\n}'),
      hint: '`classList.toggle("on")`',
      tests: [['On', after([wait(600)], exists('#sign.on'))], ['Off', after([wait(1100)], count('.on', 0))], ['On again', after([wait(1600)], exists('#sign.on'))]],
    }),
    task('medium', 'Start and stop', {
      prompt: '`#start` starts the counter, and `#stop` stops it. After that, `#start` goes on from the same number. Two clicks on `#start` must not make it faster.',
      ...both(COUNT, `${TOP}\n`, script(TOP, START, STOP)),
      hint: 'First stop, then start: `clearInterval(clock)` is the first line in the listener of `#start`.',
      tests: [['Not by itself', after([wait(3000)], text('#number', '0'))], ['Three', after([click('#start'), wait(3100)], text('#number', '3'))], ['Not faster', after([...clicks('#start', 3), wait(3100)], text('#number', '3'))], ['Stopped after two clicks', after([...clicks('#start', 2), wait(2100), click('#stop'), wait(5000)], text('#number', '2'))], ['It goes on', after([click('#start'), wait(2100), click('#stop'), wait(1000), click('#start'), wait(1100)], text('#number', '3'))]],
    }),
    task('medium', 'The slide show', {
      prompt: 'Every 2 seconds, the next picture appears. After the last, it starts from the beginning. `#next` shows the next one right away.',
      ...both(SHOW, `${SHOW_TOP}\n`, script(SHOW_TOP, NEXT, 'setInterval(next, 2000)\ndocument.querySelector("#next").addEventListener("click", next)'), 'img {\n  width: 120px;\n}'),
      hint: 'One function `next()` for both. `at = (at + 1) % files.length`.',
      tests: [['The dog', after([wait(2100)], attribute('#picture', 'src', 'dog.svg'))], ['The pizza', after([wait(4100)], attribute('#picture', 'src', 'pizza.svg'))], ['Around', after([wait(6100)], attribute('#picture', 'src', 'cat.svg'))], ['The button', after([click('#next')], attribute('#picture', 'src', 'dog.svg'))]],
    }),
    task('medium', 'Letter by letter', {
      prompt: 'The text in `words` appears one letter at a time, every 100 milliseconds. When it is complete, the clock stops, and `#done` says `The end`.',
      ...both('<p id="line"></p>\n<p id="done"></p>', 'const words = "Once upon a time"\nconst line = document.querySelector("#line")\n', 'const words = "Once upon a time"\nconst line = document.querySelector("#line")\nlet many = 0\n\nconst clock = setInterval(() => {\n  many = many + 1\n  line.textContent = words.slice(0, many)\n  if (many === words.length) {\n    clearInterval(clock)\n    document.querySelector("#done").textContent = "The end"\n  }\n}, 100)'),
      hint: '`words.slice(0, many)` are the first `many` letters.',
      tests: [['Four letters', after([wait(450)], text('#line', 'Once'))], ['Not done yet', after([wait(1000)], text('#done', ''))], ['Everything', after([wait(1700)], text('#line', 'Once upon a time'))], ['The end', after([wait(1700)], text('#done', 'The end'))]],
    }),
    task('hard', 'Hold still, please', {
      prompt: 'The slide show stops as long as the mouse is on the picture, and goes on when it leaves. After that, a picture has its full 2 seconds again.',
      ...both(SHOW, script(SHOW_TOP, NEXT, 'setInterval(next, 2000)'), script(`${SHOW_TOP}\nlet clock`, NEXT, 'function run() {\n  clearInterval(clock)\n  clock = setInterval(next, 2000)\n}', 'picture.addEventListener("mouseenter", () => clearInterval(clock))\npicture.addEventListener("mouseleave", run)\nrun()'), 'img {\n  width: 120px;\n}'),
      hint: 'A function `run()` that starts the clock. `mouseenter` stops it, and `mouseleave` calls `run()`.',
      tests: [['It runs', after([wait(2100)], attribute('#picture', 'src', 'dog.svg'))], ['It holds still', after([point('#picture'), wait(9000)], attribute('#picture', 'src', 'cat.svg'))], ['It goes on', after([point('#picture'), wait(9000), point(null), wait(2100)], attribute('#picture', 'src', 'dog.svg'))], ['With its full time', after([wait(1500), point('#picture'), point(null), wait(1000)], attribute('#picture', 'src', 'cat.svg'))]],
    }),
    task('hard', 'Faster and faster', {
      prompt: 'A slider sets the speed: `#speed` has the number of ticks per second. The counter `#number` runs all the time, and changes its speed as soon as somebody moves the slider. It never starts from 0 again.',
      ...both('<label>Speed <input id="speed" type="range" min="1" max="10" value="1"></label>\n<p id="number">0</p>', `${find({ speed: '#speed', number: '#number' })}\nlet ticks = 0\nlet clock\n`, script(`${find({ speed: '#speed', number: '#number' })}\nlet ticks = 0\nlet clock`, 'function run() {\n  clearInterval(clock)\n  clock = setInterval(() => {\n    ticks = ticks + 1\n    number.textContent = ticks\n  }, 1000 / speed.value)\n}', 'speed.addEventListener("input", run)\nrun()')),
      hint: 'A clock can\'t change its speed. So stop it, and start a new one with `1000 / speed.value`.',
      tests: [['One per second', after([wait(3100)], text('#number', '3'))], ['Ten per second', after([type('#speed', '10'), wait(1050)], text('#number', '10'))], ['Not from 0', after([wait(3100), type('#speed', '5'), wait(1050)], text('#number', '8'))], ['Slower again', after([type('#speed', '10'), wait(1050), type('#speed', '1'), wait(2100)], text('#number', '12'))]],
    }),
    task('expert', 'The long holder', {
      prompt: 'One click on `+` adds 1. If somebody **holds** it, it goes on by itself: after half a second, 1 more every 100 milliseconds, until they let go. Use `pointerdown` and `pointerup`.',
      ...both('<button id="more">+</button>\n<p id="number">0</p>', `${find({ more: '#more', number: '#number' })}\nlet many = 0\n`, script(`${find({ more: '#more', number: '#number' })}\nlet many = 0\nlet pause\nlet clock`, 'function add() {\n  many = many + 1\n  number.textContent = many\n}', on('more', 'pointerdown', 'add()\npause = setTimeout(() => {\n  add()\n  clock = setInterval(add, 100)\n}, 500)'), on('document', 'pointerup', 'clearTimeout(pause)\nclearInterval(clock)'))),
      hint: 'Two clocks: a `setTimeout` for the half second, and in it a `setInterval`. Letting go stops both.',
      tests: [['One click', after([click('#more')], text('#number', '1'))], ['It stays at 1', after([click('#more'), wait(3000)], text('#number', '1'))], ['Three clicks', after(clicks('#more', 3), text('#number', '3'))], ['Held for a second', after([down('#more'), wait(950)], text('#number', '6'))], ['Let go', after([down('#more'), wait(300), up('#more'), wait(3000)], text('#number', '1'))]],
    }),
    task('expert', 'The news ticker', {
      prompt: 'Write the whole page: a paragraph `#news`, a paragraph `#place` and a button `#pause`.\n\n- there are three news items in a list in your script; the first one can be seen right at the start, and every 3 seconds the next one comes, round and round\n- `#place` says `1 of 3`, `2 of 3` …\n- a click on `#pause` stops everything, and the button says `Go on`. Another click goes on, and it says `Pause` again',
      hint: 'A function `show()` for the text and the place, called at the start. A variable `clock` that is `null` while it stands still.',
      solution: live('<p id="news"></p>\n<p id="place"></p>\n<button id="pause">Pause</button>', script(`const news = ["It is raining in Rome", "A cat has won a prize", "Pizza is getting bigger"]\n${find({ pause: '#pause' })}\nlet at = 0\nlet clock = null`, 'function show() {\n  document.querySelector("#news").textContent = news[at]\n  document.querySelector("#place").textContent = `${at + 1} of ${news.length}`\n}', 'function run() {\n  clock = setInterval(() => {\n    at = (at + 1) % news.length\n    show()\n  }, 3000)\n}', on('pause', 'click', 'if (clock) {\n  clearInterval(clock)\n  clock = null\n} else {\n  run()\n}\npause.textContent = clock ? "Pause" : "Go on"'), 'show()\nrun()')),
      tests: [['Right at the start', exists('#news:not(:empty)')], ['The first', text('#place', '1 of 3')], ['The second', after([wait(3100)], text('#place', '2 of 3'))], ['Around', after([wait(9100)], text('#place', '1 of 3'))], ['Stopped', after([click('#pause'), wait(9000)], text('#place', '1 of 3'))], ['The button says so', after([click('#pause')], text('#pause', 'Go on'))], ['It goes on', after([...clicks('#pause', 2), wait(3100)], text('#place', '2 of 3'))]],
    }),
  ],
  questions: [
    mc('What is the difference between `setTimeout` and `setInterval`?', ['One runs once, the other again and again', 'One counts in seconds, the other in minutes', 'One can be stopped, the other can\'t', 'There is none'], 0, 'Both can be stopped, and both count in milliseconds.'),
    mc('When does `setInterval(tick, 1000)` call `tick` for the first time?', ['After one second', 'Right away', 'After a click', 'At the next full minute'], 0, 'If you need it at once, call `tick()` yourself.', does('<p>0</p>', 'setInterval(() => (document.querySelector("p").textContent = "1"), 1000)', text('p', '0'))),
    mc('Somebody clicks on Start twice, and nothing stops the first clock. What happens?', ['It runs twice as fast', 'It stops', 'It starts from 0', 'The second click does nothing'], 0, 'And only the second clock can still be stopped.'),
    mc('There are 3 pictures, and `at` is 2. What is `(at + 1) % 3`?', ['0', '3', '1', '2'], 0, 'After the last one, it starts from the beginning.', does('<p></p>', 'document.querySelector("p").textContent = (2 + 1) % 3', text('p', '0'))),
    mc('How does an interval stop itself after five times?', ['It asks in its function, and calls `clearInterval`', 'With a third value, `5`', 'It can\'t', 'With `return`'], 0, 'A `return` only ends this one run.'),
    mc('How do you change the speed of a running interval?', ['Stop it, and start a new one', 'With `clock.speed`', 'With `setSpeed`', 'With a second interval'], 0, 'The time is fixed once it runs.'),
    mc('Why should a slide show have a pause button?', ['Some people need longer to read, and movement distracts', 'Because browsers ask for it', 'To save pictures', 'Otherwise it can\'t start'], 0, 'Everybody reads at their own speed.'),
    mc('What is `"Hello".slice(0, 2)`?', ['`"He"`', '`"llo"`', '`"l"`', '`"Hel"`'], 0, 'The first two letters.', does('<p></p>', 'document.querySelector("p").textContent = "Hello".slice(0, 2)', text('p', 'He'))),
    qShort('Which function stops an interval? Write only its name.', 'clearInterval', 'It needs what `setInterval` gave you.'),
  ],
})
