// Every screen size: Mouse, thumb and paper. hover, pointer, focus, reduced motion and print.
import { codeHas, codeHasNot, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, snippet, style, task } from '../_builders.mjs'
import { demo, has, on, sheet, styled, within } from '../_css.mjs'

const HOVER = '\\(\\s*hover(:\\s*hover)?\\s*\\)'
const COARSE = 'pointer:\\s*coarse'
const PRINT = '\\bprint\\b'
const CALM = 'prefers-reduced-motion(:\\s*reduce)?'
const BUTTON = '<a class="button" href="more.html">Tell me more</a>'

export default makeTopic({
  id: 'people',
  title: 'Mouse, thumb and paper',
  paragraphs: [
    'Two screens can be equally large, and still be used quite differently: one with a mouse, the other with a thumb. You can ask for that, too.',
    `**Can you hover?** With a mouse, \`:hover\` is nice. With a finger there is no "above it", and on many phones the color then sticks after a tap. So put \`:hover\` into a question:\n\n${demo(sheet('.button{display:inline-block;padding:12px 20px;background-color:teal;color:white} @media (hover:hover){.button:hover{background-color:darkslategray}}'), BUTTON)}`,
    'And never hide anything important behind `:hover`. Someone with a phone would never find it.',
    '**How exact is the pointer?** `(pointer: fine)` is a mouse, `(pointer: coarse)` is a finger. A finger needs a target of about 44 pixels. Links that stand close together drive people with large thumbs mad.',
    '**With the keyboard.** Whoever uses the Tab key needs to see where they are. `:focus-visible` is for that: `outline: 3px solid orange`. Never write `outline: none` without something better.',
    '**Less motion.** Some people feel sick when things fly around. They can say so in their settings, and `@media (prefers-reduced-motion: reduce)` asks for it. In quest 9, when things begin to move, you will need this.',
    `**On paper.** Recipes, tickets and directions get printed. \`@media print\` applies only on paper:\n\n\`\`\`css\n@media print {\n  nav, button { display: none; }\n  body { color: black; background-color: white; }\n}\n\`\`\`\n\nOn paper, nobody can click. So menus and buttons go away. You can see the result if you choose "Print" in your browser, without wasting any paper.`,
  ],
  sandboxCode: page(sheet('.button{display:inline-block;padding:12px 20px;background-color:teal;color:white} @media (hover:hover){.button:hover{background-color:darkslategray}}'), BUTTON),
  sandboxSnippets: [
    snippet('What are you using?', page(sheet('p::before{content:"Something with a finger";font-size:24px} @media (pointer:fine){p::before{content:"Something exact, such as a mouse"}}'), '<p></p>')),
    snippet('Press the Tab key', page(sheet('a, button{margin:8px;padding:8px} :focus-visible{outline:4px solid orange;outline-offset:3px}'), '<p>Click here first, and then press Tab.</p>\n<a href="1.html">One</a>\n<button>Two</button>\n<a href="3.html">Three</a>')),
    snippet('Too close', page(sheet('a{font-size:13px;margin-right:3px} .better a{display:inline-block;font-size:16px;padding:12px;margin:0}'), '<p><a href="1.html">1</a><a href="2.html">2</a><a href="3.html">3</a><a href="4.html">4</a></p>\n<p class="better"><a href="1.html">1</a><a href="2.html">2</a><a href="3.html">3</a><a href="4.html">4</a></p>')),
  ],
  readMore: MDN('Web/CSS/Guides/Media_queries/Printing', 'MDN: Printing'),
  challenges: [
    styled('easy', 'Only with a mouse', {
      html: BUTTON, before: sheet('.button{display:inline-block;padding:12px 20px;background-color:teal;color:white} .button:hover{background-color:tomato}'), after: sheet('.button{display:inline-block;padding:12px 20px;background-color:teal;color:white} @media (hover:hover){.button:hover{background-color:tomato}}'),
      prompt: 'Put the `:hover` rule into a question, so that it only applies to devices that can hover.',
      hint: '`@media (hover: hover) { … }` around the whole rule.',
      tests: [['The color only changes with a mouse', within(HOVER, '\\.button:hover', 'background-color', 'tomato')], ['Nowhere else', codeHasNot('button:hover[\\s\\S]*button:hover')], ['The button is as before', style('.button', 'background-color', 'teal')]],
    }),
    styled('easy', 'Not on paper', {
      html: '<nav>\n  <a href="1.html">Start</a>\n  <a href="2.html">Recipes</a>\n</nav>\n<h1>Toast</h1>\n<p>Put the bread in. Wait. Be surprised.</p>\n<button>Save</button>', before: sheet('nav{background-color:wheat;padding:12px}'), after: sheet('nav{background-color:wheat;padding:12px} @media print{nav, button{display:none}}'),
      prompt: 'If somebody prints this recipe, menu and button should be gone.',
      hint: '`@media print` has no parentheses.',
      tests: [['The menu isn\'t printed', within(PRINT, 'nav|button\\s*,\\s*nav', 'display', 'none')], ['The button isn\'t either', within(PRINT, 'button', 'display', 'none')], ['On the screen, the menu is still there', style('nav', 'display', 'block')], ['And the button', style('button', 'display', 'inline-block')]],
    }),
    styled('easy', 'Where am I?', {
      html: '<a href="1.html">Left</a>\n<a href="2.html">Right</a>\n<button>Straight on</button>', before: sheet('a, button{margin:10px} a:focus-visible, button:focus-visible{outline:none}'), after: sheet('a, button{margin:10px} a:focus-visible, button:focus-visible{outline:3px solid darkorange;outline-offset:4px}'),
      prompt: 'Somebody found the frame ugly and took it away. Now nobody with a keyboard knows where they are. Give it back, but nicer: `3px solid darkorange`, `4px` away (`outline-offset`).',
      hint: 'Two lines replace the `outline: none`.',
      tests: [['The frame is back', has('(a|button):focus-visible', 'outline', '3px\\s+solid\\s+darkorange')], ['It is a bit away', has('(a|button):focus-visible', 'outline-offset', '4px')], ['Nobody takes it away', codeHasNot('outline\\s*:\\s*(none|0)')]],
    }),
    styled('medium', 'For thumbs', {
      html: '<nav>\n  <a href="1.html">News</a>\n  <a href="2.html">Older news</a>\n  <a href="3.html">Really old news</a>\n</nav>', before: sheet('nav{display:flex;flex-wrap:wrap;gap:4px} nav a{padding:4px 8px;background-color:lavender}'), after: sheet('nav{display:flex;flex-wrap:wrap;gap:4px} nav a{padding:4px 8px;background-color:lavender} @media (pointer:coarse){nav{gap:12px} nav a{padding:14px 18px}}'),
      prompt: 'With a mouse, the menu may be tight. For a finger (`coarse`), the links get a padding of `14px 18px`, and the gap becomes `12px`.',
      hint: '`@media (pointer: coarse)`',
      tests: [['The links get larger for a finger', within(COARSE, 'nav a', 'padding', '14px\\s+18px')], ['The gap, too', within(COARSE, 'nav', 'gap', '12px')], ['With a mouse, they are as before', has('nav a', 'padding', '4px\\s+8px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Nothing hidden', {
      html: '<div class="photo">\n  <img src="cat.svg" alt="A gray cat">\n  <p>Price: 3 fish</p>\n</div>', before: sheet('.photo{width:260px} .photo img{width:100%} .photo p{margin:0;padding:8px;background-color:khaki;opacity:0} .photo:hover p{opacity:1}'), after: sheet('.photo{width:260px} .photo img{width:100%} .photo p{margin:0;padding:8px;background-color:khaki} @media (hover:hover){.photo p{opacity:0} .photo:hover p{opacity:1}}'),
      prompt: 'The price only appears when a mouse is above it. On a phone, nobody ever sees it. Repair it: normally the price is there. Only **if the device can hover** is it transparent (`opacity: 0`), and appears on `:hover`.',
      hint: 'Both lines with `opacity` move into the `@media (hover: hover)`.',
      tests: [['It is only hidden from those with a mouse', within(HOVER, '\\.photo p', 'opacity', '0')], ['There it appears', within(HOVER, '\\.photo:hover p', 'opacity', '1')], ['Everywhere else, it is there', codeHasNot('^(?:(?!@media)[\\s\\S])*opacity')]],
    }),
    styled('medium', 'Calm, please', {
      html: '<a class="button" href="go.html">Go</a>', before: sheet('.button{display:inline-block;padding:16px 32px;background-color:hotpink;transition:background-color 0.5s} .button:hover{background-color:gold}'), after: sheet('.button{display:inline-block;padding:16px 32px;background-color:hotpink;transition:background-color 0.5s} .button:hover{background-color:gold} @media (prefers-reduced-motion:reduce){.button{transition:none}}'),
      prompt: 'The color changes slowly, with a `transition`. For people who want less motion, turn it off (`none`).',
      hint: '`@media (prefers-reduced-motion: reduce)`',
      tests: [['For some, nothing moves', within(CALM, '\\.button', 'transition', 'none')], ['For all others, it does', has('\\.button', 'transition', 'background-color\\s+0?\\.5s')]],
    }),
    styled('hard', 'A recipe for the kitchen', {
      html: '<header>\n  <nav><a href="1.html">All recipes</a></nav>\n  <h1>Cold soup</h1>\n</header>\n<main>\n  <img src="coffee.svg" alt="A cup, not of soup">\n  <ol>\n    <li>Cook soup.</li>\n    <li>Talk for too long on the phone.</li>\n    <li>Done.</li>\n  </ol>\n  <a class="source" href="https://soup.example/cold">Where this comes from</a>\n</main>\n<footer>Follow us!</footer>', before: sheet('body{background-color:cornsilk;color:saddlebrown} img{width:200px} footer{background-color:peru;padding:12px}'), after: sheet('body{background-color:cornsilk;color:saddlebrown} img{width:200px} footer{background-color:peru;padding:12px} @media print{body{background-color:white;color:black;font-size:12pt} nav, img, footer{display:none} .source::after{content:" (" attr(href) ")"} li{break-inside:avoid}}'),
      prompt: 'Make this recipe ready for paper:\n\n- the `body` is `black` on `white`, `12pt` large. On paper, `pt` is the right unit\n- `nav`, `img` and `footer` aren\'t printed\n- behind the link `.source`, the address appears, in parentheses: `content: " (" attr(href) ")"` in an `::after`\n- no `li` is torn apart between two pages: `break-inside: avoid`',
      hint: 'All of it stands in a single `@media print`.',
      tests: [['The paper is white', within(PRINT, 'body', 'background(-color)?', 'white')], ['The text is black', within(PRINT, 'body', 'color', 'black')], ['It is 12pt large', within(PRINT, 'body', 'font-size', '12pt')], ['The menu isn\'t printed', codeHas('print[\\s\\S]*nav[^{}]*\\{\\s*display\\s*:\\s*none|print[\\s\\S]*nav\\s*\\{\\s*display\\s*:\\s*none')], ['The address stands behind the link', within(PRINT, '\\.source::after', 'content', '[^;]*attr\\(\\s*href\\s*\\)')], ['No step is torn apart', within(PRINT, 'li', 'break-inside', 'avoid')], ['On the screen, all is as before', style('body', 'background-color', 'cornsilk')], ['There is only one `@media`', codeHasNot('@media[\\s\\S]*@media')]],
    }),
    styled('hard', 'A button for everyone', {
      html: '<button>Ring the bell</button>', before: '', after: sheet('button{padding:12px 24px;border:0;border-radius:8px;background-color:royalblue;color:white;transition:background-color 0.3s} button:focus-visible{outline:3px solid orange;outline-offset:3px} @media (hover:hover){button:hover{background-color:navy}} @media (pointer:coarse){button{padding:16px 32px}} @media (prefers-reduced-motion:reduce){button{transition:none}}'),
      prompt: 'One button, and everybody can use it:\n\n- for all: padding `12px 24px`, no border (`0`), corners of `8px`, `royalblue` with `white` text, and `transition: background-color 0.3s`\n- with a keyboard (`:focus-visible`): `outline: 3px solid orange`, `3px` away\n- only with a mouse: `navy` on `:hover`\n- with a finger: padding `16px 32px`\n- for those who want less motion: no `transition`',
      hint: 'Two rules, and then three `@media`.',
      tests: [...on('button', { 'It has no border': 'border-width: 0', 'Its corners are round': 'border-radius: 8px', 'It is blue': 'background-color: royalblue', 'Its text is white': 'color: white' }), ['Its padding is right', has('button', 'padding', '12px\\s+24px')], ['The color changes slowly', has('button', 'transition', 'background-color\\s+(0?\\.3s|300ms)')], ['With a keyboard, there is a frame', has('button:focus-visible|:focus-visible', 'outline', '3px\\s+solid\\s+orange')], ['A bit away', has('button:focus-visible|:focus-visible', 'outline-offset', '3px')], ['With a mouse, it gets darker', within(HOVER, 'button:hover', 'background(-color)?', 'navy')], ['With a finger, it is larger', within(COARSE, 'button', 'padding', '16px\\s+32px')], ['Without motion for some', within(CALM, 'button', 'transition', 'none')]],
    }),
    task('expert', 'A ticket to print', {
      prompt: 'Write a page with a `nav` (with a link), and an `article` with the class `ticket`. In it stand an `h1` (the event), a `p` with the date, a `p` with the class `number`, and a `button` (`Print`).\n\nOn the screen:\n\n- the ticket is at most `420px` wide, `lightpink`, with a padding of `20px` and corners of `16px`. The number is `1.5rem` large\n\nOn paper:\n\n- `nav` and `button` are gone\n- the ticket is `white`, with a border of `2px dashed black`, and isn\'t torn apart (`break-inside: avoid`)',
      starter: page('', ''),
      hint: 'Colored areas use up a lot of ink. A line does the same.',
      solution: page(sheet('.ticket{max-width:420px;background-color:lightpink;padding:20px;border-radius:16px} .number{font-size:1.5rem} @media print{nav, button{display:none} .ticket{background-color:white;border:2px dashed black;break-inside:avoid}}'), '<nav>\n  <a href="all.html">All events</a>\n</nav>\n<article class="ticket">\n  <h1>Echo choir</h1>\n  <p>Friday, 8 pm. And again a second later.</p>\n  <p class="number">No. 0042</p>\n  <button>Print</button>\n</article>'),
      tests: [['There is a menu', exists('nav a[href]')], ['The parts of the ticket are there', exists('article.ticket > h1 + p + p.number + button')], ...on('.ticket', { 'It is 420 pixels wide at most': 'max-width: 420px', 'It is pink': 'background-color: lightpink', 'It has a padding': 'padding: 20px', 'Its corners are round': 'border-radius: 16px' }), ['The number is large', style('.number', 'font-size', '1.5rem')], ['On paper, there is no menu', codeHas('print[\\s\\S]*nav[^{}]*\\{\\s*display\\s*:\\s*none')], ['And no button', within(PRINT, 'button', 'display', 'none')], ['The ticket is white there', within(PRINT, '\\.ticket', 'background(-color)?', 'white')], ['With a line to cut', within(PRINT, '\\.ticket', 'border', '2px\\s+dashed\\s+black')], ['It isn\'t torn apart', within(PRINT, '\\.ticket', 'break-inside', 'avoid')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A gallery for all', {
      prompt: 'Write a `div` with the class `gallery` and three links (`a`). In each stand a picture with an `alt` and a `span` with its name.\n\n- `.gallery` is a grid: as many equal columns as fit, each at least `140px`, with a gap of `12px`\n- a link is a grid, and picture and name lie in the same field. The pictures are `100%` wide, square, and not squashed\n- the name stands at the bottom (`align-self: end`), `white` on `rgb(0 0 0 / 0.6)`, with a padding of `8px`\n- only with a mouse is the name transparent (`opacity: 0`), and appears on `:hover`. For the keyboard, it appears on `:focus-visible` as well, and the link gets an `outline` of `3px solid orange`',
      starter: page('', ''),
      hint: 'In the `@media (hover: hover)` stand two rules: `.gallery span`, and `.gallery a:hover span, .gallery a:focus-visible span`.',
      solution: page(sheet('.gallery{display:grid;grid-template-columns:repeat(auto-fill, minmax(140px, 1fr));gap:12px} .gallery a{display:grid} .gallery a > *{grid-area:1 / 1} .gallery img{width:100%;aspect-ratio:1;object-fit:cover} .gallery span{align-self:end;background-color:rgb(0 0 0 / 0.6);color:white;padding:8px} .gallery a:focus-visible{outline:3px solid orange} @media (hover:hover){.gallery span{opacity:0} .gallery a:hover span, .gallery a:focus-visible span{opacity:1}}'), `<div class="gallery">\n${[['cat', 'A gray cat', 'Olga'], ['pizza', 'A pizza', 'Lunch'], ['mountain', 'Two mountains with snow', 'Far away']].map(([file, alt, name]) => `  <a href="${file}.html">\n    <img src="${file}.svg" alt="${alt}">\n    <span>${name}</span>\n  </a>`).join('\n')}\n</div>`),
      tests: [['There are three links', count('.gallery > a[href] > img[alt]:not([alt=""]) + span', 3)], ['The grid counts by itself', has('\\.gallery', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*auto-(fill|fit)\\s*,\\s*minmax\\(\\s*140px')], ['The gap is 12 pixels', style('.gallery', 'column-gap', '12px')], ['A link is a grid', style('.gallery a', 'display', 'grid')], ['Picture and name lie in the same field', style('.gallery a > *', 'grid-row-start', '1')], ['Also in the same column', style('.gallery a > *', 'grid-column-start', '1')], ...on('.gallery img', { 'The pictures are square': 'aspect-ratio: 1', 'They aren\'t squashed': 'object-fit: cover' }), ...on('.gallery span', { 'The names are at the bottom': 'align-self: end', 'They are white': 'color: white', 'On something dark': 'background-color: rgb(0 0 0 / 0.6)', 'With a padding': 'padding: 8px' }), ['They are only hidden from those with a mouse', within(HOVER, 'span', 'opacity', '0')], ['There they appear', within(HOVER, 'a:hover span', 'opacity', '1')], ['With the keyboard, too', within(HOVER, 'a:focus-visible span', 'opacity', '1')], ['With the keyboard, there is a frame', has('a:focus-visible', 'outline', '3px\\s+solid\\s+orange')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does `:hover` belong into `@media (hover: hover)`?', ['With a finger you can\'t hover, and the color often sticks after a tap', 'Otherwise it is too slow', 'Because it is a mistake without it', 'So that it works on paper'], 0, 'Those with a mouse still get it.'),
    mc('What is `(pointer: coarse)`?', ['An inexact pointer, such as a finger', 'A very good mouse', 'A pen', 'No pointer at all'], 0, 'Coarse is the opposite of fine.'),
    mc('How large should something be that you tap with a finger?', ['About 44 pixels', 'About 10 pixels', 'About 200 pixels', 'As small as possible'], 0, 'Thumbs aren\'t made of needles.'),
    mc('What is wrong with `button:focus-visible { outline: none; }`?', ['People with a keyboard no longer see where they are', 'It makes the button disappear', 'It only works in the dark', 'Nothing, it is recommended'], 0, 'If you don\'t like the frame, make a nicer one.'),
    mc('What usually goes away in `@media print`?', ['Menus and buttons', 'The headings', 'The text', 'The margins'], 0, 'On paper, nobody can click.'),
    mc('Why does the address of a link get printed behind it?', ['On paper, you can\'t click on it, but you can type it in', 'It looks nice', 'To use up ink', 'Printers need it'], 0, 'That is what `attr(href)` is for.'),
    mc('Who has `prefers-reduced-motion: reduce`?', ['People who have asked for less motion in their settings', 'Everyone with a phone', 'People with an old computer', 'People who are sitting'], 0, 'For example because motion makes them feel sick.'),
    mc('A price only appears on `:hover`. What is the problem?', ['On a phone, nobody ever finds it', 'It is too expensive', 'It appears twice', 'There is none'], 0, 'Never hide something important behind `:hover`.'),
    qShort('Which word follows `@media` if the rules are only for paper?', 'print', '`@media print { … }`'),
  ],
})
