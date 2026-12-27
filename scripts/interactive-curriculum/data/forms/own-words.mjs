// Forms: In your own words. novalidate, messages next to the field, aria, setCustomValidity, two passwords.
import { after, attribute, click, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const FORM = '<form id="form" novalidate>\n  <label for="name">Name</label>\n  <input id="name">\n  <p class="error" id="name-error"></p>\n  <label for="mail">Email</label>\n  <input id="mail">\n  <p class="error" id="mail-error"></p>\n  <button>Join</button>\n</form>\n<p id="info"></p>'
const RED = '.error {\n  margin: 0;\n  color: firebrick;\n}'
const CHECK = 'function check(field, message) {\n  document.querySelector(`#${field.id}-error`).textContent = message\n  return message === ""\n}'
const PARTS = find({ form: '#form', nameField: '#name', mail: '#mail', info: '#info' })
const SEND = on('form', 'submit', 'event.preventDefault()\nconst nameGood = check(nameField, nameField.value.trim() === "" ? "What is your name?" : "")\nconst mailGood = check(mail, mail.value.includes("@") ? "" : "There has to be an @ in it")\nif (nameGood && mailGood) {\n  info.textContent = "Welcome!"\n}', 'event')
const TWO = '<form id="form">\n  <label>New password <input id="first" type="password" required></label>\n  <label>Once more <input id="second" type="password" required></label>\n  <button>Save</button>\n</form>\n<p id="info"></p>'
const COMPARE = 'function compare() {\n  second.setCustomValidity(first.value === second.value ? "" : "They are not the same")\n}'

export default makeTopic({
  id: 'own_words',
  title: 'In your own words',
  paragraphs: [
    'The messages of the browser are short, and each browser words them differently. On your own page, you can say it better, right next to the field:',
    code(...CHECK.split('\n')),
    '**`novalidate`** on the form switches off the browser\'s own messages. Then `submit` always comes, and your script checks.',
    '**A good message** says what to do: `There has to be an @ in it` is better than `Invalid input`. And it isn\'t rude.',
    '**Check everything, then decide.** Work out each answer on its own, and only then ask `nameGood && mailGood`. That way, all the messages appear at once.',
    '**For everybody.** Somebody who can\'t see the red text needs to hear it. `aria-invalid="true"` says that the field is wrong, and `aria-describedby="name-error"` where the message is.',
    '**Together with the browser.** `field.setCustomValidity("They are not the same")` gives the browser a reason of your own. The field is then wrong until you call it with an empty text `""`. That fits rules that HTML doesn\'t know.',
  ],
  sandboxCode: live(FORM, script(PARTS, CHECK, SEND), RED),
  sandboxSnippets: [
    snippet('With the browser: two passwords', live(TWO, script(find({ first: '#first', second: '#second' }), COMPARE, 'first.addEventListener("input", compare)\nsecond.addEventListener("input", compare)', listen('#form', 'event.preventDefault()\ndocument.querySelector("#info").textContent = "Saved"', 'submit', 'event')))),
  ],
  readMore: MDN('Web/API/HTMLInputElement/setCustomValidity', 'MDN: setCustomValidity'),
  challenges: [
    task('easy', 'A friendly message', {
      prompt: 'If the name is empty when the form is sent, `#name-error` says `What is your name?`. Otherwise the message is empty, and `#info` says `Welcome!`.',
      ...both('<form id="form" novalidate>\n  <label for="name">Name</label>\n  <input id="name">\n  <p class="error" id="name-error"></p>\n  <button>Join</button>\n</form>\n<p id="info"></p>', script(find({ form: '#form', nameField: '#name', error: '#name-error', info: '#info' }), on('form', 'submit', 'event.preventDefault()\n', 'event')), script(find({ form: '#form', nameField: '#name', error: '#name-error', info: '#info' }), on('form', 'submit', 'event.preventDefault()\nif (nameField.value.trim() === "") {\n  error.textContent = "What is your name?"\n  return\n}\nerror.textContent = ""\ninfo.textContent = "Welcome!"', 'event')), RED),
      hint: 'If something is missing: write the message, and leave with `return`.',
      tests: [['The message', after([click('button')], text('#name-error', 'What is your name?'))], ['No welcome', after([click('button')], text('#info', ''))], ['Welcome', after([type('#name', 'Ada'), click('button')], text('#info', 'Welcome!'))], ['The message goes away', after([click('button'), type('#name', 'Ada'), click('button')], text('#name-error', ''))]],
    }),
    task('easy', 'Better words', {
      prompt: 'This page only says `Wrong!`. Change it, so that it helps: if the number is empty, it says `Please enter a number`. If it is above 10, it says `10 is the most`. If it is right, it says nothing.',
      ...both('<label>Tickets <input id="many" type="number"></label>\n<button id="buy">Buy</button>\n<p id="error"></p>', script(find({ many: '#many', error: '#error' }), listen('#buy', 'if (many.value === "" || Number(many.value) > 10) {\n  error.textContent = "Wrong!"\n} else {\n  error.textContent = ""\n}')), script(find({ many: '#many', error: '#error' }), listen('#buy', 'if (many.value === "") {\n  error.textContent = "Please enter a number"\n} else if (Number(many.value) > 10) {\n  error.textContent = "10 is the most"\n} else {\n  error.textContent = ""\n}'))),
      hint: 'Two mistakes, two questions, two messages.',
      tests: [['Empty', after([click('#buy')], text('#error', 'Please enter a number'))], ['Too many', after([type('#many', '12'), click('#buy')], text('#error', '10 is the most'))], ['Right', after([type('#many', '12'), click('#buy'), type('#many', '4'), click('#buy')], text('#error', ''))]],
    }),
    task('easy', 'Two in the way', {
      prompt: 'My message never comes, because the browser checks first, and shows its own. Tell the form not to do that, in the HTML.',
      starter: live(FORM.replace(' novalidate', '').replace('<input id="name">', '<input id="name" required>').replace('<input id="mail">', '<input id="mail" required>'), script(PARTS, CHECK, SEND), RED),
      solution: live(FORM.replace('<input id="name">', '<input id="name" required>').replace('<input id="mail">', '<input id="mail" required>'), script(PARTS, CHECK, SEND), RED),
      hint: 'The attribute `novalidate`, in the tag of the form.',
      tests: [['My message', after([click('button')], text('#name-error', 'What is your name?'))], ['The fields are still required', count('input[required]', 2)], ['Welcome', after([type('#name', 'Ada'), type('#mail', 'a@b.c'), click('button')], text('#info', 'Welcome!'))]],
    }),
    task('medium', 'All at once', {
      prompt: 'Here, the second message only comes after the first mistake is repaired. That\'s annoying. Change it, so that both messages appear right away.',
      ...both(FORM, script(PARTS, on('form', 'submit', 'event.preventDefault()\nif (nameField.value.trim() === "") {\n  document.querySelector("#name-error").textContent = "What is your name?"\n  return\n}\ndocument.querySelector("#name-error").textContent = ""\nif (!mail.value.includes("@")) {\n  document.querySelector("#mail-error").textContent = "There has to be an @ in it"\n  return\n}\ndocument.querySelector("#mail-error").textContent = ""\ninfo.textContent = "Welcome!"', 'event')), script(PARTS, CHECK, SEND), RED),
      hint: 'Work out for each field whether it is right, and keep that in a variable. Decide at the end.',
      tests: [['The first message', after([click('button')], text('#name-error', 'What is your name?'))], ['And the second', after([click('button')], text('#mail-error', 'There has to be an @ in it'))], ['Only one is left', after([click('button'), type('#name', 'Ada'), click('button')], text('#name-error', ''))], ['Welcome', after([type('#name', 'Ada'), type('#mail', 'a@b.c'), click('button')], text('#info', 'Welcome!'))], ['Not too early', after([type('#mail', 'a@b.c'), click('button')], text('#info', ''))]],
    }),
    task('medium', 'For people who listen', {
      prompt: 'Extend `check`: if there is a message, the field gets `aria-invalid="true"` and `aria-describedby` with the `id` of its message. Without a message, both attributes are gone again.',
      ...both(FORM, script(PARTS, CHECK, SEND), script(PARTS, 'function check(field, message) {\n  const error = document.querySelector(`#${field.id}-error`)\n  error.textContent = message\n  if (message === "") {\n    field.removeAttribute("aria-invalid")\n    field.removeAttribute("aria-describedby")\n    return true\n  }\n  field.setAttribute("aria-invalid", "true")\n  field.setAttribute("aria-describedby", error.id)\n  return false\n}', SEND), RED),
      hint: '`field.setAttribute("aria-describedby", error.id)`, and `removeAttribute` for the other case.',
      tests: [['The field is marked', after([click('button')], attribute('#name', 'aria-invalid', 'true'))], ['It knows its message', after([click('button')], attribute('#mail', 'aria-describedby', 'mail-error'))], ['Gone again', after([click('button'), type('#name', 'Ada'), click('button')], count('#name[aria-invalid], #name[aria-describedby]', 0))], ['It still says welcome', after([type('#name', 'Ada'), type('#mail', 'a@b.c'), click('button')], text('#info', 'Welcome!'))]],
    }),
    task('medium', 'Two passwords', {
      prompt: 'Both fields have to be the same. Use `setCustomValidity` on the second one, so that the browser doesn\'t let the form through. Check at each `input` in **both** fields.',
      ...both(TWO, script(find({ first: '#first', second: '#second' }), listen('#form', 'event.preventDefault()\ndocument.querySelector("#info").textContent = "Saved"', 'submit', 'event')), script(find({ first: '#first', second: '#second' }), COMPARE, 'first.addEventListener("input", compare)\nsecond.addEventListener("input", compare)', listen('#form', 'event.preventDefault()\ndocument.querySelector("#info").textContent = "Saved"', 'submit', 'event'))),
      hint: 'If they are the same, call it with an empty text `""`. Otherwise, the field stays wrong forever.',
      tests: [['The same', after([type('#first', 'moon'), type('#second', 'moon'), click('button')], text('#info', 'Saved'))], ['Not the same', after([type('#first', 'moon'), type('#second', 'sun'), click('button')], text('#info', ''))], ['Repaired in the first field', after([type('#first', 'moon'), type('#second', 'sun'), type('#first', 'sun'), click('button')], text('#info', 'Saved'))]],
    }),
    task('hard', 'A rule for each field', {
      prompt: 'The rules are in an object: for each `id`, a function that gives the message, or an empty text. Write the rest: on sending, go through all the rules, show each message, and say `Welcome!` only if all are empty.',
      ...both(FORM, script(`${find({ form: '#form', info: '#info' })}\nconst rules = {\n  name: (value) => (value.trim() === "" ? "What is your name?" : ""),\n  mail: (value) => (value.includes("@") ? "" : "There has to be an @ in it"),\n}`, on('form', 'submit', 'event.preventDefault()\n', 'event')), script(`${find({ form: '#form', info: '#info' })}\nconst rules = {\n  name: (value) => (value.trim() === "" ? "What is your name?" : ""),\n  mail: (value) => (value.includes("@") ? "" : "There has to be an @ in it"),\n}`, on('form', 'submit', 'event.preventDefault()\nlet good = true\nfor (const [id, rule] of Object.entries(rules)) {\n  const message = rule(document.querySelector(`#${id}`).value)\n  document.querySelector(`#${id}-error`).textContent = message\n  if (message) {\n    good = false\n  }\n}\ninfo.textContent = good ? "Welcome!" : ""', 'event')), RED),
      hint: '`for (const [id, rule] of Object.entries(rules))`. Call the rule with the value of the field.',
      tests: [['Both messages', after([click('button')], text('#mail-error', 'There has to be an @ in it'))], ['The name', after([click('button')], text('#name-error', 'What is your name?'))], ['Welcome', after([type('#name', 'Ada'), type('#mail', 'a@b.c'), click('button')], text('#info', 'Welcome!'))], ['It goes through the rules', codeHas('of\\s+Object|forEach|keys\\(')]],
    }),
    task('hard', 'To the first mistake', {
      prompt: 'If something is wrong after sending, the focus goes to the first wrong field. And as soon as somebody changes a field, **its** message goes away. The checking is already there.',
      ...both(FORM, script(PARTS, CHECK, SEND), script(PARTS, CHECK, SEND.replace(/\n}\)$/, ' else if (nameGood) {\n    mail.focus()\n  } else {\n    nameField.focus()\n  }\n})'), on('form', 'input', 'document.querySelector(`#${event.target.id}-error`).textContent = ""', 'event')), RED),
      hint: 'Is the name right? Then it must be the email. One listener for `input` on the form is enough for the messages.',
      tests: [['To the name', after([click('button')], exists('#name[data-cq-focus]'))], ['To the email', after([type('#name', 'Ada'), click('button')], exists('#mail[data-cq-focus]'))], ['The message goes away', after([click('button'), type('#name', 'A')], text('#name-error', ''))], ['The other one stays', after([click('button'), type('#name', 'A')], text('#mail-error', 'There has to be an @ in it'))]],
    }),
    task('expert', 'The browser\'s check, your words', {
      prompt: 'Keep the rules in the HTML, and only change the words. On sending, each field that isn\'t right gets a message in the `.error` after it, from its notes: `data-missing` if it is empty, and `data-wrong` for everything else. All the others are empty. If all are right, `#info` says `Sent`.',
      ...both('<form id="form" novalidate>\n  <label for="mail">Email</label>\n  <input id="mail" type="email" required data-missing="We need your email" data-wrong="Something like ada@example.com">\n  <p class="error"></p>\n  <label for="age">Age</label>\n  <input id="age" type="number" min="16" required data-missing="How old are you?" data-wrong="You have to be 16">\n  <p class="error"></p>\n  <button>Send</button>\n</form>\n<p id="info"></p>', `${find({ form: '#form', info: '#info' })}\n`, script(find({ form: '#form', info: '#info' }), on('form', 'submit', 'event.preventDefault()\nfor (const field of form.querySelectorAll("input")) {\n  let message = ""\n  if (field.validity.valueMissing) {\n    message = field.dataset.missing\n  } else if (!field.checkValidity()) {\n    message = field.dataset.wrong\n  }\n  field.nextElementSibling.textContent = message\n}\ninfo.textContent = form.checkValidity() ? "Sent" : ""', 'event')), RED),
      hint: '`novalidate` only switches off the messages. `field.checkValidity()` and `field.validity` still work.',
      tests: [['Missing', after([click('button')], text('#mail + .error', 'We need your email'))], ['Wrong', after([type('#mail', 'ada'), type('#age', '12'), click('button')], text('#age + .error', 'You have to be 16'))], ['One is right', after([type('#mail', 'ada@example.com'), type('#age', '12'), click('button')], text('#mail + .error', ''))], ['Not sent', after([type('#mail', 'ada@example.com'), type('#age', '12'), click('button')], text('#info', ''))], ['Sent', after([type('#mail', 'ada@example.com'), type('#age', '40'), click('button')], text('#info', 'Sent'))]],
    }),
    task('expert', 'A table for tonight', {
      prompt: 'Write the whole page: a form `#form` with `novalidate`, the fields `#name` and `#people` (a number), each with a label and, right after it, an element with the class `error`. And a paragraph `#info`.\n\n- without a name: `Who is coming?`\n- without a number, or below 1: `How many are you?`\n- above 8: `We only have 8 chairs`\n- all the messages come at once, and go away when it is right\n- if all is right: `See you tonight, Ada!`',
      hint: 'A function for each field that gives the message or an empty text makes it easy.',
      solution: live('<form id="form" novalidate>\n  <label for="name">Name</label>\n  <input id="name">\n  <p class="error"></p>\n  <label for="people">People</label>\n  <input id="people" type="number">\n  <p class="error"></p>\n  <button>Reserve</button>\n</form>\n<p id="info"></p>', script(find({ field: '#name', people: '#people', info: '#info' }), 'function aboutPeople() {\n  const many = Number(people.value)\n  if (many < 1) {\n    return "How many are you?"\n  }\n  return many > 8 ? "We only have 8 chairs" : ""\n}', listen('#form', 'event.preventDefault()\nconst first = field.value.trim() === "" ? "Who is coming?" : ""\nconst second = aboutPeople()\nfield.nextElementSibling.textContent = first\npeople.nextElementSibling.textContent = second\ninfo.textContent = first || second ? "" : `See you tonight, ${field.value.trim()}!`', 'submit', 'event')), RED),
      tests: [['novalidate', exists('#form[novalidate]')], ['Labels', exists('label[for="name"]')], ['Both messages', after([click('#form button')], text('#name + .error', 'Who is coming?'))], ['How many', after([click('#form button')], text('#people + .error', 'How many are you?'))], ['Too many', after([type('#name', 'Ada'), type('#people', '9'), click('#form button')], text('#people + .error', 'We only have 8 chairs'))], ['See you', after([click('#form button'), type('#name', 'Ada'), type('#people', '4'), click('#form button')], text('#info', 'See you tonight, Ada!'))], ['The messages are gone', after([click('#form button'), type('#name', 'Ada'), type('#people', '4'), click('#form button')], text('#name + .error', ''))]],
    }),
  ],
  questions: [
    mc('What does `novalidate` on a form do?', ['The browser lets everything through, without a message', 'Nobody can send the form', 'All the fields are optional in your script', 'The fields are deleted'], 0, 'Then your own script has to check.', does('<form novalidate><input required><button>x</button></form><p>a</p>', 'document.querySelector("form").addEventListener("submit", (event) => {\n  event.preventDefault()\n  document.querySelector("p").textContent = "b"\n})', after([click('button')], text('p', 'b')))),
    mc('Which message helps the most?', ['There has to be an @ in it', 'Error 42', 'Invalid input', 'Wrong!'], 0, 'It says what to do.'),
    mc('Why check all the fields before you decide?', ['Then all the messages appear at once', 'It is faster', 'The browser asks for it', 'So that the last mistake counts'], 0, 'Nobody likes to repair one mistake just to hear about the next.'),
    mc('What does `aria-describedby="name-error"` on a field say?', ['Where its message is', 'That it is wrong', 'What its name is', 'That it is hidden'], 0, 'A screen reader then reads the message with the field.'),
    mc('`field.setCustomValidity("Not the same")`. When is the field right again?', ['After `setCustomValidity("")`', 'After one second', 'As soon as somebody types', 'Never'], 0, 'You have to take it back yourself.', does('<input><p></p>', 'const input = document.querySelector("input")\ninput.setCustomValidity("no")\ninput.setCustomValidity("")\ndocument.querySelector("p").textContent = input.checkValidity()', text('p', 'true'))),
    mc('What fits `setCustomValidity` well?', ['A rule that HTML doesn\'t know, such as two equal passwords', 'A field that must not be empty', 'A number above 10', 'An email'], 0, 'For the others, there are attributes.'),
    mc('Where should a message be?', ['Right next to its field', 'At the bottom of the page', 'In the title of the page', 'Only in the console'], 0, 'Then nobody has to search.'),
    mc('Does `field.checkValidity()` still work with `novalidate`?', ['Yes, only the browser\'s own messages are off', 'No', 'Only for numbers', 'Only for the first field'], 0, 'So you can keep the rules in the HTML, and word them yourself.', does('<form novalidate><input required></form><p></p>', 'document.querySelector("p").textContent = document.querySelector("input").checkValidity()', text('p', 'false'))),
    qShort('Which attribute, with the value `true`, tells a screen reader that a field is wrong?', 'aria-invalid', 'Take it away when the field is right.'),
  ],
})
