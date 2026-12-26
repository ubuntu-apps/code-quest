// Flexbox: Share the space. flex: 1, flex-grow and equal or unequal shares.
import { column, count, fits, gap, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { css, demo, inside, rule } from '../_css.mjs'

const LOOK = rule('.box', 'background-color: mediumaquamarine', 'padding: 12px')
const SEARCH = '<div class="search">\n  <input type="text" aria-label="Search">\n  <button>Go</button>\n</div>'

export default makeTopic({
  id: 'sharing',
  title: 'Share the space',
  paragraphs: [
    'So far, the free space lay around the items. But they can also **take** it. An item with `flex: 1` grows until nothing is left:',
    demo(css(rule('.row', 'display: flex', 'gap: 8px'), LOOK, rule('.wide', 'flex: 1')), '<div class="row">\n  <div class="box">Small</div>\n  <div class="box wide">I take the rest</div>\n  <div class="box">Small</div>\n</div>'),
    'Watch out: `flex` stands on the **item**, not on the container.',
    'If **all** items have `flex: 1`, they share the space, and all are equally wide. That works for three boxes just as well as for seven, and you never have to work out percentages.',
    `The number is a **share**. With \`flex: 2\` beside \`flex: 1\`, one gets two parts and the other one part, so two thirds and one third:\n\n${demo(css(rule('.row', 'display: flex'), LOOK, rule('.a', 'flex: 2', 'background-color: gold'), rule('.b', 'flex: 1')), '<div class="row">\n  <div class="box a">Two parts</div>\n  <div class="box b">One part</div>\n</div>')}`,
    'There is also `flex-grow: 1`. The difference: with `flex: 1`, the items start from nothing and share **all** of the width. With `flex-grow: 1`, each first gets what its content needs, and only the **rest** is shared. So a long word makes its item wider.',
    '- equal columns: `flex: 1` for all\n- one that fills the rest: `flex: 1` for this one only\n- grow, but respect the content: `flex-grow: 1`',
    'In a column, all of this works for the height.',
  ],
  sandboxCode: page(css(rule('.row', 'display: flex', 'gap: 8px'), LOOK, rule('.a', 'flex: 2'), rule('.b', 'flex: 1'), rule('.c', 'flex: 1')), '<div class="row">\n  <div class="box a">2</div>\n  <div class="box b">1</div>\n  <div class="box c">1</div>\n</div>'),
  sandboxSnippets: [
    snippet('flex or flex-grow?', page(css(rule('.row', 'display: flex', 'gap: 8px', 'margin-bottom: 12px'), LOOK, rule('.equal .box', 'flex: 1'), rule('.rest .box', 'flex-grow: 1')), '<div class="row equal">\n  <div class="box">I</div>\n  <div class="box">Marmalade</div>\n</div>\n<div class="row rest">\n  <div class="box">I</div>\n  <div class="box">Marmalade</div>\n</div>')),
    snippet('A search field', page(css(rule('.search', 'display: flex', 'gap: 8px'), rule('input', 'flex: 1', 'min-width: 0', 'padding: 10px')), SEARCH)),
    snippet('In a column', page(css(rule('.row', 'display: flex', 'flex-direction: column', 'height: 300px'), LOOK, rule('.wide', 'flex: 1', 'background-color: gold')), '<div class="row">\n  <div class="box">Top</div>\n  <div class="box wide">I take the rest</div>\n  <div class="box">Bottom</div>\n</div>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/flex', 'MDN: flex'),
  challenges: [
    task('easy', 'Equal parts', {
      prompt: 'Let the three boxes fill the whole row and be equally wide.',
      starter: page(css(rule('.row', 'display: flex', 'gap: 8px'), LOOK), inside('row', 'box', 'Yes', 'No', 'I have to ask my mom')),
      hint: 'The line belongs to `.box`: `flex: 1;`.',
      solution: page(css(rule('.row', 'display: flex', 'gap: 8px'), rule('.box', 'background-color: mediumaquamarine', 'padding: 12px', 'flex: 1')), inside('row', 'box', 'Yes', 'No', 'I have to ask my mom')),
      tests: [['All boxes have the same share', style('.box', 'flex', '1')], ['They stand side by side', row('.box')], ['They are 8 pixels apart', gap('.box', 8)]],
    }),
    task('easy', 'Take the rest', {
      prompt: 'The search field should fill the row up to the button.',
      starter: page(css(rule('.search', 'display: flex', 'gap: 8px'), rule('input', 'min-width: 0', 'padding: 10px')), SEARCH),
      hint: 'Only the `input` gets `flex: 1`.',
      solution: page(css(rule('.search', 'display: flex', 'gap: 8px'), rule('input', 'min-width: 0', 'padding: 10px', 'flex: 1')), SEARCH),
      tests: [['The field takes the rest', style('input', 'flex-grow', '1')], ['The button doesn\'t', style('button', 'flex-grow', '0')], ['They stand side by side', row('.search > *')]],
    }),
    task('easy', 'Two thirds, one third', {
      prompt: 'The text should get **two** parts of the width, and the tip **one** part.',
      starter: page(css(rule('.page', 'display: flex', 'gap: 16px'), rule('.text', 'background-color: whitesmoke'), rule('.tip', 'background-color: lightyellow')), '<div class="page">\n  <div class="text">Whales sing, and nobody knows whether it is any good.</div>\n  <div class="tip">Whales can\'t read this.</div>\n</div>'),
      hint: '`flex: 2;` for one, `flex: 1;` for the other.',
      solution: page(css(rule('.page', 'display: flex', 'gap: 16px'), rule('.text', 'background-color: whitesmoke', 'flex: 2'), rule('.tip', 'background-color: lightyellow', 'flex: 1')), '<div class="page">\n  <div class="text">Whales sing, and nobody knows whether it is any good.</div>\n  <div class="tip">Whales can\'t read this.</div>\n</div>'),
      tests: [['The text gets two parts', style('.text', 'flex', '2')], ['The tip gets one', style('.tip', 'flex', '1')], ['They stand side by side', row('.page > *')]],
    }),
    task('medium', 'On the wrong box', {
      prompt: 'The menu should have three equally wide links. Somebody knew about `flex: 1`, but wrote it in the wrong place. Repair it, and center the text of the links.',
      starter: page(css(rule('nav', 'display: flex', 'gap: 4px', 'flex: 1'), rule('nav a', 'background-color: lavender', 'padding: 12px 0')), '<nav>\n  <a href="a.html">Day</a>\n  <a href="b.html">Week</a>\n  <a href="c.html">Until I am 90</a>\n</nav>'),
      hint: 'The links are the items. The `nav` is only the container.',
      solution: page(css(rule('nav', 'display: flex', 'gap: 4px'), rule('nav a', 'background-color: lavender', 'padding: 12px 0', 'flex: 1', 'text-align: center')), '<nav>\n  <a href="a.html">Day</a>\n  <a href="b.html">Week</a>\n  <a href="c.html">Until I am 90</a>\n</nav>'),
      tests: [['The links share the space', style('nav a', 'flex', '1')], ['The `nav` has no share', style('nav', 'flex-grow', '0')], ['The text is centered', style('nav a', 'text-align', 'center')], ['The links stand side by side', row('nav a', PHONE)]],
    }),
    task('medium', 'Name, dots, price', {
      prompt: 'In old menus, dots lead from the dish to the price. There is an empty `span` with the class `dots` between them. Let it take all the space, and give it a line below of `2px dotted gray`. The parts are `6px` apart.',
      starter: page(rule('.dish', 'display: flex'), ['Fish soup:$8', 'Soup without fish:$8', 'Fish without soup:$11'].map((line) => line.split(':')).map(([name, price]) => `<div class="dish">\n  <span>${name}</span>\n  <span class="dots"></span>\n  <span>${price}</span>\n</div>`).join('\n')),
      hint: 'Two lines for `.dots`, and one for `.dish`.',
      solution: page(css(rule('.dish', 'display: flex', 'gap: 6px'), rule('.dots', 'flex: 1', 'border-bottom: 2px dotted gray')), ['Fish soup:$8', 'Soup without fish:$8', 'Fish without soup:$11'].map((line) => line.split(':')).map(([name, price]) => `<div class="dish">\n  <span>${name}</span>\n  <span class="dots"></span>\n  <span>${price}</span>\n</div>`).join('\n')),
      tests: [['The dots take the space', style('.dots', 'flex-grow', '1')], ['They are dotted', style('.dots', 'border-bottom', '2px dotted gray')], ['The parts are 6 pixels apart', gap('.dish:first-child > *', 6)], ['Name and price have no share', style('.dish > :not(.dots)', 'flex-grow', '0')]],
    }),
    task('medium', 'Respect the content', {
      prompt: 'These filters should fill the row, but a long word needs more room than a short one. So don\'t make them equally wide: let each grow by the same amount **beyond** its content.',
      starter: page(css(rule('.filters', 'display: flex', 'gap: 6px'), rule('.filter', 'background-color: peachpuff', 'padding: 10px', 'text-align: center')), inside('filters', 'filter', 'All', 'Vegetarian', 'Hot')),
      hint: 'Not `flex: 1`, but `flex-grow: 1`.',
      solution: page(css(rule('.filters', 'display: flex', 'gap: 6px'), rule('.filter', 'background-color: peachpuff', 'padding: 10px', 'text-align: center', 'flex-grow: 1')), inside('filters', 'filter', 'All', 'Vegetarian', 'Hot')),
      tests: [['They grow', style('.filter', 'flex-grow', '1')], ['They start with their content', style('.filter', 'flex-basis', 'auto')], ['They stand side by side', row('.filter')]],
    }),
    task('hard', 'How far are we?', {
      prompt: 'A bar shows three parts of a trip, by train, by bus and on foot. The widths should have the shares `5`, `2` and `1`:\n\n- `.trip`: a row, `40px` high, with corners of `20px` that cut whatever sticks out\n- `.train` is `steelblue`, `.bus` `goldenrod`, and `.foot` `yellowgreen`\n- in every part, the sign stands exactly in the middle',
      starter: page('', '<div class="trip">\n  <div class="part train">🚆</div>\n  <div class="part bus">🚌</div>\n  <div class="part foot">🥾</div>\n</div>'),
      hint: 'Every `.part` is an item of `.trip`, and a container for its sign.',
      solution: page(css(rule('.trip', 'display: flex', 'height: 40px', 'border-radius: 20px', 'overflow: hidden'), rule('.part', 'display: flex', 'justify-content: center', 'align-items: center'), rule('.train', 'flex: 5', 'background-color: steelblue'), rule('.bus', 'flex: 2', 'background-color: goldenrod'), rule('.foot', 'flex: 1', 'background-color: yellowgreen')), '<div class="trip">\n  <div class="part train">🚆</div>\n  <div class="part bus">🚌</div>\n  <div class="part foot">🥾</div>\n</div>'),
      tests: [['The parts stand side by side', row('.part')], ['The bar is 40 pixels high', style('.trip', 'height', '40px')], ['Its corners are round', style('.trip', 'border-radius', '20px')], ['They cut what sticks out', style('.trip', 'overflow-x', 'hidden')], ['The train gets 5 parts', style('.train', 'flex', '5')], ['The bus gets 2', style('.bus', 'flex', '2')], ['The walk gets 1', style('.foot', 'flex', '1')], ['The train is blue', style('.train', 'background-color', 'steelblue')], ['The bus is yellow', style('.bus', 'background-color', 'goldenrod')], ['The walk is green', style('.foot', 'background-color', 'yellowgreen')], ['The signs are in the middle of the width', style('.part', 'justify-content', 'center')], ['And of the height', style('.part', 'align-items', 'center')]],
    }),
    task('hard', 'Logo exactly in the middle', {
      prompt: 'With `space-between`, the logo in the middle moves when the left and the right part have different widths. There is a trick: the left and the right part get **the same share**.\n\n- the `header` is a row, everything at the same height in the middle\n- `.left` and `.right` have `flex: 1`\n- the content of `.right` stands at its end. For that, make it a flex container, too',
      starter: page(rule('header', 'padding: 12px', 'background-color: mistyrose'), '<header>\n  <div class="left">\n    <button>Back to all the songs</button>\n  </div>\n  <strong>♫</strong>\n  <div class="right">\n    <button>?</button>\n  </div>\n</header>'),
      hint: '`.left` and `.right` share the rule with `flex: 1`. Only `.right` has `display: flex` and `justify-content: end`.',
      solution: page(css(rule('header', 'padding: 12px', 'background-color: mistyrose', 'display: flex', 'align-items: center'), rule('.left, .right', 'flex: 1'), rule('.right', 'display: flex', 'justify-content: end')), '<header>\n  <div class="left">\n    <button>Back to all the songs</button>\n  </div>\n  <strong>♫</strong>\n  <div class="right">\n    <button>?</button>\n  </div>\n</header>'),
      tests: [['The three parts stand side by side', row('header > *')], ['They are at the same height', style('header', 'align-items', 'center')], ['Left and right get the same share', style('.left, .right', 'flex', '1')], ['The logo gets none', style('header strong', 'flex-grow', '0')], ['The right part is a container', style('.right', 'display', 'flex')], ['Its button is at the end', style('.right', 'justify-content', 'end')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A page with a side menu', {
      prompt: 'Build a page with a menu on the side:\n\n- `body` has no margin\n- `.page` is a row, and at least as high as the window\n- the `nav` is always `200px` wide: `flex: 0 0 200px` means don\'t grow, don\'t shrink, 200 pixels. It is `darkslategray`, with a padding of `16px`. Its links are a column with a gap of `12px`, and `white`\n- `main` takes the rest, with a padding of `16px`\n- on a phone (`max-width: 600px`), `.page` becomes a column. There, the `nav` gets `flex: none` and is a row',
      starter: page('', '<div class="page">\n  <nav>\n    <a href="in.html">Inbox</a>\n    <a href="sent.html">Sent</a>\n    <a href="regret.html">Regretted</a>\n  </nav>\n  <main>\n    <h1>Inbox</h1>\n    <p>Nothing new. Enjoy it.</p>\n  </main>\n</div>'),
      hint: 'In a column, the 200 pixels of `flex: 0 0 200px` would be the height. That is why the phone needs `flex: none`.',
      solution: page(css('* {\n  box-sizing: border-box;\n}', rule('body', 'margin: 0'), rule('.page', 'display: flex', 'min-height: 100vh'), rule('nav', 'flex: 0 0 200px', 'display: flex', 'flex-direction: column', 'gap: 12px', 'padding: 16px', 'background-color: darkslategray'), rule('nav a', 'color: white'), rule('main', 'flex: 1', 'padding: 16px'), '@media (max-width: 600px) {\n  .page {\n    flex-direction: column;\n  }\n\n  nav {\n    flex: none;\n    flex-direction: row;\n  }\n}'), '<div class="page">\n  <nav>\n    <a href="in.html">Inbox</a>\n    <a href="sent.html">Sent</a>\n    <a href="regret.html">Regretted</a>\n  </nav>\n  <main>\n    <h1>Inbox</h1>\n    <p>Nothing new. Enjoy it.</p>\n  </main>\n</div>'),
      tests: [['The page has no margin', style('body', 'margin', '0px')], ['Menu and text stand side by side', row('.page > *')], ['The page is as high as the window', style('.page', 'min-height', '100vh')], ['The menu is always 200 pixels wide', style('nav', 'flex', '0 0 200px')], ['Its links stand below each other', column('nav a')], ['They are 12 pixels apart', gap('nav a', 12)], ['It is dark', style('nav', 'background-color', 'darkslategray')], ['Its links are white', style('nav a', 'color', 'white')], ['Both parts have a padding', style('nav, main', 'padding', '16px')], ['The text takes the rest', style('main', 'flex-grow', '1')], ['On a phone, the menu is on top', column('.page > *', PHONE)], ['Its links stand side by side', row('nav a', PHONE)], ['It isn\'t 200 pixels high there', style('nav', 'flex-basis', 'auto', PHONE)]],
    }),
    task('expert', 'Write a message', {
      prompt: 'Write the bottom of a chat from nothing, in a `div` with the class `write`:\n\n- a `button` with the text `+` and the `aria-label` `Add a photo`\n- an `input` with the type `text` and the `aria-label` `Message`\n- a `button` with the text `Send`\n\nThe bar is a row with a gap of `8px`, everything at the same height in the middle, with a padding of `10px` on `gainsboro`. The field takes the rest. It has a padding of `12px`, no border, corners of `99px`, and `min-width: 0`, so that it can get narrower than the browser wants.',
      starter: page('', ''),
      hint: 'An `input` has no closing tag.',
      solution: page(css(rule('.write', 'display: flex', 'align-items: center', 'gap: 8px', 'padding: 10px', 'background-color: gainsboro'), rule('input', 'flex: 1', 'min-width: 0', 'padding: 12px', 'border: 0', 'border-radius: 99px')), '<div class="write">\n  <button aria-label="Add a photo">+</button>\n  <input type="text" aria-label="Message">\n  <button>Send</button>\n</div>'),
      tests: [['The first button is right', text('.write > button[aria-label="Add a photo"]:first-child', '+')], ['The field is in the middle', count('.write > button + input[type="text"][aria-label="Message"]', 1)], ['The last button is right', text('.write > input + button', 'Send')], ['They stand side by side', row('.write > *', PHONE)], ['They are 8 pixels apart', gap('.write > *', 8)], ['At the same height', style('.write', 'align-items', 'center')], ['The bar has its padding', style('.write', 'padding', '10px')], ['And its background', style('.write', 'background-color', 'gainsboro')], ['The field takes the rest', style('input', 'flex-grow', '1')], ['It can get narrow', style('input', 'min-width', '0px')], ['It has room', style('input', 'padding', '12px')], ['It has no border', style('input', 'border-top-width', '0px')], ['It is round', style('input', 'border-radius', '99px')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What does `flex: 1` on **one** item do?', ['It takes all the free space', 'It gets 1 pixel wide', 'It moves to the first place', 'It disappears'], 0, 'The others keep their own width.'),
    mc('All four items have `flex: 1`. How wide is each?', ['A quarter of the row', 'As wide as its text', '1 pixel', 'Half of the row'], 0, 'They share everything equally (minus the gaps).', shows('<style>div { display: flex; width: 400px; } p { flex: 1; }</style><div><p>a</p><p>b</p><p>c</p><p>d</p></div>', style('p', 'flex', '1'))),
    mc('Item A has `flex: 3`, and item B has `flex: 1`. How much does A get?', ['Three quarters', 'One third', 'Three pixels', 'Half'], 0, 'There are four parts, and A gets three of them.'),
    mc('Where does `flex: 1` belong?', ['On the item', 'On the container', 'On `body`', 'In the HTML'], 0, '`display: flex` is for the container, `flex: 1` for its children.'),
    mc('What is different with `flex-grow: 1` instead of `flex: 1`?', ['Only the space that the content leaves over is shared', 'The items can\'t grow', 'The items stand below each other', 'Only the first item grows'], 0, 'So a long word makes its item wider.'),
    mc('What does `flex: 0 0 200px` mean?', ['Don\'t grow, don\'t shrink, 200 pixels', 'Between 0 and 200 pixels', 'Three items with 200 pixels', 'Nothing, it is a mistake'], 0, 'Good for a menu on the side.', shows('<style>div { display: flex; } p { flex: 0 0 200px; }</style><div><p>a</p></div>', style('p', 'width', '200px'))),
    mc('In a column, what does `flex: 1` share?', ['The height', 'The width', 'The text', 'The margin'], 0, 'It always works along the main axis.'),
    mc('Why not write `width: 33%` for three equal columns?', ['With a `gap`, they would be too wide, and with a fourth you would have to change it', 'Percent isn\'t allowed there', 'It would be too slow', 'It is only for pictures'], 0, '`flex: 1` works that out by itself.'),
    qShort('A single item should take all the free space with `… : 1;`. Which short property stands before the colon?', 'flex', '`flex: 1;` On the item, not on the container.'),
  ],
})
