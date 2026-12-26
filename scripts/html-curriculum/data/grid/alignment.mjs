// Grid: Where in the field? justify-items, align-items, place-items, *-self and *-content.
import { count, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { box, demo, inside, item, on, sheet, styled } from '../_css.mjs'

const FOUR = inside('grid', 'box', 'A', 'B', 'C', 'D')
const GRID = '.grid{display:grid;grid-template-columns:repeat(2, 1fr);grid-auto-rows:100px;gap:6px;background-color:whitesmoke} .box{background-color:mediumorchid;color:white;padding:10px}'

export default makeTopic({
  id: 'alignment',
  title: 'Where in the field?',
  paragraphs: [
    'An item normally fills its whole field. But it can also be smaller, and then the question is where in the field it stands.',
    '- `justify-items`: from left to right\n- `align-items`: from top to bottom\n- `place-items`: both at once, first top to bottom, then left to right',
    demo(sheet(`${GRID} .grid{justify-items:center;align-items:end}`), FOUR),
    'The values are the old ones: `start`, `center`, `end` and `stretch`. As soon as you write one of them, an item is only as large as its content.',
    `**The shortest way to the perfect middle** in all of CSS:\n\n${demo(sheet('.box{display:grid;place-items:center;height:160px;background-color:lightblue}'), '<div class="box">\n  <strong>Here</strong>\n</div>')}`,
    'For a single item there are `justify-self`, `align-self` and `place-self`. In Grid, `justify-self` really works!',
    '**The whole grid.** If the columns together are narrower than the container, `justify-content` moves all of them, and `align-content` all the rows. `place-content` is both. That is only possible if no column uses `fr`, because `fr` leaves nothing over.',
    'So remember: **items** is about the things in their fields. **content** is about the fields themselves.',
  ],
  sandboxCode: page(sheet(`${GRID} .grid{justify-items:center;align-items:end}`), FOUR),
  sandboxSnippets: [
    snippet('One is different', page(sheet(`${GRID} .own{justify-self:end;align-self:end;background-color:gold;color:black}`), box('grid', item('box', 'A'), item('box own', 'B'), item('box', 'C'), item('box', 'D')))),
    snippet('Move the fields', page(sheet('.grid{display:grid;grid-template-columns:repeat(3, 60px);grid-auto-rows:60px;gap:6px;height:260px;place-content:center;background-color:whitesmoke} .box{background-color:mediumorchid}'), inside('grid', 'box', ...Array(9).fill('')))),
    snippet('Labels on the right', page(sheet('.form{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center} .form span{justify-self:end}'), '<div class="form">\n  <span>Name</span>\n  <input type="text" aria-label="Name">\n  <span>Favorite puddle</span>\n  <input type="text" aria-label="Favorite puddle">\n</div>')),
  ],
  readMore: MDN('Web/CSS/Guides/Grid_layout/Box_alignment', 'MDN: Box alignment in grid layout'),
  challenges: [
    styled('easy', 'Two lines for the middle', {
      html: '<div class="box">\n  <strong>Bull\'s-eye</strong>\n</div>', before: sheet('.box{height:200px;background-color:tomato}'), after: sheet('.box{height:200px;background-color:tomato;display:grid;place-items:center}'),
      prompt: 'Put the word into the perfect middle, with a grid and only **two** lines.',
      hint: '`display: grid;` and `place-items: center;`.',
      tests: on('.box', { 'It is a grid': 'display: grid', 'The word is in the middle of the width': 'justify-items: center', 'And of the height': 'align-items: center' }),
    }),
    styled('easy', 'At the bottom of the field', {
      html: FOUR, before: sheet(GRID), after: sheet(`${GRID} .grid{align-items:end}`),
      prompt: 'Let all the boxes stand at the **bottom** of their fields. They stay as wide as the field.',
      hint: '`align-items` works from top to bottom.',
      tests: [...on('.grid', { 'They stand at the bottom': 'align-items: end' }), ['They are as wide as before', style('.grid', 'justify-items', 'normal')]],
    }),
    styled('easy', 'Only one', {
      html: box('grid', item('box', 'A'), item('box shy', 'B'), item('box', 'C'), item('box', 'D')), before: sheet(GRID), after: sheet(`${GRID} .shy{place-self:center}`),
      prompt: 'The box `.shy` wants to be small, and to stand in the middle of its field. The others stay as they are.',
      hint: '`place-self: center;`',
      tests: [...on('.shy', { 'It is in the middle of the width': 'justify-self: center', 'And of the height': 'align-self: center' }), ['The others fill their fields', style('.box:not(.shy)', 'align-self', 'auto')]],
    }),
    styled('medium', 'Words and fields', {
      html: '<div class="form">\n  <span>Name</span>\n  <input type="text" aria-label="Name">\n  <span>Shoe size of your horse</span>\n  <input type="text" aria-label="Shoe size of your horse">\n  <span>Town</span>\n  <input type="text" aria-label="Town">\n</div>', before: sheet('.form{display:grid;grid-template-columns:120px 1fr;gap:12px} input{padding:10px;min-width:0}'), after: sheet('.form{display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:center} input{padding:10px;min-width:0} .form span{justify-self:end;text-align:right}'),
      prompt: 'The words should stand at the same height as their fields, in the middle, and at the **right** end of their column. If one breaks into two lines, its lines end on the right as well (`text-align`).',
      hint: 'One line for `.form`, and two for `.form span`.',
      tests: [['Words and fields are at the same height', style('.form', 'align-items', 'center')], ...on('.form span', { 'The words stand on the right': 'justify-self: end', 'Their lines, too': 'text-align: right' }), ['The first word stands beside its field', row('.form > :nth-child(-n+2)', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The whole field', {
      html: inside('board', 'field', ...Array(9).fill('')), before: sheet('.board{display:grid;grid-template-columns:repeat(3, 60px);grid-auto-rows:60px;gap:4px;height:300px;background-color:cadetblue} .field{background-color:white}'), after: sheet('.board{display:grid;grid-template-columns:repeat(3, 60px);grid-auto-rows:60px;gap:4px;height:300px;background-color:cadetblue;place-content:center} .field{background-color:white}'),
      prompt: 'The nine fields stand at the top left of the board. Move **all of them together** to the very middle.',
      hint: 'It is about the fields themselves, so `content`: `place-content: center;`.',
      tests: on('.board', { 'The columns are in the middle': 'justify-content: center', 'The rows, too': 'align-content: center', 'The fields are as large as before': 'grid-template-columns: repeat(3, 60px)' }),
    }),
    styled('medium', 'Three dots', {
      html: '<div class="stone">\n  <span>●</span>\n  <span>●</span>\n  <span>●</span>\n</div>', before: sheet('.stone{width:150px;height:150px;box-sizing:border-box;padding:16px;border-radius:20px;background-color:ivory;border:2px solid black;font-size:30px;line-height:1}'), after: sheet('.stone{width:150px;height:150px;box-sizing:border-box;padding:16px;border-radius:20px;background-color:ivory;border:2px solid black;font-size:30px;line-height:1;display:grid;grid-template-columns:repeat(3, 1fr);grid-template-rows:repeat(3, 1fr);place-items:center} span:nth-child(2){grid-column:2;grid-row:2} span:nth-child(3){grid-column:3;grid-row:3}'),
      prompt: 'Draw the three of a dice: a grid with three equal columns and three equal rows, and each dot in the middle of its field.\n\nThe first dot stands at the top left by itself. The second goes into the field in the middle (column `2`, row `2`), and the third to the bottom right (column `3`, row `3`).',
      hint: '`span:nth-child(2)` and `span:nth-child(3)`.',
      tests: [...on('.stone', { 'There are three columns': 'grid-template-columns: repeat(3, 1fr)', 'And three rows': 'grid-template-rows: repeat(3, 1fr)', 'The dots are in the middle of their fields': 'justify-items: center', 'Also of the height': 'align-items: center' }), ...on('.stone span:nth-child(2)', { 'The second is in column 2': 'grid-column: 2', 'And in row 2': 'grid-row: 2' }), ...on('.stone span:nth-child(3)', { 'The third is in column 3': 'grid-column: 3', 'And in row 3': 'grid-row: 3' })],
    }),
    styled('hard', 'Everything in its corner', {
      html: '<div class="card">\n  <span class="new">New</span>\n  <h2>Fog</h2>\n  <strong>$5</strong>\n  <button>Buy</button>\n</div>', after: sheet('.card{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;height:220px;box-sizing:border-box;padding:16px;background-color:lightsteelblue} .new{background-color:crimson;color:white;padding:4px 10px;place-self:start} h2{margin:0;justify-self:end} strong{align-self:end;font-size:28px} button{place-self:end;padding:10px 20px}'),
      prompt: 'Four fields, and everything in another corner:\n\n- `.card`: two equal columns and two equal rows, `220px` high with its padding of `16px`, on `lightsteelblue`\n- `.new` stands at the top left, and is only as large as its text: `crimson` with `white` text, padding `4px 10px`\n- the `h2` stands at the right side, without a margin\n- the `strong` stands at the bottom, `28px` large\n- the `button` stands at the bottom right, padding `10px 20px`',
      hint: '`place-self: start;` for `.new`, `justify-self: end;` for the heading, `align-self: end;` for the price, `place-self: end;` for the button.',
      tests: [...on('.card', { 'There are two columns': 'grid-template-columns: 1fr 1fr', 'And two rows': 'grid-template-rows: 1fr 1fr', 'It is 220 pixels high': 'height: 220px', 'With its padding': 'box-sizing: border-box', 'The padding is right': 'padding: 16px', 'It is blue': 'background-color: lightsteelblue' }), ...on('.new', { 'The badge is on the left': 'justify-self: start', 'And on top': 'align-self: start', 'It is red': 'background-color: crimson', 'Its text is white': 'color: white', 'It has a padding': 'padding: 4px 10px' }), ...on('.card h2', { 'The name is on the right': 'justify-self: end', 'It has no margin': 'margin: 0' }), ...on('.card strong', { 'The price is at the bottom': 'align-self: end', 'It is large': 'font-size: 28px' }), ...on('.card button', { 'The button is on the right': 'justify-self: end', 'And at the bottom': 'align-self: end', 'It has room': 'padding: 10px 20px' })],
    }),
    styled('hard', 'Lines of a list', {
      html: '<div class="songs">\n  <span class="nr">1</span>\n  <strong>Waves, Part 1</strong>\n  <span class="time">4:12</span>\n  <span class="nr">2</span>\n  <strong>Waves, Part 2, a little higher than the first ones</strong>\n  <span class="time">3:50</span>\n  <span class="nr">3</span>\n  <strong>Low tide</strong>\n  <span class="time">0:09</span>\n</div>', after: sheet('.songs{display:grid;grid-template-columns:36px 1fr auto;gap:14px;align-items:center} .nr{place-self:center;color:gray} .time{justify-self:end;font-size:14px}'),
      prompt: 'One grid for the whole list, so that all the times stand below each other:\n\n- three columns: `36px`, the rest, and as wide as needed. The gap is `14px`\n- everything is at the same height in the middle\n- the numbers (`.nr`) stand in the middle of their field, in `gray`\n- the times (`.time`) stand at the right end of their field, `14px` large',
      hint: '`grid-template-columns: 36px 1fr auto;`',
      tests: [['Three stand side by side', row('.songs > :nth-child(-n+3)', PHONE)], ...on('.songs', { 'It is a grid': 'display: grid', 'The gap is 14 pixels': 'column-gap: 14px', 'All are at the same height': 'align-items: center' }), ...on('.nr', { 'The numbers are in the middle': 'justify-self: center', 'They are gray': 'color: gray' }), ...on('.time', { 'The times stand on the right': 'justify-self: end', 'They are small': 'font-size: 14px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'All the dice', {
      prompt: 'Draw a five. Write a `div` with the class `dice` and in it five `span`, each with the text `●`.\n\n- the dice is `120px` wide and high, `white`, with a border of `3px solid black` and corners of `18px`. It is a grid with three equal columns and three equal rows, and all the dots are in the middle of their fields\n- the dots stand in the four corners and in the very middle. In the HTML, they come from top left to bottom right: corner, corner, middle, corner, corner',
      starter: page('', ''),
      hint: 'The first dot finds its place by itself. The second gets `grid-column: 3`, the third column 2 and row 2, and so on.',
      solution: page(sheet('.dice{display:grid;grid-template-columns:repeat(3, 1fr);grid-template-rows:repeat(3, 1fr);place-items:center;width:120px;height:120px;background-color:white;border:3px solid black;border-radius:18px} span:nth-child(1){grid-column:1;grid-row:1} span:nth-child(2){grid-column:3;grid-row:1} span:nth-child(3){grid-column:2;grid-row:2} span:nth-child(4){grid-column:1;grid-row:3} span:nth-child(5){grid-column:3;grid-row:3}'), '<div class="dice">\n  <span>●</span>\n  <span>●</span>\n  <span>●</span>\n  <span>●</span>\n  <span>●</span>\n</div>'),
      tests: [['There are five dots', count('.dice > span', 5)], ...on('.dice', { 'There are three columns': 'grid-template-columns: repeat(3, 1fr)', 'And three rows': 'grid-template-rows: repeat(3, 1fr)', 'The dots are in the middle of their fields': 'justify-items: center', 'Also of the height': 'align-items: center', 'It is 120 pixels wide': 'width: 120px', 'And 120 high': 'height: 120px', 'It has a border': 'border: 3px solid black', 'Its corners are round': 'border-radius: 18px', 'It is white': 'background-color: white' }), ['The two on top stand side by side', row('.dice > span:nth-child(-n+2)')], ['The second is on the right', style('.dice > span:nth-child(2)', 'grid-column', '3')], ...on('.dice > span:nth-child(3)', { 'The third is in column 2': 'grid-column: 2', 'And in row 2': 'grid-row: 2' }), ['The last two stand side by side', row('.dice > span:nth-child(n+4)')], ['They are at the bottom', style('.dice > span:nth-child(5)', 'grid-row', '3')]],
    }),
    task('expert', 'The start of a game', {
      prompt: 'Build the first screen of a game that fills the window. In a `div` with the class `start` stand an `h1` (`Snail Race 2`), a `p` (`Now with a second snail.`), and two `button` (`Play` and `Not now`).\n\n- the page has no margin. `.start` is a grid, exactly `100vh` high, `darkgreen` with `white` text, and a gap of `14px`\n- **all** the parts stand together in the very middle of the window, and each in the middle of its field\n- heading and paragraph have no margin and centered text\n- the buttons are `180px` wide, with a padding of `14px`',
      starter: page('', ''),
      hint: '`place-content: center;` moves all the fields together. `place-items: center;` moves each part in its field.',
      solution: page(sheet('body{margin:0} .start{display:grid;gap:14px;height:100vh;place-content:center;place-items:center;background-color:darkgreen;color:white} h1, p{margin:0;text-align:center} button{width:180px;padding:14px}'), '<div class="start">\n  <h1>Snail Race 2</h1>\n  <p>Now with a second snail.</p>\n  <button>Play</button>\n  <button>Not now</button>\n</div>'),
      tests: [['The heading is right', text('.start > h1:first-child', 'Snail Race 2')], ['The text, too', text('.start > h1 + p', 'Now with a second snail.')], ['There are two buttons', count('.start > button', 2)], ['The first one starts the game', text('.start > p + button', 'Play')], ['The page has no margin', style('body', 'margin', '0px')], ...on('.start', { 'It fills the window': 'height: 100vh', 'The parts stand together in the middle': 'align-content: center', 'Also of the width': 'justify-content: center', 'Each is in the middle of its field': 'justify-items: center', 'The gap is 14 pixels': 'row-gap: 14px', 'It is green': 'background-color: darkgreen' }), ['The text is white', style('.start h1', 'color', 'white')], ...on('.start h1, .start p', { 'Heading and text have no margin': 'margin: 0', 'They are centered': 'text-align: center' }), ...on('.start button', { 'The buttons are 180 pixels wide': 'width: 180px', 'They are easy to hit': 'padding: 14px' }), ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What is the shortest way to the perfect middle?', ['`display: grid; place-items: center;`', '`text-align: center;`', '`margin: 50%;`', '`display: center;`'], 0, 'Two lines on the container.'),
    mc('What does `justify-items` move?', ['The items in their fields, from left to right', 'The items in their fields, from top to bottom', 'The whole grid', 'The text in the items'], 0, 'And `align-items` works from top to bottom.'),
    mc('What is the difference between `place-items` and `place-content`?', ['`items` moves the things in their fields, `content` moves the fields', 'There is none', '`content` is for text only', '`items` works only for one item'], 0, 'Things in fields, or the fields themselves.'),
    mc('`justify-content: center` does nothing in a grid with `1fr 1fr`. Why?', ['The columns fill the whole width, nothing is left over', 'It works only with pictures', 'Grid doesn\'t know this property', 'There have to be three columns'], 0, '`fr` takes everything that is free.'),
    mc('Only one item should stand at the bottom right of its field. What does it get?', ['`place-self: end;`', '`place-items: end;`', '`float: right;`', '`grid-area: end;`'], 0, 'The word `self` is for a single item.', shows(page(sheet('div{display:grid;height:200px} p{place-self:end}'), '<div><p>a</p></div>'), style('p', 'justify-self', 'end'))),
    mc('Does `justify-self` work in Flexbox?', ['No, only in Grid', 'Yes, as in Grid', 'Only in a column', 'Only on phones'], 0, 'In Flexbox you take an auto margin instead.'),
    mc('How large is an item with `place-self: center`?', ['Only as large as its content', 'As large as the field', 'Half as large', 'As large as the page'], 0, 'Only `stretch` fills the field, and that is the normal value.'),
    mc('In `place-items: end center`, what does the first value stand for?', ['From top to bottom: at the bottom', 'From left to right: on the right', 'The first item', 'The first row'], 0, 'First `align`, then `justify`.', shows(page(sheet('div{display:grid;place-items:end center}'), '<div>a</div>'), style('div', 'align-items', 'end'))),
    qShort('Which property puts all the items into the middle of their fields, in both directions at once?', 'place-items', '`place-items: center;`'),
  ],
})
