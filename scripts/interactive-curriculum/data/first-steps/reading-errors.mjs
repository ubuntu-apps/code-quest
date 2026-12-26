// First steps: When nothing happens. Reading errors, the usual typos, and looking into the page with console.log.
import { after, click, clicks, code, live, logged, makeTopic, mc, MDN, output, qShort, shows, snippet, task, text } from '../_builders.mjs'
import { both, find, on, script } from '../_script.mjs'

const BELL = '<button id="bell">Ring</button>\n<p id="sound"></p>'
const bell = (names, event, body) => script(find(names), on('button', event, body))
const RIGHT = bell({ button: '#bell', sound: '#sound' }, 'click', 'sound.textContent = "Ding dong!"')
const rings = [['It is quiet at first', text('#sound', '')], ['The bell rings', after([click('#bell')], text('#sound', 'Ding dong!'))]]
const COINS = '<button id="coin">Drop a coin</button>\n<p>Coins: <strong id="count">0</strong></p>'
const coins = (keep, body) => script(`${find({ button: '#coin', output: '#count' })}\n${keep}`, on('button', 'click', body))
const COINS_RIGHT = coins('let count = 0', 'count = count + 1\noutput.textContent = count')
const counts = [['One coin', after([click('#coin')], text('#count', '1'))], ['Three coins', after(clicks('#coin', 3), text('#count', '3'))]]
const ANIMALS = (first, second) => `<button id="${first}">Cow</button>\n<button id="${second}">Pig</button>\n<p id="sound"></p>`

