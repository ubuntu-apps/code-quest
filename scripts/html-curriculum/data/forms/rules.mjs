// Forms and tables: Rules for answers. required, min, max, step, minlength, pattern and good hints.
import { attribute, codeHas, count, exists, makeTopic, mc, MDN, page, qShort, shows, snippet, task, text } from '../_builders.mjs'
import { demo, sheet } from '../_css.mjs'
import { choice, field, form, select } from '../_html.mjs'

const LOOK = sheet('label, input, select, button{display:block} input, select{margin-bottom:12px} label:has(input){margin-bottom:12px} label input{display:inline;margin:0}')
const CLUB = form(field('name', 'Name', 'text', 'required'), field('age', 'Age', 'number', 'min="16" max="120" required'), '  <button>Join the night owls</button>')
const HINT = '  <label for="code">Your code</label>\n  <input id="code" name="code" pattern="[A-Z]{3}[0-9]{2}" aria-describedby="code-help" required>\n  <small id="code-help">Three capital letters and two digits, such as OWL42</small>'

export default makeTopic({
  id: 'rules',
  title: 'Rules for answers',
  paragraphs: [
    'People forget fields, and make typing mistakes. The browser can check that **before** the form is sent, and says what is wrong. You only write down the rules:',
    demo(LOOK, CLUB),
    'Try it: leave everything empty, and press the button.',
    '| Attribute | What it asks for |\n| --- | --- |\n| `required` | something has to stand there |\n| `min`, `max` | the smallest and the largest number, or date |\n| `step` | the steps: `0.5`, `10`, or `any` |\n| `minlength`, `maxlength` | how many letters |\n| `pattern` | exactly this pattern |',
    'And the `type` checks as well: an `email` needs an @.',
    `**pattern** describes what an answer looks like. \`[A-Z]\` is a capital letter, \`[0-9]\` a digit, and \`{3}\` means "three times". Since nobody can guess a pattern, write it below the field. With \`aria-describedby\`, a screen reader reads this hint, too:\n\n${demo(LOOK, form(HINT, '  <button>Check</button>'))}`,
    '**Be generous.** Names can have two letters, an apostrophe or a space. A phone number can have brackets. Every rule that is too strict sends somebody away. Only ask for what you really need, and mark which fields are optional.',
    '**This is help, not protection.** Anyone can get around these rules. The program that receives the form has to check everything once more.',
  ],
  sandboxCode: page(LOOK, CLUB),
  sandboxSnippets: [
    snippet('Half steps', page(LOOK, form(field('shoes', 'Shoe size', 'number', 'min="4" max="14" step="0.5" value="8"'), '  <button>Try on</button>'))),
    snippet('A pattern with a hint', page(LOOK, form(HINT, '  <button>Check</button>'))),
    snippet('Only from today on', page(LOOK, form(field('day', 'Day in 2027', 'date', 'min="2027-01-01" max="2027-12-31" required'), '  <button>Reserve</button>'))),
  ],
  readMore: MDN('Learn_web_development/Extensions/Forms/Form_validation', 'MDN: Client-side form validation'),
  challenges: [
    task('easy', 'Not without a name', {
      prompt: 'The name has to be filled in. The nickname doesn\'t.',
      starter: page(LOOK, form(field('name', 'Name'), field('nick', 'Nickname (optional)'), '  <button>Next</button>')),
      hint: '`required` stands there alone, without a value.',
      solution: page(LOOK, form(field('name', 'Name', 'text', 'required'), field('nick', 'Nickname (optional)'), '  <button>Next</button>')),
      tests: [['The name is required', exists('#name[required]')], ['The nickname isn\'t', exists('#nick:not([required])')]],
    }),
    task('easy', 'Between one and eight', {
      prompt: 'The boat has room for 8. Let the field accept only numbers from `1` to `8`.',
      starter: page(LOOK, form(field('people', 'How many are you?', 'number'), '  <button>Get in</button>')),
      hint: '`min` and `max`.',
      solution: page(LOOK, form(field('people', 'How many are you?', 'number', 'min="1" max="8"'), '  <button>Get in</button>')),
      tests: [['At least one', attribute('#people', 'min', '1')], ['At most eight', attribute('#people', 'max', '8')]],
    }),
    task('easy', 'Not too short', {
      prompt: 'The new password needs at least `10` letters, and has to be filled in.',
      starter: page(LOOK, form(field('secret', 'New password, at least 10 letters', 'password', 'autocomplete="new-password"'), '  <button>Save</button>')),
      hint: '`minlength`',
      solution: page(LOOK, form(field('secret', 'New password, at least 10 letters', 'password', 'autocomplete="new-password" minlength="10" required'), '  <button>Save</button>')),
      tests: [['It has at least 10 letters', attribute('#secret', 'minlength', '10')], ['It is required', exists('#secret[required]')]],
    }),
    task('medium', 'Half shoes', {
      prompt: 'Shoe sizes come in half steps, from `4` to `14`. The field starts at `8`.',
      starter: page(LOOK, form(field('size', 'Shoe size', 'number'), '  <button>Bring them</button>')),
      hint: '`step="0.5"`',
      solution: page(LOOK, form(field('size', 'Shoe size', 'number', 'min="4" max="14" step="0.5" value="8"'), '  <button>Bring them</button>')),
      tests: [['It goes in half steps', codeHas('step\\s*=\\s*"0?\\.5"')], ['From 4', attribute('#size', 'min', '4')], ['To 14', attribute('#size', 'max', '14')], ['It starts at 8', attribute('#size', 'value', '8')]],
    }),
    task('medium', 'Only in summer', {
      prompt: 'The outdoor pool is open from June 1 to August 31, 2027. Let the field accept only these days. It has to be filled in.\n\nA date is written like this: `2027-06-01`.',
      starter: page(LOOK, form(field('day', 'When will you come?', 'date'), '  <button>Buy a ticket</button>')),
      hint: '`min` and `max` work for dates, too.',
      solution: page(LOOK, form(field('day', 'When will you come?', 'date', 'min="2027-06-01" max="2027-08-31" required'), '  <button>Buy a ticket</button>')),
      tests: [['Not before June 1', attribute('#day', 'min', '2027-06-01')], ['Not after August 31', attribute('#day', 'max', '2027-08-31')], ['It is required', exists('#day[required]')]],
    }),
    task('medium', 'One of them has to be chosen', {
      prompt: 'Without an answer to both questions, nothing works here:\n\n- one of the radio buttons has to be chosen. For that, it is enough if the **first** one is required\n- in the list, `Please choose` doesn\'t count. That works if its `value` is empty and the list is required',
      starter: page(LOOK, form(choice('radio', 'side', 'left', 'Left'), choice('radio', 'side', 'right', 'Right'), select('speed', 'Speed', [['none', 'Please choose'], ['slow', 'Slow'], ['slower', 'Slower']]), '  <button>Start</button>')),
      hint: '`<option value="">` and `<select … required>`.',
      solution: page(LOOK, form(choice('radio', 'side', 'left', 'Left', 'required'), choice('radio', 'side', 'right', 'Right'), select('speed', 'Speed', [['', 'Please choose'], ['slow', 'Slow'], ['slower', 'Slower']], 'required'), '  <button>Start</button>')),
      tests: [['A side is required', exists('input[name="side"][value="left"][required]')], ['The list is required', exists('select[required]')], ['The first choice doesn\'t count', text('option[value=""]', 'Please choose')], ['The others are as before', count('option', 3)]],
    }),
    task('hard', 'A pattern with a hint', {
      prompt: 'A library card has a number such as `B-1234`: a capital B, a hyphen and four digits.\n\n- write the pattern `B-[0-9]{4}` into the field, and make it required\n- below the field stands a `small` with the `id` `card-help` and the text `B, a hyphen and four digits, such as B-1234`\n- connect the field and the hint, so that a screen reader reads it',
      starter: page(LOOK, form(field('card', 'Number of your card'), '  <button>Borrow</button>')),
      hint: 'The field gets `aria-describedby="card-help"`.',
      solution: page(LOOK, form(`${field('card', 'Number of your card', 'text', 'pattern="B-[0-9]{4}" aria-describedby="card-help" required')}\n  <small id="card-help">B, a hyphen and four digits, such as B-1234</small>`, '  <button>Borrow</button>')),
      tests: [['The pattern is right', codeHas('pattern\\s*=\\s*"B-(\\[0-9\\]|\\\\d)\\{4\\}"')], ['It is required', exists('#card[required]')], ['The hint is there', text('small#card-help', 'B, a hyphen and four digits, such as B-1234')], ['Field and hint belong together', attribute('#card', 'aria-describedby', 'card-help')]],
    }),
    task('hard', 'Too strict', {
      prompt: 'This form sends most people away. Loosen it:\n\n- names can be short, long, or have an apostrophe. Delete `minlength`, `maxlength` and `pattern`. It stays required\n- nobody has to have a second name. It isn\'t required, and its label says `Second name (optional)`\n- the phone number has a pattern that allows no spaces. Delete it, and take the right `type`',
      starter: page(LOOK, form(field('name', 'Name', 'text', 'minlength="5" maxlength="8" pattern="[A-Za-z]+" required'), field('second', 'Second name', 'text', 'required'), field('phone', 'Phone', 'text', 'pattern="[0-9]{10}" required'), '  <button>Go on</button>')),
      hint: 'You mostly delete here.',
      solution: page(LOOK, form(field('name', 'Name', 'text', 'required'), field('second', 'Second name (optional)'), field('phone', 'Phone', 'tel', 'required'), '  <button>Go on</button>')),
      tests: [['Every name is welcome', exists('#name:not([minlength]):not([maxlength]):not([pattern])')], ['It is still required', exists('#name[required]')], ['The second name isn\'t', exists('#second:not([required])')], ['You can see that', text('label[for="second"]', 'Second name (optional)')], ['The phone field has its type', attribute('#phone', 'type', 'tel')], ['It has no pattern', exists('#phone:not([pattern])')]],
    }),
    task('expert', 'Tickets for the owl concert', {
      prompt: 'Write a form. Each `id` is also the `name`:\n\n- `Name` (`name`): required\n- `Email` (`mail`): the right type, required\n- `Tickets` (`tickets`): an amount from 1 to 4, starting at 1\n- `Row` (`row`): a letter from A to F, so the pattern is `[A-F]`. Not required. Below it, a `small` with the `id` `row-help`: `A letter from A to F, optional`. Both belong together\n- a checkbox `I will be quiet` with the name `quiet` and the value `yes`: required\n- the button `Hoot`',
      starter: page(LOOK, ''),
      hint: 'A checkbox can be required, too. Then it has to be checked.',
      solution: page(LOOK, form(field('name', 'Name', 'text', 'required'), field('mail', 'Email', 'email', 'required'), field('tickets', 'Tickets', 'number', 'min="1" max="4" value="1"'), `${field('row', 'Row', 'text', 'pattern="[A-F]" aria-describedby="row-help"')}\n  <small id="row-help">A letter from A to F, optional</small>`, choice('checkbox', 'quiet', 'yes', 'I will be quiet', 'required'), '  <button>Hoot</button>')),
      tests: [['The name is required', exists('#name[name="name"][required]')], ['The email address, too', exists('#mail[name="mail"][type="email"][required]')], ['The tickets are an amount', attribute('#tickets', 'type', 'number')], ['From 1', attribute('#tickets', 'min', '1')], ['To 4', attribute('#tickets', 'max', '4')], ['Starting at 1', attribute('#tickets', 'value', '1')], ['The row has a pattern', attribute('#row', 'pattern', '[A-F]')], ['It is optional', exists('#row:not([required])')], ['The hint is there', text('small#row-help', 'A letter from A to F, optional')], ['They belong together', attribute('#row', 'aria-describedby', 'row-help')], ['You have to be quiet', text('label:has([type="checkbox"][name="quiet"][value="yes"][required])', 'I will be quiet')], ['There are four labels with `for`', count('label[for="name"], label[for="mail"], label[for="tickets"], label[for="row"]', 4)], ['The button is right', text('form button', 'Hoot')]],
    }),
    task('expert', 'Bake sale', {
      prompt: 'People sign up what they will bake. Each `id` is also the `name`:\n\n- a list `Cake` (`cake`), required, with `Please choose` (empty), `Apple` (`apple`) and `Mud` (`mud`)\n- `Pieces` (`pieces`): from `6` to `48`, in steps of `6`, required\n- `Ready on` (`ready`): a date from `2027-05-01` to `2027-05-03`, required\n- `Message` (`note`): a `<textarea>` with at most 200 letters. Its label says `Message (optional)`\n- the button says `I will bake`, and a second one `Show the list` doesn\'t send anything',
      starter: page(LOOK, ''),
      hint: '`maxlength` works for a `<textarea>`, too.',
      solution: page(LOOK, form(select('cake', 'Cake', [['', 'Please choose'], ['apple', 'Apple'], ['mud', 'Mud']], 'required'), field('pieces', 'Pieces', 'number', 'min="6" max="48" step="6" required'), field('ready', 'Ready on', 'date', 'min="2027-05-01" max="2027-05-03" required'), '  <label for="note">Message (optional)</label>\n  <textarea id="note" name="note" maxlength="200"></textarea>', '  <button>I will bake</button>\n  <button type="button">Show the list</button>')),
      tests: [['A cake has to be chosen', exists('select#cake[name="cake"][required]')], ['"Please choose" doesn\'t count', text('option[value=""]', 'Please choose')], ['There is a mud cake', text('option[value="mud"]', 'Mud')], ['At least 6 pieces', attribute('#pieces', 'min', '6')], ['At most 48', attribute('#pieces', 'max', '48')], ['In steps of 6', attribute('#pieces', 'step', '6')], ['The day is a date', exists('#ready[type="date"][required]')], ['From May 1', attribute('#ready', 'min', '2027-05-01')], ['To May 3', attribute('#ready', 'max', '2027-05-03')], ['The message is short', attribute('textarea#note', 'maxlength', '200')], ['It is optional', text('label[for="note"]', 'Message (optional)')], ['One button sends', text('button:not([type="button"])', 'I will bake')], ['One doesn\'t', text('button[type="button"]', 'Show the list')]],
    }),
  ],
  questions: [
    mc('What does `required` do?', ['The form can\'t be sent as long as the field is empty', 'It marks the field red', 'It fills in the field', 'It sends the form'], 0, 'The browser says which field is missing.'),
    mc('Which numbers does `min="0" max="10" step="5"` accept?', ['0, 5 and 10', '0 to 10', '5 only', '0 and 10'], 0, 'In steps of five, starting at the smallest.'),
    mc('What fits `pattern="[A-Z]{2}[0-9]"`?', ['`AB7`', '`ab7`', '`A77`', '`ABC7`'], 0, 'Two capital letters and one digit.'),
    mc('Why does a pattern need a hint below the field?', ['Nobody can guess what is asked for', 'Otherwise it doesn\'t work', 'So that the form gets longer', 'The browser needs it'], 0, 'With `aria-describedby`, it is read out, too.'),
    mc('What is wrong with `minlength="5"` for a name?', ['There are people called Bo, Li and Ida', 'Names have no letters', '5 is too few', 'Nothing'], 0, 'Every rule that is too strict sends somebody away.'),
    mc('Do these rules protect the program that receives the form?', ['No, it has to check everything again', 'Yes, completely', 'Only with `pattern`', 'Only on phones'], 0, 'Anyone can get around them. They are help for friendly people.'),
    mc('Which `type` checks by itself whether there is an @?', ['`email`', '`text`', '`url`', '`search`'], 0, 'And on phones, it shows the right keyboard.', shows(page('', '<input type="email" value="no">'), exists('input:invalid'))),
    mc('A radio group has to be answered. What is enough?', ['`required` on one of them', '`required` on the form', '`checked` on all', 'A pattern'], 0, 'It counts for the whole group with this name.'),
    qShort('Which attribute says that a field has to be filled in?', 'required', 'It stands there alone, without a value.'),
  ],
})
