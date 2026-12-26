// Grid: Columns. display: grid, grid-template-columns, fr and gap.
import { codeHasNot, column, count, exists, fits, gap, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task } from '../_builders.mjs'
import { demo, has, inside, on, sheet, styled } from '../_css.mjs'

const SIX = inside('grid', 'cell', '1', '2', '3', '4', '5', '6')
const CELL = '.cell{background-color:gold;padding:16px}'
const first = (n) => `.cell:nth-child(-n+${n})`

export default makeTopic({
  id: 'columns',
  title: 'Columns',
  paragraphs: [
    'Flexbox puts things into **one** direction: a row, or a column. When rows and columns have to fit together, like on a chessboard, there is something better: **Grid**.',
    `The container gets \`display: grid\`, and you say which columns there are:\n\n${demo(sheet(`.grid{display:grid;grid-template-columns:100px 100px 100px;gap:8px} ${CELL}`), SIX)}`,
    'Three values, so three columns. The items fill them from left to right, and when a row is full, the next one begins by itself. You don\'t have to put a box around each row.',
    'That is the great difference: with Flexbox, the items decide how wide they are. With Grid, the **container** decides, and everything stands exactly below each other.',
    `**The unit fr.** It means "a part of the free space", just like the number in \`flex: 1\`. \`1fr 1fr 1fr\` are three equal columns. \`2fr 1fr\` is two thirds and one third. And you can mix:\n\n${demo(sheet(`.grid{display:grid;grid-template-columns:80px 1fr 1fr;gap:8px} ${CELL}`), SIX)}`,
    'Here the first column is always 80 pixels wide, and the other two share the rest. The `gap` is already taken into account, so you never need `calc` for it.',
    '`auto` as a column means: as wide as the content needs. `auto 1fr` is wonderful for a short word on the left and a long text on the right.',
    'As with Flexbox, only the direct children are items.',
  ],
  sandboxCode: page(sheet(`.grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px} ${CELL}`), SIX),
  sandboxSnippets: [
    snippet('Unequal columns', page(sheet(`.grid{display:grid;grid-template-columns:3fr 2fr 1fr;gap:8px} ${CELL}`), SIX)),
    snippet('As wide as needed', page(sheet('.grid{display:grid;grid-template-columns:auto 1fr;gap:8px 16px}'), '<div class="grid">\n  <strong>When</strong>\n  <span>On Friday, at the usual time</span>\n  <strong>Where to</strong>\n  <span>The other side of the lake</span>\n  <strong>Why</strong>\n  <span>We forgot something there</span>\n</div>')),
    snippet('A chessboard', page(sheet('.grid{display:grid;grid-template-columns:50px 50px 50px 50px} .cell{height:50px} .cell:nth-child(8n+1), .cell:nth-child(8n+3), .cell:nth-child(8n+6), .cell:nth-child(8n+8){background-color:black}'), inside('grid', 'cell', ...Array(16).fill('')))),
  ],
  readMore: MDN('Web/CSS/Guides/Grid_layout/Basic_concepts', 'MDN: Basic concepts of grid layout'),
  challenges: [
    styled('easy', 'Three columns', {
      html: SIX, before: sheet(CELL), after: sheet(`.grid{display:grid;grid-template-columns:90px 90px 90px} ${CELL}`),
      prompt: 'Turn `.grid` into a grid with three columns of `90px` each.',
      hint: 'Two lines: `display: grid;` and `grid-template-columns` with three values.',
      tests: [['It is a grid', style('.grid', 'display', 'grid')], ['It has three columns of 90 pixels', style('.grid', 'grid-template-columns', '90px 90px 90px')], ['The first three stand side by side', row(first(3))]],
    }),
    styled('easy', 'Share the page', {
      html: SIX, before: sheet(`.grid{display:grid;grid-template-columns:90px 90px 90px;gap:8px} ${CELL}`), after: sheet(`.grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px} ${CELL}`),
      prompt: 'The columns should fill the whole width, all three equally wide. Use `fr` instead of pixels.',
      hint: 'Three times `1fr`.',
      tests: [['The columns share the width', style('.grid', 'grid-template-columns', '1fr 1fr 1fr')], ['They use `fr`', has('\\.grid', 'grid-template(-columns)?', '[^;]*fr')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('easy', 'Some air', {
      html: SIX, before: sheet(`.grid{display:grid;grid-template-columns:1fr 1fr} ${CELL}`), after: sheet(`.grid{display:grid;grid-template-columns:1fr 1fr;gap:20px 10px} ${CELL}`),
      prompt: 'Make `20px` of space between the rows, and `10px` between the columns.',
      hint: '`gap` works as with Flexbox: first the rows, then the columns.',
      tests: [...on('.grid', { '20 pixels between the rows': 'row-gap: 20px', '10 pixels between the columns': 'column-gap: 10px' }), ['There are still two columns', row(first(2))]],
    }),
    styled('medium', 'A narrow one and a wide one', {
      html: '<div class="page">\n  <nav>Menu</nav>\n  <main>There is a lot of room here, and nothing to say.</main>\n</div>', before: sheet('nav{background-color:lightsteelblue} main{background-color:whitesmoke}'), after: sheet('nav{background-color:lightsteelblue} main{background-color:whitesmoke} .page{display:grid;grid-template-columns:120px 1fr;gap:12px}'),
      prompt: 'Make `.page` a grid with two columns: the menu always `120px` wide, and the rest for `main`. The gap is `12px`.',
      hint: '`120px 1fr`',
      tests: [['It is a grid', style('.page', 'display', 'grid')], ['The columns are right', style('.page', 'grid-template-columns', '120px 1fr')], ['They stand side by side', row('.page > *', PHONE)], ['The gap is 12 pixels', gap('.page > *', 12)]],
    }),
    styled('medium', 'Question and answer', {
      html: '<div class="facts">\n  <strong>Name</strong>\n  <span>Olga</span>\n  <strong>Favorite place</strong>\n  <span>Inside the box, on top of the box, and behind the box</span>\n  <strong>Age</strong>\n  <span>She won\'t say</span>\n</div>', after: sheet('.facts{display:grid;grid-template-columns:auto 1fr;gap:8px 16px}'),
      prompt: 'The left column should be exactly as wide as its longest word, and the right one gets the rest. `8px` lie between the rows, and `16px` between the columns.',
      hint: 'The first value is `auto`.',
      tests: [['The left column is as wide as its content', has('\\.facts', 'grid-template(-columns)?', '[^;]*auto\\s+1fr')], ['Word and answer stand side by side', row('.facts > :nth-child(-n+2)')], ['The words stand below each other', column('.facts > strong')], ...on('.facts', { '8 pixels between the rows': 'row-gap: 8px', '16 pixels between the columns': 'column-gap: 16px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'One row too many', {
      html: inside('photos', 'photo', 'Cat', 'Cat again', 'Dog', 'Cat, blurry', 'Thumb', 'Cat, asleep'), before: sheet('.photos{display:flex;flex-wrap:wrap;gap:10px} .photo{flex:1 1 90px;background-color:lightpink;padding:20px 8px}'), after: sheet('.photos{display:grid;grid-template-columns:1fr 1fr;gap:10px} .photo{background-color:lightpink;padding:20px 8px}'),
      prompt: 'Somebody built this wall of photos with Flexbox, and the rows don\'t fit together. Use a grid with **two** equal columns instead, and take away everything that belongs to Flexbox (`flex-wrap` and `flex`). The gap stays.',
      hint: 'The photos themselves don\'t need any width.',
      tests: [['It is a grid', style('.photos', 'display', 'grid')], ['It has two equal columns', style('.photos', 'grid-template-columns', '1fr 1fr')], ['The gap is as before', style('.photos', 'column-gap', '10px')], ['Nothing is left of Flexbox', codeHasNot('flex')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'Two here, four there', {
      html: inside('shop', 'thing', 'Kite', 'String', 'Longer string', 'Wind (sold out)', 'Glue', 'Second kite', 'Bandage', 'Map of trees'), after: sheet('.shop{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px} .thing{background-color:paleturquoise;padding:20px 12px;border-radius:10px} @media (max-width:500px){.shop{grid-template-columns:1fr 1fr}}'),
      prompt: 'Eight things from a shop for kites: **four** equal columns on a computer, and **two** on a phone (`max-width: 500px`). The gap is `12px`.\n\nEach `.thing` is `paleturquoise`, with a padding of `20px 12px` and corners of `10px`.',
      hint: 'In the `@media`, you only write `grid-template-columns` again.',
      tests: [['On a computer, there are four columns', style('.shop', 'grid-template-columns', '1fr 1fr 1fr 1fr')], ['On a phone, two', style('.shop', 'grid-template-columns', '1fr 1fr', PHONE)], ['The gap is 12 pixels', style('.shop', 'column-gap', '12px')], ...on('.thing', { 'The things are blue': 'background-color: paleturquoise', 'They have a padding': 'padding: 20px 12px', 'Their corners are round': 'border-radius: 10px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'Times and trains', {
      prompt: 'Write a grid for three trains, **without** a box around each row. In a `div` with the class `trains` stand nine `span`: `8:12`, `Seaside`, `4`, then `8:40`, `Old Town`, `1`, then `9:03`, `Nowhere`, `7`.\n\nThe first column is `60px` wide, the second takes the rest, and the third is `30px` wide. `14px` lie between the rows, and `10px` between the columns.',
      starter: page('', ''),
      hint: 'The grid starts a new row by itself after every third item.',
      solution: page(sheet('.trains{display:grid;grid-template-columns:60px 1fr 30px;gap:14px 10px}'), `<div class="trains">\n${['8:12', 'Seaside', '4', '8:40', 'Old Town', '1', '9:03', 'Nowhere', '7'].map((words) => `  <span>${words}</span>`).join('\n')}\n</div>`),
      tests: [['There are nine items', count('.trains > span', 9)], ['There are no boxes in between', count('.trains > *', 9)], ['The columns are right', style('.trains', 'grid-template-columns', '60px 1fr 30px')], ['Three stand side by side', row('.trains > :nth-child(-n+3)')], ['The times stand below each other', column('.trains > :nth-child(3n+1)')], ...on('.trains', { '14 pixels between the rows': 'row-gap: 14px', '10 pixels between the columns': 'column-gap: 10px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Three in a row', {
      prompt: 'Draw a game of tic-tac-toe: a `div` with the class `game` and nine `div` with the class `field`. In the first row stands `X`, `O`, `X`, the other fields are empty.\n\n- three columns of `80px`, with a gap of `4px`\n- only the gaps should be dark: the game is `black`, the fields are `white`. So that it doesn\'t get wider than its columns, the game has `width: fit-content`\n- each field is `80px` high, and its letter stands in the very middle, `40px` large',
      starter: page('', ''),
      hint: 'A field can be a flex container for its letter.',
      solution: page(sheet('.game{display:grid;grid-template-columns:80px 80px 80px;gap:4px;width:fit-content;background-color:black} .field{height:80px;display:flex;justify-content:center;align-items:center;background-color:white;font-size:40px}'), inside('game', 'field', 'X', 'O', 'X', '', '', '', '', '', '')),
      tests: [['There are nine fields', count('.game > .field', 9)], ['The first three are filled', count('.field:nth-child(-n+3):not(:empty)', 3)], ['The others are empty', count('.field:nth-child(n+4):empty', 6)], ['There are three columns', style('.game', 'grid-template-columns', '80px 80px 80px')], ['The lines are 4 pixels wide', style('.game', 'column-gap', '4px')], ['The game is only as wide as its columns', has('\\.game', 'width', '(fit-content|248px)')], ['Behind the fields, it is black', style('.game', 'background-color', 'black')], ...on('.field', { 'The fields are white': 'background-color: white', 'They are 80 pixels high': 'height: 80px', 'Their letters are large': 'font-size: 40px' }), ['Three fields stand side by side', row('.field:nth-child(-n+3)')]],
    }),
    task('expert', 'A page of an album', {
      prompt: 'Write a `section` with an `h2` (`Our trip`) and a `div` with the class `album`. In it stand four pictures, each with an `alt`: `beach.svg`, `mountain.svg`, `pizza.svg`, `cat.svg`.\n\n- on a phone, the album has **one** column. From `600px` on (`min-width`), it has three: the first gets `2fr`, the others `1fr` each\n- the gap is `10px`\n- every picture is as wide as its column (`100%`), `180px` high, fills its box without being squashed, and has corners of `8px`',
      starter: page('', ''),
      hint: 'Without any `grid-template-columns`, a grid has one column.',
      solution: page(sheet('.album{display:grid;gap:10px} .album img{width:100%;height:180px;object-fit:cover;border-radius:8px} @media (min-width:600px){.album{grid-template-columns:2fr 1fr 1fr}}'), '<section>\n  <h2>Our trip</h2>\n  <div class="album">\n    <img src="beach.svg" alt="A beach with an umbrella">\n    <img src="mountain.svg" alt="Two mountains with snow">\n    <img src="pizza.svg" alt="A pizza">\n    <img src="cat.svg" alt="A gray cat that came along">\n  </div>\n</section>'),
      tests: [['There is a section with a heading', exists('section > h2')], ['There are four pictures', count('.album > img', 4)], ['Each says what is on it', count('.album > img[alt]:not([alt=""])', 4)], ['It is a grid', style('.album', 'display', 'grid')], ['On a computer, there are three columns', style('.album', 'grid-template-columns', '2fr 1fr 1fr')], ['On a phone, the pictures stand below each other', column('.album img', PHONE)], ['The gap is 10 pixels', style('.album', 'column-gap', '10px')], ['The pictures are as wide as their column', has('img', 'width', '100%')], ...on('.album img', { 'They are 180 pixels high': 'height: 180px', 'They aren\'t squashed': 'object-fit: cover', 'Their corners are round': 'border-radius: 8px' }), ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('How many columns does `grid-template-columns: 50px 1fr 50px` make?', ['Three', 'One', 'Two', 'Fifty'], 0, 'One for each value.', shows(page(sheet('div{display:grid;grid-template-columns:50px 1fr 50px}'), '<div><p>a</p><p>b</p><p>c</p></div>'), row('p'))),
    mc('What does `1fr` mean?', ['One part of the free space', 'One frame', 'One percent', 'One row'], 0, 'It works like the number in `flex: 1`.'),
    mc('A grid has two columns and five items. What happens with the fifth?', ['It starts a third row', 'It disappears', 'It gets a third column', 'It lies on top of the first'], 0, 'New rows come by themselves.', shows(page(sheet('div{display:grid;grid-template-columns:1fr 1fr}'), '<div><p>a</p><p>b</p><p>c</p><p>d</p><p>e</p></div>'), column('p:nth-child(odd)'))),
    mc('Who decides how wide the items are in a grid?', ['The container, with its columns', 'Every item on its own', 'The longest word on the page', 'The last item'], 0, 'With Flexbox it is the other way round.'),
    mc('When is Grid better than Flexbox?', ['When rows and columns should fit together', 'When everything stands in one line', 'When there is only one item', 'When the page is white'], 0, 'For a single row, Flexbox is easier.'),
    mc('You write `display: grid` and nothing else. What do you see?', ['One column, all items below each other', 'Three columns', 'Nothing at all', 'One row'], 0, 'A grid has one column, until you say more.', shows(page(sheet('div{display:grid}'), '<div><p>a</p><p>b</p></div>'), column('p'))),
    mc('Two columns should get two thirds and one third. What do you write?', ['`2fr 1fr`', '`1fr 3fr`', '`2/3 1/3`', '`66 33`'], 0, 'Three parts, and the first column gets two.'),
    mc('What does `auto` mean as a column?', ['As wide as the content needs', 'As wide as the page', 'The browser takes any number', 'Zero'], 0, 'Good for short words beside a long text.'),
    qShort('Which unit shares the free space of a grid?', 'fr', 'Short for "fraction", a part of the whole.'),
  ],
})
