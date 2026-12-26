// Flexbox: Across the row. align-items, and the perfect middle.
import { column, count, fits, gap, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { css, demo, rule } from '../_css.mjs'

const SIZES = '<div class="row">\n  <div class="small">small</div>\n  <div class="large">large</div>\n  <div class="small">small</div>\n</div>'
const LOOK = css(rule('.small', 'background-color: gold', 'padding: 8px'), rule('.large', 'background-color: tomato', 'padding: 40px 8px'))

export default makeTopic({
  id: 'across',
  title: 'Across the row',
  paragraphs: [
    'A picture and a short text stand side by side, and the text sticks to the top. That looks wrong, and `align-items` repairs it. It works along the **cross axis**, so in a row from top to bottom:',
    demo(css(rule('.row', 'display: flex', 'align-items: center', 'gap: 8px'), LOOK), SIZES),
    '- `stretch`: all items are as high as the highest one (this is what you get without it)\n- `start`: all at the top\n- `center`: all in the middle\n- `end`: all at the bottom\n- `baseline`: the text of all items stands on the same line, no matter how large it is',
    '`stretch` is great for cards, because they are equally high by themselves. But a picture gets squashed by it! So with pictures, you nearly always want `center` or `start`.',
    `**The perfect middle.** For twenty years, people asked how to center something in both directions. Now it takes three lines:\n\n${demo(rule('.box', 'display: flex', 'justify-content: center', 'align-items: center', 'height: 160px', 'background-color: lightblue'), '<div class="box">\n  <strong>Exactly here</strong>\n</div>')}`,
    'Along the main axis: `justify-content`. Across it: `align-items`. In a column, both turn with it. There, `align-items: center` moves the items to the middle of the **width**.',
    'In a column, `stretch` means that every item is as wide as the column. That is why a button is suddenly so wide. With `align-items: start`, it keeps its own width.',
  ],
  sandboxCode: page(css(rule('.row', 'display: flex', 'align-items: center', 'gap: 8px', 'background-color: whitesmoke'), LOOK), SIZES),
  sandboxSnippets: [
    snippet('Large and small text', page(css(rule('.price', 'display: flex', 'align-items: baseline', 'gap: 6px'), rule('.number', 'font-size: 60px')), '<div class="price">\n  <span>only</span>\n  <span class="number">9</span>\n  <span>dollars</span>\n</div>')),
    snippet('Wide buttons, small buttons', page(css(rule('div', 'display: flex', 'flex-direction: column', 'gap: 8px', 'margin-bottom: 20px'), rule('.own', 'align-items: start')), '<div>\n  <button>Stretched</button>\n  <button>Me, too</button>\n</div>\n<div class="own">\n  <button>As wide as I am</button>\n  <button>Me, too</button>\n</div>')),
    snippet('The poor cat', page(css(rule('div', 'display: flex', 'gap: 12px', 'margin-bottom: 16px'), rule('.good', 'align-items: center'), rule('img', 'width: 80px')), '<div>\n  <img src="cat.svg" alt="A stretched cat">\n  <p>Without align-items, I get as high as this text, and the text is long, very long, so long that it needs many lines.</p>\n</div>\n<div class="good">\n  <img src="cat.svg" alt="A cat">\n  <p>With it, I keep my shape, although this text is just as long and also needs a lot of lines, one more, and another one.</p>\n</div>')),
  ],
  readMore: MDN('Web/CSS/Guides/Flexible_box_layout/Aligning_items', 'MDN: Aligning items in a flex container'),
  challenges: [
    task('easy', 'Picture and name', {
      prompt: 'The name sticks to the top. Move picture and name to the same height, in the middle.',
      starter: page(css(rule('.person', 'display: flex', 'gap: 12px'), rule('img', 'width: 70px', 'height: 70px', 'border-radius: 50%')), '<div class="person">\n  <img src="cat.svg" alt="Olga the cat">\n  <strong>Olga, head of naps</strong>\n</div>'),
      hint: '`align-items` with the value `center`, on the container.',
      solution: page(css(rule('.person', 'display: flex', 'gap: 12px', 'align-items: center'), rule('img', 'width: 70px', 'height: 70px', 'border-radius: 50%')), '<div class="person">\n  <img src="cat.svg" alt="Olga the cat">\n  <strong>Olga, head of naps</strong>\n</div>'),
      tests: [['Both are at the same height', style('.person', 'align-items', 'center')], ['They stand side by side', row('.person > *')], ['They are 12 pixels apart', gap('.person > *', 12)]],
    }),
    task('easy', 'On the floor', {
      prompt: 'The three plants hang from the ceiling. Put them on the floor (`end`).',
      starter: page(css(rule('.shelf', 'display: flex', 'gap: 10px', 'height: 200px', 'border-bottom: 6px solid saddlebrown'), rule('.plant', 'width: 40px', 'background-color: seagreen'), rule('.a', 'height: 60px'), rule('.b', 'height: 150px'), rule('.c', 'height: 100px'), rule('.shelf', 'align-items: start')), '<div class="shelf">\n  <div class="plant a"></div>\n  <div class="plant b"></div>\n  <div class="plant c"></div>\n</div>'),
      hint: 'The last rule says `start`. Change this word.',
      solution: page(css(rule('.shelf', 'display: flex', 'gap: 10px', 'height: 200px', 'border-bottom: 6px solid saddlebrown'), rule('.plant', 'width: 40px', 'background-color: seagreen'), rule('.a', 'height: 60px'), rule('.b', 'height: 150px'), rule('.c', 'height: 100px'), rule('.shelf', 'align-items: end')), '<div class="shelf">\n  <div class="plant a"></div>\n  <div class="plant b"></div>\n  <div class="plant c"></div>\n</div>'),
      tests: [['The plants stand on the floor', style('.shelf', 'align-items', 'end')], ['They stand side by side', row('.plant')], ['The shelf is as high as before', style('.shelf', 'height', '200px')]],
    }),
    task('easy', 'Exactly in the middle', {
      prompt: 'Put the word into the middle of the blue box, in **both** directions.',
      starter: page(rule('.sky', 'height: 220px', 'background-color: lightskyblue'), '<div class="sky">\n  <strong>Balloon</strong>\n</div>'),
      hint: 'Three lines: `display`, `justify-content` and `align-items`.',
      solution: page(rule('.sky', 'height: 220px', 'background-color: lightskyblue', 'display: flex', 'justify-content: center', 'align-items: center'), '<div class="sky">\n  <strong>Balloon</strong>\n</div>'),
      tests: [['The box is a flex container', style('.sky', 'display', 'flex')], ['The word is in the middle of the width', style('.sky', 'justify-content', 'center')], ['And of the height', style('.sky', 'align-items', 'center')]],
    }),
    task('medium', 'On one line', {
      prompt: 'The large number and the small words should stand on the same line, as if someone wrote them on ruled paper. Take the right value for `align-items`, and a gap of `8px`.',
      starter: page(css(rule('.price', 'display: flex'), rule('.number', 'font-size: 56px', 'font-weight: 700')), '<p class="price">\n  <span>from</span>\n  <span class="number">$12</span>\n  <span>a month</span>\n</p>'),
      hint: 'The line on which letters stand is called the `baseline`.',
      solution: page(css(rule('.price', 'display: flex', 'align-items: baseline', 'gap: 8px'), rule('.number', 'font-size: 56px', 'font-weight: 700')), '<p class="price">\n  <span>from</span>\n  <span class="number">$12</span>\n  <span>a month</span>\n</p>'),
      tests: [['All the words stand on one line', style('.price', 'align-items', 'baseline')], ['They are 8 pixels apart', gap('.price span', 8)], ['The number is still large', style('.number', 'font-size', '56px')]],
    }),
    task('medium', 'Buttons with their own width', {
      prompt: 'In this column, the buttons are as wide as the page. Let each be only as wide as its text, on the left side (`start`). They are `10px` apart.',
      starter: page(rule('.menu', 'display: flex', 'flex-direction: column'), '<div class="menu">\n  <button>New game</button>\n  <button>Continue the old one</button>\n  <button>Quit</button>\n</div>'),
      hint: 'In a column, `align-items` works from left to right.',
      solution: page(rule('.menu', 'display: flex', 'flex-direction: column', 'align-items: start', 'gap: 10px'), '<div class="menu">\n  <button>New game</button>\n  <button>Continue the old one</button>\n  <button>Quit</button>\n</div>'),
      tests: [['The buttons keep their width', style('.menu', 'align-items', 'start')], ['They stand below each other', column('button')], ['They are 10 pixels apart', gap('button', 10)]],
    }),
    task('medium', 'Straighten the header', {
      prompt: 'Logo, name and button have different heights. Put all three at the same height in the middle, `12px` apart. The logo is `44px` wide.\n\nThe heading has large margins that would disturb this. Take them away.',
      starter: page('', '<header>\n  <img src="logo.svg" alt="Our logo">\n  <h1>Kite Club</h1>\n  <button>Join</button>\n</header>'),
      hint: 'Three rules: `header`, `header img` and `h1`.',
      solution: page(css(rule('header', 'display: flex', 'align-items: center', 'gap: 12px'), rule('header img', 'width: 44px'), rule('h1', 'margin: 0')), '<header>\n  <img src="logo.svg" alt="Our logo">\n  <h1>Kite Club</h1>\n  <button>Join</button>\n</header>'),
      tests: [['All three stand side by side', row('header > *')], ['They are at the same height', style('header', 'align-items', 'center')], ['They are 12 pixels apart', gap('header > *', 12)], ['The logo is 44 pixels wide', style('header img', 'width', '44px')], ['The heading has no margin', style('h1', 'margin', '0px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'The first screen', {
      prompt: 'Build the start of a website that fills the whole window:\n\n- `.start` is at least as high as the window (`100vh`), a column, with its content in the middle in both directions, `darkslateblue` with `white` text, and centered text\n- the parts are `16px` apart. The heading and the paragraph have no margin\n- the link has a padding of `14px 24px`, the background `gold`, `black` text, no line, and corners of `99px`\n- the page has no margin',
      starter: page('', '<div class="start">\n  <h1>Sleep outside</h1>\n  <p>We rent tents to people who should know better.</p>\n  <a href="tents.html">See the tents</a>\n</div>'),
      hint: 'In a column, `justify-content` is for the height, and `align-items` for the width.',
      solution: page(css(rule('body', 'margin: 0'), rule('.start', 'min-height: 100vh', 'display: flex', 'flex-direction: column', 'justify-content: center', 'align-items: center', 'gap: 16px', 'text-align: center', 'background-color: darkslateblue', 'color: white'), rule('h1, p', 'margin: 0'), rule('a', 'padding: 14px 24px', 'background-color: gold', 'color: black', 'text-decoration: none', 'border-radius: 99px')), '<div class="start">\n  <h1>Sleep outside</h1>\n  <p>We rent tents to people who should know better.</p>\n  <a href="tents.html">See the tents</a>\n</div>'),
      tests: [['The page has no margin', style('body', 'margin', '0px')], ['The start fills the window', style('.start', 'min-height', '100vh')], ['Its parts stand below each other', column('.start > *')], ['They are in the middle of the height', style('.start', 'justify-content', 'center')], ['And of the width', style('.start', 'align-items', 'center')], ['They are 16 pixels apart', gap('.start > *', 16)], ['The text is centered', style('.start', 'text-align', 'center')], ['The background is right', style('.start', 'background-color', 'darkslateblue')], ['The text is white', style('.start h1', 'color', 'white')], ['Heading and text have no margin', style('h1, p', 'margin', '0px')], ['The link has room', style('a', 'padding', '14px 24px')], ['It is gold', style('a', 'background-color', 'gold')], ['Its text is black', style('a', 'color', 'black')], ['It has no line', style('a', 'text-decoration-line', 'none')], ['It is round', style('a', 'border-radius', '99px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'A bar chart', {
      prompt: 'Draw how many cups of coffee you had. The bars grow from the bottom:\n\n- `.chart`: a row with a gap of `12px`, `200px` high, its bars at the bottom, with a line below of `2px solid black`\n- each `.bar`: `50px` wide, `peru`, with `white` text. The number stands at the bottom of the bar, in the middle: a bar is a flex container, too\n- the heights: `.mon` is `80px`, `.tue` `160px`, and `.wed` `40px`',
      starter: page('', '<div class="chart">\n  <div class="bar mon">2</div>\n  <div class="bar tue">4</div>\n  <div class="bar wed">1</div>\n</div>'),
      hint: 'Text alone in a container is an item as well. `align-items: end;` puts it at the bottom, `justify-content: center;` in the middle.',
      solution: page(css(rule('.chart', 'display: flex', 'align-items: end', 'gap: 12px', 'height: 200px', 'border-bottom: 2px solid black'), rule('.bar', 'width: 50px', 'background-color: peru', 'color: white', 'display: flex', 'align-items: end', 'justify-content: center'), rule('.mon', 'height: 80px'), rule('.tue', 'height: 160px'), rule('.wed', 'height: 40px')), '<div class="chart">\n  <div class="bar mon">2</div>\n  <div class="bar tue">4</div>\n  <div class="bar wed">1</div>\n</div>'),
      tests: [['The bars stand side by side', row('.bar')], ['They are 12 pixels apart', gap('.bar', 12)], ['They stand on the ground', style('.chart', 'align-items', 'end')], ['The chart is 200 pixels high', style('.chart', 'height', '200px')], ['It has its line', style('.chart', 'border-bottom', '2px solid black')], ['The bars are 50 pixels wide', style('.bar', 'width', '50px')], ['They are brown', style('.bar', 'background-color', 'peru')], ['The numbers are white', style('.bar', 'color', 'white')], ['They stand at the bottom', style('.bar', 'align-items', 'end')], ['In the middle', style('.bar', 'justify-content', 'center')], ['Monday is right', style('.mon', 'height', '80px')], ['Tuesday, too', style('.tue', 'height', '160px')], ['And Wednesday', style('.wed', 'height', '40px')]],
    }),
    task('expert', 'Nine places', {
      prompt: 'A flag has a dot that can stand in nine places. Build three flags:\n\n- every `.flag` is a flex container, `120px` high, `ivory`, with a border of `1px solid gray`, and `12px` of space below\n- every `.dot` is a circle of `30px` in `crimson`\n- on flag `.one` the dot stands at the **bottom left**, on `.two` in the **middle at the top**, and on `.three` at the **right in the middle of the height**',
      starter: page('', ['one', 'two', 'three'].map((name) => `<div class="flag ${name}">\n  <div class="dot"></div>\n</div>`).join('\n')),
      hint: 'For each flag, ask twice: where along the row, and where across it? Without `align-items`, an item with a fixed height stands at the top, but write it anyway.',
      solution: page(css(rule('.flag', 'display: flex', 'height: 120px', 'background-color: ivory', 'border: 1px solid gray', 'margin-bottom: 12px'), rule('.dot', 'width: 30px', 'height: 30px', 'border-radius: 50%', 'background-color: crimson'), rule('.one', 'justify-content: start', 'align-items: end'), rule('.two', 'justify-content: center', 'align-items: start'), rule('.three', 'justify-content: end', 'align-items: center')), ['one', 'two', 'three'].map((name) => `<div class="flag ${name}">\n  <div class="dot"></div>\n</div>`).join('\n')),
      tests: [['Every flag is a container', style('.flag', 'display', 'flex')], ['It is 120 pixels high', style('.flag', 'height', '120px')], ['It is ivory', style('.flag', 'background-color', 'ivory')], ['It has a border', style('.flag', 'border', '1px solid gray')], ['The flags are 12 pixels apart', gap('.flag', 12)], ['The dots are 30 pixels wide', style('.dot', 'width', '30px')], ['And 30 high', style('.dot', 'height', '30px')], ['They are round', style('.dot', 'border-radius', '50%')], ['They are crimson', style('.dot', 'background-color', 'crimson')], ['The first is at the bottom', style('.one', 'align-items', 'end')], ['The second is in the middle', style('.two', 'justify-content', 'center')], ['At the top', style('.two', 'align-items', 'start')], ['The third is on the right', style('.three', 'justify-content', 'end')], ['In the middle of the height', style('.three', 'align-items', 'center')]],
    }),
    task('expert', 'A number in a circle', {
      prompt: 'Write a list of steps from nothing:\n\n- an `ol` without numbers, margin and padding, as a column with a gap of `14px`\n- three `li`, each a row with a gap of `12px` and everything at the same height in the middle\n- in each `li` first a `span` with the class `number` (`1`, `2`, `3`), and then a `span` with the text: `Boil water`, `Add pasta`, `Forget the time`\n- the numbers stand exactly in the middle of a circle of `40px` in `navy`, in `white`. They never get squeezed (`flex-shrink: 0`)',
      starter: page('', ''),
      hint: 'There are three kinds of containers here: the `ol`, each `li`, and each `.number`.',
      solution: page(css(rule('ol', 'list-style: none', 'margin: 0', 'padding: 0', 'display: flex', 'flex-direction: column', 'gap: 14px'), rule('li', 'display: flex', 'align-items: center', 'gap: 12px'), rule('.number', 'display: flex', 'justify-content: center', 'align-items: center', 'flex-shrink: 0', 'width: 40px', 'height: 40px', 'border-radius: 50%', 'background-color: navy', 'color: white')), `<ol>\n${['Boil water', 'Add pasta', 'Forget the time'].map((words, i) => `  <li>\n    <span class="number">${i + 1}</span>\n    <span>${words}</span>\n  </li>`).join('\n')}\n</ol>`),
      tests: [['There are three steps', count('ol > li > .number', 3)], ['The first is right', text('li:nth-child(1) > .number + span', 'Boil water')], ['The second, too', text('li:nth-child(2) > .number + span', 'Add pasta')], ['And the third', text('li:nth-child(3) > .number + span', 'Forget the time')], ['The numbers are right', text('li:nth-child(3) > .number', '3')], ['The steps stand below each other', column('li')], ['They are 14 pixels apart', gap('li', 14)], ['The list has no numbers of its own', style('ol', 'list-style-type', 'none')], ['No padding', style('ol', 'padding', '0px')], ['And no margin', style('ol', 'margin', '0px')], ['Number and text stand side by side', row('li:first-child > span')], ['They are 12 pixels apart', gap('li:first-child > span', 12)], ['At the same height', style('li', 'align-items', 'center')], ['The circles are 40 pixels wide', style('.number', 'width', '40px')], ['And 40 high', style('.number', 'height', '40px')], ['They are round', style('.number', 'border-radius', '50%')], ['They are navy', style('.number', 'background-color', 'navy')], ['Their text is white', style('.number', 'color', 'white')], ['It is in the middle of the width', style('.number', 'justify-content', 'center')], ['And of the height', style('.number', 'align-items', 'center')], ['They don\'t get squeezed', style('.number', 'flex-shrink', '0')]],
    }),
  ],
  questions: [
    mc('In a row, what does `align-items` work along?', ['From top to bottom', 'From left to right', 'From front to back', 'Along the text'], 0, 'That is the cross axis of a row.'),
    mc('Which lines center something in both directions?', ['`justify-content: center;` and `align-items: center;`', '`text-align: center;` and `margin: 0;`', '`align-items: middle;` and `center: true;`', '`float: center;` and `top: 50%;`'], 0, 'Together with `display: flex`, of course.'),
    mc('Why are three cards in a row equally high, although their texts differ?', ['`align-items` is `stretch` if you say nothing', 'The browser adds empty lines', 'All cards are always equally high', 'Because of the `gap`'], 0, 'Every item gets as high as the highest.'),
    mc('What does `baseline` do?', ['The text of all items stands on one line', 'It draws a line below the items', 'All items stand at the bottom of the page', 'It makes the text equally large'], 0, 'Good for a large price beside small words.'),
    mc('A picture in a row looks squashed. What is the reason?', ['It is stretched to the height of the row', 'It is too far to the left', 'It has no `alt`', 'The row has a `gap`'], 0, '`align-items: center` or `start` helps.'),
    mc('In a column, all buttons are as wide as the page. Which line gives them their own width?', ['`align-items: start;`', '`justify-content: start;`', '`flex-direction: row;`', '`gap: 0;`'], 0, 'In a column, the cross axis runs from left to right.'),
    mc('In a column, what is `justify-content` for?', ['The height', 'The width', 'The colors', 'Nothing'], 0, 'Both properties turn together with the direction.'),
    mc('`align-items: center` in a row does nothing that you can see. Why might that be?', ['All items are equally high already', 'The row has too many items', 'It works only for pictures', 'It needs a border'], 0, 'If the container is as high as each item, there is no space to share.'),
    qShort('Which property moves the items of a row to the top, the middle or the bottom?', 'align-items', 'It works along the cross axis.'),
  ],
})
