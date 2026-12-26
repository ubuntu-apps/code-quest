// Every screen size: The phone comes first. min-width, breakpoints and their order.
import { codeHasNot, column, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'

const CARDS = '<div class="cards">\n  <div class="card">Sun</div>\n  <div class="card">Rain</div>\n  <div class="card">Both</div>\n  <div class="card">Fog</div>\n</div>'
const CARD = '.card{background-color:lightsalmon;padding:20px}'
const BASE = '.cards{display:grid;gap:12px}'
const query = (width, inner) => `@media (min-width:${width}px){${inner}}`

export default makeTopic({
  id: 'first',
  title: 'The phone comes first',
  paragraphs: [
    'You already know `@media`: a rule in it only counts when the window has a certain width. Now we look at **how** a whole page is built with it.',
    `First you write the page for the phone, without any \`@media\`. Then you add what changes when there is more room:\n\n${demo(sheet(`${BASE} ${CARD} ${query(600, '.cards{grid-template-columns:1fr 1fr}')} ${query(900, '.cards{grid-template-columns:repeat(4, 1fr)}')}`), CARDS)}`,
    'This way is called **mobile first**. It has a good reason: on a phone, most things simply stand below each other, and the browser does that by itself. So the rules for the phone are short, and you only add.',
    'The width at which something changes is called a **breakpoint**. Here there are two, `600px` and `900px`.',
    '**The order matters.** At 1000 pixels, both `@media` apply. The one that comes later wins. So with `min-width`, the small number always comes first.',
    'Which breakpoints are right? Don\'t think of certain devices, there are thousands. Pull your window wider, slowly. Where it starts to look bad, there is your breakpoint. Two or three are usually enough.',
    'One more thing: in the `head` of every real page stands this line. Without it, phones pretend to be 980 pixels wide and show everything tiny:\n\n```html\n<meta name="viewport" content="width=device-width, initial-scale=1">\n```\n\nHere, CodeQuest does that for you.',
  ],
  sandboxCode: page(sheet(`${BASE} ${CARD} ${query(600, '.cards{grid-template-columns:1fr 1fr}')} ${query(900, '.cards{grid-template-columns:repeat(4, 1fr)}')}`), CARDS),
  sandboxSnippets: [
    snippet('The wrong order', page(sheet(`${BASE} ${CARD} ${query(500, '.cards{grid-template-columns:repeat(4, 1fr)}')} ${query(300, '.cards{grid-template-columns:1fr 1fr}')}`), CARDS)),
    snippet('Where am I?', page(sheet(`body::before{content:"Phone";font-size:40px} ${query(500, 'body::before{content:"More than 500 pixels"}')} ${query(700, 'body::before{content:"More than 700 pixels"}')}`), '')),
    snippet('More air, too', page(sheet(`body{margin:0} main{padding:16px;background-color:beige} ${query(600, 'main{padding:60px;font-size:1.25rem}')}`), '<main>\n  <h1>Breathe</h1>\n  <p>On a large screen there is room, also for nothing.</p>\n</main>')),
  ],
  readMore: MDN('Learn_web_development/Core/CSS_layout/Media_queries', 'MDN: Beginner\'s guide to media queries'),
  challenges: [
    styled('easy', 'Two from 600 on', {
      html: CARDS, before: sheet(`${BASE} ${CARD}`), after: sheet(`${BASE} ${CARD} ${query(600, '.cards{grid-template-columns:1fr 1fr}')}`),
      prompt: 'For the phone, all is done. From `600px` on, there should be two equal columns.',
      hint: '`@media (min-width: 600px) { … }`, and in it a whole rule for `.cards`.',
      tests: [['On a computer, two stand side by side', row('.card:nth-child(-n+2)')], ['The columns are equal', style('.cards', 'grid-template-columns', '1fr 1fr')], ['On a phone, all stand below each other', column('.card', PHONE)]],
    }),
    styled('easy', 'More air', {
      html: '<main>\n  <h1>The quiet corner</h1>\n  <p>Nothing happens here. We are very proud of that.</p>\n</main>', before: sheet('main{padding:16px;background-color:honeydew}'), after: sheet(`main{padding:16px;background-color:honeydew} ${query(700, 'main{padding:64px}')}`),
      prompt: 'On a phone, the padding of `16px` is right. From `700px` on, make it `64px`.',
      hint: 'You don\'t have to write the color again.',
      tests: [['There is a lot of air on a computer', style('main', 'padding', '64px')], ['Less on a phone', style('main', 'padding', '16px', PHONE)], ['Not before 700 pixels', style('main', 'padding', '16px', 690)]],
    }),
    styled('easy', 'The wrong order', {
      html: CARDS, before: sheet(`${BASE} ${CARD} ${query(700, '.cards{grid-template-columns:repeat(4, 1fr)}')} ${query(500, '.cards{grid-template-columns:1fr 1fr}')}`), after: sheet(`${BASE} ${CARD} ${query(500, '.cards{grid-template-columns:1fr 1fr}')} ${query(700, '.cards{grid-template-columns:repeat(4, 1fr)}')}`),
      prompt: 'On a wide screen there should be four columns, but there are only two. The rules are right, only their order isn\'t. Repair it.',
      hint: 'At 800 pixels both apply, and the later one wins.',
      tests: [['On a computer, four columns', style('.cards', 'grid-template-columns', 'repeat(4, 1fr)')], ['In between, two', style('.cards', 'grid-template-columns', '1fr 1fr', 600)], ['On a phone, one', column('.card', PHONE)]],
    }),
    styled('medium', 'One, two, four', {
      html: CARDS, before: sheet(`${BASE} ${CARD}`), after: sheet(`${BASE} ${CARD} ${query(480, '.cards{grid-template-columns:repeat(2, 1fr)}')} ${query(760, '.cards{grid-template-columns:repeat(4, 1fr);gap:24px}')}`),
      prompt: 'Two breakpoints:\n\n- from `480px` on, two equal columns\n- from `760px` on, four equal columns, and the gap grows to `24px`',
      hint: 'The small number comes first.',
      tests: [['On a phone, all stand below each other', column('.card', PHONE)], ['Then there are two columns', style('.cards', 'grid-template-columns', 'repeat(2, 1fr)', 500)], ['Then four', style('.cards', 'grid-template-columns', 'repeat(4, 1fr)', 780)], ['With a larger gap', style('.cards', 'column-gap', '24px', 780)], ['Before that, it is still small', style('.cards', 'column-gap', '12px', 500)]],
    }),
    styled('medium', 'Turned around', {
      html: '<div class="split">\n  <img src="coffee.svg" alt="A cup of coffee">\n  <p>First coffee, then words.</p>\n</div>', before: sheet('.split{display:flex;gap:20px;align-items:center} .split img{width:200px} @media (max-width:599px){.split{display:block} .split img{width:100%}}'), after: sheet(`.split img{width:100%} ${query(600, '.split{display:flex;gap:20px;align-items:center} .split img{width:200px}')}`),
      prompt: 'Somebody began with the computer, and takes everything back on a phone. Turn it around: first the phone, where the picture is `100%` wide. Then from `600px` on (`min-width`), the flex row with a gap of `20px`, everything at the same height in the middle, and a picture of `200px`.',
      hint: 'Outside of the `@media`, only one short rule is left.',
      tests: [['It begins with the phone', has('@media[^{]*min-width[\\s\\S]*\\.split', 'display', 'flex')], ['There is no `max-width` any more', codeHasNot('max-width')], ...on('.split', { 'On a computer, it is a row': 'display: flex', 'At the same height': 'align-items: center', 'With a gap': 'column-gap: 20px' }), ['There, the picture is 200 pixels wide', style('.split img', 'width', '200px')], ['On a phone, it is as wide as the page', style('.split img', 'width', '100%', PHONE)], ['And the text is below it', style('.split', 'display', 'block', PHONE)]],
    }),
    styled('medium', 'A menu that lies down', {
      html: '<nav>\n  <a href="1.html">Kites</a>\n  <a href="2.html">Strings</a>\n  <a href="3.html">Trees to avoid</a>\n</nav>', after: sheet(`nav{display:flex;flex-direction:column;gap:4px} nav a{padding:14px;background-color:paleturquoise} ${query(560, 'nav{flex-direction:row;gap:16px} nav a{padding:8px 16px}')}`),
      prompt: 'On a phone, the links stand below each other, and are easy to hit with a thumb:\n\n- `nav` is a flex column with a gap of `4px`. The links have a padding of `14px`, on `paleturquoise`\n\nFrom `560px` on:\n\n- it is a row with a gap of `16px`, and the links have a padding of `8px 16px`',
      hint: 'In the `@media` you only need `flex-direction: row;`, not `display` again.',
      tests: [['On a phone, they stand below each other', column('nav a', PHONE)], ['On a computer, side by side', row('nav a')], ['It is a flex column on a phone', style('nav', 'flex-direction', 'column', PHONE)], ['With a small gap', style('nav', 'row-gap', '4px', PHONE)], ['The links are easy to hit', style('nav a', 'padding', '14px', PHONE)], ['On a computer, the gap is 16 pixels', style('nav', 'column-gap', '16px')], ['The links are flatter there', style('nav a', 'padding', '8px 16px')], ['They are light', style('nav a', 'background-color', 'paleturquoise')]],
    }),
    styled('hard', 'A page with a side', {
      html: '<header>Bird log</header>\n<main>Today: one gull. It looked at me.</main>\n<aside>Gulls so far: 1</aside>\n<footer>Quiet, please</footer>', before: sheet('header, main, aside, footer{padding:16px} header{background-color:slategray;color:white} aside{background-color:aliceblue} footer{background-color:gainsboro}'), after: sheet(`header, main, aside, footer{padding:16px} header{background-color:slategray;color:white} aside{background-color:aliceblue} footer{background-color:gainsboro} body{margin:0} ${query(640, 'body{display:grid;grid-template-columns:1fr 220px;grid-template-areas:"head head" "text side" "foot foot"} header{grid-area:head} main{grid-area:text} aside{grid-area:side} footer{grid-area:foot}')}`),
      prompt: 'On a phone, the page is done, except that the `body` should have no margin.\n\nFrom `640px` on, the `body` is a grid with the columns `1fr` and `220px`, and this drawing:\n\n```text\nhead head\ntext side\nfoot foot\n```\n\nThe names belong to `header`, `main`, `aside` and `footer`.',
      hint: 'The names may stand in the `@media`, too. On a phone, nobody needs them.',
      tests: [['On a computer, the drawing is right', style('body', 'grid-template-areas', '"head head" "text side" "foot foot"')], ['The side is 220 pixels wide', style('aside', 'width', '188px')], ['Text and side stand side by side', row('main, aside')], ['On a phone, all stand below each other', column('header, main, aside, footer', PHONE)], ['The page has no margin', style('body', 'margin', '0px', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'Clean up', {
      html: '<main>\n  <h1>Shoes</h1>\n  <div class="shoes">\n    <div class="shoe">Left</div>\n    <div class="shoe">Right</div>\n    <div class="shoe">Wrong</div>\n  </div>\n</main>', before: sheet('.shoe{background-color:tan;padding:20px} h1{font-size:28px} @media (min-width:0px){.shoes{display:grid;gap:10px;grid-template-columns:1fr}} @media (min-width:600px){.shoes{display:grid;gap:10px;grid-template-columns:repeat(3, 1fr)} .shoe{background-color:tan;padding:20px} h1{font-size:44px}} @media (min-width:900px){.shoes{display:grid;gap:10px;grid-template-columns:repeat(3, 1fr)} h1{font-size:44px}}'), after: sheet(`.shoe{background-color:tan;padding:20px} h1{font-size:28px} .shoes{display:grid;gap:10px} ${query(600, '.shoes{grid-template-columns:repeat(3, 1fr)} h1{font-size:44px}')}`),
      prompt: 'This page works, but much of it stands there twice or three times. Clean up, so that it looks the same:\n\n- only **one** `@media` is left, with `min-width: 600px`\n- in it stands only what really changes: the columns and the size of the heading',
      hint: 'Whatever is the same everywhere belongs outside. A grid without columns has just one.',
      tests: [['There is only one `@media`', codeHasNot('@media[\\s\\S]*@media')], ['It begins at 600 pixels', has('@media[^{]*min-width:\\s*600px[\\s\\S]*\\.shoes', 'grid-template-columns', '')], ['The color stands there only once', codeHasNot('tan;[\\s\\S]*tan;')], ['The gap, too', codeHasNot('gap:[\\s\\S]*gap:')], ['On a computer, three columns', style('.shoes', 'grid-template-columns', 'repeat(3, 1fr)')], ['And a large heading', style('h1', 'font-size', '44px')], ['On a phone, one column', column('.shoe', PHONE)], ['With a smaller heading', style('h1', 'font-size', '28px', PHONE)], ['The gap is as before', style('.shoes', 'row-gap', '10px', PHONE)]],
    }),
    task('expert', 'From small to large', {
      prompt: 'Write a page about a small hotel, first for the phone:\n\n- a `header` with an `h1`\n- a `div` with the class `rooms`, and in it three `article`, each with a picture (with an `alt`), an `h2` and a `p`\n- the pictures are `100%` wide. `.rooms` is a grid with a gap of `16px`. The `h1` is `2rem` large\n\nThen from `600px` on: two equal columns. And from `900px` on: three equal columns, a gap of `32px`, and an `h1` of `3.5rem`.',
      starter: page('', ''),
      hint: 'Four rules: three for the phone, and then two `@media`.',
      solution: page(sheet(`h1{font-size:2rem} .rooms{display:grid;gap:16px} .rooms img{width:100%} ${query(600, '.rooms{grid-template-columns:repeat(2, 1fr)}')} ${query(900, '.rooms{grid-template-columns:repeat(3, 1fr);gap:32px} h1{font-size:3.5rem}')}`), `<header>\n  <h1>Hotel Doorbell</h1>\n</header>\n<div class="rooms">\n${[['mountain', 'Two mountains with snow', 'Room 1', 'With a view of a mountain, and of a second one.'], ['beach', 'A beach with an umbrella', 'Room 2', 'The sea is included.'], ['cat', 'A gray cat', 'Room 3', 'Occupied. She doesn\'t leave.']].map(([file, alt, name, words]) => `  <article>\n    <img src="${file}.svg" alt="${alt}">\n    <h2>${name}</h2>\n    <p>${words}</p>\n  </article>`).join('\n')}\n</div>`),
      tests: [['There is a heading', exists('header > h1')], ['There are three rooms', count('.rooms > article > img[alt]:not([alt=""]) + h2 + p', 3)], ['On a phone, they stand below each other', column('.rooms > article', PHONE)], ['With a gap of 16 pixels', style('.rooms', 'row-gap', '16px', PHONE)], ['The pictures are as wide as their column', has('img', 'width', '100%')], ['The heading is 2rem large there', style('h1', 'font-size', '2rem', PHONE)], ['On a tablet, two columns', style('.rooms', 'grid-template-columns', 'repeat(2, 1fr)', 700)], ['On a computer, three', style('.rooms', 'grid-template-columns', 'repeat(3, 1fr)', 1000)], ['With more air', style('.rooms', 'column-gap', '32px', 1000)], ['And a large heading', style('h1', 'font-size', '3.5rem', 1000)], ['It begins with the phone', codeHasNot('max-width')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'The table of prices', {
      html: '<div class="plans">\n  <div class="plan">\n    <h2>Free</h2>\n    <strong>$0</strong>\n    <p>One cloud a day</p>\n  </div>\n  <div class="plan best">\n    <h2>Weather</h2>\n    <strong>$4</strong>\n    <p>All clouds, and a bit of wind</p>\n  </div>\n  <div class="plan">\n    <h2>Storm</h2>\n    <strong>$90</strong>\n    <p>Please talk to your neighbors first</p>\n  </div>\n</div>', after: sheet(`.plans{display:grid;gap:16px} .plan{border:1px solid silver;border-radius:12px;padding:20px;text-align:center} .best{order:-1;border:3px solid royalblue} .plan strong{font-size:2rem} ${query(680, '.plans{grid-template-columns:repeat(3, 1fr);align-items:center} .best{order:0;padding:48px 20px}')}`),
      prompt: 'First the phone:\n\n- `.plans` is a grid with a gap of `16px`\n- a `.plan` has a border of `1px solid silver`, corners of `12px`, a padding of `20px`, and centered text. Its price is `2rem` large\n- `.best` has a border of `3px solid royalblue`, and comes **first** (`order: -1`)\n\nFrom `680px` on:\n\n- three equal columns, at the same height in the middle\n- `.best` stands in the middle again (`order: 0`), and sticks out at the top and at the bottom with a padding of `48px 20px`',
      hint: '`order` is fine here: there is nothing in the plans that the Tab key could reach.',
      tests: [['On a phone, the best one comes first', style('.best', 'order', '-1', PHONE)], ['They stand below each other', style('.plans', 'row-gap', '16px', PHONE)], ...on('.plan:not(.best)', { 'A plan has a thin border': 'border: 1px solid silver', 'It has a padding': 'padding: 20px' }), ...on('.plan', { 'The corners are round': 'border-radius: 12px', 'The text is centered': 'text-align: center' }), ['The best one has a thick border', style('.best', 'border', '3px solid royalblue')], ['The prices are large', style('.plan strong', 'font-size', '2rem')], ['On a computer, three columns', style('.plans', 'grid-template-columns', 'repeat(3, 1fr)')], ['At the same height in the middle', style('.plans', 'align-items', 'center')], ['The best one is in the middle again', row('.plan')], ['It is higher there', style('.best', 'padding', '48px 20px')], ['But not on a phone', style('.best', 'padding', '20px', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What does "mobile first" mean?', ['First you write the rules for the phone, then you add those for more room', 'The page works only on phones', 'Phones get the page faster', 'The phone gets its own page'], 0, 'With `min-width`, you only ever add.'),
    mc('The window is 1000 pixels wide. There is one `@media (min-width: 600px)`, and after it one with `900px`. Which one applies?', ['Both, and the later one wins', 'Only the first', 'Only the one with 900', 'Neither'], 0, '1000 is more than 600 and more than 900.', shows(page(sheet('@media (min-width:300px){p{color:red}} @media (min-width:600px){p{color:blue}}'), '<p>a</p>'), style('p', 'color', 'blue'))),
    mc('In which order do several `min-width` stand?', ['From the small number to the large one', 'From the large number to the small one', 'It doesn\'t matter', 'Sorted by color'], 0, 'Otherwise the small one covers the large one.'),
    mc('What is a breakpoint?', ['A width at which the page changes', 'A mistake in the code', 'The end of a line', 'A gap between two columns'], 0, 'For example `600px`.'),
    mc('How do you find a good breakpoint?', ['You pull the window wider until it looks bad', 'You look up the width of the newest phone', 'You always take 1000', 'You guess'], 0, 'There are thousands of devices, but only one page.'),
    mc('Why are the rules for the phone usually so short?', ['Things stand below each other by themselves', 'Phones know less CSS', 'Nobody uses them', 'They don\'t have any colors'], 0, 'That is what blocks do.'),
    mc('What does the line with `name="viewport"` do?', ['The phone doesn\'t pretend to be 980 pixels wide', 'It makes the page darker', 'It counts the visitors', 'It shows a different page'], 0, 'Without it, everything would be tiny.'),
    mc('What belongs into the `@media`?', ['Only what changes', 'All the rules once more', 'Only colors', 'The HTML for large screens'], 0, 'Everything else stays as it is.'),
    qShort('Which condition stands in the parentheses when a rule should count from a certain width on?', 'min-width', 'For example `@media (min-width: 600px)`.'),
  ],
})
