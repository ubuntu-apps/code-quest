// Every screen size side quest (hard): A travel page about an island. Pictures, sizes, thumb, mouse and paper.
import { attribute, codeHas, codeHasNot, column, count, exists, fits, makeProject, mc, order, page, PHONE, qShort, row, snippet, style, task, text } from '../_builders.mjs'
import { has, on, sheet, styled, within } from '../_css.mjs'

const NAV = '<nav>\n  <a href="ferry.html">Ferry</a>\n  <a href="beds.html">Beds</a>\n  <a href="gulls.html">Gulls</a>\n</nav>'
const HEAD = `<header>\n  <strong>Isle of Elsewhere</strong>\n${NAV.replace(/^/gm, '  ')}\n</header>`
const HERO0 = '<div class="hero">\n  <img src="beach-1600.svg" alt="A beach with an umbrella">\n  <h1>There is nothing to do here</h1>\n</div>'
const HERO = '<div class="hero">\n  <picture>\n    <source media="(min-width: 700px)" srcset="mountain-1600.svg">\n    <img src="beach-400.svg"\n         srcset="beach-400.svg 400w, beach-800.svg 800w"\n         sizes="100vw"\n         alt="The view from the ferry">\n  </picture>\n  <h1>There is nothing to do here</h1>\n</div>'
const place = (file, alt, name, words) => `  <article>\n    <img src="${file}-400.svg" alt="${alt}" width="400" height="300" loading="lazy">\n    <div>\n      <h2>${name}</h2>\n      <p>${words}</p>\n      <a class="button" href="${file}.html">Go there</a>\n    </div>\n  </article>`
const PLACES = `<main>\n${[place('cat', 'A gray cat', 'The harbor', 'One boat, one cat. The cat is in charge of the boat.'), place('mountain', 'Two mountains with snow', 'The hill', 'We call it a mountain. Please play along.'), place('coffee', 'A cup of coffee', 'The café', 'Coffee is served when Marta is awake.')].join('\n')}\n</main>`
const S1 = ':root{--space:clamp(1rem, 4vw, 3rem)} *{box-sizing:border-box} body{margin:0;line-height:1.5} h1, h2, p{margin:0} header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem 2rem;padding:0.5rem var(--space);background-color:#123c4a;color:white} nav{display:flex;gap:0.5rem} nav a{display:block;padding:12px;color:white}'
const S2 = '.hero{display:grid} .hero > *{grid-area:1 / 1} .hero img{display:block;width:100%;height:clamp(260px, 60vh, 560px);object-fit:cover} .hero h1{place-self:end start;margin:var(--space);padding:0.25em 0.5em;background-color:rgb(0 0 0 / 0.65);color:white;font-size:clamp(1.75rem, 1rem + 4vw, 4rem);line-height:1.1}'
const S3 = 'main{max-width:1000px;margin:0 auto;padding:var(--space);display:grid;gap:var(--space)} article{display:grid;gap:1rem} article img{width:100%;height:auto} @media (min-width:600px){article{grid-template-columns:2fr 3fr;align-items:center} article:nth-child(even) img{order:1}}'
const S4 = '.button{display:inline-block;margin-top:1rem;padding:12px 20px;border-radius:99px;background-color:#e4572e;color:white;text-decoration:none} .button:focus-visible{outline:3px solid #123c4a;outline-offset:3px} @media (hover:hover){.button:hover{background-color:#b93d18}}'
const S5 = '@media print{nav, .button{display:none} header, .hero h1{background-color:white;color:black} article{break-inside:avoid}}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('hard', {
  id: 'proj_island',
  title: 'The Isle of Elsewhere',
  paragraphs: [
    'On the Isle of Elsewhere, the internet comes by ferry, twice a day. The page of its tourist office therefore must not load anything that isn\'t needed.',
    'And the visitors are as different as can be: some look at it with cold thumbs on the ferry, some on a large screen at home, and Aunt Hedwig prints everything.',
    'You build it in six steps: a menu for thumbs, a large picture with a heading, places that lie on alternating sides, buttons for everybody, the right files for each screen, and at the end, paper.',
  ],
  sandboxCode: page(css(S1, S2, S3, S4, S5), `${HEAD}\n${HERO}\n${PLACES}`),
  sandboxSnippets: [
    snippet('Only the HTML', `${HEAD}\n${HERO}\n${PLACES}`),
    snippet('In winter', page(css(S1, S2, S3, S4, S5).replaceAll('#123c4a', '#4a5b6b').replace('#e4572e', '#3a7ca5').replace('#b93d18', '#2a5d7c'), `${HEAD}\n${HERO}\n${PLACES}`)),
  ],
  challenges: [
    styled('easy', 'A menu for cold thumbs', {
      html: HEAD, after: css(S1),
      prompt: '- `:root` has the variable `--space`: `clamp(1rem, 4vw, 3rem)`. For all elements (`*`), `box-sizing` is `border-box`\n- the `body` has no margin and a `line-height` of `1.5`. `h1`, `h2` and `p` have no margin\n- the `header` is a flex row that may wrap, one left, one right, at the same height in the middle. Its gap is `0.5rem 2rem`, its padding `0.5rem var(--space)`, on `#123c4a` with `white` text\n- the `nav` is a flex row with a gap of `0.5rem`. Its links are blocks, `white`, with a padding of `12px` for thumbs',
      hint: '`display: block;` makes the whole area of a link tappable.',
      tests: [['The space grows', codeHas('--space\\s*:\\s*clamp\\(\\s*1rem\\s*,\\s*4vw\\s*,\\s*3rem\\s*\\)')], ['The padding counts everywhere', style('header, nav a', 'box-sizing', 'border-box')], ...on('body', { 'The page has no margin': 'margin: 0', 'The lines have air': 'line-height: 1.5' }), ...on('header', { 'The header is a flex row': 'display: flex', 'It may wrap': 'flex-wrap: wrap', 'One left, one right': 'justify-content: space-between', 'At the same height': 'align-items: center', 'The gap is right': 'column-gap: 2rem', 'The padding grows': 'padding: 0.5rem 4vw', 'It is dark': 'background-color: #123c4a', 'Its text is white': 'color: white' }), ['The menu has a gap', style('nav', 'column-gap', '0.5rem')], ...on('nav a', { 'The links are blocks': 'display: block', 'Thumbs can hit them': 'padding: 12px', 'They are white': 'color: white' }), ['They stand side by side', row('nav a', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('easy', 'The large picture', {
      html: `${HEAD}\n${HERO0}`, before: css(S1), after: css(S1, S2),
      prompt: '- `.hero` is a grid, and both children lie in the same field\n- the picture is a block, `100%` wide, and not squashed. Its height is `60vh`, but at least `260px`, and at most `560px`\n- the `h1` stands at the bottom left, with a margin of `--space` and a padding of `0.25em 0.5em`, `white` on `rgb(0 0 0 / 0.65)`. Its size is `clamp(1.75rem, 1rem + 4vw, 4rem)`, its `line-height` `1.1`',
      hint: '`grid-area: 1 / 1;` for `.hero > *`, and `place-self: end start;` for the heading.',
      tests: [['Both lie in the same field', style('.hero > *', 'grid-row-start', '1')], ['Also in the same column', style('.hero > *', 'grid-column-start', '1')], ['It is a grid', style('.hero', 'display', 'grid')], ...on('.hero img', { 'The picture is a block': 'display: block', 'It is as wide as the page': 'width: 100%', 'Its height has limits': 'height: clamp(260px, 60vh, 560px)', 'It isn\'t squashed': 'object-fit: cover' }), ...on('.hero h1', { 'The heading is at the bottom': 'align-self: end', 'On the left': 'justify-self: start', 'It has a margin that grows': 'margin: 4vw', 'A padding': 'padding: 0.25em 0.5em', 'It is white': 'color: white', 'On something dark': 'background-color: rgb(0 0 0 / 0.65)', 'It grows': 'font-size: calc(1rem + 4vw)', 'Its lines are close': 'line-height: 1.1' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Left, right, left', {
      html: `${HEAD}\n${HERO0}\n${PLACES}`, before: css(S1, S2), after: css(S1, S2, S3),
      prompt: '- `main` is at most `1000px` wide, stands in the middle, has a padding of `--space`, and is a grid with a gap of `--space`\n- an `article` is a grid with a gap of `1rem`. Its picture is `100%` wide, and its height follows\n\nFrom `600px` on:\n\n- an `article` has the columns `2fr` and `3fr`, at the same height in the middle\n- in every second one (`article:nth-child(even)`), the picture gets `order: 1`, and stands on the right',
      hint: 'There is nothing in the pictures for the Tab key, so `order` is fine.',
      tests: [...on('main', { 'It is 1000 pixels wide at most': 'max-width: 1000px', 'The padding grows': 'padding: 4vw', 'The gap, too': 'row-gap: 4vw' }), ['It stands in the middle', has('main', 'margin(-inline)?', '[^;]*auto')], ['A place has a gap', style('article', 'row-gap', '1rem')], ['The pictures fill their column', has('article img', 'width', '100%')], ['Their height follows', has('article img', 'height', 'auto')], ['On a phone, picture and words stand below each other', column('article:first-child > *', PHONE)], ...on('article', { 'On a computer, there are two columns': 'grid-template-columns: 2fr 3fr', 'At the same height': 'align-items: center' }), ['In the first one, the picture is on the left', row('article:first-child > *')], ['In the second one, on the right', style('article:nth-child(2) img', 'order', '1')], ['Not on a phone', style('article:nth-child(2) img', 'order', '0', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'A button for everybody', {
      html: `${HEAD}\n${HERO0}\n${PLACES}`, before: css(S1, S2, S3), after: css(S1, S2, S3, S4),
      prompt: '- a `.button` is `inline-block`, `#e4572e` with `white` text, without a line under it. Its margin on top is `1rem`, its padding `12px 20px`, its corners `99px`\n- with the keyboard, it gets an `outline` of `3px solid #123c4a`, `3px` away\n- only with a mouse is it `#b93d18` on `:hover`',
      hint: '`:focus-visible` for the keyboard, `@media (hover: hover)` for the mouse.',
      tests: [...on('.button', { 'It is a box': 'display: inline-block', 'It is red': 'background-color: #e4572e', 'Its text is white': 'color: white', 'It has no line under it': 'text-decoration-line: none', 'There is air above it': 'margin-top: 1rem', 'A thumb can hit it': 'padding: 12px 20px', 'It is round': 'border-radius: 99px' }), ['With the keyboard, there is a frame', has('\\.button:focus-visible', 'outline', '3px\\s+solid\\s+#123c4a')], ['A bit away', has('\\.button:focus-visible', 'outline-offset', '3px')], ['With a mouse, it gets darker', within('\\(\\s*hover(:\\s*hover)?\\s*\\)', '\\.button:hover', 'background(-color)?', '#b93d18')]],
    }),
    task('hard', 'The internet comes by ferry', {
      prompt: 'The large picture loads `beach-1600.svg`, even on a phone. Change it:\n\n- put the `<img>` into a `<picture>`. From `700px` on, a `<source>` shows `mountain-1600.svg`\n- the `<img>` has the sizes `beach-400.svg` and `beach-800.svg` to choose from, as wide as the window, and `beach-400.svg` as the `src`\n- the `alt` has to fit both pictures now: `The view from the ferry`\n\nThe CSS stays as it is.',
      starter: page(css(S1, S2, S3, S4), `${HEAD}\n${HERO0}\n${PLACES}`),
      hint: '`srcset="beach-400.svg 400w, beach-800.svg 800w" sizes="100vw"`',
      solution: page(css(S1, S2, S3, S4), `${HEAD}\n${HERO}\n${PLACES}`),
      tests: [['The parts are in the right order', exists('.hero > picture > source + img')], ['The heading is still there', text('.hero > picture + h1', 'There is nothing to do here')], ['The mountain is for wide windows', codeHas('media\\s*=\\s*"\\s*\\(\\s*min-width:\\s*700px\\s*\\)\\s*"')], ['It is the right file', attribute('.hero source', 'srcset', 'mountain-1600.svg')], ['The beach has two sizes', codeHas('srcset\\s*=\\s*"\\s*beach-400\\.svg\\s+400w\\s*,\\s*beach-800\\.svg\\s+800w\\s*"')], ['It is as wide as the window', attribute('.hero img', 'sizes', '100vw')], ['The `src` is the small one', attribute('.hero img', 'src', 'beach-400.svg')], ['The description fits both', attribute('.hero img', 'alt', 'The view from the ferry')], ['It is loaded right away', count('.hero img[loading="lazy"]', 0)], ['The large beach is gone', codeHasNot('beach-1600')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Aunt Hedwig prints it', {
      prompt: 'First, a `footer` below `main`: a `p` with `The ferry leaves at 7 and at 7.` It has a padding of `--space`, on `#123c4a` with `white` text, and is centered.\n\nThen the paper:\n\n- `nav` and `.button` are gone\n- `header`, `footer` and the `h1` in the `.hero` are `white` with `black` text\n- no `article` is torn apart\n\nThe rule for paper has to win, so it comes at the very end.',
      starter: page(css(S1, S2, S3, S4), `${HEAD}\n${HERO}\n${PLACES}`),
      hint: '`@media print` with three rules. The heading needs the selector `.hero h1`, just like above.',
      solution: page(css(S1, S2, S3, S4, 'footer{padding:var(--space);background-color:#123c4a;color:white;text-align:center}', S5.replace('header, .hero h1', 'header, footer, .hero h1')), `${HEAD}\n${HERO}\n${PLACES}\n<footer>\n  <p>The ferry leaves at 7 and at 7.</p>\n</footer>`),
      tests: [['The footer has its text', text('main + footer > p', 'The ferry leaves at 7 and at 7.')], ...on('footer', { 'Its padding grows': 'padding: 4vw', 'It is dark': 'background-color: #123c4a', 'Its text is white': 'color: white', 'It is centered': 'text-align: center' }), ['On paper, there is no menu', codeHas('print[\\s\\S]*nav[^{}]*\\{\\s*display\\s*:\\s*none')], ['And no button', within('\\bprint\\b', '\\.button', 'display', 'none')], ['The header is white', codeHas('print[\\s\\S]*header[^{}]*\\{[^}]*background(-color)?\\s*:\\s*white')], ['The footer, too', codeHas('print[\\s\\S]*footer[^{}]*\\{[^}]*background(-color)?\\s*:\\s*white')], ['The heading has black text', codeHas('print[\\s\\S]*\\.hero h1[^{}]*\\{[^}]*[\\s;{]color\\s*:\\s*black')], ['No place is torn apart', within('\\bprint\\b', 'article', 'break-inside', 'avoid')], ['On the screen, the buttons are there', style('.button', 'display', 'inline-block')], ['Everything is in order', order('header', '.hero', 'main', 'footer')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does the picture at the top have no `loading="lazy"`?', ['Everybody sees it right away', 'It is too large', 'A `<picture>` can\'t do that', 'It would be shown twice'], 0, 'Only pictures further down may wait.'),
    mc('Why do the pictures of the places have `width` and `height`?', ['The text doesn\'t jump when they arrive', 'They would be invisible otherwise', 'So that they can\'t get smaller', 'For the printer'], 0, 'Especially if the internet comes by ferry.'),
    mc('What does the `<source>` do on a phone?', ['Nothing, its question isn\'t true, so the `<img>` counts', 'It loads the mountain', 'It loads both', 'It hides the picture'], 0, 'The mountain is only for windows from 700 pixels on.'),
    mc('Why does the padding of a menu link belong to the link, and not to the `nav`?', ['So that the whole area can be tapped', 'It looks different', 'The `nav` can\'t have any', 'So that it wraps'], 0, 'Only the link itself reacts to a thumb.'),
    mc('Why does `@media print` stand at the very end?', ['It has to win against the rules above', 'Paper is less important', 'It is alphabetical', 'It has no effect anywhere else'], 0, 'With equally strong selectors, the later one wins.'),
    qShort('In which element do you put the `<source>` elements and the `<img>`?', 'picture', 'The `<img>` always comes last.'),
  ],
})
