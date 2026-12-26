// Grid: Large items. span, for columns and rows, and grid-auto-flow: dense.
import { column, count, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task } from '../_builders.mjs'
import { box, demo, inside, item, on, sheet, styled } from '../_css.mjs'

const WALL = box('wall', item('tile wide', 'Wide'), ...['2', '3', '4', '5', '6', '7'].map((n) => item('tile', n)))
const GRID = '.wall{display:grid;grid-template-columns:repeat(3, 1fr);grid-auto-rows:80px;gap:8px} .tile{background-color:lightgreen;padding:10px}'

export default makeTopic({
  id: 'spanning',
  title: 'Large items',
  paragraphs: [
    'Until now, each item had exactly one place. But an item can also be larger than one:',
    demo(sheet(`${GRID} .wide{grid-column:span 2;background-color:gold}`), WALL),
    '`grid-column: span 2` means: this item is two columns wide. The others move along by themselves.',
    'It also works for the height, with `grid-row: span 2`. And both together make a large square. That is how these walls of photos are made in which some pictures are larger.',
    'So that `grid-row: span 2` looks good, all rows should have the same height. That is what `grid-auto-rows` is for.',
    `**Holes.** If a wide item doesn't fit into the rest of the row, it goes to the next one, and a hole stays behind. \`grid-auto-flow: dense\` fills it with a later, smaller item:\n\n${demo(sheet(`${GRID} .wide{grid-column:span 2;background-color:gold} .wall{grid-auto-flow:dense}`), box('wall', item('tile', '1'), item('tile', '2'), item('tile wide', '3'), item('tile', '4'), item('tile', '5')))}`,
    'But then the order on the page is no longer the order in the HTML. You know this problem from `order`. So use `dense` for photos, not for things to read or to click.',
    'And think of the phone: an item with `span 3` in a grid with two columns makes a **third** column. So change the `span` along with the columns.',
  ],
  sandboxCode: page(sheet(`${GRID} .wide{grid-column:span 2;background-color:gold}`), WALL),
  sandboxSnippets: [
    snippet('A large square', page(sheet(`${GRID} .wide{grid-column:span 2;grid-row:span 2;background-color:gold}`), WALL.replace('Wide', 'Large'))),
    snippet('With a hole', page(sheet(`${GRID} .wide{grid-column:span 2;background-color:gold}`), box('wall', item('tile', '1'), item('tile', '2'), item('tile wide', '3'), item('tile', '4'), item('tile', '5')))),
    snippet('Too wide for the grid', page(sheet('.wall{display:grid;grid-template-columns:1fr 1fr;gap:8px} .tile{background-color:lightgreen;padding:10px} .wide{grid-column:span 4;background-color:gold}'), WALL)),
  ],
  readMore: MDN('Web/CSS/Guides/Grid_layout/Auto-placement', 'MDN: Auto-placement in grid layout'),
  challenges: [
    styled('easy', 'Two columns wide', {
      html: WALL, before: sheet(GRID), after: sheet(`${GRID} .wide{grid-column:span 2}`),
      prompt: 'Make the item with the class `wide` two columns wide.',
      hint: '`grid-column` with the value `span 2`.',
      tests: [['It is two columns wide', style('.wide', 'grid-column', 'span 2')], ['The second stands beside it', row('.tile:nth-child(-n+2)')]],
    }),
    styled('easy', 'Two rows high', {
      html: box('wall', item('tile tall', 'Tower'), ...['2', '3', '4', '5', '6'].map((n) => item('tile', n))), before: sheet(GRID), after: sheet(`${GRID} .tall{grid-row:span 2}`),
      prompt: 'Make the tower two **rows** high.',
      hint: 'The same as before, but with `grid-row`.',
      tests: [['The tower is two rows high', style('.tall', 'grid-row', 'span 2')], ['It is only one column wide', style('.tall', 'grid-column', 'auto')]],
    }),
    styled('easy', 'The large photo', {
      html: '<div class="photos">\n  <img class="large" src="cat.svg" alt="A gray cat">\n  <img src="pizza.svg" alt="A pizza">\n  <img src="cake.svg" alt="A pink cake">\n  <img src="beach.svg" alt="A beach with an umbrella">\n  <img src="coffee.svg" alt="A cup of coffee">\n</div>', before: sheet('.photos{display:grid;grid-template-columns:repeat(3, 1fr);grid-auto-rows:100px;gap:6px} .photos img{width:100%;height:100%;object-fit:cover}'), after: sheet('.photos{display:grid;grid-template-columns:repeat(3, 1fr);grid-auto-rows:100px;gap:6px} .photos img{width:100%;height:100%;object-fit:cover} .large{grid-column:span 2;grid-row:span 2}'),
      prompt: 'The photo with the class `large` should be two columns wide **and** two rows high.',
      hint: 'Two lines in one rule.',
      tests: [...on('.large', { 'It is two columns wide': 'grid-column: span 2', 'It is two rows high': 'grid-row: span 2' }), ['The others are small', style('.photos img:not(.large)', 'grid-column', 'auto')]],
    }),
    styled('medium', 'Over the whole width', {
      html: '<div class="shop">\n  <h2>Hats</h2>\n  <div class="hat">Large</div>\n  <div class="hat">Larger</div>\n  <div class="hat">Tent</div>\n  <h2>Shoes</h2>\n  <div class="hat">Left</div>\n  <div class="hat">Right</div>\n  <div class="hat">Spare</div>\n</div>', before: sheet('.shop{display:grid;grid-template-columns:repeat(3, 1fr);gap:8px} .hat{background-color:plum;padding:16px} .shop h2{margin:0}'), after: sheet('.shop{display:grid;grid-template-columns:repeat(3, 1fr);gap:8px} .hat{background-color:plum;padding:16px} .shop h2{margin:0;grid-column:span 3}'),
      prompt: 'The headings stand in the grid like any other item, and mix up everything. Give each `h2` a whole row: three columns wide.',
      hint: '`grid-column: span 3;`',
      tests: [['Each heading has a whole row', style('.shop h2', 'grid-column', 'span 3')], ['The hats stand side by side', row('.shop > :nth-child(n+2):nth-child(-n+4)')], ['The shoes, too', row('.shop > :nth-child(n+6)')]],
    }),
    styled('medium', 'Fill the holes', {
      html: box('wall', item('tile wide', '1'), item('tile wide', '2'), item('tile', '3'), item('tile wide', '4'), item('tile', '5'), item('tile', '6')), before: sheet(`${GRID} .wide{grid-column:span 2;background-color:gold}`), after: sheet(`${GRID} .wide{grid-column:span 2;background-color:gold} .wall{grid-auto-flow:dense}`),
      prompt: 'There is a hole in this wall of photos. Let the grid fill it with one of the small tiles that come later.',
      hint: '`grid-auto-flow` with the value `dense`, on the container.',
      tests: [['Holes get filled', style('.wall', 'grid-auto-flow', 'dense')], ['The wide ones are still wide', style('.wide', 'grid-column', 'span 2')], ['All six are there', count('.tile', 6)]],
    }),
    styled('medium', 'Every fourth one', {
      html: inside('news', 'story', 'Goose buys bakery', 'Rain', 'More rain', 'Goose sells bakery', 'Fog', 'Sun, says man', 'Bread is back', 'Interview with the goose'), before: sheet('.news{display:grid;grid-template-columns:repeat(3, 1fr);gap:10px} .story{background-color:linen;padding:14px}'), after: sheet('.news{display:grid;grid-template-columns:repeat(3, 1fr);gap:10px} .story{background-color:linen;padding:14px} .story:nth-child(4n){grid-column:span 3;background-color:peachpuff}'),
      prompt: 'After three small stories, there should always come a wide one over all three columns, in `peachpuff`. Don\'t touch the HTML: pick every fourth story with CSS.',
      hint: '`.story:nth-child(4n)`',
      tests: [...on('.story:nth-child(4n)', { 'Every fourth story is wide': 'grid-column: span 3', 'It has another color': 'background-color: peachpuff' }), ['The others are small', style('.story:not(:nth-child(4n))', 'grid-column', 'auto')], ['There is no extra class', count('.story[class="story"]', 8)]],
    }),
    styled('hard', 'Wide only where there is room', {
      html: WALL, before: '', after: sheet('.wall{display:grid;grid-template-columns:repeat(4, 1fr);grid-auto-rows:90px;gap:10px} .tile{background-color:lightskyblue;border-radius:10px;padding:10px} .wide{grid-column:span 3} @media (max-width:500px){.wall{grid-template-columns:repeat(2, 1fr)} .wide{grid-column:span 2}}'),
      prompt: '- on a computer: four equal columns, rows of `90px`, a gap of `10px`. The item `.wide` takes **three** columns\n- on a phone (`max-width: 500px`): two equal columns. There, `.wide` takes **two**, because three would make a third column\n- the tiles are `lightskyblue`, with corners and a padding of `10px`',
      hint: 'In the `@media`, both rules change: `.wall` and `.wide`.',
      tests: [...on('.wall', { 'On a computer, there are four columns': 'grid-template-columns: repeat(4, 1fr)', 'The rows are 90 pixels high': 'grid-auto-rows: 90px', 'The gap is 10 pixels': 'column-gap: 10px' }), ['There, the wide one takes three', style('.wide', 'grid-column', 'span 3')], ['On a phone, there are two columns', style('.wall', 'grid-template-columns', 'repeat(2, 1fr)', PHONE)], ['There, the wide one takes two', style('.wide', 'grid-column', 'span 2', PHONE)], ...on('.tile', { 'The tiles are blue': 'background-color: lightskyblue', 'Their corners are round': 'border-radius: 10px', 'They have a padding': 'padding: 10px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'A calculator with a large zero', {
      html: '<div class="keys">\n  <div class="screen">1996</div>\n  <button>7</button>\n  <button>8</button>\n  <button>9</button>\n  <button class="plus">+</button>\n  <button>4</button>\n  <button>5</button>\n  <button>6</button>\n  <button>1</button>\n  <button>2</button>\n  <button>3</button>\n  <button class="equals">=</button>\n  <button class="zero">0</button>\n  <button>.</button>\n</div>', after: sheet('.keys{display:grid;grid-template-columns:repeat(4, 60px);grid-auto-rows:60px;gap:6px} .screen{grid-column:span 4;background-color:darkolivegreen;color:white;font-size:32px;text-align:right;padding:10px} .plus, .equals{grid-row:span 2} .zero{grid-column:span 2}'),
      prompt: '- `.keys`: four columns of `60px`, rows of `60px`, a gap of `6px`\n- the `.screen` takes the whole width. It is `darkolivegreen` with `white` text, `32px` large, on the right side (`text-align`), with a padding of `10px`\n- `.plus` and `.equals` are two rows high\n- `.zero` is two columns wide\n\nIf everything is right, there is no hole left.',
      hint: 'Four rules with `span`: 4 columns, 2 rows, and 2 columns.',
      tests: [...on('.keys', { 'There are four columns of 60 pixels': 'grid-template-columns: repeat(4, 60px)', 'The rows are 60 pixels high': 'grid-auto-rows: 60px', 'The gap is 6 pixels': 'column-gap: 6px' }), ...on('.screen', { 'The screen takes the whole width': 'grid-column: span 4', 'It is green': 'background-color: darkolivegreen', 'Its number is white': 'color: white', 'It is large': 'font-size: 32px', 'It stands on the right': 'text-align: right', 'It has a padding': 'padding: 10px' }), ['Plus and equals are two rows high', style('.plus, .equals', 'grid-row', 'span 2')], ['The zero is two columns wide', style('.zero', 'grid-column', 'span 2')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'The wall of photos', {
      prompt: 'Write a `div` with the class `wall` and seven pictures, each with an `alt`. Take the ones you like, for example `cat.svg`, `cake.svg`, `pizza.svg`, `coffee.svg`, `beach.svg`, `mountain.svg` and `logo.svg`.\n\n- three equal columns, rows of `100px`, a gap of `6px`. Holes get filled\n- the first picture has the class `large`: two columns wide and two rows high\n- one more has the class `wide` (two columns), and one the class `tall` (two rows)\n- every picture fills its place: `100%` wide and high, without being squashed',
      starter: page('', ''),
      hint: 'Large takes 4 places, wide 2, tall 2, and the other four 1 each: 12 places, so four full rows.',
      solution: page(sheet('.wall{display:grid;grid-template-columns:repeat(3, 1fr);grid-auto-rows:100px;grid-auto-flow:dense;gap:6px} .wall img{width:100%;height:100%;object-fit:cover} .large{grid-column:span 2;grid-row:span 2} .wide{grid-column:span 2} .tall{grid-row:span 2}'), '<div class="wall">\n  <img class="large" src="cat.svg" alt="A gray cat">\n  <img src="cake.svg" alt="A pink cake">\n  <img src="pizza.svg" alt="A pizza">\n  <img class="wide" src="beach.svg" alt="A beach with an umbrella">\n  <img class="tall" src="mountain.svg" alt="Two mountains with snow">\n  <img src="coffee.svg" alt="A cup of coffee">\n  <img src="logo.svg" alt="A white star">\n</div>'),
      tests: [['There are seven pictures', count('.wall > img', 7)], ['Each says what is on it', count('.wall > img[alt]:not([alt=""])', 7)], ['The first is the large one', count('.wall > .large:first-child', 1)], ['One is wide', count('.wall > .wide', 1)], ['One is tall', count('.wall > .tall', 1)], ...on('.wall', { 'There are three equal columns': 'grid-template-columns: repeat(3, 1fr)', 'The rows are 100 pixels high': 'grid-auto-rows: 100px', 'Holes get filled': 'grid-auto-flow: dense', 'The gap is 6 pixels': 'column-gap: 6px' }), ...on('.large', { 'The large one is two columns wide': 'grid-column: span 2', 'And two rows high': 'grid-row: span 2' }), ['The wide one is two columns wide', style('.wide', 'grid-column', 'span 2')], ['The tall one is two rows high', style('.tall', 'grid-row', 'span 2')], ...on('.wall img', { 'The pictures fill their place': 'width: 100%', 'Also the height': 'height: 100%', 'They aren\'t squashed': 'object-fit: cover' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'Four sizes of news', {
      html: '<main>\n  <article class="lead">\n    <h2>The lake is gone</h2>\n    <p>In the morning there was only a note.</p>\n  </article>\n  <article>\n    <h2>Ducks</h2>\n    <p>They want it back.</p>\n  </article>\n  <article>\n    <h2>Boats</h2>\n    <p>They stand around.</p>\n  </article>\n  <article class="banner">\n    <h2>Weather</h2>\n    <p>Dry.</p>\n  </article>\n</main>', after: sheet('main{display:grid;gap:12px} article{background-color:ghostwhite;border-top:4px solid black;padding:12px} @media (min-width:600px){main{grid-template-columns:repeat(3, 1fr)} .lead{grid-column:span 2;grid-row:span 2} .banner{grid-column:span 3}}'),
      prompt: 'Start with the phone, where everything stands below each other:\n\n- `main` is a grid with a gap of `12px`. The articles are `ghostwhite`, with a line on top of `4px solid black` and a padding of `12px`\n- from `600px` on (`min-width`), there are three equal columns. `.lead` is two columns wide and two rows high, and `.banner` takes the whole width\n\nWrite **no** `span` outside of the `@media`.',
      hint: 'On a phone, the grid has one column. A `span 2` would make a second one there.',
      tests: [['It is a grid', style('main', 'display', 'grid')], ['The gap is 12 pixels', style('main', 'column-gap', '12px')], ...on('article', { 'The articles are light': 'background-color: ghostwhite', 'They have a line on top': 'border-top: 4px solid black', 'They have a padding': 'padding: 12px' }), ['On a computer, there are three columns', style('main', 'grid-template-columns', 'repeat(3, 1fr)')], ...on('.lead', { 'The first is two columns wide': 'grid-column: span 2', 'And two rows high': 'grid-row: span 2' }), ['The last takes the whole width', style('.banner', 'grid-column', 'span 3')], ['On a phone, nothing is wide', style('article', 'grid-column', 'auto', PHONE)], ['They stand below each other there', column('article', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What does `grid-column: span 2` do?', ['The item is two columns wide', 'The item goes to the second column', 'The grid gets two columns', 'The item is there twice'], 0, 'The others move along by themselves.', shows(page(sheet('div{display:grid;grid-template-columns:100px 100px} p{grid-column:span 2}'), '<div><p>a</p></div>'), style('p', 'width', '200px'))),
    mc('How does an item get two rows high?', ['`grid-row: span 2;`', '`height: 2;`', '`grid-template-rows: 2;`', '`rows: 2;`'], 0, 'With equal rows, it is exactly twice as high (plus the gap).'),
    mc('Where does a hole in a grid come from?', ['A wide item didn\'t fit into the rest of the row', 'An item was deleted', 'The gap is too large', 'There are too many items'], 0, 'So it started a new row.'),
    mc('What is the price of `grid-auto-flow: dense`?', ['The order on the page may differ from the HTML', 'The page gets slower', 'The items get smaller', 'It costs nothing'], 0, 'So it is good for photos, but not for text and links.'),
    mc('A grid has two columns, and an item has `span 3`. What happens?', ['A third column appears', 'The item becomes two columns wide', 'The item disappears', 'The page doesn\'t open'], 0, 'On a phone, that often makes the page too wide.'),
    mc('A heading should take a whole row in a grid with four columns. What does it get?', ['`grid-column: span 4;`', '`grid-row: span 4;`', '`width: 100%;`', '`display: block;`'], 0, 'With `width: 100%`, it would only be as wide as its one column.'),
    mc('Which line makes sure that a tile of two rows is exactly twice as high?', ['`grid-auto-rows` with a fixed height', '`grid-auto-flow: dense`', '`gap: 0`', '`align-items: center`'], 0, 'Then all the rows are equally high.'),
    mc('Every fifth photo should be wide. What is the best way?', ['`:nth-child(5n)` in the CSS', 'A class on every fifth photo', 'A second grid', 'A wider picture file'], 0, 'Then it still works when new photos come.'),
    qShort('Which word means "over so many columns"? It stands before the number.', 'span', '`grid-column: span 2;`'),
  ],
})
