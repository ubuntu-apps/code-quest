// Movement and effects: Depth. perspective, rotate around x and y, translateZ, backface-visibility.
import { count, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, frame, has, on, sheet, styled } from '../_css.mjs'

const DOOR = '<div class="room">\n  <div class="door">Knock first</div>\n</div>'
const ROOM = '.room{width:160px;margin:30px;background-color:black;perspective:600px} .door{height:220px;padding:16px;box-sizing:border-box;background-color:sienna;color:white}'
const FLIP = '<div class="scene" tabindex="0">\n  <div class="card">\n    <p class="front">What is the fastest animal?</p>\n    <p class="back">A cheetah that is late</p>\n  </div>\n</div>'
const SIZE = '.scene{width:200px;height:130px;margin:20px} .card{display:grid;height:100%} .front, .back{grid-area:1 / 1;margin:0;padding:20px;border-radius:14px;color:white} .front{background-color:teal} .back{background-color:darkorange}'
const TURN = '.scene{perspective:800px} .card{transform-style:preserve-3d;transition:rotate 0.6s} .front, .back{backface-visibility:hidden} .back{rotate:y 180deg} .scene:hover .card, .scene:focus .card{rotate:y 180deg}'

export default makeTopic({
  id: 'depth',
  title: 'Depth',
  paragraphs: [
    'The screen is flat, but nobody has to notice. Put the mouse on the door:',
    demo(sheet(`${ROOM} .door{transform-origin:left;transition:rotate 0.6s} .room:hover .door{rotate:y -65deg}`), DOOR),
    '**Three axes.** `rotate: 20deg` turns flat on the table, like a clock. With a letter in front of it, there are two more ways:\n\n- `rotate: y 45deg` turns like a **door**, around an upright line\n- `rotate: x 45deg` turns like a **garage door**, around a line lying down',
    '**perspective** stands on the element **around** it. It says how far away you are from the scene. `400px` is close, with strong depth. `1500px` is far away and calm. Without `perspective`, a turned door only gets narrower.',
    `**Front and back.** A card you can turn over consists of two sides that lie on each other. The back has already been turned by half. Then both turn together:\n\n${demo(sheet(`${SIZE} ${TURN}`), FLIP)}`,
    'For that, you need two more lines:\n\n- `transform-style: preserve-3d` on the card, so that its children are really in space, and not painted on it\n- `backface-visibility: hidden` on both sides, so that you don\'t see the back through the front',
    'Closer or further away works with a third number in `translate`: `translate: 0 0 60px` comes 60 pixels towards you.',
    'Turning a card is fun, but it hides something. Whatever is important belongs on the front. And it has to work without a mouse, too.',
  ],
  sandboxCode: page(sheet(`${ROOM} .door{transform-origin:left;transition:rotate 0.6s} .room:hover .door{rotate:y -65deg}`), DOOR),
  sandboxSnippets: [
    snippet('Turn it over', page(sheet(`${SIZE} ${TURN}`), FLIP)),
    snippet('Close and far', page(sheet('.a, .b{display:inline-block;margin:20px} .a{perspective:150px} .b{perspective:1500px} .a div, .b div{width:110px;height:110px;background-color:orchid;rotate:y 50deg}'), '<div class="a">\n  <div>150px</div>\n</div>\n<div class="b">\n  <div>1500px</div>\n</div>')),
    snippet('Long, long ago', page(sheet('.space{height:300px;overflow:hidden;background-color:black;perspective:220px} .space p{margin:0;color:gold;font-weight:bold;font-size:24px;text-align:center;transform-origin:bottom;rotate:x 40deg;animation:away 12s linear infinite} @keyframes away{from{translate:0 260px 0} to{translate:0 -260px 0}}'), '<div class="space">\n  <p>A long time ago, in a kitchen far, far away, somebody forgot the soup on the stove.</p>\n</div>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/perspective', 'MDN: perspective'),
  challenges: [
    styled('easy', 'Real depth', {
      html: DOOR, before: sheet('.room{width:160px;margin:30px;background-color:black} .door{height:220px;padding:16px;box-sizing:border-box;background-color:sienna;color:white;transform-origin:left;rotate:y -50deg}'), after: sheet('.room{width:160px;margin:30px;background-color:black;perspective:600px} .door{height:220px;padding:16px;box-sizing:border-box;background-color:sienna;color:white;transform-origin:left;rotate:y -50deg}'),
      prompt: 'The door is open by 50 degrees, but it only looks narrow. Give the `.room` a perspective of `600px`.',
      hint: 'It stands on the element around the door.',
      tests: [['The room has depth', style('.room', 'perspective', '600px')], ['The door is still open', style('.door', 'rotate', 'y -50deg')]],
    }),
    styled('easy', 'The garage', {
      html: '<div class="garage">\n  <div class="gate">Garage</div>\n</div>', before: sheet('.garage{width:240px;margin:30px;background-color:black;perspective:700px} .gate{height:150px;padding:20px;box-sizing:border-box;background-color:silver;transform-origin:top}'), after: sheet('.garage{width:240px;margin:30px;background-color:black;perspective:700px} .gate{height:150px;padding:20px;box-sizing:border-box;background-color:silver;transform-origin:top;rotate:x 60deg}'),
      prompt: 'Open the garage door: turn `.gate` by `60deg` around the line that lies down.',
      hint: '`rotate: x 60deg;`',
      tests: [['The gate is open', style('.gate', 'rotate', 'x 60deg')]],
    }),
    styled('easy', 'Not so close', {
      html: '<div class="scene">\n  <div class="sign">Hello</div>\n</div>', before: sheet('.scene{width:200px;margin:40px;perspective:120px} .sign{padding:40px 20px;text-align:center;font-size:24px;background-color:gold;rotate:y 35deg}'), after: sheet('.scene{width:200px;margin:40px;perspective:900px} .sign{padding:40px 20px;text-align:center;font-size:24px;background-color:gold;rotate:y 35deg}'),
      prompt: 'You are standing with your nose at the sign, and everything looks crooked. Step back to `900px`.',
      hint: 'Change `perspective`.',
      tests: [['You stand further away', style('.scene', 'perspective', '900px')]],
    }),
    styled('medium', 'Open the door', {
      html: DOOR, before: sheet(ROOM), after: sheet(`${ROOM} .door{transform-origin:left;transition:rotate 0.6s} .room:hover .door{rotate:y -70deg}`),
      prompt: 'The hinges are on the left. When the mouse is on the `.room`, the door opens by `-70deg` around the upright line, in `0.6s`.',
      hint: 'If `:hover` were on the door itself, it would move away from under the mouse.',
      tests: [['The hinges are on the left', has('\\.door', 'transform-origin', '(left|0)')], ['It opens softly', style('.door', 'transition', 'rotate 0.6s')], ['With the mouse, it opens', has('\\.room:hover\\s+\\.door', 'rotate', '(y\\s+-70deg|-70deg\\s+y)')], ['At first, it is closed', style('.door', 'rotate', 'none')]],
    }),
    styled('medium', 'Come closer', {
      html: '<div class="scene">\n  <div class="photo">\n    <img src="cat.svg" alt="A cat">\n  </div>\n</div>', before: sheet('.scene{width:200px;margin:50px} img{display:block;width:100%}'), after: sheet('.scene{width:200px;margin:50px;perspective:500px} img{display:block;width:100%} .photo{transition:translate 0.3s} .scene:hover .photo{translate:0 0 80px}'),
      prompt: 'With the mouse on `.scene`, the photo comes towards you:\n\n- `.scene` has a perspective of `500px`\n- `.photo` moves by `0 0 80px`, in `0.3s`',
      hint: 'The third number in `translate` is the depth.',
      tests: [['The scene has depth', style('.scene', 'perspective', '500px')], ['The photo moves softly', style('.photo', 'transition', 'translate 0.3s')], ['It comes closer', has('\\.scene:hover\\s+\\.photo', 'translate', '0(px)?\\s+0(px)?\\s+80px')]],
    }),
    styled('medium', 'No back, please', {
      html: '<div class="scene">\n  <div class="coin">1</div>\n</div>', before: sheet('.scene{width:120px;margin:40px;perspective:600px} .coin{height:120px;line-height:120px;border-radius:50%;text-align:center;font-size:50px;background-color:gold;animation:spin 3s linear infinite} @keyframes spin{to{rotate:y 360deg}}'), after: sheet('.scene{width:120px;margin:40px;perspective:600px} .coin{height:120px;line-height:120px;border-radius:50%;text-align:center;font-size:50px;background-color:gold;animation:spin 3s linear infinite;backface-visibility:hidden} @keyframes spin{to{rotate:y 360deg}}'),
      prompt: 'The coin turns, and from behind you see a mirrored 1. Hide its back.',
      hint: '`backface-visibility: hidden;`',
      tests: [['The back is hidden', style('.coin', 'backface-visibility', 'hidden')], ['It still turns', style('.coin', 'animation-name', 'spin')]],
    }),
    styled('hard', 'Question and answer', {
      html: FLIP, before: sheet(SIZE), after: sheet(`${SIZE} ${TURN}`),
      prompt: 'Both sides lie on each other already. Let the card turn over:\n\n- `.scene` has a perspective of `800px`\n- `.card` keeps its children in space (`preserve-3d`), and its `rotate` takes `0.6s`\n- on both sides, the back is hidden\n- `.back` is turned by `y 180deg` from the start\n- with the mouse on `.scene`, **or** with the focus on it (`:focus`), the `.card` turns by `y 180deg`',
      hint: '`.scene:hover .card, .scene:focus .card { … }`',
      tests: [['The scene has depth', style('.scene', 'perspective', '800px')], ...on('.card', { 'The sides are in space': 'transform-style: preserve-3d', 'It turns softly': 'transition: rotate 0.6s' }), ['You see only one side at a time', style('.front, .back', 'backface-visibility', 'hidden')], ['The back faces backward', style('.back', 'rotate', 'y 180deg')], ['The front doesn\'t', style('.front', 'rotate', 'none')], ['With the mouse, it turns over', has('\\.scene:hover\\s+\\.card|\\.scene:focus(-visible)?\\s+\\.card,\\s*\\.scene:hover\\s+\\.card', 'rotate', '(y\\s+-?180deg|-?180deg\\s+y)')], ['With the keyboard, too', has('\\.scene:focus(-visible|-within)?\\s+\\.card|\\.scene:hover\\s+\\.card,\\s*\\.scene:focus(-visible|-within)?\\s+\\.card', 'rotate', '(y\\s+-?180deg|-?180deg\\s+y)')]],
    }),
    styled('hard', 'A shelf of books', {
      html: '<div class="shelf">\n  <div class="book">Ducks I</div>\n  <div class="book">Ducks II</div>\n  <div class="book">No more ducks</div>\n</div>', before: sheet('.shelf{display:flex;gap:4px;padding:30px} .book{width:90px;height:150px;padding:10px;box-sizing:border-box;color:white;background-color:darkslateblue}'), after: sheet('.shelf{display:flex;gap:4px;padding:30px;perspective:700px} .book{width:90px;height:150px;padding:10px;box-sizing:border-box;color:white;background-color:darkslateblue;rotate:y 40deg;transition:rotate 0.4s, translate 0.4s} .book:hover{rotate:y 0deg;translate:0 0 40px}'),
      prompt: 'The books stand slanted on the shelf. The one under the mouse turns toward you, and comes closer:\n\n- `.shelf` has a perspective of `700px`\n- every `.book` is turned by `y 40deg`. `rotate` and `translate` take `0.4s`\n- with the mouse, it is at `y 0deg`, and `0 0 40px`',
      hint: 'Two properties, one `transition` with a comma.',
      tests: [['The shelf has depth', style('.shelf', 'perspective', '700px')], ['The books stand slanted', style('.book', 'rotate', 'y 40deg')], ['Turning is soft', has('\\.book', 'transition', '[^;]*rotate\\s+(0?\\.4s|400ms)')], ['Coming closer, too', has('\\.book', 'transition', '[^;]*translate\\s+(0?\\.4s|400ms)')], ['With the mouse, one turns to you', has('\\.book:hover', 'rotate', '(y\\s+0(deg)?|0(deg)?|none)')], ['It comes closer', has('\\.book:hover', 'translate', '0(px)?\\s+0(px)?\\s+40px')]],
    }),
    task('expert', 'A die', {
      prompt: 'Write a `div` with the class `scene`, in it a `div` with the class `cube`, and in it six `div` with the numbers `1` to `6`.\n\n- `.scene` has a perspective of `800px`, and a margin of `80px`\n- `.cube` is `100px` wide and high, keeps its children in space, and turns forever: keyframes `spin` end with `rotate: 1 1 0 360deg`, `8s`, `linear`. (Three numbers instead of a letter are an axis of your own.)\n- each side stands `absolute`, with `inset: 0`, is `crimson` with `white`, centered text in `40px`, and a border of `2px solid white`\n- a side goes outward with `transform`, for example `transform: rotateY(90deg) translateZ(50px)`. The six turns are: `rotateY(0deg)`, `rotateY(90deg)`, `rotateY(180deg)`, `rotateY(-90deg)`, `rotateX(90deg)`, `rotateX(-90deg)`, each with `translateZ(50px)` behind it',
      starter: page('', ''),
      hint: 'Here you need `transform`, because the order matters: first turn, then go outward by half of the width.',
      solution: page(sheet('.scene{margin:80px;perspective:800px} .cube{position:relative;width:100px;height:100px;transform-style:preserve-3d;animation:spin 8s linear infinite} .cube div{position:absolute;inset:0;border:2px solid white;background-color:crimson;color:white;font-size:40px;text-align:center} .cube div:nth-child(1){transform:rotateY(0deg) translateZ(50px)} .cube div:nth-child(2){transform:rotateY(90deg) translateZ(50px)} .cube div:nth-child(3){transform:rotateY(180deg) translateZ(50px)} .cube div:nth-child(4){transform:rotateY(-90deg) translateZ(50px)} .cube div:nth-child(5){transform:rotateX(90deg) translateZ(50px)} .cube div:nth-child(6){transform:rotateX(-90deg) translateZ(50px)} @keyframes spin{to{rotate:1 1 0 360deg}}'), '<div class="scene">\n  <div class="cube">\n    <div>1</div>\n    <div>2</div>\n    <div>3</div>\n    <div>4</div>\n    <div>5</div>\n    <div>6</div>\n  </div>\n</div>'),
      tests: [['There are six sides', count('.scene > .cube > div', 6)], ['The last one is a 6', text('.cube > div:last-child', '6')], ['The scene has depth', style('.scene', 'perspective', '800px')], ...on('.cube', { 'The die is 100 pixels wide': 'width: 100px', 'And high': 'height: 100px', 'Its sides are in space': 'transform-style: preserve-3d', 'It turns': 'animation-name: spin', 'For eight seconds': 'animation-duration: 8s', 'Forever': 'animation-iteration-count: infinite' }), ['It turns around its own axis', frame('spin', 'to|100%', 'rotate', '1\\s+1\\s+0\\s+(360deg|1turn)')], ...on('.cube > div', { 'The sides lie on each other': 'position: absolute', 'They are red': 'background-color: crimson', 'The numbers are white': 'color: white', 'And large': 'font-size: 40px', 'In the middle': 'text-align: center' }), ...[['Y', 0], ['Y', 90], ['Y', 180], ['Y', -90], ['X', 90], ['X', -90]].map(([axis, deg], i) => [`Side ${i + 1} is in its place`, style(`.cube > div:nth-child(${i + 1})`, 'transform', `rotate${axis}(${deg}deg) translateZ(50px)`)])],
    }),
    styled('expert', 'A card with a tilt', {
      html: '<div class="scene">\n  <article class="ticket">\n    <h2>Moon, one way</h2>\n    <p>Seat 1A, window</p>\n    <strong>$2,000,000</strong>\n  </article>\n</div>', before: sheet('.scene{max-width:280px;margin:40px auto} .ticket{padding:24px;border-radius:18px;color:white;background-image:linear-gradient(135deg, #22145a, #7a3fd1)} .ticket h2, .ticket p{margin:0 0 10px}'), after: sheet('.scene{max-width:280px;margin:40px auto;perspective:900px} .ticket{padding:24px;border-radius:18px;color:white;background-image:linear-gradient(135deg, #22145a, #7a3fd1);transform-style:preserve-3d;transition:rotate 0.4s ease-out, box-shadow 0.4s ease-out} .ticket h2, .ticket p{margin:0 0 10px} .ticket h2{translate:0 0 50px} .ticket strong{display:block;translate:0 0 30px} .scene:hover .ticket{rotate:1 -1 0 14deg;box-shadow:-14px 18px 40px rgb(0 0 0 / 0.4)}'),
      prompt: 'An expensive ticket that tilts toward you:\n\n- `.scene` has a perspective of `900px`\n- `.ticket` keeps its children in space. `rotate` and `box-shadow` take `0.4s` with `ease-out`\n- its `h2` floats `50px` in front of the card (third number of `translate`), and the `strong` `30px`. For that, the `strong` becomes a block\n- with the mouse on `.scene`, the ticket turns by `1 -1 0 14deg`, and has the shadow `-14px 18px 40px`, black, `0.4` opaque',
      hint: '`translate: 0 0 50px;` lets something float.',
      tests: [['The scene has depth', style('.scene', 'perspective', '900px')], ['The text is in space', style('.ticket', 'transform-style', 'preserve-3d')], ['Tilting is soft', has('\\.ticket', 'transition', '[^;]*rotate\\s+(0?\\.4s|400ms)\\s+ease-out')], ['The shadow, too', has('\\.ticket', 'transition', '[^;]*box-shadow\\s+(0?\\.4s|400ms)\\s+ease-out')], ['The heading floats', style('.ticket h2', 'translate', '0 0 50px')], ...on('.ticket strong', { 'The price is a block': 'display: block', 'It floats, too': 'translate: 0 0 30px' }), ['With the mouse, it tilts', has('\\.scene:hover\\s+\\.ticket', 'rotate', '1\\s+-1\\s+0\\s+14deg')], ['It casts a shadow', has('\\.scene:hover\\s+\\.ticket', 'box-shadow', '[^;]*-14px\\s+18px\\s+40px')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Where does `perspective` stand?', ['On the element around the one that turns', 'On the one that turns', 'Always on the `body`', 'In the `@keyframes`'], 0, 'It belongs to the scene.'),
    mc('What does `rotate: y 60deg` look like?', ['Like a door that opens', 'Like the hand of a clock', 'Like a garage door', 'Like a wheel'], 0, 'It turns around an upright line.'),
    mc('Which perspective shows the strongest depth?', ['`200px`', '`800px`', '`2000px`', '`none`'], 0, 'The closer you are, the stronger it is.'),
    mc('What is `backface-visibility: hidden` for?', ['You don\'t see an element from behind', 'You don\'t see the background', 'It hides the front', 'It hides the shadow'], 0, 'For a card with two sides, you need it twice.'),
    mc('Why is the back of a card turned by 180 degrees from the start?', ['So that it faces forward when the card is turned over', 'So that it is invisible forever', 'So that it is upside down', 'It is a mistake'], 0, '180 and 180 is a full turn.'),
    mc('What does `translate: 0 0 40px` do?', ['It brings the element 40 pixels closer', 'It moves it 40 pixels down', 'It moves it 40 pixels to the right', 'It enlarges it by 40 pixels'], 0, 'The third number is the depth.', shows(page(sheet('p{translate:0 0 40px}'), '<p>a</p>'), style('p', 'translate', '0 0 40px'))),
    mc('What does `transform-style: preserve-3d` do?', ['The children stay in space, and aren\'t flat', 'It makes everything three times as large', 'It saves the movement', 'It adds a shadow'], 0, 'Without it, they would be painted on the parent.'),
    mc('What doesn\'t belong on the back of a card?', ['Something that everybody has to know', 'An answer', 'A joke', 'A picture'], 0, 'Not everyone turns it over.'),
    qShort('Around which axis does a garage door turn: x, y or z?', 'x', 'The line that lies down.'),
  ],
})
