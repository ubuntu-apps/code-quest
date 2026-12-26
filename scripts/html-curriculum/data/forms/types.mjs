// Forms and tables: The right field. Input types, inputmode, autocomplete and placeholder.
import { attribute, codeHasNot, count, exists, makeTopic, mc, MDN, order, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, on, sheet, styled } from '../_css.mjs'
import { field, form } from '../_html.mjs'

const LOOK = sheet('label, input, button{display:block} input{margin-bottom:12px}')
const MIX = form(field('mail', 'Email', 'email'), field('day', 'Day', 'date'), field('guests', 'How many?', 'number'), '  <button>Reserve</button>')
const typeIs = (id, type) => attribute(`#${id}`, 'type', type)

export default makeTopic({
  id: 'types',
  title: 'The right field',
  paragraphs: [
    'An `<input>` can do much more than text. With `type`, you say what belongs in it:',
    demo(LOOK, MIX),
    '| type | For | What you get |\n| --- | --- | --- |\n| `email` | email addresses | the @ on the keyboard of a phone |\n| `tel` | phone numbers | large digits |\n| `url` | web addresses | the / on the keyboard |\n| `number` | amounts | digits and small arrows |\n| `date`, `time` | dates and times | a calendar, a clock |\n| `password` | passwords | dots instead of letters |\n| `search` | searches | a small x to clear it |\n| `range` | about this much | a slider |\n| `color` | colors | a color picker |',
    'On a phone, this makes a big difference. Try it on yours!',
    '**number is for amounts,** not for everything that consists of digits. A ZIP code, a credit card and a phone number aren\'t amounts: nobody wants to make them "one more" with an arrow. For those, take `type="text"` with `inputmode="numeric"`. That only changes the keyboard.',
    '**autocomplete** tells the browser what a field is for, and it fills it in: `name`, `email`, `tel`, `street-address`, `postal-code`, `bday`, `current-password`, `new-password`. People who type with difficulty will love you for that.',
    '**placeholder** is an example in gray that disappears when you type: `placeholder="ida@example.com"`. It is **no** replacement for a label. As soon as something stands in the field, nobody knows any more what it was for.',
  ],
  sandboxCode: page(LOOK, MIX),
  sandboxSnippets: [
    snippet('All kinds', page(LOOK, form(...[['a', 'Text', 'text'], ['b', 'Password', 'password'], ['c', 'Search', 'search'], ['d', 'Time', 'time'], ['e', 'About this much', 'range'], ['f', 'Color', 'color']].map((args) => field(...args))))),
    snippet('With an example', page(LOOK, form(field('mail', 'Email', 'email', 'placeholder="ida@example.com"'), field('bad', 'And what was this field for?', 'text', 'value="Hmm"')))),
    snippet('A slider', page('', form('  <label for="loud">How loud?</label>\n  <input id="loud" name="loud" type="range" min="0" max="11" value="11">'))),
  ],
  readMore: MDN('Learn_web_development/Extensions/Forms/HTML5_input_types', 'MDN: The HTML5 input types'),
  challenges: [
    task('easy', 'Three better fields', {
      prompt: 'All three fields are for text. Give each the right `type`: one for an email address, one for a phone number, and one for a date.',
      starter: page(LOOK, form(field('mail', 'Email'), field('phone', 'Phone'), field('day', 'Day of the party'), '  <button>Invite me</button>')),
      hint: '`email`, `tel` and `date`.',
      solution: page(LOOK, form(field('mail', 'Email', 'email'), field('phone', 'Phone', 'tel'), field('day', 'Day of the party', 'date'), '  <button>Invite me</button>')),
      tests: [['One is for the email address', typeIs('mail', 'email')], ['One for the phone number', typeIs('phone', 'tel')], ['One for the date', typeIs('day', 'date')]],
    }),
    task('easy', 'Nobody should see it', {
      prompt: 'Everybody can read what is typed into the second field. Change that.',
      starter: page(LOOK, form(field('user', 'Name'), field('secret', 'Password'), '  <button>Sign in</button>')),
      hint: 'There is a `type` for exactly that.',
      solution: page(LOOK, form(field('user', 'Name'), field('secret', 'Password', 'password'), '  <button>Sign in</button>')),
      tests: [['The password is hidden', typeIs('secret', 'password')], ['The name isn\'t', typeIs('user', 'text')]],
    }),
    task('easy', 'An example', {
      prompt: 'Show an example in the field: `ida@example.com`. It should disappear as soon as somebody types.',
      starter: page(LOOK, form(field('mail', 'Your email', 'email'), '  <button>Subscribe</button>')),
      hint: '`placeholder`, not `value`.',
      solution: page(LOOK, form(field('mail', 'Your email', 'email', 'placeholder="ida@example.com"'), '  <button>Subscribe</button>')),
      tests: [['There is an example in the field', attribute('#mail', 'placeholder', 'ida@example.com')], ['The field is still empty', count('#mail[value]', 0)], ['The label is still there', text('label[for="mail"]', 'Your email')]],
    }),
    task('medium', 'Not everything is a number', {
      prompt: 'One of these fields is really for an amount. The other is only a row of digits: a ZIP code can begin with a 0, and nobody wants arrows on it.\n\nMake the ZIP code a `text` field with the keyboard for digits.',
      starter: page(LOOK, form(field('boxes', 'How many boxes?', 'number'), field('zip', 'ZIP code', 'number'), '  <button>Move</button>')),
      hint: '`type="text" inputmode="numeric"`',
      solution: page(LOOK, form(field('boxes', 'How many boxes?', 'number'), field('zip', 'ZIP code', 'text', 'inputmode="numeric"'), '  <button>Move</button>')),
      tests: [['The ZIP code is text', typeIs('zip', 'text')], ['With the right keyboard', attribute('#zip', 'inputmode', 'numeric')], ['The boxes are an amount', typeIs('boxes', 'number')]],
    }),
    task('medium', 'Fill it in for me', {
      prompt: 'Help people who don\'t like to type. Say with `autocomplete` what each field is for: the name, the email address, and the phone number. Two of them also need a better `type`.',
      starter: page(LOOK, form(field('who', 'Name'), field('mail', 'Email'), field('call', 'Phone'), '  <button>Next</button>')),
      hint: 'The words are `name`, `email` and `tel`.',
      solution: page(LOOK, form(field('who', 'Name', 'text', 'autocomplete="name"'), field('mail', 'Email', 'email', 'autocomplete="email"'), field('call', 'Phone', 'tel', 'autocomplete="tel"'), '  <button>Next</button>')),
      tests: [['The name is filled in', attribute('#who', 'autocomplete', 'name')], ['The email address, too', attribute('#mail', 'autocomplete', 'email')], ['And the phone number', attribute('#call', 'autocomplete', 'tel')], ['The email field has its type', typeIs('mail', 'email')], ['The phone field, too', typeIs('call', 'tel')]],
    }),
    task('medium', 'Labels, not examples', {
      prompt: 'This form looks tidy, but as soon as you type, nobody knows what a field was for. Give each field a real label: `Name` and `Email`. The placeholders go away. The `id` of the fields are there already.',
      starter: page(LOOK, '<form>\n  <input id="name" name="name" type="text" placeholder="Name">\n  <input id="mail" name="mail" type="email" placeholder="Email">\n  <button>Join</button>\n</form>'),
      hint: 'A `<label for="…">` in front of each field.',
      solution: page(LOOK, form(field('name', 'Name'), field('mail', 'Email', 'email'), '  <button>Join</button>')),
      tests: [['The name has a label', text('label[for="name"]', 'Name')], ['The email address, too', text('label[for="mail"]', 'Email')], ['The placeholders are gone', codeHasNot('placeholder')], ['The labels stand in front of their fields', order('label[for="name"]', '#name', 'label[for="mail"]', '#mail')]],
    }),
    task('hard', 'A slider', {
      prompt: 'Write a form for a very good chair:\n\n- a slider with the label `How soft?`, with `soft` as its `id` and `name`. It goes from `0` to `10`, and stands at `7`\n- a color picker with the label `Color`, with `paint` as its `id` and `name`. It starts with `#ff8800`\n- a button `Build it`\n- both fields are blocks, and the slider is `100%` wide',
      starter: page('', ''),
      hint: 'A slider has `min`, `max` and `value`.',
      solution: page(sheet('input{display:block} #soft{width:100%}'), form(field('soft', 'How soft?', 'range', 'min="0" max="10" value="7"'), field('paint', 'Color', 'color', 'value="#ff8800"'), '  <button>Build it</button>')),
      tests: [['There is a slider', typeIs('soft', 'range')], ['It begins at 0', attribute('#soft', 'min', '0')], ['It ends at 10', attribute('#soft', 'max', '10')], ['It stands at 7', attribute('#soft', 'value', '7')], ['There is a color picker', typeIs('paint', 'color')], ['It starts with orange', attribute('#paint', 'value', '#ff8800')], ['Both have a label', count('label[for="soft"], label[for="paint"]', 2)], ['And a name', count('#soft[name="soft"], #paint[name="paint"]', 2)], ['The button is right', text('form button', 'Build it')], ['The fields are blocks', style('input', 'display', 'block')]],
    }),
    task('hard', 'When and where', {
      prompt: 'Write a form to rent a boat. The `id` and the `name` are always the same:\n\n| Label | id | What for |\n| --- | --- | --- |\n| Day | `day` | a date |\n| From | `from` | a time |\n| Hours | `hours` | an amount, starting at `2` |\n| Phone | `phone` | a phone number that the browser fills in |\n\nThe button says `Rent`.',
      starter: page(LOOK, ''),
      hint: 'The four types are `date`, `time`, `number` and `tel`.',
      solution: page(LOOK, form(field('day', 'Day', 'date'), field('from', 'From', 'time'), field('hours', 'Hours', 'number', 'value="2"'), field('phone', 'Phone', 'tel', 'autocomplete="tel"'), '  <button>Rent</button>')),
      tests: [['There is a field for the day', typeIs('day', 'date')], ['One for the time', typeIs('from', 'time')], ['One for the hours', typeIs('hours', 'number')], ['It starts at 2', attribute('#hours', 'value', '2')], ['One for the phone', typeIs('phone', 'tel')], ['The browser fills it in', attribute('#phone', 'autocomplete', 'tel')], ['All four have a label', count('label[for="day"], label[for="from"], label[for="hours"], label[for="phone"]', 4)], ['And a name', count('form input[name]', 4)], ['The button is right', text('form button', 'Rent')]],
    }),
    task('expert', 'Sign up', {
      prompt: 'A form for a new account. Think about what each field needs:\n\n- `Name` (`id="name"`): the browser may fill it in\n- `Email` (`id="mail"`): the right type, filled in by the browser, with the example `you@example.com`\n- `New password` (`id="secret"`): hidden, and with `autocomplete="new-password"`, so that the browser suggests a good one\n- `Birthday` (`id="born"`): a date, filled in with `bday`\n- the button says `Create account`\n\nEach `name` is the same as the `id`. The form is a grid with a gap of `8px`. All fields are `16px` large, with a padding of `12px`.',
      starter: page('', ''),
      hint: 'Fields with letters smaller than 16 pixels make some phones zoom in. So `16px` is a good size.',
      solution: page(sheet('form{display:grid;gap:8px} input{font-size:16px;padding:12px}'), form(field('name', 'Name', 'text', 'autocomplete="name"'), field('mail', 'Email', 'email', 'autocomplete="email" placeholder="you@example.com"'), field('secret', 'New password', 'password', 'autocomplete="new-password"'), field('born', 'Birthday', 'date', 'autocomplete="bday"'), '  <button>Create account</button>')),
      tests: [['There are four labels', count('label[for="name"], label[for="mail"], label[for="secret"], label[for="born"]', 4)], ['Four fields have a name', count('form input[id][name]', 4)], ['The name is filled in', attribute('#name', 'autocomplete', 'name')], ['The email field has its type', typeIs('mail', 'email')], ['It is filled in', attribute('#mail', 'autocomplete', 'email')], ['It shows an example', attribute('#mail', 'placeholder', 'you@example.com')], ['The password is hidden', typeIs('secret', 'password')], ['The browser suggests one', attribute('#secret', 'autocomplete', 'new-password')], ['The birthday is a date', typeIs('born', 'date')], ['It is filled in', attribute('#born', 'autocomplete', 'bday')], ['The button is right', text('form button', 'Create account')], ...on('form', { 'The form is a grid': 'display: grid', 'With a gap': 'row-gap: 8px' }), ...on('input', { 'The letters are large enough': 'font-size: 16px', 'There is a padding': 'padding: 12px' })],
    }),
    styled('expert', 'A calm form', {
      html: form(field('what', 'What did you lose?'), field('when', 'When?', 'date'), field('worth', 'What was it worth, in dollars?', 'number'), '  <button>Report it</button>'), after: sheet('form{display:grid;gap:6px;max-width:380px;margin:0 auto} label{font-weight:600;margin-top:10px} input, button{font:inherit;box-sizing:border-box;width:100%;padding:12px;border-radius:8px} input{border:1px solid #888;background-color:white} button{margin-top:16px;border:0;background-color:#3b3486;color:white}'),
      prompt: 'Only CSS this time:\n\n- the form is a grid with a gap of `6px`, at most `380px` wide, in the middle of the page\n- labels have the weight `600`, and `10px` of margin on top\n- fields **and** button take over the font of the page (`font: inherit`). They are `100%` wide, including their padding of `12px`, with corners of `8px`\n- the fields have a border of `1px solid #888`, and are `white`\n- the button has no border (`0`), `16px` of margin on top, and is `#3b3486` with `white` text',
      hint: 'A common rule for `input, button`, and then one for each.',
      tests: [...on('form', { 'The form is a grid': 'display: grid', 'With a gap': 'row-gap: 6px', 'It isn\'t too wide': 'max-width: 380px' }), ...on('label', { 'The labels are strong': 'font-weight: 600', 'With some air above': 'margin-top: 10px' }), ...on('input, button', { 'All have the font of the page': 'font-family: inherit', 'And its size': 'font-size: inherit', 'The padding counts': 'box-sizing: border-box', 'It is right': 'padding: 12px', 'The corners are round': 'border-radius: 8px' }), ...on('input', { 'The fields have a border': 'border: 1px solid #888', 'They are white': 'background-color: white' }), ...on('button', { 'The button has none': 'border-width: 0', 'It has air above': 'margin-top: 16px', 'It is dark': 'background-color: #3b3486', 'Its text is white': 'color: white' })],
    }),
  ],
  questions: [
    mc('What is the advantage of `type="email"` on a phone?', ['The keyboard shows the @', 'The email is sent right away', 'The field gets larger', 'Nobody can read it'], 0, 'And the browser checks whether there is an @ in it.'),
    mc('Which type fits a phone number?', ['`tel`', '`number`', '`phone`', '`digits`'], 0, 'A phone number isn\'t an amount.'),
    mc('Why isn\'t `number` right for a ZIP code?', ['It isn\'t an amount, and could lose a 0 at the front', 'It is too short', 'It contains letters', '`number` is only for prices'], 0, 'Better: `type="text" inputmode="numeric"`.'),
    mc('What does `autocomplete="email"` do?', ['The browser may fill in the email address', 'It checks the address', 'It sends an email', 'It completes the @'], 0, 'Less typing for everyone.'),
    mc('Why does a `placeholder` not replace a label?', ['It disappears as soon as you type', 'It is too gray', 'It is too short', 'It only works on phones'], 0, 'Then nobody knows any more what the field was for.'),
    mc('Which type is a slider?', ['`range`', '`slider`', '`number`', '`scroll`'], 0, 'With `min`, `max` and `value`.'),
    mc('What do you see in a field with `type="password"`?', ['Dots', 'Nothing at all', 'The letters', 'Random letters'], 0, 'It only hides it from people who look over your shoulder.'),
    mc('What is the `type` if you don\'t write one?', ['`text`', '`none`', '`search`', '`input`'], 0, 'A normal line of text.', shows(page('', '<input>'), exists('input'))),
    qShort('Which attribute shows an example in an empty field?', 'placeholder', 'In addition to the label, never instead of it.'),
  ],
})
