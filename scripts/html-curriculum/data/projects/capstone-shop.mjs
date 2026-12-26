// Capstone projects: A shop for houseplants. From the colors to the order form, piece by piece.
import { attribute, codeHasNot, column, count, exists, fits, makeTopic, mc, MDN, order, page, PHONE, qShort, row, snippet, style, task, text } from '../_builders.mjs'
import { calm, has, on, sheet, styled, within } from '../_css.mjs'
import { field, form, select, table } from '../_html.mjs'

const HEADER = '<header class="top">\n  <a class="logo" href="#">Still green</a>\n  <nav aria-label="Main menu">\n    <a href="#plants">Plants</a>\n    <a href="#order">Order</a>\n  </nav>\n</header>'
const HERO = '<section class="hero">\n  <h1>Plants that forgive you</h1>\n  <p>You forget the water. They don\'t mind.</p>\n  <a class="button" href="#plants">Find a friend</a>\n</section>'
const plant = (name, words, price, badge) => `    <li class="card">\n${badge ? `      <span class="badge">${badge}</span>\n` : ''}      <div class="leaf"></div>\n      <h3>${name}</h3>\n      <p>${words}</p>\n      <strong>${price}</strong>\n    </li>`
const ONE = plant('Cactus', 'Needs nothing. Says nothing.', '$9')
const LIST = [ONE, plant('Fern', 'Likes fog and sad songs.', '$14'), plant('Ivy', 'Will own your house one day.', '$12', 'New'), plant('Plastic palm', 'For very difficult cases.', '$5')]
const PLANTS = `<section id="plants">\n  <h2>Our plants</h2>\n  <ul class="cards">\n${LIST.join('\n')}\n  </ul>\n</section>`
const PRICES = table({ caption: 'Sending', head: ['Where', 'Days', 'Price'], rows: [['Town', '1', '$3'], ['Country', '3', '$6'], ['Moon', '900', '$2,000,000']], first: 'th', scope: true })
const ORDER = `<section id="order">\n  <h2>Order</h2>\n${`${PRICES}\n${form(field('name', 'Name', 'text', 'autocomplete="name" required'), field('mail', 'Email', 'email', 'autocomplete="email" required'), select('plant', 'Plant', ['Cactus', 'Fern', 'Ivy', 'Plastic palm']), field('many', 'How many?', 'number', 'min="1" max="20" value="1" required'), '  <button class="button">Order now</button>')}`.replace(/^/gm, '  ')}\n</section>`
const FOOTER = '<footer>\n  <p>Still green, since 2027</p>\n  <a href="mailto:hello@example.com">Write to us</a>\n</footer>'
const V = ':root{color-scheme:light dark;--leaf:light-dark(#1f6b3a, #7fd69a);--paper:light-dark(#fbfaf4, #14201a);--card:light-dark(white, #1f2f26);--ink:light-dark(#1c2a21, #eaf3ec)} body{margin:0;background-color:var(--paper);color:var(--ink);font-family:system-ui, sans-serif;line-height:1.5}'
const T = '.top{position:sticky;top:0;z-index:1;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 24px;padding:12px 20px;background-color:var(--card)} .top nav{display:flex;gap:20px} .top a{color:var(--ink);text-decoration:none;padding:8px 0} .logo{font-weight:800;font-size:1.25rem}'
const B = '.button{display:inline-block;padding:14px 26px;border:0;border-radius:999px;background-color:var(--leaf);color:var(--paper);font:inherit;font-weight:700;text-decoration:none;transition:scale 0.15s} .button:hover{scale:1.05} :focus-visible{outline:3px solid var(--leaf);outline-offset:3px}'
const H = '.hero{padding:clamp(48px, 12vw, 140px) 20px;text-align:center;background-image:radial-gradient(circle at 50% 120%, var(--leaf), transparent 60%)} .hero h1{margin:0 auto;max-width:14ch;font-size:clamp(2.25rem, 9vw, 5rem);line-height:1.05}'
const C = '.card{position:relative;padding:20px;border-radius:18px;background-color:var(--card);box-shadow:0 2px 10px rgb(0 0 0 / 0.12)} .card h3, .card p{margin:12px 0 0} .card strong{font-size:1.5rem;color:var(--leaf)} .leaf{height:110px;border-radius:0 100% 0 100%;background-image:linear-gradient(135deg, #a8e063, #2f7d32)}'
const G = 'section{max-width:1100px;margin:0 auto;padding:40px 20px} .cards{display:grid;grid-template-columns:repeat(auto-fit, minmax(min(220px, 100%), 1fr));gap:20px;margin:0;padding:0;list-style:none}'
const N = '.badge{position:absolute;top:-10px;right:16px;padding:4px 14px;border-radius:999px;background-color:gold;color:black;font-weight:700;rotate:6deg} .card:has(.badge){outline:2px solid gold}'
const O = 'table{width:100%;border-collapse:collapse;margin-bottom:28px} caption{text-align:left;font-weight:700} th, td{padding:10px 6px;text-align:left;border-bottom:1px solid gray} td, thead th:not(:first-child){text-align:right;font-variant-numeric:tabular-nums} form{display:grid;gap:8px;max-width:420px} input, select{font:inherit;padding:12px;border:1px solid gray;border-radius:10px;background-color:var(--card);color:inherit;margin-bottom:8px;min-width:0} input:user-invalid{border:3px solid crimson}'
const M = '@media (min-width:800px){#order{display:grid;grid-template-columns:1fr 1fr;gap:0 48px} #order h2{grid-column:1 / -1} #order table{align-self:start}}'
const F = 'html{scroll-behavior:smooth} [id]{scroll-margin-top:80px} footer{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 32px;padding:32px 20px;background-color:var(--leaf);color:var(--paper)} footer p{margin:0} footer a{color:inherit} @media (prefers-reduced-motion:reduce){html{scroll-behavior:auto} .button{transition:none}}'
const css = (...parts) => sheet(parts.join(' '))
const FULL = `${HEADER}\n<main>\n${HERO}\n${PLANTS}\n${ORDER}\n</main>\n${FOOTER}`

