// Grid: Draw it with words. grid-template-areas and grid-area.
import { count, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, column, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'

const HTML = '<div class="page">\n  <header>Head</header>\n  <nav>Menu</nav>\n  <main>Text</main>\n  <footer>Foot</footer>\n</div>'
const LOOK = '.page > *{background-color:lightblue;padding:12px}'
const NAMES = 'header{grid-area:head} nav{grid-area:menu} main{grid-area:text} footer{grid-area:foot}'
const PAGE = '.page{display:grid;grid-template-columns:100px 1fr;grid-template-areas:"head head" "menu text" "foot foot";gap:8px}'

export default makeTopic({
  id: 'areas',
  title: 'Draw it with words',
  paragraphs: [
    'This is the most beautiful part of Grid. You give the parts names, and then you **draw** the page with them:',
    demo(sheet(`${PAGE} ${NAMES} ${LOOK}`), HTML),
    'There are two steps:\n\n1. Each item gets a name with `grid-area`. You choose it yourself. It stands there without quotation marks.\n2. The container gets `grid-template-areas`. Each row stands in quotation marks, and in it is one name for each column.',
    'If a name stands there twice side by side, the item is two columns wide. In the CSS, you see the page as it will be.',
    'Three rules:\n\n- Every row needs equally many names.\n- An area has to be a rectangle. A name in the shape of an L isn\'t allowed, and then the browser ignores the whole drawing.\n- A dot `.` is an empty field.',
    `**On a phone, you simply draw it again.** Nothing else has to change:\n\n${demo(sheet(`${PAGE} ${NAMES} ${LOOK} @media (max-width:500px){.page{grid-template-columns:1fr;grid-template-areas:"head" "text" "menu" "foot"}}`), HTML)}`,
    'Here the text even comes before the menu on a phone. But remember: the Tab key and screen readers follow the HTML, so don\'t mix it up too much.',
  ],
  sandboxCode: page(sheet(`${PAGE} ${NAMES} ${LOOK}`), HTML),
  sandboxSnippets: [
    snippet('With an empty field', page(sheet(`${PAGE.replace('"foot foot"', '". foot"')} ${NAMES} ${LOOK}`), HTML)),
    snippet('Another drawing', page(sheet(`${PAGE.replace('100px 1fr', '1fr 100px').replace('"head head" "menu text" "foot foot"', '"text head" "text menu" "text foot"')} ${NAMES} ${LOOK}`), HTML)),
    snippet('Two drawings', page(sheet(`${PAGE} ${NAMES} ${LOOK} @media (max-width:500px){.page{grid-template-columns:1fr;grid-template-areas:"head" "text" "menu" "foot"}}`), HTML)),
  ],
  readMore: MDN('Web/CSS/Guides/Grid_layout/Grid_template_areas', 'MDN: Grid template areas'),
  challenges: [
    styled('easy', 'Give them names', {
      html: HTML, before: sheet(`${PAGE} ${LOOK} header{grid-area:head}`), after: sheet(`${PAGE} ${LOOK} ${NAMES}`),
      prompt: 'The drawing is finished, and the `header` already has its name. Give the other three their names: `nav` is `menu`, `main` is `text`, `footer` is `foot`.',
      hint: '`grid-area: menu;`, without quotation marks.',
      tests: [['The menu has its name', style('nav', 'grid-area', 'menu')], ['The text, too', style('main', 'grid-area', 'text')], ['And the footer', style('footer', 'grid-area', 'foot')], ['Menu and text stand side by side', row('nav, main')]],
    }),
    styled('easy', 'Menu on the right', {
      html: HTML, before: sheet(`${PAGE} ${NAMES} ${LOOK}`), after: sheet(`${PAGE.replace('100px 1fr', '1fr 100px').replace('menu text', 'text menu')} ${NAMES} ${LOOK}`),
      prompt: 'The menu should stand on the **right**. Change the drawing, and swap the two columns, so that the menu is still `100px` wide.',
      hint: 'The second row becomes `"text menu"`, and the columns `1fr 100px`.',
      tests: [['The menu stands on the right', style('.page', 'grid-template-areas', '"head head" "text menu" "foot foot"')], ['It is still 100 pixels wide', style('.page', 'grid-template-columns', '1fr 100px')]],
    }),
    styled('easy', 'The whole left side', {
      html: HTML, before: sheet(`${PAGE} ${NAMES} ${LOOK}`), after: sheet(`${PAGE.replace('"head head" "menu text" "foot foot"', '"menu head" "menu text" "menu foot"')} ${NAMES} ${LOOK}`),
      prompt: 'Let the menu take the whole left side, from top to bottom. Head, text and foot stand on the right of it, below each other.',
      hint: 'In every row, `menu` comes first.',
      tests: [['The menu takes the whole left side', style('.page', 'grid-template-areas', '"menu head" "menu text" "menu foot"')], ['The columns are as before', style('.page', 'grid-template-columns', '100px 1fr')]],
    }),
    styled('medium', 'Not a rectangle', {
      html: HTML, before: sheet(`${PAGE.replace('"head head" "menu text" "foot foot"', '"head head" "head text" "menu text" "foot"')} ${NAMES} ${LOOK}`), after: sheet(`${PAGE.replace('"head head" "menu text" "foot foot"', '"head head" "menu text" "menu text" "foot foot"')} ${NAMES} ${LOOK}`),
      prompt: 'The browser ignores this drawing, because there are two mistakes in it: one area isn\'t a rectangle, and one row has too few names. Repair it, so that it has four rows: the head over the whole width, then two rows with menu and text, then the foot over the whole width.',
      hint: '`head` stands in the shape of an L. And the last row needs two names.',
      tests: [['The drawing is right', style('.page', 'grid-template-areas', '"head head" "menu text" "menu text" "foot foot"')], ['Menu and text stand side by side', row('nav, main')]],
    }),
    styled('medium', 'From nothing', {
      html: '<div class="card">\n  <img src="cat.svg" alt="A gray cat">\n  <h2>Olga</h2>\n  <p>Sleeps up to 20 hours a day.</p>\n</div>', before: sheet('.card h2, .card p{margin:0} .card img{width:100%}'), after: sheet('.card h2, .card p{margin:0} .card img{width:100%} .card{display:grid;grid-template-columns:110px 1fr;grid-template-areas:"photo name" "photo words";gap:4px 14px} img{grid-area:photo} h2{grid-area:name} p{grid-area:words}'),
      prompt: 'Build this card with a drawing:\n\n```text\nphoto name\nphoto words\n```\n\n- the columns are `110px` and the rest, `4px` lie between the rows, and `14px` between the columns\n- the picture gets the name `photo`, the heading `name`, and the paragraph `words`',
      hint: 'Each row of the drawing stands in its own quotation marks.',
      tests: [...on('.card', { 'It is a grid': 'display: grid', 'The drawing is right': 'grid-template-areas: "photo name" "photo words"', 'The columns are right': 'grid-template-columns: 110px 1fr', '4 pixels between the rows': 'row-gap: 4px', '14 pixels between the columns': 'column-gap: 14px' }), ['The picture has its name', style('.card img', 'grid-area', 'photo')], ['The heading, too', style('.card h2', 'grid-area', 'name')], ['And the text', style('.card p', 'grid-area', 'words')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'An empty field', {
      html: '<div class="room">\n  <div class="bed">Bed</div>\n  <div class="desk">Desk</div>\n  <div class="shelf">Shelf</div>\n</div>', before: sheet('.room{display:grid;grid-template-columns:repeat(3, 1fr);grid-auto-rows:80px;gap:6px;background-color:oldlace} .room div{background-color:burlywood;padding:10px}'), after: sheet('.room{display:grid;grid-template-columns:repeat(3, 1fr);grid-auto-rows:80px;gap:6px;background-color:oldlace;grid-template-areas:"bed . desk" "bed . ." "shelf shelf shelf"} .room div{background-color:burlywood;padding:10px} .bed{grid-area:bed} .desk{grid-area:desk} .shelf{grid-area:shelf}'),
      prompt: 'Furnish a room. The areas have the same names as the classes, and a dot is an empty place:\n\n```text\nbed   .     desk\nbed   .     .\nshelf shelf shelf\n```',
      hint: 'Between the names stands a space. The dot is a name like any other.',
      tests: [['The drawing is right', style('.room', 'grid-template-areas', '"bed . desk" "bed . ." "shelf shelf shelf"')], ['The bed is in its place', style('.bed', 'grid-area', 'bed')], ['The desk, too', style('.desk', 'grid-area', 'desk')], ['And the shelf', style('.shelf', 'grid-area', 'shelf')]],
    }),
    styled('hard', 'Two drawings', {
      html: HTML, before: sheet(`${NAMES} ${LOOK}`), after: sheet(`${NAMES} ${LOOK} .page{display:grid;gap:10px;grid-template-areas:"head" "text" "menu" "foot"} @media (min-width:600px){.page{grid-template-columns:160px 1fr;grid-template-areas:"head head" "menu text" "foot foot"}}`),
      prompt: 'The names are given. Start with the phone:\n\n- one column, in the order `head`, `text`, `menu`, `foot`, with a gap of `10px`\n- from `600px` on (`min-width`), two columns, `160px` and the rest: the head on top, menu and text side by side, the foot at the bottom',
      hint: 'On the phone, each row of the drawing has only one name.',
      tests: [['On a phone, all stand below each other', style('.page', 'grid-template-areas', '"head" "text" "menu" "foot"', PHONE)], ['On a computer, the drawing is a different one', style('.page', 'grid-template-areas', '"head head" "menu text" "foot foot"')], ['There, the menu is 160 pixels wide', style('.page', 'grid-template-columns', '160px 1fr')], ['The gap is 10 pixels', style('.page', 'column-gap', '10px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'As high as the window', {
      html: '<header>Snail mail</header>\n<nav>Inbox (1, since May)</nav>\n<main>Dear friend, I am on my way.</main>\n<aside>Snails online: 0</aside>\n<footer>We deliver. Eventually.</footer>', after: sheet('body{margin:0;min-height:100vh;display:grid;grid-template-columns:90px 1fr 90px;grid-template-rows:auto 1fr auto;grid-template-areas:"head head head" "menu text side" "foot foot foot"} header{grid-area:head} nav{grid-area:menu} main{grid-area:text} aside{grid-area:side} footer{grid-area:foot} header, footer{background-color:yellowgreen;padding:14px} nav, aside{background-color:beige;padding:8px} main{padding:14px}'),
      prompt: 'The great classic, in one drawing:\n\n```text\nhead head head\nmenu text side\nfoot foot foot\n```\n\n- the `body` has no margin and is at least as high as the window. The columns are `90px`, the rest, `90px`. The rows are as high as needed, the rest, as high as needed\n- `header`, `nav`, `main`, `aside` and `footer` get the names `head`, `menu`, `text`, `side` and `foot`\n- `header` and `footer` are `yellowgreen`, and `nav` and `aside` are `beige`',
      hint: 'Columns, rows and drawing all have three parts here.',
      tests: [...on('body', { 'The page has no margin': 'margin: 0', 'It is as high as the window': 'min-height: 100vh', 'The drawing is right': 'grid-template-areas: "head head head" "menu text side" "foot foot foot"' }), ['The columns are right', has('body', 'grid-template(-columns)?', '[^;]*90px\\s+1fr\\s+90px')], ['The rows are right', has('body', 'grid-template(-rows)?', 'auto\\s+1fr\\s+auto')], ['The middle parts stand side by side', row('nav, main, aside', PHONE)], ['The header has its name', style('header', 'grid-area', 'head')], ['The footer, too', style('footer', 'grid-area', 'foot')], ['Top and bottom are green', style('header, footer', 'background-color', 'yellowgreen')], ['The sides are light', style('nav, aside', 'background-color', 'beige')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A ticket', {
      prompt: 'Write a `div` with the class `ticket` and in it, in this order: an `h2` (`The Lazy Gulls`), a `p` with the class `place` (`Harbor, pier 3`), a `p` with the class `time` (`8 pm`), and a `p` with the class `seat` (`Seat 14`).\n\nDraw it like this, with the names `band`, `place`, `time` and `seat`:\n\n```text\nband  band  seat\nplace time  seat\n```\n\n- the columns are `2fr`, `1fr` and `90px`, the gap is `10px`\n- nothing in it has a margin\n- the ticket has a padding of `16px` on `gold`. The seat has a line on its left of `2px dashed black`, and `10px` of padding on the left',
      starter: page('', ''),
      hint: '`.ticket *` takes away all the margins at once.',
      solution: page(sheet('.ticket{display:grid;grid-template-columns:2fr 1fr 90px;grid-template-areas:"band band seat" "place time seat";gap:10px;padding:16px;background-color:gold} .ticket *{margin:0} .ticket h2{grid-area:band} .place{grid-area:place} .time{grid-area:time} .seat{grid-area:seat;border-left:2px dashed black;padding-left:10px}'), '<div class="ticket">\n  <h2>The Lazy Gulls</h2>\n  <p class="place">Harbor, pier 3</p>\n  <p class="time">8 pm</p>\n  <p class="seat">Seat 14</p>\n</div>'),
      tests: [['The band comes first', text('.ticket > h2:first-child', 'The Lazy Gulls')], ['Then the place', text('.ticket > h2 + p.place', 'Harbor, pier 3')], ['Then the time', text('.ticket > .place + p.time', '8 pm')], ['Then the seat', text('.ticket > .time + p.seat', 'Seat 14')], ...on('.ticket', { 'The drawing is right': 'grid-template-areas: "band band seat" "place time seat"', 'The columns are right': 'grid-template-columns: 2fr 1fr 90px', 'The gap is 10 pixels': 'column-gap: 10px', 'The padding is right': 'padding: 16px', 'It is gold': 'background-color: gold' }), ['Nothing has a margin', style('.ticket > *', 'margin', '0px')], ['The band has its name', style('.ticket h2', 'grid-area', 'band')], ...on('.seat', { 'The seat has its name': 'grid-area: seat', 'There is a line to tear': 'border-left: 2px dashed black', 'And some air': 'padding-left: 10px' }), ['Place and time stand side by side', row('.place, .time')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'Three screens', {
      html: '<div class="player">\n  <img src="beach.svg" alt="A beach with an umbrella">\n  <div class="song">Waves, Part 4</div>\n  <div class="keys">Back, play, next</div>\n  <div class="list">What comes next: more waves</div>\n</div>', before: sheet('.player div{background-color:lavender;padding:12px} .player img{width:100%;height:100%;object-fit:cover}'), after: sheet('.player div{background-color:lavender;padding:12px} .player img{width:100%;height:100%;object-fit:cover} img{grid-area:photo} .song{grid-area:song} .keys{grid-area:keys} .list{grid-area:list} .player{display:grid;gap:8px;grid-template-areas:"photo" "song" "keys" "list"} @media (min-width:600px){.player{grid-template-columns:200px 1fr;grid-template-areas:"photo song" "photo keys" "list list"}} @media (min-width:900px){.player{grid-template-columns:200px 1fr 240px;grid-template-areas:"photo song list" "photo keys list"}}'),
      prompt: 'One HTML, three drawings. The names are `photo`, `song`, `keys` and `list`, and the gap is always `8px`.\n\nOn a phone, all below each other in this order. From `600px` on:\n\n```text\nphoto song\nphoto keys\nlist  list\n```\n\nwith the columns `200px 1fr`. From `900px` on:\n\n```text\nphoto song list\nphoto keys list\n```\n\nwith the columns `200px 1fr 240px`.',
      hint: 'The names stand only once, outside of all the `@media`.',
      tests: [['On a phone, all stand below each other', style('.player', 'grid-template-areas', '"photo" "song" "keys" "list"', PHONE)], ['It looks like that, too', column('.player > *', PHONE)], ['On a tablet, the second drawing', style('.player', 'grid-template-areas', '"photo song" "photo keys" "list list"', 700)], ['With two columns', style('.player', 'grid-template-columns', '200px 1fr', 700)], ['On a wide screen, the third', style('.player', 'grid-template-areas', '"photo song list" "photo keys list"', 1000)], ['With three columns', style('.player', 'grid-template-columns', '200px 1fr 240px', 1000)], ['The gap is 8 pixels', style('.player', 'column-gap', '8px')], ['There are still four parts', count('.player > *', 4)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What stands in `grid-template-areas`?', ['A drawing of the page, made of names', 'The size of each area', 'The colors of the areas', 'The number of rows'], 0, 'Each row stands in its own quotation marks.'),
    mc('How does an item get its name?', ['`grid-area: menu;`', '`id="menu"`', '`grid-name: menu;`', '`content: "menu";`'], 0, 'Without quotation marks. The class or the id doesn\'t matter for it.'),
    mc('What does a dot in the drawing mean?', ['This field stays empty', 'The end of the row', 'The same as above', 'A mistake'], 0, 'No item stands there.'),
    mc('`"a a" "a b" "c c"`. What does the browser do?', ['It ignores the drawing, because `a` isn\'t a rectangle', 'It draws an L', 'It leaves out `b`', 'It makes `a` larger'], 0, 'Areas are always rectangles.'),
    mc('A name stands twice side by side in a row. What does that mean?', ['The item is two columns wide', 'The item is there twice', 'It is a mistake', 'The item is two rows high'], 0, 'Like `span 2`, but you can see it.', shows(page(sheet('div{display:grid;grid-template-columns:100px 100px;grid-template-areas:"a a"} p{grid-area:a}'), '<div><p>a</p></div>'), style('p', 'width', '200px'))),
    mc('What do you change for a phone?', ['Only the drawing and the columns', 'All the names', 'The HTML', 'Nothing, it draws itself'], 0, 'The names stay as they are.'),
    mc('The drawing has three names in each row. How many values does `grid-template-columns` need?', ['Three', 'One', 'Four', 'None, it is forbidden'], 0, 'One for each column.'),
    mc('On a phone, you draw the text before the menu. What does the Tab key do?', ['It follows the HTML, so the menu comes first', 'It follows the drawing', 'It stops working', 'It jumps to the end'], 0, 'As with `order`, only the picture changes.'),
    qShort('Which property gives an item its name for the drawing?', 'grid-area', 'And `grid-template-areas` is the drawing.'),
  ],
})
