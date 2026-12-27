// Finding: Switches. disabled, checked, hidden, open, selectedIndex, required: properties that are true or false.
import { after, attribute, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const RULES = '<label><input type="checkbox" id="rules"> I will be nice</label>\n<button id="enter" disabled>Come in</button>'
const RULES_JS = script(find({ rules: '#rules', enter: '#enter' }), on('rules', 'change', 'enter.disabled = !rules.checked'))
const GIFT = '<label><input type="checkbox" id="gift"> It is a present</label>\n<p id="card" hidden>\n  <label for="text">Write on the card</label>\n  <input id="text">\n</p>'
const DETAILS = '<button id="all">Open all</button>\n<details>\n  <summary>Where are you?</summary>\n  <p>By the sea.</p>\n</details>\n<details>\n  <summary>When are you open?</summary>\n  <p>Always.</p>\n</details>'
const SIZE = '<p>\n  <label><input type="radio" name="size" value="small" checked> Small</label>\n  <label><input type="radio" name="size" value="large"> Large</label>\n</p>\n<p id="info">Your size: small</p>'
const PIZZA = '<label><input type="checkbox" class="topping" value="2"> Cheese, $2</label>\n<label><input type="checkbox" class="topping" value="3"> Ham, $3</label>\n<label><input type="checkbox" class="topping" value="1"> Olives, $1</label>\n<p id="price">$8</p>'

export default makeTopic({
  id: 'switches',
  title: 'Switches',
  paragraphs: [
    'A button is enabled or disabled. A box is ticked or not. A page is full of such switches, and in JavaScript each of them is `true` or `false`:',
    code(...RULES_JS.split('\n')),
    '**The most important ones:**',
    '- `button.disabled`: nobody can press it (this works for fields, too)\n- `box.checked`: the box is ticked\n- `element.hidden`: nobody sees it\n- `details.open`: the `details` is unfolded\n- `field.required`: a form can\'t be sent without it',
    '**No quotes.** `button.disabled = false` turns it on again. `button.disabled = "false"` turns it **off**, because a text that isn\'t empty counts as true.',
    '**In the HTML** such an attribute has no value: `<button disabled>`. It is there, or it isn\'t. So `disabled="false"` in the HTML also means disabled.',
    '**One follows the other.** `enter.disabled = !rules.checked` needs no `if`. Read it like this: "disabled, as long as it is not ticked".',
    '**Radio buttons** with the same `name` belong together, and one of them is on. `document.querySelector(\'input[name="size"]:checked\')` finds it, and its `value` says which one it is.',
    '**The event** for boxes and radio buttons is `change`.',
  ],
  sandboxCode: live(RULES, RULES_JS),
  sandboxSnippets: [
    snippet('Open all', live(DETAILS, listen('#all', 'for (const part of document.querySelectorAll("details")) {\n  part.open = true\n}'))),
    snippet('Small or large', live(SIZE, 'for (const radio of document.querySelectorAll(\'input[name="size"]\')) {\n  radio.addEventListener("change", () => {\n    const chosen = document.querySelector(\'input[name="size"]:checked\')\n    document.querySelector("#info").textContent = `Your size: ${chosen.value}`\n  })\n}')),
  ],
  readMore: MDN('Web/API/HTMLInputElement/checked', 'MDN: checked'),
  challenges: [
    task('easy', 'I will be nice', {
      prompt: 'The button can only be pressed as long as the box is ticked.',
      ...both(RULES, script(find({ rules: '#rules', enter: '#enter' }), on('rules', 'change', '')), RULES_JS),
      hint: '`enter.disabled` should be the opposite of `rules.checked`.',
      tests: [['Disabled at first', exists('#enter:disabled')], ['A tick turns it on', after([click('#rules')], count('#enter:disabled', 0))], ['Without the tick, it is off again', after(clicks('#rules', 2), exists('#enter:disabled'))]],
    }),
    task('easy', 'Still disabled', {
      prompt: 'The kettle should be on after a click on `Fill with water`, but it stays disabled. Remove two characters.',
      ...both('<button id="fill">Fill with water</button>\n<button id="kettle" disabled>Boil</button>', script(find({ kettle: '#kettle' }), listen('#fill', 'kettle.disabled = "false"')), script(find({ kettle: '#kettle' }), listen('#fill', 'kettle.disabled = false'))),
      hint: '`"false"` is a text, and a text that isn\'t empty counts as true.',
      tests: [['It is off at first', exists('#kettle:disabled')], ['Water turns it on', after([click('#fill')], count('#kettle:disabled', 0))]],
    }),
    task('easy', 'Open all', {
      prompt: 'The button unfolds all the questions at once.',
      ...both(DETAILS, '', listen('#all', 'for (const part of document.querySelectorAll("details")) {\n  part.open = true\n}')),
      hint: 'Each `details` has the property `open`.',
      tests: [['They are closed at first', count('details[open]', 0)], ['Both are open', after([click('#all')], count('details[open]', 2))], ['They stay open', after(clicks('#all', 2), count('details[open]', 2))]],
    }),
    task('medium', 'It is a present', {
      prompt: 'The field for the card can only be seen as long as the box is ticked.',
      ...both(GIFT, '', script(find({ gift: '#gift', card: '#card' }), on('gift', 'change', 'card.hidden = !gift.checked'))),
      hint: 'The event is `change`, and `card.hidden` follows `gift.checked`.',
      tests: [['No card at first', hidden('#card')], ['A present has a card', after([click('#gift')], shown('#card'))], ['No present after all', after(clicks('#gift', 2), hidden('#card'))]],
    }),
    task('medium', 'Your size', {
      prompt: 'Whoever picks a size reads it in `#info`, such as `Your size: large`.',
      ...both(SIZE, '', 'for (const radio of document.querySelectorAll(\'input[name="size"]\')) {\n  radio.addEventListener("change", () => {\n    document.querySelector("#info").textContent = `Your size: ${radio.value}`\n  })\n}'),
      hint: 'Give each radio button a listener for `change`. The one that was picked is `radio`, and its `value` is the size.',
      tests: [['Large', after([click('[value="large"]')], text('#info', 'Your size: large'))], ['Small again', after([click('[value="large"]'), click('[value="small"]')], text('#info', 'Your size: small'))], ['It uses the value', codeHas('\\.value')]],
    }),
    task('medium', 'The same address', {
      prompt: 'Many people live where they get their mail. As long as the box is ticked, the second field is disabled, and says the same as the first one. Without the tick, it can be changed again.',
      ...both('<label for="home">Home</label>\n<input id="home" value="5 Sea Street">\n<label><input type="checkbox" id="same"> Same address for mail</label>\n<label for="mail">Mail</label>\n<input id="mail">', `${find({ home: '#home', same: '#same', mail: '#mail' })}\n`, script(find({ home: '#home', same: '#same', mail: '#mail' }), on('same', 'change', 'mail.disabled = same.checked\nif (same.checked) {\n  mail.value = home.value\n}'))),
      hint: '`mail.disabled = same.checked`. And if it is ticked, copy the `value`.',
      tests: [['The address is copied', after([click('#same')], exists('#mail[value="5 Sea Street"]'))], ['The field is disabled', after([click('#same')], exists('#mail:disabled'))], ['It copies what is there now', after([type('#home', '1 Hill Road'), click('#same')], exists('#mail[value="1 Hill Road"]'))], ['It can be changed again', after(clicks('#same', 2), count('#mail:disabled', 0))]],
    }),
    task('hard', 'The pizza', {
      prompt: 'A pizza costs $8, and each topping has its price in `value`. `#price` always shows the price of the pizza with all the toppings that are ticked.',
      ...both(PIZZA, 'const toppings = document.querySelectorAll(".topping")\n', script('const toppings = document.querySelectorAll(".topping")', 'function draw() {\n  let price = 8\n  for (const topping of toppings) {\n    if (topping.checked) {\n      price = price + Number(topping.value)\n    }\n  }\n  document.querySelector("#price").textContent = `$${price}`\n}', 'for (const topping of toppings) {\n  topping.addEventListener("change", draw)\n}')),
      hint: 'Don\'t add and subtract at each click. Start with 8 every time, and add up whatever is ticked.',
      tests: [['With cheese', after([click('.topping[value="2"]')], text('#price', '$10'))], ['With everything', after([click('.topping[value="2"]'), click('.topping[value="3"]'), click('.topping[value="1"]')], text('#price', '$14'))], ['Without the ham again', after([click('.topping[value="3"]'), click('.topping[value="1"]'), click('.topping[value="3"]')], text('#price', '$9'))]],
    }),
    task('hard', 'At most two', {
      prompt: 'You may pick two prizes, and not more. As soon as two boxes are ticked, the others are disabled. When you take a tick away, all of them work again.',
      ...both('<label><input type="checkbox"> A ball</label>\n<label><input type="checkbox"> A kite</label>\n<label><input type="checkbox"> A puzzle</label>\n<label><input type="checkbox"> A drum</label>', 'const boxes = document.querySelectorAll("input")\n', 'const boxes = document.querySelectorAll("input")\n\nfor (const box of boxes) {\n  box.addEventListener("change", () => {\n    const full = document.querySelectorAll("input:checked").length >= 2\n    for (const other of boxes) {\n      other.disabled = full && !other.checked\n    }\n  })\n}'),
      hint: '`document.querySelectorAll("input:checked").length` counts the ticks. A box is disabled if there are two **and** it isn\'t ticked itself.',
      tests: [['After one, all of them work', after([click('label:nth-of-type(1) input')], count('input:disabled', 0))], ['After two, two are off', after([click('label:nth-of-type(1) input'), click('label:nth-of-type(3) input')], count('input:disabled', 2))], ['Your own ticks still work', after([click('label:nth-of-type(1) input'), click('label:nth-of-type(3) input')], count('input:checked:disabled', 0))], ['You can change your mind', after([click('label:nth-of-type(1) input'), click('label:nth-of-type(3) input'), click('label:nth-of-type(1) input')], count('input:disabled', 0))]],
    }),
    task('expert', 'Some, all or none', {
      prompt: 'The box `#all` works in both directions:\n\n- a click on it ticks all the others, or none of them\n- it is ticked itself exactly when all the others are',
      ...both('<label><input type="checkbox" id="all"> Everything</label>\n<label><input type="checkbox" class="one"> Bread</label>\n<label><input type="checkbox" class="one"> Milk</label>\n<label><input type="checkbox" class="one"> Eggs</label>', 'const all = document.querySelector("#all")\nconst ones = document.querySelectorAll(".one")\n', script('const all = document.querySelector("#all")\nconst ones = document.querySelectorAll(".one")', on('all', 'change', 'for (const one of ones) {\n  one.checked = all.checked\n}'), 'for (const one of ones) {\n  one.addEventListener("change", () => {\n    all.checked = document.querySelectorAll(".one:checked").length === ones.length\n  })\n}')),
      hint: 'Two kinds of listeners: `#all` copies its `checked` to the others. Each of the others counts how many are ticked.',
      tests: [['All at once', after([click('#all')], count('.one:checked', 3))], ['None at once', after(clicks('#all', 2), count('.one:checked', 0))], ['One missing: not all', after([click('#all'), click('label:nth-of-type(3) .one')], count('#all:checked', 0))], ['The last one completes it', after([click('label:nth-of-type(2) .one'), click('label:nth-of-type(3) .one'), click('label:nth-of-type(4) .one')], exists('#all:checked'))]],
    }),
    task('expert', 'The alarm clock', {
      prompt: 'Write the whole page: a checkbox `#on`, a field `#time` with `type="time"`, a button `#save` and a paragraph `#info`. The first three have a label or a text.\n\n- without the tick, the field and the button are disabled, right from the start\n- with it, both work\n- the button writes `Alarm at 07:30` into `#info`, with the time from the field',
      hint: 'Start with `disabled` in the HTML. Two lines in the listener for `change` are enough.',
      solution: live('<label><input type="checkbox" id="on"> Wake me up</label>\n<label for="time">Time</label>\n<input type="time" id="time" disabled>\n<button id="save" disabled>Save</button>\n<p id="info"></p>', script(find({ on: '#on', time: '#time', save: '#save', info: '#info' }), on('on', 'change', 'time.disabled = !on.checked\nsave.disabled = !on.checked'), on('save', 'click', 'info.textContent = `Alarm at ${time.value}`'))),
      tests: [['The field is off at first', exists('#time[type="time"]:disabled')], ['So is the button', exists('#save:disabled')], ['The tick turns both on', after([click('#on')], count('#time:disabled, #save:disabled', 0))], ['Set the alarm', after([click('#on'), type('#time', '07:30'), click('#save')], text('#info', 'Alarm at 07:30'))], ['Off again', after(clicks('#on', 2), count('#time:disabled, #save:disabled', 2))]],
    }),
  ],
  questions: [
    mc('How do you turn a disabled button on?', ['`button.disabled = false`', '`button.disabled = "no"`', '`button.enabled()`', '`button.hidden = true`'], 0, 'Without quotes. Every text that isn\'t empty counts as true.', does('<button disabled>x</button>', 'document.querySelector("button").disabled = false', count(':disabled', 0))),
    mc('How do you know whether a checkbox is ticked?', ['`box.checked`', '`box.value`', '`box.ticked`', '`box.textContent`'], 0, 'It is `true` or `false`. The `value` is always the same, ticked or not.', gives('document.querySelector("input").checked', 'true', '<input type="checkbox" checked>')),
    mc('In the HTML there is `<button disabled="false">`. Can it be pressed?', ['No, because the attribute is there', 'Yes, because it says false', 'Only with the keyboard', 'Only once'], 0, 'For these attributes, only being there counts.', gives('document.querySelector("button").disabled', 'true', '<button disabled="false">x</button>')),
    mc('What does `card.hidden = !gift.checked` mean?', ['The card can be seen as long as the box is ticked', 'The card can be seen as long as the box isn\'t ticked', 'The card is always hidden', 'The box is hidden'], 0, 'Hidden, as long as it is not ticked.'),
    mc('Which event does a checkbox send when somebody ticks it?', ['`change`', '`check`', '`tick`', '`submit`'], 0, 'The same as a `select`.', does('<input type="checkbox"><p></p>', 'document.querySelector("input").addEventListener("change", () => {\n  document.querySelector("p").textContent = "yes"\n})', after([click('input')], text('p', 'yes')))),
    mc('Three radio buttons have the same `name`. How many of them can be on?', ['At most one', 'All three', 'Exactly two', 'As many as you like'], 0, 'As soon as one goes on, the others go off.', gives('document.querySelectorAll("input:checked").length', '1', '<input type="radio" name="a" checked><input type="radio" name="a" checked>')),
    mc('Which selector finds the radio button that is on?', ['`input:checked`', '`input.on`', '`input[on]`', '`input:active`'], 0, 'Then `value` says which one it is.', gives('document.querySelector("input:checked").value', 'b', '<input type="radio" name="x" value="a"><input type="radio" name="x" value="b" checked>')),
    mc('A total depends on five checkboxes. What is the safest way?', ['Work it out from the beginning at each change', 'Add at each tick, and subtract at each second tick', 'Ask the visitor', 'Work it out once when the page opens'], 0, 'Then nothing can add up wrong over time.'),
    qShort('Which property of a `details` element says whether it is unfolded? Write only its name.', 'open', 'As in `part.open = true`.', gives('document.querySelector("details").open', 'true', '<details open><summary>a</summary>b</details>')),
  ],
})
