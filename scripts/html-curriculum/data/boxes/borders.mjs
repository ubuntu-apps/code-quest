// Boxes: Borders and corners. One side, styles, each corner, circles and simple shapes.
import { code, codeHas, count, makeTopic, mc, MDN, page, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const TIP = '<div class="tip">\n  <strong>Tip</strong>\n  <p>Water your plants in the evening.</p>\n</div>'

export default makeTopic({
  id: 'borders',
  title: 'Borders and corners',
  paragraphs: [
    'You know `border: 2px solid navy`: thickness, kind, color. If the kind is missing, there is no border at all, because it starts as `none`. That is the most common mistake with borders.',
    `There are several **kinds**. You will need \`solid\`, \`dashed\`, \`dotted\` and sometimes \`double\`:\n\n${code('<style>', '  p { padding: 8px; }', '  .a { border: 3px solid teal; }', '  .b { border: 3px dashed teal; }', '  .c { border: 3px dotted teal; }', '  .d { border: 6px double teal; }', '</style>', '', '<p class="a">solid</p>', '<p class="b">dashed: cut here</p>', '<p class="c">dotted</p>', '<p class="d">double</p>')}`,
    `**Each side** can have a border of its own: \`border-top\`, \`border-right\`, \`border-bottom\` and \`border-left\`. A thick line on the left makes a tip out of any box:\n\n${code('<style>', '  .tip {', '    background-color: honeydew;', '    border-left: 6px solid seagreen;', '    padding: 12px;', '  }', '</style>', '', '<div class="tip">Water your plants in the evening.</div>')}`,
    'If only one side is different, set all of them first and change one after that. The later line wins.',
    `**The corners.** \`border-radius\` with one value rounds all four. With four values, it goes around like a clock: top left, top right, bottom right, bottom left:\n\n${code('<style>', '  .tab {', '    background-color: plum;', '    border-radius: 12px 12px 0 0;', '    padding: 12px;', '    width: 100px;', '  }', '</style>', '', '<div class="tab">A tab</div>')}`,
    '**A circle** is a square with `border-radius: 50%`. If the box isn\'t a square, you get an oval. For a pill, take a large value in pixels, such as `99px`: more than half the height is simply cut to a half circle.',
    'You can round a box without a border, too. The background follows the corners.',
  ],
  sandboxCode: page('.tip {\n  background-color: honeydew;\n  border: 1px solid seagreen;\n  border-left: 6px solid seagreen;\n  border-radius: 0 12px 12px 0;\n  padding: 12px;\n}', TIP),
  sandboxSnippets: [
    snippet('Circle, oval, pill', page('div {\n  background-color: tomato;\n  margin-bottom: 8px;\n  height: 60px;\n}\n\n.circle {\n  width: 60px;\n  border-radius: 50%;\n}\n\n.oval {\n  width: 160px;\n  border-radius: 50%;\n}\n\n.pill {\n  width: 160px;\n  border-radius: 99px;\n}', '<div class="circle"></div>\n<div class="oval"></div>\n<div class="pill"></div>')),
    snippet('A leaf', page('.leaf {\n  width: 100px;\n  height: 100px;\n  background-color: yellowgreen;\n  border-radius: 0 80% 0 80%;\n}', '<div class="leaf"></div>')),
    snippet('Lines between rows', page('.row {\n  border-bottom: 1px solid lightgray;\n  padding: 8px 0;\n}\n\n.row:last-child {\n  border-bottom: none;\n}', '<div class="row">Bread</div>\n<div class="row">Milk</div>\n<div class="row">No line below me</div>')),
  ],
  readMore: MDN('Learn_web_development/Core/Styling_basics/Backgrounds_and_borders', 'MDN: Backgrounds and borders'),
  challenges: [
    task('easy', 'Where is the border?', {
      prompt: 'This box should have a `3px` border in `coral`, but nothing appears. Something is missing. Make it a `solid` line.',
      starter: page('.box {\n  padding: 12px;\n  border: 3px coral;\n}', '<div class="box">Do you see a line?</div>'),
      hint: 'The kind of line is missing between the thickness and the color.',
      solution: page('.box {\n  padding: 12px;\n  border: 3px solid coral;\n}', '<div class="box">Do you see a line?</div>'),
      tests: [['The border is there', style('.box', 'border', '3px solid coral')]],
    }),
    task('easy', 'Cut here', {
      prompt: 'Give the coupon a `dashed` border, `2px` thick, in `gray`.',
      starter: page('.coupon {\n  padding: 16px;\n}', '<div class="coupon">One free coffee</div>'),
      hint: 'Thickness, kind and color, with spaces between them.',
      solution: page('.coupon {\n  padding: 16px;\n  border: 2px dashed gray;\n}', '<div class="coupon">One free coffee</div>'),
      tests: [['The border is dashed', style('.coupon', 'border', '2px dashed gray')]],
    }),
    task('easy', 'Only below', {
      prompt: 'The heading gets a line only at the **bottom**: `4px solid gold`.',
      starter: page('h1 {\n  \n}', '<h1>Opening hours</h1>\n<p>From ten to six.</p>'),
      hint: 'The property is `border-bottom`.',
      solution: page('h1 {\n  border-bottom: 4px solid gold;\n}', '<h1>Opening hours</h1>\n<p>From ten to six.</p>'),
      tests: [['The line is at the bottom', style('h1', 'border-bottom', '4px solid gold')], ['There is none at the top', style('h1', 'border-top-width', '0px')], ['And none on the left', style('h1', 'border-left-width', '0px')]],
    }),
    task('medium', 'A tip', {
      prompt: 'Style the tip: background `aliceblue`, a padding of `12px`, and on the left a line of `6px solid steelblue`. The two corners on the **right** are round, with `10px`.',
      starter: page('', TIP),
      hint: 'The corners go around like a clock: `border-radius: 0 10px 10px 0;`.',
      solution: page('.tip {\n  background-color: aliceblue;\n  padding: 12px;\n  border-left: 6px solid steelblue;\n  border-radius: 0 10px 10px 0;\n}', TIP),
      tests: [['The background is alice blue', style('.tip', 'background-color', 'aliceblue')], ['The padding is 12 pixels', style('.tip', 'padding', '12px')], ['The line is on the left', style('.tip', 'border-left', '6px solid steelblue')], ['The right corners are round', style('.tip', 'border-radius', '0 10px 10px 0')]],
    }),
    task('medium', 'A round face', {
      prompt: 'Make a circle out of the box with the letter: `64px` wide and high, `slateblue`, with a border of `4px solid gold`.',
      starter: page('.face {\n  color: white;\n  font-size: 40px;\n  text-align: center;\n}', '<div class="face">M</div>\n<p>Mira is online.</p>'),
      hint: 'A circle is a square with `border-radius: 50%`.',
      solution: page('.face {\n  color: white;\n  font-size: 40px;\n  text-align: center;\n  width: 64px;\n  height: 64px;\n  background-color: slateblue;\n  border: 4px solid gold;\n  border-radius: 50%;\n}', '<div class="face">M</div>\n<p>Mira is online.</p>'),
      tests: [['It is 64 pixels wide', style('.face', 'width', '64px')], ['It is 64 pixels high', style('.face', 'height', '64px')], ['It is a circle', style('.face', 'border-radius', '50%')], ['It is slate blue', style('.face', 'background-color', 'slateblue')], ['The border is right', style('.face', 'border', '4px solid gold')]],
    }),
    task('medium', 'One side is different', {
      prompt: 'The box should have a thin `silver` border on all sides (`1px solid`), but at the top `5px solid crimson`. The rules are there, but the wrong one wins. Repair it, without deleting anything.',
      starter: page('.box {\n  padding: 16px;\n  border-top: 5px solid crimson;\n  border: 1px solid silver;\n}', '<div class="box">Exam on Friday</div>'),
      hint: 'The later line wins. `border` sets all four sides, so it has to come first.',
      solution: page('.box {\n  padding: 16px;\n  border: 1px solid silver;\n  border-top: 5px solid crimson;\n}', '<div class="box">Exam on Friday</div>'),
      tests: [['The top is crimson', style('.box', 'border-top', '5px solid crimson')], ['The left side is silver', style('.box', 'border-left', '1px solid silver')], ['The bottom, too', style('.box', 'border-bottom', '1px solid silver')]],
    }),
    task('hard', 'Tabs', {
      prompt: 'Make three tabs in a row, `4px` apart:\n\n- every tab: background `lightgray`, a padding of `8px 16px`, round corners of `8px` only at the **top**\n- the tab with the class `open`: background `white`, a border of `1px solid gray`, but `none` at the bottom',
      starter: page('', '<div class="tabs">\n  <div class="tab open">Map</div>\n  <div class="tab">List</div>\n  <div class="tab">Photos</div>\n</div>'),
      hint: 'The row is `display: flex;` with a `gap`. For the open tab: first `border`, then `border-bottom: none;`.',
      solution: page('.tabs {\n  display: flex;\n  gap: 4px;\n}\n\n.tab {\n  background-color: lightgray;\n  padding: 8px 16px;\n  border-radius: 8px 8px 0 0;\n}\n\n.open {\n  background-color: white;\n  border: 1px solid gray;\n  border-bottom: none;\n}', '<div class="tabs">\n  <div class="tab open">Map</div>\n  <div class="tab">List</div>\n  <div class="tab">Photos</div>\n</div>'),
      tests: [['The tabs stand in a row', row('.tab')], ['They are 4 pixels apart', style('.tabs', 'column-gap', '4px')], ['Only the top corners are round', style('.tab', 'border-radius', '8px 8px 0 0')], ['The padding is right', style('.tab', 'padding', '8px 16px')], ['The open tab is white', style('.open', 'background-color', 'white')], ['It has a border at the top', style('.open', 'border-top', '1px solid gray')], ['And none at the bottom', style('.open', 'border-bottom-style', 'none')], ['The others are light gray', style('.tab:not(.open)', 'background-color', 'lightgray')]],
    }),
    task('hard', 'Lines between', {
      prompt: 'A price list has a line **between** its rows, but none below the last one. Each row has a padding of `10px 0`, and the line is `1px solid lightgray`. The whole list has a border of `2px solid black`, corners of `12px`, and a padding of `0 16px`.\n\nDon\'t change the HTML.',
      starter: page('', '<div class="list">\n  <div class="row">Haircut, $18</div>\n  <div class="row">Beard, $9</div>\n  <div class="row">Good advice, free</div>\n</div>'),
      hint: '`.row:last-child` picks the last row. There, the `border-bottom` is `none`.',
      solution: page('.list {\n  border: 2px solid black;\n  border-radius: 12px;\n  padding: 0 16px;\n}\n\n.row {\n  padding: 10px 0;\n  border-bottom: 1px solid lightgray;\n}\n\n.row:last-child {\n  border-bottom: none;\n}', '<div class="list">\n  <div class="row">Haircut, $18</div>\n  <div class="row">Beard, $9</div>\n  <div class="row">Good advice, free</div>\n</div>'),
      tests: [['The list has its border', style('.list', 'border', '2px solid black')], ['Its corners are round', style('.list', 'border-radius', '12px')], ['Its padding is right', style('.list', 'padding', '0 16px')], ['The rows have their padding', style('.row', 'padding', '10px 0px')], ['The first two rows have a line below them', style('.row:not(:last-child)', 'border-bottom', '1px solid lightgray')], ['The last one has none', style('.row:last-child', 'border-bottom-width', '0px')], ['There are still three rows', count('.list > .row', 3)]],
    }),
    task('expert', 'A friendly ghost', {
      prompt: 'Draw a ghost from boxes:\n\n- `.ghost`: `120px` wide, `150px` high, `lavender`, the two top corners round with `60px`, the bottom ones with `10px`\n- `.eyes`: a row with a gap of `20px`, and a padding of `50px 30px 0`\n- `.eye`: a circle of `20px` in `black`',
      starter: page('body {\n  background-color: midnightblue;\n}', '<div class="ghost">\n  <div class="eyes">\n    <div class="eye"></div>\n    <div class="eye"></div>\n  </div>\n</div>'),
      hint: 'The corners of the ghost are `60px 60px 10px 10px`.',
      solution: page('body {\n  background-color: midnightblue;\n}\n\n.ghost {\n  width: 120px;\n  height: 150px;\n  background-color: lavender;\n  border-radius: 60px 60px 10px 10px;\n}\n\n.eyes {\n  display: flex;\n  gap: 20px;\n  padding: 50px 30px 0;\n}\n\n.eye {\n  width: 20px;\n  height: 20px;\n  background-color: black;\n  border-radius: 50%;\n}', '<div class="ghost">\n  <div class="eyes">\n    <div class="eye"></div>\n    <div class="eye"></div>\n  </div>\n</div>'),
      tests: [['The ghost is 120 pixels wide', style('.ghost', 'width', '120px')], ['And 150 high', style('.ghost', 'height', '150px')], ['It is lavender', style('.ghost', 'background-color', 'lavender')], ['Its corners are right', style('.ghost', 'border-radius', '60px 60px 10px 10px')], ['The eyes stand side by side', row('.eye')], ['They are 20 pixels apart', style('.eyes', 'column-gap', '20px')], ['The space above them is right', style('.eyes', 'padding-top', '50px')], ['They are 20 pixels wide', style('.eye', 'width', '20px')], ['They are 20 pixels high', style('.eye', 'height', '20px')], ['They are round', style('.eye', 'border-radius', '50%')], ['They are black', style('.eye', 'background-color', 'black')]],
    }),
    task('expert', 'A ticket', {
      prompt: 'Write the CSS for this ticket:\n\n- `.ticket`: a row, with a border of `2px solid indigo`, corners of `16px`, just as wide as its content\n- `.main`: a padding of `16px`, `200px` wide\n- `.stub`: a padding of `16px`, a line on its left of `2px dashed indigo`, background `thistle`, and the right corners round with `14px`, so that the color stays inside',
      starter: page('', '<div class="ticket">\n  <div class="main">\n    <strong>Night train</strong>\n    <p>Bed 14, bottom</p>\n  </div>\n  <div class="stub">$49</div>\n</div>'),
      hint: 'The dashed line belongs to `.stub`, as its `border-left`. Its corners are `0 14px 14px 0`.',
      solution: page('.ticket {\n  display: flex;\n  border: 2px solid indigo;\n  border-radius: 16px;\n  width: fit-content;\n}\n\n.main {\n  padding: 16px;\n  width: 200px;\n}\n\n.stub {\n  padding: 16px;\n  border-left: 2px dashed indigo;\n  background-color: thistle;\n  border-radius: 0 14px 14px 0;\n}', '<div class="ticket">\n  <div class="main">\n    <strong>Night train</strong>\n    <p>Bed 14, bottom</p>\n  </div>\n  <div class="stub">$49</div>\n</div>'),
      tests: [['The two parts stand side by side', row('.ticket > div')], ['The ticket has its border', style('.ticket', 'border', '2px solid indigo')], ['Its corners are round', style('.ticket', 'border-radius', '16px')], ['It is as wide as its content', codeHas('\\.ticket\\s*\\{[^}]*(width\\s*:\\s*(fit|max)-content|display\\s*:\\s*inline-flex)')], ['Both parts have a padding of 16 pixels', style('.main, .stub', 'padding', '16px')], ['The line between them is dashed', style('.stub', 'border-left', '2px dashed indigo')], ['The stub is thistle', style('.stub', 'background-color', 'thistle')], ['Its right corners are round', style('.stub', 'border-radius', '0 14px 14px 0')], ['The price is still there', text('.stub', '$49')]],
    }),
  ],
  questions: [
    mc('Why does `border: 2px red` show nothing?', ['The kind of line is missing', 'The line is too thin', 'Red doesn\'t work for borders', 'The box has no text'], 0, 'Without a kind such as `solid` it is `none`.', shows('<style>p { border: 2px red; }</style><p>a</p>', style('p', 'border-top-width', '0px'))),
    mc('Which kind of line has gaps like a coupon?', ['`dashed`', '`solid`', '`double`', '`none`'], 0, '`dotted` has gaps as well, but it is made of dots.'),
    mc('What does `border-radius: 20px 0 0 0` do?', ['It rounds only the top left corner', 'It rounds all corners', 'It rounds the top two corners', 'It rounds only the bottom right corner'], 0, 'It goes around like a clock, and starts at the top left.', shows('<style>p { border-radius: 20px 0 0 0; }</style><p>a</p>', style('p', 'border-top-left-radius', '20px'))),
    mc('How do you make a circle?', ['Same width and height, with `border-radius: 50%`', 'With `shape: circle`', 'With `border: round`', 'With `border-radius: 0`'], 0, 'If the width and the height differ, you get an oval.'),
    mc('First comes `border: 1px solid gray`, then `border-left: 5px solid red`. What do you see?', ['Three gray sides, and red on the left', 'Four gray sides', 'Four red sides', 'Only the red line'], 0, 'The later line changes one side.', shows('<style>p { border: 1px solid gray; border-left: 5px solid red; }</style><p>a</p>', style('p', 'border-left', '5px solid red'))),
    mc('And the other way round: first `border-left`, then `border`?', ['Four gray sides', 'Three gray sides, and red on the left', 'No border', 'Four red sides'], 0, '`border` sets all four sides again.', shows('<style>p { border-left: 5px solid red; border: 1px solid gray; }</style><p>a</p>', style('p', 'border-left', '1px solid gray'))),
    mc('Can a box without a border have round corners?', ['Yes, its background follows them', 'No, corners need a border', 'Only if it is a picture', 'Only on phones'], 0, 'Most round boxes that you see have no border.'),
    mc('What is `.row:last-child`?', ['The last element in its box, if it has the class `row`', 'The last word in a row', 'Every row except the last', 'The child of a row'], 0, 'It is useful when the last one should have no line.', shows('<style>.row:last-child { color: red; }</style><div><p class="row">a</p><p class="row">b</p></div>', style('.row:first-child', 'color', 'black'))),
    qShort('Which property rounds the corners?', 'border-radius', 'For example `border-radius: 8px;`'),
  ],
})
