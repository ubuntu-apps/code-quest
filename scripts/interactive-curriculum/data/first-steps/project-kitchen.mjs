// First steps side quest (medium): A kitchen helper. Servings, cups and grams, a timer and a shopping list.
import { after, click, clicks, codeHas, count, exists, live, makeProject, mc, qShort, shows, snippet, task, text, type, wait } from '../_builders.mjs'
import { both, find, on, script } from '../_script.mjs'

const SERVE = '<label for="people">How many people?</label>\n<input id="people" type="number" value="2">\n<ul>\n  <li><span id="eggs">2</span> eggs</li>\n  <li><span id="milk">1</span> cups of milk</li>\n</ul>'
const SERVE_PARTS = find({ people: '#people', eggs: '#eggs', milk: '#milk' })
const HEAT = '<label for="fahrenheit">Oven in °F</label>\n<input id="fahrenheit" type="number">\n<p id="celsius"></p>'
const HEAT_PARTS = find({ input: '#fahrenheit', output: '#celsius' })
const TIMER = '<p id="time">5</p>\n<button id="start">Start</button>'
const TIMER_PARTS = find({ output: '#time', button: '#start' })
const TIMER_JS = script(`${TIMER_PARTS}\nlet seconds = 5`, on('button', 'click', 'button.disabled = true\nconst clock = setInterval(() => {\n  seconds = seconds - 1\n  output.textContent = seconds\n  if (seconds === 0) {\n    clearInterval(clock)\n    output.textContent = "Ready!"\n  }\n}, 1000)'))
const SHOP = '<label for="thing">What do you need?</label>\n<input id="thing">\n<button id="add">Add</button>\n<p id="list">Nothing yet</p>'
const SHOP_PARTS = find({ input: '#thing', button: '#add', list: '#list' })
const COOK = '<p id="step"></p>\n<button id="back">Back</button>\n<button id="next">Next</button>'
const COOK_START = `${find({ step: '#step', back: '#back', next: '#next' })}\nconst steps = ["Mix everything.", "Heat the pan.", "Fry until golden."]\nlet index = 0`
const COOK_DRAW = 'function draw() {\n  step.textContent = `${index + 1}. ${steps[index]}`\n  back.disabled = index === 0\n  next.disabled = index === steps.length - 1\n}'
const add = (what) => [type('#thing', what), click('#add')]

