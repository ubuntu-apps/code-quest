// Events: Only once, please. once, removeEventListener, listeners that pile up, load and DOMContentLoaded.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, point, press, qShort, shown, snippet, task, text } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const GIFT = '<button id="gift">🎁</button>\n<p id="info">Open me</p>'
const COUNT = '<button id="add">Add</button>\n<button id="stop">Stop</button>\n<p id="sum">0</p>'
const ADD = 'function add() {\n  total = total + 1\n  sum.textContent = total\n}'
const STOP = script(`${find({ button: '#add', sum: '#sum' })}\nlet total = 0`, ADD, 'button.addEventListener("click", add)', listen('#stop', 'button.removeEventListener("click", add)'))
const ONCE = (body) => `button.addEventListener("click", () => {\n${body.split('\n').map((line) => `  ${line}`).join('\n')}\n}, { once: true })`

export default makeTopic({
  id: 'once',
  title: 'Only once, please',
  paragraphs: [
    'A listener stays as long as the page is open. Sometimes that\'s too long. A gift can only be opened once:',
    code('gift.addEventListener("click", open, { once: true })'),
    '**`{ once: true }`** as the third value means: after the first time, the listener is gone.',
    '**Take it away yourself.** `removeEventListener` needs the same event **and the same function**. So the function needs a name:',
    code(...STOP.split('\n').slice(-3)),
    '**This doesn\'t work:** `button.removeEventListener("click", () => …)`. It looks the same, but it is a **new** function, and it was never listening.',
    '**They pile up.** If you add a listener inside of another listener, there is one more after each click. Then one click counts twice, then three times … If a page does something more and more often, look for that first.',
    '**The same function twice** is no problem: a second `addEventListener` with the same function does nothing.',
    '**When is the page ready?** A script in the `<head>` runs before the page is there. `document.addEventListener("DOMContentLoaded", start)` waits until all the HTML has been read. If your script is at the end of the `<body>`, or has `defer`, you don\'t need it.',
  ],
  sandboxCode: live(COUNT, STOP),
  sandboxSnippets: [
    snippet('A gift', live(GIFT, script(find({ gift: '#gift', info: '#info' }), 'gift.addEventListener("click", () => {\n  gift.textContent = "🧸"\n  info.textContent = "A bear!"\n  console.log("opened")\n}, { once: true })'))),
    snippet('They pile up', live('<button id="add">Add</button>\n<button id="more">Once more</button>', 'const button = document.querySelector("#add")\ndocument.querySelector("#more").addEventListener("click", () => {\n  button.addEventListener("click", () => console.log("one"))\n})')),
  ],
  readMore: MDN('Web/API/EventTarget/addEventListener', 'MDN: addEventListener'),
  challenges: [
    task('easy', 'A gift', {
      prompt: 'Somebody can open the gift again and again, and `#count` goes up. Only the first click should count. Use `{ once: true }`.',
      ...both('<button id="gift">🎁</button>\n<p>Bears: <span id="count">0</span></p>', script(`${find({ gift: '#gift', output: '#count' })}\nlet bears = 0`, on('gift', 'click', 'bears = bears + 1\noutput.textContent = bears')), script(`${find({ gift: '#gift', output: '#count' })}\nlet bears = 0`, 'gift.addEventListener("click", () => {\n  bears = bears + 1\n  output.textContent = bears\n}, { once: true })')),
      hint: 'It comes after the function, behind a comma.',
      tests: [['One bear', after([click('#gift')], text('#count', '1'))], ['Only one bear', after(clicks('#gift', 3), text('#count', '1'))], ['With once', codeHas('once:\\s*true')]],
    }),
    task('easy', 'Stop it', {
      prompt: 'After a click on `#stop`, the button `#add` doesn\'t count any more. Take its listener away.',
      ...both(COUNT, script(`${find({ button: '#add', sum: '#sum' })}\nlet total = 0`, ADD, 'button.addEventListener("click", add)') + '\n', STOP),
      hint: '`button.removeEventListener("click", add)`, in a listener on `#stop`.',
      tests: [['It counts', after(clicks('#add', 2), text('#sum', '2'))], ['Then it stops', after([click('#add'), click('#stop'), ...clicks('#add', 2)], text('#sum', '1'))]],
    }),
    task('easy', 'The wrong function', {
      prompt: 'This `removeEventListener` does nothing, because it gets a new function. Give the function a name, and repair the page.',
      ...both(COUNT, script(`${find({ button: '#add', sum: '#sum' })}\nlet total = 0`, 'button.addEventListener("click", () => {\n  total = total + 1\n  sum.textContent = total\n})', listen('#stop', 'button.removeEventListener("click", () => {\n  total = total + 1\n  sum.textContent = total\n})')), STOP),
      hint: 'Write `function add() { … }` once, and use `add` in both places.',
      tests: [['It counts', after([click('#add')], text('#sum', '1'))], ['It stops', after([click('#stop'), click('#add')], text('#sum', '0'))]],
    }),
    task('medium', 'More and more', {
      prompt: 'After each `Start`, one click on `Add` counts more often: once, then twice, then three times. Find out why, and repair it. After `Start`, the number is 0, and each click is 1.',
      ...both('<button id="start">Start</button>\n<button id="add">Add</button>\n<p id="sum">0</p>', script(`${find({ add: '#add', sum: '#sum' })}\nlet total = 0`, listen('#start', 'total = 0\nsum.textContent = total\nadd.addEventListener("click", () => {\n  total = total + 1\n  sum.textContent = total\n})')), script(`${find({ add: '#add', sum: '#sum' })}\nlet total = 0`, listen('#start', 'total = 0\nsum.textContent = total'), on('add', 'click', 'total = total + 1\nsum.textContent = total'))),
      hint: 'The listener of `Add` doesn\'t belong into the one of `Start`.',
      tests: [['After one start', after([click('#start'), click('#add')], text('#sum', '1'))], ['After three starts', after([...clicks('#start', 3), click('#add')], text('#sum', '1'))], ['Start puts it back to 0', after([click('#start'), click('#add'), click('#start')], text('#sum', '0'))]],
    }),
    task('medium', 'Three tries', {
      prompt: 'The dice can be thrown three times: `#throws` counts. After the third time, the listener is taken away, and the button says `Over`.',
      ...both('<button id="dice">Throw</button>\n<p id="throws">0</p>', `${find({ dice: '#dice', output: '#throws' })}\nlet throws = 0\n`, script(`${find({ dice: '#dice', output: '#throws' })}\nlet throws = 0`, 'function roll() {\n  throws = throws + 1\n  output.textContent = throws\n  if (throws === 3) {\n    dice.removeEventListener("click", roll)\n    dice.textContent = "Over"\n  }\n}', 'dice.addEventListener("click", roll)')),
      hint: 'A function may take itself away: `dice.removeEventListener("click", roll)`.',
      tests: [['Two throws', after(clicks('#dice', 2), text('#throws', '2'))], ['Over', after(clicks('#dice', 3), text('#dice', 'Over'))], ['A fourth one doesn\'t count', after(clicks('#dice', 5), text('#throws', '3'))], ['Taken away', codeHas('removeEventListener')]],
    }),
    task('medium', 'The first who comes', {
      prompt: 'Two buttons, and whoever is pressed first wins: `#info` says `Red wins` or `Blue wins`. After that, neither can change it. Use one listener on `#game` that works only once.',
      ...both('<div id="game">\n  <button>Red</button>\n  <button>Blue</button>\n</div>\n<p id="info"></p>', `${find({ game: '#game', info: '#info' })}\n`, script(find({ game: '#game', info: '#info' }), 'game.addEventListener("click", (event) => {\n  info.textContent = `${event.target.textContent} wins`\n}, { once: true })')),
      hint: 'The click rises up to `game`. `event.target.textContent` is the name.',
      tests: [['Blue', after([click('#game button:nth-child(2)')], text('#info', 'Blue wins'))], ['Red comes too late', after([click('#game button:nth-child(2)'), click('#game button:nth-child(1)')], text('#info', 'Blue wins'))], ['Red', after([click('#game button:nth-child(1)')], text('#info', 'Red wins'))]],
    }),
    task('hard', 'Too early', {
      prompt: 'This script is in the `<head>`, and runs before the page is there. Leave it where it is, but let it wait: everything in it moves into a function `start`, which runs at `DOMContentLoaded`.',
      starter: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <title>Hello</title>\n  <script>\n    document.querySelector("#hello").textContent = "Good morning!"\n  </script>\n</head>\n<body>\n  <h1 id="hello">…</h1>\n</body>\n</html>',
      solution: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <title>Hello</title>\n  <script>\n    function start() {\n      document.querySelector("#hello").textContent = "Good morning!"\n    }\n\n    document.addEventListener("DOMContentLoaded", start)\n  </script>\n</head>\n<body>\n  <h1 id="hello">…</h1>\n</body>\n</html>',
      hint: '`document.addEventListener("DOMContentLoaded", start)`. Without parentheses after `start`!',
      tests: [['The greeting', text('#hello', 'Good morning!')], ['It is still in the head', exists('head')], ['It waits', codeHas('DOMContentLoaded[\\s\\S]*</head>')]],
    }),
    task('hard', 'Choose a place', {
      prompt: 'After a click on `#choose`, the **next** click on a square of the board puts a tree there (`🌳`). After that, more clicks on the board do nothing, until somebody clicks on `#choose` again. While the page waits, `#info` says `Where?`, and otherwise nothing.',
      ...both('<button id="choose">Plant a tree</button>\n<p id="info"></p>\n<div id="board">\n  <button class="cell">.</button>\n  <button class="cell">.</button>\n  <button class="cell">.</button>\n</div>', `${find({ board: '#board', info: '#info' })}\n`, script(find({ board: '#board', info: '#info' }), 'function plant(event) {\n  const cell = event.target.closest(".cell")\n  if (!cell) {\n    return\n  }\n  cell.textContent = "🌳"\n  info.textContent = ""\n  board.removeEventListener("click", plant)\n}', listen('#choose', 'info.textContent = "Where?"\nboard.addEventListener("click", plant)'))),
      hint: 'Write a function `plant(event)`. `#choose` adds it to the board, and it takes itself away at the end. Because it is always the same function, two clicks on `#choose` don\'t matter.',
      tests: [['Not without choosing', after([click('.cell')], text('.cell', '.'))], ['It asks', after([click('#choose')], text('#info', 'Where?'))], ['A tree', after([click('#choose'), click('.cell:nth-child(2)')], text('.cell:nth-child(2)', '🌳'))], ['Only one', after([click('#choose'), click('.cell:nth-child(2)'), click('.cell:nth-child(3)')], text('.cell:nth-child(3)', '.'))], ['It has stopped asking', after([click('#choose'), click('.cell')], text('#info', ''))], ['Choosing twice is one tree', after([...clicks('#choose', 2), click('.cell'), click('.cell:nth-child(2)')], text('.cell:nth-child(2)', '.'))]],
    }),
    task('expert', 'Listen only while it is open', {
      prompt: '`#open` shows the box. As long as it is open, `Escape` closes it, and the button `#close` does, too. When it is closed, the page must not listen to keys any more: add the listener for the key when it opens, and take it away when it closes. `#keys` counts the keys that were heard.',
      ...both('<button id="open">Open</button>\n<div id="box" hidden>\n  <button id="close">Close</button>\n</div>\n<p id="keys">0</p>', `${find({ box: '#box', output: '#keys' })}\nlet keys = 0\n`, script(`${find({ box: '#box', output: '#keys' })}\nlet keys = 0`, 'function hear(event) {\n  keys = keys + 1\n  output.textContent = keys\n  if (event.key === "Escape") {\n    close()\n  }\n}', 'function close() {\n  box.hidden = true\n  document.removeEventListener("keydown", hear)\n}', listen('#open', 'box.hidden = false\ndocument.addEventListener("keydown", hear)'), 'document.querySelector("#close").addEventListener("click", close)')),
      hint: 'Two functions: `hear(event)` for the keys, and `close()`, which hides the box and takes `hear` away. Both ways of closing call `close()`.',
      tests: [['Closed, it hears nothing', after([press('a'), press('b')], text('#keys', '0'))], ['Open, it does', after([click('#open'), press('a'), press('b')], text('#keys', '2'))], ['Escape closes it', after([click('#open'), press('Escape')], hidden('#box'))], ['After that, nothing', after([click('#open'), press('Escape'), press('a')], text('#keys', '1'))], ['After the button, too', after([click('#open'), click('#close'), press('a')], text('#keys', '0'))], ['It can be opened again', after([click('#open'), click('#close'), click('#open'), press('a')], text('#keys', '1'))]],
    }),
    task('expert', 'The welcome tour', {
      prompt: 'Write the whole page: a button `#next`, and at least three paragraphs with the class `step`, of which only the first can be seen.\n\n- each click on `#next` shows the next step, and hides the one before\n- at the last step, the button says `Done`\n- the click after that hides the last step and the button, and there it ends: its listener is gone',
      hint: 'A function `next()`, and a variable for the number of the step. At the end, the function takes itself away.',
      solution: live('<p class="step">Welcome!</p>\n<p class="step" hidden>This is the search.</p>\n<p class="step" hidden>And this is your list.</p>\n<button id="next">Next</button>', script('const steps = document.querySelectorAll(".step")\nconst button = document.querySelector("#next")\nlet at = 0', 'function next() {\n  steps[at].hidden = true\n  at = at + 1\n  if (at === steps.length) {\n    button.hidden = true\n    button.removeEventListener("click", next)\n    return\n  }\n  steps[at].hidden = false\n  if (at === steps.length - 1) {\n    button.textContent = "Done"\n  }\n}', 'button.addEventListener("click", next)')),
      tests: [['There are at least three', exists('.step ~ .step ~ .step')], ['Only the first can be seen', count('.step:not([hidden])', 1)], ['The next step', after([click('#next')], exists('.step[hidden] + .step:not([hidden])'))], ['Still only one', after([click('#next')], count('.step:not([hidden])', 1))], ['The listener goes away', codeHas('removeEventListener|once')], ['The button says Done at the end', codeHas('Done')]],
    }),
  ],
  questions: [
    mc('What does `{ once: true }` do as the third value of `addEventListener`?', ['The listener is gone after the first time', 'The page can only be opened once', 'The event is told twice', 'The function starts right away'], 0, 'After that, clicks do nothing.', does('<button>a</button><p>0</p>', 'document.querySelector("button").addEventListener("click", () => {\n  const p = document.querySelector("p")\n  p.textContent = Number(p.textContent) + 1\n}, { once: true })', after(clicks('button', 3), text('p', '1')))),
    mc('What does `removeEventListener` need?', ['The same event and the same function', 'Only the event', 'Only the element', 'The text of the function'], 0, 'So give the function a name.'),
    mc('Why does `button.removeEventListener("click", () => add())` do nothing?', ['It is a new function that never listened', 'A listener can never be taken away', 'The event has to be `remove`', 'The button is missing'], 0, 'Two functions that look the same are still two.', does('<button>a</button><p>0</p>', 'const button = document.querySelector("button")\nconst add = () => (document.querySelector("p").textContent = "1")\nbutton.addEventListener("click", () => add())\nbutton.removeEventListener("click", () => add())', after([click('button')], text('p', '1')))),
    mc('One click counts once, later twice, then three times. What is likely the reason?', ['A listener is added again and again', 'The mouse is broken', 'The number is a text', 'There are three buttons'], 0, 'For example in a listener for another button.'),
    mc('What happens if you add the same function twice for the same event?', ['It still runs only once per click', 'It runs twice per click', 'There is an error', 'It never runs'], 0, 'The browser notices that it already has it.', does('<button>a</button><p>0</p>', 'const add = () => {\n  const p = document.querySelector("p")\n  p.textContent = Number(p.textContent) + 1\n}\nconst button = document.querySelector("button")\nbutton.addEventListener("click", add)\nbutton.addEventListener("click", add)', after([click('button')], text('p', '1')))),
    mc('What does `DOMContentLoaded` tell you?', ['All the HTML has been read', 'All the pictures are there', 'Somebody has clicked', 'The page is being closed'], 0, 'From now on, `querySelector` finds everything.'),
    mc('Your script is at the end of the `<body>`. Do you need `DOMContentLoaded`?', ['No, everything above is already there', 'Yes, always', 'Only on phones', 'Only for pictures'], 0, 'It is for scripts in the `<head>`. For those, `defer` is an easy way, too.'),
    mc('Which line is right for a function `start` that should run later?', ['`document.addEventListener("DOMContentLoaded", start)`', '`start()`', '`document.addEventListener(start)`', '`start("DOMContentLoaded")`'], 0, '`start()` alone would run right now.'),
    qShort('How is the function called that takes a listener away? Write only its name.', 'removeEventListener', 'It is the opposite of `addEventListener`.'),
  ],
})
