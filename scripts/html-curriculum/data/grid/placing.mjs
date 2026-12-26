// Grid: An exact place. Grid lines, grid-column: 1 / 3 and 1 / -1.
import { count, fits, makeTopic, mc, MDN, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { box, demo, inside, item, on, sheet, styled } from '../_css.mjs'

const THREE = box('grid', item('box a', 'A'), item('box b', 'B'), item('box c', 'C'))
const GRID = '.grid{display:grid;grid-template-columns:repeat(4, 1fr);grid-template-rows:repeat(3, 70px);gap:6px;background-color:whitesmoke} .box{background-color:orchid;padding:10px}'

export default makeTopic({
  id: 'placing',
  title: 'An exact place',
  paragraphs: [
    'You can also tell each item exactly where it belongs. For that, you count the **lines** of the grid, not the columns:',
    '```text\n1     2     3     4     5\n│     │     │     │     │\n│  1. │  2. │  3. │  4. │\n│     │     │     │     │\n```',
    `Four columns have five lines, just as four fields have five fences. \`grid-column: 2 / 4\` means: from line 2 to line 4. So the item is two columns wide:\n\n${demo(sheet(`${GRID} .a{grid-column:2 / 4;grid-row:1} .b{grid-column:1;grid-row:2 / 4} .c{grid-column:4;grid-row:3}`), THREE)}`,
    'With only one number, the item is one column wide: `grid-column: 4` is the fourth column.',
    '**Counting from the end.** The last line has the number `-1`. So `1 / -1` means "from the first to the last line", over the whole width, no matter how many columns there are. That is better than `span 3`, because you don\'t have to change it when the number of columns changes.',
    'It only counts the columns you described, though. With `grid-auto-rows`, `-1` doesn\'t find the last row.',
    'You can mix both: `grid-column: 2 / span 3` starts at line 2 and is three columns wide.',
    'All items that have no place of their own fill the free ones. And as with `order`: the HTML should still be in an order that makes sense to read.',
  ],
  sandboxCode: page(sheet(`${GRID} .a{grid-column:2 / 4;grid-row:1} .b{grid-column:1;grid-row:2 / 4} .c{grid-column:4;grid-row:3}`), THREE),
  sandboxSnippets: [
    snippet('Over the whole width', page(sheet('.grid{display:grid;grid-template-columns:repeat(5, 1fr);gap:6px} .box{background-color:orchid;padding:10px} .a{grid-column:1 / -1}'), box('grid', item('box a', 'From 1 to -1'), ...['1', '2', '3', '4', '5'].map((n) => item('box', n))))),
    snippet('A staircase', page(sheet('.grid{display:grid;grid-template-columns:repeat(4, 1fr);gap:4px} .box{background-color:orchid;padding:14px} .box:nth-child(2){grid-column:2} .box:nth-child(3){grid-column:3} .box:nth-child(4){grid-column:4}'), inside('grid', 'box', '1', '2', '3', '4'))),
    snippet('Text with a margin', page(sheet('article{display:grid;grid-template-columns:1fr minmax(0, 260px) 1fr} article *{grid-column:2} .full{grid-column:1 / -1;width:100%}'), '<article>\n  <p>The text stands in the middle column, and never gets wider than 260 pixels.</p>\n  <img class="full" src="beach.svg" alt="A beach with an umbrella">\n  <p>The picture reaches from edge to edge. Many online newspapers do it like this.</p>\n</article>')),
  ],
  readMore: MDN('Web/CSS/Guides/Grid_layout/Line-based_placement', 'MDN: Grid layout using line-based placement'),
  challenges: [
    styled('easy', 'From line to line', {
      html: THREE, before: sheet(GRID), after: sheet(`${GRID} .a{grid-column:2 / 5}`),
      prompt: 'Put box `.a` from line `2` to line `5`.',
      hint: '`grid-column`, and a slash between the two numbers.',
      tests: [['Box A reaches from line 2 to line 5', style('.a', 'grid-column', '2 / 5')]],
    }),
    styled('easy', 'Into the corner', {
      html: THREE, before: sheet(GRID), after: sheet(`${GRID} .c{grid-column:4;grid-row:3}`),
      prompt: 'Put box `.c` into the corner at the bottom right: the **fourth** column and the **third** row.',
      hint: 'Two lines, each with only one number.',
      tests: on('.c', { 'It stands in the fourth column': 'grid-column: 4', 'It stands in the third row': 'grid-row: 3' }),
    }),
    styled('easy', 'From the first to the last', {
      html: '<div class="grid">\n  <h2>All our clocks</h2>\n  <div class="box">Slow</div>\n  <div class="box">Fast</div>\n  <div class="box">Stopped</div>\n  <div class="box">Backward</div>\n</div>', before: sheet('.grid{display:grid;grid-template-columns:repeat(4, 1fr);gap:6px} .box{background-color:tan;padding:10px 4px}'), after: sheet('.grid{display:grid;grid-template-columns:repeat(4, 1fr);gap:6px} .box{background-color:tan;padding:10px 4px} h2{grid-column:1 / -1}'),
      prompt: 'Let the heading reach over the whole width, from the first to the **last** line, without counting the columns.',
      hint: 'The last line has the number `-1`.',
      tests: [['The heading reaches from the first to the last line', style('h2', 'grid-column', '1 / -1')], ['The clocks stand side by side', row('.box')]],
    }),
    styled('medium', 'Four corners', {
      html: box('field', item('player one', '1'), item('player two', '2'), item('player three', '3'), item('player four', '4')), before: sheet('.field{display:grid;grid-template-columns:repeat(3, 1fr);grid-template-rows:repeat(3, 80px);background-color:forestgreen} .player{background-color:white;padding:10px}'), after: sheet('.field{display:grid;grid-template-columns:repeat(3, 1fr);grid-template-rows:repeat(3, 80px);background-color:forestgreen} .player{background-color:white;padding:10px} .one{grid-column:1;grid-row:1} .two{grid-column:3;grid-row:1} .three{grid-column:1;grid-row:3} .four{grid-column:3;grid-row:3}'),
      prompt: 'Put the four players into the four corners of the field: `.one` top left, `.two` top right, `.three` bottom left, `.four` bottom right. Each gets a column and a row.',
      hint: 'There are three columns and three rows. So the corners have the numbers 1 and 3.',
      tests: [...on('.one', { 'Player 1 is on the left': 'grid-column: 1', 'And on top': 'grid-row: 1' }), ...on('.two', { 'Player 2 is on the right': 'grid-column: 3', 'Also on top': 'grid-row: 1' }), ...on('.three', { 'Player 3 is on the left': 'grid-column: 1', 'At the bottom': 'grid-row: 3' }), ...on('.four', { 'Player 4 is on the right': 'grid-column: 3', 'Also at the bottom': 'grid-row: 3' })],
    }),
    styled('medium', 'Text in the middle', {
      html: '<article>\n  <h1>The quiet lake</h1>\n  <p>There was a lake that never said anything. People liked that about it.</p>\n  <img src="mountain.svg" alt="Two mountains with snow">\n  <p>One day it cleared its throat.</p>\n</article>', before: sheet('article{display:grid;grid-template-columns:1fr minmax(0, 280px) 1fr} article img{width:100%}'), after: sheet('article{display:grid;grid-template-columns:1fr minmax(0, 280px) 1fr} article img{width:100%} article *{grid-column:2} article img{grid-column:1 / -1}'),
      prompt: 'There are three columns: the edge, the text, the edge. Put **everything** in the article into column `2`. Only the picture reaches from the first to the last line.',
      hint: '`article *` picks everything in the article. The rule for the picture has to win: `article img` is stronger.',
      tests: [['The text stands in the middle column', style('article > :not(img)', 'grid-column', '2')], ['The picture reaches from edge to edge', style('article img', 'grid-column', '1 / -1')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Your day', {
      html: box('day', item('hour', '8'), item('hour', '9'), item('hour', '10'), item('hour', '11'), item('event sleep', 'Sleep'), item('event look', 'Look for keys'), item('event work', 'Work')), before: sheet('.day{display:grid;grid-template-columns:repeat(4, 1fr);gap:6px} .hour{color:gray} .event{background-color:lightblue;padding:10px}'), after: sheet('.day{display:grid;grid-template-columns:repeat(4, 1fr);gap:6px} .hour{color:gray} .event{background-color:lightblue;padding:10px} .sleep{grid-column:1 / 3} .look{grid-column:3} .work{grid-column:4}'),
      prompt: 'Each column is an hour, and starts at 8. Put the events below the hours:\n\n- `.sleep` from 8 to 10, so from line `1` to line `3`\n- `.look` only from 10 to 11: the third column\n- `.work` from 11 on: the fourth column',
      hint: '`1 / 3`, `3` and `4`.',
      tests: [['Sleep lasts two hours', style('.sleep', 'grid-column', '1 / 3')], ['The keys take one', style('.look', 'grid-column', '3')], ['Work comes last', style('.work', 'grid-column', '4')], ['All three stand in one row', row('.event')]],
    }),
    styled('hard', 'The timetable', {
      html: box('table', item('lesson math', 'Math'), item('lesson art', 'Art'), item('lesson sport', 'Sport'), item('lesson music', 'Music'), item('lesson nap', 'Nap')), after: sheet('.table{display:grid;grid-template-columns:repeat(3, 1fr);grid-template-rows:repeat(4, 60px);gap:4px;background-color:gainsboro;padding:4px} .lesson{background-color:white;padding:8px} .math{grid-column:1;grid-row:1 / 3} .art{grid-column:2;grid-row:1} .sport{grid-column:2;grid-row:2 / 5} .music{grid-column:3;grid-row:1 / 4} .nap{grid-column:1 / 2;grid-row:3 / -1;background-color:lightyellow}'),
      prompt: 'Three days are three equal columns, and four hours are four rows of `60px`. The gap and the padding are `4px`, and the table is `gainsboro`. The lessons are `white`, with a padding of `8px`:\n\n- `.math`: day 1, from the first to the third line\n- `.art`: day 2, only the first hour\n- `.sport`: day 2, from line 2 to line 5\n- `.music`: day 3, from line 1 to line 4\n- `.nap`: day 1, from line 3 to the **last** line. It is `lightyellow`',
      hint: 'Columns are days, rows are hours. For the nap: `grid-row: 3 / -1;`.',
      tests: [...on('.table', { 'There are three equal columns': 'grid-template-columns: repeat(3, 1fr)', 'And four rows of 60 pixels': 'grid-template-rows: repeat(4, 60px)', 'The gap is 4 pixels': 'column-gap: 4px', 'The padding, too': 'padding: 4px', 'The table is gray': 'background-color: gainsboro' }), ['The lessons have a padding', style('.lesson', 'padding', '8px')], ['They are white', style('.lesson:not(.nap)', 'background-color', 'white')], ['Math takes two hours', style('.math', 'grid-row', '1 / 3')], ...on('.art', { 'Art is on day 2': 'grid-column: 2', 'In the first hour': 'grid-row: 1' }), ...on('.sport', { 'Sport is on day 2': 'grid-column: 2', 'It takes three hours': 'grid-row: 2 / 5' }), ...on('.music', { 'Music is on day 3': 'grid-column: 3', 'It takes three hours, too': 'grid-row: 1 / 4' }), ...on('.nap', { 'The nap lasts until the end': 'grid-row: 3 / -1', 'It is yellow': 'background-color: lightyellow' })],
    }),
    styled('hard', 'The first day of the month', {
      html: `<div class="month">\n${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((day) => `  <strong>${day}</strong>`).join('\n')}\n${Array.from({ length: 10 }, (_, i) => `  <span>${i + 1}</span>`).join('\n')}\n</div>`, after: sheet('.month{display:grid;grid-template-columns:repeat(7, 1fr);gap:6px;text-align:center} .month span{background-color:honeydew;padding:8px 0} .month span:first-of-type{grid-column:4}'),
      prompt: 'Seven equal columns with a gap of `6px`, and centered text. The days are `honeydew`, with a padding of `8px 0`.\n\nThis month starts on a **Thursday**. So move the first `span` to the fourth column. All the other days follow by themselves.',
      hint: '`span:first-of-type` is the first day.',
      tests: [...on('.month', { 'There are seven equal columns': 'grid-template-columns: repeat(7, 1fr)', 'The gap is 6 pixels': 'column-gap: 6px', 'The text is centered': 'text-align: center' }), ...on('.month span', { 'The days are green': 'background-color: honeydew', 'They have a padding': 'padding: 8px 0' }), ['The month starts on a Thursday', style('.month span:first-of-type', 'grid-column', '4')], ['Friday comes right after it', row('.month span:nth-of-type(-n+4)', PHONE)], ['The other days have no place of their own', style('.month span:not(:first-of-type)', 'grid-column', 'auto')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'A front page', {
      html: '<main>\n  <h1>The Echo</h1>\n  <article class="lead">\n    <h2>Moon late again</h2>\n    <p>It says that it was cloudy.</p>\n  </article>\n  <aside>Lost: one echo. Please shout.</aside>\n  <article class="small">\n    <h2>Stars</h2>\n    <p>All there.</p>\n  </article>\n  <article class="small">\n    <h2>Sun</h2>\n    <p>Will be back.</p>\n  </article>\n</main>', after: sheet('main{display:grid;gap:14px} h1{margin:0;text-align:center} article, aside{padding:12px;background-color:whitesmoke} @media (min-width:600px){main{grid-template-columns:repeat(4, 1fr)} h1{grid-column:1 / -1} .lead{grid-column:1 / 4} aside{grid-column:4;grid-row:2 / 4} .small:nth-of-type(2){grid-column:1 / 3}}'),
      prompt: 'On a phone, everything stands below each other: `main` is a grid with a gap of `14px`. The `h1` has no margin and is centered. The articles and the `aside` have a padding of `12px`, on `whitesmoke`.\n\nFrom `600px` on (`min-width`), there are four equal columns:\n\n- the `h1` reaches from the first to the last line\n- `.lead` reaches from line `1` to line `4`\n- the `aside` stands in column `4`, from row line `2` to row line `4`\n- the first `.small` reaches from line `1` to line `3`. It is the second `article`, so you can pick it with `.small:nth-of-type(2)`',
      hint: 'The last article then finds the free place in column 3 by itself.',
      tests: [['On a computer, there are four columns', style('main', 'grid-template-columns', 'repeat(4, 1fr)')], ['The name takes the whole width', style('h1', 'grid-column', '1 / -1')], ['The first story takes three columns', style('.lead', 'grid-column', '1 / 4')], ...on('aside', { 'The note stands on the right': 'grid-column: 4', 'It is two rows high': 'grid-row: 2 / 4' }), ['The next story takes two columns', style('.small:nth-of-type(2)', 'grid-column', '1 / 3')], ['Both small ones stand side by side', row('.small')], ...on('h1', { 'The name is centered': 'text-align: center', 'It has no margin': 'margin: 0' }), ...on('article, aside', { 'The parts have a padding': 'padding: 12px', 'They are gray': 'background-color: whitesmoke' }), ['The gap is 14 pixels', style('main', 'column-gap', '14px')], ['On a phone, nothing has a fixed place', style('main > *', 'grid-column', 'auto', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Sudoku for beginners', {
      prompt: 'Draw a small field for a sudoku, four by four, on which only three numbers stand. In a `div` with the class `sudoku` there are only **three** `div`, in this order: `.x` with a `1`, `.y` with a `4`, `.z` with a `2`.\n\n- four columns and four rows of `50px`, no gap, a border of `2px solid black`, and `width: fit-content`\n- each number has the font size `30px`, and is centered\n- `1` stands in column 2, row 1\n- `4` stands in column 4, row 2\n- `2` stands in column 1, row 4\n\nThe empty fields need no HTML at all!',
      starter: page('', ''),
      hint: 'Each number gets a `grid-column` and a `grid-row`.',
      solution: page(sheet('.sudoku{display:grid;grid-template-columns:repeat(4, 50px);grid-template-rows:repeat(4, 50px);width:fit-content;border:2px solid black} .sudoku div{font-size:30px;text-align:center} .x{grid-column:2;grid-row:1} .y{grid-column:4;grid-row:2} .z{grid-column:1;grid-row:4}'), '<div class="sudoku">\n  <div class="x">1</div>\n  <div class="y">4</div>\n  <div class="z">2</div>\n</div>'),
      tests: [['There are only three elements', count('.sudoku > *', 3)], ['The first is a 1', text('.sudoku > .x', '1')], ['The second is a 4', text('.sudoku > .y', '4')], ['The third is a 2', text('.sudoku > .z', '2')], ['They are in the right order', order('.x', '.y', '.z')], ...on('.sudoku', { 'There are four columns': 'grid-template-columns: repeat(4, 50px)', 'And four rows': 'grid-template-rows: repeat(4, 50px)', 'It has a border': 'border: 2px solid black' }), ...on('.sudoku > div', { 'The numbers are large': 'font-size: 30px', 'They are centered': 'text-align: center' }), ...on('.x', { 'The 1 is in column 2': 'grid-column: 2', 'And in row 1': 'grid-row: 1' }), ...on('.y', { 'The 4 is in column 4': 'grid-column: 4', 'And in row 2': 'grid-row: 2' }), ...on('.z', { 'The 2 is in column 1': 'grid-column: 1', 'And in row 4': 'grid-row: 4' })],
    }),
  ],
  questions: [
    mc('How many lines does a grid with three columns have?', ['Four', 'Three', 'Two', 'Six'], 0, 'One before each column, and one after the last.'),
    mc('`grid-column: 1 / 3`. How many columns wide is this item?', ['Two', 'Three', 'One', 'Four'], 0, 'From line 1 to line 3, that is two columns.', shows(page(sheet('div{display:grid;grid-template-columns:repeat(4, 100px)} p{grid-column:1 / 3}'), '<div><p>a</p></div>'), style('p', 'width', '200px'))),
    mc('What does `-1` mean for a line?', ['The last one', 'The one before the first', 'None at all', 'The first one'], 0, 'So `1 / -1` is the whole width.', shows(page(sheet('div{display:grid;grid-template-columns:repeat(4, 100px)} p{grid-column:1 / -1}'), '<div><p>a</p></div>'), style('p', 'width', '400px'))),
    mc('Why is `1 / -1` often better than `span 4`?', ['It still works when the number of columns changes', 'It is shorter to say', 'It is faster', 'It also works without a grid'], 0, 'On a phone, `span 4` could make extra columns.'),
    mc('What does `grid-row: 2` do?', ['The item stands in the second row', 'The item is two rows high', 'The grid gets two rows', 'The item is the second in the HTML'], 0, 'With only one number, the item is one row high.'),
    mc('Two of five items have a place of their own. What do the other three do?', ['They fill the free places', 'They disappear', 'They lie on top of each other', 'They stand behind the grid'], 0, 'In the order of the HTML.'),
    mc('`grid-column: 2 / span 3` starts at line 2. Where does it end?', ['At line 5', 'At line 3', 'At line 4', 'At the end of the page'], 0, 'Two plus three.', shows(page(sheet('div{display:grid;grid-template-columns:repeat(5, 100px)} p{grid-column:2 / span 3}'), '<div><p>a</p></div>'), style('p', 'width', '300px'))),
    mc('How do you start a calendar with a Wednesday, if the week starts on Monday?', ['The first day gets `grid-column: 3;`', 'With two empty days in the HTML', 'With `margin-left: 3;`', 'With `grid-row: 3;`'], 0, 'All the other days follow.'),
    qShort('Which value of `grid-column` reaches from the first to the last line?', '1 / -1', 'No matter how many columns there are.'),
  ],
})
