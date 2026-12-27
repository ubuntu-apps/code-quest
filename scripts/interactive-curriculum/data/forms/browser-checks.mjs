// Forms: What the browser checks. required, type, min, pattern; checkValidity, validity, :user-invalid, invalid events.
import { after, attribute, click, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const SIGN = '<form id="form">\n  <label>Name <input name="name" required></label>\n  <label>Age <input name="age" type="number" min="16" max="99"></label>\n  <label>Email <input name="email" type="email"></label>\n  <button>Join</button>\n</form>\n<p id="info"></p>'
const PARTS = find({ form: '#form', info: '#info' })
const WELCOME = on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Welcome!"', 'event')

export default makeTopic({
  id: 'browser_checks',
  title: 'What the browser checks',
  paragraphs: [
    'A good part of the work is done by the browser, if the HTML tells it what is right. If something is wrong, `submit` doesn\'t come at all, and a message appears at the field:',
    code('<input name="name" required>', '<input name="age" type="number" min="16" max="99">', '<input name="email" type="email">', '<input name="zip" pattern="[0-9]{5}">'),
    '**In your `submit` listener,** everything is right already. You don\'t have to check it again.',
    '**Ask yourself.** `field.checkValidity()` gives `true` or `false`, without a message. The whole form can do that, too. `form.reportValidity()` also shows the messages.',
    '**What exactly is wrong?** `field.validity` knows it: `valueMissing`, `typeMismatch` (no email), `rangeUnderflow` (below `min`), `rangeOverflow`, `patternMismatch`, `tooShort`. The right one is `true`.',
    '**In CSS:** `:invalid` fits every field that is wrong, also right at the start. `:user-invalid` waits until somebody has been in the field.',
    '**`pattern`** has to fit the **whole** text. `[0-9]{5}` means: five digits, no more and no less.',
    '**An empty field is fine** for all of them, except for `required`.',
    '**It helps, but it doesn\'t protect.** Whoever wants to can get around it. So a real server checks everything once more.',
  ],
  sandboxCode: live(SIGN, script(PARTS, WELCOME), 'input:user-invalid {\n  border-color: firebrick;\n  background-color: mistyrose;\n}'),
  sandboxSnippets: [
    snippet('What exactly is wrong?', live('<label>Age <input id="age" type="number" min="16" required></label>', script(find({ age: '#age' }), on('age', 'input', 'console.log("right:", age.checkValidity())\nconsole.log("missing:", age.validity.valueMissing, "too small:", age.validity.rangeUnderflow)')))),
  ],
  readMore: MDN('Learn_web_development/Extensions/Forms/Form_validation', 'MDN: Form validation'),
  challenges: [
    task('easy', 'Not without a name', {
      prompt: 'At the moment, `Welcome!` also comes without a name. Change only the HTML: the name must be there.',
      starter: live(SIGN.replace(' required', ''), script(PARTS, WELCOME)),
      solution: live(SIGN, script(PARTS, WELCOME)),
      hint: 'The attribute `required`.',
      tests: [['Without a name, nothing', after([click('button')], text('#info', ''))], ['With a name', after([type('[name="name"]', 'Ada'), click('button')], text('#info', 'Welcome!'))]],
    }),
    task('easy', 'Five digits', {
      prompt: 'The zip code has to have exactly five digits, and it has to be there. Change only the HTML.',
      starter: live('<form id="form">\n  <label>Zip code <input name="zip"></label>\n  <button>Send</button>\n</form>\n<p id="info"></p>', script(PARTS, on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Sent"', 'event'))),
      solution: live('<form id="form">\n  <label>Zip code <input name="zip" pattern="[0-9]{5}" required></label>\n  <button>Send</button>\n</form>\n<p id="info"></p>', script(PARTS, on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Sent"', 'event'))),
      hint: '`pattern="[0-9]{5}"` alone allows an empty field.',
      tests: [['90210', after([type('[name="zip"]', '90210'), click('button')], text('#info', 'Sent'))], ['Too short', after([type('[name="zip"]', '902'), click('button')], text('#info', ''))], ['Letters', after([type('[name="zip"]', '9021a'), click('button')], text('#info', ''))], ['Empty', after([click('button')], text('#info', ''))]],
    }),
    task('easy', 'Ask the field', {
      prompt: 'While somebody types, `#info` says `Good` if the email is right, and `Not yet` if it isn\'t. The browser knows it.',
      ...both('<label>Email <input id="email" type="email" required></label>\n<p id="info"></p>', `${find({ email: '#email', info: '#info' })}\n`, script(find({ email: '#email', info: '#info' }), on('email', 'input', 'info.textContent = email.checkValidity() ? "Good" : "Not yet"'))),
      hint: '`email.checkValidity()` is `true` or `false`.',
      tests: [['Not yet', after([type('#email', 'ada@')], text('#info', 'Not yet'))], ['Good', after([type('#email', 'ada@example.com')], text('#info', 'Good'))], ['Empty again', after([type('#email', 'ada@example.com'), type('#email', '')], text('#info', 'Not yet'))]],
    }),
    task('medium', 'Only when it is right', {
      prompt: 'The button is disabled as long as the form isn\'t right, also at the start. Ask the whole form at each `input`.',
      ...both(SIGN, script(PARTS, WELCOME), script(`${PARTS}\nconst button = form.querySelector("button")`, WELCOME, 'function update() {\n  button.disabled = !form.checkValidity()\n}', 'form.addEventListener("input", update)\nupdate()')),
      hint: '`form.checkValidity()` asks all the fields. Write a function, and call it once at the start.',
      tests: [['At the start', exists('button[disabled]')], ['With a name', after([type('[name="name"]', 'Ada')], count('button[disabled]', 0))], ['Too young', after([type('[name="name"]', 'Ada'), type('[name="age"]', '7')], exists('button[disabled]'))], ['It still works', after([type('[name="name"]', 'Ada'), click('button')], text('#info', 'Welcome!'))]],
    }),
    task('medium', 'What exactly?', {
      prompt: 'Say what is wrong with the age, at each `input`:\n\n- nothing there: `How old are you?`\n- below 16: `You have to be 16`\n- above 99: `Really?`\n- otherwise: `Fine`',
      ...both('<label>Age <input id="age" type="number" min="16" max="99" required></label>\n<p id="info"></p>', `${find({ age: '#age', info: '#info' })}\n`, script(find({ age: '#age', info: '#info' }), on('age', 'input', 'if (age.validity.valueMissing) {\n  info.textContent = "How old are you?"\n} else if (age.validity.rangeUnderflow) {\n  info.textContent = "You have to be 16"\n} else if (age.validity.rangeOverflow) {\n  info.textContent = "Really?"\n} else {\n  info.textContent = "Fine"\n}'))),
      hint: '`age.validity` has `valueMissing`, `rangeUnderflow` (below `min`) and `rangeOverflow` (above `max`).',
      tests: [['Below', after([type('#age', '12')], text('#info', 'You have to be 16'))], ['Above', after([type('#age', '120')], text('#info', 'Really?'))], ['Nothing', after([type('#age', '12'), type('#age', '')], text('#info', 'How old are you?'))], ['Fine', after([type('#age', '16')], text('#info', 'Fine'))]],
    }),
    task('medium', 'How many are missing?', {
      prompt: '`#info` always says how many fields aren\'t right yet: `2 to go`, or `Ready`. Also at the start. Ask each `input` in the form.',
      ...both('<form id="form">\n  <label>Name <input name="name" required></label>\n  <label>Email <input name="email" type="email" required></label>\n  <label>Phone <input name="phone"></label>\n</form>\n<p id="info"></p>', `${PARTS}\n`, script(PARTS, 'function update() {\n  let wrong = 0\n  for (const field of form.querySelectorAll("input")) {\n    if (!field.checkValidity()) {\n      wrong = wrong + 1\n    }\n  }\n  info.textContent = wrong === 0 ? "Ready" : `${wrong} to go`\n}', 'form.addEventListener("input", update)\nupdate()')),
      hint: 'Count the fields for which `checkValidity()` is `false`. The CSS selector `input:invalid` finds them, too.',
      tests: [['At the start', text('#info', '2 to go')], ['One', after([type('[name="name"]', 'Ada')], text('#info', '1 to go'))], ['Half an email', after([type('[name="name"]', 'Ada'), type('[name="email"]', 'ada')], text('#info', '1 to go'))], ['Ready', after([type('[name="name"]', 'Ada'), type('[name="email"]', 'ada@example.com')], text('#info', 'Ready'))]],
    }),
    task('hard', 'To the first mistake', {
      prompt: 'The button isn\'t in the form this time. A click on `#check` puts the focus into the **first** field that isn\'t right, and `#info` shows the text of its label. If everything is right, `#info` says `All good`.',
      ...both('<form id="form">\n  <label for="name">Name</label>\n  <input id="name" required>\n  <label for="town">Town</label>\n  <input id="town" required minlength="2">\n</form>\n<button id="check">Check</button>\n<p id="info"></p>', `${PARTS}\n`, script(PARTS, listen('#check', 'const wrong = form.querySelector("input:invalid")\nif (!wrong) {\n  info.textContent = "All good"\n  return\n}\nwrong.focus()\ninfo.textContent = form.querySelector(`label[for="${wrong.id}"]`).textContent'))),
      hint: '`form.querySelector("input:invalid")` finds the first one that is wrong, or `null`.',
      tests: [['The name', after([click('#check')], text('#info', 'Name'))], ['It has the focus', after([click('#check')], exists('#name[data-cq-focus]'))], ['Then the town', after([type('#name', 'Ada'), click('#check')], exists('#town[data-cq-focus]'))], ['Everything', after([type('#name', 'Ada'), type('#town', 'Oslo'), click('#check')], text('#info', 'All good'))]],
    }),
    task('hard', 'From and to', {
      prompt: 'The second number must not be smaller than the first. The browser can check that if `min` of the second field always has the value of the first. Set it at each `input` in the first field.',
      ...both('<form id="form">\n  <label>From <input name="from" type="number" required></label>\n  <label>To <input name="to" type="number" required></label>\n  <button>Search</button>\n</form>\n<p id="info"></p>', script(PARTS, on('form', 'submit', 'event.preventDefault()\ninfo.textContent = `${form.elements.from.value} to ${form.elements.to.value}`', 'event')) + '\n', script(PARTS, on('form', 'submit', 'event.preventDefault()\ninfo.textContent = `${form.elements.from.value} to ${form.elements.to.value}`', 'event'), 'form.elements.from.addEventListener("input", () => {\n  form.elements.to.min = form.elements.from.value\n})')),
      hint: '`form.elements.to.min = form.elements.from.value`',
      tests: [['Right', after([type('[name="from"]', '10'), type('[name="to"]', '20'), click('button')], text('#info', '10 to 20'))], ['The wrong way round', after([type('[name="from"]', '20'), type('[name="to"]', '10'), click('button')], text('#info', ''))], ['Changed later', after([type('[name="from"]', '10'), type('[name="to"]', '20'), type('[name="from"]', '30'), click('button')], text('#info', ''))]],
    }),
    task('expert', 'All mistakes in one list', {
      prompt: 'After a click on `#check`, `#errors` lists all the fields that are wrong: one `li` for each, with a link to the field: `<a href="#name">Name is missing</a>`. The reason is `is missing` if there is nothing, and `is not right` otherwise. The old list is gone each time.',
      ...both('<form id="form">\n  <label for="name">Name</label>\n  <input id="name" required>\n  <label for="mail">Email</label>\n  <input id="mail" type="email" required>\n</form>\n<button id="check">Check</button>\n<ul id="errors"></ul>', `${find({ form: '#form', errors: '#errors' })}\n`, script(find({ form: '#form', errors: '#errors' }), listen('#check', 'errors.replaceChildren()\nfor (const field of form.querySelectorAll("input:invalid")) {\n  const name = form.querySelector(`label[for="${field.id}"]`).textContent\n  const link = document.createElement("a")\n  link.href = `#${field.id}`\n  link.textContent = `${name} ${field.validity.valueMissing ? "is missing" : "is not right"}`\n  const item = document.createElement("li")\n  item.append(link)\n  errors.append(item)\n}'))),
      hint: 'Go through `form.querySelectorAll("input:invalid")`. The name of the field is in its label.',
      tests: [['Both are missing', after([click('#check')], count('#errors li', 2))], ['The reason', after([click('#check')], text('#errors li:nth-child(1)', 'Name is missing'))], ['A link to the field', after([click('#check')], attribute('#errors li:nth-child(2) a', 'href', '#mail'))], ['Another reason', after([type('#name', 'Ada'), type('#mail', 'ada'), click('#check')], text('#errors li', 'Email is not right'))], ['Nothing is wrong', after([click('#check'), type('#name', 'Ada'), type('#mail', 'ada@example.com'), click('#check')], count('#errors li', 0))]],
    }),
    task('expert', 'The library card', {
      prompt: 'Write the whole page: a form `#card` with three fields that the **browser** checks, and a paragraph `#info`.\n\n- `name`: must be there, with at least 2 letters\n- `year`: a number from 1900 to 2020, must be there\n- `code`: two capital letters and three digits, such as `AB123`, may be empty\n- after sending, `#info` says `Card for Ada`\n- a field that is wrong has a red border, but only after somebody was in it',
      hint: '`pattern="[A-Z]{2}[0-9]{3}"`, `minlength="2"`, and in the CSS `:user-invalid`.',
      solution: live('<form id="card">\n  <label>Name <input name="name" required minlength="2"></label>\n  <label>Born in <input name="year" type="number" min="1900" max="2020" required></label>\n  <label>Code <input name="code" pattern="[A-Z]{2}[0-9]{3}"></label>\n  <button>Get a card</button>\n</form>\n<p id="info"></p>', script(find({ card: '#card' }), on('card', 'submit', 'event.preventDefault()\ndocument.querySelector("#info").textContent = `Card for ${new FormData(card).get("name")}`', 'event')), 'input:user-invalid {\n  border: 2px solid firebrick;\n}'),
      tests: [['Three labels', exists('#card label ~ label ~ label')], ['Right', after([type('[name="name"]', 'Ada'), type('[name="year"]', '1990'), type('[name="code"]', 'AB123'), click('#card button')], text('#info', 'Card for Ada'))], ['Without a code', after([type('[name="name"]', 'Bo'), type('[name="year"]', '2001'), click('#card button')], text('#info', 'Card for Bo'))], ['A wrong code', after([type('[name="name"]', 'Bo'), type('[name="year"]', '2001'), type('[name="code"]', 'ab123'), click('#card button')], text('#info', ''))], ['A wrong year', after([type('[name="name"]', 'Bo'), type('[name="year"]', '1850'), click('#card button')], text('#info', ''))], ['Without a year', after([type('[name="name"]', 'Bo'), click('#card button')], text('#info', ''))], ['Red only later', codeHas(':user-invalid')]],
    }),
  ],
  questions: [
    mc('A field is `required` and empty. Somebody clicks on the button. What happens?', ['The browser shows a message, and `submit` doesn\'t come', '`submit` comes with an empty field', 'The page is loaded again', 'The field is filled in'], 0, 'So in your listener, it is always filled.', does('<form><input required><button>x</button></form><p>a</p>', 'document.querySelector("form").addEventListener("submit", (event) => {\n  event.preventDefault()\n  document.querySelector("p").textContent = "b"\n})', after([click('button')], text('p', 'a')))),
    mc('What does `field.checkValidity()` give?', ['`true` or `false`', 'The message', 'The right value', 'The type of the field'], 0, 'It only asks. `reportValidity()` also shows the message.'),
    mc('`<input type="email">` without `required` is empty. Is that all right?', ['Yes, only `required` needs something', 'No, it needs an @', 'Only on phones', 'Only with a pattern'], 0, 'Empty is fine for all the others.', does('<input type="email"><p></p>', 'document.querySelector("p").textContent = document.querySelector("input").checkValidity()', text('p', 'true'))),
    mc('What does `pattern="[0-9]{4}"` allow?', ['Exactly four digits', 'At least four digits', 'A digit from 0 to 4', 'Four letters'], 0, 'The pattern has to fit the whole text.', does('<input pattern="[0-9]{4}" value="12345"><p></p>', 'document.querySelector("p").textContent = document.querySelector("input").checkValidity()', text('p', 'false'))),
    mc('Which one is `true` if the number is below `min`?', ['`validity.rangeUnderflow`', '`validity.tooShort`', '`validity.valueMissing`', '`validity.min`'], 0, '"Under" for below, and `rangeOverflow` for above.'),
    mc('What is the difference between `:invalid` and `:user-invalid`?', ['`:user-invalid` waits until somebody was in the field', '`:invalid` is only for forms', '`:user-invalid` is only for admins', 'There is none'], 0, 'Otherwise, everything would be red right at the start.'),
    mc('Is a server safe if the browser checks everything?', ['No, it has to check again', 'Yes, completely', 'Yes, with `pattern`', 'Only with `required`'], 0, 'The checks in the browser are help, and not protection.'),
    mc('How do you find the first wrong field?', ['`form.querySelector("input:invalid")`', '`form.firstElementChild`', '`form.wrong`', '`form.checkValidity(1)`'], 0, '`querySelector` always takes the first one that fits.'),
    qShort('Which attribute says that a field must not be empty?', 'required', 'It doesn\'t need a value.'),
  ],
})
