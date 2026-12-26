// Boxes side quest (easy): Photos on a wall. Borders, object-fit, shadows and captions.
import { attribute, count, fits, gap, makeProject, mc, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const photo = (file, alt, words) => `  <figure>\n    <img src="${file}.svg" alt="${alt}">\n    <figcaption>${words}</figcaption>\n  </figure>`
const CAT = photo('cat', 'A gray cat', 'She is not sorry')
const HTML = `<div class="wall">\n${CAT}\n${photo('beach', 'A beach with an umbrella', 'Sand in everything')}\n${photo('cake', 'A cake with a candle', 'It was my birthday')}\n</div>`
const ONE = `<div class="wall">\n${CAT}\n</div>`
const SMALL = 'img {\n  max-width: 100%;\n}'
const FIGURE = 'figure {\n  box-sizing: border-box;\n  width: 200px;\n  margin: 0;\n  padding: 12px 12px 0;\n  background-color: white;\n}'
const IMG = 'img {\n  display: block;\n  width: 100%;\n  aspect-ratio: 1 / 1;\n  object-fit: cover;\n}'
const CAPTION = 'figcaption {\n  padding: 14px 0;\n  text-align: center;\n  font-family: "Comic Sans MS", cursive;\n}'
const SHADOW = 'figure {\n  box-sizing: border-box;\n  width: 200px;\n  margin: 0;\n  padding: 12px 12px 0;\n  background-color: white;\n  box-shadow: 0 6px 14px rgb(0 0 0 / 35%);\n}'
const WALL = '.wall {\n  background-color: rosybrown;\n  padding: 24px;\n}'

export default makeProject('easy', {
  id: 'proj_polaroids',
  title: 'Photos on a wall',
  paragraphs: [
    'You know those photos with a white frame that is thicker at the bottom, so that you can write something there. In this side quest you hang three of them on a wall.',
    'One photo is one `figure`. Everything it needs is in this quest already:',
    '- the white frame is a **padding**, and not a border: then the caption stands on white, too\n- the picture is a **square**, whatever shape the file has\n- a soft **shadow** lifts it off the wall\n- the wall is a box with a color, and it scrolls sideways on a phone',
    'Build one photo until you like it. The others then look right by themselves, because the rules are for every `figure`.',
  ],
  sandboxCode: page([WALL, SHADOW, IMG, CAPTION].join('\n\n'), ONE),
  sandboxSnippets: [
    snippet('Padding or border?', page('body {\n  background-color: rosybrown;\n}\n\ndiv {\n  width: 160px;\n  margin-bottom: 12px;\n}\n\n.a {\n  border: 10px solid white;\n}\n\n.b {\n  padding: 10px;\n  background-color: white;\n}', '<div class="a">With a border, I stand on the wall.</div>\n<div class="b">With a padding, I stand on the frame.</div>')),
    snippet('A color for the wall', page('div {\n  height: 60px;\n}', '<div style="background-color: rosybrown"></div>\n<div style="background-color: slategray"></div>\n<div style="background-color: darkseagreen"></div>')),
  ],
  challenges: [
    task('easy', 'One photo', {
      prompt: 'Write the HTML: a `div` with the class `wall`, and in it a `figure` with the picture `cat.svg`, an `alt`, and the caption `She is not sorry`.\n\nThe rule for `img` is there already. It keeps the picture on the screen of a phone.',
      starter: page(SMALL, ''),
      hint: 'In the `figure` there is an `img`, and below it a `figcaption`.',
      solution: page(SMALL, ONE),
      tests: [['The photo hangs on the wall', count('.wall > figure', 1)], ['It shows the cat', attribute('figure > img', 'src', 'cat.svg')], ['The picture has an `alt`', attribute('figure img', 'alt')], ['The caption is right', text('figure > figcaption', 'She is not sorry')]],
    }),
    task('easy', 'The frame', {
      prompt: 'Now the frame. The `figure` is `200px` wide with everything, has no margin, a `white` background, and a padding of `12px` at the top and the sides, but `0` at the bottom.\n\nThe wall is `rosybrown`, with a padding of `24px`.',
      starter: page(SMALL, ONE),
      hint: 'Three values for the padding: `12px 12px 0` means top, sides, bottom.',
      solution: page([SMALL, WALL, FIGURE].join('\n\n'), ONE),
      tests: [['The width includes everything', style('figure', 'box-sizing', 'border-box')], ['It is 200 pixels', style('figure', 'width', '200px')], ['There is no margin', style('figure', 'margin', '0px')], ['The padding is right', style('figure', 'padding', '12px 12px 0')], ['The frame is white', style('figure', 'background-color', 'white')], ['The wall is rosy brown', style('.wall', 'background-color', 'rosybrown')], ['Its padding is 24 pixels', style('.wall', 'padding', '24px')]],
    }),
    task('medium', 'The picture', {
      prompt: 'The picture fills the frame from the left to the right. It is a square, isn\'t stretched, and has no gap below it.',
      starter: page([WALL, FIGURE].join('\n\n'), ONE),
      hint: 'Four lines for `img`: `display`, `width`, `aspect-ratio` and `object-fit`.',
      solution: page([WALL, FIGURE, IMG].join('\n\n'), ONE),
      tests: [['It fills the frame', style('img', 'width', '100%')], ['It is a square', style('img', 'height', '176px')], ['It isn\'t stretched', style('img', 'object-fit', 'cover')], ['There is no gap below it', style('img', 'display', 'block')]],
    }),
    task('medium', 'Caption and shadow', {
      prompt: 'The caption is centered, has a padding of `14px 0`, and looks handwritten: `"Comic Sans MS"`, or else `cursive`.\n\nThe frame gets a shadow: not to the side, `6px` down, `14px` blurred, black with `35%`.',
      starter: page([WALL, FIGURE, IMG].join('\n\n'), ONE),
      hint: 'A new rule for `figcaption`, and one more line in the rule for `figure`.',
      solution: page([WALL, SHADOW, IMG, CAPTION].join('\n\n'), ONE),
      tests: [['The caption is centered', style('figcaption', 'text-align', 'center')], ['Its padding is right', style('figcaption', 'padding', '14px 0')], ['Its font is right', style('figcaption', 'font-family', '"Comic Sans MS", cursive')], ['The shadow is right', style('figure', 'box-shadow', '0 6px 14px rgb(0 0 0 / 35%)')]],
    }),
    task('hard', 'Three in a row', {
      prompt: 'Hang two more photos next to the first: `beach.svg` with `Sand in everything`, and `cake.svg` with `It was my birthday`. Both need an `alt`.\n\nThe wall becomes a row with a gap of `20px`. On a phone it scrolls sideways, and the photos aren\'t squeezed (`flex-shrink: 0`).',
      starter: page([WALL, SHADOW, IMG, CAPTION].join('\n\n'), ONE),
      hint: 'Copy the whole `figure` twice. The wall gets `display`, `gap` and `overflow-x`, the `figure` gets `flex-shrink`.',
      solution: page([WALL.replace('padding: 24px;', 'padding: 24px;\n  display: flex;\n  gap: 20px;\n  overflow-x: auto;'), SHADOW.replace('width: 200px;', 'width: 200px;\n  flex-shrink: 0;'), IMG, CAPTION].join('\n\n'), HTML),
      tests: [['There are three photos', count('.wall > figure', 3)], ['The second shows the beach', attribute('figure:nth-child(2) img', 'src', 'beach.svg')], ['Its caption is right', text('figure:nth-child(2) > figcaption', 'Sand in everything')], ['The third shows the cake', attribute('figure:nth-child(3) img', 'src', 'cake.svg')], ['Its caption is right, too', text('figure:nth-child(3) > figcaption', 'It was my birthday')], ['All pictures have an `alt`', attribute('figure img', 'alt')], ['They hang in a row', row('figure', PHONE)], ['They are 20 pixels apart', gap('figure', 20)], ['On a phone they are still 200 pixels wide', style('figure', 'width', '200px', PHONE)], ['The wall scrolls sideways', style('.wall', 'overflow-x', 'auto')], ['The page fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A strip of tape', {
      prompt: 'Every photo is held by a strip of tape. Put an empty `div` with the class `tape` into each `figure`, as its first element:\n\n- `70px` wide and `22px` high, in `khaki` with an `opacity` of `0.8`\n- it lies on the upper edge: `-11px` from the top, and `65px` from the left, which is the middle\n\nThe wall needs a padding of `36px 24px`, so that nothing is cut off.',
      starter: page([WALL.replace('padding: 24px;', 'padding: 24px;\n  display: flex;\n  gap: 20px;\n  overflow-x: auto;'), SHADOW.replace('width: 200px;', 'width: 200px;\n  flex-shrink: 0;'), IMG, CAPTION].join('\n\n'), HTML),
      hint: 'Relative outside, absolute inside: the `figure` gets `position: relative;`.',
      solution: page([WALL.replace('padding: 24px;', 'padding: 36px 24px;\n  display: flex;\n  gap: 20px;\n  overflow-x: auto;'), SHADOW.replace('width: 200px;', 'width: 200px;\n  flex-shrink: 0;\n  position: relative;'), IMG, CAPTION, '.tape {\n  position: absolute;\n  top: -11px;\n  left: 65px;\n  width: 70px;\n  height: 22px;\n  background-color: khaki;\n  opacity: 0.8;\n}'].join('\n\n'), HTML.replaceAll('  <figure>\n', '  <figure>\n    <div class="tape"></div>\n')),
      tests: [['Every photo has its tape', count('figure > .tape:first-child', 3)], ['The tape counts from its photo', style('figure', 'position', 'relative')], ['It is absolute', style('.tape', 'position', 'absolute')], ['It lies on the upper edge', style('.tape', 'top', '-11px')], ['It is in the middle', style('.tape', 'left', '65px')], ['It is 70 pixels wide', style('.tape', 'width', '70px')], ['And 22 high', style('.tape', 'height', '22px')], ['It is khaki', style('.tape', 'background-color', 'khaki')], ['It is a bit see-through', style('.tape', 'opacity', '0.8')], ['The wall has more room at the top', style('.wall', 'padding', '36px 24px')], ['The page fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why is the white frame a padding and not a border?', ['The caption then stands on white, too', 'Borders can\'t be white', 'A padding is always thicker', 'A border has no shadow'], 0, 'The background fills the padding and everything inside.'),
    mc('The frame is 200 pixels wide with everything, and has 12 pixels of padding on each side. How wide is the picture?', ['176 pixels', '200 pixels', '188 pixels', '224 pixels'], 0, '200 minus two times 12.', shows('<style>figure { box-sizing: border-box; width: 200px; padding: 12px; margin: 0; } img { width: 100%; }</style><figure><img src="cat.svg" alt="A cat"></figure>', style('img', 'width', '176px'))),
    mc('What does `padding: 12px 12px 0` mean?', ['12 at the top and the sides, 0 at the bottom', '12 on the left and right, 0 at the top', '12 everywhere', '0 on the left'], 0, 'Three values are: top, sides, bottom.', shows('<style>p { padding: 12px 12px 0; }</style><p>a</p>', style('p', 'padding-bottom', '0px'))),
    mc('Why do the pictures need `object-fit: cover`?', ['They are forced into a square, and would be stretched', 'They would be too dark', 'They would have no caption', 'They would not load'], 0, 'With `cover`, the sides are cut off instead.'),
    mc('What does `flex-shrink: 0` do for the photos?', ['They keep their width, even if there is no room', 'They get as small as possible', 'They disappear on phones', 'They stand below each other'], 0, 'Then the wall scrolls instead.'),
    qShort('Which element is the caption in a `figure`? Write only its name.', 'figcaption', 'It belongs to the picture.'),
  ],
})
