// Forms and tables: Rows and cells. table, tr, th, td and caption.
import { count, makeTopic, mc, MDN, order, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, on, sheet } from '../_css.mjs'
import { tr } from '../_html.mjs'

const LOOK = sheet('th, td{border:1px solid gray;padding:8px}')
const wrap = (...rows) => `<table>\n${rows.join('\n')}\n</table>`
const DUCKS = wrap(tr('th', ['Name', 'Color', 'Bread']), tr('td', ['Donna', 'White', 'Rye']), tr('td', ['Frank', 'Green', 'All of it']))

export default makeTopic({
  id: 'tables',
  title: 'Rows and cells',
  paragraphs: [
    'A timetable, a price list, the scores of a game: whenever something has rows **and** columns, a table is right.',
    demo(LOOK, DUCKS),
    'Four elements are enough:\n\n- `<table>` is the whole table\n- `<tr>` is a row (table row)\n- `<th>` is a cell with a heading (table header)\n- `<td>` is a normal cell (table data)',
    'You write a table **row by row**. The columns come by themselves: the first cells of all rows are the first column, and so on. So every row needs equally many cells.',
    'You don\'t have to say how wide a column is. The browser looks at all the cells, and makes it as wide as needed.',
    '`<caption>` is the title of the table. It stands directly behind `<table>`, and a screen reader reads it first: "Table, Ducks on the pond, 3 columns".',
    '**A table is for data, not for layout.** Twenty years ago, whole pages were built with tables, because there was nothing better. Today you have Grid. The test is easy: would it make sense in a spreadsheet? Then it is a table.',
  ],
  sandboxCode: page(LOOK, DUCKS),
  sandboxSnippets: [
    snippet('With a title', page(LOOK, DUCKS.replace('<table>', '<table>\n  <caption>Ducks on the pond</caption>'))),
    snippet('Headings on the left', page(LOOK, wrap(tr('td', ['<th>Height</th>', '3 feet']), tr('td', ['<th>Weight</th>', 'Secret']), tr('td', ['<th>Hobby</th>', 'Standing around'])))),
    snippet('A cell is missing', page(LOOK, wrap(tr('td', ['A', 'B', 'C']), tr('td', ['D', 'E']), tr('td', ['F', 'G', 'H'])))),
  ],
  readMore: MDN('Learn_web_development/Core/Structuring_content/HTML_table_basics', 'MDN: HTML table basics'),
  challenges: [
    task('easy', 'One more row', {
      prompt: 'A third duck has landed. Add a row at the end: `Olga`, `Gray`, `Toast`.',
      starter: page(LOOK, DUCKS),
      hint: 'A `<tr>` with three `<td>`.',
      solution: page(LOOK, DUCKS.replace('\n</table>', `\n${tr('td', ['Olga', 'Gray', 'Toast'])}\n</table>`)),
      tests: [['There are four rows', count('tr', 4)], ['The new one comes last', text('tr:last-child > td:first-child', 'Olga')], ['She is gray', text('tr:last-child > td:nth-child(2)', 'Gray')], ['She likes toast', text('tr:last-child > td:nth-child(3)', 'Toast')]],
    }),
    task('easy', 'Real headings', {
      prompt: 'The first row holds the headings of the columns, but its cells are written like all the others. Make them headings.',
      starter: page(LOOK, wrap(tr('td', ['Train', 'Leaves']), tr('td', ['Red', '8:15']), tr('td', ['Blue', 'Maybe']))),
      hint: '`<th>` instead of `<td>`, also when closing them.',
      solution: page(LOOK, wrap(tr('th', ['Train', 'Leaves']), tr('td', ['Red', '8:15']), tr('td', ['Blue', 'Maybe']))),
      tests: [['The first row has two headings', count('tr:first-child > th', 2)], ['The first says "Train"', text('tr:first-child > th:first-child', 'Train')], ['The other rows are as before', count('tr:not(:first-child) > td', 4)]],
    }),
    task('easy', 'It gets a title', {
      prompt: 'Give the table the title `Ducks on the pond`.',
      starter: page(LOOK, DUCKS),
      hint: '`<caption>` comes directly behind `<table>`.',
      solution: page(LOOK, DUCKS.replace('<table>', '<table>\n  <caption>Ducks on the pond</caption>')),
      tests: [['The table has a title', text('table > caption:first-child', 'Ducks on the pond')], ['All the rows are still there', count('tr', 3)]],
    }),
    task('medium', 'Your first table', {
      prompt: 'Write this table:\n\n| Drink | Price |\n| --- | --- |\n| Tea | $2 |\n| Cold tea | $1 |\n\nThe first row holds headings.',
      starter: page(LOOK, ''),
      hint: 'Three `<tr>`, and in each two cells.',
      solution: page(LOOK, wrap(tr('th', ['Drink', 'Price']), tr('td', ['Tea', '$2']), tr('td', ['Cold tea', '$1']))),
      tests: [['There are three rows', count('table tr', 3)], ['The headings are right', text('tr:first-child > th:first-child', 'Drink')], ['Both', text('tr:first-child > th:nth-child(2)', 'Price')], ['Tea costs $2', text('tr:nth-child(2) > td:nth-child(2)', '$2')], ['Cold tea is there', text('tr:nth-child(3) > td:first-child', 'Cold tea')], ['It costs $1', text('tr:nth-child(3) > td:nth-child(2)', '$1')]],
    }),
    task('medium', 'One column more', {
      prompt: 'The table gets a third column with the heading `Mood`. Donna is `Good`, and Frank is `Full`.',
      starter: page(LOOK, wrap(tr('th', ['Name', 'Color']), tr('td', ['Donna', 'White']), tr('td', ['Frank', 'Green']))),
      hint: 'A new column means one more cell in **every** row.',
      solution: page(LOOK, wrap(tr('th', ['Name', 'Color', 'Mood']), tr('td', ['Donna', 'White', 'Good']), tr('td', ['Frank', 'Green', 'Full']))),
      tests: [['The new heading is there', text('tr:first-child > th:nth-child(3)', 'Mood')], ['Donna is fine', text('tr:nth-child(2) > td:nth-child(3)', 'Good')], ['Frank is full', text('tr:nth-child(3) > td:nth-child(3)', 'Full')], ['Every row has three cells', count('tr > :nth-child(3):last-child', 3)]],
    }),
    task('medium', 'Headings on the left', {
      prompt: 'In a profile, the headings stand on the left, one in each row. Turn this list into a table with three rows. In each, the word before the colon is a `<th>`, and the rest a `<td>`:\n\n- Name: Gustav\n- Job: Garden gnome\n- Day off: Winter',
      starter: page(LOOK, '<ul>\n  <li>Name: Gustav</li>\n  <li>Job: Garden gnome</li>\n  <li>Day off: Winter</li>\n</ul>'),
      hint: 'The first row is `<tr><th>Name</th><td>Gustav</td></tr>`. The colon isn\'t needed any more.',
      solution: page(LOOK, wrap(tr('td', ['<th>Name</th>', 'Gustav']), tr('td', ['<th>Job</th>', 'Garden gnome']), tr('td', ['<th>Day off</th>', 'Winter']))),
      tests: [['There are three rows', count('table tr', 3)], ['Each has a heading and a cell', count('tr > th:first-child + td:last-child', 3)], ['The name is right', text('tr:nth-child(1) > td', 'Gustav')], ['The job, too', text('tr:nth-child(2) > th', 'Job')], ['And the day off', text('tr:nth-child(3) > td', 'Winter')], ['The list is gone', count('ul', 0)]],
    }),
    task('hard', 'A crooked table', {
      prompt: 'Three mistakes make this table crooked:\n\n- the heading `Paint` stands outside of a row\n- the row with `Moon` has one cell too few: `Gray` is missing\n- the row with `Sun` has one too many: `Hot` goes away\n\nRepair it, so that there are three rows of two cells each.',
      starter: page(LOOK, '<table>\n  <tr>\n    <th>Thing</th>\n  </tr>\n  <th>Paint</th>\n  <tr>\n    <td>Moon</td>\n  </tr>\n  <tr>\n    <td>Sun</td>\n    <td>Yellow</td>\n    <td>Hot</td>\n  </tr>\n</table>'),
      hint: 'Every cell belongs into a `<tr>`.',
      solution: page(LOOK, wrap(tr('th', ['Thing', 'Paint']), tr('td', ['Moon', 'Gray']), tr('td', ['Sun', 'Yellow']))),
      tests: [['There are three rows', count('tr', 3)], ['Each has two cells', count('tr > :nth-child(2):last-child', 3)], ['Both headings stand in the first row', text('tr:first-child > th + th', 'Paint')], ['The moon is gray', text('tr:nth-child(2) > td + td', 'Gray')], ['The sun is yellow', text('tr:nth-child(3) > td + td', 'Yellow')]],
    }),
    task('hard', 'Table or not?', {
      prompt: 'Somebody has built this page with a table, although nothing in it is data. Write it without one:\n\n- a `header` with the `h1`\n- a `div` with the class `page`, and in it a `nav` and a `main`\n- `.page` is a grid with the columns `80px` and `1fr`, and a gap of `16px`',
      starter: page('', '<table>\n  <tr>\n    <td colspan="2"><h1>My garden</h1></td>\n  </tr>\n  <tr>\n    <td><a href="moles.html">Moles</a></td>\n    <td>It belongs to the moles now.</td>\n  </tr>\n</table>'),
      hint: 'The link goes into the `nav`, the sentence into the `main`.',
      solution: page(sheet('.page{display:grid;grid-template-columns:80px 1fr;gap:16px}'), '<header>\n  <h1>My garden</h1>\n</header>\n<div class="page">\n  <nav>\n    <a href="moles.html">Moles</a>\n  </nav>\n  <main>It belongs to the moles now.</main>\n</div>'),
      tests: [['The table is gone', count('table', 0)], ['The heading stands in the header', text('header > h1', 'My garden')], ['The link stands in the menu', text('.page > nav a[href="moles.html"]', 'Moles')], ['The text stands in the middle', text('.page > nav + main', 'It belongs to the moles now.')], ...on('.page', { 'The page is a grid': 'display: grid', 'Its columns are right': 'grid-template-columns: 80px 1fr', 'The gap, too': 'column-gap: 16px' }), ['The header comes first', order('header', '.page')]],
    }),
    task('expert', 'From text to table', {
      prompt: 'Turn this text into a table with the title `Snail race`, the headings `Snail`, `Start` and `Finish`, and one row for each snail:\n\n> Hugo started at 9 and arrived at 11. Rosa started at 9 and arrived at 14. Kurt started at 10 and fell asleep.\n\nIn the table, times are written like `9:00`. For Kurt, the last cell says `Asleep`.',
      starter: page(LOOK, ''),
      hint: 'One `<caption>`, and four rows of three cells.',
      solution: page(LOOK, `<table>\n  <caption>Snail race</caption>\n${[tr('th', ['Snail', 'Start', 'Finish']), tr('td', ['Hugo', '9:00', '11:00']), tr('td', ['Rosa', '9:00', '14:00']), tr('td', ['Kurt', '10:00', 'Asleep'])].join('\n')}\n</table>`),
      tests: [['The title is right', text('table > caption', 'Snail race')], ['There are four rows', count('tr', 4)], ['Three headings', count('tr:first-child > th', 3)], ['The first is "Snail"', text('th:nth-child(1)', 'Snail')], ['Then "Start"', text('th:nth-child(2)', 'Start')], ['Then "Finish"', text('th:nth-child(3)', 'Finish')], ['Hugo arrived at 11:00', text('tr:nth-child(2) > td:nth-child(3)', '11:00')], ['Rosa at 14:00', text('tr:nth-child(3) > td:nth-child(3)', '14:00')], ['Kurt started at 10:00', text('tr:nth-child(4) > td:nth-child(2)', '10:00')], ['And fell asleep', text('tr:nth-child(4) > td:nth-child(3)', 'Asleep')]],
    }),
    task('expert', 'The multiplication table', {
      prompt: 'Write the small multiplication table from 1 to 3. It has four rows with four cells each.\n\n- the first row holds the headings `×`, `1`, `2` and `3`\n- each further row begins with a heading, `1`, `2` or `3`, and then come three results\n- the title is `Times`\n- `th` and `td` have a border of `1px solid gray`, a padding of `10px`, and centered text',
      starter: page('', ''),
      hint: 'The row of 2 is: `2` as a `<th>`, then `2`, `4` and `6` as `<td>`.',
      solution: page(sheet('th, td{border:1px solid gray;padding:10px;text-align:center}'), `<table>\n  <caption>Times</caption>\n${[tr('th', ['×', '1', '2', '3']), ...[1, 2, 3].map((n) => tr('td', [`<th>${n}</th>`, ...[1, 2, 3].map((m) => String(n * m))]))].join('\n')}\n</table>`),
      tests: [['The title is right', text('caption', 'Times')], ['There are four rows', count('tr', 4)], ['The first has four headings', count('tr:first-child > th', 4)], ['The others begin with a heading', count('tr:not(:first-child) > th:first-child', 3)], ['Then come three results', count('tr:not(:first-child) > td', 9)], ['2 times 3 is 6', text('tr:nth-child(3) > :nth-child(4)', '6')], ['3 times 2, too', text('tr:nth-child(4) > :nth-child(3)', '6')], ['3 times 3 is 9', text('tr:nth-child(4) > :nth-child(4)', '9')], ...on('th, td', { 'The cells have a border': 'border: 1px solid gray', 'And a padding': 'padding: 10px', 'The numbers are centered': 'text-align: center' })],
    }),
  ],
  questions: [
    mc('What is a `<tr>`?', ['A row', 'A column', 'A cell', 'The title'], 0, 'Table row.'),
    mc('What is the difference between `<th>` and `<td>`?', ['`<th>` is a heading, `<td>` a normal cell', '`<th>` is a row, `<td>` a column', '`<th>` is larger', 'There is none'], 0, 'h for header, d for data.', shows(page('', '<table><tr><th>a</th><td>b</td></tr></table>'), style('th', 'font-weight', '700'))),
    mc('How do you write a column?', ['Not at all, it comes from the cells of the rows', 'With `<tc>`', 'With `<column>`', 'With `<td>` below each other'], 0, 'The first cells of all rows are the first column.'),
    mc('A table with 5 rows gets a new column. How many cells do you add?', ['5', '1', '2', 'None'], 0, 'One in every row.'),
    mc('Where does the `<caption>` stand?', ['Directly behind `<table>`', 'Before `<table>`', 'In the first `<tr>`', 'Behind `</table>`'], 0, 'It belongs to the table, and comes first.'),
    mc('Which of these is a good reason for a table?', ['Trains with times and platforms', 'A menu beside a text', 'Two buttons in a row', 'A picture with a caption'], 0, 'It would make sense in a spreadsheet.'),
    mc('Why shouldn\'t a page be laid out with a table?', ['A screen reader would read rows and cells that aren\'t data', 'Tables are forbidden', 'Tables can\'t have links', 'It would be too colorful'], 0, 'For layout, there are Grid and Flexbox.'),
    mc('Who decides how wide a column is, if you say nothing?', ['The browser, from what stands in the cells', 'All are equally wide', 'All are 100 pixels wide', 'The first cell alone'], 0, 'It looks at all the rows.'),
    qShort('Which element is a normal cell of a table?', 'td', 'Table data.'),
  ],
})
