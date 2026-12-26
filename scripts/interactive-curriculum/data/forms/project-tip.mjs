// Forms side quest (easy): Split the bill. Sum, tip, people, rounding, several bills.
import { after, click, clicks, count, exists, live, makeProject, mc, press, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const PAGE = '<form id="form">\n  <label>Bill <input id="bill" type="number" min="0" step="0.01"></label>\n  <label>Tip in percent <input id="tip" type="number" min="0" value="10"></label>\n  <label>People <input id="people" type="number" min="1" value="2"></label>\n</form>\n<p id="info"></p>'
const PARTS = find({ form: '#form', bill: '#bill', tip: '#tip', people: '#people', info: '#info' })
const UPDATE = 'function update() {\n  const total = bill.value * (1 + tip.value / 100)\n  const each = total / people.value\n  info.textContent = Number.isFinite(each) && each > 0 ? `$${each.toFixed(2)} each` : ""\n}'
const START = 'form.addEventListener("input", update)'

export default makeProject('easy', {
  id: 'proj_bill',
  title: 'Split the bill',
  paragraphs: [
    'Four friends in a restaurant, and one bill. Who pays how much? Build the page that everybody passes around at the end of the evening:',
    '- the bill, the tip and the number of people\n- what each one pays, while you are typing\n- buttons for the usual tips\n- a round sum, if nobody has any coins',
    '**From percent to a number.** 10 percent more is the same as times 1.1: `bill * (1 + tip / 100)`.',
    '**One function reckons everything.** Whichever field changes, `update()` reads all of them again.',
  ],
  sandboxCode: live(PAGE, script(PARTS, UPDATE, START)),
  sandboxSnippets: [
    snippet('Just the total', live('<label>Bill <input id="bill" type="number"></label>\n<p id="info"></p>', script(find({ bill: '#bill', info: '#info' }), on('bill', 'input', 'info.textContent = `With 10 percent: $${(bill.value * 1.1).toFixed(2)}`')))),
  ],
  challenges: [
    task('easy', 'With the tip', {
      prompt: 'While somebody types, `#info` shows the bill with the tip: `$55.00 in all`.',
      ...both(PAGE, `${PARTS}\n`, script(PARTS, on('form', 'input', 'const total = bill.value * (1 + tip.value / 100)\ninfo.textContent = `$${total.toFixed(2)} in all`'))),
      hint: '`bill.value * (1 + tip.value / 100)`, and `toFixed(2)` for two digits.',
      tests: [['50 with 10 percent', after([type('#bill', '50')], text('#info', '$55.00 in all'))], ['With 20 percent', after([type('#bill', '50'), type('#tip', '20')], text('#info', '$60.00 in all'))]],
    }),
    task('easy', 'What does each one pay?', {
      prompt: 'Now divided by the number of people: `$27.50 each`. If there is no bill, or nobody is there, `#info` is empty.',
      ...both(PAGE, `${PARTS}\n`, script(PARTS, UPDATE, START)),
      hint: 'Divide the total by the people. `Number.isFinite(each)` is `false` if somebody divides by 0.',
      tests: [['Two people', after([type('#bill', '50')], text('#info', '$27.50 each'))], ['Four people', after([type('#bill', '50'), type('#people', '4')], text('#info', '$13.75 each'))], ['Nobody', after([type('#bill', '50'), type('#people', '0')], text('#info', ''))], ['No bill', after([type('#people', '4')], text('#info', ''))]],
    }),
    task('medium', 'The usual tips', {
      prompt: 'A click on a button in `#usual` writes its number into `#tip`, and the result is right at once.',
      ...both(`${PAGE}\n<div id="usual">\n  <button>10%</button>\n  <button>15%</button>\n  <button>20%</button>\n</div>`, script(PARTS, UPDATE, START) + '\n', script(PARTS, UPDATE, START, listen('#usual', 'if (event.target.matches("button")) {\n  tip.value = parseInt(event.target.textContent)\n  update()\n}', 'click', 'event'))),
      hint: '`parseInt("15%")` is 15. If the script changes a field, there is no `input` event. So call `update()`.',
      tests: [['20 percent', after([type('#bill', '50'), click('#usual button:nth-child(3)')], text('#info', '$30.00 each'))], ['It is in the field', after([click('#usual button:nth-child(2)')], exists('#tip[value="15"]'))]],
    }),
    task('medium', 'No coins', {
      prompt: 'If the box `#round` is ticked, each one pays a whole number of dollars, rounded up, and `#info` also says how much too much that is: `$28 each, $1.00 more for the waiter`. Without the box, it is as before.',
      ...both(`${PAGE.replace('</form>', '  <label><input id="round" type="checkbox"> No coins</label>\n</form>')}`, script(PARTS, UPDATE, START), script(`${PARTS}\nconst round = document.querySelector("#round")`, 'function update() {\n  const total = bill.value * (1 + tip.value / 100)\n  const each = total / people.value\n  if (!Number.isFinite(each) || each === 0) {\n    info.textContent = ""\n  } else if (round.checked) {\n    const whole = Math.ceil(each)\n    const more = whole * people.value - total\n    info.textContent = `$${whole} each, $${more.toFixed(2)} more for the waiter`\n  } else {\n    info.textContent = `$${each.toFixed(2)} each`\n  }\n}', START)),
      hint: '`Math.ceil(each)` rounds up. Too much is: what all of them pay together, minus the total.',
      tests: [['Rounded', after([type('#bill', '50'), click('#round')], text('#info', '$28 each, $1.00 more for the waiter'))], ['Without the box', after([type('#bill', '50')], text('#info', '$27.50 each'))], ['And back', after([type('#bill', '50'), click('#round'), click('#round')], text('#info', '$27.50 each'))]],
    }),
    task('hard', 'Everybody for themselves', {
      prompt: 'Not everybody has eaten the same. Each click on `#add` adds a line to `#guests` with a field for the name (class `name`) and one for the amount (class `amount`). `#total` always shows the sum of all the amounts **with** the tip: `$33.00`.',
      ...both('<label>Tip in percent <input id="tip" type="number" value="10"></label>\n<div id="guests"></div>\n<button id="add">One more</button>\n<p id="total">$0.00</p>', `${find({ tip: '#tip', guests: '#guests', output: '#total' })}\n`, script(find({ tip: '#tip', guests: '#guests', output: '#total' }), 'function update() {\n  let sum = 0\n  for (const amount of guests.querySelectorAll(".amount")) {\n    sum += Number(amount.value)\n  }\n  output.textContent = `$${(sum * (1 + tip.value / 100)).toFixed(2)}`\n}', listen('#add', 'const line = document.createElement("p")\nline.innerHTML = \'<input class="name" aria-label="Name"> <input class="amount" type="number" aria-label="Amount">\'\nguests.append(line)'), 'document.addEventListener("input", update)')),
      hint: 'Go through all the `.amount` fields, and add them up. One listener for `input` on `document` hears the new fields as well.',
      tests: [['Two fields', after([click('#add')], count('#guests .name, #guests .amount', 2))], ['Two guests', after([click('#add'), type('#guests :nth-child(1) .amount', '10'), click('#add'), type('#guests :nth-child(2) .amount', '20')], text('#total', '$33.00'))], ['Another tip', after([click('#add'), type('.amount', '10'), type('#tip', '50')], text('#total', '$15.00'))], ['An empty one doesn\'t matter', after([...clicks('#add', 2), type('.amount', '10')], text('#total', '$11.00'))]],
    }),
    task('expert', 'Who owes whom?', {
      prompt: 'Three friends have each paid something on a trip. `#list` shows for each one, in an `li`, what is left: `Ann gets $20.00`, `Bob pays $10.00`, or `Cid is even`. Everybody should have paid the same in the end. It is right while somebody types, and also at the start.',
      ...both('<label>Ann <input class="paid" data-name="Ann" type="number" value="0"></label>\n<label>Bob <input class="paid" data-name="Bob" type="number" value="0"></label>\n<label>Cid <input class="paid" data-name="Cid" type="number" value="0"></label>\n<ul id="list"></ul>', 'const fields = [...document.querySelectorAll(".paid")]\n', 'const fields = [...document.querySelectorAll(".paid")]\n\nfunction update() {\n  const sum = fields.reduce((total, field) => total + Number(field.value), 0)\n  const share = sum / fields.length\n  document.querySelector("#list").replaceChildren(...fields.map((field) => {\n    const rest = field.value - share\n    const item = document.createElement("li")\n    if (Math.abs(rest) < 0.005) {\n      item.textContent = `${field.dataset.name} is even`\n    } else {\n      item.textContent = `${field.dataset.name} ${rest > 0 ? "gets" : "pays"} $${Math.abs(rest).toFixed(2)}`\n    }\n    return item\n  }))\n}\n\ndocument.addEventListener("input", update)\nupdate()'),
      hint: 'The share is the sum divided by three. Whoever has paid more gets the difference back. `Math.abs(rest)` takes the minus away.',
      tests: [['Everybody is even at the start', text('#list li', 'Ann is even')], ['Ann gets something', after([type('[data-name="Ann"]', '30')], text('#list li:nth-child(1)', 'Ann gets $20.00'))], ['Bob pays', after([type('[data-name="Ann"]', '30')], text('#list li:nth-child(2)', 'Bob pays $10.00'))], ['All the same', after([type('[data-name="Ann"]', '30'), type('[data-name="Bob"]', '30'), type('[data-name="Cid"]', '30')], text('#list li:nth-child(3)', 'Cid is even'))], ['Three lines', after([type('[data-name="Ann"]', '30')], count('#list li', 3))]],
    }),
  ],
  questions: [
    mc('What is 20 percent more?', ['Times 1.2', 'Plus 20', 'Times 20', 'Times 0.2'], 0, 'The whole, 1, and 0.2 more.', gives('(50 * 1.2).toFixed(2)', '60.00')),
    mc('What does `parseInt("15%")` give?', ['15', '`NaN`', 'The text 15%', '0.15'], 0, 'It reads the number at the start, and stops at the first other sign.', gives('parseInt("15%")', '15')),
    mc('Why does the script call `update()` after it has changed `tip.value`?', ['A script\'s change sends no `input` event', '`tip.value` is only a text', 'To empty the field', 'To be polite'], 0, 'Only people send `input`.'),
    mc('What does `Math.abs(-7)` give?', ['7', '-7', '0', '49'], 0, 'The number without its minus.', gives('Math.abs(-7)', '7')),
    mc('Why should `toFixed` come last?', ['It gives a text, and only for showing', 'It is slow', 'It only works once', 'It rounds up'], 0, 'With a text, `+` would glue things together.'),
    qShort('Which function rounds a number up to the next whole one? Write only its name, without `Math`.', ['ceil', 'Math.ceil'], 'From "ceiling".'),
  ],
})
