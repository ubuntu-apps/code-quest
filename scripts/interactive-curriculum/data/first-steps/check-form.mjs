// First steps: Check a form. submit, preventDefault, value, trim, friendly messages, focus and input.
import { after, click, code, count, exists, focused, hidden, live, makeTopic, mc, MDN, qShort, shown, shows, snippet, task, text, type } from '../_builders.mjs'

const NAME = '<form>\n  <label for="name">Your name</label>\n  <input id="name">\n  <button>Send</button>\n</form>\n<p id="message"></p>'
const FIND = 'const form = document.querySelector("form")\nconst field = document.querySelector("#name")\nconst message = document.querySelector("#message")\n'
const onSubmit = (...lines) => `form.addEventListener("submit", (event) => {\n${lines.map((line) => (line ? `  ${line}` : '')).join('\n')}\n})`

const FRIENDLY = live(NAME, `${FIND}\n${onSubmit('event.preventDefault()', 'const name = field.value.trim()', 'if (name === "") {', '  message.textContent = "Please type your name."', '  field.focus()', '} else {', '  message.textContent = `Welcome, ${name}!`', '}')}`)
const send = click('form button')
const typed = (what) => [type('#name', what), send]

const AGE = '<form>\n  <label for="age">Your age</label>\n  <input id="age" type="number">\n  <button>Ride</button>\n</form>\n<p id="message"></p>'
const AGE_FIND = 'const form = document.querySelector("form")\nconst field = document.querySelector("#age")\nconst message = document.querySelector("#message")\n'
const aged = (what) => [type('#age', what), send]

const EMAIL = '<form>\n  <label for="email">Your email</label>\n  <input id="email">\n  <button>Join</button>\n</form>\n<p id="message"></p>'
const EMAIL_FIND = 'const form = document.querySelector("form")\nconst field = document.querySelector("#email")\nconst message = document.querySelector("#message")\n'
const WRONG = '.wrong {\n  border: 2px solid crimson;\n}'
const mailed = (what) => [type('#email', what), send]

const POSTCARD = '<label for="note">Your postcard</label>\n<textarea id="note"></textarea>\n<p id="left">20 letters left</p>\n<button id="post">Post it</button>'
const DOOR = '<form>\n  <label for="word">Choose a password for the tree house</label>\n  <input id="word">\n  <label for="again">Type it again</label>\n  <input id="again">\n  <button>Save</button>\n</form>\n<p id="message"></p>'
const door = (first, second) => [type('#word', first), type('#again', second), send]
const CAMP = '<form>\n  <label for="name">Name</label>\n  <input id="name">\n  <p id="name-help"></p>\n\n  <label for="email">Email</label>\n  <input id="email">\n  <p id="email-help"></p>\n\n  <label><input id="rules" type="checkbox"> I will share my marshmallows</label>\n  <p id="rules-help"></p>\n\n  <button>Sign up</button>\n</form>\n<p id="thanks" hidden>See you at the campfire!</p>'

