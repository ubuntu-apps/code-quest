// Parts of a page: Menus. nav, a list of links without dots, aria-current and bread crumbs.
import { attribute, code, column, count, exists, fits, makeTopic, mc, MDN, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const list = (...links) => `<ul>\n${links.map(([file, name, extra = '']) => `    <li><a href="${file}.html"${extra}>${name}</a></li>`).join('\n')}\n  </ul>`
const NAV = `<nav>\n  ${list(['index', 'Home'], ['rooms', 'Rooms'], ['prices', 'Prices'])}\n</nav>`
const HERE = NAV.replace('"rooms.html"', '"rooms.html" aria-current="page"')
const ROW = 'nav ul {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  display: flex;\n  gap: 16px;\n}'

export default makeTopic({
  id: 'menus',
  title: 'Menus',
  paragraphs: [
    'A menu is a group of links that leads through your website. Its element is `nav`, short for "navigation":',
    code('<nav>', '  <ul>', '    <li><a href="index.html">Home</a></li>', '    <li><a href="rooms.html">Rooms</a></li>', '    <li><a href="prices.html">Prices</a></li>', '  </ul>', '</nav>'),
    'Why a list inside? Because it **is** one. A screen reader then says "list, three items", so people know how long the menu is.',
    `The dots and the space on the left come from the browser. Three lines take them away, and \`display: flex\` puts the links side by side:\n\n${code('<style>', '  nav ul {', '    list-style: none;', '    margin: 0;', '    padding: 0;', '    display: flex;', '    gap: 16px;', '  }', '</style>', '', '<nav>', '  <ul>', '    <li><a href="index.html">Home</a></li>', '    <li><a href="rooms.html">Rooms</a></li>', '  </ul>', '</nav>')}`,
    `**You are here.** The link to the page that is open gets \`aria-current="page"\`. A screen reader says "current page", and you can use the same attribute in CSS. A selector in square brackets picks elements by an attribute:\n\n${code('<style>', '  a[aria-current="page"] {', '    font-weight: bold;', '    text-decoration: none;', '  }', '</style>', '', '<p><a href="index.html">Home</a> <a href="rooms.html" aria-current="page">Rooms</a></p>')}`,
    'That is better than a class such as `active`: one attribute, and both the ears and the eyes know.',
    'A page can have more than one `nav`, for example a second one in the footer. Then give each a name that is read aloud: `<nav aria-label="Legal">`.',
    'Not every link needs a `nav`. It is for the important groups only, not for a link in the text.',
  ],
  sandboxCode: page(`${ROW}\n\na {\n  color: teal;\n}\n\na[aria-current="page"] {\n  color: black;\n  font-weight: bold;\n  text-decoration: none;\n}`, HERE),
  sandboxSnippets: [
    snippet('What the browser does', NAV),
    snippet('Links as tabs', page(`${ROW.replace('16px', '4px')}\n\nnav a {\n  display: block;\n  padding: 10px 14px;\n  background-color: lightgray;\n  color: black;\n  text-decoration: none;\n  border-radius: 8px 8px 0 0;\n}\n\nnav a[aria-current="page"] {\n  background-color: gold;\n}`, HERE)),
    snippet('A menu below each other', page('nav ul {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  width: 160px;\n}\n\nnav a {\n  display: block;\n  padding: 10px;\n  border-bottom: 1px solid lightgray;\n}', NAV)),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/nav', 'MDN: The navigation element'),
  challenges: [
    task('easy', 'This is a menu', {
      prompt: 'These links lead through the whole website. Put the list into the element that says so.',
      starter: '<ul>\n  <li><a href="index.html">Home</a></li>\n  <li><a href="boats.html">Boats</a></li>\n</ul>\n<p>Ask <a href="mailto:joe@example.com">Joe</a> for a paddle.</p>',
      hint: '`<nav>` around the `ul`, but not around the paragraph.',
      solution: '<nav>\n  <ul>\n    <li><a href="index.html">Home</a></li>\n    <li><a href="boats.html">Boats</a></li>\n  </ul>\n</nav>\n<p>Ask <a href="mailto:joe@example.com">Joe</a> for a paddle.</p>',
      tests: [['The list is in a `nav`', exists('nav > ul')], ['Both links are in it', count('nav a', 2)], ['The paragraph isn\'t', count('nav p', 0)]],
    }),
    task('easy', 'Away with the dots', {
      prompt: 'Take the dots of this menu away, and also its margin and its padding.',
      starter: page('', NAV),
      hint: 'The dots are `list-style`. The space around them is `margin` and `padding`, both of the `ul`.',
      solution: page('nav ul {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n}', NAV),
      tests: [['There are no dots', style('nav ul', 'list-style-type', 'none')], ['There is no margin', style('nav ul', 'margin', '0px')], ['There is no padding', style('nav ul', 'padding', '0px')], ['It is still a list', count('nav li', 3)]],
    }),
    task('easy', 'You are here', {
      prompt: 'The page `Prices` is open. Tell that to the screen reader, with an attribute on the right link.',
      starter: NAV,
      hint: 'The attribute is `aria-current="page"`.',
      solution: NAV.replace('"prices.html"', '"prices.html" aria-current="page"'),
      tests: [['`Prices` is the current page', attribute('a[href="prices.html"]', 'aria-current', 'page')], ['The others aren\'t', count('[aria-current]', 1)]],
    }),
    task('medium', 'Side by side', {
      prompt: 'Put the links of the menu side by side, `20px` apart. The dots, the margin and the padding of the list go away.',
      starter: page('', NAV),
      hint: 'Five lines for `nav ul`: three to tidy up, and then `display: flex;` with a `gap`.',
      solution: page(ROW.replace('16px', '20px'), NAV),
      tests: [['The links stand side by side', row('nav li')], ['They are 20 pixels apart', style('nav ul', 'column-gap', '20px')], ['There are no dots', style('nav ul', 'list-style-type', 'none')], ['No margin and no padding', style('nav ul', 'padding', '0px')], ['Not even above it', style('nav ul', 'margin', '0px')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('medium', 'Eyes and ears', {
      prompt: 'The link to the current page should look different: `bold`, `black`, and without a line. Use the attribute that is there already, and not a class.',
      starter: page(`${ROW}\n\nnav a {\n  color: teal;\n}`, HERE),
      hint: 'The selector is `nav a[aria-current="page"]`.',
      solution: page(`${ROW}\n\nnav a {\n  color: teal;\n}\n\nnav a[aria-current="page"] {\n  color: black;\n  font-weight: bold;\n  text-decoration: none;\n}`, HERE),
      tests: [['The current page is bold', style('[aria-current]', 'font-weight', 'bold')], ['It is black', style('[aria-current]', 'color', 'black')], ['It has no line', style('[aria-current]', 'text-decoration-line', 'none')], ['The others are still teal', style('a:not([aria-current])', 'color', 'teal')], ['There are no classes', count('[class]', 0)]],
    }),
    task('medium', 'Easy to hit', {
      prompt: 'On a phone, thin links are hard to hit. Let each link of this menu fill its whole row: a block with a padding of `14px`, `white` text on `midnightblue`, without a line. Between the rows there is a line of `1px solid slateblue` (below each link).',
      starter: page('nav ul {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n}', NAV),
      hint: 'Everything belongs to `nav a`, not to the `li`. Only what belongs to the link can be clicked.',
      solution: page('nav ul {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n}\n\nnav a {\n  display: block;\n  padding: 14px;\n  background-color: midnightblue;\n  color: white;\n  text-decoration: none;\n  border-bottom: 1px solid slateblue;\n}', NAV),
      tests: [['Each link fills its row', style('nav a', 'display', 'block')], ['The padding is 14 pixels', style('nav a', 'padding', '14px')], ['The background is right', style('nav a', 'background-color', 'midnightblue')], ['The text is white', style('nav a', 'color', 'white')], ['There is no line under the text', style('nav a', 'text-decoration-line', 'none')], ['There is a line between the rows', style('nav a', 'border-bottom', '1px solid slateblue')], ['The rows stand below each other', column('nav li')]],
    }),
    task('hard', 'Header with a menu', {
      prompt: 'Build the top of a website:\n\n- a `header` with a `strong` that says `Hotel Lark`, and then the `nav`, which is there already\n- the `header` is a row, with the name on the left and the menu on the right: `display: flex;` with `justify-content: space-between;`\n- it has a padding of `16px`, and the background `papayawhip`',
      starter: page(ROW, NAV),
      hint: 'The `header` goes around both. The `nav` stays as it is.',
      solution: page(`header {\n  display: flex;\n  justify-content: space-between;\n  padding: 16px;\n  background-color: papayawhip;\n}\n\n${ROW}`, `<header>\n  <strong>Hotel Lark</strong>\n  ${NAV.replaceAll('\n', '\n  ')}\n</header>`),
      tests: [['The name is in the `header`', text('header > strong', 'Hotel Lark')], ['The menu, too', exists('header > nav a')], ['They stand side by side', row('header > *')], ['The space is between them', style('header', 'justify-content', 'space-between')], ['The name comes first', order('header > strong', 'header > nav')], ['The padding is 16 pixels', style('header', 'padding', '16px')], ['The background is right', style('header', 'background-color', 'papayawhip')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'Two menus', {
      prompt: 'The links to `Terms` and `Privacy` are a menu as well. Write a second `nav` with a list of these two links (`terms.html` and `privacy.html`) into the `footer`.\n\nSo that nobody mixes them up, give each `nav` an `aria-label`: the first is called `Main`, the second `Legal`.',
      starter: `<header>\n  ${NAV.replaceAll('\n', '\n  ')}\n</header>\n<main>\n  <h1>Welcome</h1>\n</main>\n<footer>\n  <p>Hotel Lark, 1 Forest Lane</p>\n</footer>`,
      hint: 'Copy the first `nav` into the `footer`, and change its links.',
      solution: `<header>\n  ${NAV.replace('<nav>', '<nav aria-label="Main">').replaceAll('\n', '\n  ')}\n</header>\n<main>\n  <h1>Welcome</h1>\n</main>\n<footer>\n  <p>Hotel Lark, 1 Forest Lane</p>\n  <nav aria-label="Legal">\n    <ul>\n      <li><a href="terms.html">Terms</a></li>\n      <li><a href="privacy.html">Privacy</a></li>\n    </ul>\n  </nav>\n</footer>`,
      tests: [['The first menu is called `Main`', attribute('header nav', 'aria-label', 'Main')], ['There is a second one in the `footer`', count('footer nav', 1)], ['It is called `Legal`', attribute('footer nav', 'aria-label', 'Legal')], ['It is a list with two links', count('footer nav > ul > li > a', 2)], ['The first leads to the terms', text('footer a[href="terms.html"]', 'Terms')], ['The second to the privacy page', text('footer a[href="privacy.html"]', 'Privacy')], ['The first menu still has three links', count('header nav a', 3)]],
    }),
    task('expert', 'Bread crumbs', {
      prompt: 'On large websites, a small row shows the way back: Shop / Garden / Shovels. It is a `nav` with the `aria-label` `Breadcrumb`, and in it an **ordered** list (`ol`), because the order matters:\n\n- `Shop` leads to `shop.html`, `Garden` to `garden.html`\n- `Shovels` is the page itself: a link to `shovels.html` with `aria-current="page"`\n- the list is a row with a gap of `8px`, without numbers, margin or padding\n- every item except the first has a line on its left, `1px solid gray`, and `8px` of padding there\n- the current page has no line under it, and is `gray`',
      starter: page('', ''),
      hint: '`li:not(:first-child)` picks all but the first.',
      solution: page('ol {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  display: flex;\n  gap: 8px;\n}\n\nli:not(:first-child) {\n  border-left: 1px solid gray;\n  padding-left: 8px;\n}\n\n[aria-current="page"] {\n  color: gray;\n  text-decoration: none;\n}', '<nav aria-label="Breadcrumb">\n  <ol>\n    <li><a href="shop.html">Shop</a></li>\n    <li><a href="garden.html">Garden</a></li>\n    <li><a href="shovels.html" aria-current="page">Shovels</a></li>\n  </ol>\n</nav>'),
      tests: [['The `nav` has its name', attribute('nav', 'aria-label', 'Breadcrumb')], ['There are three links in an `ol`', count('nav > ol > li > a', 3)], ['`Shop` comes first', text('li:nth-child(1) > a[href="shop.html"]', 'Shop')], ['Then `Garden`', text('li:nth-child(2) > a[href="garden.html"]', 'Garden')], ['Then `Shovels`, the current page', text('li:nth-child(3) > a[href="shovels.html"][aria-current="page"]', 'Shovels')], ['They stand side by side', row('li')], ['They are 8 pixels apart', style('ol', 'column-gap', '8px')], ['There are no numbers', style('ol', 'list-style-type', 'none')], ['There is no padding', style('ol', 'padding', '0px')], ['There is no margin', style('ol', 'margin', '0px')], ['All but the first have a line', style('li:not(:first-child)', 'border-left', '1px solid gray')], ['The first has none', style('li:first-child', 'border-left-width', '0px')], ['The padding is there, too', style('li:not(:first-child)', 'padding-left', '8px')], ['The current page is gray', style('[aria-current]', 'color', 'gray')], ['It has no line under it', style('[aria-current]', 'text-decoration-line', 'none')]],
    }),
    task('expert', 'A bar at the bottom', {
      prompt: 'Many apps have their menu at the bottom, where the thumb is:\n\n- `nav`: `fixed` at the bottom, from the left to the right edge, `white`, with a line on top of `1px solid lightgray`\n- the list: a row without dots, margin or padding, and all three items are equally wide (`flex: 1` for the `li`)\n- each link: a block, centered, a padding of `16px 0`, `dimgray`, without a line\n- the current page: `crimson`, with a line on top of `3px solid crimson`\n- the page has `80px` of padding at the bottom',
      starter: page('', `<main>\n  <h1>Rooms</h1>\n  <p>Room 7 has the best view, and the worst bed.</p>\n</main>\n${HERE}`),
      hint: 'Go from the outside to the inside: `nav`, `nav ul`, `nav li`, `nav a`, and at the end the current page.',
      solution: page('body {\n  padding-bottom: 80px;\n}\n\nnav {\n  position: fixed;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  background-color: white;\n  border-top: 1px solid lightgray;\n}\n\nnav ul {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  display: flex;\n}\n\nnav li {\n  flex: 1;\n}\n\nnav a {\n  display: block;\n  text-align: center;\n  padding: 16px 0;\n  color: dimgray;\n  text-decoration: none;\n}\n\nnav a[aria-current="page"] {\n  color: crimson;\n  border-top: 3px solid crimson;\n}', `<main>\n  <h1>Rooms</h1>\n  <p>Room 7 has the best view, and the worst bed.</p>\n</main>\n${HERE}`),
      tests: [['The menu doesn\'t scroll', style('nav', 'position', 'fixed')], ['It lies at the bottom', style('nav', 'bottom', '0px')], ['From the left', style('nav', 'left', '0px')], ['To the right', style('nav', 'right', '0px')], ['It is white', style('nav', 'background-color', 'white')], ['It has a line on top', style('nav', 'border-top', '1px solid lightgray')], ['The items stand side by side', row('nav li', PHONE)], ['They are equally wide', style('nav li', 'flex-grow', '1')], ['There are no dots', style('nav ul', 'list-style-type', 'none')], ['Each link fills its item', style('nav a', 'display', 'block')], ['The text is centered', style('nav a', 'text-align', 'center')], ['The padding is right', style('nav a', 'padding', '16px 0')], ['The links are dim gray', style('nav a:not([aria-current])', 'color', 'dimgray')], ['They have no line', style('nav a', 'text-decoration-line', 'none')], ['The current page is crimson', style('nav [aria-current]', 'color', 'crimson')], ['It has a line on top', style('nav [aria-current]', 'border-top', '3px solid crimson')], ['Nothing on the page is covered', style('body', 'padding-bottom', '80px')]],
    }),
  ],
  questions: [
    mc('What is `nav` for?', ['An important group of links, such as the menu', 'Every single link', 'A map', 'The name of the website'], 0, 'It is short for "navigation".'),
    mc('Why is there a list in the menu?', ['A screen reader can then say how many links there are', 'Links work only in lists', 'It makes the links blue', 'The browser needs the dots'], 0, 'A menu is a list, so say so.'),
    mc('Which line takes away the dots of a list?', ['`list-style: none;`', '`display: none;`', '`dots: 0;`', '`text-decoration: none;`'], 0, 'With `display: none`, the whole list would be gone.', shows('<style>ul { list-style: none; }</style><ul><li>a</li></ul>', style('ul', 'list-style-type', 'none'))),
    mc('What does `aria-current="page"` say?', ['This link leads to the page that is open', 'This link opens a new page', 'This is the first page', 'This link is broken'], 0, 'A screen reader reads it aloud as "current page".'),
    mc('What does `a[href="index.html"]` pick?', ['Links that lead to `index.html`', 'Links with the class `index`', 'The file `index.html`', 'The first link of the page'], 0, 'Square brackets pick by an attribute.', shows('<style>a[href="b.html"] { color: red; }</style><a href="a.html">a</a> <a href="b.html">b</a>', style('a:last-of-type', 'color', 'red'))),
    mc('A page has two `nav` elements. What helps people to tell them apart?', ['An `aria-label` for each', 'Two colors', 'Two `main` elements', 'A larger font'], 0, 'The name is read aloud, but not shown.'),
    mc('Why does the padding belong to the link, and not to the `li`?', ['Only the link can be clicked', 'An `li` can\'t have a padding', 'It looks different', 'The dots would come back'], 0, 'With the padding on the `li`, people hit the space beside the link.'),
    mc('Should a single link in a text stand in a `nav`?', ['No, `nav` is for the important groups', 'Yes, always', 'Yes, but only once per page', 'Only if it is long'], 0, 'If everything is a menu, nobody finds the menu.'),
    qShort('Which element is made for the menu of a website? Write only its name.', 'nav', 'Often it stands in the `header`.'),
  ],
})
