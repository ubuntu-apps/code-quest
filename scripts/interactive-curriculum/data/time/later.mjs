// Time and movement: Not right now. setTimeout, clearTimeout, messages that go away, order.
import { after, click, clicks, code, count, exists, hidden, live, logged, makeTopic, mc, MDN, point, qShort, shown, snippet, task, text, wait } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const SAVE = '<button id="save">Save</button>\n<p id="info"></p>'
const PARTS = find({ save: '#save', info: '#info' })
const GOES = on('save', 'click', 'info.textContent = "Saved"\nsetTimeout(() => {\n  info.textContent = ""\n}, 2000)')
const GOES_RIGHT = on('save', 'click', 'info.textContent = "Saved"\nclearTimeout(clock)\nclock = setTimeout(() => {\n  info.textContent = ""\n}, 2000)')
const TIP = '<button id="help">What is this?</button>\n<p id="tip" hidden>A short explanation</p>'
const TIP_PARTS = find({ help: '#help', tip: '#tip' })

export default makeTopic({
  id: 'later',
  title: 'Not right now',
  paragraphs: [
    'Some things should only happen after a while: a message goes away by itself, or help appears if somebody waits. `setTimeout` runs a function later, **once**:',
    code('setTimeout(() => {', '  info.textContent = ""', '}, 2000)'),
    '**In milliseconds.** 1,000 are one second. So 2000 means after two seconds.',
    '**The page doesn\'t wait.** The next line runs right away. `setTimeout` only says what should happen later, and then the script goes on.',
    '**Call it off.** `setTimeout` gives you a number. With `clearTimeout(clock)`, nothing happens any more:',
    code('const clock = setTimeout(ring, 5000)', 'clearTimeout(clock)'),
    '**The old clock is still running!** If somebody clicks twice, there are two clocks, and the first one deletes the message of the second. So stop the old one before you start a new one. Keep it in a `let` outside of the listener.',
    '**The function without parentheses.** `setTimeout(ring, 5000)` rings later. `setTimeout(ring(), 5000)` rings right now.',
  ],
  sandboxCode: live(SAVE, script(PARTS, GOES)),
  sandboxSnippets: [
    snippet('What comes first?', live('<p>Look at the console.</p>', 'console.log("one")\nsetTimeout(() => console.log("two"), 1000)\nconsole.log("three")')),
    snippet('Call it off', live('<button id="start">In 3 seconds</button>\n<button id="stop">No, stop!</button>\n<p id="info"></p>', script(`${find({ info: '#info' })}\nlet clock`, listen('#start', 'clock = setTimeout(() => {\n  info.textContent = "Boom!"\n}, 3000)'), listen('#stop', 'clearTimeout(clock)')))),
  ],
  readMore: MDN('Web/API/Window/setTimeout', 'MDN: setTimeout'),
  challenges: [
    task('easy', 'It goes away', {
      prompt: 'A click on `Save` shows `Saved`. Two seconds later, `#info` should be empty again.',
      ...both(SAVE, script(PARTS, on('save', 'click', 'info.textContent = "Saved"')), script(PARTS, GOES)),
      hint: '`setTimeout(() => { … }, 2000)`, inside of the listener.',
      tests: [['Saved', after([click('#save')], text('#info', 'Saved'))], ['Still there after a second', after([click('#save'), wait(1000)], text('#info', 'Saved'))], ['Then gone', after([click('#save'), wait(2100)], text('#info', ''))]],
    }),
    task('easy', 'Too early', {
      prompt: 'The bell should ring three seconds after the click, but it rings right away. The mistake is very small.',
      ...both('<button id="start">Start</button>\n<p id="info"></p>', script('function ring() {\n  document.querySelector("#info").textContent = "Ring!"\n}', listen('#start', 'setTimeout(ring(), 3000)')), script('function ring() {\n  document.querySelector("#info").textContent = "Ring!"\n}', listen('#start', 'setTimeout(ring, 3000)'))),
      hint: 'With parentheses, the function runs right now. Without them, you only hand it over.',
      tests: [['Quiet at first', after([click('#start')], text('#info', ''))], ['Then it rings', after([click('#start'), wait(3100)], text('#info', 'Ring!'))]],
    }),
    task('easy', 'Welcome', {
      prompt: 'One second after the page has opened, `#hello` appears by itself. Nobody has to click.',
      ...both('<h1>My shop</h1>\n<p id="hello" hidden>Welcome! Today, everything is 10% off.</p>', '', 'setTimeout(() => {\n  document.querySelector("#hello").hidden = false\n}, 1000)'),
      hint: 'Without a listener: the clock starts as soon as the script runs.',
      tests: [['Hidden at first', hidden('#hello')], ['It appears', after([wait(1100)], shown('#hello'))]],
    }),
    task('medium', 'Gone too soon', {
      prompt: 'If somebody saves again after 1.5 seconds, the second message only stays for half a second. The old clock is to blame. Each message should stay for the full two seconds.',
      ...both(SAVE, script(PARTS, GOES), script(`${PARTS}\nlet clock`, GOES_RIGHT)),
      hint: 'Keep the clock in a `let` outside, and call `clearTimeout(clock)` before you start the new one.',
      tests: [['The second one stays', after([click('#save'), wait(1500), click('#save'), wait(1000)], text('#info', 'Saved'))], ['And goes away later', after([click('#save'), wait(1500), click('#save'), wait(2100)], text('#info', ''))], ['One click', after([click('#save'), wait(2100)], text('#info', ''))]],
    }),
    task('medium', 'Really delete?', {
      prompt: 'A click on `#delete` hides the picture, and `#undo` appears. Whoever clicks on it within 5 seconds gets the picture back, and `#undo` is hidden again. After 5 seconds, the picture is removed from the page for good, and `#undo` is hidden.',
      ...both('<p id="photo">A picture of my cat</p>\n<button id="delete">Delete</button>\n<button id="undo" hidden>Undo</button>', `${find({ photo: '#photo', undo: '#undo' })}\n`, script(`${find({ photo: '#photo', undo: '#undo' })}\nlet clock`, listen('#delete', 'photo.hidden = true\nundo.hidden = false\nclock = setTimeout(() => {\n  photo.remove()\n  undo.hidden = true\n}, 5000)'), on('undo', 'click', 'clearTimeout(clock)\nphoto.hidden = false\nundo.hidden = true'))),
      hint: 'The clock deletes it. `#undo` stops the clock.',
      tests: [['Hidden', after([click('#delete')], hidden('#photo'))], ['Back', after([click('#delete'), wait(2000), click('#undo')], shown('#photo'))], ['And it stays', after([click('#delete'), wait(2000), click('#undo'), wait(9000)], shown('#photo'))], ['Gone for good', after([click('#delete'), wait(5100)], count('#photo', 0))], ['Too late for Undo', after([click('#delete'), wait(5100)], hidden('#undo'))]],
    }),
    task('medium', 'Only if somebody waits', {
      prompt: 'The tip appears if the mouse stays on the button for half a second. Whoever only passes over it sees nothing. When the mouse leaves, the tip is hidden again.',
      ...both(TIP, `${TIP_PARTS}\n`, script(`${TIP_PARTS}\nlet clock`, on('help', 'mouseenter', 'clock = setTimeout(() => {\n  tip.hidden = false\n}, 500)'), on('help', 'mouseleave', 'clearTimeout(clock)\ntip.hidden = true'))),
      hint: '`mouseenter` starts the clock, and `mouseleave` stops it.',
      tests: [['Not right away', after([point('#help')], hidden('#tip'))], ['After half a second', after([point('#help'), wait(600)], shown('#tip'))], ['Only passing', after([point('#help'), wait(200), point(null), wait(1000)], hidden('#tip'))], ['Hidden again', after([point('#help'), wait(600), point(null)], hidden('#tip'))]],
    }),
    task('hard', 'Three steps', {
      prompt: 'After the click, the traffic light changes by itself: `red`, after 2 seconds `yellow`, and after **one more** second `green`. `#light` has it as its text. During this time, the button is disabled.',
      ...both('<button id="go">Go</button>\n<p id="light">off</p>', `${find({ go: '#go', light: '#light' })}\n`, script(find({ go: '#go', light: '#light' }), on('go', 'click', 'go.disabled = true\nlight.textContent = "red"\nsetTimeout(() => {\n  light.textContent = "yellow"\n}, 2000)\nsetTimeout(() => {\n  light.textContent = "green"\n  go.disabled = false\n}, 3000)'))),
      hint: 'Both clocks start at the same time. So green comes after 3000, counted from the click.',
      tests: [['Red', after([click('#go'), wait(1900)], text('#light', 'red'))], ['Yellow', after([click('#go'), wait(2100)], text('#light', 'yellow'))], ['Green', after([click('#go'), wait(3100)], text('#light', 'green'))], ['Locked meanwhile', after([click('#go'), wait(2100)], exists('#go[disabled]'))], ['Then free', after([click('#go'), wait(3100)], count('#go[disabled]', 0))]],
    }),
    task('hard', 'A lot of messages', {
      prompt: 'Each click adds a new message to `#list`: `Message 1`, `Message 2` and so on. Each one goes away by itself, exactly three seconds after **it** has come.',
      ...both('<button id="add">New</button>\n<ul id="list"></ul>', 'let number = 0\n', script('let number = 0', listen('#add', 'number = number + 1\nconst item = document.createElement("li")\nitem.textContent = `Message ${number}`\ndocument.querySelector("#list").append(item)\nsetTimeout(() => item.remove(), 3000)'))),
      hint: 'Each click has its own `item`, and its own clock. So here, no clock has to be stopped.',
      tests: [['Two', after(clicks('#add', 2), count('#list li', 2))], ['The first goes', after([click('#add'), wait(2000), click('#add'), wait(1100)], text('#list li', 'Message 2'))], ['Only the first', after([click('#add'), wait(2000), click('#add'), wait(1100)], count('#list li', 1))], ['Then both are gone', after([click('#add'), wait(2000), click('#add'), wait(3100)], count('#list li', 0))]],
    }),
    task('expert', 'One click or two?', {
      prompt: 'One click on the photo says `Big`, two quick clicks say `Liked`. But two clicks also contain one click! So wait for 300 milliseconds: if a second one comes, it was a double click, and `Big` never appears. Use only `click`.',
      ...both('<button id="photo">Photo</button>\n<p id="info"></p>', `${find({ photo: '#photo', info: '#info' })}\n`, script(`${find({ photo: '#photo', info: '#info' })}\nlet clock = null`, on('photo', 'click', 'if (clock) {\n  clearTimeout(clock)\n  clock = null\n  info.textContent = "Liked"\n  return\n}\nclock = setTimeout(() => {\n  clock = null\n  info.textContent = "Big"\n}, 300)'))),
      hint: 'If a clock is running, this is the second click. After the clock has run out, set it back to `null`.',
      tests: [['Not at once', after([click('#photo')], text('#info', ''))], ['One click', after([click('#photo'), wait(400)], text('#info', 'Big'))], ['Two quick ones', after([click('#photo'), wait(100), click('#photo')], text('#info', 'Liked'))], ['And it stays', after([click('#photo'), wait(100), click('#photo'), wait(1000)], text('#info', 'Liked'))], ['Two slow ones', after([click('#photo'), wait(400), click('#photo')], text('#info', 'Big'))]],
    }),
    task('expert', 'Are you still there?', {
      prompt: 'Write the whole page: a button `#work`, a paragraph `#ask`, hidden at first, and a paragraph `#info` with the text `Signed in`.\n\n- if nobody clicks on `#work` for 10 seconds, `#ask` appears\n- if 5 more seconds go by, `#info` says `Signed out`, `#ask` is hidden, and `#work` is disabled\n- each click on `#work` starts everything from the beginning, and hides `#ask`',
      hint: 'Two clocks, 10 and 15 seconds, both started in one function. It first stops the old ones. Call it once at the start.',
      solution: live('<button id="work">I am working</button>\n<p id="ask" hidden>Are you still there?</p>\n<p id="info">Signed in</p>', script(`${find({ work: '#work', ask: '#ask', info: '#info' })}\nlet first\nlet second`, 'function begin() {\n  clearTimeout(first)\n  clearTimeout(second)\n  ask.hidden = true\n  first = setTimeout(() => {\n    ask.hidden = false\n  }, 10000)\n  second = setTimeout(() => {\n    ask.hidden = true\n    info.textContent = "Signed out"\n    work.disabled = true\n  }, 15000)\n}', 'work.addEventListener("click", begin)\nbegin()')),
      tests: [['At the start', text('#info', 'Signed in')], ['No question yet', after([wait(9000)], hidden('#ask'))], ['The question', after([wait(10100)], shown('#ask'))], ['Signed out', after([wait(15100)], text('#info', 'Signed out'))], ['The button is locked', after([wait(15100)], exists('#work[disabled]'))], ['A click starts again', after([wait(9000), click('#work'), wait(9000)], hidden('#ask'))], ['Still signed in', after([wait(12000), click('#work'), wait(9000)], text('#info', 'Signed in'))]],
    }),
  ],
  questions: [
    mc('How long does `setTimeout(ring, 5000)` wait?', ['5 seconds', '5,000 seconds', '50 seconds', '5 minutes'], 0, 'It counts in milliseconds.'),
    mc('What does this log: `console.log("a")`, then `setTimeout(…"b"…, 0)`, then `console.log("c")`?', ['a, c, b', 'a, b, c', 'b, a, c', 'c, b, a'], 0, 'Even with 0, "later" only comes when the script is done.', does('<p></p>', 'const p = document.querySelector("p")\np.textContent += "a"\nsetTimeout(() => (p.textContent += "b"), 0)\np.textContent += "c"', text('p', 'acb'))),
    mc('What does `setTimeout` give you?', ['A number for this clock', 'The result of the function', 'The time', 'Nothing'], 0, 'With it, you can call the clock off.'),
    mc('What is wrong with `setTimeout(ring(), 1000)`?', ['It rings right now', 'It rings twice', 'It never rings and gives an error', 'It rings a second too late'], 0, 'Because of the parentheses, the function runs at once.'),
    mc('How often does a function run with `setTimeout`?', ['Once', 'Again and again', 'Twice', 'Until the page is closed'], 0, 'For again and again, there is `setInterval`.'),
    mc('Somebody clicks twice, and each click starts a clock that empties the message. What happens?', ['The first clock empties the message of the second click', 'The clocks add up', 'The second click is ignored', 'The message stays forever'], 0, 'So stop the old one first.'),
    mc('You call `clearTimeout` for a clock that has already run out. What happens?', ['Nothing', 'An error', 'It runs again', 'All the clocks stop'], 0, 'So you never have to ask first.', does('<p>ok</p>', 'const clock = setTimeout(() => {}, 0)\nclearTimeout(clock)\nclearTimeout(clock)\nclearTimeout(undefined)', text('p', 'ok'))),
    mc('Why must `let clock` stand outside of the listener?', ['So that the next click still knows it', 'Listeners can\'t have variables', 'It is faster', 'So that it starts by itself'], 0, 'Inside, each click would have a new, empty one.'),
    qShort('How many milliseconds are half a second?', ['500', '500 ms'], 'One second has 1,000.'),
  ],
})
