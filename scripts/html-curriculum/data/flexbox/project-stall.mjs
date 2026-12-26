// Flexbox side quest (hard): The website of a market stall. Everything from this quest on one page.
import { column, count, exists, fits, makeProject, mc, order, page, PHONE, qShort, row, snippet, style, task, text } from '../_builders.mjs'
import { has, on, sheet, styled } from '../_css.mjs'

const HEADER = '<header>\n  <strong>Pickle &amp; Pear</strong>\n  <a href="stall.html">The stall</a>\n  <a href="fruit.html">Fruit</a>\n  <a class="cart" href="cart.html">Cart (0)</a>\n</header>'
const HERO = '<section class="hero">\n  <div class="words">\n    <h1>Straight from the tree</h1>\n    <p>Or from below it. We are honest people.</p>\n    <a href="fruit.html">See the fruit</a>\n  </div>\n  <img src="mountain.svg" alt="The hill where our trees stand">\n</section>'
const card = (name, words, price, cls = '') => `  <article${cls}>\n    <h2>${name}</h2>\n    <p>${words}</p>\n    <div class="buy">\n      <strong>${price}</strong>\n      <button>Add</button>\n    </div>\n  </article>`
const FRUIT = `<main>\n${[card('Pears', 'Crooked, but sweet.', '$3'), card('Plums', 'We had more. Then the neighbors came by, and then their children, and then the birds.', '$4', ' class="new"'), card('Pickles', 'Not a fruit. Still our best seller.', '$5')].join('\n')}\n</main>`
const FOOTER = '<footer>\n  <span>Every Saturday, 8 to 1</span>\n  <span>Below the big clock</span>\n</footer>'
const HTML = [HEADER, HERO, FRUIT, FOOTER].join('\n')
const C0 = '*{box-sizing:border-box} body{margin:0} a{color:darkgreen}'
const C1 = 'header{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;padding:14px 16px;background-color:honeydew} .cart{margin-left:auto}'
const C2 = '.hero{display:flex;align-items:center;gap:24px;padding:32px 16px;background-color:palegreen} .hero .words{flex:3;display:flex;flex-direction:column;align-items:start;gap:14px} .hero img{flex:2;min-width:0} .hero h1, .hero p{margin:0} .hero a{padding:12px 20px;border-radius:8px;background-color:darkgreen;color:white}'
const C3 = 'main{display:flex;flex-wrap:wrap;gap:16px;padding:24px 16px} article{flex:1 1 200px;display:flex;flex-direction:column;gap:10px;padding:16px;border:1px solid darkseagreen;border-radius:12px} article h2, article p{margin:0} .buy{display:flex;justify-content:space-between;align-items:center;margin-top:auto}'
const C4 = 'body{min-height:100vh;display:flex;flex-direction:column} main{flex:1;align-items:start} footer{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 24px;padding:16px;background-color:darkgreen;color:white}'
const C5 = '@media (max-width:500px){.hero{flex-direction:column;align-items:stretch} .hero .words, .hero img{flex:none} .hero img{order:-1;width:100%;height:160px;object-fit:cover}}'
const upTo = (...parts) => sheet(parts.join(' '))

