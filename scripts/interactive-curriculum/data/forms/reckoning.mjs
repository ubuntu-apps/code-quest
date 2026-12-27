// Forms: Reckon with it. Numbers from fields, valueAsNumber, toFixed, NaN, sliders, converters, percent.
import { after, attribute, click, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const BILL = '<form id="form">\n  <label>Bill <input id="bill" type="number" min="0" step="0.01"></label>\n  <label>People <input id="people" type="number" min="1" value="1"></label>\n</form>\n<p id="info"></p>'
const PARTS = find({ form: '#form', bill: '#bill', people: '#people', info: '#info' })
const EACH = 'const each = bill.valueAsNumber / people.valueAsNumber\nif (Number.isFinite(each)) {\n  info.textContent = `$${each.toFixed(2)} each`\n} else {\n  info.textContent = ""\n}'
const TEMP = '<label>Celsius <input id="celsius" type="number"></label>\n<label>Fahrenheit <input id="fahrenheit" type="number"></label>'
const DEGREES = find({ celsius: '#celsius', fahrenheit: '#fahrenheit' })

export default makeTopic({
  id: 'reckoning',
  title: 'Reckon with it',
  paragraphs: [
    'Small calculators are among the most useful things on the web: split a bill, convert a unit, find out a price. The page reckons while somebody types:',
    code(...on('form', 'input', EACH).split('\n')),
    '**From text to number.** `value` is always a text. `Number(field.value)` makes a number of it, and `field.valueAsNumber` gives it to you right away.',
    '**The empty field.** `Number("")` is 0, but `valueAsNumber` of an empty field is `NaN`, "not a number". Every sum with `NaN` is `NaN` again. So ask first: `Number.isFinite(each)` is only `true` for a real number. It also catches a division by 0.',
    '**Two digits for money.** `each.toFixed(2)` gives a text with exactly two digits: `4.50`. Use it only to show the number, and go on reckoning with the number itself.',
    '**A little too much.** `0.1 + 0.2` gives `0.30000000000000004`. That\'s how computers store such numbers. `toFixed` hides it.',
    '**Rounding.** `Math.round` to the nearest, `Math.ceil` up, `Math.floor` down.',
    '**Always the same way:** read everything, reckon, show it. One function for all the fields, and one listener for `input` on the form.',
  ],
  sandboxCode: live(BILL, script(PARTS, on('form', 'input', EACH))),
  sandboxSnippets: [
    snippet('Celsius and Fahrenheit', live(TEMP, script(DEGREES, on('celsius', 'input', 'fahrenheit.value = Math.round(celsius.value * 9 / 5 + 32)'), on('fahrenheit', 'input', 'celsius.value = Math.round((fahrenheit.value - 32) * 5 / 9)')))),
    snippet('Strange numbers', live('<p>Look at the console.</p>', 'console.log(0.1 + 0.2)\nconsole.log((0.1 + 0.2).toFixed(2))\nconsole.log(Number(""), Number("12a"), 5 / 0)\nconsole.log(Number.isFinite(5 / 0))')),
  ],
  readMore: MDN('Web/API/HTMLInputElement', 'MDN: Input elements'),
  challenges: [
    task('easy', 'Glued together', {
      prompt: '2 and 3 give 23 here. Repair the sum.',
      ...both('<form id="form">\n  <input id="a" type="number" aria-label="First number">\n  <input id="b" type="number" aria-label="Second number">\n</form>\n<p id="info"></p>', script(find({ form: '#form', a: '#a', b: '#b', info: '#info' }), on('form', 'input', 'info.textContent = a.value + b.value')), script(find({ form: '#form', a: '#a', b: '#b', info: '#info' }), on('form', 'input', 'info.textContent = Number(a.value) + Number(b.value)'))),
      hint: 'With texts, `+` glues. Make numbers of both first.',
      tests: [['2 and 3', after([type('#a', '2'), type('#b', '3')], text('#info', '5'))], ['With a point', after([type('#a', '1.5'), type('#b', '1.5')], text('#info', '3'))]],
    }),
    task('easy', 'How big is the room?', {
      prompt: 'While somebody types, `#info` shows how many square feet there are: length times width, such as `120 square feet`.',
      ...both('<form id="form">\n  <label>Length <input id="long" type="number" value="0"></label>\n  <label>Width <input id="wide" type="number" value="0"></label>\n</form>\n<p id="info"></p>', `${find({ form: '#form', long: '#long', wide: '#wide', info: '#info' })}\n`, script(find({ form: '#form', long: '#long', wide: '#wide', info: '#info' }), on('form', 'input', 'info.textContent = `${long.value * wide.value} square feet`'))),
      hint: 'A `*` makes numbers of the texts by itself. One listener on the form is enough.',
      tests: [['12 by 10', after([type('#long', '12'), type('#wide', '10')], text('#info', '120 square feet'))], ['Changed', after([type('#long', '12'), type('#wide', '10'), type('#long', '5')], text('#info', '50 square feet'))]],
    }),
    task('easy', 'Two digits', {
      prompt: 'Three coffees at $2.60 cost $7.800000000000001 here. Show it like money: `$7.80`.',
      ...both('<label>Coffees <input id="many" type="number"></label>\n<p id="info"></p>', script(find({ many: '#many', info: '#info' }), on('many', 'input', 'info.textContent = `$${many.value * 2.6}`')), script(find({ many: '#many', info: '#info' }), on('many', 'input', 'info.textContent = `$${(many.value * 2.6).toFixed(2)}`'))),
      hint: '`(many.value * 2.6).toFixed(2)`, with parentheses around the sum.',
      tests: [['Three', after([type('#many', '3')], text('#info', '$7.80'))], ['Five', after([type('#many', '5')], text('#info', '$13.00'))]],
    }),
    task('medium', 'Not a number', {
      prompt: 'If a field is empty, this page says `$NaN each`, and with 0 people `$Infinity each`. In both cases, it should say nothing.',
      ...both(BILL, script(PARTS, on('form', 'input', 'const each = bill.valueAsNumber / people.valueAsNumber\ninfo.textContent = `$${each.toFixed(2)} each`')), script(PARTS, on('form', 'input', EACH))),
      hint: '`Number.isFinite(each)` is `false` for `NaN` and also for `Infinity`.',
      tests: [['Four people', after([type('#bill', '50'), type('#people', '4')], text('#info', '$12.50 each'))], ['No bill', after([type('#people', '4')], text('#info', ''))], ['Nobody', after([type('#bill', '50'), type('#people', '0')], text('#info', ''))], ['Deleted again', after([type('#bill', '50'), type('#bill', '')], text('#info', ''))]],
    }),
    task('medium', 'Both directions', {
      prompt: 'Whoever types into one field sees the other one change. Fahrenheit is Celsius times 9 / 5, plus 32. The other way round: minus 32, times 5 / 9. Round to whole numbers.',
      ...both(TEMP, `${DEGREES}\n`, script(DEGREES, on('celsius', 'input', 'fahrenheit.value = Math.round(celsius.value * 9 / 5 + 32)'), on('fahrenheit', 'input', 'celsius.value = Math.round((fahrenheit.value - 32) * 5 / 9)'))),
      hint: 'Two listeners. If a script changes a `value`, there is no `input` event, so they don\'t chase each other.',
      tests: [['Water boils', after([type('#celsius', '100')], exists('#fahrenheit[value="212"]'))], ['It freezes', after([type('#fahrenheit', '32')], exists('#celsius[value="0"]'))], ['A warm day', after([type('#celsius', '25')], exists('#fahrenheit[value="77"]'))]],
    }),
    task('medium', 'How much tip?', {
      prompt: 'The slider says how many percent of tip. `#info` always shows the tip and the total: `Tip $3.00, total $23.00`. And the label next to the slider, `#rate`, shows the number, such as `15%`.',
      ...both('<form id="form">\n  <label>Bill <input id="bill" type="number" value="20"></label>\n  <label>Tip <input id="slider" type="range" min="0" max="30" value="10"></label>\n  <span id="rate">10%</span>\n</form>\n<p id="info"></p>', `${find({ form: '#form', bill: '#bill', slider: '#slider', rate: '#rate', info: '#info' })}\n`, script(find({ form: '#form', bill: '#bill', slider: '#slider', rate: '#rate', info: '#info' }), 'function update() {\n  const amount = Number(bill.value)\n  const tip = amount * slider.value / 100\n  rate.textContent = `${slider.value}%`\n  info.textContent = `Tip $${tip.toFixed(2)}, total $${(amount + tip).toFixed(2)}`\n}', 'form.addEventListener("input", update)\nupdate()')),
      hint: 'The tip is `amount * slider.value / 100`. For the total, `amount` has to be a number, because of the `+`.',
      tests: [['15 percent', after([type('#slider', '15')], text('#info', 'Tip $3.00, total $23.00'))], ['The number', after([type('#slider', '15')], text('#rate', '15%'))], ['Another bill', after([type('#bill', '48.50')], text('#info', 'Tip $4.85, total $53.35'))], ['At the start', text('#info', 'Tip $2.00, total $22.00')]],
    }),
    task('hard', 'How many buses?', {
      prompt: 'Each bus has 50 seats and costs $300. `#info` says how many are needed and what each person pays, rounded **up** to whole dollars: `3 buses, $8 each`. One is called `1 bus`. Without people, it says nothing.',
      ...both('<label>People <input id="people" type="number" min="0"></label>\n<p id="info"></p>', `${find({ people: '#people', info: '#info' })}\n`, script(find({ people: '#people', info: '#info' }), on('people', 'input', 'const many = Number(people.value)\nif (many < 1) {\n  info.textContent = ""\n  return\n}\nconst buses = Math.ceil(many / 50)\nconst word = buses === 1 ? "bus" : "buses"\ninfo.textContent = `${buses} ${word}, $${Math.ceil(buses * 300 / many)} each`'))),
      hint: '`Math.ceil(120 / 50)` is 3: for the last 20, you need a whole bus.',
      tests: [['120 people', after([type('#people', '120')], text('#info', '3 buses, $8 each'))], ['Exactly 50', after([type('#people', '50')], text('#info', '1 bus, $6 each'))], ['One more', after([type('#people', '51')], text('#info', '2 buses, $12 each'))], ['Nobody', after([type('#people', '51'), type('#people', '')], text('#info', ''))]],
    }),
    task('hard', 'From this to that', {
      prompt: 'One amount, and two selects: from which unit, and to which. The table says how many meters each one is. `#info` shows the result, with at most two digits after the point: `5 mile = 8.05 km`.',
      ...both('<form id="form">\n  <input id="amount" type="number" value="1" aria-label="Amount">\n  <select id="from" aria-label="From">\n    <option>m</option>\n    <option>km</option>\n    <option>mile</option>\n    <option>foot</option>\n  </select>\n  <select id="to" aria-label="To">\n    <option>m</option>\n    <option>km</option>\n    <option>mile</option>\n    <option>foot</option>\n  </select>\n</form>\n<p id="info"></p>', `${find({ form: '#form', amount: '#amount', from: '#from', to: '#to', info: '#info' })}\nconst meters = { m: 1, km: 1000, mile: 1609.344, foot: 0.3048 }\n`, script(`${find({ form: '#form', amount: '#amount', from: '#from', to: '#to', info: '#info' })}\nconst meters = { m: 1, km: 1000, mile: 1609.344, foot: 0.3048 }`, on('form', 'input', 'const result = amount.value * meters[from.value] / meters[to.value]\ninfo.textContent = `${amount.value} ${from.value} = ${Math.round(result * 100) / 100} ${to.value}`'))),
      hint: 'First to meters, by multiplying, then to the other unit, by dividing. `Math.round(result * 100) / 100` rounds to two digits.',
      tests: [['Miles to km', after([type('#amount', '5'), type('#from', 'mile'), type('#to', 'km')], text('#info', '5 mile = 8.05 km'))], ['Feet to meters', after([type('#amount', '10'), type('#from', 'foot'), type('#to', 'm')], text('#info', '10 foot = 3.05 m'))], ['The same', after([type('#amount', '7')], text('#info', '7 m = 7 m'))]],
    }),
    task('expert', 'The calculator', {
      prompt: 'Two numbers and one sign. A click on a sign chooses it: it has the class `on`, and `+` is chosen at the start. `#info` always shows the result, rounded to at most three digits after the point. When dividing by 0, it says `Not possible`. An empty field counts as 0.',
      ...both('<input id="a" type="number" aria-label="First number">\n<span id="signs">\n  <button class="on">+</button>\n  <button>-</button>\n  <button>×</button>\n  <button>÷</button>\n</span>\n<input id="b" type="number" aria-label="Second number">\n<p id="info">0</p>', `${find({ a: '#a', b: '#b', signs: '#signs', info: '#info' })}\n`, script(`${find({ a: '#a', b: '#b', signs: '#signs', info: '#info' })}\nconst reckon = {\n  "+": (x, y) => x + y,\n  "-": (x, y) => x - y,\n  "×": (x, y) => x * y,\n  "÷": (x, y) => x / y,\n}`, 'function update() {\n  const sign = signs.querySelector(".on").textContent\n  const result = reckon[sign](Number(a.value), Number(b.value))\n  info.textContent = Number.isFinite(result) ? Math.round(result * 1000) / 1000 : "Not possible"\n}', on('signs', 'click', 'if (event.target.matches("button")) {\n  signs.querySelector(".on").classList.remove("on")\n  event.target.classList.add("on")\n  update()\n}', 'event'), 'a.addEventListener("input", update)\nb.addEventListener("input", update)'), '.on {\n  background-color: gold;\n}'),
      hint: 'An object with a small function for each sign: `reckon["+"] = (x, y) => x + y`. The chosen sign is the text of the button `.on`.',
      tests: [['Plus', after([type('#a', '7'), type('#b', '5')], text('#info', '12'))], ['Times', after([type('#a', '7'), type('#b', '5'), click('#signs button:nth-child(3)')], text('#info', '35'))], ['Divided', after([type('#a', '10'), type('#b', '3'), click('#signs button:nth-child(4)')], text('#info', '3.333'))], ['By 0', after([type('#a', '7'), click('#signs button:nth-child(4)')], text('#info', 'Not possible'))], ['No strange numbers', after([type('#a', '0.1'), type('#b', '0.2')], text('#info', '0.3'))], ['Only one sign', after([click('#signs button:nth-child(2)')], count('.on', 1))]],
    }),
    task('expert', 'The recipe for more', {
      prompt: 'Write the whole page: a recipe for 4 people. A number field `#people` (with a label, value 4), and a list `#recipe` with at least three `li`s. Each has a `span` with the class `amount`, whose note `data-for4` says how much it is for 4 people.\n\n- the amounts always fit the number of people, also at the start\n- rounded to one digit after the point, and `2` instead of `2.0`\n- if the field is empty or below 1, everything stays as it was\n- the buttons `#less` and `#more` change the number by 1, but not below 1',
      hint: 'If the script changes the `value`, there is no `input` event. So call your function yourself in both listeners. `Math.round(x * 10) / 10` rounds to one digit.',
      solution: live('<button id="less">Less</button>\n<label>People <input id="people" type="number" min="1" value="4"></label>\n<button id="more">More</button>\n<ul id="recipe">\n  <li><span class="amount" data-for4="500"></span> g flour</li>\n  <li><span class="amount" data-for4="3"></span> eggs</li>\n  <li><span class="amount" data-for4="0.5"></span> l milk</li>\n</ul>', script(find({ people: '#people' }), 'function update() {\n  const many = Number(people.value)\n  if (many < 1) {\n    return\n  }\n  for (const amount of document.querySelectorAll(".amount")) {\n    amount.textContent = Math.round(amount.dataset.for4 / 4 * many * 10) / 10\n  }\n}', 'function change(by) {\n  people.value = Math.max(1, Number(people.value) + by)\n  update()\n}', 'people.addEventListener("input", update)', listen('#less', 'change(-1)'), listen('#more', 'change(1)'), 'update()')),
      tests: [['Three amounts', exists('#recipe li:nth-child(3) .amount[data-for4]')], ['There is a label', exists('label')], ['Filled at the start', exists('.amount:not(:empty)')], ['One more', after([click('#more')], exists('#people[value="5"]'))], ['Not below 1', after([type('#people', '1'), click('#less')], exists('#people[value="1"]'))], ['The amounts come from the notes', codeHas('for4')], ['Rounded', codeHas('Math\\.round|toFixed')]],
    }),
  ],
  questions: [
    mc('Two number fields have 2 and 3. What is `a.value + b.value`?', ['`"23"`', '`5`', '`NaN`', '`6`'], 0, 'Two texts are glued together.', does('<input id="a" type="number" value="2"><input id="b" type="number" value="3"><p></p>', 'document.querySelector("p").textContent = document.querySelector("#a").value + document.querySelector("#b").value', text('p', '23'))),
    mc('What is `valueAsNumber` of an empty number field?', ['`NaN`', '`0`', '`null`', '`undefined`'], 0, '"Not a number". So ask before you reckon.', does('<input type="number"><p></p>', 'document.querySelector("p").textContent = document.querySelector("input").valueAsNumber', text('p', 'NaN'))),
    mc('What does `(4.5).toFixed(2)` give?', ['The text `4.50`', 'The number `4.5`', 'The text `4.5`', 'The number `5`'], 0, 'It is a text, only for showing.', gives('(4.5).toFixed(2)', '4.50')),
    mc('What does `Number.isFinite(5 / 0)` give?', ['`false`', '`true`', '`0`', 'An error'], 0, '5 / 0 is `Infinity`. JavaScript doesn\'t complain, so you have to ask.', gives('Number.isFinite(5 / 0)', 'false')),
    mc('What is `Math.ceil(2.1)`?', ['3', '2', '2.1', '21'], 0, 'Always up. `Math.floor` goes down.', gives('Math.ceil(2.1)', '3')),
    mc('Why does `0.1 + 0.2` give a little too much?', ['Computers can\'t store such numbers exactly', 'It is a mistake in the browser', 'Because of the point', 'It is a text'], 0, 'With `toFixed` or rounding, nobody notices.'),
    mc('A script writes into field B, and B has an `input` listener. Does it run?', ['No, only if a person types', 'Yes, always', 'Yes, but only once', 'Only for numbers'], 0, 'That\'s why two fields can change each other without an endless chase.'),
    mc('A bill of $80 with a 15% tip. Which sum gives the tip?', ['`80 * 15 / 100`', '`80 / 15`', '`80 + 15`', '`80 * 15`'], 0, 'That\'s $12.', gives('80 * 15 / 100', '12')),
    qShort('Which function makes a text with two digits after the point of a number? Write only its name.', 'toFixed', '`price.toFixed(2)`'),
  ],
})
