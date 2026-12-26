// Parts of a page side quest (easy): The village newspaper. header, nav, main, article, aside and footer.
import { attribute, count, exists, fits, makeProject, mc, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const HEADER = '<header>\n  <h1>The Pond Post</h1>\n  <p>Every Friday, or later</p>\n</header>'
const NAV = '<nav>\n  <ul>\n    <li><a href="index.html" aria-current="page">News</a></li>\n    <li><a href="weather.html">Weather</a></li>\n    <li><a href="lost.html">Lost</a></li>\n  </ul>\n</nav>'
const MAIN = '<main>\n  <article>\n    <h2>Heron moves in</h2>\n    <p>The fish have asked for a meeting.</p>\n  </article>\n  <article>\n    <h2>New bench</h2>\n    <p>It is already taken.</p>\n  </article>\n</main>'
const ASIDE = '<aside>\n  <h2>Did you know?</h2>\n  <p>A pond is a lake that gave up early.</p>\n</aside>'
const FOOTER = '<footer>\n  <address>3 Reed Lane</address>\n</footer>'
const TOP = 'header {\n  text-align: center;\n  border-bottom: 4px double black;\n}\n\nh1 {\n  font-family: Georgia, serif;\n  font-size: 40px;\n  margin: 0;\n}'
const MENU = 'nav ul {\n  display: flex;\n  justify-content: center;\n  gap: 20px;\n  list-style: none;\n  padding: 0;\n}\n\nnav a {\n  color: black;\n  text-decoration: none;\n}\n\nnav a[aria-current="page"] {\n  font-weight: bold;\n}'
const TEXT = 'article + article {\n  border-top: 1px solid gray;\n}\n\naside {\n  background-color: aliceblue;\n  padding: 12px 16px;\n}'
const all = (...parts) => parts.join('\n')
const css = (...parts) => parts.join('\n\n')

export default makeProject('easy', {
  id: 'proj_news',
  title: 'The village newspaper',
  paragraphs: [
    'You make a newspaper for a village with one pond. It has a name, a menu, stories and an address, so nearly every part of this quest gets its place.',
    'Go from the top to the bottom:',
    '- the `header` with the name of the paper\n- the `nav` with three links\n- `main` with the stories, and each story is an `article`\n- an `aside` with something nobody asked for\n- the `footer` with the address',
    'First comes the HTML of each part, and then its CSS. You need **no classes at all**: every part already has a name.',
    'When you are done, close your eyes and imagine the page is read to you. Does it still make sense? Then it is a good page.',
  ],
  sandboxCode: page(css(TOP, MENU, TEXT), all(HEADER, NAV, MAIN, ASIDE, FOOTER)),
  sandboxSnippets: [
    snippet('Without any CSS', all(HEADER, NAV, MAIN, ASIDE, FOOTER)),
    snippet('Which part is where?', page('header, nav, main, aside, footer {\n  outline: 2px dashed tomato;\n  margin: 6px;\n}', all(HEADER, NAV, MAIN, ASIDE, FOOTER))),
  ],
  challenges: [
    task('easy', 'The name of the paper', {
      prompt: 'Start with the `header`. In it stand an `h1` with `The Pond Post`, and a paragraph with `Every Friday, or later`.',
      hint: 'Two elements in one `<header>`.',
      solution: HEADER,
      tests: [['The name is in the `header`', text('header > h1', 'The Pond Post')], ['The line below it, too', text('header > h1 + p', 'Every Friday, or later')]],
    }),
    task('easy', 'It looks like a newspaper', {
      prompt: 'Center the `header`, and give it a line below of `4px double black`.\n\nThe `h1` gets the font `Georgia`, or else any `serif`. It is `40px` big, and has no margin.',
      starter: page('', HEADER),
      hint: 'Two rules: `header` and `h1`. The font is `font-family: Georgia, serif;`.',
      solution: page(TOP, HEADER),
      tests: [['The `header` is centered', style('header', 'text-align', 'center')], ['It has a double line', style('header', 'border-bottom', '4px double black')], ['The name has its font', style('h1', 'font-family', 'Georgia, serif')], ['It is 40 pixels big', style('h1', 'font-size', '40px')], ['It has no margin', style('h1', 'margin', '0px')]],
    }),
    task('medium', 'The menu', {
      prompt: 'Below the `header` comes a `nav` with a list of three links: `News` (`index.html`), `Weather` (`weather.html`) and `Lost` (`lost.html`). `News` is the current page.\n\nThe list is a centered row (`justify-content: center`) with a gap of `20px`, without dots and padding. The links are `black` without a line, and the current one is `bold`.',
      starter: page(TOP, HEADER),
      hint: 'The current page has `aria-current="page"`, and you can use that in the selector.',
      solution: page(css(TOP, MENU), all(HEADER, NAV)),
      tests: [['The menu comes after the `header`', exists('header + nav > ul')], ['The first link is right', text('nav a[href="index.html"]', 'News')], ['The second, too', text('nav a[href="weather.html"]', 'Weather')], ['And the third', text('nav a[href="lost.html"]', 'Lost')], ['`News` is the current page', attribute('nav a[href="index.html"]', 'aria-current', 'page')], ['The links stand side by side', row('nav li')], ['They are in the middle', style('nav ul', 'justify-content', 'center')], ['They are 20 pixels apart', style('nav ul', 'column-gap', '20px')], ['There are no dots', style('nav ul', 'list-style-type', 'none')], ['There is no padding', style('nav ul', 'padding', '0px')], ['The links are black', style('nav a', 'color', 'black')], ['They have no line', style('nav a', 'text-decoration-line', 'none')], ['The current one is bold', style('nav [aria-current]', 'font-weight', 'bold')], ['The others aren\'t', style('nav a:not([aria-current])', 'font-weight', 'normal')]],
    }),
    task('medium', 'Two stories', {
      prompt: 'Now `main`, with two articles. Each has an `h2` and a paragraph:\n\n- `Heron moves in`: `The fish have asked for a meeting.`\n- `New bench`: `It is already taken.`\n\nBetween the stories there is a line: an article that follows another has `1px solid gray` on top.',
      starter: page(css(TOP, MENU), all(HEADER, NAV)),
      hint: 'The selector is `article + article`.',
      solution: page(css(TOP, MENU, 'article + article {\n  border-top: 1px solid gray;\n}'), all(HEADER, NAV, MAIN)),
      tests: [['There are two articles in `main`', count('main > article', 2)], ['The heron comes first', text('article:first-child > h2', 'Heron moves in')], ['Its story is right', text('article:first-child > p', 'The fish have asked for a meeting.')], ['Then the bench', text('article:last-child > h2', 'New bench')], ['Its story is right, too', text('article:last-child > p', 'It is already taken.')], ['There is a line between them', style('article:last-child', 'border-top', '1px solid gray')], ['There is none above the first', style('article:first-child', 'border-top-width', '0px')], ['`main` comes after the menu', order('nav', 'main')]],
    }),
    task('hard', 'The end of the page', {
      prompt: 'Two parts are missing below `main`:\n\n- an `aside` with an `h2` that says `Did you know?`, and a paragraph with `A pond is a lake that gave up early.` Its background is `aliceblue`, and its padding `12px 16px`\n- a `footer` with an `address`: `3 Reed Lane`. The footer is centered and `gray`, with `24px` of space above. The address isn\'t slanted',
      starter: page(css(TOP, MENU, 'article + article {\n  border-top: 1px solid gray;\n}'), all(HEADER, NAV, MAIN)),
      hint: 'Three new rules: `aside`, `footer` and `address`.',
      solution: page(css(TOP, MENU, TEXT, 'footer {\n  text-align: center;\n  color: gray;\n  margin-top: 24px;\n}\n\naddress {\n  font-style: normal;\n}'), all(HEADER, NAV, MAIN, ASIDE, FOOTER)),
      tests: [['The `aside` has its heading', text('aside > h2', 'Did you know?')], ['Its text is right', text('aside > p', 'A pond is a lake that gave up early.')], ['Its background is right', style('aside', 'background-color', 'aliceblue')], ['Its padding, too', style('aside', 'padding', '12px 16px')], ['The address is in the `footer`', text('footer > address', '3 Reed Lane')], ['The parts are in the right order', order('header', 'nav', 'main', 'aside', 'footer')], ['The footer is centered', style('footer', 'text-align', 'center')], ['It is gray', style('footer', 'color', 'gray')], ['24 pixels above it', style('footer', 'margin-top', '24px')], ['The address isn\'t slanted', style('address', 'font-style', 'normal')]],
    }),
    task('expert', 'Who wrote it, and when?', {
      prompt: 'Give every article a `footer` of its own, as its last element. In it stand the author and the date:\n\n- first story: `By Frida, March 6`\n- second story: `By Karl, March 7`\n- the dates are `time` elements for the year `2026`\n\nThe footer of an **article** is on the left, `14px` big, with no space above, but `12px` below. The footer of the **page** stays as it is, centered.',
      starter: page(css(TOP, MENU, TEXT, 'footer {\n  text-align: center;\n  color: gray;\n  margin-top: 24px;\n}\n\naddress {\n  font-style: normal;\n}'), all(HEADER, NAV, MAIN, ASIDE, FOOTER)),
      hint: 'The rule for `footer` reaches the new ones as well. `article footer` is more exact, so it wins.',
      solution: page(css(TOP, MENU, TEXT, 'footer {\n  text-align: center;\n  color: gray;\n  margin-top: 24px;\n}\n\naddress {\n  font-style: normal;\n}\n\narticle footer {\n  text-align: left;\n  font-size: 14px;\n  margin-top: 0;\n  margin-bottom: 12px;\n}'), all(HEADER, NAV, MAIN.replace('meeting.</p>', 'meeting.</p>\n    <footer>By Frida, <time datetime="2026-03-06">March 6</time></footer>').replace('taken.</p>', 'taken.</p>\n    <footer>By Karl, <time datetime="2026-03-07">March 7</time></footer>'), ASIDE, FOOTER)),
      tests: [['The first author is right', text('article:first-child > footer:last-child', 'By Frida, March 6')], ['The second, too', text('article:last-child > footer:last-child', 'By Karl, March 7')], ['The first date is marked', text('article:first-child time[datetime="2026-03-06"]', 'March 6')], ['The second, too', text('article:last-child time[datetime="2026-03-07"]', 'March 7')], ['These footers are on the left', style('article footer', 'text-align', 'left')], ['They are 14 pixels big', style('article footer', 'font-size', '14px')], ['No space above', style('article footer', 'margin-top', '0px')], ['12 pixels below', style('article footer', 'margin-bottom', '12px')], ['The footer of the page is still centered', style('body > footer', 'text-align', 'center')], ['It still has its space', style('body > footer', 'margin-top', '24px')], ['There are no classes', count('[class]', 0)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does this page need no classes?', ['Every part has an element with its own name', 'Newspapers never use CSS', 'Classes are only for pictures', 'It is too short'], 0, 'If elements say what they are, the selectors are easy.'),
    mc('The page has three `footer` elements. Is that a mistake?', ['No, each article may have its own', 'Yes, there may be only one', 'Yes, the last one wins', 'Only if they have the same color'], 0, 'Only `main` is limited to one.'),
    mc('Why does `article footer` win against `footer`?', ['It is more exact', 'It is shorter', 'It is always the last rule', 'Articles are more important'], 0, 'Two names count more than one.', shows('<style>article footer { color: red; } footer { color: blue; }</style><article><footer>a</footer></article>', style('footer', 'color', 'red'))),
    mc('Why is "Did you know?" an `aside`?', ['Nobody would miss it in the news', 'It is blue', 'It has a heading', 'It stands on the left'], 0, 'It has nothing to do with the stories.'),
    mc('What does `article + article` pick here?', ['The second story', 'Both stories', 'The first story', 'A story in a story'], 0, 'An article that comes right after another one.'),
    qShort('In which element does each story stand? Write only its name.', 'article', 'Each makes sense on its own.'),
  ],
})
