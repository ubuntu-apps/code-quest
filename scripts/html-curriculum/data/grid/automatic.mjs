// Grid: It counts by itself. repeat(auto-fill, minmax(200px, 1fr)) and auto-fit.
import { codeHasNot, column, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task } from '../_builders.mjs'
import { demo, has, inside, on, sheet, styled } from '../_css.mjs'

const N = (n) => Array.from({ length: n }, (_, i) => String(i + 1))
const EIGHT = inside('grid', 'cell', ...N(8))
const CELL = '.cell{background-color:lightsalmon;padding:20px}'
const auto = (kind, size) => `repeat(${kind}, minmax(${size}, 1fr))`
/** The columns are written with this word and this smallest size. */
const counts = (selector, kind, size) => has(selector, 'grid-template(-columns)?', `[^;]*repeat\\(\\s*${kind}\\s*,\\s*minmax\\(\\s*${size}\\s*,\\s*1fr\\s*\\)`)
const nth = (sel, n) => `${sel}:nth-child(-n+${n})`

export default makeTopic({
  id: 'automatic',
  title: 'It counts by itself',
  paragraphs: [
    'This is perhaps the most useful line in all of CSS. You only need to learn it once:',
    demo(sheet(`.grid{display:grid;grid-template-columns:${auto('auto-fill', '150px')};gap:10px} ${CELL}`), EIGHT),
    'Read it from the inside to the outside:\n\n- `minmax(150px, 1fr)`: a column is at least 150 pixels wide, and shares the rest\n- `repeat(auto-fill, …)`: make as many of them as fit',
    'On a phone there are two columns, on a computer six, and on a very large screen ten. **Without any `@media`.**',
    'You know something like this from Flexbox, with `flex: 1 1 200px`. The difference is in the last row: with Grid, the last card stays as wide as all the others. That is why Grid is better for walls of cards.',
    '**auto-fill or auto-fit?** They only differ when there are fewer items than places. `auto-fill` keeps the empty columns, so the items stay small. `auto-fit` folds them up, and the items get wider. With three cards that should fill the page: `auto-fit`. If you aren\'t sure, `auto-fill` never looks wrong.',
    `**On very small screens** 300 pixels can be too much, if there is a padding around it. This helps: \`minmax(min(300px, 100%), 1fr)\`. It means: 300 pixels, but never more than there is room.`,
  ],
  sandboxCode: page(sheet(`.grid{display:grid;grid-template-columns:${auto('auto-fill', '150px')};gap:10px} ${CELL}`), EIGHT),
  sandboxSnippets: [
    snippet('fill and fit', page(sheet(`.grid{display:grid;grid-template-columns:${auto('auto-fill', '80px')};gap:10px;margin-bottom:16px} .fit{grid-template-columns:${auto('auto-fit', '80px')}} ${CELL}`), `${inside('grid', 'cell', '1', '2')}\n${inside('grid fit', 'cell', '1', '2')}`)),
    snippet('With a wide one', page(sheet(`.grid{display:grid;grid-template-columns:${auto('auto-fill', '100px')};gap:10px} ${CELL} .cell:first-child{grid-column:1 / -1}`), EIGHT)),
    snippet('Fixed squares', page(sheet('.grid{display:grid;grid-template-columns:repeat(auto-fill, 60px);gap:6px;justify-content:center} .cell{background-color:lightsalmon;height:60px}'), inside('grid', 'cell', ...N(23)))),
  ],
  readMore: MDN('Web/CSS/Guides/Grid_layout/Common_grid_layouts', 'MDN: Common grid layouts'),
  challenges: [
    styled('easy', 'The most useful line', {
      html: EIGHT, before: sheet(`.grid{display:grid;gap:10px} ${CELL}`), after: sheet(`.grid{display:grid;gap:10px;grid-template-columns:${auto('auto-fill', '120px')}} ${CELL}`),
      prompt: 'Make as many columns as fit. Each is at least `120px` wide, and they share the rest. Use `auto-fill`.\n\nTry it with both sizes of the page.',
      hint: '`repeat(auto-fill, minmax(120px, 1fr))`',
      tests: [['The grid counts by itself', counts('\\.grid', 'auto-fill', '120px')], ['On a phone, two fit', row(nth('.cell', 2), PHONE)], ['On a computer, four at least', row(nth('.cell', 4))], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('easy', 'Smaller columns', {
      html: EIGHT, before: sheet(`.grid{display:grid;gap:8px;grid-template-columns:${auto('auto-fill', '300px')}} ${CELL}`), after: sheet(`.grid{display:grid;gap:8px;grid-template-columns:${auto('auto-fill', '80px')}} ${CELL}`),
      prompt: 'On a phone, there is only one column here. Change the smallest width to `80px`, and there will be four.',
      hint: 'Only one number changes.',
      tests: [['The smallest width is 80 pixels', counts('\\.grid', 'auto-fill', '80px')], ['On a phone, four fit', row(nth('.cell', 4), PHONE)]],
    }),
    styled('easy', 'Fold up the empty ones', {
      html: inside('grid', 'cell', 'Yes', 'No'), before: sheet(`.grid{display:grid;gap:8px;grid-template-columns:${auto('auto-fill', '90px')}} ${CELL}`), after: sheet(`.grid{display:grid;gap:8px;grid-template-columns:${auto('auto-fit', '90px')}} ${CELL}`),
      prompt: 'There are only two items, and a lot of empty space beside them. Change one word, so that the two fill the whole row.',
      hint: '`auto-fit` folds up the empty columns.',
      tests: [['Empty columns get folded up', counts('\\.grid', 'auto-fit', '90px')], ['Both stand side by side', row('.cell', PHONE)]],
    }),
    styled('medium', 'Without any @media', {
      html: inside('shop', 'thing', 'Left glove', 'Right glove', 'Hat', 'Second hat', 'Scarf', 'Longest scarf', 'Sock', 'Sock?'), before: sheet('.shop{display:grid;grid-template-columns:1fr 1fr;gap:12px} .thing{background-color:powderblue;padding:24px 12px} @media (min-width:600px){.shop{grid-template-columns:repeat(3, 1fr)}} @media (min-width:900px){.shop{grid-template-columns:repeat(4, 1fr)}}'), after: sheet(`.shop{display:grid;grid-template-columns:${auto('auto-fill', '140px')};gap:12px} .thing{background-color:powderblue;padding:24px 12px}`),
      prompt: 'Replace all of this by **one** line: as many columns as fit, each at least `140px` wide. Delete both `@media`.',
      hint: 'After that, there are only two rules left.',
      tests: [['The grid counts by itself', counts('\\.shop', 'auto-(fill|fit)', '140px')], ['There is no `@media` any more', codeHasNot('@media')], ['On a phone, two fit', row(nth('.thing', 2), PHONE)], ['The gap is as before', style('.shop', 'column-gap', '12px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'From Flexbox to Grid', {
      html: inside('team', 'person', 'Ida', 'Omar', 'Lea', 'Max', 'Ann', 'Ben', 'Cem'), before: sheet('.team{display:flex;flex-wrap:wrap;gap:10px} .person{flex:1 1 140px;background-color:lightgreen;padding:20px}'), after: sheet(`.team{display:grid;grid-template-columns:${auto('auto-fill', '140px')};gap:10px} .person{background-color:lightgreen;padding:20px}`),
      prompt: 'Cem stands alone in the last row, and gets as wide as the page. With a grid, everyone stays equally wide. Rebuild it: columns of at least `140px`, as many as fit. Nothing is left of Flexbox.',
      hint: '`flex-wrap` and the `flex` of `.person` go away.',
      tests: [['It is a grid', style('.team', 'display', 'grid')], ['It counts by itself', counts('\\.team', 'auto-fill', '140px')], ['Nothing is left of Flexbox', codeHasNot('flex')], ['The gap is as before', style('.team', 'column-gap', '10px')], ['All seven are there', count('.person', 7)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Stickers', {
      html: inside('stickers', 'sticker', '🐌', '🍄', '🦆', '🌧', '🍐', '🦉', '⛵', '🧦', '🥾', '🐈', '🪁'), after: sheet('.stickers{display:grid;grid-template-columns:repeat(auto-fill, 70px);justify-content:center;gap:8px} .sticker{height:70px;background-color:white;border:1px solid silver;border-radius:12px;font-size:32px;text-align:center;line-height:70px}'),
      prompt: 'Stickers don\'t grow. Make as many columns as fit, each **exactly** `70px` wide, with a gap of `8px`, and all of them together in the middle of the page (`justify-content`).\n\nEach sticker is `70px` high and `white`, with a border of `1px solid silver` and corners of `12px`. The sign is `32px` large and stands in the middle.',
      hint: 'Without `minmax`: `repeat(auto-fill, 70px)`. For the sign, `text-align` and a `line-height` of `70px` are enough.',
      tests: [['As many columns as fit', has('\\.stickers', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*auto-(fill|fit)\\s*,\\s*70px\\s*\\)')], ...on('.stickers', { 'All are in the middle': 'justify-content: center', 'The gap is 8 pixels': 'column-gap: 8px' }), ['Four fit on a phone', row(nth('.sticker', 4), PHONE)], ...on('.sticker', { 'They are 70 pixels high': 'height: 70px', 'They are white': 'background-color: white', 'They have a border': 'border: 1px solid silver', 'Their corners are round': 'border-radius: 12px', 'The sign is large': 'font-size: 32px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'Too wide for the smallest', {
      html: '<main>\n  <div class="offers">\n    <div class="offer">A week in a tent</div>\n    <div class="offer">A tent for a week</div>\n    <div class="offer">A weak tent</div>\n  </div>\n</main>', before: sheet('main{padding:30px} .offers{display:grid;grid-template-columns:repeat(auto-fit, minmax(320px, 1fr));gap:12px} .offer{background-color:mediumaquamarine;padding:20px}'), after: sheet('main{padding:30px} .offers{display:grid;grid-template-columns:repeat(auto-fit, minmax(min(320px, 100%), 1fr));gap:12px} .offer{background-color:mediumaquamarine;padding:20px}'),
      prompt: 'The offers should be at least `320px` wide. But on a phone, there isn\'t that much room between the paddings, and they stick out. Use `min(320px, 100%)` as the smallest width.',
      hint: 'A function in a function in a function: `repeat(auto-fit, minmax(min(320px, 100%), 1fr))`.',
      tests: [['It fits on a phone', fits(PHONE)], ['The offers are never wider than the page', has('\\.offers', 'grid-template(-columns)?', '[^;]*minmax\\(\\s*min\\(\\s*(320px\\s*,\\s*100%|100%\\s*,\\s*320px)')], ['On a phone, they stand below each other', column('.offer', PHONE)], ['The padding is still there', style('main', 'padding', '30px')], ['On a computer, two stand side by side', row(nth('.offer', 2))]],
    }),
    task('hard', 'The card index', {
      prompt: 'Write a `ul` with the class `index` and six `li`. In each stands an `h3` with the name of an animal, and a `p` with a sentence about it.\n\n- the list has no points, no margin and no padding\n- it is a grid with as many columns as fit, each at least `150px` wide, with a gap of `12px`\n- each `li` is `floralwhite`, with a line on top of `3px solid firebrick` and a padding of `12px`\n- the headings have no margin',
      starter: page('', ''),
      hint: 'A list can be a grid like any other element.',
      solution: page(sheet(`.index{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:${auto('auto-fill', '150px')};gap:12px} .index li{background-color:floralwhite;border-top:3px solid firebrick;padding:12px} .index h3{margin:0}`), `<ul class="index">\n${[['Snail', 'Lives at home.'], ['Owl', 'Works at night.'], ['Goose', 'Has opinions.'], ['Cat', 'Has better ones.'], ['Mole', 'Digs, and doesn\'t say why.'], ['Duck', 'Owns the lake.']].map(([name, words]) => `  <li>\n    <h3>${name}</h3>\n    <p>${words}</p>\n  </li>`).join('\n')}\n</ul>`),
      tests: [['There are six animals', count('ul.index > li', 6)], ['Each has a name and a sentence', count('.index > li > h3:not(:empty) + p:not(:empty)', 6)], ['The grid counts by itself', counts('\\.index', 'auto-(fill|fit)', '150px')], ...on('.index', { 'It is a grid': 'display: grid', 'It has no points': 'list-style-type: none', 'It has no margin': 'margin: 0', 'And no padding': 'padding: 0', 'The gap is 12 pixels': 'column-gap: 12px' }), ...on('.index > li', { 'The cards are light': 'background-color: floralwhite', 'They have a red line': 'border-top: 3px solid firebrick', 'They have a padding': 'padding: 12px' }), ['The names have no margin', style('.index h3', 'margin', '0px')], ['On a phone, two fit', row(nth('.index > li', 2), PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'A wall with large ones', {
      html: '<div class="wall">\n  <img class="big" src="mountain.svg" alt="Two mountains with snow">\n  <img src="cat.svg" alt="A gray cat">\n  <img src="cake.svg" alt="A pink cake">\n  <img src="coffee.svg" alt="A cup of coffee">\n  <img src="pizza.svg" alt="A pizza">\n  <img class="big" src="beach.svg" alt="A beach with an umbrella">\n  <img src="logo.svg" alt="A white star">\n</div>', after: sheet(`.wall{display:grid;grid-template-columns:${auto('auto-fill', '100px')};grid-auto-rows:100px;grid-auto-flow:dense;gap:6px} .wall img{width:100%;height:100%;object-fit:cover;border-radius:6px} .big{grid-column:span 2;grid-row:span 2}`),
      prompt: 'A wall that finds its columns, and also has large pictures:\n\n- as many columns as fit, each at least `100px` wide, rows of `100px`, a gap of `6px`, and holes get filled\n- the pictures fill their place without being squashed, with corners of `6px`\n- those with the class `big` are two columns wide and two rows high',
      hint: 'You know all five lines for `.wall`. Now they stand together.',
      tests: [['The wall counts by itself', counts('\\.wall', 'auto-(fill|fit)', '100px')], ...on('.wall', { 'The rows are 100 pixels high': 'grid-auto-rows: 100px', 'Holes get filled': 'grid-auto-flow: dense', 'The gap is 6 pixels': 'column-gap: 6px' }), ...on('.wall img', { 'The pictures fill their place': 'width: 100%', 'Also the height': 'height: 100%', 'They aren\'t squashed': 'object-fit: cover', 'Their corners are round': 'border-radius: 6px' }), ...on('.big', { 'The large ones are two columns wide': 'grid-column: span 2', 'And two rows high': 'grid-row: span 2' }), ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'The shop window', {
      prompt: 'Write a `main` with an `h1`, a `p` and six `article`. Each `article` holds a picture with an `alt`, an `h2` and a `strong` with a price.\n\nThere is only **one** grid, and it is the `main`:\n\n- as many columns as fit, each at least `140px`, with a gap of `16px`\n- the `h1` and the `p` reach over the whole width, from the first to the last line, and have no margin\n- each `article` is a flex column with a gap of `8px`. The price sticks to the bottom (`margin-top: auto`)\n- the pictures are `100%` wide and `110px` high, and aren\'t squashed. The `h2` has no margin and is `18px` large',
      starter: page('', ''),
      hint: '`grid-column: 1 / -1;` works, no matter how many columns there are right now.',
      solution: page(sheet(`main{display:grid;grid-template-columns:${auto('auto-fill', '140px')};gap:16px} h1, main > p{grid-column:1 / -1;margin:0} article{display:flex;flex-direction:column;gap:8px} article img{width:100%;height:110px;object-fit:cover} h2{margin:0;font-size:18px} article strong{margin-top:auto}`), `<main>\n  <h1>In our window</h1>\n  <p>Everything you see here is real, except for the prices.</p>\n${[['cake', 'A pink cake', 'Cake', '$20'], ['cat', 'A gray cat', 'Cat (not for sale, just sits there)', '$0'], ['pizza', 'A pizza', 'Pizza', '$11'], ['coffee', 'A cup of coffee', 'Coffee', '$3'], ['beach', 'A beach with an umbrella', 'Beach', '$900'], ['logo', 'A white star', 'Star', '$1']].map(([file, alt, name, price]) => `  <article>\n    <img src="${file}.svg" alt="${alt}">\n    <h2>${name}</h2>\n    <strong>${price}</strong>\n  </article>`).join('\n')}\n</main>`),
      tests: [['There are a heading and a text', exists('main > h1:first-child + p')], ['There are six things', count('main > article', 6)], ['Each has a picture, a name and a price', count('main > article > img[alt]:not([alt=""]) + h2 + strong', 6)], ['The grid counts by itself', counts('main', 'auto-(fill|fit)', '140px')], ['The gap is 16 pixels', style('main', 'column-gap', '16px')], ...on('main > h1, main > p', { 'Heading and text take the whole width': 'grid-column: 1 / -1', 'They have no margin': 'margin: 0' }), ...on('article', { 'Each thing is a column': 'flex-direction: column', '8 pixels between its parts': 'row-gap: 8px' }), ...on('article img', { 'The pictures are as wide as their column': 'width: 100%', 'They are 110 pixels high': 'height: 110px', 'They aren\'t squashed': 'object-fit: cover' }), ...on('article h2', { 'The names have no margin': 'margin: 0', 'They aren\'t too large': 'font-size: 18px' }), ['The price sticks to the bottom', has('strong', 'margin(-top)?', '\\s*auto')], ['On a phone, two stand side by side', row('main > article:nth-of-type(-n+2)', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What does `repeat(auto-fill, minmax(200px, 1fr))` do?', ['As many equal columns as fit, each at least 200 pixels wide', '200 columns', 'One column of 200 pixels', 'Columns with random widths'], 0, 'The most useful line in CSS.'),
    mc('The page is 650 pixels wide, without a gap. How many columns does `repeat(auto-fill, minmax(200px, 1fr))` make?', ['Three', 'Two', 'Six', 'One'], 0, 'Three times 200 fits, four times doesn\'t. The rest is shared.', shows(page(sheet('div{display:grid;width:650px;grid-template-columns:repeat(auto-fill, minmax(200px, 1fr))}'), '<div><p>a</p><p>b</p><p>c</p><p>d</p></div>'), row('p:nth-child(-n+3)'))),
    mc('When do `auto-fill` and `auto-fit` differ?', ['When there are fewer items than places', 'Always', 'Only on phones', 'Never'], 0, '`auto-fit` folds up the empty columns.'),
    mc('Two cards should fill a wide page. Which one do you take?', ['`auto-fit`', '`auto-fill`', '`auto-flow`', '`auto-rows`'], 0, 'Without the empty columns, the two share the whole width.'),
    mc('What does Grid do better than `flex: 1 1 200px`?', ['The cards in the last row stay equally wide', 'It needs no container', 'It works without CSS', 'The cards may overlap'], 0, 'With Flexbox, a lonely card fills the whole row.'),
    mc('Why `min(300px, 100%)` and not just `300px`?', ['On a very narrow screen, the column could stick out', 'Because `300px` alone is a mistake', 'So that the column gets wider', 'So that there are more columns'], 0, 'It never gets wider than the space there is.'),
    mc('How does a heading reach over all the columns, if you don\'t know how many there are?', ['`grid-column: 1 / -1;`', '`grid-column: span 100;`', '`width: 100vw;`', 'It can\'t'], 0, 'From the first to the last line.'),
    mc('What do you need for a wall of cards that works on every screen?', ['One line, and no `@media`', 'Three `@media`', 'JavaScript', 'A second page for phones'], 0, 'The browser counts for you.'),
    qShort('Which word makes as many columns as fit, and folds up the empty ones?', 'auto-fit', 'And `auto-fill` keeps them.'),
  ],
})
