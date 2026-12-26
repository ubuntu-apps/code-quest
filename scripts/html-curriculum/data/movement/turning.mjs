// Movement and effects: Move, turn, grow. translate, rotate, scale, transform and transform-origin.
import { attribute, codeHas, count, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task } from '../_builders.mjs'
import { demo, has, inside, on, sheet, styled } from '../_css.mjs'

const BOX = '.box{width:80px;height:80px;background-color:tomato;color:white}'
const ROW = 'body{padding:24px} .row{display:flex;gap:40px} .box{width:64px;height:64px;background-color:tomato;color:white}'
const THREE = '<div class="row">\n  <div class="box one">Moved</div>\n  <div class="box two">Turned</div>\n  <div class="box three">Grown</div>\n</div>'
const ALL = `${ROW} .one{translate:0 20px} .two{rotate:15deg} .three{scale:1.3}`

export default makeTopic({
  id: 'turning',
  title: 'Move, turn, grow',
  paragraphs: [
    'Before something can move, it has to be able to stand somewhere else. Three properties do that:',
    demo(sheet(ALL), THREE),
    '| Property | What it does | Example |\n| --- | --- | --- |\n| `translate` | moves: to the right, and down | `translate: 20px 0` |\n| `rotate` | turns clockwise | `rotate: 15deg` |\n| `scale` | makes it larger or smaller | `scale: 1.3` |',
    '`deg` means degrees. A full turn is `360deg`, or `1turn`. With a minus, it turns to the left. `scale: 1` is normal, `0.5` is half, `2` is double.',
    '**The others don\'t notice.** With `margin`, all the neighbors would move, too. Here, the place in the page stays free, as if nothing had happened. That\'s why these three are perfect for movement.',
    'Percent in `translate` refers to the element **itself**: `translate: 100% 0` moves it by its own width.',
    '**The fixed point** is the middle. With `transform-origin: top left`, a box turns around its upper left corner, like a picture that hangs on one last nail.',
    'In older code, you will find it all in one property: `transform: translate(20px, 0) rotate(15deg) scale(1.3)`. It still works, and is good for things such as `skew`, which makes a box slanted.',
  ],
  sandboxCode: page(sheet(ALL), THREE),
  sandboxSnippets: [
    snippet('Around a corner', page(sheet(`body{padding:24px} ${BOX} .box{rotate:20deg;transform-origin:top left}`), '<div class="box">One nail left</div>')),
    snippet('A mirror', page(sheet('img{width:140px} .mirror{scale:-1 1}'), '<img src="beach.svg" alt="A beach">\n<img class="mirror" src="beach.svg" alt="The same beach, mirrored">')),
    snippet('Slanted', page(sheet('p{display:inline-block;margin:20px;padding:12px 24px;background-color:gold;font-weight:bold;transform:skewX(-15deg)}'), '<p>Very fast!</p>')),
  ],
  readMore: MDN('Web/CSS/Guides/Transforms/Using', 'MDN: Using CSS transforms'),
  challenges: [
    styled('easy', 'It hangs crooked', {
      html: '<img src="mountain.svg" alt="A mountain">', before: sheet('img{width:200px;margin:30px;border:8px solid saddlebrown}'), after: sheet('img{width:200px;margin:30px;border:8px solid saddlebrown;rotate:4deg}'),
      prompt: 'Turn the picture `4` degrees clockwise. Most people won\'t see it at once. They will just feel strange.',
      hint: '`rotate: 4deg;`',
      tests: [['The picture is turned', style('img', 'rotate', '4deg')]],
    }),
    styled('easy', 'One step to the side', {
      html: inside('row', 'box', 'A', 'B', 'C').replace('box">B', 'box shy">B'), before: sheet(ROW), after: sheet(`${ROW} .shy{translate:0 30px}`),
      prompt: 'Move `.shy` `30px` down. Its neighbors stay where they are.',
      hint: 'First to the right, then down: `0 30px`.',
      tests: [['It moved down', style('.shy', 'translate', '0px 30px')], ['The others stayed', style('.box:not(.shy)', 'translate', 'none')]],
    }),
    styled('easy', 'The proud one', {
      html: inside('row', 'box', 'A', 'B', 'C').replace('box">B', 'box proud">B'), before: sheet(ROW), after: sheet(`${ROW} .proud{scale:1.5}`),
      prompt: 'Make `.proud` one and a half times as large.',
      hint: '`scale: 1.5;`',
      tests: [['It has grown', style('.proud', 'scale', '1.5')], ['Its neighbors didn\'t', style('.box:not(.proud)', 'scale', 'none')]],
    }),
    styled('medium', 'The last nail', {
      html: '<p class="sign">Do not touch</p>', before: sheet('.sign{width:180px;margin:20px;padding:16px;background-color:khaki;border:2px solid black}'), after: sheet('.sign{width:180px;margin:20px;padding:16px;background-color:khaki;border:2px solid black;rotate:25deg;transform-origin:top left}'),
      prompt: 'Somebody touched it. The sign now hangs on its upper left corner: turn it by `25deg` around this corner.',
      hint: '`transform-origin: top left;`',
      tests: [['The sign is turned', style('.sign', 'rotate', '25deg')], ['It hangs on its upper left corner', has('\\.sign', 'transform-origin', '(top\\s+left|left\\s+top|0(%|px)?\\s+0(%|px)?|left\\s+0|0\\s+top)')]],
    }),
    styled('medium', 'One long beach', {
      html: '<div class="beach">\n  <img src="beach.svg" alt="A beach">\n  <img class="right" src="beach.svg" alt="The same beach, mirrored">\n</div>', before: sheet('.beach{display:flex} img{width:150px}'), after: sheet('.beach{display:flex} img{width:150px} .right{scale:-1 1}'),
      prompt: 'Two times the same picture, but they don\'t fit together. Mirror the one with the class `right`, so that both suns stand side by side, and one long beach comes out of it. For that, its width gets the scale `-1`, and its height `1`.',
      hint: 'Two numbers for `scale`: first the width, then the height.',
      tests: [['The right one is mirrored', style('.right', 'scale', '-1 1')], ['The left one isn\'t', style('img:not(.right)', 'scale', 'none')]],
    }),
    styled('medium', 'A stack of notes', {
      html: '<div class="stack">\n  <p>Milk</p>\n  <p>Bread</p>\n  <p>Another cat</p>\n</div>', before: sheet('.stack{display:grid;width:160px;margin:40px} p{grid-area:1 / 1;margin:0;height:120px;padding:12px;background-color:khaki;border:1px solid goldenrod}'), after: sheet('.stack{display:grid;width:160px;margin:40px} p{grid-area:1 / 1;margin:0;height:120px;padding:12px;background-color:khaki;border:1px solid goldenrod} p:nth-child(1){rotate:-8deg} p:nth-child(2){rotate:5deg} p:nth-child(3){rotate:-2deg}'),
      prompt: 'All three notes lie exactly on each other, so you see only one. Turn them: the first by `-8deg`, the second by `5deg`, and the third by `-2deg`.',
      hint: 'Three rules with `p:nth-child(…)`.',
      tests: [['The first is turned to the left', style('p:nth-child(1)', 'rotate', '-8deg')], ['The second to the right', style('p:nth-child(2)', 'rotate', '5deg')], ['The third a little to the left', style('p:nth-child(3)', 'rotate', '-2deg')]],
    }),
    styled('hard', 'Half outside', {
      html: '<div class="card">\n  <span class="badge">New</span>\n  <h2>Left sock</h2>\n  <p>Its brother is still missing.</p>\n</div>', before: sheet('.card{position:relative;margin:40px;padding:20px;border:2px solid teal;border-radius:12px} .badge{background-color:crimson;color:white;padding:6px 14px;border-radius:999px}'), after: sheet('.card{position:relative;margin:40px;padding:20px;border:2px solid teal;border-radius:12px} .badge{background-color:crimson;color:white;padding:6px 14px;border-radius:999px;position:absolute;top:0;left:50%;translate:-50% -50%}'),
      prompt: 'The badge should sit exactly in the middle of the upper edge, half in the card and half outside:\n\n- `.badge` stands `absolute`, with `top: 0` and `left: 50%`\n- now its left upper **corner** is in the middle. Move it back by half of its own width and height, with `translate`',
      hint: '`translate: -50% -50%;` works no matter how long the word in it is.',
      tests: [...on('.badge', { 'It stands freely': 'position: absolute', 'At the upper edge': 'top: 0', 'It is moved by half of itself': 'translate: -50% -50%' }), ['It begins in the middle', has('\\.badge', 'left', '50%')], ['The card is as before', style('.card', 'position', 'relative')]],
    }),
    styled('hard', 'The dial of a clock', {
      html: '<div class="clock">\n  <div class="hour"></div>\n  <div class="minute"></div>\n</div>', before: sheet('.clock{position:relative;width:200px;height:200px;margin:20px;border:6px solid black;border-radius:50%} .hour, .minute{position:absolute;bottom:50%;left:50%;width:6px;margin-left:-3px;background-color:black} .hour{height:50px} .minute{height:80px}'), after: sheet('.clock{position:relative;width:200px;height:200px;margin:20px;border:6px solid black;border-radius:50%} .hour, .minute{position:absolute;bottom:50%;left:50%;width:6px;margin-left:-3px;background-color:black;transform-origin:bottom} .hour{height:50px;rotate:90deg} .minute{height:80px;rotate:0deg}').replace('rotate: 0deg', 'rotate: 360deg'),
      prompt: 'It is three o\'clock. Both hands point to 12 at first.\n\n- both turn around their **lower** end\n- the hour hand turns a quarter of a full turn\n- the minute hand has just finished a whole one: `360deg`',
      hint: '`transform-origin: bottom;` for both. A quarter of 360 is 90.',
      tests: [['Both turn around their lower end', has('\\.hour,\\s*\\.minute|\\.minute,\\s*\\.hour|\\.clock\\s*>?\\s*(div|\\*)', 'transform-origin', '(center\\s+|50%\\s+)?(bottom|100%)')], ['The hour hand points to 3', has('\\.hour', 'rotate', '(90deg|0?\\.25turn)')], ['The minute hand made a full turn', has('\\.minute', 'rotate', '(360deg|1turn)')]],
    }),
    task('expert', 'A wall of photos', {
      prompt: 'Write four pictures in a `div` with the class `wall`: `cat.svg`, `beach.svg`, `cake.svg` and `pizza.svg`, each with an `alt`.\n\n- `.wall` is a grid with two equal columns, a gap of `28px`, and a padding of `28px`\n- each picture is `100%` wide, including its frame of `8px solid white`, with the shadow `0 4px 12px gray`\n- all pictures are turned by `-3deg`, every second one (`even`) by `4deg`\n- the last one is so important that it also gets the `scale` `1.15`',
      starter: page(sheet('body{background-color:wheat}'), ''),
      hint: 'For the frame: `box-sizing: border-box;`',
      solution: page(sheet('body{background-color:wheat} .wall{display:grid;grid-template-columns:1fr 1fr;gap:28px;padding:28px} img{width:100%;box-sizing:border-box;border:8px solid white;box-shadow:0 4px 12px gray;rotate:-3deg} img:nth-child(even){rotate:4deg} img:last-child{scale:1.15}'), '<div class="wall">\n  <img src="cat.svg" alt="A cat">\n  <img src="beach.svg" alt="A beach">\n  <img src="cake.svg" alt="A cake">\n  <img src="pizza.svg" alt="A pizza">\n</div>'),
      tests: [['There are four pictures with a text', count('.wall > img[src][alt]:not([alt=""])', 4)], ['The last one is the pizza', attribute('.wall > img:last-child', 'src', 'pizza.svg')], ...on('.wall', { 'The wall has two equal columns': 'grid-template-columns: 1fr 1fr', 'With a gap': 'row-gap: 28px', 'And a padding': 'padding: 28px' }), ...on('.wall > img', { 'The pictures have a frame': 'border: 8px solid white', 'It counts as part of the width': 'box-sizing: border-box', 'They have a shadow': 'box-shadow: 0 4px 12px gray' }), ['Some hang to the left', style('.wall > img:nth-child(odd)', 'rotate', '-3deg')], ['Some to the right', style('.wall > img:nth-child(even)', 'rotate', '4deg')], ['The last one is larger', style('.wall > img:last-child', 'scale', '1.15')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'A fan of cards', {
      html: inside('hand', 'card', '7', '8', '9', 'J', 'Q'), before: sheet('.hand{display:grid;justify-content:center;padding-top:60px} .card{grid-area:1 / 1;width:90px;height:140px;padding:8px;box-sizing:border-box;border:1px solid gray;border-radius:10px;background-color:white;font-weight:bold}'), after: sheet('.hand{display:grid;justify-content:center;padding-top:60px} .card{grid-area:1 / 1;width:90px;height:140px;padding:8px;box-sizing:border-box;border:1px solid gray;border-radius:10px;background-color:white;font-weight:bold;transform-origin:bottom center;--turn:0deg;rotate:var(--turn)} .card:nth-child(1){--turn:-30deg} .card:nth-child(2){--turn:-15deg} .card:nth-child(4){--turn:15deg} .card:nth-child(5){--turn:30deg}'),
      prompt: 'Hold the five cards like a fan. They lie on each other already.\n\n- every `.card` turns around the middle of its **lower** edge\n- the angle comes from a variable: `rotate: var(--turn)`\n- the five cards have the angles `-30deg`, `-15deg`, `0deg`, `15deg` and `30deg` as their `--turn`',
      hint: '`.card:nth-child(1) { --turn: -30deg; }`, and so on.',
      tests: [['The cards turn around their lower edge', has('\\.card', 'transform-origin', '(bottom(\\s+center)?|center\\s+bottom|50%\\s+100%)')], ['The angle comes from the variable', codeHas('rotate\\s*:\\s*var\\(\\s*--turn')], ['The first card', style('.card:nth-child(1)', 'rotate', '-30deg')], ['The second', style('.card:nth-child(2)', 'rotate', '-15deg')], ['The third stands straight', style('.card:nth-child(3)', 'rotate', '0deg')], ['The fourth', style('.card:nth-child(4)', 'rotate', '15deg')], ['The fifth', style('.card:nth-child(5)', 'rotate', '30deg')]],
    }),
  ],
  questions: [
    mc('A box gets `translate: 50px 0`. What do its neighbors do?', ['Nothing, they stay where they are', 'They move 50 pixels, too', 'They get smaller', 'They wrap'], 0, 'The place in the page stays free.'),
    mc('What does `scale: 0.5` do?', ['It makes an element half as large', 'It makes it 0.5 pixels large', 'It makes it transparent', 'It turns it halfway'], 0, '`1` is the normal size.'),
    mc('What does `translate: 100% 0` refer to?', ['To the width of the element itself', 'To the width of the page', 'To the width of the parent', 'To 100 pixels'], 0, 'So you can move something by exactly its own size.'),
    mc('Around which point does an element turn, if you say nothing?', ['Around its middle', 'Around its upper left corner', 'Around the middle of the page', 'Around the mouse'], 0, 'With `transform-origin`, you change that.', shows(page(sheet('p{width:100px;height:40px;margin:0}'), '<p>a</p>'), style('p', 'transform-origin', '50px 20px'))),
    mc('In which direction does `rotate: -90deg` turn?', ['To the left', 'To the right', 'Upside down', 'Not at all'], 0, 'Without a minus, it goes clockwise.'),
    mc('How do you mirror a picture from left to right?', ['`scale: -1 1;`', '`rotate: 180deg;`', '`translate: -100% 0;`', '`mirror: left;`'], 0, '`rotate: 180deg` would turn it upside down.'),
    mc('An element stands with `left: 50%; top: 50%`. What puts its middle there?', ['`translate: -50% -50%;`', '`translate: 50% 50%;`', '`scale: 0.5;`', '`transform-origin: center;`'], 0, 'It goes back by half of itself.'),
    mc('How do you find the same in older code?', ['`transform: rotate(15deg)`', '`turn: 15deg`', '`move: rotate 15deg`', '`rotation: 15`'], 0, 'Both are still allowed.', shows(page(sheet('p{transform:rotate(0deg)}'), '<p>a</p>'), style('p', 'transform', 'rotate(0deg)'))),
    qShort('Which property turns an element?', 'rotate', 'For example `rotate: 15deg`.'),
  ],
})