export default makeTopic({
  id: 'check_form',
  title: 'Check a form',
  paragraphs: [
    'People forget things, press Enter too early, or type their name into the field for the phone number. A good form tells them so, kindly. This one asks for a name. Try it, and send it once without a name:',
    code(...FRIENDLY.split('\n')),
    '**One event for the whole form.** A form sends the event `submit`, whether somebody clicks the button or presses Enter in a field. So listen to the form, not to the button.',
    '**Staying on the page.** After `submit`, a browser sends the form and loads a new page. Then your message is gone before anybody can read it. The first line stops that:',
    code('form.addEventListener("submit", (event) => {', '  event.preventDefault()', '})'),
    '`event` tells you what has happened. The browser hands it to your function, if the function asks for it between its parentheses.',
    '**What was typed.** It\'s in the `value` of the field, and not in its `textContent`. The value is always text, even in a field for numbers. `Number(field.value)` makes a number of it.',
    '**Empty isn\'t always empty.** Three spaces look like nothing, but they aren\'t `""`. `trim()` takes the spaces away from both ends.',
    '**A friendly message** says what to do, and doesn\'t blame anybody: "Please type your name.", not "Invalid input!!!". With `field.focus()`, the cursor is already where it is needed.',
    '**While somebody types.** The event `input` comes with every letter. That\'s good for counting letters, but annoying for complaints. Nobody likes to hear that an address is wrong after its first letter.',
    '**Only half of the work.** These checks help honest people. They don\'t keep anybody out, because everybody can change a page in their own browser. A real site checks everything again on its server.',
  ],
  sandboxCode: FRIENDLY,
  sandboxSnippets: [
    snippet('Count letters', live('<label for="note">Your note</label>\n<input id="note">\n<p id="length">0 letters</p>', 'const field = document.querySelector("#note")\nconst length = document.querySelector("#length")\n\nfield.addEventListener("input", () => {\n  length.textContent = `${field.value.length} letters`\n})')),
    snippet('Without preventDefault', live(NAME, `${FIND}\n// Send the form, and read what stands below the page.\n${onSubmit('message.textContent = `Welcome, ${field.value}!`')}`)),
  ],
  readMore: MDN('Web/API/HTMLFormElement/submit_event', 'MDN: The submit event'),
  challenges: [
    task('easy', 'Stay here', {
      prompt: 'Run this page, and send the form. It would leave the page before anybody can read the message. Stop that.',
      starter: live(NAME, `${FIND}\n${onSubmit('message.textContent = "Thank you!"')}`),
      hint: 'The function gets the `event`. Its first line is `event.preventDefault()`.',
      solution: live(NAME, `${FIND}\n${onSubmit('event.preventDefault()', 'message.textContent = "Thank you!"')}`),
      tests: [['Nothing is said at first', text('#message', '')], ['The form stays, and says thank you', after(typed('Ada'), text('#message', 'Thank you!'))]],
    }),
    task('easy', 'Say my name', {
      prompt: 'Greet the visitor by name. If somebody types `Ada`, the message is `Hello, Ada!`',
      starter: live(NAME, `${FIND}\n${onSubmit('event.preventDefault()', 'message.textContent = "Hello, you!"')}`),
      hint: 'What was typed is in `field.value`. A template string puts it into the text: `` `Hello, ${…}!` ``',
      solution: live(NAME, `${FIND}\n${onSubmit('event.preventDefault()', 'message.textContent = `Hello, ${field.value}!`')}`),
      tests: [['It greets Ada', after(typed('Ada'), text('#message', 'Hello, Ada!'))], ['And everybody else', after(typed('Grandpa Joe'), text('#message', 'Hello, Grandpa Joe!'))]],
    }),
    task('easy', 'Nobody?', {
      prompt: 'If the field is empty, the message is `Please type your name.` Otherwise it stays as it is.',
      starter: live(NAME, `${FIND}\n${onSubmit('event.preventDefault()', 'message.textContent = `Hello, ${field.value}!`')}`),
      hint: 'Ask `if (field.value === "")`, and put the greeting into the `else`.',
      solution: live(NAME, `${FIND}\n${onSubmit('event.preventDefault()', 'if (field.value === "") {', '  message.textContent = "Please type your name."', '} else {', '  message.textContent = `Hello, ${field.value}!`', '}')}`),
      tests: [['It asks for a name', after([send], text('#message', 'Please type your name.'))], ['With a name, it says hello', after(typed('Ada'), text('#message', 'Hello, Ada!'))], ['It works again after a mistake', after([send, ...typed('Bo')], text('#message', 'Hello, Bo!'))]],
    }),
    task('medium', 'Only spaces', {
      prompt: 'Somebody has typed three spaces, and is now called "   ". Take the spaces away from both ends of the name before you check it, and before you greet anybody.',
      starter: live(NAME, `${FIND}\n${onSubmit('event.preventDefault()', 'const name = field.value', 'if (name === "") {', '  message.textContent = "Please type your name."', '} else {', '  message.textContent = `Hello, ${name}!`', '}')}`),
      hint: '`trim()` belongs at the end of the line with `const name`.',
      solution: live(NAME, `${FIND}\n${onSubmit('event.preventDefault()', 'const name = field.value.trim()', 'if (name === "") {', '  message.textContent = "Please type your name."', '} else {', '  message.textContent = `Hello, ${name}!`', '}')}`),
      tests: [['Spaces aren\'t a name', after(typed('   '), text('#message', 'Please type your name.'))], ['Spaces around a name are gone', after(typed('  Ada  '), text('#message', 'Hello, Ada!'))], ['Spaces inside a name stay', after(typed('Mary Lou'), text('#message', 'Hello, Mary Lou!'))]],
    }),
    task('medium', 'The roller coaster', {
      prompt: 'Who may ride? The message is\n\n- `Please type your age.` if the field is empty\n- `Come back when you are 10.` below the age of 10\n- `Hold on tight!` for everybody else',
      starter: live(AGE, `${AGE_FIND}\n${onSubmit('event.preventDefault()', '')}`),
      hint: 'First ask whether `field.value` is `""`. Then `else if (Number(field.value) < 10)`, and at last `else`.',
      solution: live(AGE, `${AGE_FIND}\n${onSubmit('event.preventDefault()', 'if (field.value === "") {', '  message.textContent = "Please type your age."', '} else if (Number(field.value) < 10) {', '  message.textContent = "Come back when you are 10."', '} else {', '  message.textContent = "Hold on tight!"', '}')}`),
      tests: [['It asks for the age', after([send], text('#message', 'Please type your age.'))], ['Nine is too young', after(aged('9'), text('#message', 'Come back when you are 10.'))], ['So is zero', after(aged('0'), text('#message', 'Come back when you are 10.'))], ['Ten is old enough', after(aged('10'), text('#message', 'Hold on tight!'))], ['And so is a hundred', after(aged('100'), text('#message', 'Hold on tight!'))]],
    }),
    task('medium', 'Show me where', {
      prompt: 'An email address needs an `@`. If there is none,\n\n- the message is `An email address has an @.`\n- the field gets the class `wrong`\n- and the cursor goes back into the field\n\nIf there is one, the class goes away, and the message is `You are in!`',
      starter: live(EMAIL, `${EMAIL_FIND}\n${onSubmit('event.preventDefault()', '')}`, WRONG),
      hint: '`field.value.includes("@")` is `true` or `false`. For the class there are `field.classList.add` and `remove`, and for the cursor `field.focus()`.',
      solution: live(EMAIL, `${EMAIL_FIND}\n${onSubmit('event.preventDefault()', 'if (field.value.includes("@")) {', '  field.classList.remove("wrong")', '  message.textContent = "You are in!"', '} else {', '  field.classList.add("wrong")', '  message.textContent = "An email address has an @."', '  field.focus()', '}')}`, WRONG),
      tests: [['It says what is missing', after(mailed('ada'), text('#message', 'An email address has an @.'))], ['The field is marked', after(mailed('ada'), exists('#email.wrong'))], ['The cursor is in the field', after(mailed('ada'), focused('#email'))], ['A good address is welcome', after(mailed('ada@example.com'), text('#message', 'You are in!'))], ['The mark goes away', after([...mailed('ada'), ...mailed('ada@example.com')], count('.wrong', 0))]],
    }),
    task('hard', 'The postcard', {
      prompt: 'A postcard has room for 20 letters. While somebody types, `#left` says how many are left, such as `15 letters left`.\n\nWhen there are more than 20, it says for example `3 letters too many`, and the button is `disabled`. When it fits again, the button works again.',
      starter: live(POSTCARD, 'const note = document.querySelector("#note")\nconst info = document.querySelector("#left")\nconst button = document.querySelector("#post")\n'),
      hint: 'Listen to `input`. `const left = 20 - note.value.length` is negative when there are too many, and `-left` makes it positive.',
      solution: live(POSTCARD, 'const note = document.querySelector("#note")\nconst info = document.querySelector("#left")\nconst button = document.querySelector("#post")\n\nnote.addEventListener("input", () => {\n  const left = 20 - note.value.length\n  if (left >= 0) {\n    info.textContent = `${left} letters left`\n  } else {\n    info.textContent = `${-left} letters too many`\n  }\n  button.disabled = left < 0\n})'),
      tests: [['It counts while you type', after([type('#note', 'Hello')], text('#left', '15 letters left'))], ['A full postcard is fine', after([type('#note', 'x'.repeat(20))], text('#left', '0 letters left'))], ['A full one can be sent', after([type('#note', 'x'.repeat(20))], count('#post:disabled', 0))], ['It says how many are too many', after([type('#note', 'x'.repeat(23))], text('#left', '3 letters too many'))], ['Then it can\'t be sent', after([type('#note', 'x'.repeat(23))], exists('#post:disabled'))], ['Shorter again, it can', after([type('#note', 'x'.repeat(23)), type('#note', 'Hi')], count('#post:disabled', 0))]],
    }),
    task('hard', 'The tree house', {
      prompt: 'Choose a password for the tree house, and type it twice. The message is\n\n- `Use at least 6 letters.` if the first one is too short\n- `The two are different.` if they aren\'t the same\n- `Saved. Tell nobody!` if all is well. Then both fields are empty again',
      starter: live(DOOR, 'const form = document.querySelector("form")\nconst message = document.querySelector("#message")\n'),
      hint: 'Check the length first, then compare the two values with `!==`. `form.reset()` empties all the fields of a form.',
      solution: live(DOOR, `const form = document.querySelector("form")\nconst message = document.querySelector("#message")\nconst word = document.querySelector("#word")\nconst again = document.querySelector("#again")\n\n${onSubmit('event.preventDefault()', 'if (word.value.length < 6) {', '  message.textContent = "Use at least 6 letters."', '} else if (word.value !== again.value) {', '  message.textContent = "The two are different."', '} else {', '  message.textContent = "Saved. Tell nobody!"', '  form.reset()', '}')}`),
      tests: [['A short one isn\'t enough', after(door('owl', 'owl'), text('#message', 'Use at least 6 letters.'))], ['Five letters aren\'t either', after(door('tiger', 'tiger'), text('#message', 'Use at least 6 letters.'))], ['It notices a difference', after(door('squirrel', 'squirel'), text('#message', 'The two are different.'))], ['It saves when they are the same', after(door('badger', 'badger'), text('#message', 'Saved. Tell nobody!'))], ['Then the fields are empty', after(door('badger', 'badger'), count('input[value=""]', 2))], ['After a mistake, they keep what was typed', after(door('squirrel', 'squirel'), exists('#word[value="squirrel"]'))]],
    }),
    task('expert', 'Summer camp', {
      prompt: 'Each field has a place for its own message:\n\n- `#name-help`: `Please type your name.` if the name is empty, or only spaces\n- `#email-help`: `An email address has an @.` if there is none\n- `#rules-help`: `No marshmallows, no camp.` if the box isn\'t ticked\n\nAll the messages that are needed show at once. What is right has none. When everything is right, hide the form and show `#thanks`.',
      starter: live(CAMP, 'const form = document.querySelector("form")\nconst find = (selector) => document.querySelector(selector)\n'),
      hint: 'Whether a box is ticked is in its `checked`. Keep a variable `fine`, which is `true` at first. Whatever is wrong makes it `false`.',
      solution: live(CAMP, `const form = document.querySelector("form")\nconst find = (selector) => document.querySelector(selector)\n\nfunction check(right, place, message) {\n  find(place).textContent = right ? "" : message\n  return right\n}\n\n${onSubmit('event.preventDefault()', 'const name = check(find("#name").value.trim() !== "", "#name-help", "Please type your name.")', 'const email = check(find("#email").value.includes("@"), "#email-help", "An email address has an @.")', 'const rules = check(find("#rules").checked, "#rules-help", "No marshmallows, no camp.")', 'if (name && email && rules) {', '  form.hidden = true', '  find("#thanks").hidden = false', '}')}`),
      tests: [
        ['A missing name is noticed', after([send], text('#name-help', 'Please type your name.'))],
        ['So is an address without an @', after([type('#name', 'Ada'), type('#email', 'ada'), send], text('#email-help', 'An email address has an @.'))],
        ['And a box that isn\'t ticked', after([type('#name', 'Ada'), type('#email', 'a@b.org'), send], text('#rules-help', 'No marshmallows, no camp.'))],
        ['All messages show at once', after([send], count('p:empty', 0))],
        ['What is right has no message', after([type('#name', 'Ada'), click('#rules'), send], count('#name-help:empty, #rules-help:empty', 2))],
        ['A message goes away when it is repaired', after([send, type('#name', 'Ada'), send], text('#name-help', ''))],
        ['The form stays while something is wrong', after([type('#name', 'Ada'), type('#email', 'a@b.org'), send], shown('form'))],
        ['When all is right, it says thank you', after([type('#name', 'Ada'), type('#email', 'a@b.org'), click('#rules'), send], shown('#thanks'))],
        ['And the form is gone', after([type('#name', 'Ada'), type('#email', 'a@b.org'), click('#rules'), send], hidden('form'))],
      ],
    }),
    task('expert', 'The guest list', {
      prompt: 'Write the whole page: a form with the field `#guest` and a button, an empty `ul`, and two paragraphs, `#count` and `#message`.\n\n- sending the form puts the name into the list as an `li`, without spaces around it. The field is empty again, and the cursor is in it\n- `#count` says `1 guest`, `2 guests` and so on, and `0 guests` at first\n- without a name, nothing is added. The message is `Who is coming?`\n- nobody comes twice: `Ada is already on the list.`\n- after a new guest, the message is empty',
      hint: 'Keep the names in an array: `guests.includes(name)` tells you whether somebody is there already, and `guests.length` how many there are.',
      solution: live('<form>\n  <label for="guest">Guest</label>\n  <input id="guest">\n  <button>Invite</button>\n</form>\n<p id="message"></p>\n<ul></ul>\n<p id="count">0 guests</p>', `const form = document.querySelector("form")\nconst field = document.querySelector("#guest")\nconst message = document.querySelector("#message")\nconst guests = []\n\n${onSubmit('event.preventDefault()', 'const name = field.value.trim()', 'if (name === "") {', '  message.textContent = "Who is coming?"', '  return', '}', 'if (guests.includes(name)) {', '  message.textContent = `${name} is already on the list.`', '  return', '}', 'guests.push(name)', 'const item = document.createElement("li")', 'item.textContent = name', 'document.querySelector("ul").append(item)', 'document.querySelector("#count").textContent = guests.length === 1 ? "1 guest" : `${guests.length} guests`', 'message.textContent = ""', 'form.reset()', 'field.focus()')}`),
      tests: (() => {
        const invite = (name) => [type('#guest', name), send]
        return [
          ['Nobody is invited at first', text('#count', '0 guests')],
          ['A guest gets on the list', after(invite(' Ada '), text('ul > li', 'Ada'))],
          ['One guest is counted', after(invite('Ada'), text('#count', '1 guest'))],
          ['And two guests', after([...invite('Ada'), ...invite('Bo')], text('#count', '2 guests'))],
          ['The field is empty again', after(invite('Ada'), exists('#guest[value=""]'))],
          ['The cursor is in it', after(invite('Ada'), focused('#guest'))],
          ['Without a name, it asks', after(invite('  '), text('#message', 'Who is coming?'))],
          ['And nothing is added', after(invite('  '), count('li', 0))],
          ['Nobody comes twice', after([...invite('Ada'), ...invite('Ada')], count('li', 1))],
          ['It says so', after([...invite('Ada'), ...invite('Ada')], text('#message', 'Ada is already on the list.'))],
          ['After a new guest, the message is gone', after([...invite('  '), ...invite('Bo')], text('#message', ''))],
        ]
      })(),
    }),
  ],
  questions: [
    mc('Why do you listen to `submit` on the form, and not to `click` on its button?', ['Because pressing Enter in a field sends the form, too', 'Because a button in a form can\'t be clicked', 'Because `click` is slower', 'Because `submit` checks the fields by itself'], 0, '`submit` comes both ways: with a click on the button, and with Enter.'),
    mc('What does `event.preventDefault()` do for `submit`?', ['It stops the browser from sending the form and loading a new page', 'It empties the form', 'It stops your own function', 'It hides the form'], 0, 'Your function still runs to its end. Only what the browser would do afterwards doesn\'t happen.', shows(live('<form><button>Go</button></form>\n<p></p>', 'document.querySelector("form").addEventListener("submit", (event) => {\n  event.preventDefault()\n  document.querySelector("p").textContent = "still here"\n})'), after([click('button')], text('p', 'still here')))),
    mc('Where is what somebody has typed into an `<input>`?', ['In its `value`', 'In its `textContent`', 'In its `label`', 'In its `id`'], 0, 'An input has no text between two tags, so its `textContent` is always empty.', shows(live('<input>\n<p>x</p>', 'const field = document.querySelector("input")\nfield.addEventListener("input", () => {\n  document.querySelector("p").textContent = `${field.value}/${field.textContent}`\n})'), after([type('input', 'Ada')], text('p', 'Ada/')))),
    mc('What does `"  Ada  ".trim()` give?', ['`"Ada"`', '`"A d a"`', '`"ada"`', '`"  Ada"`'], 0, 'The spaces at both ends are gone. Everything else stays.', shows(live('<p></p>', 'document.querySelector("p").textContent = "  Ada  ".trim() === "Ada"'), text('p', 'true'))),
    mc('Somebody types `7` into `<input type="number">`. What is `field.value`?', ['The text `"7"`', 'The number `7`', '`true`', '`null`'], 0, 'A value is always text. `Number(field.value)` makes a number of it.', shows(live('<input type="number">\n<p></p>', 'const field = document.querySelector("input")\nfield.addEventListener("input", () => {\n  document.querySelector("p").textContent = typeof field.value\n})'), after([type('input', '7')], text('p', 'string')))),
    mc('Which message helps most?', ['Please type your phone number, such as 555-0123.', 'Error 17', 'Invalid input!!!', 'You did it wrong. Again.'], 0, 'It says what to do, and shows how it should look.'),
    mc('Which event comes with every letter that somebody types?', ['`input`', '`submit`', '`click`', '`letter`'], 0, 'It\'s useful for counting letters, or for searching while somebody types.', shows(live('<input>\n<p></p>', 'document.querySelector("input").addEventListener("input", () => {\n  document.querySelector("p").textContent = "typed"\n})'), after([type('input', 'a')], text('p', 'typed')))),
    mc('Your page checks every field. Does a server have to check them again?', ['Yes, because everybody can change a page in their own browser', 'No, checking twice is a waste of time', 'Only if the form is long', 'No, `preventDefault()` keeps bad data out'], 0, 'The checks on the page are there to help people. The ones on the server keep the data safe.'),
    qShort('A checkbox is stored in `box`. Which property is `true` when it is ticked? Write only its name.', 'checked', '`box.checked` is `true` or `false`. You can also set it.', shows(live('<input type="checkbox">\n<p></p>', 'const box = document.querySelector("input")\nbox.addEventListener("click", () => {\n  document.querySelector("p").textContent = box.checked\n})'), after([click('input')], text('p', 'true')))),
  ],
})
