// Forms and tables side quest (medium): A train that is always late. Timetable and ticket form.
import { attribute, count, exists, fits, makeProject, mc, page, PHONE, qShort, snippet, style, task, text } from '../_builders.mjs'
import { has, on, sheet, styled } from '../_css.mjs'
import { choice, field, form, group, select, table } from '../_html.mjs'

const HEAD = '  <thead>\n    <tr>\n      <th scope="col" rowspan="2">Train</th>\n      <th scope="colgroup" colspan="2">Leaves</th>\n      <th scope="col" rowspan="2">Reason</th>\n    </tr>\n    <tr>\n      <th scope="col">Plan</th>\n      <th scope="col">Really</th>\n    </tr>\n  </thead>'
const line = ([train, plan, really, why]) => `    <tr>\n      <th scope="row">${train}</th>\n      <td>${plan}</td>\n      <td>${really}</td>\n      <td>${why}</td>\n    </tr>`
const ROWS = [['Snail 1', '8:00', '8:45', 'Cows'], ['Snail 2', '9:00', '9:00', 'A miracle'], ['Snail 3', '10:00', '13:20', 'The cows came back']]
const BODY = `  <tbody>\n${ROWS.map(line).join('\n')}\n  </tbody>`
const BOARD = `<div class="scroll" tabindex="0">\n  <table>\n${`${HEAD}\n${BODY}`.replace(/^/gm, '  ')}\n  </table>\n</div>`
const T1 = select('train', 'Train', ['Snail 1', 'Snail 2', 'Snail 3'])
const T2 = field('day', 'Day', 'date', 'min="2027-01-01" max="2027-12-31" required')
const T3 = field('seats', 'Seats', 'number', 'min="1" max="6" value="1" required')
const G = group('Seat', choice('radio', 'seat', 'window', 'Window', 'checked'), choice('radio', 'seat', 'aisle', 'Aisle'), choice('radio', 'seat', 'roof', 'Roof', 'disabled'))
const CODE = '  <label for="code">Discount code (optional)</label>\n  <input id="code" name="code" type="text" pattern="LATE[0-9]{2}" aria-describedby="code-help">\n  <p class="message" id="code-help">A code looks like this: LATE25</p>'
const FORM = form(T1, T2, T3, G, CODE, '  <button>Buy and wait</button>')
const S1 = 'body{font-family:system-ui, sans-serif;margin:0;padding:16px} .scroll{overflow-x:auto} table{border-collapse:collapse;width:100%} th, td{padding:10px 14px;text-align:left;border-bottom:1px solid #ccc;white-space:nowrap} thead{background-color:#14213d;color:white} td{font-variant-numeric:tabular-nums} tbody tr:nth-child(even){background-color:#f1f3f8}'
const S2 = 'form{display:grid;gap:6px;max-width:400px;margin-top:24px} form > input, select, button{font:inherit;padding:12px;border:1px solid #777;border-radius:8px;margin-bottom:10px} button{background-color:#fca311;border-color:#fca311;font-weight:bold}'
const S3 = 'fieldset{border:0;padding:0;margin:0 0 10px;display:flex;flex-wrap:wrap;gap:8px} legend{padding:0;margin-bottom:6px} fieldset label{padding:10px 16px;border:2px solid #ccc;border-radius:999px} fieldset label:has(:checked){border-color:#14213d;background-color:#e6ebf7} fieldset label:has(:disabled){opacity:0.5;text-decoration:line-through}'
const S4 = '.message{margin:0 0 10px;color:#555} #code:user-invalid{border:3px solid firebrick;margin-bottom:0} #code:user-invalid + .message{color:firebrick;font-weight:bold}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('medium', {
  id: 'proj_tickets',
  title: 'A train that is always late',
  paragraphs: [
    'The **Snail Line** runs three trains a day through the most beautiful cow pastures of the country. It is the only railroad whose timetable has a column for excuses.',
    'You build two things for it:\n\n- a **board** with the plan, the truth, and the reason\n- a **form** for tickets, with rules, choices, and a message that helps',
    'The board is wide. On a phone it has to scroll by itself, without taking the page along.',
  ],
  sandboxCode: page(css(S1, S2, S3, S4), `<h1>Snail Line</h1>\n${BOARD}\n${FORM}`),
  sandboxSnippets: [
    snippet('Only the HTML', `<h1>Snail Line</h1>\n${BOARD}\n${FORM}`),
    snippet('Only the board', page(css(S1), BOARD)),
  ],
  challenges: [
    task('easy', 'The first train', {
      prompt: 'The head of the board is ready. Write the `tbody` with one row: `Snail 1`, `8:00`, `8:45`, `Cows`. The name of the train is a heading for its row.',
      starter: page(sheet('th, td{padding:8px;border:1px solid silver}'), `<table>\n${HEAD}\n  <tbody>\n  </tbody>\n</table>`),
      hint: '`<th scope="row">Snail 1</th>`, and then three `<td>`.',
      solution: page(sheet('th, td{padding:8px;border:1px solid silver}'), `<table>\n${HEAD}\n  <tbody>\n${line(ROWS[0])}\n  </tbody>\n</table>`),
      tests: [['There is one row', count('tbody > tr', 1)], ['The train is a heading', text('tbody th[scope="row"]', 'Snail 1')], ['It should leave at 8:00', text('tbody td:nth-child(2)', '8:00')], ['It leaves at 8:45', text('tbody td:nth-child(3)', '8:45')], ['It is because of the cows', text('tbody td:nth-child(4)', 'Cows')]],
    }),
    task('easy', 'Which train, and when?', {
      prompt: 'Write the form with three fields. The `id` is also the `name`:\n\n- a list `Train` (`train`) with `Snail 1`, `Snail 2` and `Snail 3`\n- `Day` (`day`): a date in 2027, so from `2027-01-01` to `2027-12-31`, required\n- `Seats` (`seats`): from 1 to 6, starting at 1, required\n- the button says `Buy and wait`',
      starter: page(sheet('label, input, select, button{display:block;margin-bottom:8px}'), ''),
      hint: '`min` and `max` work for dates and for numbers.',
      solution: page(sheet('label, input, select, button{display:block;margin-bottom:8px}'), form(T1, T2, T3, '  <button>Buy and wait</button>')),
      tests: [['There are three trains', count('form select#train[name="train"] > option', 3)], ['The day is a date', exists('#day[name="day"][type="date"][required]')], ['It is in 2027', exists('#day[min="2027-01-01"][max="2027-12-31"]')], ['The seats are an amount', exists('#seats[name="seats"][type="number"][required]')], ['From 1 to 6', exists('#seats[min="1"][max="6"]')], ['Starting at 1', attribute('#seats', 'value', '1')], ['All have a label', count('label[for="train"], label[for="day"], label[for="seats"]', 3)], ['The button is right', text('form button', 'Buy and wait')]],
    }),
    styled('medium', 'The board', {
      html: BOARD, after: css(S1),
      prompt: '- the page uses `system-ui, sans-serif`, has no margin, and a padding of `16px`\n- `.scroll` scrolls sideways by itself\n- the table is `100%` wide, and its lines lie on each other\n- all cells have a padding of `10px 14px`, text on the left, a line below of `1px solid #ccc`, and don\'t break their line\n- the head is `#14213d` with `white` text\n- in every `td`, all digits are equally wide\n- every second row of the body is `#f1f3f8`',
      hint: '`white-space: nowrap;` and `font-variant-numeric: tabular-nums;`',
      tests: [...on('body', { 'The page has no margin': 'margin: 0', 'But a padding': 'padding: 16px' }), ['The board scrolls by itself', style('.scroll', 'overflow-x', 'auto')], ['The lines lie on each other', style('table', 'border-collapse', 'collapse')], ...on('th, td', { 'The cells have a padding': 'padding: 10px 14px', 'The text stands on the left': 'text-align: left', 'There is a thin line below': 'border-bottom: 1px solid #ccc', 'No cell breaks its line': 'white-space: nowrap' }), ...on('thead', { 'The head is dark': 'background-color: #14213d', 'Its text is white': 'color: white' }), ['All digits are equally wide', style('td', 'font-variant-numeric', 'tabular-nums')], ['Every second row is light', style('tbody tr:nth-child(even)', 'background-color', '#f1f3f8')], ['The page fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Where do you sit?', {
      html: form(G), before: css('body{font-family:system-ui, sans-serif}'), after: css('body{font-family:system-ui, sans-serif}', S3),
      prompt: 'The choices become round buttons:\n\n- the `fieldset` has no border, no padding, and `0 0 10px` as its margin. It is a flex row that may wrap, with a gap of `8px`\n- the `legend` has no padding, and `6px` of margin below\n- each label in it has a padding of `10px 16px`, a border of `2px solid #ccc`, and corners of `999px`\n- the chosen one has the border color `#14213d`, and is `#e6ebf7`\n- the one that is turned off is half transparent (`opacity: 0.5`), and crossed out (`line-through`)',
      hint: '`label:has(:checked)` and `label:has(:disabled)`.',
      tests: [...on('fieldset', { 'The group has no border': 'border-width: 0', 'No padding': 'padding: 0', 'It is a flex row': 'display: flex', 'It may wrap': 'flex-wrap: wrap', 'With a gap': 'column-gap: 8px' }), ['The legend has air below', style('legend', 'margin-bottom', '6px')], ...on('fieldset label', { 'The choices have a padding': 'padding: 10px 16px', 'They are round': 'border-radius: 999px', 'They have a border': 'border-width: 2px' }), ['The chosen one is dark at the edge', style('label:has(:checked)', 'border-color', '#14213d')], ['And light inside', style('label:has(:checked)', 'background-color', '#e6ebf7')], ['A normal one is gray', style('label:has([value="aisle"])', 'border-color', '#ccc')], ['The roof is half transparent', style('label:has(:disabled)', 'opacity', '0.5')], ['And crossed out', style('label:has(:disabled)', 'text-decoration-line', 'line-through')]],
    }),
    task('hard', 'A code with a pattern', {
      prompt: 'Some people are so patient that they get a discount. Add a field for it before the button:\n\n- label `Discount code (optional)`, `id` and `name` `code`, not required\n- the pattern is `LATE` and two digits: `LATE[0-9]{2}`\n- below it a `p` with the class `message`, the `id` `code-help`, and the text `A code looks like this: LATE25`. Field and hint belong together\n\nAnd the CSS:\n\n- `.message` has the margin `0 0 10px`, and is `#555`\n- if the code is wrong (`:user-invalid`), the field has a border of `3px solid firebrick`, and the message after it is `firebrick` and bold',
      starter: page(css('body{font-family:system-ui, sans-serif}', S2), form(T1, '  <button>Buy and wait</button>')),
      hint: '`#code:user-invalid + .message`, and `aria-describedby` for the connection.',
      solution: page(css('body{font-family:system-ui, sans-serif}', S2, S4), form(T1, CODE, '  <button>Buy and wait</button>')),
      tests: [['The label is right', text('label[for="code"]', 'Discount code (optional)')], ['The field is optional', exists('#code[name="code"]:not([required])')], ['Its pattern is right', attribute('#code', 'pattern', 'LATE[0-9]{2}')], ['The hint is there', text('#code + p.message#code-help', 'A code looks like this: LATE25')], ['They belong together', attribute('#code', 'aria-describedby', 'code-help')], ['The button comes last', exists('.message + button')], ...on('.message', { 'The hint is gray': 'color: #555', 'With air below': 'margin: 0 0 10px' }), ['A wrong code has a thick border', has('[^{}]*:user-invalid', 'border', '3px\\s+solid\\s+firebrick')], ['Then the hint is red', has('[^{}]*:user-invalid\\s*[+~]\\s*[^{}]+', 'color', 'firebrick')], ['And bold', has('[^{}]*:user-invalid\\s*[+~]\\s*[^{}]+', 'font-weight', '(bold|700)')]],
    }),
    task('expert', 'All aboard', {
      prompt: 'Write the whole page. The rules for the board, the seats and the message are there already.\n\n- the `h1` says `Snail Line`\n- the board stands in a `div` with the class `scroll` and `tabindex="0"`. Its head is there already. Below it come three trains: `Snail 1` (8:00, 8:45, Cows), `Snail 2` (9:00, 9:00, A miracle), `Snail 3` (10:00, 13:20, The cows came back)\n- the form has the list, the day and the seats as before. Then comes the group `Seat` with radio buttons `seat`: `Window` (`window`, chosen), `Aisle` (`aisle`), `Roof` (`roof`, turned off). At the end stands the button `Buy and wait`\n- the form is a grid with a gap of `6px`, at most `400px` wide, with `24px` of margin on top\n- its fields, the list and the button have the font of the page, a padding of `12px`, and corners of `8px`. The radio buttons do **not** get that\n- the button is `#fca311`',
      starter: page(css(S1, S3, S4), `<h1>Snail Line</h1>\n<div class="scroll" tabindex="0">\n  <table>\n${HEAD.replace(/^/gm, '  ')}\n  </table>\n</div>`),
      hint: '`form > input` picks only the fields that stand directly in the form.',
      solution: page(css(S1, S2, S3, S4), `<h1>Snail Line</h1>\n${BOARD}\n${form(T1, T2, T3, G, '  <button>Buy and wait</button>')}`),
      tests: [['The heading is right', text('h1', 'Snail Line')], ['The board stands in its box', exists('.scroll[tabindex="0"] > table > thead')], ['There are three trains', count('tbody > tr > th[scope="row"]', 3)], ['One is on time', text('tbody > tr:nth-child(2) > td:last-child', 'A miracle')], ['The last one leaves at 13:20', text('tbody > tr:nth-child(3) > td:nth-child(3)', '13:20')], ['You can choose a train', count('form #train > option', 3)], ['The day is right', exists('form #day[type="date"][required][min="2027-01-01"]')], ['The seats, too', exists('form #seats[type="number"][max="6"]')], ['The group has its title', text('fieldset > legend', 'Seat')], ['There are three places to sit', count('fieldset label > input[type="radio"][name="seat"]', 3)], ['The window is chosen', exists('[value="window"][checked]')], ['Nobody sits on the roof', exists('[value="roof"][disabled]')], ['The button is right', text('form button', 'Buy and wait')], ...on('form', { 'The form is a grid': 'display: grid', 'With a gap': 'row-gap: 6px', 'It isn\'t too wide': 'max-width: 400px', 'With air above': 'margin-top: 24px' }), ...on('#train, #day, #seats, button', { 'All have the font of the page': 'font-size: inherit', 'A padding': 'padding: 12px', 'And round corners': 'border-radius: 8px' }), ['The radio buttons are as before', style('[type="radio"]', 'padding', '0px')], ['The button is orange', style('form button', 'background-color', '#fca311')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('In the head, "Train" has `rowspan="2"`. Why?', ['The head has two rows, and "Train" is as high as both', 'There are two trains', 'It is two columns wide', 'So that it is bold'], 0, 'Beside it, "Leaves" stands above "Plan" and "Really".'),
    mc('What happens to the board on a phone?', ['It scrolls in its own box, and the page stays still', 'It gets tiny', 'It disappears', 'The whole page scrolls sideways'], 0, 'That is what `overflow-x: auto` is for.'),
    mc('Which code fits the pattern `LATE[0-9]{2}`?', ['`LATE07`', '`LATE7`', '`late07`', '`LATE007`'], 0, 'Four capital letters, then exactly two digits.'),
    mc('What does `form > input` pick?', ['Only fields that stand directly in the form', 'All fields', 'Only the first field', 'Fields after a form'], 0, 'The radio buttons stand deeper, in their labels.'),
    mc('Why is the discount code marked as optional?', ['So that nobody looks for a code they don\'t have', 'Because the browser needs it', 'So that it isn\'t sent', 'Because of the pattern'], 0, 'An unclear field makes people leave.'),
    qShort('Which pseudo-class picks a field that is wrong after somebody has been in it?', 'user-invalid', 'Its impatient sister is called `:invalid`.'),
  ],
})
