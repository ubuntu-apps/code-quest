// Flexbox: Who comes first? The order property, and when not to use it.
import { codeHasNot, column, count, fits, makeTopic, mc, MDN, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, inside, on, sheet, styled } from '../_css.mjs'

const RUN = '<div class="run">\n  <div class="runner a">Ann</div>\n  <div class="runner b">Ben</div>\n  <div class="runner c">Cem</div>\n</div>'
const LOOK = '.run{display:flex;gap:8px} .runner{background-color:palegreen;padding:12px}'

export default makeTopic({
  id: 'order',
  title: 'Who comes first?',
  paragraphs: [
    'Items stand in the order of the HTML. With `order`, you can change that in the CSS:',
    demo(sheet(`${LOOK} .c{order:-1}`), RUN),
    'Every item has the order `0` if you say nothing. Smaller numbers come first, and `-1` comes before all the others. `1` goes behind them. Items with the same number keep the order of the HTML.',
    'The number is **not** a place! `order: 3` doesn\'t mean "in third place", but "after everyone who has less".',
    'When is this useful? Most of all on small screens. On a computer, a picture stands on the right. On a phone it should come first, above the text. In the `@media`, one line is enough.',
    `**But be careful.** \`order\` only changes what you see. The Tab key still jumps in the order of the HTML, and a screen reader reads in this order. If the buttons say *Back, Next* and the Tab key goes to *Next* first, people get lost.`,
    'So this is the rule: **put the HTML into the order in which it makes sense to read.** Then use `order` only for things nobody clicks, like pictures and decoration. If you need it for buttons and links, the HTML is probably in the wrong order.',
    'The same goes for `row-reverse` and `column-reverse`.',
  ],
  sandboxCode: page(sheet(`${LOOK} .a{order:2} .b{order:1} .c{order:3}`), RUN),
  sandboxSnippets: [
    snippet('To the front', page(sheet(`${LOOK} .c{order:-1}`), RUN)),
    snippet('Press Tab', page(sheet('div{display:flex;gap:8px} .last{order:1}'), '<p>Click here, and then press Tab a few times.</p>\n<div>\n  <button class="last">I am the first in the HTML</button>\n  <button>Second</button>\n  <button>Third</button>\n</div>')),
    snippet('Picture on top', page(sheet('.story{display:flex;gap:16px} .story img{width:200px} @media (max-width:500px){.story{flex-direction:column} .story img{order:-1}}'), '<div class="story">\n  <p>On a phone, the picture stands above me. On a computer, on my right.</p>\n  <img src="beach.svg" alt="A beach with an umbrella">\n</div>')),
  ],
  readMore: MDN('Web/CSS/Guides/Flexible_box_layout/Ordering_items', 'MDN: Ordering flex items'),
  challenges: [
    styled('easy', 'To the front', {
      html: RUN, before: sheet(LOOK), after: sheet(`${LOOK} .c{order:-1}`),
      prompt: 'Cem has overtaken everyone. Move Cem (`.c`) to the very front, without changing the HTML.',
      hint: 'All others have the order `0`. So `-1` is enough.',
      tests: [['Cem comes first', style('.c', 'order', '-1')], ['The others keep their place', style('.a, .b', 'order', '0')], ['The HTML is the same', order('.a', '.b', '.c')]],
    }),
    styled('easy', 'To the back', {
      html: RUN, before: sheet(LOOK), after: sheet(`${LOOK} .a{order:1}`),
      prompt: 'Ann has lost a shoe. Move Ann (`.a`) behind the other two, with the order `1`.',
      hint: 'A rule for `.a`, with one line.',
      tests: [['Ann comes last', style('.a', 'order', '1')], ['The others keep their place', style('.b, .c', 'order', '0')], ['The HTML is the same', order('.a', '.b', '.c')]],
    }),
    task('easy', 'Better in the HTML', {
      prompt: 'These steps stand in the wrong order in the HTML, and somebody repaired it with `order`. A screen reader still reads them wrong. Put the HTML into the right order (`Open the box`, `Take out the cat`, `Close the box`), and remove the three rules with `order`.',
      starter: page(sheet('.steps{display:flex;flex-direction:column;gap:6px} .x{order:3} .y{order:1} .z{order:2}'), '<div class="steps">\n  <p class="x">Close the box</p>\n  <p class="y">Open the box</p>\n  <p class="z">Take out the cat</p>\n</div>'),
      hint: 'Move the lines in the HTML. The classes aren\'t needed any more, but they do no harm.',
      solution: page(sheet('.steps{display:flex;flex-direction:column;gap:6px}'), '<div class="steps">\n  <p>Open the box</p>\n  <p>Take out the cat</p>\n  <p>Close the box</p>\n</div>'),
      tests: [['First, the box is opened', text('.steps > p:nth-child(1)', 'Open the box')], ['Then, the cat comes out', text('.steps > p:nth-child(2)', 'Take out the cat')], ['At last, the box is closed', text('.steps > p:nth-child(3)', 'Close the box')], ['`order` is gone', codeHasNot('[\\s;{]order\\s*:')]],
    }),
    styled('medium', 'Picture first', {
      html: '<div class="story">\n  <div class="words">\n    <h2>Low tide</h2>\n    <p>The sea was away for lunch.</p>\n  </div>\n  <img src="beach.svg" alt="A beach with an umbrella">\n</div>', before: sheet('.story{display:flex;gap:16px} .words{flex:1} .story img{width:240px}'), after: sheet('.story{display:flex;gap:16px} .words{flex:1} .story img{width:240px} @media (max-width:500px){.story{flex-direction:column} .story img{order:-1;width:100%}}'),
      prompt: 'On a computer, this is right. On a phone (`max-width: 500px`), it should be a column, with the picture **above** the text and `100%` wide.',
      hint: 'In the `@media`: `flex-direction` for `.story`, and `order` and `width` for the picture.',
      tests: [['On a computer, they stand side by side', row('.story > *')], ['There, the text comes first', style('.story img', 'order', '0')], ['On a phone, it is a column', style('.story', 'flex-direction', 'column', PHONE)], ['The picture is on top', style('.story img', 'order', '-1', PHONE)], ['It is as wide as the page', style('.story img', 'width', '100%', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Same number, same order', {
      html: '<div class="queue">\n  <div class="person">Ida</div>\n  <div class="person vip">The queen</div>\n  <div class="person">Joe</div>\n  <div class="person vip">Her dog</div>\n  <div class="person late">Max</div>\n</div>', before: sheet('.queue{display:flex;flex-direction:column;gap:6px} .person{background-color:thistle;padding:10px}'), after: sheet('.queue{display:flex;flex-direction:column;gap:6px} .person{background-color:thistle;padding:10px} .vip{order:-1} .late{order:1}'),
      prompt: 'In this line, everyone with the class `vip` goes to the front (`-1`). Whoever is `late` goes to the back (`1`). Two rules are enough for all five.\n\nLook at the page: the queen still stands before her dog.',
      hint: 'Items with the same number keep the order of the HTML.',
      tests: [['Important people come first', style('.vip', 'order', '-1')], ['Late ones come last', style('.late', 'order', '1')], ['The rest stays', style('.person:not(.vip):not(.late)', 'order', '0')]],
    }),
    styled('medium', 'Left, right, left', {
      html: ['mountain:Two mountains with snow:Up:We walked up.', 'beach:A beach with an umbrella:Down:We rolled down.', 'pizza:A pizza:In:We ate.'].map((line) => line.split(':')).map(([file, alt, title, words]) => `<div class="part">\n  <img src="${file}.svg" alt="${alt}">\n  <div>\n    <h2>${title}</h2>\n    <p>${words}</p>\n  </div>\n</div>`).join('\n'), before: sheet('.part{display:flex;align-items:center;gap:20px} .part img{width:140px}'), after: sheet('.part{display:flex;align-items:center;gap:20px} .part img{width:140px} .part:nth-child(even) img{order:1}'),
      prompt: 'Many websites switch sides: picture on the left, then on the right, then on the left again. In every **even** part, let the picture stand behind the text.',
      hint: 'You need `:nth-child(even)` on `.part`, and then the picture in it.',
      tests: [['In the second part, the picture is on the right', style('.part:nth-of-type(2) img', 'order', '1')], ['In the others, on the left', style('.part:nth-of-type(odd) img', 'order', '0')], ['It works for every even part', codeHasNot('nth-(child|of-type)\\(\\s*2\\s*\\)')], ['Picture and text are still 20 pixels apart', style('.part', 'column-gap', '20px')]],
    }),
    styled('hard', 'Three columns, one phone', {
      html: '<div class="page">\n  <nav>Menu</nav>\n  <main>\n    <h1>Today</h1>\n    <p>A goose has bought the bakery.</p>\n  </main>\n  <aside>Ads</aside>\n</div>', after: sheet('.page{display:flex;gap:12px} nav{flex:0 0 120px;background-color:lightgray} main{flex:1} aside{flex:0 0 120px;background-color:khaki} @media (max-width:600px){.page{flex-direction:column} nav, aside{flex:none} aside{order:-1}}'),
      prompt: 'On a computer: the menu on the left, the news in the middle, the ads on the right. On a phone, all below each other, and the ads (of course) at the very top:\n\n- `.page`: a row with a gap of `12px`\n- `nav` and `aside` are always `120px` wide (`flex` with three values). The `nav` is `lightgray`, the `aside` `khaki`\n- `main` takes the rest\n- on a phone (`max-width: 600px`): a column. `nav` and `aside` get `flex: none`, and the `aside` moves to the front',
      hint: 'Without `flex: none`, the 120 pixels would be the height in the column.',
      tests: [['On a computer, three stand side by side', row('.page > *')], ['12 pixels between them', style('.page', 'column-gap', '12px')], ['Menu and ads are 120 pixels wide', style('nav, aside', 'flex', '0 0 120px')], ['The news takes the rest', style('main', 'flex-grow', '1')], ['The menu is gray', style('nav', 'background-color', 'lightgray')], ['The ads are yellow', style('aside', 'background-color', 'khaki')], ['On a phone, it is a column', style('.page', 'flex-direction', 'column', PHONE)], ['The ads are at the top', style('aside', 'order', '-1', PHONE)], ['Menu and ads aren\'t 120 pixels high there', style('nav, aside', 'flex-basis', 'auto', PHONE)], ['On a computer, the ads are last', style('aside', 'order', '0')]],
    }),
    task('hard', 'Repair the buttons', {
      prompt: 'The buttons look right, but the Tab key jumps from right to left, because of `row-reverse`. Repair it so that it looks exactly the same:\n\n- put the buttons into the HTML in the order `Back`, `Save`, `Next`\n- take away the `row-reverse`\n- before, they stood at the right side of the page. They still should',
      starter: page(sheet('.keys{display:flex;flex-direction:row-reverse;gap:8px} .keys button{padding:10px 16px}'), '<div class="keys">\n  <button>Next</button>\n  <button>Save</button>\n  <button>Back</button>\n</div>'),
      hint: 'In a normal row, `justify-content: end;` moves the items to the right.',
      solution: page(sheet('.keys{display:flex;justify-content:end;gap:8px} .keys button{padding:10px 16px}'), '<div class="keys">\n  <button>Back</button>\n  <button>Save</button>\n  <button>Next</button>\n</div>'),
      tests: [['`Back` is the first', text('.keys > button:nth-child(1)', 'Back')], ['Then comes `Save`', text('.keys > button:nth-child(2)', 'Save')], ['`Next` is the last', text('.keys > button:nth-child(3)', 'Next')], ['It is a normal row', style('.keys', 'flex-direction', 'row')], ['On the right side', style('.keys', 'justify-content', 'end')], ['The gap is as before', style('.keys', 'column-gap', '8px')], ['Nobody uses `order`', codeHasNot('[\\s;{]order\\s*:')]],
    }),
    styled('expert', 'The winners\' stand', {
      html: '<div class="stand">\n  <div class="step first">1<br>Ida</div>\n  <div class="step second">2<br>Omar</div>\n  <div class="step third">3<br>Lea</div>\n</div>', after: sheet('.stand{display:flex;align-items:end;gap:6px;height:220px} .step{flex:1;box-sizing:border-box;padding-top:12px;text-align:center;color:white} .first{height:200px;background-color:goldenrod} .second{height:150px;background-color:slategray;order:-1} .third{height:110px;background-color:sienna}'),
      prompt: 'The HTML has the right order: first, second, third. But on a winners\' stand, the first stands in the **middle** and the second on the left:\n\n- `.stand`: a row, `220px` high, everything at the bottom, gap `6px`\n- the steps share the space. They have a padding of `12px` at the top (inside of their height), and `white` centered text\n- `.first`: `200px` high, `goldenrod`. `.second`: `150px`, `slategray`. `.third`: `110px`, `sienna`\n- only **one** step needs an `order`',
      hint: 'If the second goes to the front, the first is in the middle by itself.',
      tests: [['The second stands on the left', style('.second', 'order', '-1')], ['The others need no order', style('.first, .third', 'order', '0')], ...on('.stand', { 'The stand is 220 pixels high': 'height: 220px', 'All stand on the ground': 'align-items: end', 'The gap is 6 pixels': 'column-gap: 6px' }), ...on('.step', { 'The steps share the space': 'flex-grow: 1', 'They have a padding on top': 'padding-top: 12px', 'Inside of their height': 'box-sizing: border-box', 'Their text is white': 'color: white', 'And centered': 'text-align: center' }), ...on('.first', { 'The first is the highest': 'height: 200px', 'It is golden': 'background-color: goldenrod' }), ...on('.second', { 'The second is lower': 'height: 150px', 'It is gray': 'background-color: slategray' }), ...on('.third', { 'The third is the lowest': 'height: 110px', 'It is brown': 'background-color: sienna' }), ['The HTML has the right order', order('.first', '.second', '.third')]],
    }),
    task('expert', 'A product', {
      prompt: 'Write a `section` with the class `product`, in an order that makes sense to **read**: first an `h2` (`Rubber boots`), then a `p` (`One for each foot.`), then the picture `logo.svg` with an `alt`, then a `button` (`Buy`).\n\nThe page shows it differently:\n\n- a column with everything in the middle of the width, a gap of `12px`, a padding of `20px`, on `lightyellow`\n- the picture stands at the very top, and is `100px` wide\n- heading and text have no margin\n- the button is as wide as the column, with a padding of `12px`',
      starter: page('', ''),
      hint: 'Only the picture gets an `order`. Nobody clicks on it, so this is fine.',
      solution: page(sheet('.product{display:flex;flex-direction:column;align-items:center;gap:12px;padding:20px;background-color:lightyellow} .product img{order:-1;width:100px} .product h2, .product p{margin:0} .product button{align-self:stretch;padding:12px}'), '<section class="product">\n  <h2>Rubber boots</h2>\n  <p>One for each foot.</p>\n  <img src="logo.svg" alt="A boot with a star">\n  <button>Buy</button>\n</section>'),
      tests: [['The heading comes first in the HTML', text('section.product > h2:first-child', 'Rubber boots')], ['Then the text', text('.product > h2 + p', 'One for each foot.')], ['Then the picture', count('.product > p + img[alt]:not([alt=""])', 1)], ['Then the button', text('.product > img + button', 'Buy')], ...on('.product', { 'It is a column': 'flex-direction: column', 'Everything is in the middle': 'align-items: center', 'The gap is 12 pixels': 'row-gap: 12px', 'The padding is right': 'padding: 20px', 'The background, too': 'background-color: lightyellow' }), ...on('.product img', { 'On the page, the picture is on top': 'order: -1', 'It is 100 pixels wide': 'width: 100px' }), ['Heading and text have no margin', style('.product h2, .product p', 'margin', '0px')], ...on('.product button', { 'The button is as wide as the column': 'align-self: stretch', 'It has room': 'padding: 12px', 'It keeps its place': 'order: 0' }), ['The text stands below the heading', column('.product > h2, .product > p')]],
    }),
  ],
  questions: [
    mc('Which `order` does an item have if you say nothing?', ['`0`', '`1`', 'Its place in the HTML', 'None'], 0, 'So `-1` comes before all, and `1` after all.', shows('<style>div { display: flex; }</style><div><p>a</p></div>', style('p', 'order', '0'))),
    mc('Two items have the same `order`. Which comes first?', ['The one that is first in the HTML', 'The wider one', 'The last one', 'Nobody knows'], 0, 'Within the same number, the HTML decides.'),
    mc('Only one item has an `order`, namely `3`. Where does it stand among six items?', ['At the very end', 'In third place', 'In front', 'In the middle'], 0, 'All the others have `0`, and that is less than 3.'),
    mc('What does `order` **not** change?', ['The way of the Tab key and of a screen reader', 'What you see', 'The place in the row', 'The place in a column'], 0, 'They follow the HTML.'),
    mc('For what is `order` a good idea?', ['A picture that should stand above the text on a phone', 'Buttons in the wrong order', 'A list of steps in the wrong order', 'A menu for the keyboard'], 0, 'Nobody clicks on the picture, and it makes sense in either place.'),
    mc('Your links stand in the wrong order. What do you do?', ['Change the order in the HTML', 'Use `order`', 'Use `row-reverse`', 'Make the links smaller'], 0, 'Then it is right for everyone.'),
    mc('What do `row-reverse` and `order` have in common?', ['Both change only what you see', 'Both change the HTML', 'Both need a `gap`', 'Both hide something'], 0, 'So the same care is needed.'),
    mc('The items have the orders 2, 1 and 3. Which one stands on the left?', ['The one with 1', 'The one with 2', 'The one with 3', 'None'], 0, 'The smallest number comes first.', shows(page(sheet('div{display:flex} .a{order:2} .b{order:1}'), '<div><p class="a">a</p><p class="b">b</p></div>'), style('.b', 'order', '1'))),
    qShort('Which `order` moves one item before all the others that have none? Write the number.', '-1', 'It is less than `0`.'),
  ],
})
