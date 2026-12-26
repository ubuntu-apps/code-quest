// Parts of a page: Jump to it. A table of contents, smooth scrolling, room for a sticky bar and a way back up.
import { attribute, code, codeHas, count, exists, makeTopic, mc, MDN, order, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const PART = (id, name, words) => `<section id="${id}">\n  <h2>${name}</h2>\n  <p>${words}</p>\n</section>`
const PARTS = [PART('soil', 'Soil', 'Dark, soft and full of worms.'), PART('water', 'Water', 'In the morning, never at noon.'), PART('snails', 'Snails', 'They were here first.')].join('\n')
const TOC = '<nav>\n  <ul>\n    <li><a href="#soil">Soil</a></li>\n    <li><a href="#water">Water</a></li>\n    <li><a href="#snails">Snails</a></li>\n  </ul>\n</nav>'
const TALL = 'section {\n  min-height: 400px;\n}'
const BAR = 'nav {\n  position: sticky;\n  top: 0;\n  height: 60px;\n  background-color: white;\n}\n\nnav ul {\n  display: flex;\n  gap: 16px;\n  list-style: none;\n  margin: 0;\n  padding: 16px 0;\n}'

export default makeTopic({
  id: 'jumping',
  title: 'Jump to it',
  paragraphs: [
    'On a long page nobody wants to scroll for a minute. You already know how a link jumps to an `id`. Put several of them into a list at the top, and you have a table of contents:',
    code('<nav>', '  <ul>', '    <li><a href="#soil">Soil</a></li>', '    <li><a href="#water">Water</a></li>', '  </ul>', '</nav>', '<h2 id="soil">Soil</h2>', '<p>Dark and soft.</p>', '<h2 id="water">Water</h2>', '<p>In the morning.</p>'),
    'The name in the `id` has no spaces, and small and capital letters count. People see it in the address of the page, so `#opening-hours` is better than `#s4`. And they can send a link right to that chapter.',
    `**Smoothly.** Normally the page jumps at once. One line makes it glide there, so people see where they are going:\n\n${code('<style>', '  html {', '    scroll-behavior: smooth;', '  }', '</style>', '', '<p><a href="#end">Down</a></p>', '<div style="height: 700px"></div>', '<p id="end">Here we are.</p>')}`,
    '**A bar on top** makes trouble: if it sticks, it covers the heading that you jumped to. `scroll-margin-top` on the target helps. The page then stops that much earlier.',
    'Movement makes some people feel sick. They can turn it off on their computer, and in the quest about movement you will learn to respect that.',
    '**Back up:** `<a href="#">` leads to the top of the page. A link at the end is polite.',
    `**Skip the menu.** With the keyboard, you have to walk through every link of the menu before you reach the text, on every page. So good websites have a link at the very beginning that jumps to \`main\`:\n\n${code('<a href="#content">Skip to the content</a>', '<nav><a href="index.html">Home</a> <a href="shop.html">Shop</a></nav>', '<main id="content">', '  <h1>Our shop</h1>', '</main>')}`,
  ],
  sandboxCode: page(`html {\n  scroll-behavior: smooth;\n}\n\n${TALL}`, `${TOC}\n${PARTS}\n<p><a href="#">Back to the top</a></p>`),
  sandboxSnippets: [
    snippet('The heading is covered', page(`${BAR.replace('white', 'gold')}\n\n${TALL}`, `${TOC}\n${PARTS}`)),
    snippet('Now it isn\'t', page(`${BAR.replace('white', 'gold')}\n\n${TALL.replace('400px;', '400px;\n  scroll-margin-top: 60px;')}`, `${TOC}\n${PARTS}`)),
    snippet('A skip link that hides', page('.skip {\n  position: absolute;\n  top: -100px;\n  background-color: gold;\n  padding: 12px;\n}\n\n.skip:focus {\n  top: 0;\n}', '<a class="skip" href="#content">Skip to the content</a>\n<p>Click on this text, and then press the Tab key.</p>\n<main id="content">\n  <h1>The content</h1>\n</main>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/scroll-margin-top', 'MDN: scroll-margin-top'),
  challenges: [
    task('easy', 'The link goes nowhere', {
      prompt: 'The link should jump to the prices, but nothing happens. Correct the **link**, not the heading.',
      starter: '<p><a href="prices">To the prices</a></p>\n<h2>Boats</h2>\n<p>They are blue.</p>\n<h2 id="prices">Prices</h2>\n<p>$10 an hour.</p>',
      hint: 'Without the `#`, the browser looks for another page.',
      solution: '<p><a href="#prices">To the prices</a></p>\n<h2>Boats</h2>\n<p>They are blue.</p>\n<h2 id="prices">Prices</h2>\n<p>$10 an hour.</p>',
      tests: [['The link jumps to the prices', attribute('a', 'href', '#prices')], ['The heading has its name', text('h2#prices', 'Prices')]],
    }),
    task('easy', 'Back up', {
      prompt: 'Add a paragraph at the end of the page with a link to the top. Its text is `Back to the top`.',
      starter: '<h1>Everything about moss</h1>\n<p>It is green.</p>\n<p>It is soft.</p>\n<p>It has time.</p>',
      hint: 'Only a `#` in the `href` leads to the top.',
      solution: '<h1>Everything about moss</h1>\n<p>It is green.</p>\n<p>It is soft.</p>\n<p>It has time.</p>\n<p><a href="#">Back to the top</a></p>',
      tests: [['The link is at the end', text('p:last-child > a', 'Back to the top')], ['It leads to the top', attribute('a', 'href', '#')]],
    }),
    task('easy', 'Glide', {
      prompt: 'Let the page glide to the chapter instead of jumping. The rule is for `html`.',
      starter: page(TALL, `${TOC}\n${PARTS}`),
      hint: '`scroll-behavior: smooth;`',
      solution: page(`html {\n  scroll-behavior: smooth;\n}\n\n${TALL}`, `${TOC}\n${PARTS}`),
      tests: [['The page glides', codeHas('html\\s*\\{[^}]*scroll-behavior\\s*:\\s*smooth')], ['The chapters are as high as before', style('section', 'min-height', '400px')]],
    }),
    task('medium', 'Give them names', {
      prompt: 'The table of contents is ready, but the chapters have no names yet. Give each `h2` the `id` that its link expects.',
      starter: '<nav>\n  <ul>\n    <li><a href="#getting-here">Getting here</a></li>\n    <li><a href="#food">Food</a></li>\n    <li><a href="#leaving">Leaving</a></li>\n  </ul>\n</nav>\n<h2>How to get here</h2>\n<p>By boat.</p>\n<h2>What we eat</h2>\n<p>Fish.</p>\n<h2>How to get away again</h2>\n<p>By another boat.</p>',
      hint: 'The `id` is what stands after the `#` in the link.',
      solution: '<nav>\n  <ul>\n    <li><a href="#getting-here">Getting here</a></li>\n    <li><a href="#food">Food</a></li>\n    <li><a href="#leaving">Leaving</a></li>\n  </ul>\n</nav>\n<h2 id="getting-here">How to get here</h2>\n<p>By boat.</p>\n<h2 id="food">What we eat</h2>\n<p>Fish.</p>\n<h2 id="leaving">How to get away again</h2>\n<p>By another boat.</p>',
      tests: [['The first chapter has its name', text('h2#getting-here', 'How to get here')], ['The second, too', text('h2#food', 'What we eat')], ['And the third', text('h2#leaving', 'How to get away again')], ['The links are the same', exists('a[href="#getting-here"]')]],
    }),
    task('medium', 'Under the bar', {
      prompt: 'The menu sticks at the top and is `60px` high. When you jump to a chapter, it covers the heading. Let the page stop `70px` earlier.',
      starter: page(`${BAR}\n\n${TALL}`, `${TOC}\n${PARTS}`),
      hint: '`scroll-margin-top` belongs to what you jump **to**, so to each `section`.',
      solution: page(`${BAR}\n\n${TALL.replace('400px;', '400px;\n  scroll-margin-top: 70px;')}`, `${TOC}\n${PARTS}`),
      tests: [['There is room above the chapters', style('section', 'scroll-margin-top', '70px')], ['The menu still sticks', style('nav', 'position', 'sticky')], ['The chapters have no ordinary margin', style('section', 'margin-top', '0px')]],
    }),
    task('medium', 'Skip the menu', {
      prompt: 'Add a link as the very first element of the page. Its text is `Skip to the content`, and it jumps to `main`. For that, `main` needs the `id` `content`.',
      starter: '<header>\n  <nav>\n    <ul>\n      <li><a href="index.html">Home</a></li>\n      <li><a href="hats.html">Hats</a></li>\n      <li><a href="more-hats.html">More hats</a></li>\n    </ul>\n  </nav>\n</header>\n<main>\n  <h1>Hats</h1>\n  <p>We have hats.</p>\n</main>',
      hint: 'The link stands before the `header`.',
      solution: '<a href="#content">Skip to the content</a>\n<header>\n  <nav>\n    <ul>\n      <li><a href="index.html">Home</a></li>\n      <li><a href="hats.html">Hats</a></li>\n      <li><a href="more-hats.html">More hats</a></li>\n    </ul>\n  </nav>\n</header>\n<main id="content">\n  <h1>Hats</h1>\n  <p>We have hats.</p>\n</main>',
      tests: [['The link jumps to the content', text('a[href="#content"]', 'Skip to the content')], ['It is the very first element', exists('body > a[href="#content"]:first-child')], ['`main` has its name', exists('main#content')], ['The menu is the same', count('nav a', 3)]],
    }),
    task('hard', 'Write the table of contents', {
      prompt: 'Write the table of contents for this page, between the `h1` and the first chapter:\n\n- a `nav` with the `aria-label` `On this page`, and in it an **ordered** list\n- one link for each chapter, with the text of its heading\n- give the chapters the names `rules`, `prizes` and `last-year`',
      starter: '<h1>The great pumpkin race</h1>\n<h2>Rules</h2>\n<p>The pumpkin has to roll by itself.</p>\n<h2>Prizes</h2>\n<p>A pumpkin.</p>\n<h2>Last year</h2>\n<p>We are still looking for number 7.</p>',
      hint: 'An `id` for each `h2`, and a link such as `<a href="#rules">Rules</a>` for each.',
      solution: '<h1>The great pumpkin race</h1>\n<nav aria-label="On this page">\n  <ol>\n    <li><a href="#rules">Rules</a></li>\n    <li><a href="#prizes">Prizes</a></li>\n    <li><a href="#last-year">Last year</a></li>\n  </ol>\n</nav>\n<h2 id="rules">Rules</h2>\n<p>The pumpkin has to roll by itself.</p>\n<h2 id="prizes">Prizes</h2>\n<p>A pumpkin.</p>\n<h2 id="last-year">Last year</h2>\n<p>We are still looking for number 7.</p>',
      tests: [['The `nav` stands after the `h1`', exists('h1 + nav')], ['It has its name', attribute('nav', 'aria-label', 'On this page')], ['There are three links in an `ol`', count('nav > ol > li > a', 3)], ['The first leads to the rules', text('li:nth-child(1) > a[href="#rules"]', 'Rules')], ['The second to the prizes', text('li:nth-child(2) > a[href="#prizes"]', 'Prizes')], ['The third to last year', text('li:nth-child(3) > a[href="#last-year"]', 'Last year')], ['The rules have their name', text('h2#rules', 'Rules')], ['The prizes, too', text('h2#prizes', 'Prizes')], ['And last year', text('h2#last-year', 'Last year')]],
    }),
    task('hard', 'Hidden until you need it', {
      prompt: 'Only people with a keyboard need the skip link. So hide it above the page, and let it come down when the keyboard reaches it:\n\n- `.skip`: `absolute`, `-100px` from the top, `0` from the left, background `black`, `white` text, a padding of `12px`\n- `.skip:focus`: `0` from the top\n\n`display: none` would be wrong here: then the keyboard couldn\'t reach it, either.',
      starter: page('', '<a class="skip" href="#content">Skip to the content</a>\n<nav>\n  <a href="index.html">Home</a>\n  <a href="lamps.html">Lamps</a>\n</nav>\n<main id="content">\n  <h1>Lamps</h1>\n</main>'),
      hint: 'The second rule has only one line. Try it: click into the page, and press the Tab key.',
      solution: page('.skip {\n  position: absolute;\n  top: -100px;\n  left: 0;\n  background-color: black;\n  color: white;\n  padding: 12px;\n}\n\n.skip:focus {\n  top: 0;\n}', '<a class="skip" href="#content">Skip to the content</a>\n<nav>\n  <a href="index.html">Home</a>\n  <a href="lamps.html">Lamps</a>\n</nav>\n<main id="content">\n  <h1>Lamps</h1>\n</main>'),
      tests: [['The link is out of the flow', style('.skip', 'position', 'absolute')], ['It is hidden above the page', style('.skip', 'top', '-100px')], ['It is on the left', style('.skip', 'left', '0px')], ['It is black', style('.skip', 'background-color', 'black')], ['Its text is white', style('.skip', 'color', 'white')], ['Its padding is 12 pixels', style('.skip', 'padding', '12px')], ['The keyboard brings it down', codeHas('\\.skip:focus(-visible)?\\s*\\{[^}]*top\\s*:\\s*0')], ['It isn\'t switched off', style('.skip', 'display', 'block')]],
    }),
    task('expert', 'A guide to jump around in', {
      prompt: 'Make this guide comfortable:\n\n- the `nav` sticks at the top, is `50px` high, `white`, and has a line below of `1px solid silver`\n- its list is a row with a gap of `14px`, without dots, without margin, and with a padding of `14px 0`\n- the page glides\n- every chapter stops `60px` earlier, so that the bar doesn\'t cover it\n- at the end of **each** `section`, there is a paragraph with a link `Up` to the top',
      starter: page(TALL, `${TOC}\n${PARTS}`),
      hint: 'Four rules: `html`, `nav`, `nav ul` and `section`. Then the three links.',
      solution: page(`html {\n  scroll-behavior: smooth;\n}\n\nnav {\n  position: sticky;\n  top: 0;\n  height: 50px;\n  background-color: white;\n  border-bottom: 1px solid silver;\n}\n\nnav ul {\n  display: flex;\n  gap: 14px;\n  list-style: none;\n  margin: 0;\n  padding: 14px 0;\n}\n\n${TALL.replace('400px;', '400px;\n  scroll-margin-top: 60px;')}`, `${TOC}\n${PARTS.replaceAll('</p>\n</section>', '</p>\n  <p><a href="#">Up</a></p>\n</section>')}`),
      tests: [['The bar sticks', style('nav', 'position', 'sticky')], ['At the top', style('nav', 'top', '0px')], ['It is 50 pixels high', style('nav', 'height', '50px')], ['It is white', style('nav', 'background-color', 'white')], ['It has a line below', style('nav', 'border-bottom', '1px solid silver')], ['Its links are in a row', style('nav ul', 'display', 'flex')], ['They are 14 pixels apart', style('nav ul', 'column-gap', '14px')], ['There are no dots', style('nav ul', 'list-style-type', 'none')], ['The list has no margin', style('nav ul', 'margin', '0px')], ['Its padding is right', style('nav ul', 'padding', '14px 0')], ['The page glides', codeHas('html\\s*\\{[^}]*scroll-behavior\\s*:\\s*smooth')], ['The chapters stop earlier', style('section', 'scroll-margin-top', '60px')], ['Each has a link to the top at its end', count('section > p:last-child > a[href="#"]', 3)], ['They all say `Up`', text('section:last-of-type > p:last-child', 'Up')]],
    }),
    task('expert', 'From A to C', {
      prompt: 'Write a small dictionary:\n\n- a `nav` with three links: `A`, `B` and `C`, to `#a`, `#b` and `#c`, in a list\n- the list is a row with a gap of `6px`, without dots and without padding. Each link is a box: `40px` wide, with a line height of `40px`, centered, `gold`, `black` and without a line\n- three sections with the ids `a`, `b` and `c`. Each has an `h2` with its letter, and a paragraph with a word that starts with it. Choose the words yourself\n- each section is at least `300px` high',
      starter: page('', ''),
      hint: 'A link is inline, so it needs `display: block;` for its width.',
      solution: page('nav ul {\n  display: flex;\n  gap: 6px;\n  list-style: none;\n  padding: 0;\n}\n\nnav a {\n  display: block;\n  width: 40px;\n  line-height: 40px;\n  text-align: center;\n  background-color: gold;\n  color: black;\n  text-decoration: none;\n}\n\nsection {\n  min-height: 300px;\n}', '<nav>\n  <ul>\n    <li><a href="#a">A</a></li>\n    <li><a href="#b">B</a></li>\n    <li><a href="#c">C</a></li>\n  </ul>\n</nav>\n<section id="a">\n  <h2>A</h2>\n  <p>Anchor</p>\n</section>\n<section id="b">\n  <h2>B</h2>\n  <p>Banana</p>\n</section>\n<section id="c">\n  <h2>C</h2>\n  <p>Cloud</p>\n</section>'),
      tests: [['The first link is right', text('nav > ul > li > a[href="#a"]', 'A')], ['The second, too', text('nav > ul > li > a[href="#b"]', 'B')], ['And the third', text('nav > ul > li > a[href="#c"]', 'C')], ['The chapter A is there', text('section#a > h2', 'A')], ['The chapter B, too', text('section#b > h2', 'B')], ['And C', text('section#c > h2', 'C')], ['Each has its word', count('section > h2 + p:not(:empty)', 3)], ['They are in the right order', order('nav', '#a', '#b', '#c')], ['The links are in a row', style('nav ul', 'display', 'flex')], ['They are 6 pixels apart', style('nav ul', 'column-gap', '6px')], ['There are no dots', style('nav ul', 'list-style-type', 'none')], ['The list has no padding', style('nav ul', 'padding', '0px')], ['Each link is 40 pixels wide', style('nav a', 'width', '40px')], ['And 40 high', style('nav a', 'line-height', '40px')], ['Its letter is centered', style('nav a', 'text-align', 'center')], ['It is gold', style('nav a', 'background-color', 'gold')], ['Its letter is black', style('nav a', 'color', 'black')], ['It has no line', style('nav a', 'text-decoration-line', 'none')], ['The chapters are at least 300 pixels high', style('section', 'min-height', '300px')]],
    }),
  ],
  questions: [
    mc('Where does `<a href="#food">` lead?', ['To the element with `id="food"`', 'To the page `food.html`', 'To the class `food`', 'To the top of the page'], 0, 'The `#` stands for an `id` on the same page.'),
    mc('Which name is good for an `id`?', ['`opening-hours`', '`opening hours`', '`Chapter Four!`', '`#hours`'], 0, 'No spaces, and people can understand it in the address.'),
    mc('What does `scroll-behavior: smooth` do?', ['The page glides to the place', 'The page scrolls by itself', 'The text gets softer', 'The scroll bar disappears'], 0, 'People see in which direction they move.'),
    mc('A sticky bar covers the heading after a jump. What helps?', ['`scroll-margin-top` on the heading', '`margin-top` on the bar', '`display: none` on the heading', 'A shorter heading'], 0, 'The page then stops a little earlier.'),
    mc('Who needs a link such as "Skip to the content" the most?', ['People who use the keyboard', 'People with a large screen', 'Search engines', 'Nobody'], 0, 'They would have to walk through the whole menu on every page.'),
    mc('Why isn\'t the skip link hidden with `display: none`?', ['Then the keyboard couldn\'t reach it', 'Then it would be too large', 'That works only for boxes', 'It would lose its color'], 0, 'What isn\'t displayed can\'t be used by anyone.'),
    mc('Where does `<a href="#">` lead?', ['To the top of the page', 'Nowhere, it is a mistake', 'To the home page', 'To the last page'], 0, 'A `#` without a name is the top.'),
    mc('Where should the skip link stand in the HTML?', ['At the very beginning of the page', 'In the footer', 'After `main`', 'In the `head`'], 0, 'It is the first thing the Tab key reaches.'),
    qShort('A link should jump to `<h2 id="team">`. What stands in its `href`?', '#team', 'The `#`, and then the name.'),
  ],
})
