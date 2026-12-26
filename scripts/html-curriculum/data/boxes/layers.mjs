// Boxes: Who is on top. z-index, fixed and sticky, and layers above the page.
import { code, codeHas, codeHasNot, count, exists, makeTopic, mc, MDN, order, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const CARDS = '<div class="a">A</div>\n<div class="b">B</div>\n<div class="c">C</div>'
const STACK = 'div {\n  position: absolute;\n  width: 100px;\n  height: 100px;\n}\n\n.a {\n  top: 20px;\n  left: 20px;\n  background-color: tomato;\n}\n\n.b {\n  top: 60px;\n  left: 60px;\n  background-color: gold;\n}\n\n.c {\n  top: 100px;\n  left: 100px;\n  background-color: lightskyblue;\n}'
const STORY = Array.from({ length: 6 }, (_, i) => `<p>${['The sea was calm.', 'Nobody spoke.', 'Then a bell rang.', 'It rang again.', 'The captain smiled.', 'Lunch was ready.'][i]}</p>`).join('\n')

export default makeTopic({
  id: 'layers',
  title: 'Who is on top?',
  paragraphs: [
    'When two boxes overlap, one of them must be on top. Normally it is the one that comes **later** in the HTML, as if you put down one sheet of paper after the other.',
    `With \`z-index\` you decide it yourself. The larger number is on top:\n\n${code('<style>', '  div {', '    position: absolute;', '    width: 80px;', '    height: 80px;', '  }', '', '  .a { background-color: tomato; z-index: 2; }', '  .b { background-color: gold; top: 40px; left: 40px; z-index: 1; }', '</style>', '', '<div class="a">I win</div>', '<div class="b"></div>')}`,
    '`z-index` works only for elements that have a `position` of their own, and for those in a flex row or grid. If it does nothing, `position: relative` is usually missing.',
    'It also counts only within the same layer. If a box with `z-index: 1` lies below another with `2`, then nothing inside the first one can get above the second, not even with `9999`. So use small numbers, and few of them.',
    `**sticky** scrolls along until it reaches an edge, and then stays there. It is made for headings and bars:\n\n${code('<style>', '  .bar {', '    position: sticky;', '    top: 0;', '    background-color: gold;', '  }', '', '  .long { height: 700px; }', '</style>', '', '<div class="bar">I stay with you</div>', '<div class="long">Scroll down!</div>')}`,
    'It needs to know where to stop, so it always needs a `top` (or another side). It sticks only as long as you can see the box that it stands in.',
    '**fixed** doesn\'t scroll at all. It counts from the window, for example for a round button at the bottom right. It covers whatever is below it, so leave some space at the end of the page.',
    'Be sparing with both. On a phone, two bars that never go away leave little room for the page.',
  ],
  sandboxCode: page(STACK, CARDS),
  sandboxSnippets: [
    snippet('A in front', page(`${STACK}\n\n.a {\n  z-index: 1;\n}`, CARDS)),
    snippet('Always there', page('.button {\n  position: fixed;\n  right: 16px;\n  bottom: 16px;\n  background-color: crimson;\n  color: white;\n  padding: 16px;\n  border-radius: 99px;\n}\n\n.long {\n  height: 900px;\n}', '<div class="long">Scroll down!</div>\n<a class="button" href="#">Help</a>')),
    snippet('Letters that push each other', page('h2 {\n  position: sticky;\n  top: 0;\n  background-color: lightgray;\n  margin: 0;\n  padding: 6px;\n}\n\n.part {\n  height: 400px;\n}', '<div class="part">\n  <h2>A</h2>\n  <p>Ada, Ali, Ana</p>\n</div>\n<div class="part">\n  <h2>B</h2>\n  <p>Ben, Bo</p>\n</div>\n<div class="part">\n  <h2>C</h2>\n  <p>Chris</p>\n</div>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/z-index', 'MDN: z-index'),
  challenges: [
    task('easy', 'A in front', {
      prompt: 'Put the red box A on top of the others. Don\'t change the HTML.',
      starter: page(STACK, CARDS),
      hint: 'Give `.a` a `z-index`. `1` is enough.',
      solution: page(STACK.replace('background-color: tomato;', 'background-color: tomato;\n  z-index: 1;'), CARDS),
      tests: [['Box A is on top', codeHas('\\.a\\s*\\{[^}]*z-index\\s*:\\s*[1-9]')], ['The boxes stand in the same order', order('.a', '.b', '.c')], ['A is at its old place', style('.a', 'top', '20px')]],
    }),
    task('easy', 'Stay with me', {
      prompt: 'The bar scrolls away with the page. Let it stick at the top (`0`).',
      starter: page('.bar {\n  background-color: midnightblue;\n  color: white;\n  padding: 12px;\n}\n\n.long {\n  height: 900px;\n}', '<div class="bar">Chapter 1</div>\n<div class="long">Scroll down!</div>'),
      hint: '`position: sticky;`, and the place where it stops: `top: 0;`.',
      solution: page('.bar {\n  background-color: midnightblue;\n  color: white;\n  padding: 12px;\n  position: sticky;\n  top: 0;\n}\n\n.long {\n  height: 900px;\n}', '<div class="bar">Chapter 1</div>\n<div class="long">Scroll down!</div>'),
      tests: [['The bar is sticky', style('.bar', 'position', 'sticky')], ['It stops at the top', style('.bar', 'top', '0px')]],
    }),
    task('easy', 'Always at hand', {
      prompt: 'The button should always be at the bottom right of the window, `20px` from both edges, no matter how far you scroll.',
      starter: page('.top {\n  background-color: seagreen;\n  color: white;\n  padding: 12px;\n}\n\n.long {\n  height: 900px;\n}', '<div class="long">Scroll down!</div>\n<a class="top" href="#">Up</a>'),
      hint: '`position: fixed;` counts from the window.',
      solution: page('.top {\n  background-color: seagreen;\n  color: white;\n  padding: 12px;\n  position: fixed;\n  right: 20px;\n  bottom: 20px;\n}\n\n.long {\n  height: 900px;\n}', '<div class="long">Scroll down!</div>\n<a class="top" href="#">Up</a>'),
      tests: [['The button doesn\'t scroll', style('.top', 'position', 'fixed')], ['20 pixels from the right', style('.top', 'right', '20px')], ['20 pixels from the bottom', style('.top', 'bottom', '20px')]],
    }),
    task('medium', 'It does nothing', {
      prompt: 'The label should lie **on** the photo box, but the photo box covers it. There is a `z-index`, but it does nothing. Find out why, and add one line.',
      starter: page('.label {\n  background-color: gold;\n  width: 120px;\n  padding: 6px;\n  margin-bottom: -20px;\n  z-index: 1;\n}\n\n.photo {\n  position: relative;\n  background-color: slategray;\n  height: 120px;\n}', '<div class="label">Harbor, 1962</div>\n<div class="photo"></div>'),
      hint: '`z-index` works only together with a `position`.',
      solution: page('.label {\n  position: relative;\n  background-color: gold;\n  width: 120px;\n  padding: 6px;\n  margin-bottom: -20px;\n  z-index: 1;\n}\n\n.photo {\n  position: relative;\n  background-color: slategray;\n  height: 120px;\n}', '<div class="label">Harbor, 1962</div>\n<div class="photo"></div>'),
      tests: [['The label has a position', style('.label', 'position', 'relative')], ['Its `z-index` is still there', style('.label', 'z-index', '1')], ['It still overlaps the photo', style('.label', 'margin-bottom', '-20px')]],
    }),
    task('medium', 'It doesn\'t stick', {
      prompt: 'This heading is `sticky`, but it scrolls away. Something is missing. It should stop `10px` below the upper edge. Give it a `white` background, too, or you will see the text through it.',
      starter: page('h2 {\n  position: sticky;\n}\n\n.long {\n  height: 800px;\n}', `<h2>The bell</h2>\n${STORY}\n<div class="long"></div>`),
      hint: 'A sticky element has to know where to stop.',
      solution: page('h2 {\n  position: sticky;\n  top: 10px;\n  background-color: white;\n}\n\n.long {\n  height: 800px;\n}', `<h2>The bell</h2>\n${STORY}\n<div class="long"></div>`),
      tests: [['It is still sticky', style('h2', 'position', 'sticky')], ['It stops 10 pixels below the edge', style('h2', 'top', '10px')], ['It has a white background', style('h2', 'background-color', 'white')]],
    }),
    task('medium', 'Room at the end', {
      prompt: 'The bar at the bottom is `fixed`, and it covers the last line of the page. Stretch the bar from the left to the right edge of the window, and give the page `70px` of padding at the bottom, so that you can read everything.',
      starter: page('.bar {\n  position: fixed;\n  bottom: 0;\n  background-color: black;\n  color: white;\n  padding: 14px;\n}', `${STORY}\n<div class="bar">Now playing: Waves</div>`),
      hint: 'With `left: 0;` and `right: 0;` it is stretched. The padding belongs to `body`.',
      solution: page('body {\n  padding-bottom: 70px;\n}\n\n.bar {\n  position: fixed;\n  bottom: 0;\n  left: 0;\n  right: 0;\n  background-color: black;\n  color: white;\n  padding: 14px;\n}', `${STORY}\n<div class="bar">Now playing: Waves</div>`),
      tests: [['The bar is still fixed', style('.bar', 'position', 'fixed')], ['It starts on the left', style('.bar', 'left', '0px')], ['It ends on the right', style('.bar', 'right', '0px')], ['It lies at the bottom', style('.bar', 'bottom', '0px')], ['There is room at the end of the page', style('body', 'padding-bottom', '70px')]],
    }),
    task('hard', 'Three cards in the hand', {
      prompt: 'Three cards overlap in a row. The one in the middle should lie on top of both neighbors.\n\n- `.hand` is a row\n- each `.card` is `90px` wide and `130px` high, `white`, with a border of `1px solid gray`, corners of `10px`, and a padding of `8px`\n- the second and the third are pulled `40px` to the left\n- the card with the class `best` is on top of the others',
      starter: page('body {\n  background-color: seagreen;\n}', '<div class="hand">\n  <div class="card">7</div>\n  <div class="card best">Q</div>\n  <div class="card">3</div>\n</div>'),
      hint: '`.card:not(:first-child)` gets a negative `margin-left`. In a flex row, `z-index` works without a `position`.',
      solution: page('body {\n  background-color: seagreen;\n}\n\n.hand {\n  display: flex;\n}\n\n.card {\n  width: 90px;\n  height: 130px;\n  background-color: white;\n  border: 1px solid gray;\n  border-radius: 10px;\n  padding: 8px;\n}\n\n.card:not(:first-child) {\n  margin-left: -40px;\n}\n\n.best {\n  z-index: 1;\n}', '<div class="hand">\n  <div class="card">7</div>\n  <div class="card best">Q</div>\n  <div class="card">3</div>\n</div>'),
      tests: [['The cards are in a row', style('.hand', 'display', 'flex')], ['They are 90 pixels wide', style('.card', 'width', '90px')], ['And 130 high', style('.card', 'height', '130px')], ['They are white', style('.card', 'background-color', 'white')], ['Their corners are round', style('.card', 'border-radius', '10px')], ['The second and the third are pulled to the left', style('.card:not(:first-child)', 'margin-left', '-40px')], ['The first isn\'t', style('.card:first-child', 'margin-left', '0px')], ['The best card is on top', codeHas('\\.best\\s*\\{[^}]*z-index\\s*:\\s*[1-9]')], ['The others have no `z-index`', style('.card:not(.best)', 'z-index', 'auto')]],
    }),
    task('hard', 'A window in front', {
      prompt: 'Build a question that lies in front of the page:\n\n- `.dark`: `fixed`, covers the whole window (`inset: 0`), black with `50%`, on layer `10`\n- `.window`: at most `260px` wide, `white`, a padding of `20px`, corners of `12px`, and a margin of `80px auto`',
      starter: page('', '<h1>My photos</h1>\n<p>You have 212 photos of your cat.</p>\n<div class="dark">\n  <div class="window">\n    <strong>Delete them all?</strong>\n    <p>Your cat will notice.</p>\n    <button>No</button>\n  </div>\n</div>'),
      hint: 'The window stands **in** the dark layer, so it is on top by itself.',
      solution: page('.dark {\n  position: fixed;\n  inset: 0;\n  background-color: rgb(0 0 0 / 50%);\n  z-index: 10;\n}\n\n.window {\n  max-width: 260px;\n  background-color: white;\n  padding: 20px;\n  border-radius: 12px;\n  margin: 80px auto;\n}', '<h1>My photos</h1>\n<p>You have 212 photos of your cat.</p>\n<div class="dark">\n  <div class="window">\n    <strong>Delete them all?</strong>\n    <p>Your cat will notice.</p>\n    <button>No</button>\n  </div>\n</div>'),
      tests: [['The dark layer is fixed', style('.dark', 'position', 'fixed')], ['It covers the window from the top', style('.dark', 'top', '0px')], ['To the bottom', style('.dark', 'bottom', '0px')], ['From the left', style('.dark', 'left', '0px')], ['To the right', style('.dark', 'right', '0px')], ['It is black with 50%', style('.dark', 'background-color', 'rgb(0 0 0 / 50%)')], ['It is on layer 10', style('.dark', 'z-index', '10')], ['The window is white', style('.window', 'background-color', 'white')], ['It is at most 260 pixels wide', style('.window', 'max-width', '260px')], ['80 pixels above it', style('.window', 'margin-top', '80px')], ['It is in the middle', codeHas('margin[^;}]*auto')], ['Its padding is 20 pixels', style('.window', 'padding', '20px')]],
    }),
    task('expert', 'The address book', {
      prompt: 'The letters of this address book should stick, and push each other away:\n\n- every `h2`: sticky at the top, no margin, a padding of `6px 12px`, background `lavender`\n- the bar on top of the page is sticky, too, `50px` high, `white`, and lies on top of the letters\n- the letters stop **below** the bar, so at `50px`',
      starter: page('body {\n  margin: 0;\n}\n\n.letter {\n  min-height: 300px;\n}', '<div class="bar">Contacts</div>\n<div class="letter">\n  <h2>A</h2>\n  <p>Amir</p>\n  <p>Anna</p>\n</div>\n<div class="letter">\n  <h2>B</h2>\n  <p>Bea</p>\n</div>\n<div class="letter">\n  <h2>C</h2>\n  <p>Carlos</p>\n  <p>Cleo</p>\n</div>'),
      hint: 'The bar has `top: 0;` and a `z-index`, the letters have `top: 50px;`.',
      solution: page('body {\n  margin: 0;\n}\n\n.letter {\n  min-height: 300px;\n}\n\n.bar {\n  position: sticky;\n  top: 0;\n  height: 50px;\n  background-color: white;\n  z-index: 1;\n}\n\nh2 {\n  position: sticky;\n  top: 50px;\n  margin: 0;\n  padding: 6px 12px;\n  background-color: lavender;\n}', '<div class="bar">Contacts</div>\n<div class="letter">\n  <h2>A</h2>\n  <p>Amir</p>\n  <p>Anna</p>\n</div>\n<div class="letter">\n  <h2>B</h2>\n  <p>Bea</p>\n</div>\n<div class="letter">\n  <h2>C</h2>\n  <p>Carlos</p>\n  <p>Cleo</p>\n</div>'),
      tests: [['The bar is sticky', style('.bar', 'position', 'sticky')], ['It stops at the top', style('.bar', 'top', '0px')], ['It is 50 pixels high', style('.bar', 'height', '50px')], ['It is white', style('.bar', 'background-color', 'white')], ['It lies on top of the letters', codeHas('\\.bar\\s*\\{[^}]*z-index\\s*:\\s*[1-9]')], ['The letters are sticky', style('h2', 'position', 'sticky')], ['They stop below the bar', style('h2', 'top', '50px')], ['They have no margin', style('h2', 'margin', '0px')], ['Their padding is right', style('h2', 'padding', '6px 12px')], ['They are lavender', style('h2', 'background-color', 'lavender')]],
    }),
    task('expert', 'Nine thousand', {
      prompt: 'Everybody wanted to be on top here, and now nobody knows why the menu lies behind the photo. Clean up, with three layers for the whole page:\n\n- `.badge`: `1`\n- `.menu`: `2`\n- `.message`: `3`\n- `.photo` has no `z-index` at all\n\nTheir positions stay as they are. The menu needs a `position` for its layer: `relative`.',
      starter: page('.photo {\n  position: relative;\n  height: 120px;\n  background-color: lightskyblue;\n  z-index: 500;\n}\n\n.badge {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n  background-color: gold;\n  z-index: 9999;\n}\n\n.menu {\n  background-color: white;\n  border: 1px solid gray;\n  width: 140px;\n  padding: 10px;\n  margin-bottom: -30px;\n  z-index: 1000;\n}\n\n.message {\n  position: fixed;\n  left: 10px;\n  bottom: 10px;\n  background-color: palegreen;\n  padding: 10px;\n  z-index: 99999;\n}', '<div class="menu">Home<br>Photos<br>About</div>\n<div class="photo">\n  <span class="badge">new</span>\n</div>\n<div class="message">Saved</div>'),
      hint: 'Delete one line in `.photo`, change three numbers, and add `position: relative;` to `.menu`.',
      solution: page('.photo {\n  position: relative;\n  height: 120px;\n  background-color: lightskyblue;\n}\n\n.badge {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n  background-color: gold;\n  z-index: 1;\n}\n\n.menu {\n  position: relative;\n  background-color: white;\n  border: 1px solid gray;\n  width: 140px;\n  padding: 10px;\n  margin-bottom: -30px;\n  z-index: 2;\n}\n\n.message {\n  position: fixed;\n  left: 10px;\n  bottom: 10px;\n  background-color: palegreen;\n  padding: 10px;\n  z-index: 3;\n}', '<div class="menu">Home<br>Photos<br>About</div>\n<div class="photo">\n  <span class="badge">new</span>\n</div>\n<div class="message">Saved</div>'),
      tests: [['The photo has no `z-index`', style('.photo', 'z-index', 'auto')], ['The badge is on layer 1', style('.badge', 'z-index', '1')], ['The menu is on layer 2', style('.menu', 'z-index', '2')], ['It has a position', style('.menu', 'position', 'relative')], ['The message is on layer 3', style('.message', 'z-index', '3')], ['The badge still counts from the photo', style('.photo', 'position', 'relative')], ['The large numbers are gone', codeHasNot('z-index\\s*:\\s*\\d\\d')], ['The badge is still in the photo', text('.photo > .badge', 'new')]],
    }),
  ],
  questions: [
    mc('Two boxes overlap, and there is no `z-index`. Which one is on top?', ['The one that comes later in the HTML', 'The one that comes first', 'The larger one', 'The darker one'], 0, 'Like sheets of paper that you put down one after the other. (If only one of them has a `position`, that one is on top.)'),
    mc('Which box is on top: `z-index: 2` or `z-index: 5`?', ['The one with 5', 'The one with 2', 'The one that comes first', 'Neither'], 0, 'The larger number wins.'),
    mc('Your `z-index` does nothing. What is usually missing?', ['A `position`', 'A larger number', 'A border', 'A class'], 0, 'With the normal `position: static`, it is ignored outside of flex rows and grids.'),
    mc('What does `position: sticky` need to work?', ['A side where it stops, such as `top: 0`', 'A large `z-index`', 'A fixed width', 'A shadow'], 0, 'Without it, the element scrolls away like all the others.'),
    mc('What does a `fixed` element count from?', ['The window', 'The box around it', 'The last paragraph', 'The top of the text'], 0, 'So it doesn\'t scroll along.'),
    mc('Why does a page with a fixed bar at the bottom need a padding there?', ['The bar would cover the last lines', 'The bar would get too wide', 'The page would load twice', 'It doesn\'t need one'], 0, 'A fixed element is out of the flow, so nothing makes room for it.'),
    mc('Is `z-index: 9999` a good idea?', ['No, a few small numbers are easier to understand', 'Yes, the more, the better', 'Yes, but only on phones', 'No, 100 is the largest number'], 0, 'If everyone shouts, nobody knows who is on top.'),
    mc('How long does a sticky heading stick?', ['As long as you can see the box that it stands in', 'Forever', 'For ten seconds', 'Until you click on it'], 0, 'That is how the letters in an address book push each other away.'),
    qShort('Which value of `position` scrolls along and then stays at the edge?', 'sticky', '`position: sticky; top: 0;`', shows('<style>p { position: sticky; top: 0; }</style><p>a</p>', style('p', 'position', 'sticky'))),
  ],
})
