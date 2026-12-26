// Parts of a page: The big parts. header, main and footer instead of nameless boxes.
import { code, codeHas, count, exists, fits, makeTopic, mc, MDN, order, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const BAKERY = '<header>\n  <h1>Corner Bakery</h1>\n</header>\n<main>\n  <p>Fresh bread from 6 in the morning.</p>\n</main>\n<footer>\n  <p>12 Hill Street</p>\n</footer>'
const DIVS = '<div class="header">\n  <h1>Bike rental</h1>\n</div>\n<div class="main">\n  <p>Forty bikes, and one of them has a bell.</p>\n</div>\n<div class="footer">\n  <p>Open from May to October</p>\n</div>'

export default makeTopic({
  id: 'big_parts',
  title: 'The big parts',
  paragraphs: [
    'Nearly every page has the same three parts: something at the top, the thing you came for, and something at the bottom. HTML has an element for each of them:',
    code('<header>', '  <h1>Corner Bakery</h1>', '</header>', '<main>', '  <p>Fresh bread from 6 in the morning.</p>', '</main>', '<footer>', '  <p>12 Hill Street</p>', '</footer>'),
    '- `header`: the name of the site, a logo, the menu\n- `main`: what this page is about\n- `footer`: the address, the small print, links that people seldom need',
    'Now look at the page: there is nothing to see! They behave like a `div`, and have no look of their own. The difference is what they **mean**.',
    'Who cares about that? People who can\'t see the page. A screen reader reads it aloud, and can jump straight to `main` instead of reading the menu again on every page. Search engines and the reading view of your browser use it, too. And your own code is easier to read.',
    '**There is only one `main`** on a page, and everything that is the same on all your pages stays out of it.',
    'So is `div` wrong now? No. It is the right element for a box that you need only for its looks. The rule is simple: if there is an element that says what it is, take that one. If not, take a `div`.',
    'In CSS you pick them by their names, like any other element: `header { … }`.',
  ],
  sandboxCode: page('body {\n  margin: 0;\n}\n\nheader, footer {\n  background-color: saddlebrown;\n  color: white;\n  padding: 12px;\n}\n\nmain {\n  padding: 12px;\n}', BAKERY),
  sandboxSnippets: [
    snippet('Without any CSS', BAKERY),
    snippet('Make the parts visible', page('header, main, footer {\n  outline: 2px dashed tomato;\n  margin: 8px;\n}', BAKERY)),
    snippet('A box only for looks', page('main {\n  background-color: whitesmoke;\n  padding: 12px;\n}\n\n.card {\n  background-color: white;\n  padding: 12px;\n  border-radius: 12px;\n}', '<main>\n  <div class="card">\n    <p>I am a card, and there is no element for cards. So I am a div.</p>\n  </div>\n</main>')),
  ],
  readMore: MDN('Learn_web_development/Core/Structuring_content/Structuring_documents', 'MDN: Structuring documents'),
  challenges: [
    task('easy', 'What is it about?', {
      prompt: 'Put the two paragraphs, but not the heading, into a `main` element.',
      starter: '<h1>Swimming lessons</h1>\n<p>Every Tuesday at five.</p>\n<p>Bring a towel.</p>',
      hint: '`<main>` before the first paragraph, `</main>` after the second.',
      solution: '<h1>Swimming lessons</h1>\n<main>\n  <p>Every Tuesday at five.</p>\n  <p>Bring a towel.</p>\n</main>',
      tests: [['There is one `main`', count('main', 1)], ['Both paragraphs are in it', count('main > p', 2)], ['The heading isn\'t', count('main h1', 0)]],
    }),
    task('easy', 'The small print', {
      prompt: 'Add a `footer` at the end of the page. In it stands a paragraph with the text `Made with too much coffee`.',
      starter: '<main>\n  <h1>My first website</h1>\n  <p>It has one page. This is it.</p>\n</main>',
      hint: 'The `footer` comes after `</main>`, not into it.',
      solution: '<main>\n  <h1>My first website</h1>\n  <p>It has one page. This is it.</p>\n</main>\n<footer>\n  <p>Made with too much coffee</p>\n</footer>',
      tests: [['The text is in the `footer`', text('footer > p', 'Made with too much coffee')], ['The `footer` comes after `main`', order('main', 'footer')], ['It isn\'t in it', count('main footer', 0)]],
    }),
    task('easy', 'Color the parts', {
      prompt: 'Give the `header` the background `navy` and `white` text, and the `footer` the background `lightgray`. Both have a padding of `16px`. Don\'t use any classes.',
      starter: page('', '<header>\n  <h1>Radio Owl</h1>\n</header>\n<main>\n  <p>Music for people who can\'t sleep.</p>\n</main>\n<footer>\n  <p>On air from midnight</p>\n</footer>'),
      hint: 'The selectors are just `header` and `footer`, without a dot.',
      solution: page('header, footer {\n  padding: 16px;\n}\n\nheader {\n  background-color: navy;\n  color: white;\n}\n\nfooter {\n  background-color: lightgray;\n}', '<header>\n  <h1>Radio Owl</h1>\n</header>\n<main>\n  <p>Music for people who can\'t sleep.</p>\n</main>\n<footer>\n  <p>On air from midnight</p>\n</footer>'),
      tests: [['The header is navy', style('header', 'background-color', 'navy')], ['Its text is white', style('header h1', 'color', 'white')], ['The footer is light gray', style('footer', 'background-color', 'lightgray')], ['Both have a padding of 16 pixels', style('header, footer', 'padding', '16px')], ['There are no classes', count('[class]', 0)]],
    }),
    task('medium', 'From div to meaning', {
      prompt: 'This page works, but it is made of nameless boxes. Turn the three `div` elements into the elements that say what they are. The classes go away, because nobody needs them anymore.',
      starter: DIVS,
      hint: 'Change both tags of each `div`, the opening one and the closing one.',
      solution: '<header>\n  <h1>Bike rental</h1>\n</header>\n<main>\n  <p>Forty bikes, and one of them has a bell.</p>\n</main>\n<footer>\n  <p>Open from May to October</p>\n</footer>',
      tests: [['The heading is in a `header`', exists('header > h1')], ['The bikes are in `main`', text('main > p', 'Forty bikes, and one of them has a bell.')], ['The months are in the `footer`', text('footer > p', 'Open from May to October')], ['There is no `div` anymore', count('div', 0)], ['There are no classes', count('[class]', 0)]],
    }),
    task('medium', 'The CSS has to move, too', {
      prompt: 'Turn the two boxes into a `header` and a `main`, without their classes. Afterwards the page has to look the same as before, so the rules need new selectors.',
      starter: page('.top {\n  background-color: seagreen;\n  color: white;\n  padding: 20px;\n}\n\n.content {\n  padding: 20px;\n}', '<div class="top">\n  <h1>Plant hospital</h1>\n</div>\n<div class="content">\n  <p>We save cactuses that got too much love.</p>\n</div>'),
      hint: '`.top` becomes `header`, `.content` becomes `main`, in the HTML and in the CSS.',
      solution: page('header {\n  background-color: seagreen;\n  color: white;\n  padding: 20px;\n}\n\nmain {\n  padding: 20px;\n}', '<header>\n  <h1>Plant hospital</h1>\n</header>\n<main>\n  <p>We save cactuses that got too much love.</p>\n</main>'),
      tests: [['There is a `header`', exists('header > h1')], ['And a `main`', exists('main > p')], ['There is no `div`', count('div', 0)], ['There are no classes', count('[class]', 0)], ['The header is still green', style('header', 'background-color', 'seagreen')], ['Its text is still white', style('header', 'color', 'white')], ['Both still have their padding', style('header, main', 'padding', '20px')]],
    }),
    task('medium', 'Only one main', {
      prompt: 'Somebody wrote `main` around everything important. There may be only one on a page. Put everything that belongs to the topic of the page into **one** `main`, in the same order, and leave the header and the footer outside.',
      starter: '<header>\n  <p>Lake Museum</p>\n</header>\n<main>\n  <h1>The old boats</h1>\n</main>\n<main>\n  <p>Eleven boats, and nine of them float.</p>\n</main>\n<main>\n  <p>Open every day except Monday.</p>\n</main>\n<footer>\n  <p>4 Pier Road</p>\n</footer>',
      hint: 'Delete the closing and opening tags in the middle, so that only the first `<main>` and the last `</main>` are left.',
      solution: '<header>\n  <p>Lake Museum</p>\n</header>\n<main>\n  <h1>The old boats</h1>\n  <p>Eleven boats, and nine of them float.</p>\n  <p>Open every day except Monday.</p>\n</main>\n<footer>\n  <p>4 Pier Road</p>\n</footer>',
      tests: [['There is only one `main`', count('main', 1)], ['The heading is in it', text('main > h1', 'The old boats')], ['Both paragraphs are, too', count('main > p', 2)], ['The header is outside', count('body > header', 1)], ['The footer, too', count('body > footer', 1)]],
    }),
    task('hard', 'Up to the edges', {
      prompt: 'Many pages have colors that reach the edge of the screen, while the text stays in the middle:\n\n- the page has no margin\n- the `header` has the background `indigo`, `white` text and a padding of `24px`\n- `main` is at most `600px` wide, in the middle, with a padding of `24px`\n- the `footer` has the background `lavender`, a padding of `24px`, and centered text',
      starter: page('', '<header>\n  <h1>Night walks</h1>\n</header>\n<main>\n  <p>We meet at ten at the old gate. Bring good shoes and no fear of owls.</p>\n</main>\n<footer>\n  <p>Next walk: Friday</p>\n</footer>'),
      hint: '`main` gets `max-width` and `margin: 0 auto;`.',
      solution: page('body {\n  margin: 0;\n}\n\nheader {\n  background-color: indigo;\n  color: white;\n  padding: 24px;\n}\n\nmain {\n  max-width: 600px;\n  margin: 0 auto;\n  padding: 24px;\n}\n\nfooter {\n  background-color: lavender;\n  padding: 24px;\n  text-align: center;\n}', '<header>\n  <h1>Night walks</h1>\n</header>\n<main>\n  <p>We meet at ten at the old gate. Bring good shoes and no fear of owls.</p>\n</main>\n<footer>\n  <p>Next walk: Friday</p>\n</footer>'),
      tests: [['The page has no margin', style('body', 'margin', '0px')], ['The header is indigo', style('header', 'background-color', 'indigo')], ['Its text is white', style('header', 'color', 'white')], ['All three have a padding of 24 pixels', style('header, main, footer', 'padding', '24px')], ['`main` is at most 600 pixels wide', style('main', 'max-width', '600px')], ['It is in the middle', codeHas('main\\s*\\{[^}]*margin[^;}]*auto')], ['The footer is lavender', style('footer', 'background-color', 'lavender')], ['Its text is centered', style('footer', 'text-align', 'center')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'Sort it out', {
      prompt: 'Everything is there, but in the wrong place. Sort these four elements into a `header`, a `main` and a `footer`, in this order. Don\'t change the elements themselves:\n\n- the `header` holds the name of the site\n- `main` holds the heading and the text about the soup\n- the `footer` holds the phone number',
      starter: '<p class="phone">Call us: 555 0100</p>\n<h1>Soup of the day</h1>\n<p class="name">Kitchen No. 9</p>\n<p class="soup">Carrot and ginger. Yesterday it was ginger and carrot.</p>',
      hint: 'Write the three empty parts first. Then move each line to its place.',
      solution: '<header>\n  <p class="name">Kitchen No. 9</p>\n</header>\n<main>\n  <h1>Soup of the day</h1>\n  <p class="soup">Carrot and ginger. Yesterday it was ginger and carrot.</p>\n</main>\n<footer>\n  <p class="phone">Call us: 555 0100</p>\n</footer>',
      tests: [['The name is in the `header`', text('header > .name', 'Kitchen No. 9')], ['The heading is in `main`', text('main > h1', 'Soup of the day')], ['The text, too', exists('main > h1 + .soup')], ['The phone number is in the `footer`', text('footer > .phone', 'Call us: 555 0100')], ['The parts are in the right order', order('header', 'main', 'footer')], ['Nothing is there twice', count('p', 3)]],
    }),
    task('expert', 'At the bottom of the window', {
      prompt: 'On a short page, the footer hangs in the middle of the window. Fix that:\n\n- the page has no margin, and is at least as high as the window (`min-height: 100vh`)\n- `body` is a flex box whose parts stand below each other: `display: flex;` and `flex-direction: column;`\n- `main` takes all the space that is left: `flex: 1`\n- the header and the footer are `darkslategray` with `white` text, and all three parts have a padding of `16px`',
      starter: page('', '<header>\n  <h1>Lost umbrellas</h1>\n</header>\n<main>\n  <p>Nothing was found today.</p>\n</main>\n<footer>\n  <p>Room 3, ground floor</p>\n</footer>'),
      hint: '`1vh` is one hundredth of the height of the window. Three of the lines belong to `body`, besides the margin.',
      solution: page('body {\n  margin: 0;\n  min-height: 100vh;\n  display: flex;\n  flex-direction: column;\n}\n\nheader, main, footer {\n  padding: 16px;\n}\n\nheader, footer {\n  background-color: darkslategray;\n  color: white;\n}\n\nmain {\n  flex: 1;\n}', '<header>\n  <h1>Lost umbrellas</h1>\n</header>\n<main>\n  <p>Nothing was found today.</p>\n</main>\n<footer>\n  <p>Room 3, ground floor</p>\n</footer>'),
      tests: [['The page has no margin', style('body', 'margin', '0px')], ['It is at least as high as the window', style('body', 'min-height', '100vh')], ['It is a flex box', style('body', 'display', 'flex')], ['Its parts stand below each other', style('body', 'flex-direction', 'column')], ['`main` takes the space', style('main', 'flex-grow', '1')], ['Header and footer are dark', style('header, footer', 'background-color', 'darkslategray')], ['Their text is white', style('header, footer', 'color', 'white')], ['All have a padding of 16 pixels', style('header, main, footer', 'padding', '16px')]],
    }),
    task('expert', 'A page from nothing', {
      prompt: 'Write the whole page of the `Kite Club`, without any `div` and without classes:\n\n- `header`: an `h1` with `Kite Club`, on `skyblue`\n- `main`: a paragraph with `We fly on Sundays.` and one with `No wind, no fun.`\n- `footer`: a paragraph with `Meet us on the hill.`, in `gray`\n- all three parts have a padding of `20px`',
      hint: 'First the HTML with its three parts, and then a `<style>` above it.',
      solution: page('header, main, footer {\n  padding: 20px;\n}\n\nheader {\n  background-color: skyblue;\n}\n\nfooter {\n  color: gray;\n}', '<header>\n  <h1>Kite Club</h1>\n</header>\n<main>\n  <p>We fly on Sundays.</p>\n  <p>No wind, no fun.</p>\n</main>\n<footer>\n  <p>Meet us on the hill.</p>\n</footer>'),
      tests: [['The name is in the `header`', text('header > h1', 'Kite Club')], ['The first paragraph is in `main`', text('main > p:first-child', 'We fly on Sundays.')], ['The second one, too', text('main > p:last-child', 'No wind, no fun.')], ['The meeting point is in the `footer`', text('footer > p', 'Meet us on the hill.')], ['The parts are in the right order', order('header', 'main', 'footer')], ['The header is sky blue', style('header', 'background-color', 'skyblue')], ['The footer is gray', style('footer p', 'color', 'gray')], ['All have a padding of 20 pixels', style('header, main, footer', 'padding', '20px')], ['There is no `div`, and no class', count('div, [class]', 0)]],
    }),
  ],
  questions: [
    mc('What does `main` look like without any CSS?', ['Like a `div`: you can\'t see it', 'It is large and bold', 'It has a border', 'It is centered'], 0, 'It has a meaning, but no look.', shows('<main><p>a</p></main>', style('main', 'display', 'block'))),
    mc('How many `main` elements may a page show?', ['One', 'Three', 'One for each heading', 'As many as you like'], 0, 'It is the place for what this page is about.'),
    mc('What is a good place for the address of a shop?', ['The `footer`', 'The `title`', 'The first `h1`', 'A comment'], 0, 'People look for it at the bottom.'),
    mc('Why use `header` instead of `<div class="header">`?', ['Screen readers and other programs know what it is', 'It loads much faster', 'It has nicer colors', 'A `div` can\'t have a background'], 0, 'A class name means something only to you.'),
    mc('When is a `div` the right choice?', ['For a box that you need only for its looks', 'For everything', 'Never', 'Only in the footer'], 0, 'If there is an element that says what it is, take that one.'),
    mc('What does **not** belong in `main`?', ['The menu that is the same on every page', 'The heading of the page', 'The text of the article', 'The photos of the trip'], 0, 'People who jump to `main` want to skip exactly that.'),
    mc('Which selector picks the `footer` element?', ['`footer`', '`.footer`', '`#footer`', '`<footer>`'], 0, 'An element is just its name. A dot is for classes.', shows('<style>footer { color: red; }</style><footer>a</footer>', style('footer', 'color', 'red'))),
    mc('What does `100vh` mean?', ['The full height of the window', '100 pixels', 'The height of the text', '100 lines'], 0, '`vh` is one hundredth of the height of the window.'),
    qShort('Which element holds what the page is about? Write only its name.', 'main', 'There is only one on each page.'),
  ],
})
