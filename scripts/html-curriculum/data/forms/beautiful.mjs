// Forms and tables: A table you like to read. border-collapse, stripes, numbers, sticky heads and scrolling.
import { codeHas, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'
import { table } from '../_html.mjs'

const LAKES = table({ caption: 'Lakes near here', head: ['Lake', 'Feet deep', 'Ducks'], rows: [['Big Lake', '9', '1,204'], ['Small Lake', '310', '88'], ['No Lake', '0', '3'], ['Lake Lake', '45', '617']] })
const GOOD = 'table{border-collapse:collapse;width:100%} th, td{padding:10px 14px;text-align:left;border-bottom:1px solid lightgray}'
const NUMBERS = 'th:not(:first-child), td:not(:first-child){text-align:right;font-variant-numeric:tabular-nums}'
const WIDE = table({ head: ['Name', 'Height', 'Weight', 'Age', 'Favorite weather', 'Shoe size', 'Phone'], rows: [['Gustav', '14 in', '9 lb', '51', 'Drizzle', '1', '555-0199'], ['Hilde', '13 in', '8 lb', '50', 'Fog', '1', 'None'], ['Tim', '40 in', '70 lb', '2', 'He is a dog', '4', 'None']] })
const rowsOf = (n) => Array.from({ length: n }, (_, i) => [`Snail ${i + 1}`, `${(i * 7) % 13 + 1} h`])

export default makeTopic({
  id: 'beautiful',
  title: 'A table you like to read',
  paragraphs: [
    'Without CSS, a table is hard to read. Only a few lines make a good one of it:',
    demo(sheet(`${GOOD} ${NUMBERS}`), LAKES),
    '**One line instead of two.** Normally each cell has its own border, with a gap in between. `border-collapse: collapse` on the table makes one common line out of them.',
    'You need fewer lines than you think. Thin ones between the rows are enough. Vertical lines are mostly just noise.',
    '**Text on the left, numbers on the right.** Then the ones stand below the ones, and you see at a glance which number is larger. `font-variant-numeric: tabular-nums` makes all digits equally wide.',
    '**Stripes** help the eye in wide tables: `tbody tr:nth-child(even)`.',
    `**On a phone,** a table with many columns is too wide. Put a box around it that scrolls by itself. If it gets \`tabindex="0"\`, people with a keyboard can scroll it, too:\n\n${demo(sheet('.scroll{overflow-x:auto} th, td{padding:10px 14px;white-space:nowrap}'), `<div class="scroll" tabindex="0">\n${WIDE.replace(/^/gm, '  ')}\n</div>`)}`,
    '**A head that stays.** In a long table, `position: sticky` and `top: 0` on the `th` keep the headings in view. They need a background, otherwise the rows shine through.',
  ],
  sandboxCode: page(sheet(`${GOOD} ${NUMBERS}`), LAKES),
  sandboxSnippets: [
    snippet('With stripes', page(sheet(`${GOOD} ${NUMBERS} tbody tr:nth-child(even){background-color:aliceblue} tbody tr:hover{background-color:lemonchiffon}`), LAKES)),
    snippet('A head that stays', page(sheet('.long{height:220px;overflow-y:auto} table{border-collapse:collapse;width:100%} th, td{padding:8px;text-align:left} th{position:sticky;top:0;background-color:navy;color:white}'), `<div class="long" tabindex="0">\n${table({ head: ['Name', 'Time'], rows: rowsOf(14) }).replace(/^/gm, '  ')}\n</div>`)),
    snippet('Too many lines', page(sheet('table{border:3px solid black} th, td{border:3px solid black;text-align:center}'), LAKES)),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/table', 'MDN: The table element'),
  challenges: [
    styled('easy', 'One line, not two', {
      html: LAKES, before: sheet('th, td{border:1px solid gray;padding:8px}'), after: sheet('table{border-collapse:collapse} th, td{border:1px solid gray;padding:8px}'),
      prompt: 'Between the cells there are two lines each. Make one of them.',
      hint: 'A rule for `table` with `border-collapse`.',
      tests: [['The lines lie on each other', style('table', 'border-collapse', 'collapse')], ['They are still there', style('td', 'border', '1px solid gray')]],
    }),
    styled('easy', 'Stripes', {
      html: LAKES, before: sheet(GOOD), after: sheet(`${GOOD} tbody tr:nth-child(even){background-color:lavender}`),
      prompt: 'Color every second row of the body `lavender`.',
      hint: '`tbody tr:nth-child(even)`',
      tests: [['The even rows are colored', style('tbody tr:nth-child(even)', 'background-color', 'lavender')], ['The others aren\'t', style('tbody tr:nth-child(odd)', 'background-color', 'transparent')], ['The head isn\'t either', style('thead tr', 'background-color', 'transparent')]],
    }),
    styled('easy', 'Only thin lines', {
      html: LAKES, before: sheet('table{border-collapse:collapse;width:100%} th, td{border:2px solid black;padding:4px;text-align:center}'), after: sheet('table{border-collapse:collapse;width:100%} th, td{border:0;border-bottom:1px solid lightgray;padding:12px;text-align:left}'),
      prompt: 'So many thick lines! Leave only one **below** each cell, `1px solid lightgray`. The padding becomes `12px`, and the text stands on the left.',
      hint: 'Replace `border` by `border-bottom`.',
      tests: on('th, td', { 'There is a thin line below': 'border-bottom: 1px solid lightgray', 'There is none on the side': 'border-left-width: 0', 'There is more air': 'padding: 12px', 'The text stands on the left': 'text-align: left' }),
    }),
    styled('medium', 'Numbers to the right', {
      html: LAKES.replaceAll('<td>9<', '<td class="number">9<').replace('<td>1,204', '<td class="number">1,204').replace('<td>310', '<td class="number">310').replace('<td>88', '<td class="number">88').replace('<td>0<', '<td class="number">0<').replace('<td>3<', '<td class="number">3<').replace('<td>45', '<td class="number">45').replace('<td>617', '<td class="number">617').replace('<th>Feet', '<th class="number">Feet').replace('<th>Ducks', '<th class="number">Ducks'), before: sheet(GOOD), after: sheet(`${GOOD} .number{text-align:right;font-variant-numeric:tabular-nums}`),
      prompt: 'All the cells with numbers have the class `number`, and so do their headings. Put them on the right, and make all digits equally wide.',
      hint: '`text-align: right;` and `font-variant-numeric: tabular-nums;`. The rule has to stand below the one for `th, td`.',
      tests: [...on('td.number', { 'The numbers stand on the right': 'text-align: right', 'All digits are equally wide': 'font-variant-numeric: tabular-nums' }), ['The names stand on the left', style('td:first-child', 'text-align', 'left')]],
    }),
    task('medium', 'Too wide for a phone', {
      prompt: 'This table sticks out on a phone. Put it into a `div` with the class `scroll` that scrolls sideways by itself. So that people with a keyboard can do it, too, the `div` gets `tabindex="0"`.',
      starter: page(sheet('th, td{padding:10px 14px;white-space:nowrap;text-align:left}'), WIDE),
      hint: 'The `<div>` opens before `<table>`, and closes after `</table>`. It gets `overflow-x: auto`.',
      solution: page(sheet('th, td{padding:10px 14px;white-space:nowrap;text-align:left} .scroll{overflow-x:auto}'), `<div class="scroll" tabindex="0">\n${WIDE.replace(/^/gm, '  ')}\n</div>`),
      tests: [['There is a box around the table', exists('div.scroll > table')], ['It scrolls by itself', style('.scroll', 'overflow-x', 'auto')], ['It can be reached with the keyboard', exists('.scroll[tabindex="0"]')], ['Nothing is missing', count('td', 21)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The head stays', {
      html: `<div class="long" tabindex="0">\n${table({ head: ['Name', 'Time'], rows: rowsOf(14) }).replace(/^/gm, '  ')}\n</div>`, before: sheet('table{border-collapse:collapse;width:100%} th, td{padding:8px;text-align:left}'), after: sheet('table{border-collapse:collapse;width:100%} th, td{padding:8px;text-align:left} .long{height:240px;overflow-y:auto} th{position:sticky;top:0;background-color:darkcyan;color:white}'),
      prompt: 'A long list of times:\n\n- the box `.long` is `240px` high, and scrolls from top to bottom\n- the headings (`th`) stay at the very top while you scroll. They are `darkcyan` with `white` text',
      hint: '`position: sticky;` needs a `top`.',
      tests: [...on('.long', { 'The box is 240 pixels high': 'height: 240px', 'It scrolls': 'overflow-y: auto' }), ...on('th', { 'The headings stay': 'position: sticky', 'At the very top': 'top: 0', 'Nothing shines through': 'background-color: darkcyan', 'Their text is white': 'color: white' })],
    }),
    styled('hard', 'Quiet and clear', {
      html: LAKES, after: sheet('table{border-collapse:collapse;width:100%} caption{text-align:left;font-weight:bold;font-size:1.25rem;padding-bottom:12px} th, td{padding:12px;text-align:left} thead{border-bottom:2px solid black} tbody tr{border-bottom:1px solid lightgray} tbody tr:hover{background-color:lemonchiffon} td:last-child, th:last-child{text-align:right}'),
      prompt: 'From zero to a good table:\n\n- the table is `100%` wide, and its lines lie on each other\n- the `caption` stands on the left, bold, `1.25rem` large, with `12px` of padding below\n- all cells have a padding of `12px`, and text on the left. In the last column, it stands on the **right**\n- below the `thead` is a line of `2px solid black`, below each row of the body one of `1px solid lightgray`\n- the row under the mouse is `lemonchiffon`',
      hint: 'With `border-collapse: collapse`, rows and parts may have a border, too.',
      tests: [['The lines lie on each other', style('table', 'border-collapse', 'collapse')], ['The table is as wide as the page', has('table', 'width', '100%')], ...on('caption', { 'The title stands on the left': 'text-align: left', 'It is bold': 'font-weight: 700', 'It is larger': 'font-size: 1.25rem', 'It has some air below': 'padding-bottom: 12px' }), ['The cells have a padding', style('th, td', 'padding', '12px')], ['The first column stands on the left', style('th:first-child, td:first-child', 'text-align', 'left')], ['The last one on the right', style('th:last-child, td:last-child', 'text-align', 'right')], ['There is a strong line below the head', style('thead', 'border-bottom', '2px solid black')], ['And thin ones between the rows', style('tbody tr', 'border-bottom', '1px solid lightgray')], ['The row under the mouse is colored', has('tbody tr:hover|tr:hover', 'background(-color)?', 'lemonchiffon')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'A column that stays', {
      html: `<div class="scroll" tabindex="0">\n${WIDE.replace(/^/gm, '  ')}\n</div>`, before: sheet('th, td{padding:10px 16px;text-align:left}'), after: sheet('th, td{padding:10px 16px;text-align:left;white-space:nowrap} .scroll{overflow-x:auto} table{border-collapse:collapse} th:first-child, td:first-child{position:sticky;left:0;background-color:honeydew}'),
      prompt: 'If you push a wide table to the side, you no longer see whose row it is. Let the **first column** stay:\n\n- `.scroll` scrolls sideways, and no cell breaks its line (`nowrap`)\n- the lines of the table lie on each other\n- the first cell of each row, in the head and in the body, is `sticky` with `left: 0`, on `honeydew`',
      hint: '`th:first-child, td:first-child`. It is like the head that stays, only for the side.',
      tests: [['The box scrolls sideways', style('.scroll', 'overflow-x', 'auto')], ['No cell breaks its line', style('th, td', 'white-space', 'nowrap')], ['The lines lie on each other', style('table', 'border-collapse', 'collapse')], ...on('tr > :first-child', { 'The first column stays': 'position: sticky', 'On the left': 'left: 0', 'Nothing shines through': 'background-color: honeydew' }), ['The others don\'t stay', style('tr > :nth-child(2)', 'position', 'static')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'The league', {
      prompt: 'Write the table of a league with the title `Tug of war`, a head (`Team`, `Won`, `Points`) and four teams in the body.\n\n- the first team has the class `winner` on its `tr`: it is `gold`\n- the table is `100%` wide, at most `500px`, and its lines lie on each other\n- all cells have a padding of `10px` and a line below of `1px solid silver`\n- the head is `#222` with `white` text\n- the second and the third column stand on the right, with digits that are equally wide. The first one stands on the left',
      starter: page('', ''),
      hint: '`th:not(:first-child), td:not(:first-child)` picks the second and the third column.',
      solution: page(sheet('table{width:100%;max-width:500px;border-collapse:collapse} th, td{padding:10px;border-bottom:1px solid silver;text-align:left} thead{background-color:#222;color:white} th:not(:first-child), td:not(:first-child){text-align:right;font-variant-numeric:tabular-nums} .winner{background-color:gold}'), table({ caption: 'Tug of war', head: ['Team', 'Won', 'Points'], rows: [['The Ropes', '11', '33'], ['Grandmas', '10', '30'], ['The Knots', '2', '6'], ['Butterfingers', '0', '0']] }).replace('<tbody>\n    <tr>', '<tbody>\n    <tr class="winner">')),
      tests: [['The title is right', text('caption', 'Tug of war')], ['There are three headings', count('thead th', 3)], ['And four teams', count('tbody > tr > td:nth-child(3)', 4)], ['The first one is the winner', exists('tbody > tr.winner:first-child')], ['It is gold', style('.winner', 'background-color', 'gold')], ...on('table', { 'The lines lie on each other': 'border-collapse: collapse', 'The table isn\'t too wide': 'max-width: 500px' }), ...on('th, td', { 'The cells have a padding': 'padding: 10px', 'And a thin line below': 'border-bottom: 1px solid silver' }), ...on('thead', { 'The head is dark': 'background-color: #222', 'Its text is white': 'color: white' }), ['The names stand on the left', style('th:first-child, td:first-child', 'text-align', 'left')], ...on('td:not(:first-child)', { 'The numbers stand on the right': 'text-align: right', 'All digits are equally wide': 'font-variant-numeric: tabular-nums' }), ['Their headings, too', style('th:not(:first-child)', 'text-align', 'right')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'Cards on the phone', {
      html: '<table>\n  <thead>\n    <tr>\n      <th>Plant</th>\n      <th>Water</th>\n      <th>Still alive</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td data-label="Plant">Cactus</td>\n      <td data-label="Water">Never</td>\n      <td data-label="Still alive">Yes</td>\n    </tr>\n    <tr>\n      <td data-label="Plant">Second cactus</td>\n      <td data-label="Water">Every day</td>\n      <td data-label="Still alive">No</td>\n    </tr>\n  </tbody>\n</table>', before: sheet('table{border-collapse:collapse;width:100%} th, td{padding:10px;text-align:left}'), after: sheet('table{border-collapse:collapse;width:100%} th, td{padding:10px;text-align:left} @media (max-width:599px){thead{display:none} tr{display:block;border:1px solid silver;border-radius:10px;margin-bottom:12px} td{display:flex;justify-content:space-between} td::before{content:attr(data-label);font-weight:bold}}'),
      prompt: 'Another way for phones: each row becomes a card. The name of the column stands in the attribute `data-label` of each cell already.\n\nUp to `599px` (`max-width`):\n\n- the `thead` is hidden\n- a `tr` is a `block` with a border of `1px solid silver`, corners of `10px`, and `12px` of margin below\n- a `td` is a flex row, one left, one right\n- in front of each `td` stands its label, in bold: `content: attr(data-label)` in a `::before`',
      hint: '`attr(data-label)` fetches the text from the attribute.',
      tests: [['On a phone, the head is hidden', style('thead', 'display', 'none', PHONE)], ...on('tbody tr', { 'A row is a card': 'display: block', 'With a border': 'border: 1px solid silver', 'Round corners': 'border-radius: 10px', 'And some air below': 'margin-bottom: 12px' }, PHONE), ...on('td', { 'A cell is a flex row': 'display: flex', 'One left, one right': 'justify-content: space-between' }, PHONE), ['Its label stands in front of it', codeHas('td::?before\\s*\\{[^}]*content\\s*:\\s*attr\\(\\s*data-label\\s*\\)')], ['It is bold', codeHas('td::?before\\s*\\{[^}]*font-weight\\s*:\\s*(bold|700)')], ['On a computer, it is a normal table', style('tbody tr', 'display', 'table-row')], ['With a head', style('thead', 'display', 'table-header-group')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What does `border-collapse: collapse` do?', ['Two lines between the cells become one', 'All lines disappear', 'The table gets smaller', 'The rows fold up'], 0, 'It belongs to the `table`, not to the cells.'),
    mc('Where should numbers stand in their column?', ['On the right', 'On the left', 'In the middle', 'It doesn\'t matter'], 0, 'Then the ones stand below the ones.'),
    mc('What does `tabular-nums` do?', ['All digits are equally wide', 'It adds up the numbers', 'It sorts the numbers', 'It writes numbers in bold'], 0, 'In many fonts, a 1 is narrower than an 8.'),
    mc('Which rule makes stripes?', ['`tbody tr:nth-child(even) { background-color: … }`', '`table { stripes: 2; }`', '`td:hover { background-color: … }`', '`tr { border-style: striped; }`'], 0, 'Every second row gets a color.'),
    mc('A table with nine columns on a phone. What is the easiest help?', ['A box around it with `overflow-x: auto`', 'Letters of 4 pixels', 'Leaving out six columns', 'A picture of the table'], 0, 'Then only the table scrolls, and not the page.'),
    mc('Why does a sticky head need a background?', ['Otherwise the rows shine through when they pass below', 'Otherwise it doesn\'t stick', 'So that it is heavier', 'For the printer'], 0, 'It lies on top of the rows.'),
    mc('Why does the scrolling box get `tabindex="0"`?', ['So that it can be reached and scrolled with the keyboard', 'So that it is the first on the page', 'So that it scrolls faster', 'So that nobody can click on it'], 0, 'Not everybody can swipe.'),
    mc('Which lines does a good table need?', ['Mostly only thin ones between the rows', 'Thick ones around every cell', 'Only vertical ones', 'Two everywhere'], 0, 'The text should stand out, not the lines.', shows(page(sheet('td{border-bottom:1px solid gray}'), '<table><tr><td>a</td></tr></table>'), style('td', 'border-top-width', '0px'))),
    qShort('Which value of `position` keeps the head of a long table in view?', 'sticky', 'Together with `top: 0`.'),
  ],
})
