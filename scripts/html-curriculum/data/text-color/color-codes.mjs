// Text and color: Color codes. How a screen mixes colors, hex codes and rgb().
import { code, codeHas, codeHasNot, makeTopic, mc, MDN, page, qShort, row, shows, snippet, style, task } from '../_builders.mjs'

const box = (name) => `<div class="${name}">${name}</div>`

export default makeTopic({
  id: 'color_codes',
  title: 'Color codes',
  paragraphs: [
    'A screen makes every color from three lights: red, green and blue. Each can shine from 0 (off) to 255 (full). `rgb` says how much of each:',
    code('<style>', '  .a { background-color: rgb(255 0 0); }', '  .b { background-color: rgb(255 165 0); }', '  .c { background-color: rgb(0 0 0); }', '</style>', '', '<div class="a">Only red</div>', '<div class="b">Red and some green: orange</div>', '<div class="c" style="color: white">All off: black</div>'),
    'Light doesn\'t mix like paint. All three at full make **white**, and red with green makes **yellow**. If all three are equal, you get a gray.',
    `The short way to write the same is a **hex code**. After the \`#\` there are two signs for each light: red, green, blue:\n\n${code('<style>', '  h1 {', '    color: #ff6347;', '  }', '</style>', '', '<h1>Tomato</h1>')}`,
    'Hex numbers count to 16 with a single sign: 0 to 9, and then a, b, c, d, e, f. So `00` is off, `80` is about half, and `ff` is 255. You don\'t have to do the math. Just look: which pair is large?',
    '- `#ff0000`: only red\n- `#00ff00`: only green\n- `#0000ff`: only blue\n- `#333333`: all three equal and low, a dark gray',
    'If both signs of every pair are the same, three are enough: `#f00` is `#ff0000`, and `#333` is `#333333`.',
    'You will find codes everywhere: in design programs, on websites with color palettes, and in the tools of your browser. Copy them with the `#`.',
  ],
  sandboxCode: page('.mix {\n  background-color: rgb(120 200 80);\n  padding: 40px;\n}', '<div class="mix">Change the three numbers!</div>'),
  sandboxSnippets: [
    snippet('Two lights each', page('div {\n  padding: 16px;\n}\n\n.a {\n  background-color: rgb(255 255 0);\n}\n\n.b {\n  background-color: rgb(0 255 255);\n}\n\n.c {\n  background-color: rgb(255 0 255);\n}', '<div class="a">red + green</div>\n<div class="b">green + blue</div>\n<div class="c">red + blue</div>')),
    snippet('Five grays', page('div {\n  padding: 12px;\n}', '<div style="background-color: #fff">#fff</div>\n<div style="background-color: #ddd">#ddd</div>\n<div style="background-color: #999">#999</div>\n<div style="background-color: #444; color: white">#444</div>\n<div style="background-color: #000; color: white">#000</div>')),
    snippet('Names and codes', page('.a {\n  color: teal;\n}\n\n.b {\n  color: #008080;\n}\n\n.c {\n  color: rgb(0 128 128);\n}', '<p class="a">teal</p>\n<p class="b">#008080</p>\n<p class="c">rgb(0 128 128)</p>')),
  ],
  readMore: MDN('Web/CSS/Reference/Values/hex-color', 'MDN: Hex colors'),
  challenges: [
    task('easy', 'Only blue', {
      prompt: 'Give the box a background of pure blue, as an `rgb` color: no red, no green, and blue at full.',
      starter: page('.box {\n  color: white;\n  padding: 20px;\n  background-color: rgb(0 0 0);\n}', '<div class="box">Deep sea</div>'),
      hint: 'The full number is 255, and blue is the third.',
      solution: page('.box {\n  color: white;\n  padding: 20px;\n  background-color: rgb(0 0 255);\n}', '<div class="box">Deep sea</div>'),
      tests: [['The box is pure blue', style('.box', 'background-color', 'rgb(0 0 255)')], ['It is written with `rgb`', codeHas('background(-color)?\\s*:\\s*rgb')]],
    }),
    task('easy', 'Copy a code', {
      prompt: 'The designer sends you the color of the brand: `#7c3aed`. Use it for the heading.',
      starter: page('h1 {\n  \n}', '<h1>Violet Bikes</h1>'),
      hint: 'A code stands where a name would be, with the `#`.',
      solution: page('h1 {\n  color: #7c3aed;\n}', '<h1>Violet Bikes</h1>'),
      tests: [['The heading has the color of the brand', style('h1', 'color', '#7c3aed')]],
    }),
    task('easy', 'Short is enough', {
      prompt: 'Write both colors with **three** signs after the `#`. The page must look the same.',
      starter: page('body {\n  background-color: #ffeecc;\n  color: #333333;\n}', '<p>Sand between my toes.</p>'),
      hint: 'From each pair, keep one sign: `ff`, `ee`, `cc` become `f`, `e`, `c`.',
      solution: page('body {\n  background-color: #fec;\n  color: #333;\n}', '<p>Sand between my toes.</p>'),
      tests: [['The background is the same', style('body', 'background-color', '#ffeecc')], ['The text is the same', style('body', 'color', '#333333')], ['No code has six signs', codeHasNot('#[0-9a-f]{6}')]],
    }),
    task('medium', 'Mix yellow', {
      prompt: 'Make the background yellow with `rgb`. Remember: these are lights, not paint. Two of them shine at full, and one is off.',
      starter: page('.sun {\n  padding: 40px;\n}', '<div class="sun">Noon</div>'),
      hint: 'Red and green light together look yellow.',
      solution: page('.sun {\n  padding: 40px;\n  background-color: rgb(255 255 0);\n}', '<div class="sun">Noon</div>'),
      tests: [['The background is yellow', style('.sun', 'background-color', 'yellow')], ['It is written with `rgb`', codeHas('background(-color)?\\s*:\\s*rgb')]],
    }),
    task('medium', 'Traffic light', {
      prompt: 'Color the three lamps with hex codes: `.stop` with only red, `.wait` with red and green, `.go` with only green. Every light is either off or at full.',
      starter: page('.lamp {\n  width: 60px;\n  height: 60px;\n  border-radius: 50%;\n}', '<div class="lamp stop"></div>\n<div class="lamp wait"></div>\n<div class="lamp go"></div>'),
      hint: 'The pairs stand for red, green and blue. Full is `ff` and off is `00`.',
      solution: page('.lamp {\n  width: 60px;\n  height: 60px;\n  border-radius: 50%;\n}\n\n.stop {\n  background-color: #ff0000;\n}\n\n.wait {\n  background-color: #ffff00;\n}\n\n.go {\n  background-color: #00ff00;\n}', '<div class="lamp stop"></div>\n<div class="lamp wait"></div>\n<div class="lamp go"></div>'),
      tests: [['Stop is red', style('.stop', 'background-color', '#ff0000')], ['Wait is yellow', style('.wait', 'background-color', '#ffff00')], ['Go is green', style('.go', 'background-color', '#00ff00')], ['They are hex codes', codeHasNot('background(-color)?\\s*:\\s*[a-z]')]],
    }),
    task('medium', 'From rgb to hex', {
      prompt: 'Write these colors as hex codes. In hex, 255 is `ff`, 128 is `80`, 64 is `40` and 0 is `00`.',
      starter: page('h1 {\n  color: rgb(255 128 0);\n}\n\np {\n  color: rgb(64 0 128);\n}', '<h1>Pumpkin</h1>\n<p>and plum</p>'),
      hint: 'Put the three pairs together, in the same order: red, green, blue.',
      solution: page('h1 {\n  color: #ff8000;\n}\n\np {\n  color: #400080;\n}', '<h1>Pumpkin</h1>\n<p>and plum</p>'),
      tests: [['The heading has the same color', style('h1', 'color', 'rgb(255 128 0)')], ['The paragraph, too', style('p', 'color', 'rgb(64 0 128)')], ['There is no `rgb` left', codeHasNot('rgb')]],
    }),
    task('hard', 'Which one is which?', {
      prompt: 'Three classes and three codes, but they are mixed up. Put each code into the right rule. Look only at which pairs are large.',
      starter: page('div {\n  padding: 16px;\n}\n\n.grass {\n  background-color: #d94a3d;\n}\n\n.brick {\n  background-color: #3d7bd9;\n}\n\n.sky {\n  background-color: #5cb84a;\n}', `${box('grass')}\n${box('brick')}\n${box('sky')}`),
      hint: 'In `#d94a3d` the first pair is the largest, so it is a red.',
      solution: page('div {\n  padding: 16px;\n}\n\n.grass {\n  background-color: #5cb84a;\n}\n\n.brick {\n  background-color: #d94a3d;\n}\n\n.sky {\n  background-color: #3d7bd9;\n}', `${box('grass')}\n${box('brick')}\n${box('sky')}`),
      tests: [['The grass is green', style('.grass', 'background-color', '#5cb84a')], ['The brick is red', style('.brick', 'background-color', '#d94a3d')], ['The sky is blue', style('.sky', 'background-color', '#3d7bd9')]],
    }),
    task('hard', 'Broken codes', {
      prompt: 'Three of these colors don\'t work. The text should be `#222`, the heading the same orange as `rgb(230 90 20)`, and the link `#0a6cc4`. Repair them.',
      starter: page('body {\n  color: 222;\n}\n\nh1 {\n  color: rgb(230 90);\n}\n\na {\n  color: #0a6ccg;\n}', '<h1>Paint shop</h1>\n<p>Ask <a href="#">Mister Brown</a>.</p>'),
      hint: 'A missing `#`, a missing third number, and a sign that doesn\'t exist in hex: after `f` it is over.',
      solution: page('body {\n  color: #222;\n}\n\nh1 {\n  color: rgb(230 90 20);\n}\n\na {\n  color: #0a6cc4;\n}', '<h1>Paint shop</h1>\n<p>Ask <a href="#">Mister Brown</a>.</p>'),
      tests: [['The text is `#222`', style('p', 'color', '#222')], ['The heading is orange', style('h1', 'color', 'rgb(230 90 20)')], ['The link is `#0a6cc4`', style('a', 'color', '#0a6cc4')]],
    }),
    task('expert', 'A row of grays', {
      prompt: 'Make four boxes stand in a row, and give them four grays that get darker: every light at 220, 160, 100 and 40. Use `rgb`. The text in the last two boxes is `white`.\n\nDon\'t change the HTML.',
      starter: page('.row {\n  display: flex;\n}\n\n.row div {\n  padding: 20px;\n}', '<div class="row">\n  <div>1</div>\n  <div>2</div>\n  <div>3</div>\n  <div>4</div>\n</div>'),
      hint: 'A gray has the same number three times. `.row div:nth-child(1)` picks the first box.',
      solution: page('.row {\n  display: flex;\n}\n\n.row div {\n  padding: 20px;\n}\n\n.row div:nth-child(1) {\n  background-color: rgb(220 220 220);\n}\n\n.row div:nth-child(2) {\n  background-color: rgb(160 160 160);\n}\n\n.row div:nth-child(3) {\n  background-color: rgb(100 100 100);\n  color: white;\n}\n\n.row div:nth-child(4) {\n  background-color: rgb(40 40 40);\n  color: white;\n}', '<div class="row">\n  <div>1</div>\n  <div>2</div>\n  <div>3</div>\n  <div>4</div>\n</div>'),
      tests: [['The boxes stand in a row', row('.row > div')], ['The first is `rgb(220 220 220)`', style('.row > div:nth-child(1)', 'background-color', 'rgb(220 220 220)')], ['The second is `rgb(160 160 160)`', style('.row > div:nth-child(2)', 'background-color', 'rgb(160 160 160)')], ['The third is `rgb(100 100 100)`', style('.row > div:nth-child(3)', 'background-color', 'rgb(100 100 100)')], ['The fourth is `rgb(40 40 40)`', style('.row > div:nth-child(4)', 'background-color', 'rgb(40 40 40)')], ['The third and fourth have white text', style('.row > div:nth-child(n+3)', 'color', 'white')], ['The first two have black text', style('.row > div:nth-child(-n+2)', 'color', 'black')]],
    }),
    task('expert', 'The brand book', {
      prompt: 'A small company has written down its colors:\n\n- the page: `#fdf6ec`, with text in `#3b2f2f`\n- the heading: `#b5442e`\n- the button: `#b5442e`, with text in `#fff`, a padding of `10px 20px` and corners of `6px`\n- the line below the heading: a `border-bottom`, `3px solid #e8c07d`\n\nUse the book for this page.',
      starter: page('.button {\n  display: inline-block;\n  text-decoration: none;\n}', '<h1>Rosa\'s Pottery</h1>\n<p>Cups, bowls and one very large jug.</p>\n<a class="button" href="#">See them all</a>'),
      hint: 'Rules for `body`, `h1` and `.button`. The line is a property of the `h1`.',
      solution: page('body {\n  background-color: #fdf6ec;\n  color: #3b2f2f;\n}\n\nh1 {\n  color: #b5442e;\n  border-bottom: 3px solid #e8c07d;\n}\n\n.button {\n  display: inline-block;\n  text-decoration: none;\n  background-color: #b5442e;\n  color: #fff;\n  padding: 10px 20px;\n  border-radius: 6px;\n}', '<h1>Rosa\'s Pottery</h1>\n<p>Cups, bowls and one very large jug.</p>\n<a class="button" href="#">See them all</a>'),
      tests: [['The page is `#fdf6ec`', style('body', 'background-color', '#fdf6ec')], ['The text is `#3b2f2f`', style('p', 'color', '#3b2f2f')], ['The heading is `#b5442e`', style('h1', 'color', '#b5442e')], ['The line below it is right', style('h1', 'border-bottom', '3px solid #e8c07d')], ['The button is `#b5442e`', style('.button', 'background-color', '#b5442e')], ['Its text is white', style('.button', 'color', '#fff')], ['Its padding is right', style('.button', 'padding', '10px 20px')], ['Its corners are round', style('.button', 'border-radius', '6px')]],
    }),
  ],
  questions: [
    mc('Which color is `rgb(0 0 0)`?', ['Black', 'White', 'Gray', 'No color at all'], 0, 'All three lights are off.', shows('<style>p { color: rgb(0 0 0); }</style><p>a</p>', style('p', 'color', 'black'))),
    mc('Which color is `#ffffff`?', ['White', 'Black', 'Red', 'Yellow'], 0, 'All three lights shine at full.', shows('<style>p { color: #ffffff; }</style><p>a</p>', style('p', 'color', 'white'))),
    mc('In `#1a9c40`, which light is the strongest?', ['Green', 'Red', 'Blue', 'All are equal'], 0, 'The pairs are red `1a`, green `9c` and blue `40`. The middle one is the largest.'),
    mc('Which code is the same as `#0a3`?', ['`#00aa33`', '`#0a30a3`', '`#0a3000`', '`#000a3f`'], 0, 'Each of the three signs is doubled.', shows('<style>p { color: #0a3; }</style><p>a</p>', style('p', 'color', '#00aa33'))),
    mc('What do red and green light make together?', ['Yellow', 'Brown', 'Purple', 'Black'], 0, 'Light doesn\'t mix like paint.', shows('<style>p { color: rgb(255 255 0); }</style><p>a</p>', style('p', 'color', 'yellow'))),
    mc('How do you see that a code is a gray?', ['All three pairs are the same', 'It starts with a `g`', 'It has only letters', 'The first pair is `00`'], 0, 'For example `#808080` or `#ccc`.'),
    mc('Which of these is **no** hex code?', ['`#00gg00`', '`#abcdef`', '`#123`', '`#facade`'], 0, 'The signs go only from 0 to 9 and from a to f.'),
    mc('What is the largest number for a light in `rgb`?', ['255', '100', '16', '999'], 0, 'It is `ff` in hex.'),
    qShort('Which two signs stand for "at full" in a hex code?', 'ff', '`ff` is 255.', shows('<style>p { color: #ff0000; }</style><p>a</p>', style('p', 'color', 'rgb(255 0 0)'))),
  ],
})
