// Forms and tables: Head, body and foot. thead, tbody, tfoot, scope, colspan and rowspan.
import { attribute, count, exists, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, on, sheet, styled } from '../_css.mjs'
import { table, tr } from '../_html.mjs'

const LOOK = sheet('th, td{border:1px solid gray;padding:8px}')
const SALES = { caption: 'Sold today', head: ['Thing', 'Number'], rows: [['Hats', '3'], ['Left gloves', '12']], foot: ['Total', '15'], first: 'th', scope: true }
const wrap = (...rows) => `<table>\n${rows.join('\n')}\n</table>`

export default makeTopic({
  id: 'parts',
  title: 'Head, body and foot',
  paragraphs: [
    'A larger table has three parts:',
    demo(LOOK, table(SALES)),
    '- `<thead>`: the rows with the headings\n- `<tbody>`: the rows with the data\n- `<tfoot>`: the end, for example the total',
    'You don\'t see any difference at first. But now you can style them, for example a head that stays at the top. And if a long table is printed, the head stands on every page.',
    '**scope** says what a heading is for: `scope="col"` for the column below it, `scope="row"` for the row beside it. A screen reader then reads "Hats, Number, 3", and not only "3".',
    `**One cell for several.** \`colspan="2"\` makes a cell two columns wide, \`rowspan="2"\` two rows high. The other cells then need one fewer, because the place is taken:\n\n${demo(LOOK, wrap(tr('th', ['Day', '<th colspan="2">Visitors</th>']), tr('td', ['Monday', '14', '9']), tr('td', ['Tuesday', '<td colspan="2">Closed because of ducks</td>'])))}`,
    'With `rowspan`, count well: the place in the **next** row is taken, so that row needs one cell fewer.',
  ],
  sandboxCode: page(LOOK, table(SALES)),
  sandboxSnippets: [
    snippet('Two columns wide', page(LOOK, wrap(tr('th', ['Day', '<th colspan="2">Visitors</th>']), tr('td', ['Monday', '14', '9']), tr('td', ['Tuesday', '<td colspan="2">Closed because of ducks</td>'])))),
    snippet('Two rows high', page(LOOK, wrap(tr('th', ['Time', 'What']), tr('td', ['<th rowspan="2">Morning</th>', 'Sleep']), tr('td', ['Sleep longer']), tr('td', ['<th>Noon</th>', 'Breakfast'])))),
    snippet('Colored parts', page(sheet('th, td{padding:8px 16px} thead{background-color:navy;color:white} tbody{background-color:aliceblue} tfoot{background-color:lightsteelblue;font-weight:bold}'), table(SALES))),
  ],
  readMore: MDN('Learn_web_development/Core/Structuring_content/Table_accessibility', 'MDN: HTML table accessibility'),
  challenges: [
    task('easy', 'Three parts', {
      prompt: 'Head and body are there. Put the last row into a `<tfoot>` below the `<tbody>`.',
      starter: page(LOOK, table({ ...SALES, foot: undefined, rows: [...SALES.rows, SALES.foot] })),
      hint: 'First close the `</tbody>`, then open the `<tfoot>`.',
      solution: page(LOOK, table(SALES)),
      tests: [['The total stands in the foot', text('table > tfoot > tr > th', 'Total')], ['It is 15', text('tfoot td', '15')], ['There are two rows in the body', count('tbody > tr', 2)], ['The foot comes last', exists('tbody + tfoot:last-child')]],
    }),
    task('easy', 'Two columns wide', {
      prompt: 'On Wednesday, the shop is closed all day. Let the cell with `Closed` be **two** columns wide.',
      starter: page(LOOK, wrap(tr('th', ['Day', 'Morning', 'Evening']), tr('td', ['Tuesday', '8 to 12', '14 to 18']), tr('td', ['Wednesday', 'Closed']))),
      hint: '`<td colspan="2">`',
      solution: page(LOOK, wrap(tr('th', ['Day', 'Morning', 'Evening']), tr('td', ['Tuesday', '8 to 12', '14 to 18']), tr('td', ['Wednesday', '<td colspan="2">Closed</td>']))),
      tests: [['The cell is two columns wide', text('tr:last-child > td[colspan="2"]', 'Closed')], ['There are only two cells in this row', count('tr:last-child > td', 2)]],
    }),
    task('easy', 'What is it for?', {
      prompt: 'Say what each heading is for: the two in the head are for their **column**, the two in the body for their **row**.',
      starter: page(LOOK, table({ ...SALES, foot: undefined, scope: false })),
      hint: '`scope="col"` and `scope="row"`.',
      solution: page(LOOK, table({ ...SALES, foot: undefined })),
      tests: [['The upper ones are for their columns', attribute('thead th', 'scope', 'col')], ['The left ones are for their rows', attribute('tbody th', 'scope', 'row')]],
    }),
    task('medium', 'Put it in order', {
      prompt: 'This table has no parts yet. The first row is the head, the last one is the foot, and the two in the middle are the body.',
      starter: page(LOOK, wrap('  <caption>Coins in the well</caption>', tr('th', ['Month', 'Coins']), tr('td', ['May', '31']), tr('td', ['June', '30 and a button']), tr('td', ['Together', '61']))),
      hint: '`<thead>`, `<tbody>` and `<tfoot>` go around the rows.',
      solution: page(LOOK, table({ caption: 'Coins in the well', head: ['Month', 'Coins'], rows: [['May', '31'], ['June', '30 and a button']], foot: ['Together', '61'] })),
      tests: [['The headings stand in the head', count('thead > tr > th', 2)], ['Two rows stand in the body', count('tbody > tr', 2)], ['There is only one body', count('tbody', 1)], ['The sum stands in the foot', text('tfoot > tr > td:first-child', 'Together')], ['The title comes first', exists('table > caption:first-child + thead')]],
    }),
    task('medium', 'Two rows high', {
      prompt: 'Lena has two hobbies, and her name stands there twice. Let her first cell be **two rows** high, and delete the second one.',
      starter: page(LOOK, wrap(tr('th', ['Who', 'Hobby']), tr('td', ['Lena', 'Chess']), tr('td', ['Lena', 'Chess against ducks']), tr('td', ['Bo', 'None']))),
      hint: '`<td rowspan="2">Lena</td>`. The next row then has only one cell.',
      solution: page(LOOK, wrap(tr('th', ['Who', 'Hobby']), tr('td', ['<td rowspan="2">Lena</td>', 'Chess']), tr('td', ['Chess against ducks']), tr('td', ['Bo', 'None']))),
      tests: [['Her cell is two rows high', text('td[rowspan="2"]', 'Lena')], ['She is there only once', count('td', 5)], ['The next row has one cell', count('tr:nth-child(3) > td', 1)], ['It is the second hobby', text('tr:nth-child(3) > td', 'Chess against ducks')], ['Bo still has two cells', count('tr:nth-child(4) > td', 2)]],
    }),
    styled('medium', 'Style the parts', {
      html: table(SALES), before: sheet('th, td{padding:8px 16px}'), after: sheet('th, td{padding:8px 16px} thead{background-color:darkslateblue;color:white} tbody th{font-weight:normal} tfoot{background-color:gainsboro;font-weight:bold}'),
      prompt: 'Now the parts pay off:\n\n- the head is `darkslateblue` with `white` text\n- the headings in the body aren\'t bold (`normal`)\n- the foot is `gainsboro` and bold',
      hint: 'Three rules: `thead`, `tbody th`, `tfoot`.',
      tests: [...on('thead', { 'The head is dark': 'background-color: darkslateblue', 'Its text is white': 'color: white' }), ['The names in the body aren\'t bold', style('tbody th', 'font-weight', '400')], ...on('tfoot', { 'The foot is gray': 'background-color: gainsboro', 'It is bold': 'font-weight: 700' })],
    }),
    task('hard', 'Two rows of headings', {
      prompt: 'Write the head of a table with **two** rows:\n\n| City | Summer | Summer | Winter | Winter |\n| --- | --- | --- | --- | --- |\n| | Day | Night | Day | Night |\n| **Rome** | 88 | 68 | 54 | 37 |\n\n- `City` is two rows high, `Summer` and `Winter` are each two columns wide\n- both rows stand in the `thead`, and the row with Rome in the `tbody`. `Rome` is a `<th>`',
      starter: page(LOOK, '<table>\n  <thead>\n  </thead>\n  <tbody>\n  </tbody>\n</table>'),
      hint: 'The first row has three cells, the second has four, and the one with Rome has five.',
      solution: page(LOOK, `<table>\n  <thead>\n  ${tr('th', ['<th rowspan="2">City</th>', '<th colspan="2">Summer</th>', '<th colspan="2">Winter</th>']).trim()}\n  ${tr('th', ['Day', 'Night', 'Day', 'Night']).trim()}\n  </thead>\n  <tbody>\n  ${tr('td', ['<th>Rome</th>', '88', '68', '54', '37']).trim()}\n  </tbody>\n</table>`),
      tests: [['There are two rows in the head', count('thead > tr', 2)], ['"City" is two rows high', text('thead > tr:first-child > th[rowspan="2"]', 'City')], ['Two headings are two columns wide', count('thead > tr:first-child > th[colspan="2"]', 2)], ['The second one is the winter', text('thead > tr:first-child > th:nth-child(3)', 'Winter')], ['Below are four headings', count('thead > tr:nth-child(2) > th', 4)], ['Rome is a heading', text('tbody > tr > th', 'Rome')], ['It has four temperatures', count('tbody > tr > td', 4)], ['The last one is 37', text('tbody td:last-child', '37')]],
    }),
    task('hard', 'It doesn\'t add up', {
      prompt: 'This table falls apart, because the taken places weren\'t counted. Repair it, so that every row fills exactly **three** columns:\n\n- the title row `Friday` is as wide as the whole table\n- `Stage 1` is two rows high, and after it come two bands, one per row\n- delete the cells that are too many',
      starter: page(LOOK, wrap(tr('th', ['<th colspan="2">Friday</th>']), tr('td', ['<td rowspan="3">Stage 1</td>', '20:00', 'The Moss']), tr('td', ['Stage 1', '21:00', 'Loud Moss']), tr('td', ['Stage 2', '20:30', 'Silence']))),
      hint: 'Two numbers are wrong, and one cell is too many.',
      solution: page(LOOK, wrap(tr('th', ['<th colspan="3">Friday</th>']), tr('td', ['<td rowspan="2">Stage 1</td>', '20:00', 'The Moss']), tr('td', ['21:00', 'Loud Moss']), tr('td', ['Stage 2', '20:30', 'Silence']))),
      tests: [['Friday is three columns wide', attribute('tr:first-child > th', 'colspan', '3')], ['The first stage is two rows high', text('td[rowspan="2"]', 'Stage 1')], ['In the row below, two cells are enough', count('tr:nth-child(3) > td', 2)], ['It begins with the time', text('tr:nth-child(3) > td:first-child', '21:00')], ['The last row is as before', count('tr:nth-child(4) > td', 3)]],
    }),
    task('expert', 'The bill', {
      prompt: 'Write a bill with the title `Table 7`:\n\n| Dish | Number | Price |\n| --- | --- | --- |\n| Soup | 2 | $10 |\n| Second spoon | 1 | $3 |\n| **Total** | | $13 |\n\n- it has a head, a body and a foot\n- the headings in the head are for their columns (`scope`), the dishes are headings for their rows\n- in the foot, `Total` is a heading for its row, and **two** columns wide\n- all cells have a padding of `8px 14px`. The foot has a line on top of `2px solid black`. For that, the table needs `border-collapse: collapse`',
      starter: page('', ''),
      hint: '`<th scope="row" colspan="2">Total</th>`',
      solution: page(sheet('table{border-collapse:collapse} th, td{padding:8px 14px} tfoot{border-top:2px solid black}'), table({ caption: 'Table 7', head: ['Dish', 'Number', 'Price'], rows: [['Soup', '2', '$10'], ['Second spoon', '1', '$3']], first: 'th', scope: true }).replace('\n</table>', '\n  <tfoot>\n    <tr>\n      <th scope="row" colspan="2">Total</th>\n      <td>$13</td>\n    </tr>\n  </tfoot>\n</table>')),
      tests: [['The title is right', text('caption', 'Table 7')], ['There are three headings for the columns', count('thead th[scope="col"]', 3)], ['Two dishes are headings for their rows', count('tbody > tr > th[scope="row"]:first-child', 2)], ['The soup costs $10', text('tbody > tr:first-child > td:last-child', '$10')], ['The spoon $3', text('tbody > tr:nth-child(2) > td:last-child', '$3')], ['The total is two columns wide', text('tfoot th[scope="row"][colspan="2"]', 'Total')], ['It is $13', text('tfoot td', '$13')], ['The lines lie on each other', style('table', 'border-collapse', 'collapse')], ['The cells have a padding', style('th, td', 'padding', '8px 14px')], ['The foot has a line on top', style('tfoot', 'border-top', '2px solid black')]],
    }),
    task('expert', 'The timetable', {
      prompt: 'Write this timetable. Empty fields stand for places that are taken by a larger cell:\n\n| | Mon | Tue |\n| --- | --- | --- |\n| **8** | Math | Art |\n| **9** | Math | Music |\n| **10** | Break | |\n| **11** | Sport | Nap |\n\n- `Math` is there only once and two rows high, `Break` is two columns wide\n- the days are headings with `scope="col"` in the `thead`. The first cell there is an empty `<td>`\n- the hours are headings with `scope="row"` in the `tbody`',
      starter: page(LOOK, ''),
      hint: 'In the row of 9, there is only the hour and `Music`.',
      solution: page(LOOK, `<table>\n  <thead>\n    <tr>\n      <td></td>\n      <th scope="col">Mon</th>\n      <th scope="col">Tue</th>\n    </tr>\n  </thead>\n  <tbody>\n${[['8', '<td rowspan="2">Math</td>', '<td>Art</td>'], ['9', '<td>Music</td>'], ['10', '<td colspan="2">Break</td>'], ['11', '<td>Sport</td>', '<td>Nap</td>']].map(([hour, ...rest]) => `    <tr>\n      <th scope="row">${hour}</th>\n${rest.map((cell) => `      ${cell}`).join('\n')}\n    </tr>`).join('\n')}\n  </tbody>\n</table>`),
      tests: [['The first cell is empty', exists('thead td:first-child:empty')], ['There are two days', count('thead th[scope="col"]', 2)], ['And four hours', count('tbody > tr > th[scope="row"]:first-child', 4)], ['Math is two rows high', text('tbody > tr:first-child > td[rowspan="2"]', 'Math')], ['Beside it is art', text('tbody > tr:first-child > td:last-child', 'Art')], ['At 9, there is only music', text('tbody > tr:nth-child(2) > td:nth-child(2):last-child', 'Music')], ['The break is two columns wide', text('tbody > tr:nth-child(3) > td[colspan="2"]:last-child', 'Break')], ['At 11, there is sport', text('tbody > tr:nth-child(4) > td:nth-child(2)', 'Sport')], ['And a nap', text('tbody > tr:nth-child(4) > td:nth-child(3)', 'Nap')]],
    }),
  ],
  questions: [
    mc('What belongs into the `<thead>`?', ['The rows with the headings of the columns', 'The title of the page', 'The first column', 'The largest numbers'], 0, 'If you print a long table, it stands on every page.'),
    mc('What is `scope="col"` good for?', ['It says that a heading is for its column', 'It makes a column wider', 'It colors a column', 'It counts the columns'], 0, 'A screen reader can then read the heading with every cell.'),
    mc('What does `colspan="3"` do?', ['The cell is three columns wide', 'The cell is three rows high', 'There are three cells', 'The third column gets wider'], 0, 'And `rowspan` is for rows.'),
    mc('A table has 4 columns. In one row, a cell has `colspan="2"`. How many cells does this row need?', ['Three', 'Four', 'Two', 'Five'], 0, 'One counts for two, plus two more.'),
    mc('A cell in row 1 has `rowspan="2"`. What about row 2?', ['It needs one cell fewer', 'It needs one cell more', 'It is deleted', 'Nothing changes'], 0, 'The place is already taken from above.'),
    mc('Where does the total of a bill belong?', ['Into the `<tfoot>`', 'Into the `<caption>`', 'Into the `<thead>`', 'Below the table'], 0, 'The foot is for the end of a table.'),
    mc('What do you see right away if you add `<thead>` and `<tbody>`?', ['Nothing, but you can style them now', 'Lines between the rows', 'A gray head', 'Larger letters'], 0, 'The meaning changes, not the look.', shows(page('', '<table><thead><tr><th>a</th></tr></thead></table>'), style('thead', 'background-color', 'transparent'))),
    mc('What does a screen reader say to a cell with "3", if the headings are right?', ['The headings of its row and column, too', 'Only "3"', '"Cell"', 'Nothing'], 0, 'For example: "Hats, Number, 3".'),
    qShort('Which attribute makes a cell several rows high?', 'rowspan', 'And `colspan` makes it several columns wide.'),
  ],
})
