// Every screen size: Asking the screen. max-width, ranges, orientation, height, and, not, hiding.
import { codeHasNot, column, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, on, sheet, styled, within } from '../_css.mjs'

const BAR = '<nav>\n  <a href="1.html"><span class="icon">🏠</span> <span class="word">Home</span></a>\n  <a href="2.html"><span class="icon">🔍</span> <span class="word">Search</span></a>\n  <a href="3.html"><span class="icon">🧦</span> <span class="word">Socks</span></a>\n</nav>'

export default makeTopic({
  id: 'questions',
  title: 'Asking the screen',
  paragraphs: [
    'With `@media`, you ask the screen a question. "At least 600 pixels?" is only the most common one. There are more.',
    `**At most.** \`max-width: 599px\` asks: is it narrower than 600? That is good for something that exists only on phones:\n\n${demo(sheet('@media (max-width:599px){.word{display:none}} nav{display:flex;gap:20px;font-size:24px}'), BAR)}`,
    '**Between.** Today you can write it like in math class:\n\n```css\n@media (width >= 600px) { … }\n@media (600px <= width < 900px) { … }\n```\n\nThe first one is the same as `min-width: 600px`. The second one applies only on tablets.',
    '**And, or, not.** `and` connects two questions, and both have to be true. A comma means "or". And `not` turns the answer around: `@media not (width >= 600px)`.',
    '**Upright or lying.** `(orientation: portrait)` asks whether the window is higher than it is wide, `(orientation: landscape)` the opposite. `(min-height: 700px)` asks for the height.',
    '**Hiding things.** `display: none` takes something away completely, also for screen readers. Be careful with it: people on phones want the same content as everyone else. Hide what is only decoration, or what stands there twice, but never something important.',
    'If you hide a word and only a picture is left, a screen reader still needs a name. Give the link an `aria-label`.',
  ],
  sandboxCode: page(sheet('@media (max-width:599px){.word{display:none}} nav{display:flex;gap:20px;font-size:24px}'), BAR),
  sandboxSnippets: [
    snippet('Only in between', page(sheet('p{padding:20px;background-color:whitesmoke} @media (300px <= width < 500px){p{background-color:lightgreen}}'), '<p>I am green between 300 and 500 pixels.</p>')),
    snippet('Upright or lying', page(sheet('p::before{content:"Upright";font-size:30px} @media (orientation:landscape){p::before{content:"Lying"}}'), '<p></p>')),
    snippet('Turned around', page(sheet('p{color:gray} @media not (width >= 600px){p{color:crimson;font-size:24px}}'), '<p>Red as long as there isn\'t much room.</p>')),
  ],
  readMore: MDN('Web/CSS/Guides/Media_queries/Using', 'MDN: Using media queries'),
  challenges: [
    styled('easy', 'Only on a phone', {
      html: '<p class="tip">Swipe to the left. Or to the right, we aren\'t your boss.</p>\n<img src="beach.svg" alt="A beach with an umbrella">', before: sheet('.tip{background-color:khaki;padding:12px} img{max-width:100%}'), after: sheet('.tip{background-color:khaki;padding:12px;display:none} img{max-width:100%} @media (max-width:599px){.tip{display:block}}'),
      prompt: 'The tip only makes sense on a phone. Hide it with `display: none`, and show it (`block`) up to a width of `599px`.',
      hint: '`@media (max-width: 599px)`, below the other rules.',
      tests: [['On a computer, it is hidden', style('.tip', 'display', 'none')], ['On a phone, you see it', style('.tip', 'display', 'block', PHONE)], ['At 599 pixels, too', style('.tip', 'display', 'block', 599)], ['At 600 pixels, not any more', style('.tip', 'display', 'none', 600)]],
    }),
    styled('easy', 'Like in math class', {
      html: '<div class="two">\n  <p>Left sock</p>\n  <p>Right sock</p>\n</div>', before: sheet('.two p{background-color:thistle;padding:16px} @media (min-width:500px){.two{display:flex;gap:12px}}'), after: sheet('.two p{background-color:thistle;padding:16px} @media (width >= 500px){.two{display:flex;gap:12px}}'),
      prompt: 'Write the question in the new way, with `width >= 500px`.',
      hint: 'It is "greater than or equal to", in the parentheses.',
      tests: [['It is written in the new way', within('width\\s*>=\\s*500px', '\\.two', 'display', 'flex')], ['The old one is gone', codeHasNot('min-width')], ['On a computer, they stand side by side', row('.two p')], ['On a phone, below each other', column('.two p', PHONE)]],
    }),
    styled('easy', 'Only the icons', {
      html: BAR.replaceAll('<a href="1.html"', '<a href="1.html" aria-label="Home"').replace('<a href="2.html"', '<a href="2.html" aria-label="Search"').replace('<a href="3.html"', '<a href="3.html" aria-label="Socks"'), before: sheet('nav{display:flex;gap:24px;font-size:22px}'), after: sheet('nav{display:flex;gap:24px;font-size:22px} @media (max-width:499px){.word{display:none} nav{font-size:32px}}'),
      prompt: 'Up to `499px`, hide the words (`.word`), and make the icons larger: the `nav` gets a `font-size` of `32px`.\n\nThe links already have an `aria-label`, so nobody loses anything.',
      hint: 'There are two rules in the `@media`.',
      tests: [['On a phone, the words are hidden', style('.word', 'display', 'none', PHONE)], ['The icons are larger there', style('nav', 'font-size', '32px', PHONE)], ['On a computer, the words are there', style('.word', 'display', 'inline')], ['And everything is smaller', style('nav', 'font-size', '22px')]],
    }),
    styled('medium', 'Only on a tablet', {
      html: '<div class="box">Neither small nor large</div>', before: sheet('.box{padding:24px;background-color:whitesmoke}'), after: sheet('.box{padding:24px;background-color:whitesmoke} @media (600px <= width < 900px){.box{background-color:orange}}'),
      prompt: 'The box should be `orange` from `600px` on, but only as long as the window is narrower than `900px`. Use a single `@media`.',
      hint: '`(600px <= width < 900px)`, or two questions with `and`.',
      tests: [['On a tablet, it is orange', style('.box', 'background-color', 'orange', 700)], ['At exactly 600, too', style('.box', 'background-color', 'orange', 600)], ['On a phone, it isn\'t', style('.box', 'background-color', 'whitesmoke', PHONE)], ['At 900, not any more', style('.box', 'background-color', 'whitesmoke', 900)], ['There is only one `@media`', codeHasNot('@media[\\s\\S]*@media')]],
    }),
    styled('medium', 'Lying on its side', {
      html: '<div class="game">\n  <div class="field">Field</div>\n  <div class="keys">Keys</div>\n</div>', before: sheet('body{margin:0} .game{display:grid;height:100vh;grid-template-rows:1fr 120px} .field{background-color:lightgreen} .keys{background-color:lightgray}'), after: sheet('body{margin:0} .game{display:grid;height:100vh;grid-template-rows:1fr 120px} .field{background-color:lightgreen} .keys{background-color:lightgray} @media (orientation:landscape){.game{grid-template-rows:1fr;grid-template-columns:1fr 160px}}'),
      prompt: 'A game: when the phone is held upright, the keys are below the field. If somebody turns it, they belong beside it.\n\nWhen the window is **lying**, there is one row (`1fr`) and two columns: the rest, and `160px`.',
      hint: '`@media (orientation: landscape)`',
      tests: [['Lying, there are two columns', within('orientation:\\s*landscape', '\\.game', 'grid-template-columns', '1fr\\s+160px')], ['And only one row', within('orientation:\\s*landscape', '\\.game', 'grid-template-rows', '1fr\\s*;')], ['Upright, the keys are below the field', column('.field, .keys', PHONE)], ['In a window that is wider than high, beside it', row('.field, .keys', 1000)]],
    }),
    styled('medium', 'Two questions at once', {
      html: '<header>Lighthouse</header>\n<main>\n  <p>The header should stay at the top, but only where it doesn\'t cover half of the window.</p>\n</main>', before: sheet('body{margin:0} header{background-color:navy;color:white;padding:20px}'), after: sheet('body{margin:0} header{background-color:navy;color:white;padding:20px} @media (min-width:600px) and (min-height:500px){header{position:sticky;top:0}}'),
      prompt: 'A header that stays at the top is nice, but not on a phone that is lying on its side. So: only if the window is at least `600px` wide **and** at least `500px` high, the `header` gets `position: sticky` and `top: 0`.',
      hint: '`@media (min-width: 600px) and (min-height: 500px)`',
      tests: [['On a computer, it stays at the top', style('header', 'position', 'sticky')], ['At the very top', style('header', 'top', '0px')], ['On a phone, it doesn\'t', style('header', 'position', 'static', PHONE)], ['The height is asked for, too', within('height', 'header', 'position', 'sticky')]],
    }),
    styled('hard', 'One place, two forms', {
      html: '<label class="small">Choose:\n  <select>\n    <option>Cats</option>\n    <option>Dogs</option>\n    <option>Neither</option>\n  </select>\n</label>\n<nav class="large">\n  <a href="cats.html">Cats</a>\n  <a href="dogs.html">Dogs</a>\n  <a href="neither.html">Neither</a>\n</nav>', after: sheet('.large{display:none} @media (width >= 600px){.small{display:none} .large{display:flex;gap:12px} .large a{padding:10px 16px;background-color:lavender;border-radius:99px}}'),
      prompt: 'The same choice stands there twice: as a list to open for the phone, and as links for the computer. Only one may ever be seen.\n\n- on a phone, `.large` is hidden\n- from `600px` on, `.small` is hidden, and `.large` is a flex row with a gap of `12px`. Its links have a padding of `10px 16px`, corners of `99px`, on `lavender`',
      hint: '`display: none` works for one, and `display: flex` for the other.',
      tests: [['On a phone, the links are hidden', style('.large', 'display', 'none', PHONE)], ['The list is there', style('.small', 'display', 'inline', PHONE)], ['On a computer, the list is hidden', style('.small', 'display', 'none')], ['The links stand side by side', row('.large a')], ['With a gap', style('.large', 'column-gap', '12px')], ...on('.large a', { 'They have a padding': 'padding: 10px 16px', 'They are round': 'border-radius: 99px', 'They are light': 'background-color: lavender' })],
    }),
    styled('hard', 'Not hidden, but folded', {
      html: '<article>\n  <h1>The long way home</h1>\n  <p>We took the bus that goes the other way.</p>\n  <details>\n    <summary>Map</summary>\n    <p>There was none. That was the problem.</p>\n  </details>\n  <aside>Buses in this town: 2</aside>\n</article>', before: sheet('aside{background-color:lemonchiffon;padding:12px} @media (max-width:699px){aside{display:none} details{display:none}}'), after: sheet('aside{background-color:lemonchiffon;padding:12px} details{padding:12px;border:1px solid silver} @media (width >= 700px){article{display:grid;grid-template-columns:1fr 200px;gap:0 24px} aside{grid-column:2;grid-row:1 / 4} article > :not(aside){grid-column:1}}'),
      prompt: 'On a phone, half of the page is missing here. That isn\'t fair. Delete the `@media`, so that everything is there again. The `details` gets a padding of `12px` and a border of `1px solid silver`.\n\nThen from `700px` on: the `article` is a grid with the columns `1fr` and `200px`, and a gap of `0 24px`. The `aside` stands in column `2`, from row line `1` to `4`, and everything else in column `1`.',
      hint: '`article > :not(aside)` picks everything else.',
      tests: [['On a phone, nothing is hidden', style('aside', 'display', 'block', PHONE)], ['Also not the map', style('details', 'display', 'block', PHONE)], ['Nowhere is a `display: none`', codeHasNot('display\\s*:\\s*none')], ...on('details', { 'The map has a border': 'border: 1px solid silver', 'And a padding': 'padding: 12px' }), ['On a computer, there are two columns', style('article', 'grid-template-columns', '1fr 200px')], ['With a gap', style('article', 'column-gap', '24px')], ...on('aside', { 'The side stands on the right': 'grid-column: 2', 'Beside everything': 'grid-row: 1 / 4' }), ['The rest stands on the left', style('article > :not(aside)', 'grid-column', '1')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A bar at the bottom', {
      prompt: 'In many apps, the menu is at the bottom, where the thumb is. Write a `main` with some text, and a `nav` with four links. Each link holds a `span` with the class `icon` and one with the class `word`.\n\nFor the phone:\n\n- the `nav` is `fixed` at the bottom, from `left: 0` to `right: 0`. It is a grid with four equal columns, `white`, with a line on top of `1px solid silver`\n- a link is a grid with everything in the middle (`justify-items`), and a padding of `8px`. The icons are `24px` large\n- `main` has a padding of `16px`, and `80px` at the bottom, so that nothing lies under the bar\n\nFrom `700px` on:\n\n- the `nav` is `static`, and a flex row with a gap of `24px`. The icons are hidden\n- `main` has a padding of `16px` on all sides',
      starter: page('', ''),
      hint: '`position: fixed;`, `bottom: 0;`, `left: 0;` and `right: 0;`.',
      solution: page(sheet('body{margin:0} main{padding:16px 16px 80px} nav{position:fixed;bottom:0;left:0;right:0;display:grid;grid-template-columns:repeat(4, 1fr);background-color:white;border-top:1px solid silver} nav a{display:grid;justify-items:center;padding:8px} .icon{font-size:24px} @media (width >= 700px){nav{position:static;display:flex;gap:24px} .icon{display:none} main{padding:16px}}'), `<main>\n  <h1>Thumbs</h1>\n  <p>They are short. That is why the menu is at the bottom.</p>\n</main>\n<nav>\n${[['🏠', 'Home'], ['🗺️', 'Map'], ['🥪', 'Food'], ['😴', 'Sleep']].map(([icon, word]) => `  <a href="${word.toLowerCase()}.html"><span class="icon">${icon}</span> <span class="word">${word}</span></a>`).join('\n')}\n</nav>`),
      tests: [['There are four links with icon and word', count('nav > a[href] > .icon + .word', 4)], ['There is a text', exists('main:not(:empty)')], ...on('nav', { 'On a phone, the bar is fixed': 'position: fixed', 'At the bottom': 'bottom: 0', 'From the left': 'left: 0', 'To the right': 'right: 0', 'With four columns': 'grid-template-columns: repeat(4, 1fr)', 'It is white': 'background-color: white', 'With a line on top': 'border-top: 1px solid silver' }, PHONE), ['Icon and word are in the middle', style('nav a', 'justify-items', 'center', PHONE)], ['The links are easy to hit', style('nav a', 'padding', '8px', PHONE)], ['The icons are large', style('.icon', 'font-size', '24px', PHONE)], ['Nothing lies under the bar', style('main', 'padding', '16px 16px 80px', PHONE)], ...on('nav', { 'On a computer, it is where it stands': 'position: static', 'It is a flex row there': 'display: flex', 'With a gap': 'column-gap: 24px' }), ['There, the icons are hidden', style('.icon', 'display', 'none')], ['And `main` has the same padding everywhere', style('main', 'padding', '16px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'What size are you?', {
      prompt: 'Build a page that says what it is. Write four `p` in this order: `Phone` with the class `phone`, `Tablet` with the class `tablet`, `Computer` with the class `computer`, and `Lying` with the class `lying`.\n\n- first, all four are hidden, and `3rem` large\n- `.phone` is shown (`display: block`) below `600px`\n- `.tablet` is shown from `600px` on, and below `1000px`\n- `.computer` is shown from `1000px` on\n- `.lying` is shown when the window is wider than it is high',
      starter: page('', ''),
      hint: '`(width < 600px)`, `(600px <= width < 1000px)`, `(width >= 1000px)` and `(orientation: landscape)`.',
      solution: page(sheet('p{display:none;font-size:3rem} @media (width < 600px){.phone{display:block}} @media (600px <= width < 1000px){.tablet{display:block}} @media (width >= 1000px){.computer{display:block}} @media (orientation:landscape){.lying{display:block}}'), '<p class="phone">Phone</p>\n<p class="tablet">Tablet</p>\n<p class="computer">Computer</p>\n<p class="lying">Lying</p>'),
      tests: [['The first says phone', text('p.phone:first-of-type', 'Phone')], ['Then tablet, computer and lying', count('.phone + .tablet + .computer + .lying', 1)], ['They are large', style('p', 'font-size', '3rem')], ['On a phone, you see "Phone"', style('.phone', 'display', 'block', PHONE)], ['And no "Tablet"', style('.tablet, .computer', 'display', 'none', PHONE)], ['On a tablet, you see "Tablet"', style('.tablet', 'display', 'block', 600)], ['And nothing else', style('.phone, .computer', 'display', 'none', 600)], ['On a computer, you see "Computer"', style('.computer', 'display', 'block', 1000)], ['And not the others', style('.phone, .tablet', 'display', 'none', 1000)], ['A wide window is lying', style('.lying', 'display', 'block', 1000)], ['A phone isn\'t', style('.lying', 'display', 'none', PHONE)]],
    }),
  ],
  questions: [
    mc('What does `@media (max-width: 599px)` ask?', ['Is the window at most 599 pixels wide?', 'Is the window at least 599 pixels wide?', 'Is the page 599 pixels wide?', 'How wide is the largest box?'], 0, 'So it applies on phones.', shows(page(sheet('@media (max-width:599px){p{color:red}}'), '<p>a</p>'), style('p', 'color', 'red', PHONE))),
    mc('What is the same as `(min-width: 600px)`?', ['`(width >= 600px)`', '`(width <= 600px)`', '`(width = 600px)`', '`(width < 600px)`'], 0, 'At least 600: greater than or equal to.'),
    mc('When does `(orientation: landscape)` apply?', ['When the window is wider than it is high', 'When the window is higher than it is wide', 'Only on tablets', 'Only outdoors'], 0, 'Also in most windows on a computer.'),
    mc('What does `and` mean between two questions?', ['Both have to be true', 'One of the two is enough', 'First one, then the other', 'Neither may be true'], 0, 'For "or", there is a comma.'),
    mc('What happens with `display: none`?', ['The element is gone, also for screen readers', 'It is only transparent', 'It is moved to the end', 'Only its text is gone'], 0, 'It doesn\'t take any space either.'),
    mc('What should you never hide on phones?', ['Something important', 'A decoration', 'A second copy of the menu', 'A line between two columns'], 0, 'People on phones want the same content.'),
    mc('A link only shows a magnifying glass on phones. What does it need?', ['An `aria-label`', 'A larger glass', 'A second link', 'Nothing'], 0, 'So that a screen reader can say what it is.'),
    mc('Which question applies only on tablets?', ['`(600px <= width < 900px)`', '`(width >= 600px)`', '`(width < 900px)`', '`(tablet)`'], 0, 'From 600 on, and below 900.'),
    qShort('Which word turns a question around: `@media … (width >= 600px)`?', 'not', 'It applies whenever the answer would be no.'),
  ],
})