export default makeTopic({
  id: 'reading_errors',
  title: 'When nothing happens',
  paragraphs: [
    'You press the button, and nothing happens. That happens to everybody who writes programs, every day. There are two kinds of trouble.',
    '**The page stops with an error.** That\'s the good kind, because the error tells you the line, and often the reason:',
    output('ReferenceError: buton is not defined'),
    'Here somebody has written `buton`, and there is no such name. Everything below that line doesn\'t run any more, so repair the **first** error first.',
    '**No error, but nothing happens.** Then JavaScript did what you wrote, only not what you meant. Three typos make no error at all:',
    '- `textcontent` instead of `textContent`: the element gets a new property that nobody looks at\n- `"Click"` instead of `"click"`: you wait for an event that never comes\n- the function is never called',
    '**Ask the page.** `console.log` is your flashlight. Put one into the function: does it run at all? Put one before the line that goes wrong: what is in the variable?',
    code('button.addEventListener("click", () => {', '  console.log("clicked", count)', '})'),
    'If "clicked" never shows up, the trouble is at the listener or the selector. If it does, the trouble is further down. So each note cuts the search in half.',
    '**Usual suspects:** a missing `#` or dot in `querySelector`, a capital letter, a quote or a bracket without its partner, and `const` for something that changes.',
  ],
  sandboxCode: live(BELL, script(find({ button: '#bell', sound: '#sound' }), on('button', 'click', 'console.log("clicked")\nsound.textContent = "Ding dong!"'))),
  sandboxSnippets: [
    snippet('A wrong name', live(BELL, '// A mistake: look at the name in the last line\nconst button = document.querySelector("#bell")\nbuton.textContent = "Ring me"')),
    snippet('No error at all', live(BELL, script('// Something is wrong here, but nobody complains.\n' + find({ button: '#bell', sound: '#sound' }), on('button', 'Click', 'sound.textcontent = "Ding dong!"')))),
  ],
  readMore: MDN('Learn_web_development/Core/Scripting/What_went_wrong', 'MDN: What went wrong?'),
  challenges: [
    task('easy', 'The silent bell', {
      prompt: 'This bell stops with an error. Run the page, read which name it doesn\'t know, and repair it.',
      ...both(BELL, RIGHT.replace('button.add', 'buton.add'), RIGHT),
      hint: 'The error names `buton`. How is it written two lines above?',
      tests: rings,
    }),
    task('easy', 'Quotes come in pairs', {
      prompt: 'Something isn\'t closed, so the browser can\'t read the script at all. Find it.',
      ...both(BELL, RIGHT.replace('dong!"', 'dong!'), RIGHT),
      hint: 'Look at the line that the error points to. Where does the text end?',
      tests: rings,
    }),
    task('easy', 'Not a word', {
      prompt: 'No error this time, and still no sound. One property is written wrong.',
      ...both(BELL, RIGHT.replace('textContent', 'textcontent'), RIGHT),
      hint: 'JavaScript is picky about capital letters. `textContent` has one in the middle.',
      tests: rings,
    }),
    task('medium', 'Waiting for nothing', {
      prompt: 'This button waits for an event that never comes. Repair it.',
      ...both(BELL, RIGHT.replace('"click"', '"Click"'), RIGHT),
      hint: 'The names of events are written in small letters.',
      tests: rings,
    }),
    task('medium', 'Only the first coin', {
      prompt: 'The piggy bank stops with an error as soon as you drop a coin. Read the error, and change one word.',
      ...both(COINS, coins('const count = 0', 'count = count + 1\noutput.textContent = count'), COINS_RIGHT),
      hint: 'A `const` can\'t change. What do you use for something that does?',
      tests: counts,
    }),
    task('medium', 'The forgetful piggy bank', {
      prompt: 'However many coins you drop, it always says 1. No error. Think about where the variable is made, and move one line.',
      ...both(COINS, script(find({ button: '#coin', output: '#count' }), on('button', 'click', 'let count = 0\ncount = count + 1\noutput.textContent = count')), COINS_RIGHT),
      hint: 'With each click, the function starts from its first line, and `count` is 0 again. Outside the function, it would remember.',
      tests: counts,
    }),
    task('hard', 'Cow and pig', {
      prompt: 'The cow works, but the pig says nothing. Both buttons have the same id, and `querySelector` only finds the first one. Give the pig an id of its own, in the HTML and in the script. After a click on the second button, `#sound` says `Oink!`',
      starter: live(ANIMALS('animal', 'animal'), script(find({ sound: '#sound' }), 'document.querySelector("#animal").addEventListener("click", () => {\n  sound.textContent = "Moo!"\n})', '// The pig\n')),
      hint: 'Call the second one `pig`, for example. Then it gets a listener of its own.',
      solution: live(ANIMALS('cow', 'pig'), script(find({ sound: '#sound' }), 'document.querySelector("#cow").addEventListener("click", () => {\n  sound.textContent = "Moo!"\n})', 'document.querySelector("#pig").addEventListener("click", () => {\n  sound.textContent = "Oink!"\n})')),
      tests: [['The cow still says Moo!', after([click('button:nth-of-type(1)')], text('#sound', 'Moo!'))], ['The pig says Oink!', after([click('button:nth-of-type(2)')], text('#sound', 'Oink!'))]],
    }),
    task('hard', 'Two at once', {
      prompt: 'There are two mistakes in this page. You only see the second error when the first is repaired. That\'s normal.',
      ...both(BELL, `const button = document.querySelector("bell")\nconst sound = document.querySelector("#sound")\n\nbutton.addEventListener("click", () => {\n  sound.textContent = "Ding dong!"\n}`, RIGHT),
      hint: 'First, `addEventListener(` is never closed. After that, `querySelector` looks for an element `<bell>`.',
      tests: rings,
    }),
    task('expert', 'Leave a trail', {
      prompt: 'The counter works. But you want to follow what happens, so add notes:\n\n- as soon as the page opens, the console says `ready`\n- after each click it says how many coins there are, such as `coins: 1` and `coins: 2`',
      ...both(COINS, COINS_RIGHT, script(`${find({ button: '#coin', output: '#count' })}\nlet count = 0\nconsole.log("ready")`, on('button', 'click', 'count = count + 1\noutput.textContent = count\nconsole.log(`coins: ${count}`)'))),
      hint: 'The first note stands outside the function, and the second one inside, after `count` has changed.',
      tests: [['It says ready at the start', logged('ready')], ['It notes the first coin', after([click('#coin')], logged('coins: 1'))], ['And the second one', after(clicks('#coin', 2), logged('coins: 2'))], ['The page still counts', after(clicks('#coin', 2), text('#count', '2'))]],
    }),
    task('expert', 'The broken shop', {
      prompt: 'Each apple costs $2. `#buy` adds one, and `#total` shows what they cost together. The page has **four** mistakes: two that make an error, and two that don\'t. Find them all.',
      ...both('<button id="buy">Buy an apple</button>\n<p id="total">Total: $0</p>', 'const button = document.querySelector("#by")\nconst total = document.querySelector("#total")\nconst apples = 0\n\nbutton.addEventListener("click", () => {\n  apples = apples + 1\n  total.textcontent = `Total: $${apples + 2}`\n})', 'const button = document.querySelector("#buy")\nconst total = document.querySelector("#total")\nlet apples = 0\n\nbutton.addEventListener("click", () => {\n  apples = apples + 1\n  total.textContent = `Total: $${apples * 2}`\n})'),
      hint: 'An id, a `const`, a capital letter, and a sign in a calculation.',
      tests: [['It starts with $0', text('#total', 'Total: $0')], ['One apple costs $2', after([click('#buy')], text('#total', 'Total: $2'))], ['Three cost $6', after(clicks('#buy', 3), text('#total', 'Total: $6'))]],
    }),
  ],
  questions: [
    mc('The page shows three errors. Which one do you repair first?', ['The first', 'The last', 'The shortest', 'All three at once'], 0, 'The others often come from the first one, and disappear with it.'),
    mc('`ReferenceError: buton is not defined`. What does that mean?', ['There is no variable called `buton`', 'The page has no button', 'The button is hidden', 'The button was clicked too early'], 0, 'Mostly it is a typo, here for `button`.', { code: live('<p></p>', 'buton.remove()'), error: 'Name not found' }),
    mc('What happens with `title.textcontent = "Hi"`?', ['No error, and the page stays as it is', 'An error', 'The title says "Hi"', 'The title disappears'], 0, 'The element gets a property called `textcontent`, and nobody ever looks at it.', shows(live('<h1>Old</h1>', 'const title = document.querySelector("h1")\ntitle.textcontent = "Hi"'), text('h1', 'Old'))),
    mc('You click, and nothing happens. What do you find out with `console.log("clicked")` as the first line of the function?', ['Whether the function runs at all', 'Which color the button has', 'How to spell the event', 'Whether the page has an id'], 0, 'If the note never shows up, the trouble is before the function: at the selector, or at the listener.'),
    mc('`const lives = 3`, and later `lives = lives - 1`. What happens?', ['An error, because a `const` can\'t change', '`lives` is 2', '`lives` stays 3, without an error', '`lives` becomes `undefined`'], 0, 'Use `let` for whatever changes.', { code: live('<p></p>', 'const lives = 3\nlives = lives - 1'), error: 'const' }),
    mc('A script stops with an error in line 5. What about lines 6 to 10?', ['They don\'t run', 'They run as usual', 'They run twice', 'They run before line 5'], 0, 'That\'s why one small typo can make a whole page silent.', { code: live('<p>a</p>', 'nobody()\ndocument.querySelector("p").textContent = "b"'), error: 'Name not found' }),
    mc('Two elements have the same id. Which one does `querySelector("#box")` find?', ['Only the first', 'Only the second', 'Both', 'None, there is an error'], 0, 'An id is meant for one single element. For several, use a class.', shows(live('<p id="box">a</p>\n<p id="box">b</p>', 'document.querySelector("#box").textContent = "x"'), text('p:last-of-type', 'b'))),
    mc('`TypeError: Cannot set properties of null`. Where do you look first?', ['At the text in `querySelector(…)`', 'At the colors in the CSS', 'At the last line of the page', 'At the title of the page'], 0, '`null` means that nothing was found. Mostly the `#` is missing, or the id is written differently.', { code: live('<p></p>', 'document.querySelector("#no").textContent = "x"'), error: 'Element not found' }),
    qShort('How is the event for a click written? Write only the word between the quotes.', 'click', 'In small letters. For JavaScript, `Click` would be something else.', shows(live('<button>x</button>\n<p></p>', 'document.querySelector("button").addEventListener("click", () => {\n  document.querySelector("p").textContent = "yes"\n})'), after([click('button')], text('p', 'yes')))),
  ],
})
