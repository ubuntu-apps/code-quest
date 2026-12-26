// Movement and effects: Cut out. clip-path with circle, ellipse, inset and polygon.
import { count, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, frame, has, inside, on, sheet, styled } from '../_css.mjs'

const THREE = inside('row', 'shape', '', '', '').replace('class="shape"', 'class="shape one"').replace('class="shape">', 'class="shape two">').replace('class="shape">', 'class="shape three">')
const LOOK = '.row{display:flex;flex-wrap:wrap;gap:16px} .shape{width:90px;height:90px;background-color:tomato} .one{clip-path:circle(50%)} .two{clip-path:polygon(50% 0, 100% 100%, 0 100%)} .three{clip-path:inset(10px 0 10px 0 round 20px)}'
const TRI = 'polygon(50% 0, 100% 100%, 0 100%)'
const ARROW = 'polygon(0 0, 80% 0, 100% 50%, 80% 100%, 0 100%)'

export default makeTopic({
  id: 'shapes',
  title: 'Cut out',
  paragraphs: [
    'All boxes are square. With `clip-path`, you take the scissors, and cut out a shape. Everything outside of it becomes invisible:',
    demo(sheet(LOOK), THREE),
    '| Shape | What it means |\n| --- | --- |\n| `circle(50%)` | a circle with this radius |\n| `circle(40px at 20% 30%)` | the same, somewhere else |\n| `ellipse(50% 30%)` | an oval: half its width, half its height |\n| `inset(10px 20px)` | cut something off at the edges, in the same order as with `padding` |\n| `polygon(…)` | any shape with corners |',
    '**polygon** is a list of corners with commas in between. Each corner has two numbers: how far from the **left**, and how far from the **top**. A triangle therefore is `polygon(50% 0, 100% 100%, 0 100%)`: middle at the top, bottom right, bottom left.',
    'Draw the box on paper first, write the numbers at the corners, and then go around once.',
    'What is cut off also can\'t be clicked. And its place in the page stays: it is only invisible. Shadows with `box-shadow` are cut off, too. For those, there is `filter: drop-shadow()` on the element **around** it.',
    '**It can move.** If both shapes are of the same kind, for example two circles, or two polygons with equally many corners, the change is soft. That\'s how a picture can open like an eye.',
  ],
  sandboxCode: page(sheet(LOOK), THREE),
  sandboxSnippets: [
    snippet('A picture in a circle', page(sheet('img{width:240px;clip-path:circle(38% at 50% 50%)}'), '<img src="cat.svg" alt="A cat">')),
    snippet('It opens', page(sheet('img{width:260px;clip-path:circle(20%);transition:clip-path 0.5s} img:hover{clip-path:circle(75%)}'), '<img src="beach.svg" alt="A beach">')),
    snippet('A slanted edge', page(sheet('body{margin:0} header{padding:40px 24px 80px;background-color:darkslateblue;color:white;clip-path:polygon(0 0, 100% 0, 100% 75%, 0 100%)}'), '<header>\n  <h1>Slanted</h1>\n</header>\n<p>And here it goes on.</p>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/clip-path', 'MDN: clip-path'),
  challenges: [
    styled('easy', 'Through the keyhole', {
      html: '<img src="cat.svg" alt="A cat">', before: sheet('img{width:240px}'), after: sheet('img{width:240px;clip-path:circle(35%)}'),
      prompt: 'Cut a circle out of the picture, with a radius of `35%`.',
      hint: '`clip-path: circle(35%);`',
      tests: [['Only a circle is left', style('img', 'clip-path', 'circle(35%)')]],
    }),
    styled('easy', 'A triangle', {
      html: '<div class="mountain"></div>', before: sheet('.mountain{width:200px;height:140px;background-color:slategray}'), after: sheet(`.mountain{width:200px;height:140px;background-color:slategray;clip-path:${TRI}}`),
      prompt: 'Make a mountain out of the box, with three corners: `50% 0`, `100% 100%`, and `0 100%`.',
      hint: 'The corners stand in `polygon(…)`, with commas in between.',
      tests: [['It is a mountain', style('.mountain', 'clip-path', TRI)]],
    }),
    styled('easy', 'Trim the edge', {
      html: '<img src="mountain.svg" alt="A mountain">', before: sheet('img{width:260px}'), after: sheet('img{width:260px;clip-path:inset(20px)}'),
      prompt: 'Cut `20px` off the picture on all four sides.',
      hint: '`inset(20px)`',
      tests: [['All edges are trimmed', style('img', 'clip-path', 'inset(20px)')]],
    }),
    styled('medium', 'An arrow', {
      html: '<div class="sign">This way</div>', before: sheet('.sign{width:180px;padding:20px;background-color:seagreen;color:white}'), after: sheet(`.sign{width:180px;padding:20px;background-color:seagreen;color:white;clip-path:${ARROW}}`),
      prompt: 'Turn the sign into an arrow to the right. It has five corners, clockwise from the upper left:\n\n1. `0 0`\n2. `80% 0`\n3. the tip: right, at half the height\n4. `80% 100%`\n5. `0 100%`',
      hint: 'Right is `100%`, half the height is `50%`.',
      tests: [['It is an arrow', style('.sign', 'clip-path', ARROW)]],
    }),
    styled('medium', 'A slanted header', {
      html: '<header>\n  <h1>The leaning tower</h1>\n</header>\n<p>It has been falling for 800 years.</p>', before: sheet('body{margin:0} header{padding:32px 24px 72px;background-color:indianred;color:white}'), after: sheet('body{margin:0} header{padding:32px 24px 72px;background-color:indianred;color:white;clip-path:polygon(0 0, 100% 0, 100% 100%, 0 70%)}'),
      prompt: 'Let the lower edge of the header be slanted: on the right, it goes to the very bottom, on the left only to `70%`. Go clockwise from the upper left.',
      hint: 'The four corners are: top left, top right, bottom right, and `0 70%`.',
      tests: [['The edge is slanted', style('header', 'clip-path', 'polygon(0 0, 100% 0, 100% 100%, 0 70%)')]],
    }),
    styled('medium', 'The eye opens', {
      html: '<img src="beach.svg" alt="A beach">', before: sheet('img{width:280px}'), after: sheet('img{width:280px;clip-path:ellipse(50% 5%);transition:clip-path 0.4s} img:hover{clip-path:ellipse(50% 40%)}'),
      prompt: 'Normally, you see only a narrow slit: `ellipse(50% 5%)`. With the mouse, it opens to `ellipse(50% 40%)`, softly in `0.4s`.',
      hint: 'The `transition` is for `clip-path`.',
      tests: [['There is a slit', style('img', 'clip-path', 'ellipse(50% 5%)')], ['It is soft', style('img', 'transition', 'clip-path 0.4s')], ['With the mouse, it opens', has('img:hover', 'clip-path', 'ellipse\\(\\s*50%\\s+40%')]],
    }),
    styled('hard', 'Think in corners', {
      html: '<div class="hex">Honey</div>', before: sheet('.hex{width:160px;height:140px;line-height:140px;text-align:center;font-weight:bold;background-color:orange}'), after: sheet('.hex{width:160px;height:140px;line-height:140px;text-align:center;font-weight:bold;background-color:orange;clip-path:polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)}'),
      prompt: 'Cut out a honeycomb with six corners. The upper edge goes from `25%` to `75%`, and so does the lower one. The other two corners are on the very right and on the very left, at half the height.\n\nBegin with the upper left corner, and go clockwise.',
      hint: 'Upper edge: `25% 0, 75% 0`. Then the right corner: `100% 50%`.',
      tests: [['It is a honeycomb', style('.hex', 'clip-path', 'polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)')]],
    }),
    styled('hard', 'A shadow for the triangle', {
      html: '<div class="holder">\n  <div class="tent">Tent</div>\n</div>', before: sheet('.tent{width:180px;height:140px;line-height:190px;text-align:center;background-color:gold;box-shadow:0 8px 6px gray;clip-path:polygon(50% 0, 100% 100%, 0 100%)}'), after: sheet('.holder{filter:drop-shadow(0 8px 6px gray)} .tent{width:180px;height:140px;line-height:190px;text-align:center;background-color:gold;clip-path:polygon(50% 0, 100% 100%, 0 100%)}'),
      prompt: 'The tent has a shadow, but the scissors have cut it off. Take it away there, and give `.holder` a `drop-shadow` with the same values. It lies around the tent, so it isn\'t cut.',
      hint: '`filter: drop-shadow(0 8px 6px gray);`',
      tests: [['The shadow comes from outside', style('.holder', 'filter', 'drop-shadow(0 8px 6px gray)')], ['The tent has none itself', style('.tent', 'box-shadow', 'none')], ['It is still a tent', style('.tent', 'clip-path', TRI)]],
    }),
    task('expert', 'A row of flags', {
      prompt: 'Write a `div` with the class `line` and five `span` with the letters `P`, `A`, `R`, `T` and `Y`.\n\n- `.line` is a flex row with a gap of `6px`, and a line on top of `4px solid saddlebrown`\n- each `span` takes an equal share (`flex: 1`), is `90px` high, has centered, bold, `white` text, and a padding of `16px 0 0`, which counts as part of it\n- it is cut into a flag that hangs down with its tip: a triangle with the corners top left, top right, and `50%` at the very bottom\n- the odd ones are `crimson`, the even ones `darkorange`',
      starter: page('', ''),
      hint: '`polygon(0 0, 100% 0, 50% 100%)`',
      solution: page(sheet('.line{display:flex;gap:6px;border-top:4px solid saddlebrown} .line span{flex:1;height:90px;box-sizing:border-box;padding:16px 0 0;text-align:center;font-weight:bold;color:white;clip-path:polygon(0 0, 100% 0, 50% 100%)} .line span:nth-child(odd){background-color:crimson} .line span:nth-child(even){background-color:darkorange}'), '<div class="line">\n  <span>P</span>\n  <span>A</span>\n  <span>R</span>\n  <span>T</span>\n  <span>Y</span>\n</div>'),
      tests: [['There are five flags', count('.line > span', 5)], ['The first is a P', text('.line > span:first-child', 'P')], ['The last a Y', text('.line > span:last-child', 'Y')], ...on('.line', { 'They hang in a row': 'display: flex', 'With a gap': 'column-gap: 6px', 'On a rope': 'border-top: 4px solid saddlebrown' }), ...on('.line > span', { 'All are equally wide': 'flex-grow: 1', 'They are 90 pixels high': 'height: 90px', 'With their padding': 'box-sizing: border-box', 'The letters have air above': 'padding: 16px 0 0', 'They are centered': 'text-align: center', 'They are white': 'color: white', 'They are bold': 'font-weight: 700', 'The flags have a tip': 'clip-path: polygon(0 0, 100% 0, 50% 100%)' }), ['The odd ones are red', style('.line > span:nth-child(odd)', 'background-color', 'crimson')], ['The even ones orange', style('.line > span:nth-child(even)', 'background-color', 'darkorange')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'The curtain rises', {
      html: '<div class="stage">\n  <h1>The Snail</h1>\n  <p>A drama in one very long act</p>\n</div>', before: sheet('.stage{padding:50px 20px;text-align:center;background-color:darkred;color:gold}'), after: sheet('.stage{padding:50px 20px;text-align:center;background-color:darkred;color:gold;animation:open 1.5s ease-in-out} @keyframes open{from{clip-path:polygon(50% 0, 50% 0, 50% 100%, 50% 100%)} to{clip-path:polygon(0 0, 100% 0, 100% 100%, 0 100%)}}'),
      prompt: 'The stage opens from the middle to both sides. Write the keyframes `open` with two polygons of four corners each:\n\n- at the start, all four stand in the middle: `50% 0, 50% 0, 50% 100%, 50% 100%`\n- at the end, they stand in the four corners of the box, clockwise from the upper left\n\n`.stage` plays them in `1.5s` with `ease-in-out`.',
      hint: 'The end is `polygon(0 0, 100% 0, 100% 100%, 0 100%)`.',
      tests: [['It starts closed', frame('open', 'from|0%', 'clip-path', 'polygon\\(\\s*50%\\s+0%?\\s*,\\s*50%\\s+0%?\\s*,\\s*50%\\s+100%\\s*,\\s*50%\\s+100%\\s*\\)')], ['It ends open', frame('open', 'to|100%', 'clip-path', 'polygon\\(\\s*0%?\\s+0%?\\s*,\\s*100%\\s+0%?\\s*,\\s*100%\\s+100%\\s*,\\s*0%?\\s+100%\\s*\\)')], ...on('.stage', { 'The stage opens': 'animation-name: open', 'In 1.5 seconds': 'animation-duration: 1.5s', 'Gently': 'animation-timing-function: ease-in-out' })],
    }),
  ],
  questions: [
    mc('What happens to what lies outside of a `clip-path`?', ['It becomes invisible, but its place stays', 'It moves into the next line', 'It turns gray', 'It is deleted from the HTML'], 0, 'And it can\'t be clicked any more.'),
    mc('In `polygon(100% 0, …)`, where is this corner?', ['Top right', 'Top left', 'Bottom right', 'Bottom left'], 0, 'First from the left, then from the top.'),
    mc('What does `polygon(0 0, 100% 0, 0 100%)` cut out?', ['A triangle', 'A square', 'A circle', 'A star'], 0, 'It has three corners.', shows(page(sheet('p{clip-path:polygon(0 0, 100% 0, 0 100%)}'), '<p>a</p>'), style('p', 'clip-path', 'polygon(0 0, 100% 0, 0 100%)'))),
    mc('What does `inset(0 30px)` do?', ['It cuts 30 pixels off on the left and on the right', 'It cuts 30 pixels off at the top', 'It moves by 30 pixels', 'It makes round corners'], 0, 'The order is the same as with `padding`.'),
    mc('When can two polygons change softly into each other?', ['If they have equally many corners', 'Always', 'Never', 'Only if they are equally large'], 0, 'Each corner needs a goal.'),
    mc('A cut-out star should have a shadow. Where does it belong?', ['As a `drop-shadow` on the element around it', 'As a `box-shadow` on the star', 'Into the `polygon`', 'On the `body`'], 0, 'Otherwise the scissors cut it off, too.'),
    mc('How many corners does an arrow like a signpost have, straight on one side and pointed on the other?', ['5', '3', '4', '8'], 0, 'Four like a box, and the tip.'),
    mc('What is `circle(40px at 0 0)`?', ['A circle around the upper left corner', 'A circle in the middle', 'A very small circle', 'A mistake'], 0, 'You only see a quarter of it.'),
    qShort('Which shape in `clip-path` can have any number of corners?', 'polygon', 'It means "many corners".'),
  ],
})
