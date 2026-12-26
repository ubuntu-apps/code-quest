// First steps: Boxes side by side. Padding, borders, and a first flexbox layout that works on a phone.
import { code, column, count, exists, fits, gap, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const cards = (...names) => `<div class="cards">\n${names.map((name) => `  <div class="card">${name}</div>`).join('\n')}\n</div>`
const LOOK = '.card {\n  background-color: lightblue;\n  padding: 16px;\n}'

export default makeTopic({
  id: 'side_by_side',
  title: 'Boxes side by side',
  paragraphs: [
    'To the browser, every element is a **box**. You usually don\'t see the edges, but with a border or a background you do. `padding` is the space inside the box, around its content:',
    code('<style>', '  .card {', '    background-color: lightblue;', '    border: 2px solid navy;', '    border-radius: 12px;', '    padding: 16px;', '  }', '</style>', '', '<div class="card">I am a box.</div>'),
    '`div` is a box without a meaning of its own, made for exactly this. `border` takes three values at once: how thick, what kind, which color. `border-radius` makes the corners round.',
    `Boxes stand below each other. To put them side by side, you need a box **around** them, with \`display: flex\`:\n\n${code('<style>', '  .cards {', '    display: flex;', '    gap: 12px;', '  }', '', '  .card {', '    background-color: lightblue;', '    padding: 16px;', '  }', '</style>', '', '<div class="cards">', '  <div class="card">One</div>', '  <div class="card">Two</div>', '  <div class="card">Three</div>', '</div>')}`,
    'The rule stands on the **outer** box, and it moves the boxes inside it. `gap` is the space between them.',
    'A phone is narrow, so a long row may not fit. `flex-wrap: wrap` lets the boxes that don\'t fit go to the next line. Nobody should ever have to scroll sideways.',
    `Sometimes a phone needs its own look. A rule inside \`@media\` is only used when the screen is narrow enough:\n\n${code('<style>', '  .cards {', '    display: flex;', '    gap: 12px;', '  }', '', '  @media (max-width: 500px) {', '    .cards {', '      flex-direction: column;', '    }', '  }', '</style>', '', '<div class="cards">', '  <div>Left on a computer, on top on a phone</div>', '  <div>Right on a computer, below on a phone</div>', '</div>')}`,
    'Switch between **Phone** and **Computer** above your page to see both.',
  ],
  sandboxCode: page(`.cards {\n  display: flex;\n  gap: 12px;\n}\n\n${LOOK}`, cards('One', 'Two', 'Three')),
  sandboxSnippets: [
    snippet('Below each other', page(LOOK, cards('One', 'Two'))),
    snippet('Wrap', page(`.cards {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px;\n}\n\n.card {\n  background-color: gold;\n  padding: 16px;\n  width: 120px;\n}`, cards('One', 'Two', 'Three', 'Four', 'Five'))),
  ],
  readMore: MDN('Learn_web_development/Core/CSS_layout/Flexbox', 'MDN: Flexbox'),
  challenges: [
    task('easy', 'Room to breathe', {
      prompt: 'The text sticks to the edge of its box. Give `.note` a padding of `20px`.',
      starter: page('.note {\n  background-color: gold;\n}', '<div class="note">Remember the milk!</div>'),
      hint: 'The property is `padding`.',
      solution: page('.note {\n  background-color: gold;\n  padding: 20px;\n}', '<div class="note">Remember the milk!</div>'),
      tests: [['The space inside is 20 pixels on the left', style('.note', 'padding-left', '20px')], ['And 20 pixels at the top', style('.note', 'padding-top', '20px')], ['The note is still gold', style('.note', 'background-color', 'gold')]],
    }),
    task('easy', 'Draw the edge', {
      prompt: 'Give `.ticket` a border: `3px` thick, `dashed` and `purple`.',
      starter: page('.ticket {\n  padding: 16px;\n}', '<div class="ticket">Row 7, seat 12</div>'),
      hint: 'All three values stand after `border:`, with spaces between them.',
      solution: page('.ticket {\n  padding: 16px;\n  border: 3px dashed purple;\n}', '<div class="ticket">Row 7, seat 12</div>'),
      tests: [['The border is 3 pixels thick', style('.ticket', 'border-top-width', '3px')], ['It is dashed', style('.ticket', 'border-top-style', 'dashed')], ['It is purple', style('.ticket', 'border-top-color', 'purple')], ['It goes all around', style('.ticket', 'border-bottom-width', '3px')]],
    }),
    task('easy', 'Side by side', {
      prompt: 'Put the two cards side by side.',
      starter: page(`.cards {\n  \n}\n\n${LOOK}`, cards('Cats', 'Dogs')),
      hint: 'The outer box needs `display: flex;`.',
      solution: page(`.cards {\n  display: flex;\n}\n\n${LOOK}`, cards('Cats', 'Dogs')),
      tests: [['There are still two cards', count('.card', 2)], ['They stand side by side', row('.card')], ['On a phone too', row('.card', PHONE)]],
    }),
    task('medium', 'Mind the gap', {
      prompt: 'Put the three cards in a row, with a space of `24px` between them.',
      starter: page(LOOK, cards('Mon', 'Tue', 'Wed')),
      hint: 'Write a rule for `.cards`, with `display` and `gap`.',
      solution: page(`.cards {\n  display: flex;\n  gap: 24px;\n}\n\n${LOOK}`, cards('Mon', 'Tue', 'Wed')),
      tests: [['There are still three cards', count('.card', 3)], ['They stand side by side', row('.card')], ['There are 24 pixels between them', gap('.card', 24)]],
    }),
    task('medium', 'Around the boxes', {
      prompt: 'These boxes have nothing around them yet. Put them into a `div` with the class `menu`, and make them stand in a row.',
      starter: page('.item {\n  background-color: lightgreen;\n  padding: 12px;\n}', '<div class="item">Home</div>\n<div class="item">News</div>\n<div class="item">About</div>'),
      hint: 'Open `<div class="menu">` before the first box and close it after the last one. Then write a rule for `.menu`.',
      solution: page('.menu {\n  display: flex;\n}\n\n.item {\n  background-color: lightgreen;\n  padding: 12px;\n}', '<div class="menu">\n  <div class="item">Home</div>\n  <div class="item">News</div>\n  <div class="item">About</div>\n</div>'),
      tests: [['All three are inside `.menu`', count('div.menu > .item', 3)], ['They stand side by side', row('.item')]],
    }),
    task('medium', 'Push them apart', {
      prompt: 'The logo belongs on the left edge and the link on the right. The property `justify-content` shares out the free space in a row, and its value `space-between` puts all of it between the boxes. Use both in the rule for `.top`.',
      starter: page('.top {\n  background-color: lightyellow;\n}', '<div class="top">\n  <strong>Pizza Uno</strong>\n  <span>Order now</span>\n</div>'),
      hint: 'First make it a row with `display: flex;`. Then add `justify-content: space-between;`.',
      solution: page('.top {\n  background-color: lightyellow;\n  display: flex;\n  justify-content: space-between;\n}', '<div class="top">\n  <strong>Pizza Uno</strong>\n  <span>Order now</span>\n</div>'),
      tests: [['They stand side by side', row('.top > *')], ['The free space is between them', style('.top', 'justify-content', 'space-between')], ['The logo still says `Pizza Uno`', text('strong', 'Pizza Uno')]],
    }),
    task('hard', 'Too long for a phone', {
      prompt: 'On a computer this row is fine, but on a phone it sticks out at the side. Let the boxes go to the next line when they don\'t fit.',
      starter: page('.cards {\n  display: flex;\n  gap: 10px;\n}\n\n.card {\n  background-color: pink;\n  padding: 16px;\n  min-width: 90px;\n}', cards('Spring', 'Summer', 'Autumn', 'Winter')),
      hint: 'Add `flex-wrap: wrap;` to the outer box.',
      solution: page('.cards {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n}\n\n.card {\n  background-color: pink;\n  padding: 16px;\n  min-width: 90px;\n}', cards('Spring', 'Summer', 'Autumn', 'Winter')),
      tests: [['There are still four cards', count('.card', 4)], ['On a computer they stand in one row', row('.card')], ['On a phone nothing sticks out', fits(PHONE)], ['The boxes are as wide as before', style('.card', 'min-width', '90px')]],
    }),
    task('hard', 'Equal shares', {
      prompt: 'The boxes in a row are only as wide as their text. With `flex: 1` on each **inner** box, they share the whole row equally.\n\nMake three equal boxes with a gap of `8px`.',
      starter: page(LOOK, cards('A', 'Something longer', 'B')),
      hint: 'Two rules change: `.cards` gets `display` and `gap`, and `.card` gets `flex: 1;`.',
      solution: page('.cards {\n  display: flex;\n  gap: 8px;\n}\n\n.card {\n  background-color: lightblue;\n  padding: 16px;\n  flex: 1;\n}', cards('A', 'Something longer', 'B')),
      tests: [['They stand side by side', row('.card')], ['There are 8 pixels between them', gap('.card', 8)], ['Each takes an equal share', style('.card', 'flex-grow', '1')], ['No matter how long its text is', style('.card', 'flex-basis', '0%')]],
    }),
    task('expert', 'Row or column', {
      prompt: 'On a computer, the photo and the text stand side by side. On screens up to `500px` wide, they should stand below each other.',
      starter: page('.post {\n  display: flex;\n  gap: 16px;\n}\n\n.photo {\n  background-color: tomato;\n  padding: 40px;\n}', '<div class="post">\n  <div class="photo">Photo</div>\n  <div class="words">A day at the beach, with far too much ice cream.</div>\n</div>'),
      hint: 'Write `@media (max-width: 500px) { … }`, and inside it a rule for `.post` with `flex-direction: column;`. Mind the two closing brackets.',
      solution: page('.post {\n  display: flex;\n  gap: 16px;\n}\n\n.photo {\n  background-color: tomato;\n  padding: 40px;\n}\n\n@media (max-width: 500px) {\n  .post {\n    flex-direction: column;\n  }\n}', '<div class="post">\n  <div class="photo">Photo</div>\n  <div class="words">A day at the beach, with far too much ice cream.</div>\n</div>'),
      tests: [['Side by side on a computer', row('.post > div')], ['Below each other on a phone', column('.post > div', PHONE)], ['Still side by side at 600 pixels', row('.post > div', 600)], ['Below each other at 500 pixels', column('.post > div', 500)]],
    }),
    task('expert', 'Build a shop', {
      prompt: 'Build it all yourself:\n\n- the main heading `My shop`\n- a `div` with the class `goods`, and in it three `div`s with the class `product`: `Mug`, `Hat` and `Bag`\n- the products stand in a row, `16px` apart\n- each has a padding of `20px`, a `2px solid gray` border and corners with a radius of `10px`',
      hint: 'Start with the HTML and look at your page. Then write one rule for `.goods` and one for `.product`.',
      solution: page('.goods {\n  display: flex;\n  gap: 16px;\n}\n\n.product {\n  padding: 20px;\n  border: 2px solid gray;\n  border-radius: 10px;\n}', '<h1>My shop</h1>\n<div class="goods">\n  <div class="product">Mug</div>\n  <div class="product">Hat</div>\n  <div class="product">Bag</div>\n</div>'),
      tests: [['The heading is `My shop`', text('h1', 'My shop')], ['`.goods` holds three products', count('.goods > .product', 3)], ['The first is `Mug`', text('.product:nth-child(1)', 'Mug')], ['The second is `Hat`', text('.product:nth-child(2)', 'Hat')], ['The third is `Bag`', text('.product:nth-child(3)', 'Bag')], ['They stand side by side', row('.product')], ['They are 16 pixels apart', gap('.product', 16)], ['The padding is 20 pixels', style('.product', 'padding', '20px')], ['The border is right', style('.product', 'border', '2px solid gray')], ['The corners are round', style('.product', 'border-radius', '10px')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What is `padding`?', ['The space inside a box, around its content', 'The space between two boxes', 'The line around a box', 'The width of a box'], 0, 'The border is drawn outside the padding.'),
    mc('Where does `display: flex` belong?', ['On the box around the others', 'On each of the boxes in the row', 'On the last box', 'On `body` only'], 0, 'The outer box decides how the boxes inside it stand.', shows('<style>.o { display: flex; }</style><div class="o"><p>a</p><p>b</p></div>', row('p'))),
    mc('How do two `div`s stand without any CSS?', ['Below each other', 'Side by side', 'On top of each other', 'At opposite edges'], 0, 'Each takes the whole width, so the next one starts below it.', shows('<div>a</div><div>b</div>', column('div'))),
    mc('What does `gap: 10px` do in a flex row?', ['It puts 10 pixels between the boxes', 'It puts 10 pixels around the whole row', 'It makes every box 10 pixels wide', 'It rounds the corners'], 0, 'There is no gap before the first box or after the last one.', shows('<style>.o { display: flex; gap: 10px; }</style><div class="o"><p>a</p><p>b</p></div>', gap('p', 10))),
    mc('A row is too long for a phone. What does `flex-wrap: wrap` do?', ['Boxes that don\'t fit go to the next line', 'All the boxes get smaller letters', 'The last box is hidden', 'The phone scrolls sideways'], 0, 'On a wide screen the row stays as it is.'),
    mc('When does a rule in `@media (max-width: 500px)` count?', ['When the screen is 500 pixels wide or less', 'When the screen is wider than 500 pixels', 'Always', 'Only when printing'], 0, '`max-width` means "at most this wide".', shows('<style>@media (max-width: 500px) { p { color: red; } }</style><p>a</p>', style('p', 'color', 'red', 500))),
    mc('What does `border: 2px solid red` say first?', ['How thick the line is', 'Which color it has', 'How round the corners are', 'How far away the text is'], 0, 'Then come the kind of line and its color.', shows('<style>p { border: 2px solid red; }</style><p>a</p>', style('p', 'border-top-width', '2px'))),
    mc('What is a `div`?', ['A box without a meaning of its own', 'A dividing line', 'A kind of heading', 'A picture'], 0, 'It is there to group things, so that CSS can place or paint them.', shows('<div>a</div>', exists('div'))),
    qShort('Which property makes the corners of a box round?', 'border-radius', 'For example `border-radius: 12px;`'),
  ],
})
