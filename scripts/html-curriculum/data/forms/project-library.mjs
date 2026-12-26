// Forms and tables side quest (easy): Opening hours and a library card.
import { attribute, count, exists, fits, makeProject, mc, order, page, PHONE, qShort, snippet, style, task, text } from '../_builders.mjs'
import { has, on, sheet, styled } from '../_css.mjs'
import { choice, field, form, group, table } from '../_html.mjs'

const HOURS = table({ caption: 'Opening hours', head: ['Day', 'Open'], rows: [['Monday', '10 to 6'], ['Wednesday', '2 to 8'], ['Saturday', '10 to 1']], first: 'th', scope: true })
const F1 = field('name', 'Name', 'text', 'autocomplete="name" required')
const F2 = field('mail', 'Email', 'email', 'autocomplete="email" required')
const G = group('What do you read?', choice('checkbox', 'read', 'crime', 'Crime'), choice('checkbox', 'read', 'love', 'Love'), choice('checkbox', 'read', 'end', 'Only the last page'))
const FORM = form(F1, F2, G, '  <button>Get my card</button>')
const HTML = `<h1>Library on the hill</h1>\n${HOURS}\n<h2>Your card</h2>\n${FORM}`
const S1 = 'body{font-family:Georgia, serif;max-width:560px;margin:0 auto;padding:16px} table{border-collapse:collapse;width:100%} caption{text-align:left;font-weight:bold;padding-bottom:8px} th, td{text-align:left;padding:10px 0;border-bottom:1px solid tan}'
const S2 = 'form{display:grid;gap:8px} #name, #mail, button{font:inherit;padding:12px;border-radius:6px} #name, #mail{border:1px solid sienna;margin-bottom:8px}'
const S3 = 'fieldset{border:0;padding:0;margin:0 0 12px} fieldset label{display:block;padding:8px 0} form{accent-color:sienna} button{border:0;background-color:sienna;color:white} :focus-visible{outline:3px solid orange;outline-offset:2px}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('easy', {
  id: 'proj_library',
  title: 'A library on the hill',
  paragraphs: [
    'The library on the hill has 4,000 books, one cat, and a notebook in which people sign up. The cat has slept on the notebook since Tuesday.',
    'So there will be a page now, with two parts:\n\n- a **table** with the opening hours\n- a **form** for a library card',
    'You write the table, then the form piece by piece. At the end, both get the same style.',
  ],
  sandboxCode: page(css(S1, S2, S3), HTML),
  sandboxSnippets: [
    snippet('Only the HTML', HTML),
    snippet('In dark blue', page(css(S1, S2, S3).replaceAll('sienna', 'midnightblue').replace('tan', 'lightsteelblue'), HTML)),
  ],
  challenges: [
    task('easy', 'When is it open?', {
      prompt: 'Write the table with the title `Opening hours`:\n\n| Day | Open |\n| --- | --- |\n| Monday | 10 to 6 |\n| Wednesday | 2 to 8 |\n| Saturday | 10 to 1 |\n\nIt has a `thead` and a `tbody`. The days are headings, too.',
      starter: page(sheet('th, td{padding:8px;text-align:left}'), '<h1>Library on the hill</h1>'),
      hint: 'In the body, each row is a `<th>` and a `<td>`.',
      solution: page(sheet('th, td{padding:8px;text-align:left}'), `<h1>Library on the hill</h1>\n${HOURS}`),
      tests: [['The title is right', text('table > caption', 'Opening hours')], ['There are two headings in the head', count('thead > tr > th', 2)], ['There are three days in the body', count('tbody > tr > th:first-child', 3)], ['On Monday, it is open from 10 to 6', text('tbody > tr:nth-child(1) > td', '10 to 6')], ['On Wednesday, from 2 to 8', text('tbody > tr:nth-child(2) > td', '2 to 8')], ['The last day is Saturday', text('tbody > tr:nth-child(3) > th', 'Saturday')], ['From 10 to 1', text('tbody > tr:nth-child(3) > td', '10 to 1')]],
    }),
    task('easy', 'Who are you?', {
      prompt: 'Write the form with two fields and a button. The `id` is also the `name`:\n\n- `Name` (`name`)\n- `Email` (`mail`), with the right type\n- both are required, and the browser fills them in (`autocomplete`)\n- the button says `Get my card`',
      starter: page(sheet('label, input, button{display:block;margin-bottom:8px}'), '<h2>Your card</h2>'),
      hint: '`autocomplete="name"` and `autocomplete="email"`.',
      solution: page(sheet('label, input, button{display:block;margin-bottom:8px}'), `<h2>Your card</h2>\n${form(F1, F2, '  <button>Get my card</button>')}`),
      tests: [['The name has a label', text('label[for="name"]', 'Name')], ['The email address, too', text('label[for="mail"]', 'Email')], ['The name is required', exists('form #name[name="name"][required]')], ['The email address, too', exists('form #mail[name="mail"][type="email"][required]')], ['The browser fills in the name', attribute('#name', 'autocomplete', 'name')], ['And the email address', attribute('#mail', 'autocomplete', 'email')], ['The button is right', text('form button', 'Get my card')]],
    }),
    task('medium', 'What do you read?', {
      prompt: 'Between the email address and the button comes a group with the title `What do you read?`. In it are three checkboxes with the name `read`, each in its label: `Crime` (`crime`), `Love` (`love`) and `Only the last page` (`end`).',
      starter: page(sheet('label, input, button{display:block;margin-bottom:8px} label input{display:inline}'), form(F1, F2, '  <button>Get my card</button>')),
      hint: 'A `<fieldset>` with a `<legend>`.',
      solution: page(sheet('label, input, button{display:block;margin-bottom:8px} label input{display:inline}'), FORM),
      tests: [['The group has a title', text('form > fieldset > legend', 'What do you read?')], ['It has three boxes', count('fieldset label > input[type="checkbox"][name="read"]', 3)], ['One is for crime', text('label:has([value="crime"])', 'Crime')], ['One for love', text('label:has([value="love"])', 'Love')], ['One for the last page', text('label:has([value="end"])', 'Only the last page')], ['It stands in the right place', order('#mail', 'fieldset', 'button')]],
    }),
    styled('medium', 'A quiet table', {
      html: `<h1>Library on the hill</h1>\n${HOURS}`, after: css(S1),
      prompt: '- the page uses Georgia (then `serif`), is at most `560px` wide, stands in the middle (`margin: 0 auto`), and has a padding of `16px`\n- the table is `100%` wide, and its lines lie on each other\n- the `caption` stands on the left, bold, with `8px` of padding below\n- all cells have text on the left, a padding of `10px 0`, and a line below of `1px solid tan`',
      hint: 'Four rules: `body`, `table`, `caption`, and `th, td`.',
      tests: [...on('body', { 'The page isn\'t too wide': 'max-width: 560px', 'It has a padding': 'padding: 16px' }), ['It stands in the middle', has('body', 'margin(-inline)?', '[^;]*auto')], ['It uses Georgia', has('body', 'font-family', '["\']?Georgia')], ['The lines lie on each other', style('table', 'border-collapse', 'collapse')], ['The table is as wide as the page', has('table', 'width', '100%')], ...on('caption', { 'The title stands on the left': 'text-align: left', 'It is bold': 'font-weight: 700', 'It has some air below': 'padding-bottom: 8px' }), ...on('th, td', { 'The text stands on the left': 'text-align: left', 'The cells have air': 'padding: 10px 0', 'And a thin line below': 'border-bottom: 1px solid tan' })],
    }),
    styled('hard', 'Good fields', {
      html: FORM, before: css('body{font-family:Georgia, serif;padding:16px} fieldset label{display:block}'), after: css('body{font-family:Georgia, serif;padding:16px} fieldset label{display:block}', S2),
      prompt: '- the `form` is a grid with a gap of `8px`\n- `#name`, `#mail` and the `button` have the font of the page, a padding of `12px`, and corners of `6px`\n- `#name` and `#mail` have a border of `1px solid sienna`, and `8px` of margin below\n\nWhy not simply `input`? Because the checkboxes shouldn\'t change.',
      hint: '`#name, #mail, button { … }`',
      tests: [...on('form', { 'The form is a grid': 'display: grid', 'With a gap': 'row-gap: 8px' }), ...on('#name, #mail, button', { 'They have the font of the page': 'font-family: inherit', 'And its size': 'font-size: inherit', 'A padding': 'padding: 12px', 'And round corners': 'border-radius: 6px' }), ...on('#name, #mail', { 'The fields have a thin border': 'border: 1px solid sienna', 'And some air below': 'margin-bottom: 8px' }), ['The checkboxes are as before', style('[type="checkbox"]', 'padding', '0px')]],
    }),
    task('expert', 'The whole library', {
      prompt: 'Now write the whole page. All the rules from before are there already. In the HTML stand an `h1` (`Library on the hill`), the table, an `h2` (`Your card`) and the form, exactly as before.\n\nThe rest of the CSS is new:\n\n- the `fieldset` has no border, no padding, and `0 0 12px` as its margin. Its labels are blocks with a padding of `8px 0`\n- the form colors its boxes `sienna`\n- the button has no border, and is `sienna` with `white` text\n- everything with the focus (`:focus-visible`) has an `outline` of `3px solid orange`, `2px` away',
      starter: page(css(S1, S2), '<h1>Library on the hill</h1>\n'),
      hint: 'The boxes get their color with `accent-color`.',
      solution: page(css(S1, S2, S3), HTML),
      tests: [['The headings are there', order('h1', 'table', 'h2', 'form')], ['There are three days', count('tbody > tr', 3)], ['The table has a title', text('caption', 'Opening hours')], ['The second heading is right', text('h2', 'Your card')], ['Both fields are required', count('form #name[required], form #mail[type="email"][required]', 2)], ['There are three boxes', count('fieldset label > input[type="checkbox"][name="read"]', 3)], ['The question is there', text('fieldset > legend', 'What do you read?')], ...on('fieldset', { 'The group has no border': 'border-width: 0', 'No padding': 'padding: 0', 'And air below': 'margin: 0 0 12px' }), ...on('fieldset label', { 'Its labels are blocks': 'display: block', 'Easy to hit': 'padding: 8px 0' }), ['The boxes are brown', style('form', 'accent-color', 'sienna')], ...on('button', { 'The button has no border': 'border-width: 0', 'It is brown': 'background-color: sienna', 'Its text is white': 'color: white' }), ['The focus can be seen', has(':focus-visible', 'outline', '3px\\s+solid\\s+orange')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why are the days in this table a `<th>`?', ['They are the headings of their rows', 'So that they are on the left', 'Because they are words', 'A `<td>` can\'t hold a day'], 0, 'With `scope="row"`, that is even clearer.'),
    mc('Why are there checkboxes for the kinds of books, and not radio buttons?', ['You can like more than one', 'They are smaller', 'Radio buttons need a list', 'There are only three'], 0, 'As many as you like, or none.'),
    mc('What does `autocomplete="email"` save?', ['Typing', 'Room on the page', 'The label', 'The rule `required`'], 0, 'The browser knows the address already.'),
    mc('Why does the rule use `#name, #mail` and not `input`?', ['The checkboxes are `input`, too', 'An `id` is faster', '`input` can\'t have a border', 'Because of the button'], 0, 'With a wide padding, they would look strange.'),
    mc('What is the title of a group of fields?', ['`<legend>`', '`<caption>`', '`<label>`', '`<title>`'], 0, 'And `<caption>` is the title of a table.'),
    qShort('Which property makes one common line out of two in a table?', 'border-collapse', 'With the value `collapse`.'),
  ],
})
