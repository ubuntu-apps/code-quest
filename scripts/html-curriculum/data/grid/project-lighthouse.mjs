// Grid side quest (medium): The desk of a lighthouse. A dashboard with tiles of different sizes.
import { count, exists, fits, makeProject, mc, page, PHONE, qShort, row, snippet, style, task, text } from '../_builders.mjs'
import { has, on, sheet, styled } from '../_css.mjs'

const tile = (cls, name, inner) => `  <section class="tile ${cls}">\n    <h2>${name}</h2>\n${inner}\n  </section>`
const LIGHT = tile('light', 'The light', '    <p class="number">On</p>')
const WIND = tile('wind', 'Wind', '    <p class="number">7</p>')
const SHIPS = tile('ships', 'Ships', '    <ul>\n      <li><span>Marta</span><span>near</span></li>\n      <li><span>Old Bucket</span><span>nearer</span></li>\n      <li><span>Unknown</span><span>very near</span></li>\n    </ul>')
const bars = [30, 55, 80, 100, 70].map((height) => `      <div style="height: ${height}%"></div>`).join('\n')
const WAVES = tile('waves', 'Waves this week', `    <div class="bars">\n${bars}\n    </div>`)
const TEA = tile('tea', 'Tea', '    <p class="number">3 cups</p>')
const desk = (...tiles) => `<main>\n${tiles.join('\n')}\n</main>`
const HEAD = '<header>\n  <h1>Lighthouse 4</h1>\n  <span>22:15</span>\n</header>'
const ALL = `${HEAD}\n${desk(LIGHT, WIND, SHIPS, WAVES, TEA)}`
const C0 = 'body{margin:0;background-color:#0b1d2a;color:white} h1, h2, p{margin:0} h2{font-size:15px;color:lightsteelblue}'
const C1 = 'header{display:flex;justify-content:space-between;align-items:center;padding:16px}'
const C2 = 'main{display:grid;grid-template-columns:repeat(2, 1fr);grid-auto-rows:minmax(110px, auto);gap:12px;padding:0 16px 16px} .tile{display:grid;grid-template-rows:auto 1fr;gap:8px;padding:14px;border-radius:14px;background-color:#173448}'
const C3 = '.number{place-self:center;font-size:34px;font-weight:800} .light{background-color:gold;color:black} .light h2{color:black}'
const C4 = '.ships, .waves{grid-column:1 / -1} .ships ul{display:grid;grid-template-columns:1fr auto;gap:8px;margin:0;padding:0;list-style:none} .ships li{display:grid;grid-column:1 / -1;grid-template-columns:subgrid}'
const C5 = '.bars{display:grid;grid-template-columns:repeat(5, 1fr);align-items:end;gap:8px;height:120px} .bars div{background-color:mediumturquoise;border-radius:6px 6px 0 0}'
const C6 = '@media (min-width:700px){main{grid-template-columns:repeat(4, 1fr)} .ships{grid-column:span 2;grid-row:span 2} .waves{grid-column:span 2}}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('medium', {
  id: 'proj_lighthouse',
  title: 'The desk of a lighthouse',
  paragraphs: [
    'The keeper of Lighthouse 4 wants everything at a glance: is the light on, how strong is the wind, where are the ships, how high are the waves, and how much tea is left.',
    'A page like this is called a **dashboard**. It is made of tiles of different sizes, and that is just what Grid is for:',
    '```text\nPhone            Computer\n┌─────┬─────┐    ┌─────┬─────┬───────────┐\n│light│wind │    │light│wind │           │\n├─────┴─────┤    ├─────┴─────┤   ships   │\n│   ships   │    │   waves   │           │\n├───────────┤    ├─────┬─────┴───────────┘\n│   waves   │    │ tea │\n├─────┬─────┘    └─────┘\n│ tea │\n└─────┘\n```',
    'There are grids in the tiles as well. In the small ones for the number in the middle, in the one with the waves for the bars, and in the list of the ships even a `subgrid`.',
  ],
  sandboxCode: page(css(C0, C1, C2, C3, C4, C5, C6), ALL),
  sandboxSnippets: [
    snippet('Only the HTML', ALL),
    snippet('By day', page(css(C0, C1, C2, C3, C4, C5, C6).replace('#0b1d2a', 'aliceblue').replaceAll('#173448', 'white').replace('color: white', 'color: black').replace('lightsteelblue', 'steelblue'), ALL)),
  ],
  challenges: [
    styled('easy', 'Name and time', {
      html: HEAD, before: css(C0), after: css(C0, C1),
      prompt: 'One line, two things: that is a case for Flexbox. In the `header`, the name stands on the left and the time on the right, at the same height, with a padding of `16px`.',
      hint: '`justify-content` and `align-items`.',
      tests: on('header', { 'It is a flex row': 'display: flex', 'One left, one right': 'justify-content: space-between', 'At the same height': 'align-items: center', 'It has a padding': 'padding: 16px' }),
    }),
    styled('easy', 'The tiles', {
      html: `${HEAD}\n${desk(LIGHT, WIND, TEA)}`, before: css(C0, C1), after: css(C0, C1, C2),
      prompt: '- `main`: two equal columns, a gap of `12px`, and a padding of `0 16px 16px`. The rows are at least `110px` high, and higher if needed\n- each `.tile` is a grid with two rows: the heading as high as needed, and the rest. The gap is `8px`, the padding `14px`, the corners `14px`, on `#173448`',
      hint: '`grid-auto-rows: minmax(110px, auto);`',
      tests: [...on('main', { 'There are two equal columns': 'grid-template-columns: repeat(2, 1fr)', 'The rows are at least 110 pixels high': 'grid-auto-rows: minmax(110px, auto)', 'The gap is 12 pixels': 'column-gap: 12px', 'The padding is right': 'padding: 0 16px 16px' }), ['Each tile has two rows', has('\\.tile', 'grid-template(-rows)?', 'auto\\s+1fr')], ...on('.tile', { 'Its parts are 8 pixels apart': 'row-gap: 8px', 'It has a padding': 'padding: 14px', 'Its corners are round': 'border-radius: 14px', 'It is blue': 'background-color: #173448' }), ['Light and wind stand side by side', row('.light, .wind', PHONE)]],
    }),
    styled('medium', 'Large numbers', {
      html: `${HEAD}\n${desk(LIGHT, WIND, TEA)}`, before: css(C0, C1, C2), after: css(C0, C1, C2, C3),
      prompt: 'A `.number` stands in the very middle of its field, `34px` large, with the weight `800`.\n\nThe tile `.light` shines: it is `gold` with `black` text, and its heading is `black` as well.',
      hint: '`place-self: center;`. For the heading you need `.light h2`.',
      tests: [...on('.number', { 'The number is in the middle': 'justify-self: center', 'Also of the height': 'align-self: center', 'It is large': 'font-size: 34px', 'It is bold': 'font-weight: 800' }), ...on('.light', { 'The light shines': 'background-color: gold', 'Its text is black': 'color: black' }), ['Its heading, too', style('.light h2', 'color', 'black')], ['The other headings aren\'t', style('.wind h2', 'color', 'lightsteelblue')]],
    }),
    styled('medium', 'The ships', {
      html: `${HEAD}\n${desk(LIGHT, WIND, SHIPS, TEA)}`, before: css(C0, C1, C2, C3), after: css(C0, C1, C2, C3, C4),
      prompt: '- the tile `.ships` (and later `.waves`) reaches over the whole width, from the first to the last line\n- its `ul` has no points, no margin and no padding. It is a grid with two columns, the rest and as wide as needed, and a gap of `8px`\n- each `li` takes the whole width and takes over the columns with `subgrid`',
      hint: 'You can write the rule for both tiles at once: `.ships, .waves`.',
      tests: [['The ships take the whole width', style('.ships', 'grid-column', '1 / -1')], ...on('.ships ul', { 'The list is a grid': 'display: grid', 'The gap is 8 pixels': 'column-gap: 8px', 'It has no points': 'list-style-type: none', 'No margin': 'margin: 0', 'No padding': 'padding: 0' }), ['It has two columns', has('\\.ships ul', 'grid-template(-columns)?', '[^;]*1fr\\s+auto')], ...on('.ships li', { 'Each line takes the whole width': 'grid-column: 1 / -1', 'It is a grid itself': 'display: grid' }), ['It takes over the columns', has('\\.ships li', 'grid-template-columns', 'subgrid')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'The waves', {
      prompt: 'Write the tile for the waves, between the ships and the tea: a `section` with the classes `tile` and `waves`, an `h2` (`Waves this week`), and a `div` with the class `bars`. In it stand five empty `div`. Each has its height in the attribute `style`: `30%`, `55%`, `80%`, `100%`, `70%`, for example `<div style="height: 30%"></div>`.\n\n- the tile reaches over the whole width (the rule is there already)\n- `.bars`: five equal columns, `120px` high, a gap of `8px`, and the bars stand at the bottom\n- the bars are `mediumturquoise`, with the corners `6px 6px 0 0`',
      starter: page(css(C0, C1, C2, C3, C4), `${HEAD}\n${desk(LIGHT, WIND, SHIPS, TEA)}`),
      hint: '`align-items: end;` lets the bars grow from the bottom.',
      solution: page(css(C0, C1, C2, C3, C4, C5), ALL),
      tests: [['The tile stands behind the ships', count('.ships + section.tile.waves', 1)], ['The tea comes after it', count('.waves + .tea', 1)], ['It has a heading', text('.waves > h2', 'Waves this week')], ['There are five bars', count('.waves > .bars > div', 5)], ['The first is 30% high', exists('.bars > div:nth-child(1)[style*="30%"]')], ['The highest is the fourth', exists('.bars > div:nth-child(4)[style*="100%"]')], ...on('.bars', { 'There are five equal columns': 'grid-template-columns: repeat(5, 1fr)', 'They are 120 pixels high': 'height: 120px', 'The bars stand at the bottom': 'align-items: end', 'The gap is 8 pixels': 'column-gap: 8px' }), ...on('.bars > div', { 'The bars are blue': 'background-color: mediumturquoise', 'Their corners are round on top': 'border-radius: 6px 6px 0 0' })],
    }),
    styled('expert', 'On the large screen', {
      html: ALL, before: css(C0, C1, C2, C3, C4, C5), after: css(C0, C1, C2, C3, C4, C5, C6),
      prompt: 'From `700px` on (`min-width`), `main` has **four** equal columns. There:\n\n- `.ships` is two columns wide and two rows high (`span`)\n- `.waves` is two columns wide\n\nThe grid finds the places by itself. On a phone, nothing changes.',
      hint: 'In the `@media`, `span 2` replaces the `1 / -1`.',
      tests: [['On a computer, there are four columns', style('main', 'grid-template-columns', 'repeat(4, 1fr)')], ...on('.ships', { 'The ships are two columns wide': 'grid-column: span 2', 'And two rows high': 'grid-row: span 2' }), ['The waves are two columns wide', style('.waves', 'grid-column', 'span 2')], ['The first three stand side by side', row('.light, .wind, .ships')], ['On a phone, there are still two columns', style('main', 'grid-template-columns', 'repeat(2, 1fr)', PHONE)], ['The ships take the whole width there', style('.ships', 'grid-column', '1 / -1', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What is a dashboard?', ['A page that shows many things at a glance', 'A long article', 'A page with one button', 'A list of links'], 0, 'Usually made of tiles, like the instruments in a car.'),
    mc('Why do the rows have `minmax(110px, auto)`, and not `110px`?', ['The list of ships may need more room', 'So that they get narrower', 'So that all are different', 'Because of the colors'], 0, 'With a fixed height, the list would run out of its tile.'),
    mc('Why does the header use Flexbox?', ['Two things in one line', 'Grid doesn\'t work in a header', 'Because of the time', 'So that it is at the top'], 0, 'For one line, Flexbox is easier.'),
    mc('What makes the bars grow from the bottom?', ['`align-items: end`', '`justify-content: end`', '`order: -1`', '`grid-auto-flow: up`'], 0, 'Every bar stands at the bottom of its field.'),
    mc('Why does `.waves` find the place below light and wind by itself?', ['The grid fills the free fields in order', 'Because it is the widest', 'It has a `grid-area`', 'It doesn\'t, you have to move it'], 0, 'The ships already take the right side, over two rows.'),
    qShort('Which value of `grid-template-columns` lets a line in the list of ships use the columns of the whole list?', 'subgrid', 'So all the distances stand below each other.'),
  ],
})
