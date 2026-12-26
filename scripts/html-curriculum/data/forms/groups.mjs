// Forms and tables: Keeping it tidy. fieldset, legend, headings, order and disabled.
import { attribute, count, exists, makeTopic, mc, MDN, order, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, on, sheet, styled as css } from '../_css.mjs'
import { area, choice, field, form, group, select } from '../_html.mjs'

const LOOK = sheet('label{display:block;margin-bottom:6px} fieldset{margin-bottom:16px}')
const SHIP = group('How should it arrive?', choice('radio', 'way', 'post', 'By mail'), choice('radio', 'way', 'snail', 'By snail'))
const LIST = sheet('label, input, select, textarea{display:block} input, select, textarea{margin-bottom:12px} label input{display:inline;margin:0} label:has(input){margin-bottom:12px}')

export default makeTopic({
  id: 'groups',
  title: 'Keeping it tidy',
  paragraphs: [
    'Two fields are easy to grasp. With fifteen, people need help. The first help is to put things together that belong together:',
    demo(LOOK, form(SHIP, '  <button>Continue</button>')),
    '`<fieldset>` is the group, and `<legend>` is its title, always as the first thing in it. A screen reader then says "How should it arrive? By mail". Without the legend, somebody would only hear "By mail", and wonder what it is about.',
    '**So every group of radio buttons and checkboxes belongs into a `<fieldset>`.** The question is the legend.',
    'The browser draws a frame around it. If you don\'t like it: `border: 0; padding: 0; margin: 0`. The meaning stays.',
    '**Turned off.** `disabled` turns off a field or a button. If you write it on the `<fieldset>`, all the fields in it are off at once. What is turned off isn\'t sent.',
    '**A few rules for forms that people like to fill in:**\n\n- Ask only for what you need. Every field less brings more answers.\n- Begin with the easy questions.\n- One column is best. In two, the eye jumps back and forth.\n- Put the label **above** its field. That works on every screen.\n- The button says what happens: `Order now`, not `OK` or `Submit`.\n- Divide long forms into parts with headings.',
  ],
  sandboxCode: page(LOOK, form(SHIP, '  <button>Continue</button>')),
  sandboxSnippets: [
    snippet('Without the frame', page(sheet('fieldset{border:0;padding:0;margin:0} legend{font-weight:bold;padding:0;margin-bottom:8px} label{display:block;margin-bottom:6px}'), form(SHIP))),
    snippet('All off', page(LOOK, form(SHIP.replace('<fieldset>', '<fieldset disabled>'), '  <button disabled>Sold out</button>'))),
    snippet('Two groups', page(LOOK, form(group('Size', choice('radio', 'size', 's', 'S'), choice('radio', 'size', 'l', 'L')), group('Extras', choice('checkbox', 'x', 'bow', 'With a bow'), choice('checkbox', 'x', 'bell', 'With a bell')), '  <button>Order the hat</button>'))),
  ],
  readMore: MDN('Learn_web_development/Extensions/Forms/How_to_structure_a_web_form', 'MDN: How to structure a web form'),
  challenges: [
    task('easy', 'It needs a title', {
      prompt: 'Yes or no to what? Give the group the title `Do you snore?`.',
      starter: page(LOOK, form(group('x', choice('radio', 'snore', 'yes', 'Yes'), choice('radio', 'snore', 'no', 'No, never')).replace('    <legend>x</legend>\n', ''), '  <button>Next</button>')),
      hint: 'A `<legend>` as the first thing in the `<fieldset>`.',
      solution: page(LOOK, form(group('Do you snore?', choice('radio', 'snore', 'yes', 'Yes'), choice('radio', 'snore', 'no', 'No, never')), '  <button>Next</button>')),
      tests: [['The group has a title', text('fieldset > legend:first-child', 'Do you snore?')], ['Both answers are still in it', count('fieldset input', 2)]],
    }),
    task('easy', 'Sold out', {
      prompt: 'There are no more large boats. Turn off this choice, and leave the others on.',
      starter: page(LOOK, form(group('Which boat?', choice('radio', 'boat', 's', 'Small'), choice('radio', 'boat', 'm', 'Medium'), choice('radio', 'boat', 'l', 'Large (sold out)')))),
      hint: 'The word `disabled` on the right `<input>`.',
      solution: page(LOOK, form(group('Which boat?', choice('radio', 'boat', 's', 'Small'), choice('radio', 'boat', 'm', 'Medium'), choice('radio', 'boat', 'l', 'Large (sold out)', 'disabled')))),
      tests: [['The large one is off', exists('input[value="l"][disabled]')], ['The others are on', count('input:not([disabled])', 2)]],
    }),
    css('easy', 'Without the frame', {
      html: form(SHIP), before: sheet('label{display:block;margin-bottom:6px}'), after: sheet('label{display:block;margin-bottom:6px} fieldset{border:0;padding:0;margin:0} legend{padding:0;font-weight:bold}'),
      prompt: 'Keep the group, but take away its look: the `fieldset` has no border, no padding and no margin. The `legend` has no padding, and is bold.',
      hint: 'Three times `0`.',
      tests: [...on('fieldset', { 'There is no frame': 'border-width: 0', 'No padding': 'padding: 0', 'No margin': 'margin: 0' }), ...on('legend', { 'The title is bold': 'font-weight: 700', 'It has no padding': 'padding: 0' })],
    }),
    task('medium', 'Two groups', {
      prompt: 'Four choices in a row, and nobody knows what belongs together. Make two groups:\n\n- `Meal`, with `Breakfast` and `Dinner`\n- `Table`, with `Inside` and `Outside`',
      starter: page(LOOK, form(choice('radio', 'meal', 'breakfast', 'Breakfast'), choice('radio', 'meal', 'dinner', 'Dinner'), choice('radio', 'table', 'in', 'Inside'), choice('radio', 'table', 'out', 'Outside'), '  <button>Reserve</button>')),
      hint: 'Two `<fieldset>`, each with its `<legend>`.',
      solution: page(LOOK, form(group('Meal', choice('radio', 'meal', 'breakfast', 'Breakfast'), choice('radio', 'meal', 'dinner', 'Dinner')), group('Table', choice('radio', 'table', 'in', 'Inside'), choice('radio', 'table', 'out', 'Outside')), '  <button>Reserve</button>')),
      tests: [['There are two groups', count('form > fieldset', 2)], ['The first is the meal', text('fieldset:nth-of-type(1) > legend:first-child', 'Meal')], ['The second is the table', text('fieldset:nth-of-type(2) > legend:first-child', 'Table')], ['The meals stand in the first', count('fieldset:nth-of-type(1) input[name="meal"]', 2)], ['The tables in the second', count('fieldset:nth-of-type(2) input[name="table"]', 2)], ['The button stands below them', exists('form > fieldset + button')]],
    }),
    task('medium', 'What happens here?', {
      prompt: '`OK` and `Submit` don\'t say anything. This form sends a postcard for $2. Let the button say `Send postcard for $2`. The other one goes back, and should say `Back`. Make sure that it does **not** send the form.',
      starter: page(LIST, form(field('to', 'To'), area('text', 'Your message'), '  <button>OK</button>\n  <button>Submit</button>')),
      hint: '`type="button"` for the second one.',
      solution: page(LIST, form(field('to', 'To'), area('text', 'Your message'), '  <button>Send postcard for $2</button>\n  <button type="button">Back</button>')),
      tests: [['The first button says what happens', text('button:not([type="button"])', 'Send postcard for $2')], ['The second goes back', text('button[type="button"]', 'Back')], ['There are only two', count('button', 2)]],
    }),
    task('medium', 'All at once', {
      prompt: 'On Mondays, nothing gets delivered. Turn off the whole group `Delivery` with **one** word. The rest of the form still works.',
      starter: page(LIST, form(field('name', 'Name'), group('Delivery', field('street', 'Street'), choice('checkbox', 'bell', 'yes', 'Ring the bell')), '  <button>Order</button>')),
      hint: 'A `<fieldset>` can have `disabled`.',
      solution: page(LIST, form(field('name', 'Name'), group('Delivery', field('street', 'Street'), choice('checkbox', 'bell', 'yes', 'Ring the bell')).replace('<fieldset>', '<fieldset disabled>'), '  <button>Order</button>')),
      tests: [['The group is off', exists('fieldset[disabled]')], ['One word was enough', count('[disabled]', 1)], ['The street is off, too', exists('#street:disabled')], ['The name still works', exists('#name:enabled')]],
    }),
    task('hard', 'Ask for less', {
      prompt: 'A newsletter about moss asks for eight things. Only two are needed. Leave the email address and the question `How often?`:\n\n- delete all the other fields with their labels\n- `How often?` becomes a group with two radio buttons, the name `often`: `Weekly` (`week`) and `Monthly` (`month`, already chosen)\n- the button says `Subscribe to moss`',
      starter: page(LIST, form(field('first', 'First name'), field('last', 'Last name'), field('born', 'Birthday', 'date'), field('street', 'Street'), field('town', 'Town'), field('phone', 'Phone', 'tel'), field('mail', 'Email', 'email', 'required'), field('often', 'How often?'), '  <button>Submit</button>')),
      hint: 'Deleting is work, too. Six labels and six fields go away.',
      solution: page(LIST, form(field('mail', 'Email', 'email', 'required'), group('How often?', choice('radio', 'often', 'week', 'Weekly'), choice('radio', 'often', 'month', 'Monthly', 'checked')), '  <button>Subscribe to moss</button>')),
      tests: [['Only three fields are left', count('input', 3)], ['One is the email address', exists('#mail[type="email"][required]')], ['With its label', text('label[for="mail"]', 'Email')], ['There is a question', text('fieldset > legend', 'How often?')], ['It has two answers', count('fieldset label > input[type="radio"][name="often"]', 2)], ['Monthly is chosen', exists('input[value="month"][checked]')], ['The button says what happens', text('form button', 'Subscribe to moss')]],
    }),
    task('hard', 'Parts with headings', {
      prompt: 'Write a longer form in two parts. Each part is a `<fieldset>` whose `<legend>` holds an `h2`:\n\n- `You`: the fields `Name` (`name`) and `Email` (`mail`, with the right type)\n- `Your hedgehog`: the field `Its name` (`pet`), and the list `Mood` (`mood`) with `Round` and `Prickly`\n\nThe `id` is also the `name`. The button `Register both` stands below. Above the form stands the `h1` `Hedgehog register`.',
      starter: page(LIST, ''),
      hint: '`<legend><h2>You</h2></legend>`',
      solution: page(LIST, `<h1>Hedgehog register</h1>\n${form(group('<h2>You</h2>', field('name', 'Name'), field('mail', 'Email', 'email')), group('<h2>Your hedgehog</h2>', field('pet', 'Its name'), select('mood', 'Mood', ['Round', 'Prickly'])), '  <button>Register both</button>')}`),
      tests: [['The heading is right', text('h1', 'Hedgehog register')], ['There are two parts', count('form > fieldset', 2)], ['The first is about you', text('fieldset:nth-of-type(1) > legend > h2', 'You')], ['The second is about the hedgehog', text('fieldset:nth-of-type(2) > legend > h2', 'Your hedgehog')], ['Your name and email stand in the first', count('fieldset:nth-of-type(1) input#name, fieldset:nth-of-type(1) input#mail[type="email"]', 2)], ['The hedgehog has a name', exists('fieldset:nth-of-type(2) input#pet[name="pet"]')], ['And a mood', count('fieldset:nth-of-type(2) select#mood > option', 2)], ['All have a label', count('label[for="name"], label[for="mail"], label[for="pet"], label[for="mood"]', 4)], ['The button is right', text('form > button', 'Register both')], ['The order is right', order('h1', '#name', '#mail', '#pet', '#mood', 'button')]],
    }),
    task('expert', 'A survey', {
      prompt: 'Write a survey about a nap, with the `h1` `How was your nap?` and these parts:\n\n- the group `Overall`: radio buttons `rating` with `Good` (`good`), `Very good` (`very`) and `Still asleep` (`asleep`). One of them is required\n- the group `What helped?`: checkboxes `help` with `Pillow` (`pillow`), `Rain` (`rain`) and `A boring meeting` (`meeting`)\n- the field `Anything else? (optional)`, a `<textarea>` with the `id` and the `name` `more`\n- the button `Send and lie down again`\n\nThe groups have no border, no padding, and `24px` of margin below (`0 0 24px`). The legends are bold. Labels are blocks with a padding of `8px 0`, so that a thumb can hit them.',
      starter: page('', ''),
      hint: '`required` on the first radio button is enough for its group.',
      solution: page(sheet('fieldset{border:0;padding:0;margin:0 0 24px} legend{font-weight:bold} label{display:block;padding:8px 0}'), `<h1>How was your nap?</h1>\n${form(group('Overall', choice('radio', 'rating', 'good', 'Good', 'required'), choice('radio', 'rating', 'very', 'Very good'), choice('radio', 'rating', 'asleep', 'Still asleep')), group('What helped?', choice('checkbox', 'help', 'pillow', 'Pillow'), choice('checkbox', 'help', 'rain', 'Rain'), choice('checkbox', 'help', 'meeting', 'A boring meeting')), area('more', 'Anything else? (optional)'), '  <button>Send and lie down again</button>')}`),
      tests: [['The heading is right', text('h1', 'How was your nap?')], ['The first group has its title', text('fieldset:nth-of-type(1) > legend', 'Overall')], ['It has three answers', count('fieldset:nth-of-type(1) label > input[type="radio"][name="rating"]', 3)], ['One is required', exists('input[name="rating"][required]')], ['The second group has its title', text('fieldset:nth-of-type(2) > legend', 'What helped?')], ['It has three boxes', count('fieldset:nth-of-type(2) label > input[type="checkbox"][name="help"]', 3)], ['One is the meeting', text('label:has([value="meeting"])', 'A boring meeting')], ['There is room for more', exists('textarea#more[name="more"]:not([required])')], ['Its label is right', text('label[for="more"]', 'Anything else? (optional)')], ['The button is right', text('form button', 'Send and lie down again')], ...on('fieldset', { 'The groups have no border': 'border-width: 0', 'No padding': 'padding: 0', 'And air below': 'margin: 0 0 24px' }), ['The titles are bold', style('legend', 'font-weight', '700')], ...on('label', { 'The labels are blocks': 'display: block', 'A thumb can hit them': 'padding: 8px 0' })],
    }),
    task('expert', 'Pack the parcel', {
      prompt: 'Write a form to send a parcel. The `id` is also the `name`:\n\n- group `From`: `Your name` (`from`), required, filled in by the browser (`name`)\n- group `To`: `Name` (`to`), required, and `Address` (`address`), a `<textarea>` with 3 rows, required\n- group `Size`: radio buttons `size` with `Shoebox` (`s`, already chosen), `Fridge` (`m`) and `Garage` (`l`, turned off)\n- a checkbox **outside** of the groups: `Something in it is alive`, with the name `alive` and the value `yes`\n- the button `Send parcel`, and a button `Cancel` that sends nothing\n\nThe form is a grid with a gap of `16px`, at most `460px` wide.',
      starter: page(sheet('label{display:block}'), ''),
      hint: 'Three `<fieldset>`, each with a `<legend>` as its first child.',
      solution: page(sheet('label{display:block} form{display:grid;gap:16px;max-width:460px}'), form(group('From', field('from', 'Your name', 'text', 'autocomplete="name" required')), group('To', field('to', 'Name', 'text', 'required'), area('address', 'Address', 'rows="3" required')), group('Size', choice('radio', 'size', 's', 'Shoebox', 'checked'), choice('radio', 'size', 'm', 'Fridge'), choice('radio', 'size', 'l', 'Garage', 'disabled')), choice('checkbox', 'alive', 'yes', 'Something in it is alive'), '  <button>Send parcel</button>\n  <button type="button">Cancel</button>')),
      tests: [['There are three groups', count('form > fieldset > legend:first-child', 3)], ['The first is "From"', text('fieldset:nth-of-type(1) > legend', 'From')], ['The second is "To"', text('fieldset:nth-of-type(2) > legend', 'To')], ['The third is "Size"', text('fieldset:nth-of-type(3) > legend', 'Size')], ['Your name is required', exists('fieldset:nth-of-type(1) #from[name="from"][required]')], ['The browser fills it in', attribute('#from', 'autocomplete', 'name')], ['The other name, too', exists('fieldset:nth-of-type(2) #to[name="to"][required]')], ['There is room for the address', exists('fieldset:nth-of-type(2) textarea#address[rows="3"][required]')], ['There are three sizes', count('fieldset:nth-of-type(3) label > input[type="radio"][name="size"]', 3)], ['The shoebox is chosen', exists('input[value="s"][checked]')], ['The garage is off', exists('input[value="l"][disabled]')], ['The question about life stands alone', text('form > label:has([type="checkbox"][name="alive"][value="yes"])', 'Something in it is alive')], ['One button sends', text('button:not([type="button"])', 'Send parcel')], ['One doesn\'t', text('button[type="button"]', 'Cancel')], ...on('form', { 'The form is a grid': 'display: grid', 'With a gap': 'row-gap: 16px', 'It isn\'t too wide': 'max-width: 460px' })],
    }),
  ],
  questions: [
    mc('What is a `<legend>`?', ['The title of a `<fieldset>`', 'The title of the page', 'An old story', 'The label of one field'], 0, 'It is always the first thing in the group.'),
    mc('Why do radio buttons belong into a `<fieldset>`?', ['A screen reader then reads the question with every answer', 'Otherwise they can\'t be chosen', 'So that they get a frame', 'So that they stand side by side'], 0, '"By mail" alone doesn\'t say what it is about.'),
    mc('What does `disabled` on a `<fieldset>` do?', ['All the fields in it are off', 'Only the legend is off', 'The group is hidden', 'Nothing'], 0, 'One word for the whole group.', shows(page('', '<fieldset disabled><input></fieldset>'), exists('input:disabled'))),
    mc('What happens to the answer of a field that is `disabled`?', ['It isn\'t sent', 'It is sent as "off"', 'It is sent twice', 'It is deleted on the server'], 0, 'As if the field weren\'t there.'),
    mc('Which button text is best?', ['`Order now for $12`', '`OK`', '`Submit`', '`Click here`'], 0, 'It says what will happen.'),
    mc('Where should the label stand?', ['Above its field', 'Below its field', 'Only in the field', 'At the end of the form'], 0, 'That works on every screen, and the eye moves in one line.'),
    mc('A form asks for 12 things, but only 4 are needed. What do you do?', ['Delete 8', 'Make 8 smaller', 'Make all 12 required', 'Hide 8 at the bottom'], 0, 'Every field less brings more answers.'),
    mc('How do you take away the frame of a `<fieldset>`?', ['`border: 0;`', '`frame: none;`', '`outline: 0;`', 'You take a `div` instead'], 0, 'With a `div`, the meaning would be lost.'),
    qShort('Which element puts fields together into a group?', 'fieldset', 'Together with its `<legend>`.'),
  ],
})
