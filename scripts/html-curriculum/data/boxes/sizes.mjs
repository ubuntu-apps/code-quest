// Boxes: How wide, how high. Percent, max-width, min-width, min-height and why a fixed height is risky.
import { code, codeHas, codeHasNot, count, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const BARS = '<div class="bar one">Monday</div>\n<div class="bar two">Tuesday</div>\n<div class="bar three">Wednesday</div>'

export default makeTopic({
  id: 'box_sizes',
  title: 'How wide, how high',
  paragraphs: [
    'If you say nothing, a box such as a `div` or a `p` is as **wide** as the space it gets, and as **high** as its content. That is a very good default. This lesson is about the times when you want something else.',
    `**Percent** means: this part of the box around it. \`width: 50%\` is always half, on every screen:\n\n${code('<style>', '  .bar {', '    background-color: gold;', '    width: 50%;', '  }', '</style>', '', '<div class="bar">Half</div>')}`,
    '**Limits** are often better than a fixed number:\n\n- `max-width: 400px`: never wider than that, but narrower if there is no room\n- `min-width: 100px`: never narrower than that',
    `The two work well together with percent. This box takes 80% of the space, but it stops at 300 pixels:\n\n${code('<style>', '  .box {', '    width: 80%;', '    max-width: 300px;', '    background-color: lightgreen;', '  }', '</style>', '', '<div class="box">Switch between Phone and Computer</div>')}`,
    `**The height** is a trap. With \`height: 40px\` the box stays that small, even if the text needs more, and the text runs out at the bottom. \`min-height\` says "at least", so the box can still grow:\n\n${code('<style>', '  .box {', '    width: 150px;', '    background-color: pink;', '  }', '', '  .fixed { height: 40px; margin-bottom: 60px; }', '  .free { min-height: 40px; }', '</style>', '', '<div class="box fixed">This text is too long for its box.</div>', '<div class="box free">This text is not too long for its box.</div>')}`,
    'If the box holds text, use `min-height`. A fixed `height` is fine for things without text: a line, a color, a picture.',
    '`width: fit-content` makes a box just as wide as its content. That is handy for labels.',
    'And `vh` measures the screen: `min-height: 100vh` is at least as high as the whole window.',
  ],
  sandboxCode: page('.bar {\n  background-color: gold;\n  margin-bottom: 8px;\n}\n\n.one {\n  width: 25%;\n}\n\n.two {\n  width: 50%;\n}\n\n.three {\n  width: 100%;\n}', BARS),
  sandboxSnippets: [
    snippet('Percent of what?', page('.outer {\n  width: 200px;\n  background-color: lightgray;\n}\n\n.inner {\n  width: 50%;\n  background-color: orange;\n}', '<div class="outer">\n  <div class="inner">100 px</div>\n</div>')),
    snippet('Just wide enough', page('.label {\n  width: fit-content;\n  background-color: gold;\n  padding: 4px 12px;\n}', '<div class="label">New</div>\n<br>\n<div class="label">New, but with more words</div>')),
    snippet('As high as the window', page('body {\n  margin: 0;\n}\n\n.start {\n  min-height: 100vh;\n  background-color: skyblue;\n}', '<div class="start">Good morning</div>\n<p>You have to scroll to see me.</p>')),
  ],
  readMore: MDN('Learn_web_development/Core/Styling_basics/Sizing', 'MDN: Sizing items'),
  challenges: [
    task('easy', 'Half', {
      prompt: 'Make the box half as wide as the page.',
      starter: page('.box {\n  background-color: orange;\n}', '<div class="box">Half time</div>'),
      hint: 'Half is `50%`.',
      solution: page('.box {\n  background-color: orange;\n  width: 50%;\n}', '<div class="box">Half time</div>'),
      tests: [['On a phone it is half as wide as the page', style('.box', 'width', '50%', PHONE)], ['On a computer, too', style('.box', 'width', '50%')]],
    }),
    task('easy', 'Not too wide', {
      prompt: 'The text should never be wider than `420px`. On a phone it may get narrower.',
      starter: page('.text {\n  background-color: lightyellow;\n}', '<div class="text">\n  <p>Our boat leaves every day at ten, if the captain is awake.</p>\n</div>'),
      hint: 'A limit, not a command: `max-width`.',
      solution: page('.text {\n  background-color: lightyellow;\n  max-width: 420px;\n}', '<div class="text">\n  <p>Our boat leaves every day at ten, if the captain is awake.</p>\n</div>'),
      tests: [['The limit is 420 pixels', style('.text', 'max-width', '420px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('easy', 'A thin line', {
      prompt: 'This empty `div` should be a line: `4px` high, `120px` wide, in `teal`. It has no text, so a fixed height is fine.',
      starter: page('.line {\n  \n}', '<h1>About us</h1>\n<div class="line"></div>'),
      hint: 'Three lines: `width`, `height` and `background-color`.',
      solution: page('.line {\n  width: 120px;\n  height: 4px;\n  background-color: teal;\n}', '<h1>About us</h1>\n<div class="line"></div>'),
      tests: [['It is 4 pixels high', style('.line', 'height', '4px')], ['It is 120 pixels wide', style('.line', 'width', '120px')], ['It is teal', style('.line', 'background-color', 'teal')]],
    }),
    task('medium', 'The text runs out', {
      prompt: 'On a phone, the text runs out of its box at the bottom. The box should be **at least** `60px` high, but grow with its text.',
      starter: page('.note {\n  background-color: khaki;\n  width: 200px;\n  height: 60px;\n}', '<div class="note">Please feed the fish, but not the orange one. It has already had its breakfast, and it is lying when it says it hasn\'t.</div>\n<p>Thank you!</p>'),
      hint: 'Change `height` into `min-height`.',
      solution: page('.note {\n  background-color: khaki;\n  width: 200px;\n  min-height: 60px;\n}', '<div class="note">Please feed the fish, but not the orange one. It has already had its breakfast, and it is lying when it says it hasn\'t.</div>\n<p>Thank you!</p>'),
      tests: [['The box is at least 60 pixels high', style('.note', 'min-height', '60px')], ['There is no fixed height', codeHasNot('[^-]height\\s*:')], ['The width is the same', style('.note', 'width', '200px')]],
    }),
    task('medium', 'A little chart', {
      prompt: 'Show with three bars how many people came: Monday `30%`, Tuesday `55%` and Wednesday `90%` of the width. Each bar is `24px` or more high, `lightskyblue`, and has `6px` of space below it.',
      starter: page('', BARS),
      hint: 'What all have in common goes into `.bar`. The widths go into `.one`, `.two` and `.three`.',
      solution: page('.bar {\n  min-height: 24px;\n  background-color: lightskyblue;\n  margin-bottom: 6px;\n}\n\n.one {\n  width: 30%;\n}\n\n.two {\n  width: 55%;\n}\n\n.three {\n  width: 90%;\n}', BARS),
      tests: [['Monday is 30% wide', style('.one', 'width', '30%')], ['Tuesday is 55% wide', style('.two', 'width', '55%')], ['Wednesday is 90% wide', style('.three', 'width', '90%')], ['The bars are at least 24 pixels high', style('.bar', 'min-height', '24px')], ['They are light sky blue', style('.bar', 'background-color', 'lightskyblue')], ['6 pixels below each', style('.bar', 'margin-bottom', '6px')]],
    }),
    task('medium', 'Wide, but not too wide', {
      prompt: 'The search box takes `90%` of the space, but never more than `480px`, and it stands in the middle.',
      starter: page('.search {\n  border: 2px solid gray;\n  padding: 10px;\n}', '<div class="search">Where to?</div>'),
      hint: '`width`, `max-width`, and `margin: 0 auto;`.',
      solution: page('.search {\n  border: 2px solid gray;\n  padding: 10px;\n  width: 90%;\n  max-width: 480px;\n  margin: 0 auto;\n}', '<div class="search">Where to?</div>'),
      tests: [['It is 90% wide on a phone', style('.search', 'width', '90%', PHONE)], ['It stops at 480 pixels', style('.search', 'max-width', '480px')], ['It is in the middle', codeHas('margin[^;}]*auto')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'Labels', {
      prompt: 'These labels stretch over the whole page. Make each just as wide as its text, but at least `80px`, with the text in the middle.',
      starter: page('.label {\n  background-color: gold;\n  padding: 4px 12px;\n  margin-bottom: 8px;\n}', '<div class="label">Hot</div>\n<div class="label">Without any nuts</div>'),
      hint: '`fit-content` for the width, and `min-width` for the limit.',
      solution: page('.label {\n  background-color: gold;\n  padding: 4px 12px;\n  margin-bottom: 8px;\n  width: fit-content;\n  min-width: 80px;\n  text-align: center;\n}', '<div class="label">Hot</div>\n<div class="label">Without any nuts</div>'),
      tests: [['They are as wide as their text', codeHas('width\\s*:\\s*(fit-content|max-content)|display\\s*:\\s*(table|inline-block)')], ['They are at least 80 pixels wide', style('.label', 'min-width', '80px')], ['The first one is exactly 80', style('.label:first-child, .label:nth-of-type(1)', 'width', '80px')], ['The text is in the middle', style('.label', 'text-align', 'center')], ['There are still two labels', count('.label', 2)]],
    }),
    task('hard', 'Percent in percent', {
      prompt: 'The inner bar shows how full the glass is. The outer one is `80%` of the page wide, and at most `400px`. The inner one is `75%` of the **outer** one. Both are `20px` high.\n\nThe outer bar is `lightgray`, the inner one `dodgerblue`.',
      starter: page('', '<p>Water: 75%</p>\n<div class="glass">\n  <div class="water"></div>\n</div>'),
      hint: 'Percent always counts from the box around it, so just write `75%` for the inner one.',
      solution: page('.glass {\n  width: 80%;\n  max-width: 400px;\n  height: 20px;\n  background-color: lightgray;\n}\n\n.water {\n  width: 75%;\n  height: 20px;\n  background-color: dodgerblue;\n}', '<p>Water: 75%</p>\n<div class="glass">\n  <div class="water"></div>\n</div>'),
      tests: [['The outer bar is 80% wide', style('.glass', 'width', '80%', PHONE)], ['It stops at 400 pixels', style('.glass', 'max-width', '400px')], ['On a computer, the inner one is 300 pixels wide', style('.water', 'width', '300px')], ['On a phone it is 75% as well', style('.water', 'width', '75%', PHONE)], ['Both are 20 pixels high', style('.glass, .water', 'height', '20px')], ['The outer bar is light gray', style('.glass', 'background-color', 'lightgray')], ['The inner one is dodger blue', style('.water', 'background-color', 'dodgerblue')]],
    }),
    task('expert', 'The first screen', {
      prompt: 'Many websites greet you with a box that fills the whole window. Build it:\n\n- the page has no margin\n- `.start` is at least as high as the window, and `lightseagreen`\n- `.text` in it is `85%` wide, at most `520px`, and in the middle\n- the text in it has a `padding-top` of `80px`',
      starter: page('', '<div class="start">\n  <div class="text">\n    <h1>Wild coast</h1>\n    <p>Twelve days on foot, and not one straight road.</p>\n  </div>\n</div>\n<p>Read on below.</p>'),
      hint: 'The whole window is `100vh`. Use `min-height`, so that the box can grow.',
      solution: page('body {\n  margin: 0;\n}\n\n.start {\n  min-height: 100vh;\n  background-color: lightseagreen;\n}\n\n.text {\n  width: 85%;\n  max-width: 520px;\n  margin: 0 auto;\n  padding-top: 80px;\n}', '<div class="start">\n  <div class="text">\n    <h1>Wild coast</h1>\n    <p>Twelve days on foot, and not one straight road.</p>\n  </div>\n</div>\n<p>Read on below.</p>'),
      tests: [['The page has no margin', style('body', 'margin', '0px')], ['The box is at least as high as the window', style('.start', 'min-height', '100vh')], ['It is light sea green', style('.start', 'background-color', 'lightseagreen')], ['The text is 85% wide', style('.text', 'width', '85%', PHONE)], ['It stops at 520 pixels', style('.text', 'max-width', '520px')], ['It is in the middle', codeHas('margin[^;}]*auto')], ['80 pixels above it', style('.text', 'padding-top', '80px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Four bad numbers', {
      prompt: 'This page works on one single screen. Repair it, so that it works everywhere:\n\n- `.page`: at most `700px` wide\n- `.intro`: at least `100px` high, but free to grow\n- `.photo`: never wider than the page (`100%`)\n- `.button`: as wide as its text',
      starter: page('.page {\n  width: 700px;\n}\n\n.intro {\n  height: 100px;\n  background-color: mistyrose;\n}\n\n.photo {\n  width: 640px;\n}\n\n.button {\n  width: 500px;\n  background-color: salmon;\n  padding: 10px;\n}', '<div class="page">\n  <div class="intro">We rent out tents, lamps and very warm sleeping bags. If you bring everything back dry, you get a piece of cake.</div>\n  <img class="photo" src="mountain.svg" alt="Mountains with snow">\n  <div class="button">Ask us</div>\n</div>'),
      hint: '`max-width`, `min-height`, `max-width` again, and `fit-content`.',
      solution: page('.page {\n  max-width: 700px;\n}\n\n.intro {\n  min-height: 100px;\n  background-color: mistyrose;\n}\n\n.photo {\n  max-width: 100%;\n}\n\n.button {\n  width: fit-content;\n  background-color: salmon;\n  padding: 10px;\n}', '<div class="page">\n  <div class="intro">We rent out tents, lamps and very warm sleeping bags. If you bring everything back dry, you get a piece of cake.</div>\n  <img class="photo" src="mountain.svg" alt="Mountains with snow">\n  <div class="button">Ask us</div>\n</div>'),
      tests: [['The page is at most 700 pixels wide', style('.page', 'max-width', '700px')], ['The intro is at least 100 pixels high', style('.intro', 'min-height', '100px')], ['It has no fixed height', codeHasNot('[^-]height\\s*:')], ['The photo is never wider than the page', style('.photo', 'max-width', '100%')], ['The button is as wide as its text', codeHas('\\.button\\s*\\{[^}]*(width\\s*:\\s*(fit|max)-content|display\\s*:\\s*inline-block)')], ['Its text is still there', text('.button', 'Ask us')], ['Nothing sticks out on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('How wide is a `div` if you say nothing?', ['As wide as the space it gets', 'As wide as its text', '100 pixels', '0 pixels'], 0, 'And it is as high as its content.', shows('<div>a</div>', style('div', 'width', '100%'))),
    mc('What does `width: 50%` count from?', ['The box around the element', 'Always the screen', 'The text in the element', 'The height'], 0, 'In a box of 200 pixels, 50% is 100 pixels.', shows('<style>.a { width: 200px; } .b { width: 50%; }</style><div class="a"><div class="b">a</div></div>', style('.b', 'width', '100px'))),
    mc('A box has `width: 80%; max-width: 300px;` in a space of 1000 pixels. How wide is it?', ['300 pixels', '800 pixels', '80 pixels', '1000 pixels'], 0, '80% would be 800, but the limit stops it.', shows('<style>.a { width: 1000px; } .b { width: 80%; max-width: 300px; }</style><div class="a"><div class="b">a</div></div>', style('.b', 'width', '300px'))),
    mc('And in a space of 200 pixels?', ['160 pixels', '300 pixels', '200 pixels', '80 pixels'], 0, '80% of 200 is 160, and that is below the limit.', shows('<style>.a { width: 200px; } .b { width: 80%; max-width: 300px; }</style><div class="a"><div class="b">a</div></div>', style('.b', 'width', '160px'))),
    mc('Why is `height: 50px` risky for a box with text?', ['If the text needs more room, it runs out of the box', 'The text gets smaller', 'The text turns into a picture', 'The page doesn\'t load'], 0, 'With `min-height` the box can grow.'),
    mc('What is `100vh`?', ['The height of the window', '100 pixels', 'The height of the text', 'The width of the page'], 0, '`vh` is one hundredth of the height of the window.'),
    mc('When is a fixed `height` fine?', ['For a box without text, such as a line', 'For a long article', 'For every box', 'Never'], 0, 'Nothing can run out of a colored line.'),
    mc('What does `width: fit-content` do?', ['The box gets as wide as its content', 'The text gets as wide as the box', 'The box fills the page', 'The content is cut off'], 0, 'That fits labels and small buttons.', shows('<style>div { width: fit-content; } p { width: 90px; margin: 0; }</style><div><p>a</p></div>', style('div', 'width', '90px'))),
    qShort('Which property says "at least this high"?', 'min-height', 'The box can be higher, but not lower.'),
  ],
})
