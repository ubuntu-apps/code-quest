// Pages from data: One place for the truth. State, draw(), change then draw, derived values.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const CART = '<p>Apples: <b id="many"></b></p>\n<p>Price: <b id="price"></b></p>\n<button id="less">−</button>\n<button id="more">+</button>'
const DRAW = 'function draw() {\n  document.querySelector("#many").textContent = many\n  document.querySelector("#price").textContent = `$${many * 2}`\n  document.querySelector("#less").disabled = many === 0\n}'
const MORE = listen('#more', 'many = many + 1\ndraw()')
const LESS = listen('#less', 'many = many - 1\ndraw()')

export default makeTopic({
  id: 'one_truth',
  title: 'One place for the truth',
  paragraphs: [
    'In larger pages, many mistakes come from this: the same thing is stored in several places, and one of them is forgotten. The way out is simple, and all big frameworks do it:',
    '**1. The truth is in variables.** They are called the **state**: `let many = 0`.',
    '**2. One function, `draw()`, makes the whole page from it.** It looks at the state, and sets everything that depends on it.',
    code(...DRAW.split('\n')),
    '**3. Every event does the same:** change the state, then call `draw()`.',
    code(...MORE.split('\n')),
    '**Never read the page to find something out.** `Number(output.textContent)` is a trap: the page is only a picture of the state.',
    '**Don\'t store what you can work out.** The price is `many * 2`. If it had a variable of its own, you could forget to change it.',
    '**And at the start,** call `draw()` once. Then the HTML doesn\'t even need the first values.',
  ],
  sandboxCode: live(CART, script('let many = 1', DRAW, MORE, LESS, 'draw()')),
  sandboxSnippets: [
    snippet('Two switches, one text', live('<button id="sun">Sun</button>\n<button id="warm">Warm</button>\n<p id="info"></p>', script('const state = { sun: true, warm: false }', 'function draw() {\n  const good = state.sun && state.warm\n  document.querySelector("#info").textContent = good ? "To the beach!" : "Stay at home"\n}', listen('#sun', 'state.sun = !state.sun\ndraw()'), listen('#warm', 'state.warm = !state.warm\ndraw()'), 'draw()'))),
  ],
  readMore: MDN('Learn_web_development/Core/Frameworks_libraries/Main_features', 'MDN: What frameworks do'),
  challenges: [
    task('easy', 'Draw it', {
      prompt: 'The events are ready. Write `draw()`: `#many` shows the number, and `#price` the price, at $2 each, such as `$6`.',
      ...both(CART, script('let many = 1', 'function draw() {\n  \n}', MORE, LESS, 'draw()'), script('let many = 1', 'function draw() {\n  document.querySelector("#many").textContent = many\n  document.querySelector("#price").textContent = `$${many * 2}`\n}', MORE, LESS, 'draw()')),
      hint: 'Two lines, both from `many`.',
      tests: [['At the start', text('#price', '$2')], ['Three', after(clicks('#more', 2), text('#many', '3'))], ['Their price', after(clicks('#more', 2), text('#price', '$6'))], ['Fewer', after([click('#less')], text('#price', '$0'))]],
    }),
    task('easy', 'Not below zero', {
      prompt: 'At 0, the button `#less` should be disabled, and from 1 on free again. That\'s only one more line, in the right place.',
      ...both(CART, script('let many = 1', DRAW.replace('\n  document.querySelector("#less").disabled = many === 0', ''), MORE, LESS, 'draw()'), script('let many = 1', DRAW, MORE, LESS, 'draw()')),
      hint: 'In `draw()`: `….disabled = many === 0`. Then it is right after every event.',
      tests: [['Free at 1', count('#less[disabled]', 0)], ['Locked at 0', after([click('#less')], exists('#less[disabled]'))], ['Free again', after([click('#less'), click('#more')], count('#less[disabled]', 0))]],
    }),
    task('easy', 'Forgotten', {
      prompt: 'One of the buttons changes the state, but nothing happens on the page until somebody clicks on another one. Repair it.',
      ...both(`${CART}\n<button id="none">None</button>`, script('let many = 3', DRAW, MORE, LESS, listen('#none', 'many = 0'), 'draw()'), script('let many = 3', DRAW, MORE, LESS, listen('#none', 'many = 0\ndraw()'), 'draw()')),
      hint: 'Change the state, then `draw()`. Always both.',
      tests: [['None', after([click('#none')], text('#many', '0'))], ['The price, too', after([click('#none')], text('#price', '$0'))], ['One more', after([click('#none'), click('#more')], text('#many', '1'))]],
    }),
    task('medium', 'The page isn\'t a notebook', {
      prompt: 'This counter reads its number from the page. So it breaks as soon as the text is `Likes: 3`. Rewrite it: a variable `likes`, a function `draw()`, and the text `Likes: 0` at the start.',
      ...both('<button id="like">0</button>', listen('#like', 'const button = document.querySelector("#like")\nbutton.textContent = Number(button.textContent) + 1'), script('let likes = 0', 'function draw() {\n  document.querySelector("#like").textContent = `Likes: ${likes}`\n}', listen('#like', 'likes = likes + 1\ndraw()'), 'draw()')),
      hint: 'The number is in `likes`. The page only shows it.',
      tests: [['At the start', text('#like', 'Likes: 0')], ['Three', after(clicks('#like', 3), text('#like', 'Likes: 3'))]],
    }),
    task('medium', 'Which one is open?', {
      prompt: 'Three tabs, and one number in the state: `open`. Write `draw()` so that only the part with this number can be seen, and only its button has the class `on`.',
      ...both('<button class="tab">One</button>\n<button class="tab">Two</button>\n<button class="tab">Three</button>\n<p class="part">The first part</p>\n<p class="part">The second part</p>\n<p class="part">The third part</p>', script('const tabs = [...document.querySelectorAll(".tab")]\nconst parts = [...document.querySelectorAll(".part")]\nlet open = 0', 'function draw() {\n  \n}', 'tabs.forEach((tab, i) => {\n  tab.addEventListener("click", () => {\n    open = i\n    draw()\n  })\n})', 'draw()'), script('const tabs = [...document.querySelectorAll(".tab")]\nconst parts = [...document.querySelectorAll(".part")]\nlet open = 0', 'function draw() {\n  tabs.forEach((tab, i) => tab.classList.toggle("on", i === open))\n  parts.forEach((part, i) => {\n    part.hidden = i !== open\n  })\n}', 'tabs.forEach((tab, i) => {\n  tab.addEventListener("click", () => {\n    open = i\n    draw()\n  })\n})', 'draw()'), '.on {\n  background-color: gold;\n}'),
      hint: '`forEach((tab, i) => …)`, and compare `i === open`. You don\'t need to know which one was open before.',
      tests: [['The first part', shown('.part:nth-of-type(1)')], ['The others are hidden', count('.part:not([hidden])', 1)], ['The third', after([click('.tab:nth-of-type(3)')], shown('.part:nth-of-type(3)'))], ['Its button', after([click('.tab:nth-of-type(3)')], exists('.tab:nth-of-type(3).on'))], ['Only one is on', after([click('.tab:nth-of-type(3)'), click('.tab:nth-of-type(2)')], count('.on', 1))]],
    }),
    task('medium', 'One thing too many', {
      prompt: 'In this state, `total` is stored as well, and somebody has forgotten it in the button for tea. Remove `total` from the state, and work it out in `draw()`. Coffee costs $3, tea $2.',
      ...both('<button id="coffee">Coffee</button>\n<button id="tea">Tea</button>\n<button id="reset">Start again</button>\n<p id="info"></p>', script('const state = { coffee: 0, tea: 0, total: 0 }', 'function draw() {\n  document.querySelector("#info").textContent = `${state.coffee} coffee, ${state.tea} tea: $${state.total}`\n}', listen('#coffee', 'state.coffee += 1\nstate.total += 3\ndraw()'), listen('#tea', 'state.tea += 1\ndraw()'), listen('#reset', 'state.coffee = 0\nstate.tea = 0\ndraw()'), 'draw()'), script('const state = { coffee: 0, tea: 0 }', 'function draw() {\n  const total = state.coffee * 3 + state.tea * 2\n  document.querySelector("#info").textContent = `${state.coffee} coffee, ${state.tea} tea: $${total}`\n}', listen('#coffee', 'state.coffee += 1\ndraw()'), listen('#tea', 'state.tea += 1\ndraw()'), listen('#reset', 'state.coffee = 0\nstate.tea = 0\ndraw()'), 'draw()')),
      hint: '`const total = state.coffee * 3 + state.tea * 2`, in `draw()`.',
      tests: [['At the start', text('#info', '0 coffee, 0 tea: $0')], ['One of each', after([click('#coffee'), click('#tea')], text('#info', '1 coffee, 1 tea: $5'))], ['Start again', after([click('#coffee'), click('#reset')], text('#info', '0 coffee, 0 tea: $0'))]],
    }),
    task('hard', 'A list as the state', {
      prompt: 'The state is a list of names. Write everything: `draw()` shows each as an `li`, and `#many` how many there are. Sending the form adds one (without spaces at its ends, and not an empty one), and empties the field. `#clear` empties the list, and is disabled if there is nothing to clear. Two names are there at the start.',
      ...both('<form id="form">\n  <label>Name <input id="field"></label>\n  <button>Add</button>\n</form>\n<ul id="list"></ul>\n<p><b id="many"></b> guests</p>\n<button id="clear">Clear</button>', `let guests = ["Ada", "Bo"]\n${find({ field: '#field' })}\n`, script(`let guests = ["Ada", "Bo"]\n${find({ field: '#field' })}`, 'function draw() {\n  document.querySelector("#list").replaceChildren(...guests.map((guest) => {\n    const item = document.createElement("li")\n    item.textContent = guest\n    return item\n  }))\n  document.querySelector("#many").textContent = guests.length\n  document.querySelector("#clear").disabled = guests.length === 0\n}', listen('#form', 'event.preventDefault()\nconst guest = field.value.trim()\nif (guest === "") {\n  return\n}\nguests.push(guest)\nfield.value = ""\ndraw()', 'submit', 'event'), listen('#clear', 'guests = []\ndraw()'), 'draw()')),
      hint: 'The events only change `guests`, and call `draw()`. None of them touches `#list`.',
      tests: [['Two at the start', text('#many', '2')], ['A third', after([type('#field', ' Cid '), click('#form button')], text('#list li:nth-child(3)', 'Cid'))], ['Three', after([type('#field', 'Cid'), click('#form button')], text('#many', '3'))], ['Not an empty one', after([type('#field', '  '), click('#form button')], count('#list li', 2))], ['Cleared', after([click('#clear')], count('#list li', 0))], ['Nothing to clear', after([click('#clear')], exists('#clear[disabled]'))]],
    }),
    task('hard', 'Back again', {
      prompt: 'Because the whole truth is in one variable, going back is easy: before each change, keep the old state in the list `past`. `#undo` takes the last one out of it. Without a past, `#undo` is disabled. Add this to the drawing with three buttons.',
      ...both('<button class="sign">●</button>\n<button class="sign">▲</button>\n<button class="sign">■</button>\n<button id="undo">Undo</button>\n<p id="line"></p>', script('let line = ""\nconst past = []', 'function draw() {\n  document.querySelector("#line").textContent = line\n}', on('document', 'click', 'if (event.target.matches(".sign")) {\n  line = line + event.target.textContent\n  draw()\n}', 'event'), 'draw()'), script('let line = ""\nconst past = []', 'function draw() {\n  document.querySelector("#line").textContent = line\n  document.querySelector("#undo").disabled = past.length === 0\n}', on('document', 'click', 'if (event.target.matches(".sign")) {\n  past.push(line)\n  line = line + event.target.textContent\n  draw()\n}', 'event'), listen('#undo', 'line = past.pop()\ndraw()'), 'draw()'), '#line {\n  overflow-wrap: anywhere;\n}'),
      hint: '`past.push(line)` before the change, and `line = past.pop()` for going back.',
      tests: [['Nothing to undo', exists('#undo[disabled]')], ['Two signs', after([click('.sign:nth-of-type(1)'), click('.sign:nth-of-type(2)')], text('#line', '●▲'))], ['One back', after([click('.sign:nth-of-type(1)'), click('.sign:nth-of-type(2)'), click('#undo')], text('#line', '●'))], ['All the way', after([click('.sign:nth-of-type(1)'), click('.sign:nth-of-type(2)'), ...clicks('#undo', 2)], exists('#undo[disabled]'))], ['And on', after([click('.sign:nth-of-type(1)'), click('#undo'), click('.sign:nth-of-type(3)')], text('#line', '■'))]],
    }),
    task('expert', 'Undo and redo', {
      prompt: 'Now also forwards. The number `value` changes with `#add` (plus 1) and `#double` (times 2). `#undo` goes back, and `#redo` forwards again. After a **new** change, there is nothing to redo any more. Both buttons are disabled if they can\'t do anything. Write one function `change(next)` for all changes.',
      ...both('<p id="value"></p>\n<button id="add">+ 1</button>\n<button id="double">× 2</button>\n<button id="undo">Undo</button>\n<button id="redo">Redo</button>', 'let value = 1\nlet past = []\nlet future = []\n', script('let value = 1\nlet past = []\nlet future = []', 'function draw() {\n  document.querySelector("#value").textContent = value\n  document.querySelector("#undo").disabled = past.length === 0\n  document.querySelector("#redo").disabled = future.length === 0\n}', 'function change(next) {\n  past.push(value)\n  future = []\n  value = next\n  draw()\n}', listen('#add', 'change(value + 1)'), listen('#double', 'change(value * 2)'), listen('#undo', 'future.push(value)\nvalue = past.pop()\ndraw()'), listen('#redo', 'past.push(value)\nvalue = future.pop()\ndraw()'), 'draw()')),
      hint: 'Undo: the value now goes to `future`, and the last one from `past` is the new value. Redo is the same, the other way round.',
      tests: [['At the start', text('#value', '1')], ['Changes', after([click('#add'), click('#double')], text('#value', '4'))], ['Back', after([click('#add'), click('#double'), click('#undo')], text('#value', '2'))], ['And forwards', after([click('#add'), click('#double'), ...clicks('#undo', 2), ...clicks('#redo', 2)], text('#value', '4'))], ['A new change', after([click('#add'), click('#undo'), click('#double')], exists('#redo[disabled]'))], ['Nothing to undo', exists('#undo[disabled]')], ['Redo is free', after([click('#add'), click('#undo')], count('#redo[disabled]', 0))]],
    }),
    task('expert', 'Three lamps', {
      prompt: 'Write the whole page: three buttons with the class `lamp`, a paragraph `#info` and a button `#all`. The whole truth is in one list, such as `[false, false, false]`.\n\n- a click on a lamp switches it. If it is on, it has the class `on` and `aria-pressed="true"`, otherwise `"false"`\n- `#info` says `0 of 3 on`, `1 of 3 on` …\n- `#all` says `All on`, or `All off` if all are on, and does just that',
      hint: 'In `draw()`, go through the lamps with `forEach((lamp, i) => …)`. For all: `lamps.every(Boolean)`.',
      solution: live('<button class="lamp">Kitchen</button>\n<button class="lamp">Hall</button>\n<button class="lamp">Garden</button>\n<p id="info"></p>\n<button id="all"></button>', script('const buttons = [...document.querySelectorAll(".lamp")]\nlet lamps = buttons.map(() => false)', 'function draw() {\n  buttons.forEach((button, i) => {\n    button.classList.toggle("on", lamps[i])\n    button.setAttribute("aria-pressed", lamps[i])\n  })\n  document.querySelector("#info").textContent = `${lamps.filter(Boolean).length} of ${lamps.length} on`\n  document.querySelector("#all").textContent = lamps.every(Boolean) ? "All off" : "All on"\n}', 'buttons.forEach((button, i) => {\n  button.addEventListener("click", () => {\n    lamps[i] = !lamps[i]\n    draw()\n  })\n})', listen('#all', 'const next = !lamps.every(Boolean)\nlamps = lamps.map(() => next)\ndraw()'), 'draw()'), '.on {\n  background-color: gold;\n}'),
      tests: [['Three lamps, all off', count('.lamp[aria-pressed="false"]', 3)], ['None is on', text('#info', '0 of 3 on')], ['One', after([click('.lamp')], text('#info', '1 of 3 on'))], ['It is marked', after([click('.lamp')], count('.lamp.on[aria-pressed="true"]', 1))], ['Off again', after(clicks('.lamp', 2), text('#info', '0 of 3 on'))], ['All on', after([click('.lamp'), click('#all')], text('#info', '3 of 3 on'))], ['The button', after([click('#all')], text('#all', 'All off'))], ['All off', after(clicks('#all', 2), text('#info', '0 of 3 on'))]],
    }),
  ],
  questions: [
    mc('What is the state of a page?', ['The variables from which everything is drawn', 'The country of the reader', 'Whether the page is loaded', 'The HTML file'], 0, 'It is the one place where the truth is.'),
    mc('What does each event do in this pattern?', ['Change the state, then call `draw()`', 'Change the page directly', 'Only call `draw()`', 'Load the page again'], 0, 'So the page always fits the state.'),
    mc('Why is `Number(output.textContent)` a trap?', ['It breaks as soon as the text looks a little different', 'It is slow', '`Number` can\'t read texts', 'It gives a text'], 0, 'The page is a picture of the state, and not the state.'),
    mc('The price is 2 times the number. Where do you store it?', ['Nowhere, it is worked out in `draw()`', 'In the state', 'In a `data-` note', 'In the HTML'], 0, 'What you can work out can\'t be forgotten.'),
    mc('What is good about `draw()` setting **everything**?', ['It doesn\'t matter which event came before', 'It is shorter', 'It only runs once', 'The page needs no CSS'], 0, 'You never have to think about "what was it before?".'),
    mc('The page is empty until the first click. What is missing?', ['`draw()` at the end of the script', 'A listener', 'A second state', 'An `if`'], 0, 'Somebody has to draw it for the first time.'),
    mc('How does undo work with a state in one variable?', ['Keep the old values in a list, and take the last one back', 'With `Ctrl+Z` in the browser', 'Do the opposite of each event', 'It isn\'t possible'], 0, 'The opposite would be hard to find for many events.'),
    mc('What does `[true, false, true].filter(Boolean).length` give?', ['2', '3', '1', '`true`'], 0, 'Only the true ones are left.', does('<p></p>', 'document.querySelector("p").textContent = [true, false, true].filter(Boolean).length', text('p', '2'))),
    qShort('What are the variables called from which the page is drawn?', ['state', 'the state'], 'Change it, then draw.'),
  ],
})
