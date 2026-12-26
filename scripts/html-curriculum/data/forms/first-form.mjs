// Forms and tables: Your first form. form, label, input, name, button.
import { attribute, count, exists, makeTopic, mc, MDN, order, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, on, sheet } from '../_css.mjs'
import { field, form } from '../_html.mjs'

const LOOK = sheet('label, input, button{display:block} input{margin-bottom:12px}')
const GUEST = form(field('guest', 'Your name'), field('dish', 'What do you bring?'), '  <button>Send</button>')
/** Label and field belong together, one way or the other. */
const linked = (id) => exists(`form:has(label[for="${id}"]) input#${id}, label > input#${id}`)

export default makeTopic({
  id: 'first-form',
  title: 'Your first form',
  paragraphs: [
    'So far, your pages have told something. With a form, people can answer: they search, sign in, order, and write to you.',
    demo(LOOK, GUEST),
    '- `<form>` is the whole form.\n- `<label>` says what belongs into a field.\n- `<input>` is the field. It stands alone, without a closing tag.\n- `<button>` sends the form.',
    '**The label and its field belong together.** The `for` of the label is the same as the `id` of the field. Try it out: click on the words "Your name", and the cursor jumps into the field. For small checkboxes that is a blessing. And a screen reader reads the label when somebody comes into the field.',
    'There is a second way: put the field **into** the label. Then you need neither `for` nor `id`.',
    '**name** is what the field is called when it is sent. Without a `name`, it isn\'t sent at all. If somebody writes "Bo" and "Soup", `guest=Bo&dish=Soup` arrives.',
    'Where does it go? That stands in the `action` of the form: `<form action="/guests" method="post">`. There, a program has to be waiting for it. That is the work of other languages, such as Python. Here you build what people see, and nothing is really sent.',
    'A `<button>` in a form always sends it. If it should do something else, write `type="button"`.',
  ],
  sandboxCode: page(LOOK, GUEST),
  sandboxSnippets: [
    snippet('Field in the label', page('', '<form>\n  <label>Your name <input name="guest"></label>\n  <button>Send</button>\n</form>')),
    snippet('Not connected', page(LOOK, '<form>\n  <label>Click on me, nothing happens</label>\n  <input name="a">\n  <label for="b">Click on me!</label>\n  <input id="b" name="b">\n</form>')),
    snippet('Already filled in', page(LOOK, form(field('town', 'Your town', 'text', 'value="Foggy Bottom"'), '  <button>That is right</button>'))),
  ],
  readMore: MDN('Learn_web_development/Extensions/Forms/Your_first_form', 'MDN: Your first form'),
  challenges: [
    task('easy', 'Belong together', {
      prompt: 'Label and field don\'t know each other yet. Connect them, with the `id` `town` for the field.',
      starter: page(LOOK, '<form>\n  <label>Your town</label>\n  <input name="town">\n  <button>Send</button>\n</form>'),
      hint: 'The field gets `id="town"`, and the label `for="town"`.',
      solution: page(LOOK, '<form>\n  <label for="town">Your town</label>\n  <input id="town" name="town">\n  <button>Send</button>\n</form>'),
      tests: [['The field has its `id`', exists('input#town')], ['The label belongs to it', attribute('label', 'for', 'town')], ['It still has its name', attribute('input', 'name', 'town')]],
    }),
    task('easy', 'One field more', {
      prompt: 'Below the first field, add a second one with its label `Your cat`. The `id` and the `name` are both `cat`.',
      starter: page(LOOK, form(field('guest', 'Your name'), '  <button>Send</button>')),
      hint: 'Copy the two lines above, and change four words.',
      solution: page(LOOK, form(field('guest', 'Your name'), field('cat', 'Your cat'), '  <button>Send</button>')),
      tests: [['The label is right', text('label[for="cat"]', 'Your cat')], ['The field belongs to it', exists('input#cat')], ['It has a name', attribute('#cat', 'name', 'cat')], ['The button comes last', order('#guest', '#cat', 'button')]],
    }),
    task('easy', 'It wouldn\'t arrive', {
      prompt: 'If this form were sent, both answers would be missing, because the fields have no name. Call them `first` and `last`, like their `id`.',
      starter: page(LOOK, form('  <label for="first">First name</label>\n  <input id="first">', '  <label for="last">Last name</label>\n  <input id="last">', '  <button>Send</button>')),
      hint: 'The attribute is called `name`.',
      solution: page(LOOK, form('  <label for="first">First name</label>\n  <input id="first" name="first">', '  <label for="last">Last name</label>\n  <input id="last" name="last">', '  <button>Send</button>')),
      tests: [['The first field has a name', attribute('#first', 'name', 'first')], ['The second, too', attribute('#last', 'name', 'last')], ['The labels still fit', count('label[for]', 2)]],
    }),
    task('medium', 'From nothing', {
      prompt: 'Write a form with one field and a button:\n\n- the label says `Your wish`\n- the field has the `id` and the `name` `wish`\n- the button says `Throw into the well`',
      starter: page(LOOK, ''),
      hint: 'All three stand in a `<form>`.',
      solution: page(LOOK, form(field('wish', 'Your wish'), '  <button>Throw into the well</button>')),
      tests: [['The label is right', text('form label', 'Your wish')], ['Label and field belong together', linked('wish')], ['The field has a name', attribute('form #wish', 'name', 'wish')], ['The button is right', text('form button', 'Throw into the well')]],
    }),
    task('medium', 'Without an id', {
      prompt: 'Do it the other way: put each field **into** its label, behind the words. Then the `for` and the `id` can go away. The names stay.',
      starter: page(sheet('label{display:block;margin-bottom:12px}'), form(field('from', 'From'), field('to', 'To'), '  <button>Search trains</button>')),
      hint: '`<label>From <input name="from" type="text"></label>`',
      solution: page(sheet('label{display:block;margin-bottom:12px}'), '<form>\n  <label>From <input name="from" type="text"></label>\n  <label>To <input name="to" type="text"></label>\n  <button>Search trains</button>\n</form>'),
      tests: [['The fields stand in their labels', count('label > input', 2)], ['There is no `for` any more', count('[for]', 0)], ['And no `id`', count('[id]', 0)], ['The names are still there', exists('label > input[name="from"]')], ['Both', exists('label > input[name="to"]')], ['The words are, too', text('label:first-of-type', 'From')]],
    }),
    task('medium', 'Three mistakes', {
      prompt: 'Something is wrong with this form. Repair it:\n\n- the first label belongs to the wrong field\n- two fields have the same `id` and the same `name`. The second one should be `soup`\n- the button stands outside of the form',
      starter: page(LOOK, '<form>\n  <label for="nme">Name</label>\n  <input id="name" name="name">\n  <label for="soup">Which soup?</label>\n  <input id="name" name="name">\n</form>\n<button>Order</button>'),
      hint: 'An `id` may exist only once on a page.',
      solution: page(LOOK, '<form>\n  <label for="name">Name</label>\n  <input id="name" name="name">\n  <label for="soup">Which soup?</label>\n  <input id="soup" name="soup">\n  <button>Order</button>\n</form>'),
      tests: [['The first label fits', text('label[for="name"]', 'Name')], ['There is only one field "name"', count('#name', 1)], ['The second one is called "soup"', exists('input#soup[name="soup"]')], ['Its label fits', text('label[for="soup"]', 'Which soup?')], ['The button stands in the form', text('form > button', 'Order')]],
    }),
    task('hard', 'Two buttons', {
      prompt: 'A form to write to a lighthouse:\n\n- a field with the label `Subject`, and one with the label `Your ship`. The `id` and the `name` are `subject` and `ship`\n- a button `Send` that sends the form\n- a button `Show preview` that does **not** send it\n- the form says where it goes: the `action` is `/lighthouse`, and the `method` is `post`',
      starter: page(LOOK, ''),
      hint: 'The second button needs `type="button"`.',
      solution: page(LOOK, `<form action="/lighthouse" method="post">\n${field('subject', 'Subject')}\n${field('ship', 'Your ship')}\n  <button>Send</button>\n  <button type="button">Show preview</button>\n</form>`),
      tests: [['The form knows where it goes', attribute('form', 'action', '/lighthouse')], ['And how', attribute('form', 'method', 'post')], ['There is a field for the subject', linked('subject')], ['And one for the ship', linked('ship')], ['Both have a name', count('input[name="subject"], input[name="ship"]', 2)], ['One button sends', text('button:not([type="button"])', 'Send')], ['The other doesn\'t', text('button[type="button"]', 'Show preview')]],
    }),
    task('hard', 'Side by side', {
      prompt: 'Write a search in one line: a `form` with the label `Search`, a field (`id` and `name` are `q`), and the button `Go`.\n\n- the form is a flex row with a gap of `8px`, everything at the same height in the middle, on `lightcyan` with a padding of `12px`\n- the field takes all the free space, and has a padding of `10px`. So that it can get small enough, it gets `min-width: 0`\n- the button has a padding of `10px 16px`',
      starter: page('', ''),
      hint: '`flex: 1;` for the field.',
      solution: page(sheet('form{display:flex;align-items:center;gap:8px;background-color:lightcyan;padding:12px} input{flex:1;min-width:0;padding:10px} button{padding:10px 16px}'), form(field('q', 'Search'), '  <button>Go</button>')),
      tests: [['Label and field belong together', linked('q')], ['The label is right', text('label', 'Search')], ['The field has a name', attribute('#q', 'name', 'q')], ['The button is right', text('form button', 'Go')], ...on('form', { 'The form is a flex row': 'display: flex', 'At the same height': 'align-items: center', 'With a gap': 'column-gap: 8px', 'It is light': 'background-color: lightcyan', 'It has a padding': 'padding: 12px' }), ...on('#q', { 'The field takes the free space': 'flex-grow: 1', 'It may get small': 'min-width: 0', 'It has a padding': 'padding: 10px' }), ['The button has a padding, too', style('button', 'padding', '10px 16px')]],
    }),
    task('expert', 'A guest book', {
      prompt: 'Write a page with an `h1` (`Guest book`) and a form with **three** fields: `Name`, `Where are you from?` and `Favorite duck`. The `id` and the `name` are `name`, `place` and `duck`. The button says `Sign`.\n\n- the form is a grid with a gap of `6px`, at most `360px` wide\n- labels are bold\n- fields have a padding of `10px`, a border of `1px solid gray`, corners of `6px`, and `12px` of margin below\n- the button has a padding of `12px`, without a border (`0`), and is `teal` with `white` text',
      starter: page('', ''),
      hint: 'In a grid with one column, labels and fields stand below each other by themselves.',
      solution: page(sheet('form{display:grid;gap:6px;max-width:360px} label{font-weight:bold} input{padding:10px;border:1px solid gray;border-radius:6px;margin-bottom:12px} button{padding:12px;border:0;background-color:teal;color:white}'), `<h1>Guest book</h1>\n${form(field('name', 'Name'), field('place', 'Where are you from?'), field('duck', 'Favorite duck'), '  <button>Sign</button>')}`),
      tests: [['The heading is right', text('h1', 'Guest book')], ['There are three fields with a name', count('form input[id][name]', 3)], ['The name has its label', linked('name')], ['The place, too', linked('place')], ['And the duck', linked('duck')], ['The last label is right', text('label:last-of-type', 'Favorite duck')], ['The button is right', text('form button', 'Sign')], ...on('form', { 'The form is a grid': 'display: grid', 'With a gap': 'row-gap: 6px', 'It isn\'t too wide': 'max-width: 360px' }), ['The labels are bold', style('label', 'font-weight', '700')], ...on('input', { 'The fields have a padding': 'padding: 10px', 'A thin border': 'border: 1px solid gray', 'Round corners': 'border-radius: 6px', 'And some air below': 'margin-bottom: 12px' }), ...on('button', { 'The button has a padding': 'padding: 12px', 'No border': 'border-width: 0', 'It is green': 'background-color: teal', 'Its text is white': 'color: white' })],
    }),
    task('expert', 'Two forms on one page', {
      prompt: 'On this page, there are a search in the `header`, and a form for a letter in the `main`.\n\n- the `header` holds a `form` with `action="/search"`. In it is a field **in** its label (`Search`), with the name `q`, and a button `Find`\n- the `main` holds an `h1`, and a `form` with `action="/letters"` and `method="post"`. In it are two fields with `for` and `id`: `to` (label `To`) and `text` (label `Your letter`), each with the same `name`. The button says `Seal`\n- `Your name` has already been filled in: a third field `from` in the letter, with the `value` `Me`',
      starter: page(sheet('label{display:block}'), ''),
      hint: '`value="Me"` is what already stands in a field.',
      solution: page(sheet('label{display:block}'), `<header>\n  <form action="/search">\n    <label>Search <input name="q"></label>\n    <button>Find</button>\n  </form>\n</header>\n<main>\n  <h1>A letter</h1>\n  <form action="/letters" method="post">\n${[field('to', 'To'), field('text', 'Your letter'), field('from', 'Your name', 'text', 'value="Me"'), '  <button>Seal</button>'].join('\n').replace(/^/gm, '  ')}\n  </form>\n</main>`),
      tests: [['There are two forms', count('form', 2)], ['The search is in the header', attribute('header form', 'action', '/search')], ['Its field stands in the label', exists('header label > input[name="q"]')], ['Its button is right', text('header form button', 'Find')], ['The letter is in the middle', attribute('main form', 'action', '/letters')], ['It is sent with `post`', attribute('main form', 'method', 'post')], ['"To" has its field', exists('main form:has(label[for="to"]) input#to[name="to"]')], ['The letter, too', exists('main form:has(label[for="text"]) input#text[name="text"]')], ['The name is already filled in', attribute('main #from', 'value', 'Me')], ['It has a label', text('label[for="from"]', 'Your name')], ['The button is right', text('main form button', 'Seal')]],
    }),
  ],
  questions: [
    mc('How do a label and its field belong together?', ['The `for` of the label is the `id` of the field', 'They have the same `class`', 'The label stands above the field', 'The `for` is the `name` of the field'], 0, 'Or the field stands in the label.'),
    mc('What happens if you click on a label that belongs to a field?', ['The cursor jumps into the field', 'The form is sent', 'The label disappears', 'Nothing'], 0, 'And a checkbox gets its check mark.'),
    mc('What is the `name` of a field for?', ['Under this name, the answer is sent', 'It is shown in the field', 'It is the name of the person', 'It connects the label'], 0, 'Without a name, the answer isn\'t sent at all.'),
    mc('What does a `<button>` in a form do, if you say nothing else?', ['It sends the form', 'Nothing', 'It empties the form', 'It opens a page'], 0, 'With `type="button"`, it doesn\'t.'),
    mc('What stands in the `action` of a form?', ['Where the answers go', 'What the button says', 'The color', 'The name of the first field'], 0, 'A program has to be waiting there.'),
    mc('Does `<input>` need a closing tag?', ['No, it stands alone', 'Yes, `</input>`', 'Only with text in it', 'Only in a form'], 0, 'Like `<img>` and `<br>`.'),
    mc('How do you fill in a field in advance?', ['With `value`', 'With text between the tags', 'With `name`', 'With `for`'], 0, '`<input value="Foggy Bottom">`'),
    mc('Two fields have the same `id`. What is the problem?', ['The label only finds the first one', 'The page isn\'t shown', 'Both have the same color', 'There is none'], 0, 'An `id` may exist only once on a page.', shows(page('', '<input id="a"><input id="b">'), count('#a', 1))),
    qShort('Which attribute of the label contains the `id` of the field?', 'for', '`<label for="name">`'),
  ],
})
