// Boxes: Pictures that fit. object-fit, object-position, aspect-ratio, round pictures and captions.
import { attribute, code, codeHas, count, exists, fits, makeTopic, mc, MDN, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const CAT = '<img src="cat.svg" alt="A gray cat">'
const TRIP = '<div class="trip">\n  <img src="beach.svg" alt="A beach with an umbrella">\n  <img src="mountain.svg" alt="Mountains with snow">\n  <img src="coffee.svg" alt="A cup of coffee">\n</div>'

export default makeTopic({
  id: 'picture_fit',
  title: 'Pictures that fit',
  paragraphs: [
    'Your pictures come in all shapes, but on the page they should look alike. If you force a picture into a `width` **and** a `height`, it gets squashed. This lesson shows how it works without that.',
    `**\`object-fit\`** says how a picture fills its box:\n\n- \`fill\`: it is stretched (this is the normal value)\n- \`cover\`: it fills the box, and whatever is too much is cut off\n- \`contain\`: you see all of it, with empty space at the sides`,
    code('<style>', '  img {', '    width: 120px;', '    height: 120px;', '    border: 1px solid gray;', '  }', '', '  .b { object-fit: cover; }', '  .c { object-fit: contain; }', '</style>', '', '<img src="cat.svg" alt="A squashed cat">', '<img class="b" src="cat.svg" alt="A cat without its sides">', '<img class="c" src="cat.svg" alt="A whole cat">'),
    'For photos you nearly always want `cover`, and for logos `contain`: a logo must never be cut.',
    '`object-position` says which part you see when something is cut off: `top`, `left`, or `50% 20%`. On photos of people, `top` saves the heads.',
    `**\`aspect-ratio\`** is the shape of a box: width by height. The picture can then be as wide as the screen allows, and still keeps its shape:\n\n${code('<style>', '  img {', '    width: 100%;', '    aspect-ratio: 16 / 9;', '    object-fit: cover;', '  }', '</style>', '', '<img src="beach.svg" alt="A beach with an umbrella">')}`,
    'A picture is inline, like a letter, so there is a small gap below it, where other letters have their tails. `display: block` takes the gap away.',
    `**A caption** belongs to its picture. \`figure\` holds both together, and \`figcaption\` is the text:\n\n${code('<figure>', '  <img src="mountain.svg" alt="Mountains with snow">', '  <figcaption>Day three: still no bears.</figcaption>', '</figure>')}`,
  ],
  sandboxCode: page('img {\n  width: 100%;\n  max-width: 320px;\n  aspect-ratio: 1 / 1;\n  object-fit: cover;\n  border-radius: 16px;\n}', CAT),
  sandboxSnippets: [
    snippet('Three shapes', page('img {\n  width: 140px;\n  object-fit: cover;\n  display: block;\n  margin-bottom: 8px;\n}\n\n.square {\n  aspect-ratio: 1 / 1;\n}\n\n.wide {\n  aspect-ratio: 16 / 9;\n}\n\n.tall {\n  aspect-ratio: 3 / 4;\n}', '<img class="square" src="cat.svg" alt="A gray cat">\n<img class="wide" src="cat.svg" alt="A gray cat">\n<img class="tall" src="cat.svg" alt="A gray cat">')),
    snippet('Which part?', page('img {\n  width: 90px;\n  height: 160px;\n  object-fit: cover;\n}\n\n.left {\n  object-position: left;\n}\n\n.right {\n  object-position: right;\n}', '<img class="left" src="beach.svg" alt="The left part of a beach">\n<img src="beach.svg" alt="The middle of a beach">\n<img class="right" src="beach.svg" alt="The right part of a beach">')),
    snippet('The gap below', page('div {\n  background-color: tomato;\n  margin-bottom: 12px;\n}\n\nimg {\n  width: 160px;\n}\n\n.block {\n  display: block;\n}', '<div><img src="cake.svg" alt="A cake"></div>\n<div><img class="block" src="cake.svg" alt="A cake"></div>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/object-fit', 'MDN: object-fit'),
  challenges: [
    task('easy', 'Poor cat', {
      prompt: 'The cat is squashed. Let it fill the box without being stretched. Its ears may be all right, but the sides can be cut off.',
      starter: page('img {\n  width: 150px;\n  height: 200px;\n}', CAT),
      hint: '`object-fit` with the value `cover`.',
      solution: page('img {\n  width: 150px;\n  height: 200px;\n  object-fit: cover;\n}', CAT),
      tests: [['The cat fills the box', style('img', 'object-fit', 'cover')], ['The box is still 150 pixels wide', style('img', 'width', '150px')], ['And 200 high', style('img', 'height', '200px')]],
    }),
    task('easy', 'The whole logo', {
      prompt: 'A logo must never be cut or stretched. Show all of it in the box.',
      starter: page('.logo {\n  width: 200px;\n  height: 80px;\n  background-color: whitesmoke;\n}', '<img class="logo" src="logo.svg" alt="Our logo">'),
      hint: 'The value that shows everything is `contain`.',
      solution: page('.logo {\n  width: 200px;\n  height: 80px;\n  background-color: whitesmoke;\n  object-fit: contain;\n}', '<img class="logo" src="logo.svg" alt="Our logo">'),
      tests: [['You can see the whole logo', style('.logo', 'object-fit', 'contain')], ['The box is the same', style('.logo', 'height', '80px')]],
    }),
    task('easy', 'A round portrait', {
      prompt: 'Make a round picture: `120px` wide and high, not stretched, and a circle.',
      starter: page('img {\n  \n}', CAT),
      hint: 'You need `width`, `height`, `object-fit` and `border-radius`.',
      solution: page('img {\n  width: 120px;\n  height: 120px;\n  object-fit: cover;\n  border-radius: 50%;\n}', CAT),
      tests: [['It is 120 pixels wide', style('img', 'width', '120px')], ['And 120 high', style('img', 'height', '120px')], ['It isn\'t stretched', style('img', 'object-fit', 'cover')], ['It is a circle', style('img', 'border-radius', '50%')]],
    }),
    task('medium', 'Always the same shape', {
      prompt: 'The picture should be as wide as the page, but at most `600px`, and always have the shape `16 / 9`. It isn\'t stretched.',
      starter: page('img {\n  \n}', '<img src="mountain.svg" alt="Mountains with snow">\n<p>Two hours to the top.</p>'),
      hint: '`width: 100%;`, `max-width`, `aspect-ratio` and `object-fit`. Don\'t set a height.',
      solution: page('img {\n  width: 100%;\n  max-width: 600px;\n  aspect-ratio: 16 / 9;\n  object-fit: cover;\n}', '<img src="mountain.svg" alt="Mountains with snow">\n<p>Two hours to the top.</p>'),
      tests: [['On a phone it is as wide as the page', style('img', 'width', '100%', PHONE)], ['It stops at 600 pixels', style('img', 'max-width', '600px')], ['Its shape is 16 by 9', style('img', 'aspect-ratio', '16 / 9')], ['It isn\'t stretched', style('img', 'object-fit', 'cover')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('medium', 'With a caption', {
      prompt: 'Put the picture and its text into the right elements: a `figure` with a `figcaption`. A `figure` has large margins at the sides, so set its margin to `0`. The caption is `gray` and slanted.',
      starter: page('', '<img src="cake.svg" alt="A cake with a candle">\n<p>My first cake. The second one was better.</p>'),
      hint: 'The `p` becomes a `figcaption`, and both stand inside of `<figure>`.',
      solution: page('figure {\n  margin: 0;\n}\n\nfigcaption {\n  color: gray;\n  font-style: italic;\n}', '<figure>\n  <img src="cake.svg" alt="A cake with a candle">\n  <figcaption>My first cake. The second one was better.</figcaption>\n</figure>'),
      tests: [['The picture is in the `figure`', attribute('figure img', 'src', 'cake.svg')], ['The caption, too', text('figure > figcaption', 'My first cake. The second one was better.')], ['It stands below the picture', order('img', 'figcaption')], ['There is no `p` anymore', count('p', 0)], ['The `figure` has no margin', style('figure', 'margin', '0px')], ['The caption is gray', style('figcaption', 'color', 'gray')], ['It is slanted', style('figcaption', 'font-style', 'italic')]],
    }),
    task('medium', 'The gap below', {
      prompt: 'Between the picture and the lower edge of its frame there is a small gap. Take it away by changing the picture, not the frame.',
      starter: page('.frame {\n  width: 220px;\n  border: 4px solid goldenrod;\n}\n\n.frame img {\n  width: 100%;\n}', '<div class="frame">\n  <img src="pizza.svg" alt="A pizza with tomatoes">\n</div>'),
      hint: 'A picture is inline, like a letter. Make a block out of it.',
      solution: page('.frame {\n  width: 220px;\n  border: 4px solid goldenrod;\n}\n\n.frame img {\n  width: 100%;\n  display: block;\n}', '<div class="frame">\n  <img src="pizza.svg" alt="A pizza with tomatoes">\n</div>'),
      tests: [['The picture is a block', style('.frame img', 'display', 'block')], ['It still fills the frame', style('.frame img', 'width', '100%')], ['The frame has no fixed height', codeHas('^(?![\\s\\S]*[^-]height\\s*:)')]],
    }),
    task('hard', 'Three alike', {
      prompt: 'The three pictures of the trip should look alike: a row with a gap of `8px`, each picture a **square**, not stretched, with corners of `10px`.\n\nThey share the space equally. In a flex row, two lines do that: `flex: 1` and `min-width: 0`.',
      starter: page('', TRIP),
      hint: 'A square is `aspect-ratio: 1 / 1`. The row needs `align-items: start`, or else the pictures are pulled to the same height. All squares are equally high anyway.',
      solution: page('.trip {\n  display: flex;\n  gap: 8px;\n  align-items: start;\n}\n\n.trip img {\n  flex: 1;\n  min-width: 0;\n  aspect-ratio: 1 / 1;\n  object-fit: cover;\n  border-radius: 10px;\n}', TRIP),
      tests: [['The pictures stand in a row', row('.trip img')], ['On a phone, too', row('.trip img', PHONE)], ['They are 8 pixels apart', style('.trip', 'column-gap', '8px')], ['They share the space', style('.trip img', 'flex-grow', '1')], ['They are squares', style('.trip img', 'aspect-ratio', '1 / 1')], ['They aren\'t stretched', style('.trip img', 'object-fit', 'cover')], ['Their corners are round', style('.trip img', 'border-radius', '10px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'The right part', {
      prompt: 'From this wide picture, only a narrow piece is left, and you see the wrong one. Show the **left** edge in the first picture, and the **right** edge in the second.\n\nThe boxes are `100px` wide and `180px` high, and nothing is stretched. What both have in common stands in one rule.',
      starter: page('', '<img class="first" src="beach.svg" alt="The left side of the beach">\n<img class="second" src="beach.svg" alt="The right side of the beach">'),
      hint: '`object-fit: cover;` for both, and then `object-position` with `left` or `right`.',
      solution: page('img {\n  width: 100px;\n  height: 180px;\n  object-fit: cover;\n}\n\n.first {\n  object-position: left;\n}\n\n.second {\n  object-position: right;\n}', '<img class="first" src="beach.svg" alt="The left side of the beach">\n<img class="second" src="beach.svg" alt="The right side of the beach">'),
      tests: [['Both are 100 pixels wide', style('img', 'width', '100px')], ['Both are 180 high', style('img', 'height', '180px')], ['Nothing is stretched', style('img', 'object-fit', 'cover')], ['The first shows the left edge', style('.first', 'object-position', 'left')], ['The second shows the right edge', style('.second', 'object-position', 'right')]],
    }),
    task('expert', 'A card with a photo', {
      prompt: 'Build a card where the photo reaches the edges:\n\n- `.card`: at most `300px` wide, corners of `16px` that cut the photo, and a shadow of `0 4px 14px` in black with `25%`\n- the photo: `100%` wide, the shape `4 / 3`, not stretched, and no gap below it\n- `.text`: a padding of `16px`, and the heading in it has no margin',
      starter: page('', '<div class="card">\n  <img src="coffee.svg" alt="A cup of coffee">\n  <div class="text">\n    <h2>The Third Cup</h2>\n    <p>Open until the beans run out.</p>\n  </div>\n</div>'),
      hint: 'The card needs `overflow: hidden;`, and the photo `display: block;`.',
      solution: page('.card {\n  max-width: 300px;\n  border-radius: 16px;\n  overflow: hidden;\n  box-shadow: 0 4px 14px rgb(0 0 0 / 25%);\n}\n\n.card img {\n  display: block;\n  width: 100%;\n  aspect-ratio: 4 / 3;\n  object-fit: cover;\n}\n\n.text {\n  padding: 16px;\n}\n\n.text h2 {\n  margin: 0;\n}', '<div class="card">\n  <img src="coffee.svg" alt="A cup of coffee">\n  <div class="text">\n    <h2>The Third Cup</h2>\n    <p>Open until the beans run out.</p>\n  </div>\n</div>'),
      tests: [['The card is at most 300 pixels wide', style('.card', 'max-width', '300px')], ['Its corners are round', style('.card', 'border-radius', '16px')], ['They cut the photo', codeHas('\\.card\\s*\\{[^}]*overflow\\s*:\\s*(hidden|clip)')], ['Its shadow is right', style('.card', 'box-shadow', '0 4px 14px rgb(0 0 0 / 25%)')], ['The photo is as wide as the card', style('.card img', 'width', '100%')], ['Its shape is 4 by 3', style('.card img', 'aspect-ratio', '4 / 3')], ['It isn\'t stretched', style('.card img', 'object-fit', 'cover')], ['There is no gap below it', style('.card img', 'display', 'block')], ['The text has its padding', style('.text', 'padding', '16px')], ['The heading has no margin', style('.text h2', 'margin', '0px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'The photo album', {
      prompt: 'Write the HTML and the CSS for two photos:\n\n- two `figure` elements in a `div` with the class `album`: `cat.svg` with the caption `Mia, the boss`, and `pizza.svg` with `Her dinner`. Both pictures have an `alt`\n- the album is a row with a gap of `12px`, and each `figure` has no margin and a border of `1px solid lightgray`\n- the pictures: `150px` wide, square, not stretched, and no gap below\n- the captions: a padding of `8px`, centered',
      hint: 'Write one `figure` first, with its picture and caption, and style it. Then copy it.',
      solution: page('.album {\n  display: flex;\n  gap: 12px;\n}\n\nfigure {\n  margin: 0;\n  border: 1px solid lightgray;\n}\n\nfigure img {\n  display: block;\n  width: 150px;\n  aspect-ratio: 1 / 1;\n  object-fit: cover;\n}\n\nfigcaption {\n  padding: 8px;\n  text-align: center;\n}', '<div class="album">\n  <figure>\n    <img src="cat.svg" alt="A gray cat">\n    <figcaption>Mia, the boss</figcaption>\n  </figure>\n  <figure>\n    <img src="pizza.svg" alt="A pizza with tomatoes">\n    <figcaption>Her dinner</figcaption>\n  </figure>\n</div>'),
      tests: [['There are two figures in the album', count('.album > figure', 2)], ['The first shows the cat', attribute('figure:first-child img', 'src', 'cat.svg')], ['Its caption is right', text('figure:first-child > figcaption', 'Mia, the boss')], ['The second shows the pizza', attribute('figure:last-child img', 'src', 'pizza.svg')], ['Its caption is right, too', text('figure:last-child > figcaption', 'Her dinner')], ['Both pictures have an `alt`', attribute('figure img', 'alt')], ['The figures stand side by side', row('figure')], ['They have no margin', style('figure', 'margin', '0px')], ['They have a border', style('figure', 'border', '1px solid lightgray')], ['The pictures are 150 pixels wide', style('figure img', 'width', '150px')], ['They are 150 high', style('figure img', 'height', '150px')], ['They aren\'t stretched', style('figure img', 'object-fit', 'cover')], ['There is no gap below them', style('figure img', 'display', 'block')], ['The captions are centered', style('figcaption', 'text-align', 'center')], ['They have a padding of 8 pixels', style('figcaption', 'padding', '8px')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What does `object-fit: cover` do?', ['The picture fills the box, and the rest is cut off', 'The picture is stretched', 'You always see the whole picture', 'The picture covers the text'], 0, 'It is the best choice for most photos.'),
    mc('Which value is right for a logo?', ['`contain`', '`cover`', '`fill`', '`hidden`'], 0, 'You see all of it, and nothing is stretched.'),
    mc('Why does a picture look squashed with `width: 200px; height: 200px`?', ['Normally it is stretched to fill the box', 'It is too large', 'It has no `alt`', 'Squares are not allowed'], 0, 'The normal value of `object-fit` is `fill`.', shows('<img src="cat.svg" alt="A cat">', style('img', 'object-fit', 'fill'))),
    mc('What does `aspect-ratio: 16 / 9` set?', ['The shape of the box: width by height', 'The size in pixels', 'The distance to other boxes', 'The time that it is shown'], 0, 'If the box gets wider, it gets higher, too.'),
    mc('A box is 300 pixels wide with `aspect-ratio: 3 / 1`. How high is it?', ['100 pixels', '300 pixels', '900 pixels', '3 pixels'], 0, '300 divided by 3.', shows('<style>div { width: 300px; aspect-ratio: 3 / 1; }</style><div></div>', style('div', 'height', '100px'))),
    mc('Where does the small gap below a picture come from?', ['A picture is inline, and stands in the line like a letter', 'Pictures always have a margin', 'The file has a white border', 'The frame is too small'], 0, '`display: block` takes it away.'),
    mc('Which element holds a picture and its caption together?', ['`figure`', '`picture`', '`caption`', '`photo`'], 0, 'The text in it is a `figcaption`.', shows('<figure><img src="cat.svg" alt="A cat"><figcaption>a</figcaption></figure>', exists('figure > figcaption'))),
    mc('On a photo, the heads are cut off. Which line helps?', ['`object-position: top;`', '`object-fit: fill;`', '`margin-top: 20px;`', '`text-align: top;`'], 0, 'It says which part of the picture you see.'),
    qShort('Which property sets the shape of a box, such as 4 by 3?', 'aspect-ratio', '`aspect-ratio: 4 / 3;`'),
  ],
})
