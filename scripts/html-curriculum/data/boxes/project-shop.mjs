// Boxes side quest (medium): A shop with three offers. Cards, badges, prices and a sold-out layer.
import { attribute, codeHas, column, count, exists, fits, gap, makeProject, mc, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const card = ({ file, alt, name, words, price, old = '', badge = '', cls = '', layer = '' }) => `<div class="card${cls}">
${badge ? `  <span class="badge">${badge}</span>\n` : ''}  <img src="${file}.svg" alt="${alt}">
  <div class="text">
    <h2>${name}</h2>
    <p>${words}</p>
    <p class="price">${old ? `<span class="old">${old}</span> ` : ''}${price}</p>
    <a class="button" href="#">Add to basket</a>
  </div>${layer ? `\n  <div class="layer">${layer}</div>` : ''}
</div>`
const PIZZA = { file: 'pizza', alt: 'A pizza with tomatoes', name: 'Pizza for two', words: 'Or for one, on a bad day.', price: '$14', old: '$18', badge: 'Sale' }
const CAKE = { file: 'cake', alt: 'A cake with a candle', name: 'Birthday cake', words: 'The candle is included.', price: '$22' }
const COFFEE = { file: 'coffee', alt: 'A cup of coffee', name: 'Coffee', words: 'Strong enough for Monday.', price: '$4' }
const PLAIN = card({ ...PIZZA, badge: '', old: '' })
const START = '* {\n  box-sizing: border-box;\n}\n\nbody {\n  background-color: whitesmoke;\n}'
const CARD = '.card {\n  max-width: 280px;\n  margin: 0 auto 24px;\n  background-color: white;\n  border-radius: 16px;\n  overflow: hidden;\n  box-shadow: 0 4px 16px rgb(0 0 0 / 15%);\n}\n\n.card img {\n  display: block;\n  width: 100%;\n  aspect-ratio: 16 / 9;\n  object-fit: cover;\n}'
const TEXT = '.text {\n  padding: 16px;\n}\n\n.text h2 {\n  margin: 0 0 4px;\n}\n\n.text p {\n  margin: 0 0 12px;\n}'
const BUTTON = '.button {\n  display: block;\n  padding: 12px;\n  background-color: darkgreen;\n  color: white;\n  text-align: center;\n  text-decoration: none;\n  border-radius: 8px;\n}'
const RELATIVE = CARD.replace('.card {\n', '.card {\n  position: relative;\n')
const BADGE = '.badge {\n  position: absolute;\n  top: 12px;\n  left: 12px;\n  background-color: crimson;\n  color: white;\n  padding: 4px 12px;\n  border-radius: 99px;\n}\n\n.price {\n  font-size: 1.5rem;\n  font-weight: 700;\n}\n\n.old {\n  font-size: 1rem;\n  font-weight: 400;\n  color: gray;\n  text-decoration: line-through;\n}'

export default makeProject('medium', {
  id: 'proj_shop',
  title: 'A shop with three offers',
  paragraphs: [
    'Look at any shop on the web: it is full of cards. A photo, a name, a price, a button. If you can build one of them, you can build them all.',
    'In this side quest, one card grows step by step:',
    '- first the box: a white card with a photo that reaches its edges\n- then the text and a button that a thumb can hit\n- then a badge in the corner, and an old price that is crossed out\n- at the end, three offers, one of them sold out',
    'The page starts with the rule that you know: `box-sizing: border-box` for every element. After that, all sizes mean what they say.',
    'Look at the page on the phone **and** on the computer after every step.',
  ],
  sandboxCode: page([START, RELATIVE, TEXT, BUTTON, BADGE].join('\n\n'), card(PIZZA)),
  sandboxSnippets: [
    snippet('The parts of a card', page('* {\n  outline: 1px dashed tomato;\n}\n\n.text {\n  padding: 16px;\n}\n\nimg {\n  width: 200px;\n}', PLAIN)),
    snippet('A button for thumbs', page('a {\n  display: block;\n  padding: 12px;\n  background-color: darkgreen;\n  color: white;\n  text-align: center;\n  text-decoration: none;\n  border-radius: 8px;\n}', '<a href="#">Easy to hit</a>')),
  ],
  challenges: [
    task('easy', 'The box', {
      prompt: 'Make a card out of the box `.card`:\n\n- at most `280px` wide, in the middle, with `24px` of space below it\n- `white`, corners of `16px` that cut the photo, and a shadow of `0 4px 16px` in black with `15%`\n\nThe photo is `100%` wide, has the shape `16 / 9`, isn\'t stretched, and has no gap below it.',
      starter: page(START, PLAIN),
      hint: '`margin: 0 auto 24px;` for the middle and the space. `overflow: hidden;` for the corners.',
      solution: page([START, CARD].join('\n\n'), PLAIN),
      tests: [['The card is at most 280 pixels wide', style('.card', 'max-width', '280px')], ['It is in the middle', codeHas('margin[^;}]*auto')], ['24 pixels below it', style('.card', 'margin-bottom', '24px')], ['It is white', style('.card', 'background-color', 'white')], ['Its corners are round', style('.card', 'border-radius', '16px')], ['They cut the photo', codeHas('\\.card\\s*\\{[^}]*overflow\\s*:\\s*(hidden|clip)')], ['Its shadow is right', style('.card', 'box-shadow', '0 4px 16px rgb(0 0 0 / 15%)')], ['The photo is as wide as the card', style('.card img', 'width', '100%')], ['Its shape is 16 by 9', style('.card img', 'aspect-ratio', '16 / 9')], ['It isn\'t stretched', style('.card img', 'object-fit', 'cover')], ['There is no gap below it', style('.card img', 'display', 'block')]],
    }),
    task('medium', 'Text with room', {
      prompt: 'The text sticks to the edge, and the spaces are too large. Set them:\n\n- `.text`: a padding of `16px`\n- the heading in it: only `4px` of margin, at the bottom\n- the paragraphs in it: only `12px`, at the bottom',
      starter: page([START, CARD].join('\n\n'), PLAIN),
      hint: '`margin: 0 0 4px;` sets the top, the sides and the bottom.',
      solution: page([START, CARD, TEXT].join('\n\n'), PLAIN),
      tests: [['The text has its padding', style('.text', 'padding', '16px')], ['4 pixels below the heading', style('.text h2', 'margin', '0 0 4px')], ['12 pixels below the paragraphs', style('.text p', 'margin', '0 0 12px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('medium', 'A button for thumbs', {
      prompt: 'Turn the link into a button that fills the whole row: a padding of `12px`, `darkgreen` with `white` text in the middle, no line, and corners of `8px`.',
      starter: page([START, CARD, TEXT].join('\n\n'), PLAIN),
      hint: 'A link is inline. With `display: block;` it fills the row.',
      solution: page([START, CARD, TEXT, BUTTON].join('\n\n'), PLAIN),
      tests: [['The button fills the row', style('.button', 'display', 'block')], ['Its padding is 12 pixels', style('.button', 'padding', '12px')], ['It is dark green', style('.button', 'background-color', 'darkgreen')], ['Its text is white', style('.button', 'color', 'white')], ['And in the middle', style('.button', 'text-align', 'center')], ['There is no line', style('.button', 'text-decoration-line', 'none')], ['Its corners are round', style('.button', 'border-radius', '8px')]],
    }),
    task('hard', 'Badge and price', {
      prompt: 'The pizza is on sale. The badge and the old price are in the HTML already:\n\n- `.badge`: on the photo, `12px` from the top and the left, `crimson` with `white` text, a padding of `4px 12px`, and a pill (`99px`)\n- `.price`: `1.5rem` big, with the weight `700`\n- `.old`: `1rem`, the weight `400`, `gray`, and crossed out',
      starter: page([START, CARD, TEXT, BUTTON].join('\n\n'), card(PIZZA)),
      hint: 'The badge counts from the card, so the card needs `position: relative;`.',
      solution: page([START, RELATIVE, TEXT, BUTTON, BADGE].join('\n\n'), card(PIZZA)),
      tests: [['The badge counts from the card', style('.card', 'position', 'relative')], ['It is absolute', style('.badge', 'position', 'absolute')], ['12 pixels from the top', style('.badge', 'top', '12px')], ['12 pixels from the left', style('.badge', 'left', '12px')], ['It is crimson', style('.badge', 'background-color', 'crimson')], ['Its text is white', style('.badge', 'color', 'white')], ['Its padding is right', style('.badge', 'padding', '4px 12px')], ['It is a pill', style('.badge', 'border-radius', '99px')], ['The price is 24 pixels big', style('.price', 'font-size', '24px')], ['It is bold', style('.price', 'font-weight', '700')], ['The old price is 16 pixels big', style('.old', 'font-size', '16px')], ['It isn\'t bold', style('.old', 'font-weight', '400')], ['It is gray', style('.old', 'color', 'gray')], ['It is crossed out', style('.old', 'text-decoration-line', 'line-through')]],
    }),
    task('hard', 'Sold out', {
      prompt: 'The birthday cake is gone. Put a `div` with the class `layer` and the text `Sold out` into the card, as its last element. It covers the **whole** card in white with `75%`. Its text is centered, `1.5rem` big, and has a padding of `80px 0` above and below.',
      starter: page([START, RELATIVE, TEXT, BUTTON].join('\n\n'), card(CAKE)),
      hint: '`position: absolute;` with `inset: 0;`. The card is `relative` already.',
      solution: page([START, RELATIVE, TEXT, BUTTON, '.layer {\n  position: absolute;\n  inset: 0;\n  background-color: rgb(255 255 255 / 75%);\n  text-align: center;\n  font-size: 1.5rem;\n  padding: 80px 0;\n}'].join('\n\n'), card({ ...CAKE, layer: 'Sold out' })),
      tests: [['The layer is the last element in the card', exists('.card > .layer:last-child')], ['It says `Sold out`', text('.layer', 'Sold out')], ['It is absolute', style('.layer', 'position', 'absolute')], ['It reaches the top', style('.layer', 'top', '0px')], ['The bottom', style('.layer', 'bottom', '0px')], ['The left side', style('.layer', 'left', '0px')], ['And the right side', style('.layer', 'right', '0px')], ['It is white with 75%', style('.layer', 'background-color', 'rgb(255 255 255 / 75%)')], ['Its text is in the middle', style('.layer', 'text-align', 'center')], ['It is 24 pixels big', style('.layer', 'font-size', '24px')], ['Its padding is right', style('.layer', 'padding', '80px 0')]],
    }),
    task('expert', 'The whole shop', {
      prompt: 'Finish the shop. The CSS for the cards is done:\n\n- on top, a `div` with the class `bar` and the text `The Corner Shop`. It sticks at the top of the window, is `white`, has a padding of `16px`, `24px` of space below it, a shadow of `0 2px 6px` in black with `20%`, and lies on layer `1`, above the badges\n- the page has no margin\n- a third card after the cake: `coffee.svg` with an `alt`, the name `Coffee`, the text `Strong enough for Monday.`, the price `$4` and the same button. It has the badge `New`',
      starter: page([START, RELATIVE, TEXT, BUTTON, BADGE].join('\n\n'), [card(PIZZA), card(CAKE)].join('\n')),
      hint: 'Copy the card with the pizza, because it has a badge, and change its words. The old price goes away.',
      solution: page([START.replace('background-color: whitesmoke;', 'margin: 0;\n  background-color: whitesmoke;'), '.bar {\n  position: sticky;\n  top: 0;\n  z-index: 1;\n  background-color: white;\n  padding: 16px;\n  margin-bottom: 24px;\n  box-shadow: 0 2px 6px rgb(0 0 0 / 20%);\n}', RELATIVE, TEXT, BUTTON, BADGE].join('\n\n'), ['<div class="bar">The Corner Shop</div>', card(PIZZA), card(CAKE), card({ ...COFFEE, badge: 'New' })].join('\n')),
      tests: [['The bar is the first thing on the page', text('body > .bar:first-child', 'The Corner Shop')], ['It sticks', style('.bar', 'position', 'sticky')], ['At the top', style('.bar', 'top', '0px')], ['It is white', style('.bar', 'background-color', 'white')], ['Its padding is 16 pixels', style('.bar', 'padding', '16px')], ['Its shadow is right', style('.bar', 'box-shadow', '0 2px 6px rgb(0 0 0 / 20%)')], ['It lies above the badges', style('.bar', 'z-index', '1')], ['The page has no margin', style('body', 'margin', '0px')], ['There are three cards', count('.card', 3)], ['They stand below each other', column('.card')], ['They are 24 pixels apart', gap('.card', 24)], ['The last one shows the coffee', attribute('.card:last-child > img', 'src', 'coffee.svg')], ['The picture has an `alt`', attribute('.card:last-child > img', 'alt')], ['Its name is right', text('.card:last-child h2', 'Coffee')], ['Its text is right', text('.card:last-child p', 'Strong enough for Monday.')], ['Its price is right', text('.card:last-child .price', '$4')], ['Its badge is right', text('.card:last-child > .badge', 'New')], ['It has a button', text('.card:last-child .button', 'Add to basket')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does the card have `overflow: hidden`?', ['So that the photo follows its round corners', 'So that nobody sees the price', 'So that it scrolls', 'So that it is in the middle'], 0, 'Without it, the photo has sharp corners on a round card.'),
    mc('Could a badge with `top: -10px` be seen in this card?', ['Only partly, because the card cuts off what sticks out', 'Yes, completely', 'No, negative numbers are ignored', 'Yes, but only on phones'], 0, '`overflow: hidden` cuts everything outside the card, not only the photo.'),
    mc('Why is the whole row a button, and not only the words?', ['It is much easier to hit with a thumb', 'Links must be blocks', 'It loads faster', 'The words would be cut off'], 0, 'On a phone, good buttons are at least about 44 pixels high.'),
    mc('Why does the bar need a `z-index`?', ['The badges have a position and come later, so they would lie on top', 'Without it, the bar is invisible', 'Sticky doesn\'t work without it', 'It makes the shadow darker'], 0, 'Later elements lie on top of earlier ones.'),
    mc('How does the page look with `margin: 0 auto 24px` on the cards?', ['The cards are in the middle, 24 pixels apart', 'The cards are on the left, 24 pixels apart', 'The cards are 24 pixels wide', 'The cards touch each other'], 0, 'Top 0, sides `auto`, bottom 24.'),
    qShort('Which short property sets all four sides of an absolute element at once?', 'inset', '`inset: 0;` covers the whole box.', shows('<style>p { position: absolute; inset: 0; }</style><p>a</p>', style('p', 'left', '0px'))),
  ],
})