export default makeProject('medium', {
  id: 'proj_kitchen',
  title: 'The kitchen helper',
  paragraphs: [
    'A recipe on paper is for four people, and you are three. Its oven speaks Fahrenheit, and yours Celsius. A page can do the arithmetic, while your hands are full of dough:',
    '- it works out how much you need\n- it converts the heat of the oven\n- it counts down until the eggs are ready\n- it remembers the shopping\n- it shows one step at a time',
    '**The clock.** `setInterval(…, 1000)` calls a function every second. Keep what it gives you, because `clearInterval(clock)` needs it to stop.',
    'When a check waits for some seconds, the clock of the page is moved forward. So you don\'t have to wait.',
  ],
  sandboxCode: live(TIMER, TIMER_JS),
  sandboxSnippets: [
    snippet('Steps', live(COOK, script(COOK_START, COOK_DRAW, on('back', 'click', 'index = index - 1\ndraw()'), on('next', 'click', 'index = index + 1\ndraw()'), 'draw()'))),
    snippet('Oven', live(HEAT, script(HEAT_PARTS, on('input', 'input', 'output.textContent = `${Math.round((Number(input.value) - 32) / 1.8)} °C`')))),
  ],
  challenges: [
    task('easy', 'For how many?', {
      prompt: 'Each person needs 1 egg and half a cup of milk. Whenever somebody changes the number of people, `#eggs` and `#milk` change, too.',
      ...both(SERVE, `${SERVE_PARTS}\n`, script(SERVE_PARTS, on('people', 'input', 'eggs.textContent = Number(people.value)\nmilk.textContent = Number(people.value) / 2'))),
      hint: 'Listen to `input` on the field. The milk is `Number(people.value) / 2`.',
      tests: [['Six people need 6 eggs', after([type('#people', '6')], text('#eggs', '6'))], ['And 3 cups of milk', after([type('#people', '6')], text('#milk', '3'))], ['Three people need 1.5 cups', after([type('#people', '3')], text('#milk', '1.5'))]],
    }),
    task('medium', 'The oven', {
      prompt: 'While somebody types the degrees in Fahrenheit, `#celsius` shows them in Celsius, rounded, such as `177 °C` for `350`. The formula: minus 32, and then divided by 1.8.\n\nIf the field is empty, the paragraph is empty, too.',
      ...both(HEAT, `${HEAT_PARTS}\n`, script(HEAT_PARTS, on('input', 'input', 'if (input.value === "") {\n  output.textContent = ""\n} else {\n  output.textContent = `${Math.round((Number(input.value) - 32) / 1.8)} °C`\n}'))),
      hint: 'Mind the parentheses: first subtract, and then divide. `Math.round` goes around everything.',
      tests: [['350 is 177', after([type('#fahrenheit', '350')], text('#celsius', '177 °C'))], ['212 is 100', after([type('#fahrenheit', '212')], text('#celsius', '100 °C'))], ['An empty field says nothing', after([type('#fahrenheit', '350'), type('#fahrenheit', '')], text('#celsius', ''))]],
    }),
    task('medium', 'The shopping list', {
      prompt: '`Add` puts a thing on the list, and `#list` shows them all, such as `milk, eggs`. After that the field is empty. An empty field adds nothing, and neither does something that is already there.',
      ...both(SHOP, `${SHOP_PARTS}\nconst things = []\n`, script(`${SHOP_PARTS}\nconst things = []`, on('button', 'click', 'const thing = input.value.trim()\nif (thing !== "" && !things.includes(thing)) {\n  things.push(thing)\n  list.textContent = things.join(", ")\n}\ninput.value = ""'))),
      hint: 'Two questions with `&&`: is it not `""`, and is it not yet in `things`? `!things.includes(thing)`.',
      tests: [['Two things', after([...add('milk'), ...add('eggs')], text('#list', 'milk, eggs'))], ['Nothing twice', after([...add('milk'), ...add('eggs'), ...add('milk')], text('#list', 'milk, eggs'))], ['An empty field adds nothing', after([...add('milk'), click('#add')], text('#list', 'milk'))], ['It stays empty at first', after([click('#add')], text('#list', 'Nothing yet'))], ['The field is empty', after(add('milk'), exists('#thing[value=""]'))]],
    }),
    task('hard', 'One step at a time', {
      prompt: '`#step` shows one step with its number, such as `1. Mix everything.` The buttons go back and forth. At the first step, `Back` is disabled, and at the last one, `Next` is. That\'s right from the start.',
      ...both(COOK, `${COOK_START}\n`, script(COOK_START, COOK_DRAW, on('back', 'click', 'index = index - 1\ndraw()'), on('next', 'click', 'index = index + 1\ndraw()'), 'draw()')),
      hint: 'In `draw()`: `back.disabled = index === 0`. The comparison is already `true` or `false`.',
      tests: [['It starts with step 1', text('#step', '1. Mix everything.')], ['You can\'t go back yet', exists('#back:disabled')], ['The second step', after([click('#next')], text('#step', '2. Heat the pan.'))], ['Now both buttons work', after([click('#next')], count(':disabled', 0))], ['The last step', after(clicks('#next', 2), text('#step', '3. Fry until golden.'))], ['Then you can\'t go on', after(clicks('#next', 2), exists('#next:disabled'))], ['But back again', after([...clicks('#next', 2), click('#back')], text('#step', '2. Heat the pan.'))]],
    }),
    task('hard', 'Five seconds', {
      prompt: 'A click on `Start` begins the countdown. Every second, `#time` is one less: 4, 3, 2, 1. Instead of 0 it says `Ready!`, and the clock stops. While it runs, nobody can start a second one, so disable the button.',
      ...both(TIMER, `${TIMER_PARTS}\nlet seconds = 5\n`, TIMER_JS),
      hint: 'Keep the clock: `const clock = setInterval(() => { … }, 1000)`. At 0, call `clearInterval(clock)`.',
      tests: [['It waits for the click', after([wait(3000)], text('#time', '5'))], ['After two seconds it says 3', after([click('#start'), wait(2100)], text('#time', '3'))], ['After five it is ready', after([click('#start'), wait(5100)], text('#time', 'Ready!'))], ['The clock has stopped', after([click('#start'), wait(8100)], text('#time', 'Ready!'))], ['Nobody can start it twice', after([click('#start'), wait(1100)], exists('#start:disabled'))]],
    }),
    task('expert', 'The egg timer', {
      prompt: 'Write the whole page: a field `#minutes` with a label, a button `#start` and a paragraph `#time`.\n\n- after a click, `#time` shows the time that is left, such as `3:00`, then `2:59`. The seconds always have two digits, such as `0:07`\n- at the end it says `Done!`, and stays like that\n- if the field is empty or 0, it says `How many minutes?`, and no clock starts',
      hint: 'Count in seconds: `left = Number(minutes.value) * 60`. Then the minutes are `Math.floor(left / 60)`, and the rest is `left % 60`. `String(rest).padStart(2, "0")` gives it two digits.',
      solution: live('<label for="minutes">Minutes</label>\n<input id="minutes" type="number">\n<button id="start">Start</button>\n<p id="time"></p>', script(`${find({ minutes: '#minutes', button: '#start', time: '#time' })}\nlet left = 0`, 'function draw() {\n  const rest = String(left % 60).padStart(2, "0")\n  time.textContent = `${Math.floor(left / 60)}:${rest}`\n}', on('button', 'click', 'left = Number(minutes.value) * 60\nif (left <= 0) {\n  time.textContent = "How many minutes?"\n  return\n}\nbutton.disabled = true\ndraw()\nconst clock = setInterval(() => {\n  left = left - 1\n  if (left === 0) {\n    clearInterval(clock)\n    button.disabled = false\n    time.textContent = "Done!"\n  } else {\n    draw()\n  }\n}, 1000)'))),
      tests: [['The field has a label', count('label', 1)], ['It starts with 3:00', after([type('#minutes', '3'), click('#start')], text('#time', '3:00'))], ['A second later, it is 2:59', after([type('#minutes', '3'), click('#start'), wait(1100)], text('#time', '2:59'))], ['The seconds have two digits', after([type('#minutes', '1'), click('#start'), wait(53100)], text('#time', '0:07'))], ['At the end it is done', after([type('#minutes', '1'), click('#start'), wait(60100)], text('#time', 'Done!'))], ['It stays done', after([type('#minutes', '1'), click('#start'), wait(65100)], text('#time', 'Done!'))], ['An empty field asks', after([click('#start'), wait(2100)], text('#time', 'How many minutes?'))]],
    }),
  ],
  questions: [
    mc('What does `setInterval(tick, 1000)` do?', ['It calls `tick` every second', 'It calls `tick` 1,000 times', 'It calls `tick` once, after a second', 'It stops `tick` for a second'], 0, '1,000 milliseconds are one second.', shows(live('<p></p>', 'setInterval(() => {\n  document.querySelector("p").textContent += "x"\n}, 1000)'), after([wait(3100)], text('p', 'xxx')))),
    mc('How does a clock from `setInterval` stop?', ['With `clearInterval(clock)`', 'By itself after a minute', 'With `clock = 0`', 'With `clock.stop()`'], 0, 'So keep in a variable what `setInterval` gives you.', shows(live('<p></p>', 'const clock = setInterval(() => {\n  document.querySelector("p").textContent += "x"\n  clearInterval(clock)\n}, 1000)'), after([wait(3100)], text('p', 'x')))),
    mc('125 seconds are left. What is `Math.floor(125 / 60)`?', ['`2`', '`2.08`', '`3`', '`5`'], 0, '`Math.floor` rounds down: two whole minutes.', shows(live('<p></p>', 'document.querySelector("p").textContent = Math.floor(125 / 60)'), text('p', '2'))),
    mc('And what is `125 % 60`?', ['`5`', '`2`', '`65`', '`0`'], 0, 'The remainder: 5 seconds are left over after two minutes.', shows(live('<p></p>', 'document.querySelector("p").textContent = 125 % 60'), text('p', '5'))),
    mc('Why does the timer disable its button while it runs?', ['Two clocks at once would count twice as fast', 'Buttons can only be used once', 'To save electricity', 'The label would disappear'], 0, 'Each click would start one more clock, and all of them change the same variable.'),
    qShort('What do you write to ask whether the array `things` has the text in `thing`?', 'things.includes(thing)', 'The answer is `true` or `false`.', shows(live('<p></p>', 'const things = ["milk"]\nconst thing = "milk"\ndocument.querySelector("p").textContent = things.includes(thing)'), text('p', 'true'))),
  ],
})
