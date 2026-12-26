// Parts of a page side quest (hard): The website of a small cinema. A whole page, from the skip link to the footer.
import { attribute, codeHas, codeHasNot, count, exists, fits, makeProject, mc, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const HEADER = '<header>\n  <a class="logo" href="index.html">Kino 9</a>\n  <nav aria-label="Main">\n    <ul>\n      <li><a href="index.html" aria-current="page">Films</a></li>\n      <li><a href="tickets.html">Tickets</a></li>\n    </ul>\n  </nav>\n</header>'
const film = ({ file, alt, name, day, short, times, words, cls = '' }) => `  <article${cls}>
    <img src="${file}.svg" alt="${alt}">
    <div>
      <h2><cite>${name}</cite></h2>
      <p><time datetime="${day}">${short}</time>, ${times.map(([clock, said]) => `<time datetime="${clock}">${said}</time>`).join(' and ')}</p>
      <details>
        <summary>What is it about?</summary>
        <p>${words}</p>
      </details>
    </div>
  </article>`
const ONE = { file: 'mountain', alt: 'Two mountains with snow', name: 'Too High', day: '2026-11-05', short: 'Nov 5', times: [['18:00', '6 pm'], ['20:30', '8:30 pm']], words: 'Two climbers share one sandwich.' }
const TWO = { file: 'cat', alt: 'A gray cat with green eyes', name: 'The Landlady', day: '2026-11-06', short: 'Nov 6', times: [['19:00', '7 pm']], words: 'A cat rents out a house to people.', cls: ' class="last-chance"' }
const main = (...films) => `<main>\n  <h1>This week</h1>\n${films.map(film).join('\n')}\n</main>`
const FOOTER = '<footer>\n  <address>\n    Kino 9, 9 Mill Street<br>\n    <a href="tel:+15550109">555 0109</a>\n  </address>\n  <p><small>Popcorn is not a weapon.</small></p>\n</footer>'
const BASE = ':root {\n  --dark: hsl(340 40% 12%);\n  --gold: hsl(45 90% 60%);\n}\n\nbody {\n  margin: 0;\n  background-color: var(--dark);\n  color: white;\n}\n\na {\n  color: var(--gold);\n}'
const TOP = 'header {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  padding: 16px;\n  border-bottom: 1px solid var(--gold);\n}\n\n.logo {\n  font-size: 24px;\n  font-weight: 800;\n  text-decoration: none;\n}\n\nnav ul {\n  display: flex;\n  gap: 16px;\n  list-style: none;\n  margin: 0;\n  padding: 0;\n}\n\nnav a {\n  text-decoration: none;\n}\n\nnav a[aria-current="page"] {\n  border-bottom: 3px solid var(--gold);\n}'
const FILMS = 'main {\n  max-width: 700px;\n  margin: 0 auto;\n  padding: 16px;\n}\n\narticle {\n  position: relative;\n  display: flex;\n  gap: 16px;\n}\n\narticle + article {\n  margin-top: 32px;\n}\n\narticle img {\n  width: 110px;\n  aspect-ratio: 2 / 3;\n  object-fit: cover;\n  border-radius: 8px;\n}\n\nh2 {\n  margin: 0;\n}\n\ncite {\n  font-style: normal;\n}'
const CHANCE = '.last-chance::before {\n  content: "Last chance";\n  position: absolute;\n  top: 8px;\n  left: 8px;\n  background-color: var(--gold);\n  color: black;\n  padding: 2px 8px;\n  border-radius: 4px;\n  font-size: 12px;\n}'
const END = 'footer {\n  background-color: black;\n  padding: 24px 16px;\n  text-align: center;\n}\n\naddress {\n  font-style: normal;\n  line-height: 1.8;\n}'
const css = (...parts) => parts.join('\n\n')

export default makeProject('hard', {
  id: 'proj_cinema',
  title: 'The website of a small cinema',
  paragraphs: [
    'Kino 9 has forty seats, one projector and no website. You build it, from the first line to the last. This is the largest page so far, and every part has a meaning.',
    'The plan:',
    '- a **header** with the name and the menu\n- **main** with one `article` for each film: a poster, the title, the days and times, and what it is about\n- a badge that CSS adds to the films that end soon\n- a **footer** with the address and the small print\n- and at the end the things you don\'t see: a skip link, and a light for the keyboard',
    'The colors are dark, as in a cinema. They stand in two variables, so you can try others at any time: `--dark` for the background and `--gold` for everything that glows.',
    'If you get lost, look at the goal, and compare part by part.',
  ],
  sandboxCode: page(css(BASE, TOP, FILMS, CHANCE, END), [HEADER, main(ONE, TWO), FOOTER].join('\n')),
  sandboxSnippets: [
    snippet('Only the HTML', [HEADER, main(ONE, TWO), FOOTER].join('\n')),
    snippet('Other colors', page(css(BASE.replace('340 40% 12%', '200 60% 14%').replace('45 90% 60%', '160 80% 65%'), TOP, FILMS, CHANCE, END), [HEADER, main(ONE, TWO), FOOTER].join('\n'))),
  ],
  challenges: [
    task('easy', 'The header', {
      prompt: 'Write the HTML of the `header`:\n\n- a link with the class `logo` and the text `Kino 9`, to `index.html`\n- a `nav` with the `aria-label` `Main`, and a list of two links: `Films` (`index.html`), which is the current page, and `Tickets` (`tickets.html`)\n\nThe CSS for the colors is there already.',
      starter: page(BASE, ''),
      hint: 'The current page has `aria-current="page"`.',
      solution: page(BASE, HEADER),
      tests: [['The logo is in the `header`', text('header > a.logo[href="index.html"]', 'Kino 9')], ['The menu has its name', attribute('header > nav', 'aria-label', 'Main')], ['It is a list with two links', count('nav > ul > li > a', 2)], ['`Films` is the current page', text('nav a[href="index.html"][aria-current="page"]', 'Films')], ['`Tickets` is right', text('nav a[href="tickets.html"]:not([aria-current])', 'Tickets')], ['The logo comes first', order('.logo', 'nav')]],
    }),
    task('medium', 'The header glows', {
      prompt: 'Now its CSS:\n\n- `header`: a row with the logo on the left and the menu on the right, both at the same height (`align-items: center`), a padding of `16px`, and a line below of `1px solid var(--gold)`\n- `.logo`: `24px` big, with the weight `800`\n- the list: a row with a gap of `16px`, without dots, margin and padding\n- no link in the header has a line below its text, but the current page has a border below of `3px solid var(--gold)`',
      starter: page(BASE, HEADER),
      hint: '`header a` reaches both the logo and the menu.',
      solution: page(css(BASE, TOP), HEADER),
      tests: [['Logo and menu stand side by side', row('header > *', PHONE)], ['The space is between them', style('header', 'justify-content', 'space-between')], ['They are at the same height', style('header', 'align-items', 'center')], ['The padding is 16 pixels', style('header', 'padding', '16px')], ['The line glows', style('header', 'border-bottom', '1px solid var(--gold)')], ['The logo is 24 pixels big', style('.logo', 'font-size', '24px')], ['It is very bold', style('.logo', 'font-weight', '800')], ['The links stand side by side', row('nav li', PHONE)], ['They are 16 pixels apart', style('nav ul', 'column-gap', '16px')], ['There are no dots', style('nav ul', 'list-style-type', 'none')], ['The list has no margin', style('nav ul', 'margin', '0px')], ['And no padding', style('nav ul', 'padding', '0px')], ['No link has a line', style('header a', 'text-decoration-line', 'none')], ['The current page has a border', style('nav [aria-current]', 'border-bottom', '3px solid var(--gold)')], ['The other has none', style('nav a:not([aria-current])', 'border-bottom-width', '0px')]],
    }),
    task('medium', 'The first film', {
      prompt: 'Below the `header` comes `main` with an `h1` that says `This week`, and one `article`:\n\n- `mountain.svg` with the `alt` `Two mountains with snow`\n- after it a `div` for the rest, with three things in it\n- an `h2` with the title `Too High`. It is the title of a film, so it stands in a `cite`\n- a paragraph: `Nov 5, 6 pm and 8:30 pm`, with a `time` for each: `2026-11-05`, `18:00` and `20:30`\n- a `details` with the `summary` `What is it about?`, and the paragraph `Two climbers share one sandwich.`\n\nThe rule for `img` keeps the poster small until the next step.',
      starter: page(css(BASE, TOP, 'img {\n  width: 110px;\n}'), HEADER),
      hint: 'Write the empty elements first, from the outside to the inside, and then fill them.',
      solution: page(css(BASE, TOP, 'img {\n  width: 110px;\n}'), `${HEADER}\n${main(ONE)}`),
      tests: [['The heading is in `main`', text('main > h1', 'This week')], ['The poster is right', attribute('main > article > img', 'src', 'mountain.svg')], ['It is described', attribute('article > img', 'alt', 'Two mountains with snow')], ['The title is marked as a title', text('article > div > h2 > cite', 'Too High')], ['The line with the times is right', text('article > div > p', 'Nov 5, 6 pm and 8:30 pm')], ['The day is marked', text('time[datetime="2026-11-05"]', 'Nov 5')], ['The first time, too', text('time[datetime="18:00"]', '6 pm')], ['And the second', text('time[datetime="20:30"]', '8:30 pm')], ['The question can be opened', text('article > div > details > summary', 'What is it about?')], ['The answer is right', text('details > p', 'Two climbers share one sandwich.')], ['The poster comes first', order('article > img', 'article > div')]],
    }),
    task('hard', 'Like posters', {
      prompt: 'Make the film look good, and give it a neighbor:\n\n- `main`: at most `700px` wide, in the middle, with a padding of `16px`\n- `article`: a row with a gap of `16px`. If it follows another one, there are `32px` above it\n- the poster: `110px` wide, the shape `2 / 3`, not stretched, corners of `8px`\n- the `h2` has no margin, and the title in it isn\'t slanted\n- a second `article` like the first: `cat.svg` with an `alt`, `The Landlady`, `Nov 6, 7 pm` (`2026-11-06` and `19:00`), and `A cat rents out a house to people.`',
      starter: page(css(BASE, TOP, 'img {\n  width: 110px;\n}'), `${HEADER}\n${main(ONE)}`),
      hint: 'In a row, the poster would be stretched to the height of the text, but not if it has an `aspect-ratio` and `align-self: start`.',
      solution: page(css(BASE, TOP, FILMS.replace('\n  position: relative;', '').replace('border-radius: 8px;', 'border-radius: 8px;\n  align-self: start;')), `${HEADER}\n${main(ONE, { ...TWO, cls: '' })}`),
      tests: [['`main` is at most 700 pixels wide', style('main', 'max-width', '700px')], ['It is in the middle', codeHas('main\\s*\\{[^}]*margin[^;}]*auto')], ['Its padding is 16 pixels', style('main', 'padding', '16px')], ['Poster and text stand side by side', row('article:first-of-type > *', PHONE)], ['They are 16 pixels apart', style('article', 'column-gap', '16px')], ['32 pixels between the films', style('article:last-of-type', 'margin-top', '32px')], ['Nothing above the first', style('article:first-of-type', 'margin-top', '0px')], ['The posters are 110 pixels wide', style('article img', 'width', '110px')], ['Their shape is 2 by 3', style('article img', 'aspect-ratio', '2 / 3')], ['They aren\'t stretched', style('article img', 'object-fit', 'cover')], ['Their corners are round', style('article img', 'border-radius', '8px')], ['The titles have no margin', style('h2', 'margin', '0px')], ['They aren\'t slanted', style('cite', 'font-style', 'normal')], ['The second poster is the cat', attribute('article:last-of-type > img', 'src', 'cat.svg')], ['It is described', attribute('article:last-of-type > img', 'alt')], ['Its title is right', text('article:last-of-type cite', 'The Landlady')], ['Its line with the times, too', text('article:last-of-type div > p', 'Nov 6, 7 pm')], ['Its day is marked', text('time[datetime="2026-11-06"]', 'Nov 6')], ['Its time, too', text('time[datetime="19:00"]', '7 pm')], ['Its story is right', text('article:last-of-type details > p', 'A cat rents out a house to people.')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'Last chance, and the end', {
      prompt: 'The second film has the class `last-chance` now. CSS puts a badge on its poster:\n\n- `.last-chance::before` says `Last chance`, is `absolute`, `8px` from the top and the left, `var(--gold)` with `black` text, and `12px` big\n- the articles are the box it counts from\n\nThen the `footer`, below `main`:\n\n- an `address` with `Kino 9, 9 Mill Street`, a line break, and a link with `555 0109` that calls `+15550109`\n- a paragraph with `Popcorn is not a weapon.` as small print\n- the footer is `black` and centered, with a padding of `24px 16px`. The address isn\'t slanted',
      starter: page(css(BASE, TOP, FILMS.replace('\n  position: relative;', '')), `${HEADER}\n${main(ONE, TWO)}`),
      hint: 'A link that calls has `href="tel:…"`. The badge needs `position: relative;` on the `article`.',
      solution: page(css(BASE, TOP, FILMS, CHANCE, END), [HEADER, main(ONE, TWO), FOOTER].join('\n')),
      tests: [['The badge counts from its film', style('article', 'position', 'relative')], ['CSS writes the badge', codeHas('\\.last-chance::?before\\s*\\{[^}]*content\\s*:\\s*["\']Last chance["\']')], ['It is absolute', codeHas('::?before\\s*\\{[^}]*position\\s*:\\s*absolute')], ['8 pixels from the top', codeHas('::?before\\s*\\{[^}]*(top|inset)\\s*:\\s*8px')], ['It glows', codeHas('::?before\\s*\\{[^}]*background(-color)?\\s*:\\s*var\\(\\s*--gold')], ['Its text is black', codeHas('::?before\\s*\\{[^}]*[^-]color\\s*:\\s*black')], ['It is 12 pixels big', codeHas('::?before\\s*\\{[^}]*font-size\\s*:\\s*12px')], ['The address is in the `footer`', text('footer > address', 'Kino 9, 9 Mill Street 555 0109')], ['The number can be called', attribute('address > a', 'href', 'tel:+15550109')], ['There is a line break before it', exists('address > br + a')], ['The small print is right', text('footer > p > small', 'Popcorn is not a weapon.')], ['The footer comes last', order('header', 'main', 'footer')], ['It is black', style('footer', 'background-color', 'black')], ['It is centered', style('footer', 'text-align', 'center')], ['Its padding is right', style('footer', 'padding', '24px 16px')], ['The address isn\'t slanted', style('address', 'font-style', 'normal')]],
    }),
    task('expert', 'What you don\'t see', {
      prompt: 'The page looks finished. Now make it work for everyone:\n\n- the badge isn\'t heard by everyone, and it is important. Move it into the HTML: a `strong` with the class `badge` and the text `Last chance`, as the first element of that `article`. The same rule is now for `.badge`, without `content`, and the class `last-chance` goes away\n- the first element of the page is a link with the class `skip` and the text `Skip to the films`, to `main` with the id `films`. It is `absolute`, `-100px` from the top, and comes down to `0` with `:focus`\n- everything that has the focus gets a light: `:focus-visible` with an outline of `3px solid white`, `3px` away',
      starter: page(css(BASE, TOP, FILMS, CHANCE, END), [HEADER, main(ONE, TWO), FOOTER].join('\n')),
      hint: '`:focus-visible` can stand alone as a selector. Then it is for every element.',
      solution: page(css(BASE, TOP, FILMS, CHANCE.replace('.last-chance::before', '.badge').replace('  content: "Last chance";\n', ''), END, '.skip {\n  position: absolute;\n  top: -100px;\n  background-color: black;\n  padding: 12px;\n}\n\n.skip:focus {\n  top: 0;\n}\n\n:focus-visible {\n  outline: 3px solid white;\n  outline-offset: 3px;\n}'), ['<a class="skip" href="#films">Skip to the films</a>', HEADER, main(ONE, { ...TWO, cls: '' }).replace('<main>', '<main id="films">').replace('  <article>\n    <img src="cat', '  <article>\n    <strong class="badge">Last chance</strong>\n    <img src="cat'), FOOTER].join('\n')),
      tests: [['The badge is in the HTML', text('article:last-of-type > strong.badge:first-child', 'Last chance')], ['It is no longer in the CSS', codeHasNot('[\\s;{]content\\s*:')], ['The old class is gone', count('.last-chance', 0)], ['The badge still lies on the poster', style('.badge', 'position', 'absolute')], ['It still glows', style('.badge', 'background-color', 'var(--gold)')], ['The skip link comes first', text('body > a.skip:first-child', 'Skip to the films')], ['It leads to the films', attribute('.skip', 'href', '#films')], ['`main` has its name', exists('main#films')], ['The link is hidden above the page', style('.skip', 'top', '-100px')], ['It is absolute', style('.skip', 'position', 'absolute')], ['The keyboard brings it down', codeHas('\\.skip:focus(-visible)?\\s*\\{[^}]*top\\s*:\\s*0')], ['The keyboard has a light', codeHas(':focus-visible\\s*\\{[^}]*outline\\s*:[^;}]*3px[^;}]*white')], ['It has some space', codeHas(':focus-visible\\s*\\{[^}]*outline-offset\\s*:\\s*3px')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why was the badge moved from the CSS into the HTML?', ['It is important, and not everyone hears what CSS adds', 'CSS can\'t show two words', 'The badge was too small', 'HTML is faster'], 0, 'Decoration belongs in the CSS, information in the HTML.'),
    mc('Why is each film an `article`, and not a `section`?', ['It makes sense on its own', 'It has a picture', 'There are two of them', 'It is shorter to write'], 0, 'You could cut it out and hang it on a wall.'),
    mc('What does `:focus-visible` without a name before it pick?', ['Whatever has the focus of the keyboard', 'Only links', 'Only the first element', 'Nothing'], 0, 'So no link and no button is forgotten.'),
    mc('The menu shows the current page with a line. Where does the CSS get that from?', ['From `aria-current="page"`', 'From the file name', 'From the order of the links', 'From the heading'], 0, 'One attribute, for the eyes and for the ears.'),
    mc('How do you change all the golden parts at once?', ['By changing the variable `--gold`', 'By searching for every line', 'With a new `header`', 'You can\'t'], 0, 'That is what variables are for.'),
    qShort('Which element marks `Too High` as the title of a film? Write only its name.', 'cite', 'It is for books, films and songs.'),
  ],
})
