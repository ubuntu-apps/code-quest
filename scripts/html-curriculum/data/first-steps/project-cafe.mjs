// First steps side quest (hard): A café on the web. A whole page with a menu, a row of cards and a look for phones.
import { attribute, codeHas, column, count, exists, fits, gap, makeProject, mc, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const TOP = '<div class="top">\n  <strong>Café Luna</strong>\n  <a href="#menu">Menu</a>\n</div>'
const HERO = '<div class="hero">\n  <h1>Coffee and a cat</h1>\n  <p>Open every day from 8 to 6.</p>\n</div>'
const item = (picture, alt, name, price) => `  <div class="item">\n    <img src="${picture}" alt="${alt}" width="64">\n    <h3>${name}</h3>\n    <p class="price">${price}</p>\n  </div>`
const MENU = `<h2 id="menu">Our menu</h2>\n<div class="items">\n${[item('coffee.svg', 'A green cup of coffee', 'Coffee', '$3'), item('cake.svg', 'A pink cake', 'Cake', '$4'), item('pizza.svg', 'A pizza with tomatoes', 'Pizza', '$8')].join('\n')}\n</div>`
const TOP_CSS = '.top {\n  display: flex;\n  justify-content: space-between;\n  background-color: #3f2d20;\n  color: white;\n  padding: 12px 20px;\n}\n\n.top a {\n  color: white;\n}'
const HERO_CSS = '.hero {\n  background-color: #fbe8d3;\n  text-align: center;\n  padding: 40px 20px;\n}'
const ITEMS_CSS = '.items {\n  display: flex;\n  gap: 16px;\n}\n\n.item {\n  flex: 1;\n  border: 1px solid #d6c3ae;\n  border-radius: 12px;\n  padding: 16px;\n  text-align: center;\n}\n\n.price {\n  color: #a04a12;\n  font-weight: bold;\n}'
const PHONE_CSS = '@media (max-width: 500px) {\n  .items {\n    flex-direction: column;\n  }\n}'
const HEAD = '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Café Luna</title>\n'
const indent = (lines, by) => lines.split('\n').map((line) => (line ? by + line : '')).join('\n')
const whole = (css, html) => `${HEAD}${css ? `  <style>\n${indent(css, '    ')}\n  </style>\n` : ''}</head>\n<body>\n${indent(html, '  ')}\n</body>\n</html>`

export default makeProject('hard', {
  id: 'proj_cafe',
  title: 'A café on the web',
  paragraphs: [
    'Now everything from this quest comes together. Café Luna needs a website, with one page that works on a phone and on a computer:',
    '- a dark bar at the top, with the name and a link to the menu\n- a large welcome\n- the menu: three cards in a row, and below each other on a phone\n- the frame that every real page has',
    'Web developers usually work in this order: first the HTML of a part, then its CSS, then the phone. So do we.',
    `The colors are given as codes this time. They all belong to the same family of browns, and that is why they look good together:`,
    '- `#3f2d20` for the bar at the top\n- `#fbe8d3` for the welcome\n- `#d6c3ae` for thin lines\n- `#a04a12` for the prices',
    'At the end you have a page that you could put on the web just as it is.',
  ],
  sandboxCode: page(TOP_CSS, TOP),
  sandboxSnippets: [
    snippet('The colors', page('div {\n  padding: 16px;\n}\n\n.a {\n  background-color: #3f2d20;\n  color: white;\n}\n\n.b {\n  background-color: #fbe8d3;\n}\n\n.c {\n  background-color: #d6c3ae;\n}\n\n.d {\n  background-color: #a04a12;\n  color: white;\n}', '<div class="a">#3f2d20</div>\n<div class="b">#fbe8d3</div>\n<div class="c">#d6c3ae</div>\n<div class="d">#a04a12</div>')),
    snippet('Row and column', page(`${ITEMS_CSS}\n\n${PHONE_CSS}`, '<div class="items">\n  <div class="item">One</div>\n  <div class="item">Two</div>\n  <div class="item">Three</div>\n</div>')),
  ],
  challenges: [
    task('easy', 'The bar at the top', {
      prompt: 'Write the CSS for `.top`: the name on the left and the link on the right, the background `#3f2d20`, the color `white`, and a padding of `12px 20px`. The link is `white`, too.',
      starter: page('.top {\n  \n}', TOP),
      hint: '`display: flex;` and `justify-content: space-between;`. The link has a color of its own, so it needs a rule for `.top a`.',
      solution: page(TOP_CSS, TOP),
      tests: [['Name and link stand side by side', row('.top > *')], ['The free space is between them', style('.top', 'justify-content', 'space-between')], ['The bar is dark brown', style('.top', 'background-color', '#3f2d20')], ['The name is white', style('.top strong', 'color', 'white')], ['The link is white', style('.top a', 'color', 'white')], ['The padding is right', style('.top', 'padding', '12px 20px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('medium', 'Welcome', {
      prompt: 'Build the welcome, with HTML and CSS: a `div` with the class `hero`, and in it the main heading `Coffee and a cat` and the paragraph `Open every day from 8 to 6.`\n\nIt has the background `#fbe8d3`, centered text and a padding of `40px 20px`.',
      hint: 'First the HTML, then a rule for `.hero` with three lines.',
      solution: page(HERO_CSS, HERO),
      tests: [['The heading is `Coffee and a cat`', text('.hero > h1', 'Coffee and a cat')], ['The paragraph is right', text('.hero > p', 'Open every day from 8 to 6.')], ['The background is right', style('.hero', 'background-color', '#fbe8d3')], ['The text is centered', style('.hero', 'text-align', 'center')], ['The padding is right', style('.hero', 'padding', '40px 20px')]],
    }),
    task('medium', 'One more card', {
      prompt: 'The menu has two cards. Add a third one that is built just like the others: `pizza.svg` with the text `A pizza with tomatoes`, the name `Pizza`, and the price `$8`.',
      starter: `<h2 id="menu">Our menu</h2>\n<div class="items">\n${item('coffee.svg', 'A green cup of coffee', 'Coffee', '$3')}\n${item('cake.svg', 'A pink cake', 'Cake', '$4')}\n</div>`,
      hint: 'Copy one whole card, from `<div class="item">` to its `</div>`, and change four things. It has to stay inside `.items`.',
      solution: MENU,
      tests: [['The menu has three cards', count('.items > .item', 3)], ['The third shows the pizza', attribute('.item:nth-child(3) > img', 'src', 'pizza.svg')], ['The picture has its text', attribute('.item:nth-child(3) > img', 'alt', 'A pizza with tomatoes')], ['It is as wide as the others', attribute('.item > img', 'width', '64')], ['The name is `Pizza`', text('.item:nth-child(3) > h3', 'Pizza')], ['The price is `$8`', text('.item:nth-child(3) > p.price', '$8')]],
    }),
    task('hard', 'The menu', {
      prompt: 'Now the CSS for the menu:\n\n- the cards share the row equally, `16px` apart\n- each has a border of `1px solid #d6c3ae`, corners of `12px`, a padding of `16px` and centered text\n- the prices are `#a04a12` and `bold`',
      starter: page('', MENU),
      hint: '`.items` gets `display: flex` and `gap`. Each `.item` gets `flex: 1` and the rest.',
      solution: page(ITEMS_CSS, MENU),
      tests: [['The cards stand side by side', row('.item')], ['They are 16 pixels apart', gap('.item', 16)], ['They share the row equally', style('.item', 'flex', '1')], ['The border is right', style('.item', 'border', '1px solid #d6c3ae')], ['The corners are round', style('.item', 'border-radius', '12px')], ['The padding is 16 pixels', style('.item', 'padding', '16px')], ['The text is centered', style('.item', 'text-align', 'center')], ['The prices have their color', style('.price', 'color', '#a04a12')], ['They are bold', style('.price', 'font-weight', 'bold')]],
    }),
    task('hard', 'And on a phone', {
      prompt: 'On a phone, three cards in a row are too narrow. Let them stand below each other on screens up to `500px` wide.',
      starter: page(ITEMS_CSS, MENU),
      hint: '`@media (max-width: 500px) { … }`, and in it a rule for `.items` with `flex-direction: column;`.',
      solution: page(`${ITEMS_CSS}\n\n${PHONE_CSS}`, MENU),
      tests: [['Below each other on a phone', column('.item', PHONE)], ['Below each other at 500 pixels', column('.item', 500)], ['Side by side at 600 pixels', row('.item', 600)], ['Side by side on a computer', row('.item')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Open the café', {
      prompt: 'The HTML and the CSS of the parts are ready. Turn them into a real page:\n\n- add the frame: doctype, `html` in English, and a `head` with the `charset` line, the `viewport` line and the title `Café Luna`\n- the `style` belongs in the head, and the rest in the body\n- the page has no margin, so that the bar reaches the edges\n- the link in the bar should jump to the menu, but it doesn\'t. Find out why.',
      starter: page([TOP_CSS, HERO_CSS, ITEMS_CSS, PHONE_CSS].join('\n\n'), [TOP, HERO, MENU.replace(' id="menu"', '')].join('\n\n')),
      hint: 'The link goes to `#menu`, so the heading `Our menu` needs this id. For the edges, write a rule for `body` with `margin: 0;`.',
      solution: whole(['body {\n  margin: 0;\n}', TOP_CSS, HERO_CSS, ITEMS_CSS, PHONE_CSS].join('\n\n'), [TOP, HERO, MENU].join('\n\n')),
      tests: [['The first line is `<!doctype html>`', codeHas('^\\s*<!doctype html>')], ['The language is `en`', attribute('html', 'lang', 'en')], ['The `charset` line is there', attribute('meta[charset]', 'charset', 'utf-8')], ['The `viewport` line is right', attribute('meta[name="viewport"]', 'content', 'width=device-width, initial-scale=1')], ['The title is `Café Luna`', text('title', 'Café Luna')], ['The style is in the head', codeHas('<head>[\\s\\S]*<style>[\\s\\S]*</style>[\\s\\S]*</head>')], ['The rest is in the body', codeHas('<body>[\\s\\S]*class="top"[\\s\\S]*</body>\\s*</html>')], ['The page has no margin', style('body', 'margin', '0px')], ['The link jumps to the menu', text('h2#menu', 'Our menu')], ['The link still goes to `#menu`', attribute('.top a', 'href', '#menu')], ['Everything is in the right order', order('.top', '.hero', 'h2', '.items')], ['The cards stand side by side', row('.item')], ['And below each other on a phone', column('.item', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('In which order do web developers usually work?', ['First the HTML, then the CSS', 'First the colors, then the words', 'First the phone\'s battery, then the page', 'Always from the bottom to the top'], 0, 'CSS needs something that it can style.'),
    mc('What puts a name on the left edge and a link on the right edge?', ['`justify-content: space-between`', '`text-align: right`', '`flex-wrap: wrap`', '`margin: 0 auto`'], 0, 'In a flex row, all the free space goes between the boxes.', shows('<style>p { display: flex; justify-content: space-between; }</style><p><b>a</b><i>c</i></p>', row('p > *'))),
    mc('Why does the link in the bar need a rule of its own for `white`?', ['The browser gives links a color of their own', 'Links can\'t be white', 'The bar has no color', '`strong` takes the color away'], 0, 'A link doesn\'t take the color of the box around it.', shows('<style>p { color: white; } a { color: white; }</style><p><a href="b">c</a></p>', style('a', 'color', 'white'))),
    mc('Where does the rule for phones stand?', ['After the normal rules', 'Before the normal rules', 'In the `title`', 'In a comment'], 0, 'Both are equally exact, so the later one wins.', shows('<style>p { color: red; } @media (max-width: 500px) { p { color: blue; } }</style><p>a</p>', style('p', 'color', 'blue', PHONE))),
    mc('The bar doesn\'t reach the edges of the page. What is the reason?', ['`body` has a margin', 'The bar has a padding', 'The page has no title', 'The screen is too wide'], 0, 'Every browser gives the page 8 pixels, until you write `margin: 0`.', shows('<p>a</p>', style('body', 'margin', '8px'))),
    qShort('Which element holds the `title` and the `style` of a page? Write only its name.', 'head', 'What people see is in the `body`.', shows('<title>a</title><p>b</p>', exists('head > title'))),
  ],
})