export default makeTopic({
  id: 'capstone_shop',
  title: 'A shop of your own',
  paragraphs: [
    '**Still green** sells plants to people who always forget the water. You build the whole shop, from the first color to the order form.',
    'This is how real pages come about: not from top to bottom in one go, but piece by piece.\n\n1. The **colors** as variables, light and dark\n2. The pieces that appear again and again: **button** and **card**\n3. The large parts: header, start, plants, order, footer\n4. At the end: wide screens, the keyboard, less movement',
    'Each challenge continues where the last one stopped. What you wrote before is always there already, so you can start again anywhere.',
    '**Tip:** Look at the finished shop with "Try it" first. Then change the width and see what happens. Every trick in it comes from one of the nine quests before.',
    'What no page can do alone: really take an order. Behind the form, there would have to be a program. You could write it in Python or JavaScript, for example.',
  ],
  sandboxCode: page(css(V, T, B, H, G, C, N, O, M, F), FULL),
  sandboxSnippets: [
    snippet('Only the HTML', FULL),
    snippet('A shop for stones', page(css(V, T, B, H, G, C, N, O, M, F).replace('#1f6b3a, #7fd69a', '#5b4b8a, #c3b3f0').replace('#a8e063, #2f7d32', '#cfcfd8, #6b6b7b'), FULL.replaceAll('Still green', 'Still gray').replace('Plants that forgive you', 'Stones that never leave you').replace('You forget the water. They don\'t mind.', 'Feed them never.'))),
  ],
  readMore: MDN('Learn_web_development/Core/CSS_layout/Responsive_Design', 'MDN: Responsive design'),
  challenges: [
    styled('easy', 'Colors for day and night', {
      html: '<h1>Still green</h1>\n<p>Plants for people like you.</p>', after: css(V),
      prompt: 'All the colors of the shop stand in `:root`, each with one value for light and one for dark:\n\n- `color-scheme: light dark`\n- `--leaf: light-dark(#1f6b3a, #7fd69a)`\n- `--paper: light-dark(#fbfaf4, #14201a)`\n- `--card: light-dark(white, #1f2f26)`\n- `--ink: light-dark(#1c2a21, #eaf3ec)`\n\nThe page has no margin, the background `--paper`, the text color `--ink`, the font `system-ui, sans-serif`, and the `line-height` `1.5`.',
      hint: 'The page uses them with `var(--paper)` and `var(--ink)`.',
      tests: [['The shop has a day and a night', has(':root|html', 'color-scheme', 'light\\s+dark')], ...[['leaf', '#1f6b3a', '#7fd69a'], ['paper', '#fbfaf4', '#14201a'], ['card', '(white|#fff(fff)?)', '#1f2f26'], ['ink', '#1c2a21', '#eaf3ec']].map(([name, day, night]) => [`\`--${name}\` has both colors`, has(':root|html', `--${name}`, `light-dark\\(\\s*${day}\\s*,\\s*${night}\\s*\\)`)]), ...on('body', { 'The page has no margin': 'margin: 0', 'It has the color of paper': 'background-color: var(--paper)', 'The text has the color of ink': 'color: var(--ink)', 'The lines have air': 'line-height: 1.5' }), ['The colors come from the variables', has('body', 'background(-color)?', 'var\\(\\s*--paper')]],
    }),
    styled('easy', 'The button', {
      html: '<a class="button" href="#">Find a friend</a>\n<button class="button">Order now</button>', before: css(V), after: css(V, B),
      prompt: 'The same class for a link and for a real button:\n\n- `.button` is an `inline-block` with a padding of `14px 26px`, no border, and corners of `999px`\n- the background is `--leaf`, the text `--paper`, in the font of the page, with the weight `700`, without a line below\n- with the mouse, it has the `scale` `1.05`, softly in `0.15s`\n- everything with the focus gets an `outline` of `3px solid var(--leaf)`, `3px` away',
      hint: '`font: inherit;` first, and then `font-weight: 700;`, because `font` sets the weight, too.',
      tests: [...on('.button', { 'Both can have a padding': 'display: inline-block', 'It is right': 'padding: 14px 26px', 'There is no border': 'border-width: 0', 'The corners are round': 'border-radius: 999px', 'They are green': 'background-color: var(--leaf)', 'The text has the color of paper': 'color: var(--paper)', 'It is bold': 'font-weight: 700', 'It has the font of the page': 'font-size: inherit', 'There is no line below': 'text-decoration-line: none', 'Growing is soft': 'transition: scale 0.15s' }), ['With the mouse, it grows', has('\\.button:hover', 'scale', '1\\.05')], ['The focus can be seen', has(':focus-visible', 'outline', '3px\\s+solid\\s+var\\(\\s*--leaf')]],
    }),
    task('easy', 'The header', {
      prompt: 'Write the HTML of the header. The CSS is ready.\n\n- a `header` with the class `top`\n- in it first a link with the class `logo` to `#`, with the text `Still green`\n- then a `nav` with the `aria-label` `Main menu`, and in it two links: `Plants` to `#plants`, and `Order` to `#order`',
      starter: page(css(V, T), ''),
      hint: 'The logo stands before the `nav`, not in it.',
      solution: page(css(V, T), HEADER),
      tests: [['The logo comes first', text('header.top > a.logo[href="#"]:first-child', 'Still green')], ['The menu has a name', exists('header.top > nav[aria-label="Main menu"]')], ['One link leads to the plants', text('nav > a[href="#plants"]', 'Plants')], ['One to the order', text('nav > a[href="#order"]', 'Order')], ['They stand side by side', row('.logo, .top nav')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The first impression', {
      html: `${HEADER}\n${HERO}`, before: css(V, T, B), after: css(V, T, B, H),
      prompt: 'The start of the page:\n\n- `.hero` is centered. Its padding on top and below is `12vw`, but at least `48px` and at most `140px`. On the sides it is `20px`\n- its background is a gradient: `radial-gradient(circle at 50% 120%, var(--leaf), transparent 60%)`\n- its `h1` is `9vw` large, at least `2.25rem`, at most `5rem`, with a `line-height` of `1.05`. It is at most `14ch` wide, and stands in the middle (`margin: 0 auto`)',
      hint: '`padding: clamp(48px, 12vw, 140px) 20px;`',
      tests: [['It is centered', style('.hero', 'text-align', 'center')], ['The padding grows', style('.hero', 'padding', '96px 20px')], ['It has a floor', style('.hero', 'padding', '48px 20px', PHONE)], ['And a ceiling', style('.hero', 'padding', '140px 20px', 1300)], ['Something green rises from below', has('\\.hero', 'background(-image)?', 'radial-gradient\\(')], ['The heading grows', style('.hero h1', 'font-size', '9vw')], ['It has a floor, too', style('.hero h1', 'font-size', '2.25rem', PHONE)], ['And a ceiling, too', style('.hero h1', 'font-size', '5rem', 1000)], ['Its lines are close', style('.hero h1', 'line-height', '1.05')], ['It isn\'t too wide', style('.hero h1', 'max-width', '14ch')], ['It stands in the middle', has('\\.hero\\s+h1', 'margin(-inline)?', '[^;]*auto')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'One plant', {
      html: `<ul style="list-style: none; padding: 0; max-width: 260px">\n${ONE}\n</ul>`, before: css(V), after: css(V, C),
      prompt: 'The card for one plant:\n\n- `.card` is `relative`, has a padding of `20px`, corners of `18px`, the background `--card`, and the shadow `0 2px 10px`, black, `0.12` opaque\n- its `h3` and its `p` have the margin `12px 0 0`\n- the price, a `strong`, is `1.5rem` large and `--leaf`\n- the leaf needs no picture: `.leaf` is `110px` high, has the corners `0 100% 0 100%`, and a gradient of `135deg` from `#a8e063` to `#2f7d32`',
      hint: '`border-radius: 0 100% 0 100%;` leaves two corners pointed.',
      tests: [...on('.card', { 'The card can hold a badge': 'position: relative', 'It has a padding': 'padding: 20px', 'Its corners are round': 'border-radius: 18px', 'It has its color': 'background-color: var(--card)', 'It has a soft shadow': 'box-shadow: 0 2px 10px rgb(0 0 0 / 0.12)' }), ['Name and text have air above', style('.card h3, .card p', 'margin', '12px 0 0')], ...on('.card strong', { 'The price is large': 'font-size: 1.5rem', 'And green': 'color: var(--leaf)' }), ...on('.leaf', { 'The leaf is 110 pixels high': 'height: 110px', 'It has two tips': 'border-radius: 0 100% 0 100%', 'It is green': 'background-image: linear-gradient(135deg, #a8e063, #2f7d32)' })],
    }),
    styled('medium', 'All plants', {
      html: PLANTS, before: css(V, C), after: css(V, C, G),
      prompt: '- every `section` is at most `1100px` wide, stands in the middle, and has a padding of `40px 20px`\n- `.cards` has no points, no margin and no padding. It is a grid with a gap of `20px`\n- as many columns as fit, each at least `220px` wide, and all sharing the rest. On a very narrow screen, a column may be as wide as the page: `minmax(min(220px, 100%), 1fr)`\n\nWithout a single breakpoint!',
      hint: '`repeat(auto-fit, minmax(min(220px, 100%), 1fr))`',
      tests: [...on('section', { 'A part isn\'t too wide': 'max-width: 1100px', 'It has a padding': 'padding: 40px 20px' }), ['It stands in the middle', has('section', 'margin(-inline)?', '[^;]*auto')], ...on('.cards', { 'There are no points': 'list-style-type: none', 'No padding': 'padding: 0', 'It is a grid': 'display: grid', 'With a gap': 'column-gap: 20px' }), ['As many columns as fit', has('\\.cards', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*auto-fi[tl]l?\\s*,\\s*minmax\\(')], ['On a wide screen, all stand in a row', row('.card', 1100)], ['On a phone, below each other', column('.card', PHONE)], ['It fits on a small phone', fits(240)]],
    }),
    styled('hard', 'Something new', {
      html: PLANTS, before: css(V, G, C), after: css(V, G, C, N),
      prompt: 'One plant has a `.badge`:\n\n- it stands `absolute`, with `top: -10px` and `right: 16px`, turned by `6deg`\n- it has a padding of `4px 14px`, corners of `999px`, is `gold` with `black` text, and the weight `700`\n- a card that **contains** a badge gets an `outline` of `2px solid gold`. Write no new class for it',
      hint: '`.card:has(.badge)`',
      tests: [...on('.badge', { 'The badge stands freely': 'position: absolute', 'It sticks out at the top': 'top: -10px', 'It stands on the right': 'right: 16px', 'It is a little crooked': 'rotate: 6deg', 'It has a padding': 'padding: 4px 14px', 'It is golden': 'background-color: gold', 'Its text is black': 'color: black', 'It is round': 'border-radius: 999px' }), ['The card has a golden frame', style('.card:has(.badge)', 'outline', '2px solid gold')], ['The others don\'t', style('.card:not(:has(.badge))', 'outline-style', 'none')], ['You didn\'t need a new class', codeHasNot('class="card\\s')]],
    }),
    task('hard', 'The order form', {
      prompt: 'Write the form in the section `order`, below the table that is there already. The CSS is ready. Each `id` is also the `name`:\n\n- `Name` (`name`): required, filled in by the browser\n- `Email` (`mail`): the right type, required, filled in by the browser\n- `Plant` (`plant`): a list with `Cactus`, `Fern`, `Ivy` and `Plastic palm`\n- `How many?` (`many`): from 1 to 20, starting at 1, required\n- a `button` with the class `button`: `Order now`',
      starter: page(css(V, B, G, O), `<section id="order">\n  <h2>Order</h2>\n${PRICES.replace(/^/gm, '  ')}\n</section>`),
      hint: 'Four labels with `for`, and four fields.',
      solution: page(css(V, B, G, O), ORDER),
      tests: [['The form stands below the table', exists('#order > table + form')], ['There are four labels', count('form label[for="name"], form label[for="mail"], form label[for="plant"], form label[for="many"]', 4)], ['The name is required', exists('#name[name="name"][required]')], ['The browser fills it in', attribute('#name', 'autocomplete', 'name')], ['The email field is right', exists('#mail[name="mail"][type="email"][required][autocomplete="email"]')], ['There are four plants', count('select#plant[name="plant"] > option', 4)], ['The number is an amount', exists('#many[name="many"][type="number"][required]')], ['From 1 to 20', exists('#many[min="1"][max="20"][value="1"]')], ['The button is right', text('form > button.button', 'Order now')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'Room on the right', {
      html: ORDER, before: css(V, B, G, O), after: css(V, B, G, O, M),
      prompt: 'On a wide screen, table and form should stand side by side. From `800px` on:\n\n- `#order` is a grid with two equal columns and a gap of `0 48px`\n- its `h2` takes the whole width\n- the table doesn\'t stretch, but stays at the top of its field (`align-self: start`)\n\nOn a phone, nothing changes.',
      hint: '`@media (min-width: 800px)`, and in it `grid-column: 1 / -1;` for the heading.',
      tests: [['On a wide screen, it is a grid', style('#order', 'display', 'grid', 1000)], ['With two equal columns', within('800px', '#order', 'grid-template(-columns)?', '[^;]*(1fr\\s+1fr|repeat\\(\\s*2\\s*,)')], ['With a large gap', style('#order', 'column-gap', '48px', 1000)], ['The heading takes the whole width', style('#order h2', 'grid-column', '1 / -1', 1000)], ['The table stays at the top', style('#order table', 'align-self', 'start', 1000)], ['Both stand side by side', row('#order > table, #order > form', 1000)], ['On a phone, below each other', column('#order > table, #order > form', PHONE)], ['The rule begins at 800 pixels', within('800px', '#order', 'display', 'grid')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Open for business', {
      prompt: 'Put the shop together. Header, start, plants and order are ready, but they lie on the page like boxes after moving.\n\n**In the HTML:**\n\n- the three `section` belong into a `main`\n- below it comes a `footer` with a `p` (`Still green, since 2027`) and a link `Write to us` to `mailto:hello@example.com`\n\n**In the CSS:**\n\n- the page glides to its links. Because the header covers something, everything with an `id` has a `scroll-margin-top` of `80px`: `[id]`\n- the `footer` is a flex row that may wrap, everything in the middle, with a gap of `8px 32px` and a padding of `32px 20px`. It is `--leaf`, with text in `--paper`. Its `p` has no margin, and its link has the color of the text (`inherit`)\n- for people who want less movement, `html` has `scroll-behavior: auto`, and `.button` no `transition`',
      starter: page(css(V, T, B, H, G, C, N, O, M), `${HEADER}\n${HERO}\n${PLANTS}\n${ORDER}`),
      hint: 'First the HTML: `<main>` before the first `section`, `</main>` after the last.',
      solution: page(css(V, T, B, H, G, C, N, O, M, F), FULL),
      tests: [['The three parts stand in the main part', count('body > main > section', 3)], ['The header stands before it', order('header.top', 'main', 'footer')], ['The footer says since when', text('footer > p', 'Still green, since 2027')], ['You can write to the shop', text('footer > a[href="mailto:hello@example.com"]', 'Write to us')], ['The page glides', has('html|:root', 'scroll-behavior', 'smooth')], ['Nothing hides under the header', style('#order', 'scroll-margin-top', '80px')], ...on('footer', { 'The footer is a flex row': 'display: flex', 'It may wrap': 'flex-wrap: wrap', 'Everything is in the middle': 'justify-content: center', 'With a gap': 'gap: 8px 32px', 'It has a padding': 'padding: 32px 20px', 'It is green': 'background-color: var(--leaf)', 'Its text has the color of paper': 'color: var(--paper)' }), ['The link has the same color', style('footer a', 'color', 'inherit')], ['The text has no margin', style('footer p', 'margin', '0')], ['Who wants calm doesn\'t glide', calm('html|:root', 'scroll-behavior', 'auto')], ['And the button doesn\'t grow slowly', calm('\\.button', 'transition', 'none')], ['Four plants are for sale', count('.card', 4)], ['It fits on a phone', fits(PHONE)], ['And on a very small one', fits(300)]],
    }),
  ],
  questions: [
    mc('Why do the colors come first?', ['Everything that follows uses them', 'They are the most beautiful', 'The browser loads them first', 'They are the only thing a shop needs'], 0, 'If you change one later, the whole shop changes with it.'),
    mc('What does `light-dark(white, black)` need to work?', ['`color-scheme: light dark`', 'A lamp', '`prefers-color-scheme` in every rule', 'Two pages'], 0, 'It says that the page knows both.'),
    mc('The link "Find a friend" and the button "Order now" look the same. Why are they different elements?', ['One leads somewhere, the other sends the form', 'Because of the color', 'A page needs both', 'It is a mistake'], 0, 'The look comes from the class, the meaning from the element.'),
    mc('How many breakpoints does the grid with the plants need?', ['None', 'Two', 'Four, one per plant', 'One'], 0, '`auto-fit` counts by itself.'),
    mc('What is `min(220px, 100%)` good for in the columns?', ['On a very narrow screen, a card is only as wide as the page', 'It makes cards larger', 'It limits the number of cards', 'It saves a gap'], 0, 'Otherwise the page would stick out below 220 pixels.'),
    mc('A card with a badge gets a golden frame. How does the CSS notice?', ['With `:has(.badge)`', 'With a second class', 'With `:hover`', 'It can\'t'], 0, 'So the HTML only says what is really there.'),
    mc('Why does everything with an `id` get a `scroll-margin-top`?', ['Otherwise the header that stays would cover the heading', 'So that it is easier to find', 'So that the page is longer', 'Because of the footer'], 0, 'The page then stops a bit earlier.'),
    mc('What is still missing before somebody can really buy something?', ['A program that receives the order', 'More CSS', 'A larger button', 'A second footer'], 0, 'HTML and CSS are the shop window. The cash register is written in another language.'),
    qShort('Which element holds the main content of a page, exactly once?', 'main', 'Header and footer stand beside it.'),
  ],
})
