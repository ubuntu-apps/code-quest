// Grid: Rows. grid-template-rows, grid-auto-rows and grids that fill the window.
import { codeHasNot, column, count, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, has, inside, on, sheet, styled } from '../_css.mjs'

const FOUR = inside('grid', 'cell', '1', '2', '3', '4')
const CELL = '.cell{background-color:salmon;padding:10px}'
const PAGE = '<header>Post office</header>\n<main>\n  <p>Your parcel has arrived. Somewhere.</p>\n</main>\n<footer>Open until noon</footer>'
const COLORS = 'header, footer{background-color:gold;padding:16px} main{padding:16px}'

export default makeTopic({
  id: 'rows',
  title: 'Rows',
  paragraphs: [
    'Rows come by themselves, and each is as high as its highest item. Often that is exactly what you want. If not, there is `grid-template-rows`:',
    demo(sheet(`.grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:60px 120px;gap:8px} ${CELL}`), FOUR),
    'The first row is 60 pixels high, the second 120. If there are more items than places, more rows follow, and these are again as high as their content.',
    '`grid-auto-rows` sets the height of all the rows that come by themselves. For a wall of photos, `grid-auto-rows: 150px` is enough, no matter how many photos there are.',
    `**fr for rows.** It shares free height, so the grid needs a height of its own. This gives you the footer at the bottom once more, now with only three lines:\n\n${demo(sheet(`body{margin:0;min-height:100vh;display:grid;grid-template-rows:auto 1fr auto} ${COLORS}`), PAGE)}`,
    'Read it like a sentence: the header as high as it needs, the middle takes the rest, the footer as high as it needs.',
    'There is a short form for both, with a slash. First the rows, then the columns: `grid-template: auto 1fr / 200px 1fr`. You will see it on other websites. Until you are sure, write the two long lines.',
    'All items of a row are equally high, because they are stretched as with Flexbox.',
  ],
  sandboxCode: page(sheet(`.grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:60px 120px;gap:8px} ${CELL}`), FOUR),
  sandboxSnippets: [
    snippet('Every row equal', page(sheet(`.grid{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:90px;gap:8px} ${CELL}`), inside('grid', 'cell', '1', '2', '3', '4', '5', '6', '7'))),
    snippet('Footer at the bottom', page(sheet(`body{margin:0;min-height:100vh;display:grid;grid-template-rows:auto 1fr auto} ${COLORS}`), PAGE)),
    snippet('Everything shared', page(sheet(`.grid{display:grid;grid-template-columns:2fr 1fr;grid-template-rows:1fr 2fr;gap:8px;height:300px} ${CELL}`), FOUR)),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/grid-template-rows', 'MDN: grid-template-rows'),
  challenges: [
    styled('easy', 'Low and high', {
      html: FOUR, before: sheet(`.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px} ${CELL}`), after: sheet(`.grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:50px 150px;gap:8px} ${CELL}`),
      prompt: 'Make the first row `50px` high, and the second `150px`.',
      hint: '`grid-template-rows` with two values.',
      tests: [['The rows have the right height', style('.grid', 'grid-template-rows', '50px 150px')], ['There are still two columns', row('.cell:nth-child(-n+2)')]],
    }),
    styled('easy', 'All equally high', {
      html: inside('wall', 'tile', 'Moss', 'Bark', 'Stone', 'Leaf', 'Snail', 'Mud'), before: sheet('.wall{display:grid;grid-template-columns:1fr 1fr;gap:8px} .tile{background-color:darkseagreen;padding:10px}'), after: sheet('.wall{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:100px;gap:8px} .tile{background-color:darkseagreen;padding:10px}'),
      prompt: 'Every row should be `100px` high, however many tiles there will be. Use the property for rows that come by themselves.',
      hint: 'It is called `grid-auto-rows`.',
      tests: [['Every row is 100 pixels high', style('.wall', 'grid-auto-rows', '100px')], ['Six tiles are there', count('.tile', 6)]],
    }),
    styled('easy', 'Share the height', {
      html: FOUR, before: sheet(`.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;height:300px} ${CELL}`), after: sheet(`.grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 3fr;gap:8px;height:300px} ${CELL}`),
      prompt: 'The grid is `300px` high. The first row gets **one** part of the height, and the second **three**.',
      hint: '`fr` works for rows as well.',
      tests: [['The rows share the height', style('.grid', 'grid-template-rows', '1fr 3fr')], ['The grid is as high as before', style('.grid', 'height', '300px')]],
    }),
    styled('medium', 'Three lines for a page', {
      html: PAGE, before: sheet(`body{margin:0} ${COLORS}`), after: sheet(`body{margin:0;min-height:100vh;display:grid;grid-template-rows:auto 1fr auto} ${COLORS}`),
      prompt: 'Push the footer to the bottom, this time with a grid: the `body` is at least as high as the window. The first and the last row are as high as their content, and the middle one takes the rest.',
      hint: '`auto 1fr auto`',
      tests: [['The page is a grid', style('body', 'display', 'grid')], ['It is as high as the window', style('body', 'min-height', '100vh')], ['The rows are right', has('body', 'grid-template(-rows)?', 'auto\\s+1fr\\s+auto')], ['The parts stand below each other', column('body > :not(style)')]],
    }),
    styled('medium', 'A calendar', {
      html: inside('week', 'day', ...Array.from({ length: 14 }, (_, i) => String(i + 1))), after: sheet('.week{display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr 1fr 1fr;grid-auto-rows:60px;gap:2px} .day{background-color:lavender;padding:4px}'),
      prompt: 'Two weeks of a calendar: seven equal columns with a gap of `2px`, and every row `60px` high, no matter how many weeks there are. The days are `lavender`, with a padding of `4px`.',
      hint: 'Seven times `1fr`. In the next lesson you learn how to write that shorter.',
      tests: [['There are seven equal columns', style('.week', 'grid-template-columns', '1fr 1fr 1fr 1fr 1fr 1fr 1fr')], ['Every row is 60 pixels high', style('.week', 'grid-auto-rows', '60px')], ['The gap is 2 pixels', style('.week', 'column-gap', '2px')], ['Seven days stand side by side', row('.day:nth-child(-n+7)', PHONE)], ...on('.day', { 'The days are lavender': 'background-color: lavender', 'They have a padding': 'padding: 4px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'At least this high', {
      html: inside('notes', 'note', 'Milk', 'Call the dentist, the other dentist, and the first dentist again, and ask who has the tooth', 'Bread'), before: sheet('.notes{display:grid;grid-template-rows:60px 60px 60px;gap:20px;width:160px} .note{background-color:khaki;padding:8px}'), after: sheet('.notes{display:grid;grid-auto-rows:minmax(60px, auto);gap:20px;width:160px} .note{background-color:khaki;padding:8px}'),
      prompt: 'The second note is too long, and runs out of its row. Take away `grid-template-rows`, and write this instead:\n\n```css\ngrid-auto-rows: minmax(60px, auto);\n```\n\nIt means: at least 60 pixels, and more if the content needs it.',
      hint: 'You can copy the line. In the next lesson there is more about `minmax`.',
      tests: [['The rows are at least 60 pixels high', style('.notes', 'grid-auto-rows', 'minmax(60px, auto)')], ['The fixed rows are gone', codeHasNot('grid-template-rows')], ['The notes don\'t touch', style('.notes', 'row-gap', '20px')]],
    }),
    styled('hard', 'Header, side and middle', {
      html: '<header>Attic</header>\n<nav>\n  <a href="boxes.html">Boxes</a>\n  <a href="more.html">More boxes</a>\n</nav>\n<main>\n  <p>Nobody knows what is in them.</p>\n</main>', after: sheet('body{margin:0;min-height:100vh;display:grid;grid-template-columns:130px 1fr;grid-template-rows:auto 1fr} header{grid-column:1 / 3;background-color:sienna;color:white;padding:14px} nav{display:grid;align-content:start;gap:10px;background-color:wheat;padding:14px} main{padding:14px}'),
      prompt: 'The whole page is one grid:\n\n- the `body` has no margin, is at least as high as the window, and has two columns (`130px` and the rest) and two rows (as high as needed, and the rest)\n- the `header` has to reach over both columns. For that it gets `grid-column: 1 / 3`, which means: from line 1 to line 3. More about this soon! It is `sienna`, with `white` text\n- the `nav` is `wheat`, and also a grid, with a gap of `10px`. Its links start at the top: `align-content: start`\n- all three have a padding of `14px`',
      hint: '`grid-template-columns: 130px 1fr;` and `grid-template-rows: auto 1fr;`.',
      tests: [...on('body', { 'The page has no margin': 'margin: 0', 'It is as high as the window': 'min-height: 100vh', 'It is a grid': 'display: grid' }), ['It has two columns', has('body', 'grid-template(-columns)?', '[^;]*130px\\s+1fr')], ['It has two rows', has('body', 'grid-template(-rows)?', 'auto\\s+1fr')], ...on('header', { 'The header reaches over both columns': 'grid-column: 1 / 3', 'It is brown': 'background-color: sienna', 'Its text is white': 'color: white' }), ['Menu and text stand side by side', row('nav, main', PHONE)], ...on('nav', { 'The menu is a grid': 'display: grid', '10 pixels between its links': 'row-gap: 10px', 'They start at the top': 'align-content: start', 'It is light brown': 'background-color: wheat' }), ['All three have a padding', style('header, nav, main', 'padding', '14px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'The keys of a calculator', {
      html: inside('keys', 'key', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'), after: sheet('.keys{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;grid-template-rows:1fr 1fr 1fr 1fr;gap:6px;width:240px;height:320px;padding:12px;background-color:#333;border-radius:14px} .key{display:grid;place-items:center;background-color:white;border-radius:8px;font-size:24px} .key:nth-child(4n){background-color:orange}'),
      prompt: 'Sixteen keys, four by four:\n\n- `.keys` is `240px` wide and `320px` high, with four equal columns, four equal **rows**, and a gap of `6px`. It has a padding of `12px`, `#333` as background, and corners of `14px`\n- the keys are `white`, with corners of `8px` and a text of `24px`. The sign stands in the very middle\n- the last key in every row is `orange`: that is every fourth one',
      hint: 'For the middle, you can use Flexbox. For the orange keys: `:nth-child(4n)`.',
      tests: [...on('.keys', { 'There are four equal columns': 'grid-template-columns: 1fr 1fr 1fr 1fr', 'And four equal rows': 'grid-template-rows: 1fr 1fr 1fr 1fr', 'The gap is 6 pixels': 'column-gap: 6px', 'It is 240 pixels wide': 'width: 240px', 'And 320 high': 'height: 320px', 'It has a padding': 'padding: 12px', 'It is dark': 'background-color: #333', 'Its corners are round': 'border-radius: 14px' }), ...on('.key', { 'The keys have round corners': 'border-radius: 8px', 'Their text is large': 'font-size: 24px' }), ['Every fourth key is orange', style('.key:nth-child(4n)', 'background-color', 'orange')], ['The others are white', style('.key:not(:nth-child(4n))', 'background-color', 'white')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'The flag', {
      prompt: 'Draw a flag with six fields: a `div` with the class `flag`, and in it six `div`. Two rows, three columns.\n\n- the flag is `300px` wide and `180px` high\n- the columns have the parts `1`, `2` and `1`. The rows have the parts `2` and `1`\n- the first, third and fifth field are `crimson`, and the others `ivory`\n- there is no gap, but a border around the whole flag of `1px solid gray`',
      starter: page('', ''),
      hint: '`:nth-child(odd)` picks the first, third and fifth.',
      solution: page(sheet('.flag{display:grid;grid-template-columns:1fr 2fr 1fr;grid-template-rows:2fr 1fr;width:300px;height:180px;border:1px solid gray} .flag div{background-color:ivory} .flag div:nth-child(odd){background-color:crimson}'), `<div class="flag">\n${Array(6).fill('  <div></div>').join('\n')}\n</div>`),
      tests: [['There are six fields', count('.flag > div', 6)], ...on('.flag', { 'The columns are right': 'grid-template-columns: 1fr 2fr 1fr', 'The rows, too': 'grid-template-rows: 2fr 1fr', 'It is 300 pixels wide': 'width: 300px', 'And 180 high': 'height: 180px', 'It has a border': 'border: 1px solid gray' }), ['Every second field is red', style('.flag > div:nth-child(odd)', 'background-color', 'crimson')], ['The others are light', style('.flag > div:nth-child(even)', 'background-color', 'ivory')]],
    }),
    task('expert', 'A program that fills the window', {
      prompt: 'Write a program with one grid. The page has no margin. A `div` with the class `app` is exactly `100vh` high, with three rows: the first as high as needed, the second takes the rest, the third is `56px` high. In it stand:\n\n- an `h1` with `Shopping list`, without a margin, with a padding of `16px`, on `turquoise`\n- a `ul` with five things to buy. It scrolls by itself (`overflow-y: auto`), and has no margin\n- a `button` with `Add something`\n\nSo the button always stays visible, however long the list gets.',
      starter: page('', ''),
      hint: '`grid-template-rows: auto 1fr 56px;`. A row with `1fr` can get lower than its content if that scrolls.',
      solution: page(sheet('body{margin:0} .app{height:100vh;display:grid;grid-template-rows:auto 1fr 56px} h1{margin:0;padding:16px;background-color:turquoise} ul{margin:0;overflow-y:auto}'), '<div class="app">\n  <h1>Shopping list</h1>\n  <ul>\n    <li>Milk</li>\n    <li>Rope</li>\n    <li>More rope</li>\n    <li>Cake</li>\n    <li>A longer list</li>\n  </ul>\n  <button>Add something</button>\n</div>'),
      tests: [['The heading comes first', text('.app > h1:first-child', 'Shopping list')], ['There are five things', count('.app > h1 + ul > li', 5)], ['The button comes last', text('.app > ul + button', 'Add something')], ['The page has no margin', style('body', 'margin', '0px')], ['The program fills the window', style('.app', 'height', '100vh')], ['It is a grid', style('.app', 'display', 'grid')], ['The rows are right', has('\\.app', 'grid-template(-rows)?', 'auto\\s+1fr\\s+56px')], ...on('.app h1', { 'The heading has no margin': 'margin: 0', 'It has a padding': 'padding: 16px', 'It is turquoise': 'background-color: turquoise' }), ...on('.app ul', { 'The list scrolls by itself': 'overflow-y: auto', 'It has no margin': 'margin: 0' }), ['All stand below each other', column('.app > *')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('How high is a row if you say nothing?', ['As high as its highest item', '100 pixels', 'As high as the window', 'As high as it is wide'], 0, 'Often that is just right.'),
    mc('What does `grid-auto-rows: 120px` do?', ['Every row that comes by itself is 120 pixels high', 'It makes 120 rows', 'Only the first row is 120 pixels high', 'It scrolls by itself'], 0, 'Handy when you don\'t know how many items there will be.', shows(page(sheet('div{display:grid;grid-auto-rows:120px}'), '<div><p>a</p></div>'), style('div', 'grid-auto-rows', '120px'))),
    mc('`grid-template-rows: 1fr 1fr` changes nothing on your page. What is missing?', ['A height for the grid', 'A color', 'A third row', 'A `gap`'], 0, 'Without a height, there is no free height to share.'),
    mc('What does `auto 1fr auto` say, as the rows of a page?', ['Header and footer as high as needed, the middle takes the rest', 'All three equally high', 'Only the middle is visible', 'The page scrolls by itself'], 0, 'And so the footer stands at the bottom.'),
    mc('In the short form `grid-template: 50px 1fr / 200px 1fr`, what stands behind the slash?', ['The columns', 'The rows', 'The gaps', 'The colors'], 0, 'First the rows, then the columns, as with `gap`.', shows(page(sheet('div{display:grid;grid-template:50px 1fr / 200px 1fr;width:500px}'), '<div><p>a</p></div>'), style('div', 'grid-template-columns', '200px 300px'))),
    mc('`grid-template-rows: 60px 60px`, but there are items for four rows. How high is the fourth?', ['As high as its content', '60 pixels', '0 pixels', '120 pixels'], 0, 'You only described the first two.'),
    mc('Two items stand in one row, one with little text and one with much. Which is higher?', ['Both are equally high', 'The one with more text', 'The first', 'The one with less text'], 0, 'Items are stretched to the height of their row.'),
    mc('Why is a fixed row height dangerous for text?', ['A longer text runs out of its row', 'Text needs an even number', 'The text gets smaller', 'It isn\'t dangerous'], 0, '`minmax(60px, auto)` lets the row grow.'),
    qShort('Which property sets the height of the rows that you didn\'t describe?', 'grid-auto-rows', 'For example `grid-auto-rows: 150px;`.'),
  ],
})