export default makeProject('hard', {
  id: 'proj_stall',
  title: 'The website of a market stall',
  paragraphs: [
    'Every Saturday, two people sell fruit below the big clock. They want a website, and it should work on the phones of people who are carrying bags.',
    'This page needs everything from this quest:',
    '- a **header** that wraps, with the cart pushed to the right\n- a **hero**, that is the large picture with words at the top of many pages\n- **cards** that find their number per row by themselves, with the price at the bottom\n- a **footer** that always stands at the bottom\n- and on the phone, the picture above the words',
    'Each step gives you the page as it should look after the step before. Work slowly, and look at both sizes, **Phone** and **Computer**.',
  ],
  sandboxCode: page(upTo(C0, C1, C2, C3, C4, C5), HTML),
  sandboxSnippets: [
    snippet('Only the HTML', HTML),
    snippet('In the evening', page(upTo(C0, C1, C2, C3, C4, C5).replaceAll('honeydew', '#223').replaceAll('palegreen', '#334').replaceAll('darkgreen', '#a7c').replace('margin: 0;', 'margin: 0;\n  background-color: #112;\n  color: white;'), HTML)),
  ],
  challenges: [
    styled('easy', 'The header', {
      html: HEADER, before: upTo(C0), after: upTo(C0, C1),
      prompt: 'The `header` is a row that may wrap, all in the middle of the height. `8px` lie between the lines, and `18px` between the items. It has a padding of `14px 16px` on `honeydew`.\n\nThe `.cart` is pushed to the right.',
      hint: '`gap: 8px 18px;`, and an auto margin for the cart.',
      tests: [['All stand side by side', row('header > *')], ...on('header', { 'They may wrap': 'flex-wrap: wrap', 'At the same height': 'align-items: center', '18 pixels between them': 'column-gap: 18px', '8 pixels between the lines': 'row-gap: 8px', 'The padding is right': 'padding: 14px 16px', 'The background, too': 'background-color: honeydew' }), ['The cart is on the right', has('\\.cart', 'margin(-left)?', '[^;]*auto')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('easy', 'The hero', {
      html: `${HEADER}\n${HERO}`, before: upTo(C0, C1), after: upTo(C0, C1, C2),
      prompt: 'First only for the computer:\n\n- `.hero`: a row, all in the middle of the height, gap `24px`, padding `32px 16px`, on `palegreen`\n- `.words` gets **three** parts of the width, the picture **two**. The picture may get narrow (`min-width: 0`)\n- `.words` is a column, everything at the `start`, with a gap of `14px`. Heading and paragraph have no margin\n- the link: padding `12px 20px`, corners `8px`, `darkgreen` with `white` text',
      hint: 'With `align-items: start`, the link is only as wide as its text.',
      tests: [['Words and picture stand side by side', row('.hero > *')], ...on('.hero', { 'At the same height': 'align-items: center', '24 pixels apart': 'column-gap: 24px', 'With a padding': 'padding: 32px 16px', 'On green': 'background-color: palegreen' }), ...on('.hero .words', { 'The words get three parts': 'flex-grow: 3', 'They are a column': 'flex-direction: column', 'They start on the left': 'align-items: start', '14 pixels between them': 'row-gap: 14px' }), ...on('.hero img', { 'The picture gets two': 'flex-grow: 2', 'It may get narrow': 'min-width: 0' }), ['Heading and text have no margin', style('.hero h1, .hero p', 'margin', '0px')], ...on('.hero a', { 'The link has room': 'padding: 12px 20px', 'Its corners are round': 'border-radius: 8px', 'It is green': 'background-color: darkgreen', 'Its text is white': 'color: white' })],
    }),
    styled('medium', 'The fruit', {
      html: `${HEADER}\n${HERO}\n${FRUIT}`, before: upTo(C0, C1, C2), after: upTo(C0, C1, C2, C3),
      prompt: '- `main` wraps, with a gap of `16px` and a padding of `24px 16px`\n- each `article` starts with `200px`, grows and shrinks. It is a column with a gap of `10px`, a padding of `16px`, a border of `1px solid darkseagreen`, and corners of `12px`. Heading and paragraph have no margin\n- `.buy`: the price on the left, the button on the right, at the same height. It sticks to the bottom of its card',
      hint: 'You built this in the lesson "Whole pages".',
      tests: [['Three cards stand side by side', row('article')], ['On a phone, below each other', column('article', PHONE)], ...on('main', { 'They may wrap': 'flex-wrap: wrap', '16 pixels between them': 'column-gap: 16px', 'With a padding around them': 'padding: 24px 16px' }), ...on('article', { 'They start with 200 pixels': 'flex: 1 1 200px', 'Each is a column': 'flex-direction: column', '10 pixels between its parts': 'row-gap: 10px', 'It has a padding': 'padding: 16px', 'It has a border': 'border: 1px solid darkseagreen', 'Its corners are round': 'border-radius: 12px' }), ['Heading and text have no margin', style('article h2, article p', 'margin', '0px')], ...on('.buy', { 'Price left, button right': 'justify-content: space-between', 'At the same height': 'align-items: center' }), ['They stick to the bottom', has('\\.buy', 'margin(-top)?', '\\s*auto')]],
    }),
    task('medium', 'The footer at the bottom', {
      prompt: 'Write the `footer` below `main`, with two `span`: `Every Saturday, 8 to 1` and `Below the big clock`.\n\n- the footer: a row that may wrap, in the middle, `4px` between the lines and `24px` between the texts, padding `16px`, `darkgreen` with `white` text\n- the page is a column, at least as high as the window, and `main` takes the free height\n- so that the cards don\'t get higher with it, `main` puts them at the `start`',
      starter: page(upTo(C0, C1, C2, C3), `${HEADER}\n${HERO}\n${FRUIT}`),
      hint: 'You can write a second rule for `body` and `main`, or add the lines to the first ones.',
      solution: page(upTo(C0, C1, C2, C3, C4), HTML),
      tests: [['The first text is right', text('main + footer > span:first-child', 'Every Saturday, 8 to 1')], ['The second, too', text('footer > span + span', 'Below the big clock')], ...on('footer', { 'The texts may wrap': 'flex-wrap: wrap', 'They are in the middle': 'justify-content: center', '24 pixels between them': 'column-gap: 24px', '4 pixels between the lines': 'row-gap: 4px', 'The footer has a padding': 'padding: 16px', 'It is green': 'background-color: darkgreen', 'Its text is white': 'color: white' }), ...on('body', { 'The page is a column': 'flex-direction: column', 'It is as high as the window': 'min-height: 100vh', 'It still has no margin': 'margin: 0' }), ...on('main', { 'The middle takes the free height': 'flex-grow: 1', 'The cards keep their height': 'align-items: start' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'The phone', {
      html: HTML, before: upTo(C0, C1, C2, C3, C4), after: upTo(C0, C1, C2, C3, C4, C5),
      prompt: 'On a phone (`max-width: 500px`), the hero is too narrow:\n\n- `.hero` becomes a column, and its items are stretched (`align-items`)\n- `.words` and the picture get `flex: none`\n- the picture comes **before** the words, `100%` wide and `160px` high, and isn\'t squashed\n\nIn the HTML, nothing changes.',
      hint: '`order: -1;` and `object-fit: cover;`.',
      tests: [['On a phone, it is a column', style('.hero', 'flex-direction', 'column', PHONE)], ['Its items are stretched', style('.hero', 'align-items', 'stretch', PHONE)], ...on('.hero img', { 'The picture is on top': 'order: -1', 'It is as wide as the page': 'width: 100%', 'It is 160 pixels high': 'height: 160px', 'It isn\'t squashed': 'object-fit: cover' }, PHONE), ['Nothing grows there', style('.hero > *', 'flex-grow', '0', PHONE)], ['On a computer, the words are on the left', row('.hero > *')], ['There, the picture keeps its place', style('.hero img', 'order', '0')], ['In the HTML, the words come first', order('.hero .words', '.hero img')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'New this week', {
      prompt: 'The plums are new this week. Their `article` has the class `new`, and it should come **first**.\n\nBut the cards have buttons, so `order` would be wrong here. Move the whole `article` in the HTML.\n\nInside of it, write a `span` with the class `badge` and the text `New` as the **last** element, because that is where it makes sense to read it. On the page it stands at the very top right of its card: `order: -1`, at the `end` of the width, with a padding of `4px 10px`, `gold`, and corners of `99px`. Nobody clicks on it, so `order` is fine for it.',
      starter: page(upTo(C0, C1, C2, C3, C4, C5), HTML),
      hint: 'In the column, `align-self: end;` is on the right.',
      solution: page(upTo(C0, C1, C2, C3, C4, C5, '.badge{order:-1;align-self:end;padding:4px 10px;border-radius:99px;background-color:gold}'), [HEADER, HERO, `<main>\n${[card('Plums', 'We had more. Then the neighbors came by, and then their children, and then the birds.', '$4', ' class="new"').replace('\n  </article>', '\n    <span class="badge">New</span>\n  </article>'), card('Pears', 'Crooked, but sweet.', '$3'), card('Pickles', 'Not a fruit. Still our best seller.', '$5')].join('\n')}\n</main>`, FOOTER].join('\n')),
      tests: [['The plums come first in the HTML', text('main > article.new:first-child > h2', 'Plums')], ['Then come the pears', text('main > article:nth-child(2) > h2', 'Pears')], ['There are still three cards', count('main > article', 3)], ['No card has an `order`', style('article', 'order', '0')], ['The badge is the last in its card', text('article.new > .badge:last-child', 'New')], ['Only this card has one', count('.badge', 1)], ...on('.badge', { 'On the page, it is on top': 'order: -1', 'It is on the right': 'align-self: end', 'It has a padding': 'padding: 4px 10px', 'It is gold': 'background-color: gold', 'It is round': 'border-radius: 99px' }), ['Price and button are still there', exists('article.new .buy button')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why did you move the plums in the HTML, and not with `order`?', ['The cards have buttons, and the Tab key follows the HTML', '`order` works only for pictures', '`order` was used already', 'The card was too heavy'], 0, 'For everything people can click, the HTML should have the right order.'),
    mc('What is a hero on a website?', ['The large part at the top, with a picture and a few words', 'The person who built it', 'The first link', 'The footer'], 0, 'It is the first thing people see.'),
    mc('How do the cards know how many fit into a row?', ['From `flex-wrap: wrap` and the starting size of `200px`', 'From an `@media` for each size', 'From the number of cards', 'They don\'t'], 0, 'You only say how wide a card would like to be.'),
    mc('Why does `main` have `align-items: start`?', ['Otherwise the cards would grow with the free height', 'So that they stand on the left', 'So that the text starts at the top', 'It isn\'t needed'], 0, '`main` takes all the free height, and `stretch` would pass it on to the cards.'),
    mc('Words get `flex: 3`, the picture `flex: 2`. How much of the space does the picture get?', ['Two fifths', 'Two thirds', 'Half', 'Two pixels'], 0, 'There are five parts, and the picture gets two of them.'),
    qShort('Which property pushes the cart to the right end of the header? Write only its name.', 'margin-left', '`margin-left: auto;`'),
  ],
})
