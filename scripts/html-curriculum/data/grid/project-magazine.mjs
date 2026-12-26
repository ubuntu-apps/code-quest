// Grid side quest (hard): The front page of a magazine about small things.
import { codeHasNot, column, count, exists, fits, makeProject, mc, order, page, PHONE, qShort, row, snippet, style, task, text } from '../_builders.mjs'
import { has, on, sheet, styled } from '../_css.mjs'

const HEAD = '<header>\n  <h1>Small</h1>\n  <p>The magazine for everything under two inches</p>\n</header>'
const COVER = '<section class="cover">\n  <img src="coffee.svg" alt="A cup of coffee">\n  <div class="words">\n    <h2>The last crumb</h2>\n    <p>One week with an ant.</p>\n  </div>\n</section>'
const story = (name, words, cls = '') => `  <article${cls}>\n    <h3>${name}</h3>\n    <p>${words}</p>\n    <a href="${name.toLowerCase().replace(/\W+/g, '-')}.html">Read</a>\n  </article>`
const LIST = [story('Buttons', 'Two holes or four? The debate goes on.'), story('A letter to a grain of sand', 'You were in my shoe, and I miss you.'), story('Pins', 'Sharp.')]
const STORIES = `<section class="stories">\n${LIST.join('\n')}\n</section>`
const PHOTOS = `<section class="photos">\n  <h2>Our readers\' photos</h2>\n${[['cat', 'A gray cat', ' class="big"'], ['cake', 'A pink cake', ''], ['pizza', 'A pizza', ''], ['logo', 'A white star', ''], ['beach', 'A beach with an umbrella', '']].map(([file, alt, cls]) => `  <img${cls} src="${file}.svg" alt="${alt}">`).join('\n')}\n</section>`
const FOOT = '<footer>\n  <p>Printed on very little paper.</p>\n</footer>'
const ALL = [HEAD, COVER, STORIES, PHOTOS, FOOT].join('\n')
const C0 = '*{box-sizing:border-box} body{margin:0;color:#222} h1, h2, h3, p{margin:0} a{color:mediumvioletred}'
const C1 = 'body{display:grid;grid-template-columns:16px minmax(0, 1000px) 16px;justify-content:center;row-gap:28px} body > *{grid-column:2} header{padding:20px 0;border-bottom:4px double #222;text-align:center} header h1{font-size:64px;line-height:1}'
const C2 = '.cover{grid-column:1 / -1;display:grid;grid-template-rows:320px} .cover > *{grid-area:1 / 1} .cover img{width:100%;height:100%;object-fit:cover} .cover .words{place-self:end start;margin:16px;padding:14px 18px;background-color:white} .cover h2{font-size:30px}'
const C3 = '.stories{display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:24px} article{display:grid;grid-row:span 3;grid-template-rows:subgrid;gap:8px;border-top:2px solid #222;padding-top:10px}'
const C4 = '.photos{display:grid;grid-template-columns:repeat(auto-fill, minmax(100px, 1fr));grid-auto-rows:100px;gap:6px} .photos h2{grid-column:1 / -1;align-self:end} .photos img{width:100%;height:100%;object-fit:cover} .big{grid-column:span 2;grid-row:span 2}'
const C5 = 'footer{grid-column:1 / -1;background-color:#222;color:white;padding:24px;text-align:center}'
const C6 = '@media (min-width:700px){.cover{grid-column:2;grid-template-columns:repeat(12, 1fr);grid-template-rows:auto;align-items:center} .cover img{grid-area:1 / 1 / 2 / 9;height:420px} .cover .words{grid-area:1 / 7 / 2 / 13;place-self:auto;align-self:center;margin:0;padding:32px} .cover h2{font-size:48px}}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('hard', {
  id: 'proj_magazine',
  title: 'The front page of a magazine',
  paragraphs: [
    '**Small** is a magazine about buttons, crumbs and grains of sand. Its front page, though, should look large.',
    'This page needs the whole quest, and one new trick. The entire `body` is a grid with **three** columns:',
    '```text\n│ 16px │   the page, at most 1000px   │ 16px │\n│      │  text and pictures            │      │\n│ things that reach from edge to edge         │\n```',
    'Everything stands in the middle column by itself. Whatever should reach from edge to edge gets `grid-column: 1 / -1`. That way you never need to work out a margin again.',
    'After that, there are: words on a picture, cards with `subgrid`, a wall of photos that counts by itself, and at the end, a large screen on which picture and words overlap.',
  ],
  sandboxCode: page(css(C0, C1, C2, C3, C4, C5, C6), ALL),
  sandboxSnippets: [
    snippet('Only the HTML', ALL),
    snippet('The night edition', page(css(C0, C1, C2, C3, C4, C5, C6).replace('color: #222', 'color: white;\n  background-color: #222').replaceAll('solid #222', 'solid white').replaceAll('double #222', 'double white').replace('background-color: white', 'background-color: #222').replace('mediumvioletred', 'hotpink'), ALL)),
  ],
  challenges: [
    styled('easy', 'Three columns for a page', {
      html: `${HEAD}\n${STORIES}`, before: css(C0), after: css(C0, C1),
      prompt: '- the `body` is a grid with the columns `16px`, `minmax(0, 1000px)` and `16px`. All of them together stand in the middle of the window (`justify-content`), and `28px` lie between the rows (`row-gap`)\n- every child of `body` stands in column `2`\n- the `header` has a padding of `20px 0`, a line below of `4px double #222`, and centered text. Its `h1` is `64px` large with a `line-height` of `1`',
      hint: '`body > *` picks all the children of the page.',
      tests: [['The page has three columns', has('body', 'grid-template(-columns)?', '[^;]*16px\\s+minmax\\(\\s*0(px)?\\s*,\\s*1000px\\s*\\)\\s+16px')], ...on('body', { 'It is a grid': 'display: grid', 'It stands in the middle': 'justify-content: center', '28 pixels between the parts': 'row-gap: 28px' }), ['The parts stand in the second column', style('header, section', 'grid-column', '2')], ...on('header', { 'The header has some air': 'padding: 20px 0', 'It has a double line': 'border-bottom: 4px double #222', 'It is centered': 'text-align: center' }), ...on('h1', { 'The name is very large': 'font-size: 64px', 'Its line isn\'t too high': 'line-height: 1' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('easy', 'Words on a picture', {
      html: `${HEAD}\n${COVER}\n${STORIES}`, before: css(C0, C1), after: css(C0, C1, C2),
      prompt: '- `.cover` reaches from edge to edge of the page. It is a grid with one row of `320px`, and both its children lie in the same field\n- the picture fills it without being squashed\n- `.words` stands at the bottom left, `white`, with a margin of `16px` and a padding of `14px 18px`. Its `h2` is `30px` large',
      hint: '`grid-column: 1 / -1;` for the cover, `grid-area: 1 / 1;` for its children, and `place-self: end start;` for the words.',
      tests: [['The cover reaches from edge to edge', style('.cover', 'grid-column', '1 / -1')], ['Its row is 320 pixels high', style('.cover', 'grid-template-rows', '320px')], ['Both lie in the same field', style('.cover > *', 'grid-row-start', '1')], ['Also in the same column', style('.cover > *', 'grid-column-start', '1')], ...on('.cover img', { 'The picture is as wide as the page': 'width: 100%', 'And as high as the row': 'height: 100%', 'It isn\'t squashed': 'object-fit: cover' }), ...on('.cover .words', { 'The words are at the bottom': 'align-self: end', 'On the left': 'justify-self: start', 'They are on white': 'background-color: white', 'They don\'t touch the edge': 'margin: 16px', 'They have a padding': 'padding: 14px 18px' }), ['The heading is large', style('.cover h2', 'font-size', '30px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Three stories', {
      html: `${HEAD}\n${COVER}\n${STORIES}`, before: css(C0, C1, C2), after: css(C0, C1, C2, C3),
      prompt: '- `.stories`: as many equal columns as fit, each at least `220px`, and empty ones get folded up. The gap is `24px`\n- each `article` takes three rows and takes them over with `subgrid`, with a gap of `8px`. It has a line on top of `2px solid #222`, and `10px` of padding at the top\n\nThen all three links stand at the same height.',
      hint: '`repeat(auto-fit, minmax(220px, 1fr))` and `grid-row: span 3`.',
      tests: [['The grid counts by itself', has('\\.stories', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*auto-fit\\s*,\\s*minmax\\(\\s*220px\\s*,\\s*1fr')], ['The gap is 24 pixels', style('.stories', 'column-gap', '24px')], ...on('article', { 'Each story takes three rows': 'grid-row: span 3', 'Its parts are 8 pixels apart': 'row-gap: 8px', 'It has a line on top': 'border-top: 2px solid #222', 'And some air': 'padding-top: 10px' }), ['It takes over the rows', has('article', 'grid-template-rows', 'subgrid')], ['The links stand side by side', row('article a')], ['On a phone, the stories stand below each other', column('article', PHONE)]],
    }),
    task('medium', 'The wall of photos', {
      prompt: 'Write a third `section` below the stories, with the class `photos`: an `h2` (`Our readers\' photos`), and five pictures, each with an `alt`. The first one has the class `big`.\n\n- as many equal columns as fit, each at least `100px`, rows of `100px`, a gap of `6px`\n- the `h2` takes the whole width, and stands at the bottom of its row\n- the pictures fill their fields and aren\'t squashed\n- `.big` is two columns wide and two rows high',
      starter: page(css(C0, C1, C2, C3), `${HEAD}\n${COVER}\n${STORIES}`),
      hint: '`align-self: end;` moves the heading down.',
      solution: page(css(C0, C1, C2, C3, C4), `${HEAD}\n${COVER}\n${STORIES}\n${PHOTOS}`),
      tests: [['The heading is right', text('.stories + section.photos > h2:first-child', 'Our readers\' photos')], ['There are five pictures', count('.photos > img[alt]:not([alt=""])', 5)], ['The first is the large one', count('.photos > h2 + img.big', 1)], ['The wall counts by itself', has('\\.photos', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*auto-(fill|fit)\\s*,\\s*minmax\\(\\s*100px\\s*,\\s*1fr')], ...on('.photos', { 'The rows are 100 pixels high': 'grid-auto-rows: 100px', 'The gap is 6 pixels': 'column-gap: 6px' }), ...on('.photos h2', { 'The heading takes the whole width': 'grid-column: 1 / -1', 'It stands at the bottom of its row': 'align-self: end' }), ...on('.photos img', { 'The pictures fill their fields': 'width: 100%', 'Also the height': 'height: 100%', 'They aren\'t squashed': 'object-fit: cover' }), ...on('.big', { 'The first is two columns wide': 'grid-column: span 2', 'And two rows high': 'grid-row: span 2' }), ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'The end of the page', {
      prompt: 'Write the `footer` with a `p`: `Printed on very little paper.` It reaches from edge to edge, is `#222` with `white` text, centered, with a padding of `24px`.\n\nThe editors also want the story about the **pins** to be the first one. The stories have links, so move it in the HTML.',
      starter: page(css(C0, C1, C2, C3, C4), `${HEAD}\n${COVER}\n${STORIES}\n${PHOTOS}`),
      hint: 'The rule for `footer` has to stand below the one for `body > *`, or be at least as strong. `footer` alone is as strong as `body > *`, so the later one wins.',
      solution: page(css(C0, C1, C2, C3, C4, C5), [HEAD, COVER, `<section class="stories">\n${[LIST[2], LIST[0], LIST[1]].join('\n')}\n</section>`, PHOTOS, FOOT].join('\n')),
      tests: [['The footer has its text', text('body > .photos + footer > p', 'Printed on very little paper.')], ...on('footer', { 'It reaches from edge to edge': 'grid-column: 1 / -1', 'It is dark': 'background-color: #222', 'Its text is white': 'color: white', 'It is centered': 'text-align: center', 'It has a padding': 'padding: 24px' }), ['The pins come first', text('.stories > article:first-child > h3', 'Pins')], ['Then the buttons', text('.stories > article:nth-child(2) > h3', 'Buttons')], ['There are still three stories', count('.stories > article > h3 + p + a', 3)], ['Nobody used `order`', codeHasNot('[\\s;{]order\\s*:')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'The large cover', {
      html: ALL, before: css(C0, C1, C2, C3, C4, C5), after: css(C0, C1, C2, C3, C4, C5, C6),
      prompt: 'From `700px` on (`min-width`), picture and words overlap:\n\n- `.cover` stands in column `2`, and has **twelve** equal columns. Its row is as high as needed (`auto`)\n- the picture: `grid-area: 1 / 1 / 2 / 9`, which means row line 1, column line 1, to row line 2, column line 9. It is `420px` high\n- the words: `grid-area: 1 / 7 / 2 / 13`. They stand in the middle of the height, are stretched from left to right, have no margin, and a padding of `32px`\n- the `h2` is `48px` large',
      hint: 'Use the same selectors as before (`.cover img`, `.cover .words`), so that the new rules win. `justify-self: stretch;` makes the words as wide as their columns.',
      tests: [['The cover stands in the middle column', style('.cover', 'grid-column', '2')], ['It has twelve columns', style('.cover', 'grid-template-columns', 'repeat(12, 1fr)')], ...on('.cover img', { 'The picture reaches to line 9': 'grid-area: 1 / 1 / 2 / 9', 'It is 420 pixels high': 'height: 420px' }), ...on('.cover .words', { 'The words begin at line 7': 'grid-area: 1 / 7 / 2 / 13', 'They are in the middle of the height': 'align-self: center', 'They have no margin': 'margin: 0', 'They have a padding': 'padding: 32px' }), ['The heading is very large', style('.cover h2', 'font-size', '48px')], ['On a phone, the cover still reaches from edge to edge', style('.cover', 'grid-column', '1 / -1', PHONE)], ['There, the words are at the bottom', style('.cover .words', 'align-self', 'end', PHONE)], ['The picture comes before the words', order('.cover img', '.cover .words')], ['All the parts are there', exists('.stories + .photos + footer')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What is the trick with the three columns of the page?', ['Everything has a margin by itself, and some parts reach from edge to edge', 'The text stands in three columns', 'It hides the edges', 'It makes the page faster'], 0, 'Whatever should be wide gets `grid-column: 1 / -1`.'),
    mc('Why `minmax(0, 1000px)` for the middle?', ['At most 1000 pixels, and as narrow as needed on a phone', 'Always 1000 pixels', 'At least 1000 pixels', 'Between 0 and 1000 columns'], 0, 'Lines of text get hard to read when they are too long.'),
    mc('What do picture and words share on the large screen?', ['Two of the twelve columns, so they overlap', 'Nothing', 'All the columns', 'The same color'], 0, 'The picture ends at line 9, the words begin at line 7.'),
    mc('Why do all the links of the stories stand at the same height?', ['The articles share their rows with `subgrid`', 'All texts are equally long', 'They are absolute', 'By chance'], 0, 'Every part has a common row.'),
    mc('Why was the story about the pins moved in the HTML?', ['The stories have links, and the Tab key follows the HTML', 'Grid has no `order`', 'It was too heavy', 'It has the shortest text'], 0, '`order` would only have changed the picture.'),
    qShort('Which value of `grid-column` lets a part reach from edge to edge?', '1 / -1', 'From the first to the last line.'),
  ],
})
