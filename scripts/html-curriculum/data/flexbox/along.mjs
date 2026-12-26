// Flexbox: Along the row. justify-content.
import { column, count, fits, gap, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { css, demo, inside, rule } from '../_css.mjs'

const BOX = rule('.box', 'background-color: orange', 'padding: 12px')
const THREE = inside('row', 'box', 'A', 'B', 'C')
const line = (value) => page(css(rule('.row', 'display: flex', `justify-content: ${value}`, 'background-color: whitesmoke'), BOX), THREE)

export default makeTopic({
  id: 'along',
  title: 'Along the row',
  paragraphs: [
    'In a row, there is often space left over at the end. `justify-content` decides where it goes. It works along the **main axis**, so in a row from left to right:',
    demo(css(rule('.row', 'display: flex', 'justify-content: center', 'background-color: whitesmoke'), BOX), THREE),
    '- `start`: all items at the beginning (this is what you get without it)\n- `center`: all in the middle\n- `end`: all at the end\n- `space-between`: the first at the very beginning, the last at the very end, and the same space between all of them\n- `space-around`: every item gets the same space on both sides\n- `space-evenly`: all the spaces are equal, at the edges as well',
    'The one you will need most is `space-between`: the logo on the left, the menu on the right.',
    'With `gap` you say how large the space **is at least**. If there is more room, `space-between` makes it larger. So use both together. Otherwise the items touch each other on a small screen.',
    'It only works if there **is** space left. If an item takes all of it, nothing moves.',
    'In a column, the main axis runs downward. So `justify-content: center` moves the items to the middle of the **height**, and for that the container has to be higher than its content.',
    'On other websites you will often see `flex-start` and `flex-end`. In a normal row they do the same as `start` and `end`.',
  ],
  sandboxCode: line('space-between'),
  sandboxSnippets: [
    snippet('Three kinds of space', page(css(rule('.row', 'display: flex', 'background-color: whitesmoke', 'margin-bottom: 12px'), rule('.between', 'justify-content: space-between'), rule('.around', 'justify-content: space-around'), rule('.evenly', 'justify-content: space-evenly'), BOX), ['between', 'around', 'evenly'].map((name) => THREE.replace('"row"', `"row ${name}"`)).join('\n'))),
    snippet('In a column', page(css(rule('.row', 'display: flex', 'flex-direction: column', 'justify-content: space-between', 'height: 260px', 'background-color: whitesmoke'), BOX), THREE)),
    snippet('Logo and menu', page(css(rule('header', 'display: flex', 'justify-content: space-between', 'gap: 16px', 'padding: 12px', 'background-color: lightyellow'), rule('nav', 'display: flex', 'gap: 12px')), '<header>\n  <strong>Owl Radio</strong>\n  <nav>\n    <a href="#">Live</a>\n    <a href="#">Shows</a>\n  </nav>\n</header>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/justify-content', 'MDN: justify-content'),
  challenges: [
    task('easy', 'In the middle', {
      prompt: 'Move the three boxes to the middle of the row.',
      starter: page(css(rule('.row', 'display: flex', 'background-color: whitesmoke'), BOX), THREE),
      hint: '`justify-content` with the value `center`.',
      solution: line('center').replace('  justify-content: center;\n  background-color: whitesmoke;', '  background-color: whitesmoke;\n  justify-content: center;'),
      tests: [['The boxes are in the middle', style('.row', 'justify-content', 'center')], ['They stand side by side', row('.box')]],
    }),
    task('easy', 'Left and right', {
      prompt: 'The name belongs on the left, the price on the right. Take the value that puts all the space between them.',
      starter: page(rule('.item', 'display: flex', 'padding: 12px', 'border-bottom: 1px dashed gray'), '<div class="item">\n  <span>Onion soup</span>\n  <span>$6</span>\n</div>\n<div class="item">\n  <span>Onion soup without onions</span>\n  <span>$7</span>\n</div>'),
      hint: 'The value is `space-between`.',
      solution: page(rule('.item', 'display: flex', 'padding: 12px', 'border-bottom: 1px dashed gray', 'justify-content: space-between'), '<div class="item">\n  <span>Onion soup</span>\n  <span>$6</span>\n</div>\n<div class="item">\n  <span>Onion soup without onions</span>\n  <span>$7</span>\n</div>'),
      tests: [['The space is between them', style('.item', 'justify-content', 'space-between')], ['Name and price stand side by side', row('.item:first-child span')], ['The line is still there', style('.item', 'border-bottom', '1px dashed gray')]],
    }),
    task('easy', 'To the end', {
      prompt: 'In a window, the buttons often stand at the bottom right. Move both to the end of the row (`end`), `10px` apart.',
      starter: page(rule('.buttons', 'display: flex'), '<p>Do you want to delete all your photos?</p>\n<div class="buttons">\n  <button>Better not</button>\n  <button>Delete</button>\n</div>'),
      hint: 'Two lines: `justify-content` and `gap`.',
      solution: page(rule('.buttons', 'display: flex', 'justify-content: end', 'gap: 10px'), '<p>Do you want to delete all your photos?</p>\n<div class="buttons">\n  <button>Better not</button>\n  <button>Delete</button>\n</div>'),
      tests: [['The buttons are at the end', style('.buttons', 'justify-content', 'end')], ['They are 10 pixels apart', gap('button', 10)]],
    }),
    task('medium', 'The top of the page', {
      prompt: 'Build the `header`: the name on the left and the menu on the right, with at least `20px` between them. It has a padding of `14px`, and the background `honeydew`.\n\nThe `nav` is a row as well, with a gap of `14px`.',
      starter: page('', '<header>\n  <strong>Moss Shop</strong>\n  <nav>\n    <a href="soft.html">Soft</a>\n    <a href="softer.html">Softer</a>\n  </nav>\n</header>'),
      hint: 'Two containers: the `header` with two items, and the `nav` with two links.',
      solution: page(css(rule('header', 'display: flex', 'justify-content: space-between', 'gap: 20px', 'padding: 14px', 'background-color: honeydew'), rule('nav', 'display: flex', 'gap: 14px')), '<header>\n  <strong>Moss Shop</strong>\n  <nav>\n    <a href="soft.html">Soft</a>\n    <a href="softer.html">Softer</a>\n  </nav>\n</header>'),
      tests: [['Name and menu stand side by side', row('header > *')], ['The space is between them', style('header', 'justify-content', 'space-between')], ['It is at least 20 pixels', style('header', 'column-gap', '20px')], ['The padding is right', style('header', 'padding', '14px')], ['The background, too', style('header', 'background-color', 'honeydew')], ['The links stand side by side', row('nav a')], ['They are 14 pixels apart', gap('nav a', 14)], ['It fits on a phone', fits(PHONE)]],
    }),
    task('medium', 'All spaces equal', {
      prompt: 'Four signs stand in a bar at the bottom of an app. All the spaces should be **equal**, at the edges as well. Take the right value.',
      starter: page(rule('.bar', 'display: flex', 'background-color: midnightblue', 'padding: 14px 0', 'font-size: 24px'), '<div class="bar">\n  <span>🏠</span>\n  <span>🔍</span>\n  <span>💬</span>\n  <span>👤</span>\n</div>'),
      hint: 'With `space-around`, the spaces at the edges are only half as large.',
      solution: page(rule('.bar', 'display: flex', 'justify-content: space-evenly', 'background-color: midnightblue', 'padding: 14px 0', 'font-size: 24px'), '<div class="bar">\n  <span>🏠</span>\n  <span>🔍</span>\n  <span>💬</span>\n  <span>👤</span>\n</div>'),
      tests: [['All the spaces are equal', style('.bar', 'justify-content', 'space-evenly')], ['The signs stand side by side', row('.bar span')]],
    }),
    task('medium', 'Down to the middle', {
      prompt: 'The greeting should stand in the middle of the height. The container is a column. Make it `300px` high, and move the items to the middle along its main axis.',
      starter: page(rule('.welcome', 'display: flex', 'flex-direction: column', 'background-color: thistle'), '<div class="welcome">\n  <h1>Good morning</h1>\n  <p>It is still dark outside.</p>\n</div>'),
      hint: 'In a column, `justify-content` works from top to bottom.',
      solution: page(rule('.welcome', 'display: flex', 'flex-direction: column', 'justify-content: center', 'height: 300px', 'background-color: thistle'), '<div class="welcome">\n  <h1>Good morning</h1>\n  <p>It is still dark outside.</p>\n</div>'),
      tests: [['The container is 300 pixels high', style('.welcome', 'height', '300px')], ['The items are in the middle', style('.welcome', 'justify-content', 'center')], ['They stand below each other', column('.welcome > *')]],
    }),
    task('hard', 'Back and next', {
      prompt: 'Below an article there are two links, `Back` and `Next`. On a computer, one stands on the left and the other on the right. On a phone (`max-width: 500px`), both stand in the **middle**. At least `16px` lie between them.\n\nEach link has a padding of `12px`, a border of `1px solid teal` and corners of `8px`.',
      starter: page('', '<nav>\n  <a href="1.html">Back</a>\n  <a href="3.html">Next</a>\n</nav>'),
      hint: 'Only `justify-content` changes in the `@media`.',
      solution: page(css(rule('nav', 'display: flex', 'justify-content: space-between', 'gap: 16px'), rule('nav a', 'padding: 12px', 'border: 1px solid teal', 'border-radius: 8px'), '@media (max-width: 500px) {\n  nav {\n    justify-content: center;\n  }\n}'), '<nav>\n  <a href="1.html">Back</a>\n  <a href="3.html">Next</a>\n</nav>'),
      tests: [['On a computer, the space is between them', style('nav', 'justify-content', 'space-between')], ['On a phone, both are in the middle', style('nav', 'justify-content', 'center', PHONE)], ['There, they are 16 pixels apart', gap('nav a', 16, PHONE)], ['They stand side by side', row('nav a', PHONE)], ['They have a border', style('nav a', 'border', '1px solid teal')], ['Their corners are round', style('nav a', 'border-radius', '8px')], ['Their padding is 12 pixels', style('nav a', 'padding', '12px')]],
    }),
    task('hard', 'A set of lights', {
      prompt: 'Draw a traffic light in the `div` with the class `light`:\n\n- it is a column, `80px` wide and `220px` high, `black`, with corners of `16px`\n- in it stand three `div` with the class `lamp`, round, `50px` wide and high: the first `red`, the second `gold`, the third `limegreen`\n- all the spaces in the height are equal (`space-evenly`), and the lamps are in the middle of the width: give them the margin `0 auto`',
      starter: page('', '<div class="light">\n</div>'),
      hint: 'Pick the lamps with `:first-child`, `:nth-child(2)` and `:last-child`, or give them classes of their own.',
      solution: page(css(rule('.light', 'display: flex', 'flex-direction: column', 'justify-content: space-evenly', 'width: 80px', 'height: 220px', 'background-color: black', 'border-radius: 16px'), rule('.lamp', 'width: 50px', 'height: 50px', 'margin: 0 auto', 'border-radius: 50%'), rule('.lamp:first-child', 'background-color: red'), rule('.lamp:nth-child(2)', 'background-color: gold'), rule('.lamp:last-child', 'background-color: limegreen')), '<div class="light">\n  <div class="lamp"></div>\n  <div class="lamp"></div>\n  <div class="lamp"></div>\n</div>'),
      tests: [['There are three lamps', count('.light > .lamp', 3)], ['They stand below each other', column('.lamp')], ['All the spaces are equal', style('.light', 'justify-content', 'space-evenly')], ['The light is 80 pixels wide', style('.light', 'width', '80px')], ['And 220 high', style('.light', 'height', '220px')], ['It is black', style('.light', 'background-color', 'black')], ['Its corners are round', style('.light', 'border-radius', '16px')], ['The lamps are 50 pixels wide', style('.lamp', 'width', '50px')], ['And 50 high', style('.lamp', 'height', '50px')], ['They are round', style('.lamp', 'border-radius', '50%')], ['The first is red', style('.lamp:nth-child(1)', 'background-color', 'red')], ['The second is gold', style('.lamp:nth-child(2)', 'background-color', 'gold')], ['The third is green', style('.lamp:nth-child(3)', 'background-color', 'limegreen')], ['They are in the middle', gap('.lamp', 18)]],
    }),
    task('expert', 'Five values, five rows', {
      prompt: 'Write the CSS so that each row shows what its name says:\n\n- every `.row` is a flex container with a gap of `6px`, the background `gainsboro`, and `10px` of space below\n- every `.box` is `44px` wide, `teal`, with `white` centered text and a padding of `8px 0`\n- `.middle`, `.end`, `.between`, `.around` and `.evenly` each get their value',
      starter: page('', ['middle', 'end', 'between', 'around', 'evenly'].map((name) => inside(`row ${name}`, 'box', '1', '2', '3')).join('\n')),
      hint: 'The two rules for `.row` and `.box` hold what is the same. The other five rules have one line each.',
      solution: page(css(rule('.row', 'display: flex', 'gap: 6px', 'background-color: gainsboro', 'margin-bottom: 10px'), rule('.box', 'width: 44px', 'background-color: teal', 'color: white', 'text-align: center', 'padding: 8px 0'), rule('.middle', 'justify-content: center'), rule('.end', 'justify-content: end'), rule('.between', 'justify-content: space-between'), rule('.around', 'justify-content: space-around'), rule('.evenly', 'justify-content: space-evenly')), ['middle', 'end', 'between', 'around', 'evenly'].map((name) => inside(`row ${name}`, 'box', '1', '2', '3')).join('\n')),
      tests: [['Every row is a container', style('.row', 'display', 'flex')], ['The gap is 6 pixels', style('.row', 'column-gap', '6px')], ['The rows are 10 pixels apart', gap('.row', 10)], ['Their background is right', style('.row', 'background-color', 'gainsboro')], ['The first is in the middle', style('.middle', 'justify-content', 'center')], ['The second is at the end', style('.end', 'justify-content', 'end')], ['The third has the space between', style('.between', 'justify-content', 'space-between')], ['The fourth has it around', style('.around', 'justify-content', 'space-around')], ['In the fifth, all spaces are equal', style('.evenly', 'justify-content', 'space-evenly')], ['The boxes are 44 pixels wide', style('.box', 'width', '44px')], ['They are teal', style('.box', 'background-color', 'teal')], ['Their text is white', style('.box', 'color', 'white')], ['It is centered', style('.box', 'text-align', 'center')], ['Their padding is right', style('.box', 'padding', '8px 0')]],
    }),
    task('expert', 'The bottom of the shop', {
      prompt: 'Write a `footer` with three parts, from left to right:\n\n- a `p` with `© Moss Shop`\n- a `nav` with two links: `Terms` (`terms.html`) and `Contact` (`contact.html`), `12px` apart\n- a `button` with `Up`\n\nThe space lies between the three parts, at least `16px`. The footer is `darkolivegreen`, the text and the links are `white`, and the padding is `20px`. The paragraph has no margin.\n\nOn a phone (`max-width: 500px`) the three parts stand below each other.',
      starter: page('', ''),
      hint: 'The `footer` has three children, and the `nav` is a container of its own.',
      solution: page(css(rule('footer', 'display: flex', 'justify-content: space-between', 'gap: 16px', 'padding: 20px', 'background-color: darkolivegreen', 'color: white'), rule('footer p', 'margin: 0'), rule('nav', 'display: flex', 'gap: 12px'), rule('nav a', 'color: white'), '@media (max-width: 500px) {\n  footer {\n    flex-direction: column;\n  }\n}'), '<footer>\n  <p>© Moss Shop</p>\n  <nav>\n    <a href="terms.html">Terms</a>\n    <a href="contact.html">Contact</a>\n  </nav>\n  <button>Up</button>\n</footer>'),
      tests: [['The name comes first', text('footer > p:first-child', '© Moss Shop')], ['Then the first link', text('footer > nav > a[href="terms.html"]', 'Terms')], ['And the second', text('footer > nav > a[href="contact.html"]', 'Contact')], ['The button comes last', text('footer > button:last-child', 'Up')], ['The parts stand side by side', row('footer > *')], ['The space is between them', style('footer', 'justify-content', 'space-between')], ['It is at least 16 pixels', style('footer', 'column-gap', '16px')], ['The links are 12 pixels apart', gap('nav a', 12)], ['The footer is green', style('footer', 'background-color', 'darkolivegreen')], ['Its text is white', style('footer p', 'color', 'white')], ['The links, too', style('nav a', 'color', 'white')], ['The padding is 20 pixels', style('footer', 'padding', '20px')], ['The paragraph has no margin', style('footer p', 'margin', '0px')], ['On a phone, they stand below each other', column('footer > *', PHONE)]],
    }),
  ],
  questions: [
    mc('What does `justify-content` decide?', ['Where the free space along the main axis goes', 'How large the items are', 'What color the space has', 'How many items there are'], 0, 'In a row, that is from left to right.'),
    mc('Logo on the left, menu on the right. Which value?', ['`space-between`', '`center`', '`space-evenly`', '`end`'], 0, 'All the space lies between the two.', shows('<style>div { display: flex; justify-content: space-between; }</style><div><b>a</b><i>b</i></div>', row('div > *'))),
    mc('What is the difference between `space-around` and `space-evenly`?', ['With `space-evenly`, the spaces at the edges are as large as the others', 'There is none', 'With `space-around`, there is no space at the edges', 'With `space-evenly`, the items get larger'], 0, 'With `space-around`, the edges have only half.'),
    mc('Why use `gap` together with `space-between`?', ['So that the items don\'t touch when it gets narrow', 'Because `space-between` needs it to work', 'So that the space has a color', 'To center the items'], 0, 'The `gap` is the smallest space there can be.'),
    mc('In a column, what does `justify-content: center` do?', ['It moves the items to the middle of the height', 'It moves them to the middle of the width', 'It centers the text', 'Nothing, ever'], 0, 'The main axis of a column runs downward.'),
    mc('You write `justify-content: center` in a column, and nothing moves. Why?', ['The container is only as high as its content', 'Columns can\'t be centered', 'The items need a color', '`center` is only for text'], 0, 'Without free space, there is nothing to share out. Give it a height.'),
    mc('Where do the items stand if you say nothing?', ['At the beginning', 'In the middle', 'At the end', 'Spread over the row'], 0, 'The space is left over at the end.'),
    mc('There are only two items in a row with `space-between`. Where do they stand?', ['One at each end', 'Both in the middle', 'Both on the left', 'Below each other'], 0, 'With one item alone, it stands at the beginning.'),
    qShort('Which value of `justify-content` puts all the space between the items, and none at the edges?', 'space-between', 'The first and the last item touch the edges.', shows('<style>div { display: flex; justify-content: space-between; }</style><div>a</div>', style('div', 'justify-content', 'space-between'))),
  ],
})
