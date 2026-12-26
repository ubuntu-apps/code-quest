// Every screen size side quest (easy): The menu of a snack bar, from the phone to the wall.
import { codeHasNot, column, count, exists, fits, makeProject, mc, page, PHONE, qShort, row, snippet, style, task, text } from '../_builders.mjs'
import { has, on, sheet, styled, within } from '../_css.mjs'

const HEAD = '<header>\n  <h1>The last fry</h1>\n  <p>Open until there are none left</p>\n</header>'
const dish = (name, words, price) => `  <li>\n    <h2>${name}</h2>\n    <p>${words}</p>\n    <strong>${price}</strong>\n  </li>`
const LIST = [dish('Fries', 'Long ones.', '$3'), dish('Short fries', 'The ones from the bottom of the bag.', '$2'), dish('One fry', 'For people on a diet.', '$1'), dish('Ketchup', 'Without fries.', '$1')]
const MENU = `<ul class="menu">\n${LIST.join('\n')}\n</ul>`
const HTML = `${HEAD}\n${MENU}`
const S1 = 'body{margin:0;background-color:#fff8e6} header{background-color:firebrick;color:white;padding:clamp(1rem, 6vw, 4rem);text-align:center} header h1, header p{margin:0}'
const S2 = 'h1{font-size:clamp(2.25rem, 11vw, 7rem);line-height:1}'
const S3 = '.menu{list-style:none;margin:0 auto;padding:1rem;max-width:1100px;display:grid;gap:1rem} .menu li{background-color:white;border-radius:14px;padding:1rem;display:grid;grid-template-columns:1fr auto;gap:4px 12px} .menu h2, .menu p{margin:0} .menu p{grid-column:1;overflow-wrap:anywhere} .menu strong{grid-column:2;grid-row:1;font-size:1.5rem}'
const S4 = '@media (min-width:600px){.menu{grid-template-columns:1fr 1fr}}'
const S5 = '@media print{header{background-color:white;color:black} .menu li{border:1px solid black;break-inside:avoid}}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('easy', {
  id: 'proj_snacks',
  title: 'The menu of a snack bar',
  paragraphs: [
    '**The last fry** is a small snack bar with a big problem: its menu exists only on a piece of cardboard, and it has been raining.',
    'You write a page that works in three places at once:\n\n- on the phones of the people in line\n- on the large screen above the counter\n- on paper, because the owner doesn\'t trust screens',
    'First comes the phone, then you add. You need `clamp()`, one single breakpoint, and `@media print`.',
  ],
  sandboxCode: page(css(S1, S2, S3, S4, S5), HTML),
  sandboxSnippets: [
    snippet('Only the HTML', HTML),
    snippet('A vegetable bar', page(css(S1, S2, S3, S4, S5).replace('firebrick', 'darkgreen').replace('#fff8e6', '#f0f7ea'), HTML.replace('The last fry', 'The first carrot'))),
  ],
  challenges: [
    styled('easy', 'The header', {
      html: HEAD, after: css(S1),
      prompt: '- the page has no margin, and its background is `#fff8e6`\n- the `header` is `firebrick` with `white`, centered text. Its padding grows: at least `1rem`, at most `4rem`, and `6vw` in between\n- its `h1` and its `p` have no margin',
      hint: '`padding: clamp(1rem, 6vw, 4rem);`',
      tests: [...on('body', { 'The page has no margin': 'margin: 0', 'It is light': 'background-color: #fff8e6' }), ...on('header', { 'The header is red': 'background-color: firebrick', 'Its text is white': 'color: white', 'It is centered': 'text-align: center' }), ['Its padding grows', style('header', 'padding', '6vw')], ['It has a ceiling', style('header', 'padding', '4rem', 1200)], ['And a floor', has('header', 'padding', 'clamp\\(\\s*(1rem|16px)\\s*,')], ['Heading and text have no margin', style('header h1, header p', 'margin', '0px')]],
    }),
    styled('easy', 'Seen from across the street', {
      html: HEAD, before: css(S1), after: css(S1, S2),
      prompt: 'The name should fill the screen above the counter, and still fit on a phone. The `h1` is `11vw` large, but at least `2.25rem`, and at most `7rem`. Its `line-height` is `1`.',
      hint: 'The same function as for the padding.',
      tests: [['The name grows', style('h1', 'font-size', '11vw')], ['Also on a phone', style('h1', 'font-size', '11vw', PHONE)], ['It has a floor', style('h1', 'font-size', '2.25rem', 300)], ['And a ceiling', style('h1', 'font-size', '7rem', 1200)], ['Its line isn\'t too high', style('h1', 'line-height', '1')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The menu for the phone', {
      html: HTML, before: css(S1, S2), after: css(S1, S2, S3),
      prompt: '- `.menu` has no points. It is at most `1100px` wide and stands in the middle (`margin: 0 auto`), with a padding of `1rem`. It is a grid with a gap of `1rem`\n- each `li` is `white`, with corners of `14px` and a padding of `1rem`. It is a grid with two columns, the rest and as wide as needed, and a gap of `4px 12px`\n- `h2` and `p` have no margin. The `p` stands in column `1`, and may break anywhere\n- the price stands in column `2` and row `1`, and is `1.5rem` large',
      hint: '`grid-template-columns: 1fr auto;` for the `li`.',
      tests: [...on('.menu', { 'It has no points': 'list-style-type: none', 'It is 1100 pixels wide at most': 'max-width: 1100px', 'It has a padding': 'padding: 1rem', 'There is a gap between the dishes': 'row-gap: 1rem' }), ['It stands in the middle', has('\\.menu', 'margin(-inline)?', '[^;]*auto')], ...on('.menu li', { 'A dish is white': 'background-color: white', 'Its corners are round': 'border-radius: 14px', 'It has a padding': 'padding: 1rem', 'There is some space between name and price': 'column-gap: 12px' }), ['It has two columns', has('li', 'grid-template(-columns)?', '[^;]*1fr\\s+auto')], ['Name and text have no margin', style('.menu h2, .menu p', 'margin', '0px')], ...on('.menu p', { 'The text stands in column 1': 'grid-column: 1', 'It may break': 'overflow-wrap: anywhere' }), ...on('.menu strong', { 'The price stands in column 2': 'grid-column: 2', 'In row 1': 'grid-row: 1', 'It is large': 'font-size: 1.5rem' }), ['On a phone, the dishes stand below each other', column('.menu li', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'More room', {
      html: HTML, before: css(S1, S2, S3), after: css(S1, S2, S3, S4),
      prompt: 'From `600px` on, the dishes stand in two equal columns. This is the only breakpoint that this page needs.',
      hint: '`@media (min-width: 600px)` at the very end.',
      tests: [['On a computer, two columns', style('.menu', 'grid-template-columns', '1fr 1fr')], ['Two dishes stand side by side', row('.menu li:nth-child(-n+2)')], ['Before that, one column', column('.menu li', 590)], ['There is only one `@media`', codeHasNot('@media[\\s\\S]*@media')]],
    }),
    styled('hard', 'On paper', {
      html: HTML, before: css(S1, S2, S3, S4), after: css(S1, S2, S3, S4, S5),
      prompt: 'The owner wants to print it, and red ink is expensive:\n\n- on paper, the `header` is `white` with `black` text\n- each dish has a border of `1px solid black`, and isn\'t torn apart between two pages',
      hint: '`@media print`, and `break-inside: avoid;`.',
      tests: [['On paper, the header is white', within('\\bprint\\b', 'header', 'background(-color)?', 'white')], ['Its text is black', within('\\bprint\\b', 'header', 'color', 'black')], ['The dishes have a line', within('\\bprint\\b', 'li', 'border', '1px\\s+solid\\s+black')], ['They aren\'t torn apart', within('\\bprint\\b', 'li', 'break-inside', 'avoid')], ['On the screen, the header is still red', style('header', 'background-color', 'firebrick')]],
    }),
    task('expert', 'The dish of the day', {
      prompt: 'Every day there is something special. Write a fifth `li` with the class `today` as the **first** one in the list, with an `h2`, a `p` and a `strong`.\n\n- it is `gold`, and reaches over all the columns\n- its price is large: `clamp(2rem, 8vw, 4rem)`. For that, you need `.menu .today strong`',
      starter: page(css(S1, S2, S3, S4, S5), HTML),
      hint: '`grid-column: 1 / -1;` works with one column as well as with two.',
      solution: page(css(S1, S2, S3, '.menu .today{background-color:gold;grid-column:1 / -1} .menu .today strong{font-size:clamp(2rem, 8vw, 4rem)}', S4, S5), `${HEAD}\n<ul class="menu">\n  <li class="today">\n    <h2>The long one</h2>\n    <p>A single fry, 11 inches. We found it this morning.</p>\n    <strong>$9</strong>\n  </li>\n${LIST.join('\n')}\n</ul>`),
      tests: [['There are five dishes', count('.menu > li', 5)], ['The special one comes first', exists('.menu > li.today:first-child > h2 + p + strong')], ['The rest is still there', text('.menu > li:last-child > h2', 'Ketchup')], ...on('.today', { 'It is gold': 'background-color: gold', 'It reaches over all the columns': 'grid-column: 1 / -1' }), ['Its price grows', style('.today strong', 'font-size', '8vw', 700)], ['With a floor', style('.today strong', 'font-size', '2rem', PHONE)], ['The other prices don\'t', style('li:not(.today) strong', 'font-size', '1.5rem')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does this page need only one breakpoint?', ['Text and padding grow with `clamp()`, only the columns jump', 'It is a very small page', 'A second one is forbidden', 'The snack bar has only one screen'], 0, 'Most of it adapts by itself.'),
    mc('Why does the padding of the header have a ceiling?', ['On a huge screen, `6vw` would be far too much', 'So that it is never white', 'Phones need it', 'Otherwise it is a mistake'], 0, 'At 2000 pixels, that would be 120 pixels on each side.'),
    mc('Why is the header white on paper?', ['A large red area uses up a lot of ink', 'Paper can\'t be red', 'White is easier to click', 'So that nobody sees it'], 0, 'And the text stays easy to read.'),
    mc('What does `break-inside: avoid` do?', ['It keeps a dish together on one page', 'It breaks long words', 'It removes empty lines', 'It keeps the fries from breaking'], 0, 'As far as possible. For fries, you have to be careful yourself.'),
    mc('Why `grid-column: 1 / -1`, and not `span 2`?', ['On a phone there is only one column', '`span 2` is slower', 'It looks nicer', '`span` works only for pictures'], 0, 'With `span 2`, the grid would make a second column there.'),
    qShort('Which function lets the name grow between two limits?', 'clamp', '`clamp(2.25rem, 11vw, 7rem)`'),
  ],
})
