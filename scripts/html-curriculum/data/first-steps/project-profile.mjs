// First steps side quest (medium): A profile card. Boxes, space, a round picture and links.
import { attribute, codeHas, count, exists, fits, gap, makeProject, mc, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const HTML = '<div class="card">\n  <img class="face" src="cat.svg" alt="Luna, a gray cat">\n  <h1>Luna</h1>\n  <p class="job">Head of naps</p>\n</div>'
const WITH_LINKS = HTML.replace('\n</div>', '\n  <div class="links">\n    <a href="mailto:luna@example.com">Email</a>\n    <a href="photos.html">Photos</a>\n  </div>\n</div>')
const PAGE = 'body {\n  background-color: lavender;\n}'
const CARD = '.card {\n  background-color: white;\n  max-width: 300px;\n  margin: 40px auto;\n  padding: 24px;\n  border-radius: 16px;\n  text-align: center;\n}'
const FACE = '.face {\n  width: 120px;\n  height: 120px;\n  object-fit: cover;\n  border-radius: 50%;\n}'
const WORDS = '.card h1 {\n  margin: 0;\n}\n\n.job {\n  color: gray;\n  margin-top: 4px;\n}'
const LINKS = '.links {\n  display: flex;\n  justify-content: center;\n  gap: 12px;\n}\n\n.links a {\n  background-color: indigo;\n  color: white;\n  text-decoration: none;\n  padding: 8px 16px;\n  border-radius: 8px;\n}'

export default makeProject('medium', {
  id: 'proj_profile_card',
  title: 'A profile card',
  paragraphs: [
    'You see them everywhere: a small card with a face, a name, a line about the person and a few buttons. In this side quest you build one for Luna, the cat.',
    'The card is a box in the middle of the page. You know everything it needs: `max-width`, `margin`, `padding` and `border-radius`.',
    'The face is new. A picture becomes round with `border-radius: 50%`, but only if it is as high as it is wide. If you set both, a photo gets squeezed. `object-fit: cover` prevents that: it cuts off what is too much.',
    'And the buttons? They are normal links with a background and a padding. A button that leads to another page is always a link.',
    'Build it from the inside to the outside, one challenge after the other. The last one puts the whole card together.',
  ],
  sandboxCode: page(FACE, '<img class="face" src="cat.svg" alt="Luna, a gray cat">\n<p>Take away one line after the other, and see what it was for.</p>'),
  sandboxSnippets: [
    snippet('Squeezed', page('img {\n  width: 120px;\n  height: 120px;\n}\n\n.better {\n  object-fit: cover;\n}', '<img src="mountain.svg" alt="Two thin mountains">\n<img class="better" src="mountain.svg" alt="Two mountains">')),
    snippet('A link as a button', page('a {\n  display: inline-block;\n  background-color: indigo;\n  color: white;\n  text-decoration: none;\n  padding: 8px 16px;\n  border-radius: 8px;\n}', '<a href="photos.html">Photos</a>')),
  ],
  challenges: [
    task('easy', 'The content first', {
      prompt: 'Write the HTML: a `div` with the class `card`, and in it\n\n- the picture `cat.svg`, with the class `face` and the text `Luna, a gray cat`\n- the main heading `Luna`\n- the paragraph `Head of naps`, with the class `job`',
      hint: 'The picture has three attributes: `class`, `src` and `alt`. Their order doesn\'t matter.',
      solution: HTML,
      tests: [['The picture is in the card', attribute('.card > img.face', 'src', 'cat.svg')], ['It has the text', attribute('img', 'alt', 'Luna, a gray cat')], ['The heading is `Luna`', text('.card > h1', 'Luna')], ['The job is `Head of naps`', text('.card > p.job', 'Head of naps')], ['Everything is in the right order', order('img', 'h1', 'p')]],
    }),
    task('easy', 'A white card', {
      prompt: 'The page gets the background `lavender`. The card is `white`, with a padding of `24px` and round corners of `16px`, and its text is centered.',
      starter: page('.face {\n  width: 120px;\n}', HTML),
      hint: 'One rule for `body`, and one for `.card` with four lines.',
      solution: page(`${PAGE}\n\n.card {\n  background-color: white;\n  padding: 24px;\n  border-radius: 16px;\n  text-align: center;\n}\n\n.face {\n  width: 120px;\n}`, HTML),
      tests: [['The page is lavender', style('body', 'background-color', 'lavender')], ['The card is white', style('.card', 'background-color', 'white')], ['Its padding is 24 pixels', style('.card', 'padding', '24px')], ['Its corners are round', style('.card', 'border-radius', '16px')], ['Its text is centered', style('.card', 'text-align', 'center')]],
    }),
    task('medium', 'In the middle', {
      prompt: 'Now the card is too wide for a computer. Let it be at most `300px` wide, in the middle of the page, with `40px` of space above it.',
      starter: page(`${PAGE}\n\n.card {\n  background-color: white;\n  padding: 24px;\n  border-radius: 16px;\n  text-align: center;\n}\n\n.face {\n  width: 120px;\n}`, HTML),
      hint: '`max-width: 300px;` and `margin: 40px auto;`.',
      solution: page(`${PAGE}\n\n${CARD}\n\n.face {\n  width: 120px;\n}`, HTML),
      tests: [['It is at most 300 pixels wide', style('.card', 'max-width', '300px')], ['On a computer it is 300 pixels wide', style('.card', 'width', '300px')], ['40 pixels above it', style('.card', 'margin-top', '40px')], ['It is in the middle', codeHas('margin[^;}]*auto')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('medium', 'A round face', {
      prompt: 'Make the picture round: `120px` wide **and** high, with corners of `50%`. Nothing may be squeezed, so add `object-fit: cover`.',
      starter: page('.face {\n  \n}', HTML),
      hint: 'Four lines: `width`, `height`, `border-radius` and `object-fit`.',
      solution: page(FACE, HTML),
      tests: [['It is 120 pixels wide', style('.face', 'width', '120px')], ['It is 120 pixels high', style('.face', 'height', '120px')], ['It is round', style('.face', 'border-radius', '50%')], ['It isn\'t squeezed', style('.face', 'object-fit', 'cover')]],
    }),
    task('hard', 'Two buttons', {
      prompt: 'Make buttons out of the two links: background `indigo`, color `white`, no line below the text, a padding of `8px` at the top and bottom and `16px` at the sides, and corners of `8px`.\n\nThey stand side by side, `12px` apart, in the middle.',
      starter: page('', '<div class="links">\n  <a href="mailto:luna@example.com">Email</a>\n  <a href="photos.html">Photos</a>\n</div>'),
      hint: '`.links` gets `display: flex`, `justify-content: center` and `gap`. The colors go into a rule for `.links a`.',
      solution: page(LINKS, '<div class="links">\n  <a href="mailto:luna@example.com">Email</a>\n  <a href="photos.html">Photos</a>\n</div>'),
      tests: [['They stand side by side', row('.links a')], ['They are 12 pixels apart', gap('.links a', 12)], ['They are in the middle', style('.links', 'justify-content', 'center')], ['The background is indigo', style('.links a', 'background-color', 'indigo')], ['The text is white', style('.links a', 'color', 'white')], ['There is no line below it', style('.links a', 'text-decoration-line', 'none')], ['The padding is right', style('.links a', 'padding', '8px 16px')], ['The corners are round', style('.links a', 'border-radius', '8px')]],
    }),
    task('expert', 'The whole card', {
      prompt: 'Put everything together, with the HTML as it is here:\n\n- the page: `lavender`\n- the card: `white`, at most `300px` wide, `40px auto` around it, `24px` padding, corners of `16px`, centered text\n- the face: round, `120px`, not squeezed\n- the name: no margin\n- the job: `gray`, with `4px` above it\n- the links: side by side in the middle, `12px` apart, as `indigo` buttons with `white` text, no line, `8px 16px` padding and corners of `8px`',
      starter: page('', WITH_LINKS),
      hint: 'You have written almost all of it before. Do it box by box, and look at your page after each one: `body`, `.card`, `.face`, `.card h1`, `.job`, `.links`, `.links a`.',
      solution: page([PAGE, CARD, FACE, WORDS, LINKS].join('\n\n'), WITH_LINKS),
      tests: [['The page is lavender', style('body', 'background-color', 'lavender')], ['The card is white', style('.card', 'background-color', 'white')], ['It is 300 pixels wide on a computer', style('.card', 'width', '300px')], ['It is in the middle', codeHas('margin[^;}]*auto')], ['Its padding is 24 pixels', style('.card', 'padding', '24px')], ['Its corners are round', style('.card', 'border-radius', '16px')], ['Its text is centered', style('.card', 'text-align', 'center')], ['The face is round', style('.face', 'border-radius', '50%')], ['It is 120 pixels high', style('.face', 'height', '120px')], ['It isn\'t squeezed', style('.face', 'object-fit', 'cover')], ['The name has no margin', style('h1', 'margin', '0px')], ['The job is gray', style('.job', 'color', 'gray')], ['4 pixels above the job', style('.job', 'margin-top', '4px')], ['The buttons stand side by side', row('.links a')], ['They are 12 pixels apart', gap('.links a', 12)], ['They are indigo', style('.links a', 'background-color', 'indigo')], ['Their text is white', style('.links a', 'color', 'white')], ['They have no line', style('.links a', 'text-decoration-line', 'none')], ['Their padding is right', style('.links a', 'padding', '8px 16px')], ['Their corners are round', style('.links a', 'border-radius', '8px')], ['There are two links', count('.links a', 2)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What makes a square picture round?', ['`border-radius: 50%`', '`border: round`', '`width: 50%`', '`object-fit: circle`'], 0, 'Each corner is rounded up to the middle of the side.', shows('<style>img { border-radius: 50%; }</style><img src="cat.svg" alt="a">', style('img', 'border-radius', '50%'))),
    mc('What does `object-fit: cover` do?', ['It cuts off what is too much, so nothing is squeezed', 'It covers the picture with a color', 'It shows the picture twice', 'It makes the picture round'], 0, 'The picture fills its box and keeps its shape.'),
    mc('The card should have space around its content. Which property is that?', ['`padding`', '`margin`', '`gap`', '`width`'], 0, 'The space inside a box is its padding.'),
    mc('A "button" leads to another page. Which element should it be?', ['`a`', '`div`', '`strong`', '`img`'], 0, 'Then it can be opened in a new tab, and everyone finds it with the keyboard.', shows('<a href="b.html">c</a>', exists('a[href]'))),
    mc('Why is `max-width: 300px` enough for the card on a phone?', ['It may get narrower if there is less room', 'Every phone is 300 pixels wide', 'A phone ignores the CSS', 'The card is hidden on a phone'], 0, 'It is a limit, not a fixed width.'),
    qShort('Which property removes the line below a link? Write only the property.', 'text-decoration', '`text-decoration: none;`', shows('<style>a { text-decoration: none; }</style><a href="b">c</a>', style('a', 'text-decoration-line', 'none'))),
  ],
})
