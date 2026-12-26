// Boxes: Margins that meet. Collapsing, one direction, auto on one side and negative margins.
import { code, codeHas, codeHasNot, column, count, fits, gap, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task } from '../_builders.mjs'

const STEPS = '<div class="step">Wash</div>\n<div class="step">Rinse</div>\n<div class="step">Dry</div>'

export default makeTopic({
  id: 'margins',
  title: 'Margins that meet',
  paragraphs: [
    'Margins have a will of their own. Once you know their three habits, they will do what you want.',
    `**First: margins above each other don't add up.** If one box wants 30 pixels below it, and the next one wants 10 above it, the space is 30. The larger one counts. People say the margins **collapse**:\n\n${code('<style>', '  .a { margin-bottom: 30px; background-color: gold; }', '  .b { margin-top: 10px; background-color: orange; }', '</style>', '', '<div class="a">30 below me</div>', '<div class="b">10 above me</div>')}`,
    'Side by side it is different: there they do add up. And in a row or column with `display: flex`, they never collapse.',
    `**Second: a margin can get out of its box.** If the first element in a box has a margin at the top, and there is no padding or border in between, it pushes the whole box down instead:\n\n${code('<style>', '  .box {', '    background-color: lightblue;', '  }', '</style>', '', '<div class="box">', '  <h2>Where is the space above me?</h2>', '</div>')}`,
    'The cure is a padding on the box, or `margin-top: 0` for its first element.',
    'A good habit against all this: use margins only in **one** direction, for example always at the bottom. Then you never have to think about which one wins.',
    `**Third: \`auto\` takes all the free space.** On both sides, it puts a box in the middle. On the left alone, it pushes the box to the right:\n\n${code('<style>', '  .me {', '    width: 150px;', '    margin-left: auto;', '    background-color: lightgreen;', '  }', '</style>', '', '<div class="me">I am on the right</div>')}`,
    'And margins can be **negative**. `margin-top: -20px` pulls a box up, over the one before it. That is good for pictures that overlap a little. A padding can\'t be negative.',
  ],
  sandboxCode: page('.step {\n  background-color: lightblue;\n  padding: 8px;\n  margin-top: 10px;\n  margin-bottom: 30px;\n}', STEPS),
  sandboxSnippets: [
    snippet('It pushes the box down', page('.a, .b {\n  background-color: lightblue;\n}\n\n.b {\n  padding: 1px;\n}', '<div class="a">\n  <h2>My margin gets out</h2>\n</div>\n<div class="b">\n  <h2>Mine stays in</h2>\n</div>')),
    snippet('Pulled up', page('.photo {\n  background-color: skyblue;\n  height: 100px;\n}\n\n.name {\n  background-color: white;\n  border: 1px solid gray;\n  width: 160px;\n  margin: -20px auto 0;\n  text-align: center;\n}', '<div class="photo"></div>\n<div class="name">Lake Ohrid</div>')),
    snippet('Except the last', page('.item {\n  background-color: gold;\n}\n\n.item:not(:last-child) {\n  margin-bottom: 16px;\n}', '<div class="item">One</div>\n<div class="item">Two</div>\n<div class="item">No space below me</div>\n<p>Next part</p>')),
  ],
  readMore: MDN('Web/CSS/Guides/Box_model/Margin_collapsing', 'MDN: Margin collapsing'),
  challenges: [
    task('easy', 'The larger one', {
      prompt: 'Between the two boxes there are 12 pixels. Make it `40px`, by changing only the rule for `.second`.',
      starter: page('.first {\n  background-color: gold;\n  margin-bottom: 12px;\n}\n\n.second {\n  background-color: orange;\n  margin-top: 5px;\n}', '<div class="first">Stop</div>\n<div class="second">Wait</div>'),
      hint: 'The margins don\'t add up. The larger one counts, so it must be 40.',
      solution: page('.first {\n  background-color: gold;\n  margin-bottom: 12px;\n}\n\n.second {\n  background-color: orange;\n  margin-top: 40px;\n}', '<div class="first">Stop</div>\n<div class="second">Wait</div>'),
      tests: [['There are 40 pixels between them', gap('.first, .second', 40)], ['The first rule is the same', style('.first', 'margin-bottom', '12px')]],
    }),
    task('easy', 'To the right', {
      prompt: 'Push the box to the right edge with a margin.',
      starter: page('.total {\n  width: 140px;\n  background-color: lightgreen;\n  padding: 8px;\n}', '<p>Two coffees, one cake</p>\n<div class="total">Total: $11</div>'),
      hint: '`auto` takes all the free space. It has to be on the **left** side.',
      solution: page('.total {\n  width: 140px;\n  background-color: lightgreen;\n  padding: 8px;\n  margin-left: auto;\n}', '<p>Two coffees, one cake</p>\n<div class="total">Total: $11</div>'),
      tests: [['The free space is on the left', style('.total', 'margin-left', 'auto')], ['There is none on the right', style('.total', 'margin-right', '0px')], ['It is still 140 pixels wide', style('.total', 'width', '140px')], ['A margin does it', codeHas('margin[^;}]*auto')]],
    }),
    task('easy', 'One direction', {
      prompt: 'These boxes have margins at the top **and** at the bottom. Use only the bottom one, with `16px`. The space between the boxes stays the same.',
      starter: page('.step {\n  background-color: lightblue;\n  margin-top: 16px;\n  margin-bottom: 16px;\n}', STEPS),
      hint: 'Delete one line.',
      solution: page('.step {\n  background-color: lightblue;\n  margin-bottom: 16px;\n}', STEPS),
      tests: [['There is no margin at the top', style('.step', 'margin-top', '0px')], ['16 pixels at the bottom', style('.step', 'margin-bottom', '16px')], ['The boxes are 16 pixels apart', gap('.step', 16)]],
    }),
    task('medium', 'The space got out', {
      prompt: 'The heading should have some space above it **inside** the blue box. But its margin gets out and pushes the box down. Give the box a padding of `16px`, and the heading no margin at the top.',
      starter: page('.box {\n  background-color: lightblue;\n}', '<div class="box">\n  <h2>Lost and found</h2>\n  <p>One glove, left.</p>\n</div>'),
      hint: 'Two rules: `.box` and `.box h2`.',
      solution: page('.box {\n  background-color: lightblue;\n  padding: 16px;\n}\n\n.box h2 {\n  margin-top: 0;\n}', '<div class="box">\n  <h2>Lost and found</h2>\n  <p>One glove, left.</p>\n</div>'),
      tests: [['The box has a padding of 16 pixels', style('.box', 'padding', '16px')], ['The heading has no margin at the top', style('.box h2', 'margin-top', '0px')], ['The box is still light blue', style('.box', 'background-color', 'lightblue')]],
    }),
    task('medium', 'All but the last', {
      prompt: 'Put `12px` of space below each message, but none below the last one. Don\'t change the HTML.',
      starter: page('.inbox {\n  background-color: whitesmoke;\n  padding: 12px;\n}\n\n.message {\n  background-color: white;\n  padding: 8px;\n}', '<div class="inbox">\n  <div class="message">Are you there?</div>\n  <div class="message">Hello?</div>\n  <div class="message">Never mind.</div>\n</div>'),
      hint: 'Either a rule for `.message:last-child` that sets it to 0, or one for `.message:not(:last-child)`.',
      solution: page('.inbox {\n  background-color: whitesmoke;\n  padding: 12px;\n}\n\n.message {\n  background-color: white;\n  padding: 8px;\n  margin-bottom: 12px;\n}\n\n.message:last-child {\n  margin-bottom: 0;\n}', '<div class="inbox">\n  <div class="message">Are you there?</div>\n  <div class="message">Hello?</div>\n  <div class="message">Never mind.</div>\n</div>'),
      tests: [['The messages are 12 pixels apart', gap('.message', 12)], ['There is no space below the last one', style('.message:last-child', 'margin-bottom', '0px')], ['There are still three messages', count('.inbox > .message', 3)]],
    }),
    task('medium', 'Pulled up', {
      prompt: 'The label should overlap the green box by `15px`. Pull it up.',
      starter: page('.field {\n  background-color: mediumseagreen;\n  height: 100px;\n}\n\n.label {\n  background-color: white;\n  border: 1px solid black;\n  width: 120px;\n  text-align: center;\n}', '<div class="field"></div>\n<div class="label">Soccer field</div>'),
      hint: 'A negative number for the margin at the top.',
      solution: page('.field {\n  background-color: mediumseagreen;\n  height: 100px;\n}\n\n.label {\n  background-color: white;\n  border: 1px solid black;\n  width: 120px;\n  text-align: center;\n  margin-top: -15px;\n}', '<div class="field"></div>\n<div class="label">Soccer field</div>'),
      tests: [['The label overlaps the box by 15 pixels', gap('.field, .label', -15)], ['A margin does it', style('.label', 'margin-top', '-15px')], ['The field is still 100 pixels high', style('.field', 'height', '100px')]],
    }),
    task('hard', 'Who is speaking?', {
      prompt: 'A conversation: the other person is on the left, and you are on the right.\n\n- every `.say` is `200px` wide, with a padding of `10px`, corners of `12px`, and `8px` of space below\n- `.say` is `lightgray`, but with the class `me` it is `lightgreen` and stands on the right',
      starter: page('', '<div class="say">Did you eat my cake?</div>\n<div class="say me">Which cake?</div>\n<div class="say">The one on your nose.</div>'),
      hint: 'In the rule for `.me`: the background, and `margin-left: auto;`.',
      solution: page('.say {\n  width: 200px;\n  padding: 10px;\n  border-radius: 12px;\n  margin-bottom: 8px;\n  background-color: lightgray;\n}\n\n.me {\n  background-color: lightgreen;\n  margin-left: auto;\n}', '<div class="say">Did you eat my cake?</div>\n<div class="say me">Which cake?</div>\n<div class="say">The one on your nose.</div>'),
      tests: [['Each is 200 pixels wide', style('.say', 'width', '200px')], ['The padding is right', style('.say', 'padding', '10px')], ['The corners are round', style('.say', 'border-radius', '12px')], ['They stand below each other', column('.say')], ['8 pixels below each', style('.say', 'margin-bottom', '8px')], ['You are light green', style('.me', 'background-color', 'lightgreen')], ['The others are light gray', style('.say:not(.me)', 'background-color', 'lightgray')], ['You stand on the right', codeHas('\\.me\\s*\\{[^}]*margin[^;}]*auto')], ['The others stand on the left', style('.say:not(.me)', 'margin-left', '0px')]],
    }),
    task('hard', 'Up to the edge', {
      prompt: 'The card has a padding of `20px`, but the banner in it should reach the edges on the left, right and top. Give the banner negative margins, as large as the padding, and `20px` of space below it.',
      starter: page('.card {\n  background-color: seashell;\n  padding: 20px;\n  max-width: 300px;\n}\n\n.banner {\n  background-color: coral;\n  padding: 12px 20px;\n}', '<div class="card">\n  <div class="banner">Sale</div>\n  <p>All umbrellas must go. It is going to be a dry year.</p>\n</div>'),
      hint: 'Four values go around like a clock, from the top: `margin: -20px -20px 20px;` sets the top, the sides and the bottom.',
      solution: page('.card {\n  background-color: seashell;\n  padding: 20px;\n  max-width: 300px;\n}\n\n.banner {\n  background-color: coral;\n  padding: 12px 20px;\n  margin: -20px -20px 20px;\n}', '<div class="card">\n  <div class="banner">Sale</div>\n  <p>All umbrellas must go. It is going to be a dry year.</p>\n</div>'),
      tests: [['It reaches the top', style('.banner', 'margin-top', '-20px')], ['It reaches the left edge', style('.banner', 'margin-left', '-20px')], ['It reaches the right edge', style('.banner', 'margin-right', '-20px')], ['20 pixels below it', style('.banner', 'margin-bottom', '20px')], ['The card still has its padding', style('.card', 'padding', '20px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A calm page', {
      prompt: 'Every margin on this page was guessed. Bring some order into it:\n\n- `h1`, `h2` and `p` have no margin at the top\n- below `h1` and `p` there are `16px`, and below `h2` there are `8px`\n- above each `.part` there are `40px`. Only this rule uses `margin-top`\n- the last paragraph in each part has no margin',
      starter: page('h1 {\n  margin: 7px 0 31px;\n}\n\nh2 {\n  margin: 55px 0 3px;\n}\n\np {\n  margin: 11px 0 26px;\n}', '<h1>Beekeeping</h1>\n<p>It begins with one box.</p>\n<div class="part">\n  <h2>Spring</h2>\n  <p>The bees wake up.</p>\n  <p>So do you.</p>\n</div>\n<div class="part">\n  <h2>Fall</h2>\n  <p>Honey, at last.</p>\n</div>'),
      hint: 'For example `margin: 0 0 16px;` for `h1, p`. The last paragraph is `.part p:last-child`.',
      solution: page('h1, p {\n  margin: 0 0 16px;\n}\n\nh2 {\n  margin: 0 0 8px;\n}\n\n.part {\n  margin-top: 40px;\n}\n\n.part p:last-child {\n  margin: 0;\n}', '<h1>Beekeeping</h1>\n<p>It begins with one box.</p>\n<div class="part">\n  <h2>Spring</h2>\n  <p>The bees wake up.</p>\n  <p>So do you.</p>\n</div>\n<div class="part">\n  <h2>Fall</h2>\n  <p>Honey, at last.</p>\n</div>'),
      tests: [['Nothing has a margin at the top', style('h1, h2, p', 'margin-top', '0px')], ['16 pixels below `h1`', style('h1', 'margin-bottom', '16px')], ['8 pixels below `h2`', style('h2', 'margin-bottom', '8px')], ['16 pixels below a paragraph', style('body > p, .part p:not(:last-child)', 'margin-bottom', '16px')], ['The last one in a part has none', style('.part p:last-child', 'margin-bottom', '0px')], ['40 pixels above each part', style('.part', 'margin-top', '40px')], ['The two parts are 40 pixels apart', gap('.part', 40)]],
    }),
    task('expert', 'A stack of photos', {
      prompt: 'Lay three cards on top of each other, like photos on a table:\n\n- each `.photo` is `180px` wide and `90px` high, with a border of `6px solid white`\n- the second and the third are pulled up, so that they overlap the one before by `40px`\n- the second is moved `40px` to the right, and the third `80px`',
      starter: page('body {\n  background-color: saddlebrown;\n}\n\n.one {\n  background-color: skyblue;\n}\n\n.two {\n  background-color: gold;\n}\n\n.three {\n  background-color: salmon;\n}', '<div class="photo one"></div>\n<div class="photo two"></div>\n<div class="photo three"></div>'),
      hint: '`margin-top: -40px;` for the second and the third. The way to the right is `margin-left`.',
      solution: page('body {\n  background-color: saddlebrown;\n}\n\n.photo {\n  width: 180px;\n  height: 90px;\n  border: 6px solid white;\n}\n\n.one {\n  background-color: skyblue;\n}\n\n.two {\n  background-color: gold;\n  margin-top: -40px;\n  margin-left: 40px;\n}\n\n.three {\n  background-color: salmon;\n  margin-top: -40px;\n  margin-left: 80px;\n}', '<div class="photo one"></div>\n<div class="photo two"></div>\n<div class="photo three"></div>'),
      tests: [['Each is 180 pixels wide', style('.photo', 'width', '180px')], ['Each is 90 pixels high', style('.photo', 'height', '90px')], ['Each has a white border', style('.photo', 'border', '6px solid white')], ['The second overlaps the first', style('.two', 'margin-top', '-40px')], ['The third overlaps the second', style('.three', 'margin-top', '-40px')], ['The second is moved by 40 pixels', style('.two', 'margin-left', '40px')], ['The third by 80', style('.three', 'margin-left', '80px')], ['The first isn\'t pulled up', style('.one', 'margin-top', '0px')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('One box has `margin-bottom: 25px`, the one below it `margin-top: 40px`. How far apart are they?', ['40 pixels', '65 pixels', '25 pixels', '15 pixels'], 0, 'The larger one counts.', shows('<style>.a { margin-bottom: 25px; } .b { margin-top: 40px; }</style><div class="a">a</div><div class="b">b</div>', gap('.a, .b', 40))),
    mc('In a column with `display: flex`, both have a margin of 20 pixels. How far apart are they?', ['40 pixels', '20 pixels', '0 pixels', '10 pixels'], 0, 'There, margins never collapse.', shows('<style>div { display: flex; flex-direction: column; } p { margin: 20px; }</style><div><p>a</p><p>b</p></div>', gap('p', 40))),
    mc('What does `margin-left: auto` do to a box with a `width`?', ['It pushes the box to the right', 'It pushes the box to the left', 'It puts the box in the middle', 'Nothing'], 0, 'All the free space is on its left.'),
    mc('Can a padding be negative?', ['No, only a margin can', 'Yes, both can', 'Yes, but only at the top', 'No, and a margin can\'t either'], 0, 'The browser ignores a negative padding.', shows('<style>p { margin-top: -5px; }</style><p>a</p>', style('p', 'margin-top', '-5px'))),
    mc('What does `margin-top: -10px` do?', ['It pulls the box up, over the one before it', 'It makes the box 10 pixels smaller', 'It pushes the box down', 'It cuts off its text'], 0, 'The boxes then overlap.', shows('<style>div { margin: 0; } .b { margin-top: -10px; }</style><div>a<br>a</div><div class="b">b</div>', gap('div', -10))),
    mc('The margin of a heading pushes its box down, and there is no space inside. What helps?', ['A padding on the box', 'A larger margin', 'A border on the heading', 'Bold text'], 0, 'With a padding or a border in between, the margin can\'t get out.'),
    mc('Why do many people use margins only at the bottom?', ['They never have to think about which margin wins', 'Margins at the top are forbidden', 'It loads faster', 'Phones ignore the top'], 0, 'One direction is easier to follow.'),
    mc('What does `:not(:last-child)` pick?', ['Every element except the last one in its box', 'Only the last one', 'Only the first one', 'Nothing'], 0, 'It is good for the space between things.', shows('<style>p:not(:last-child) { color: red; }</style><div><p>a</p><p>b</p></div>', style('p:last-child', 'color', 'black'))),
    qShort('Which word says that a margin takes all the free space?', 'auto', 'On both sides it puts the box in the middle.'),
  ],
})
