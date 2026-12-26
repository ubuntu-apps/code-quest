// Flexbox: More than one line. flex-wrap together with flex: 1 1 200px.
import { column, count, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style } from '../_builders.mjs'
import { demo, has, inside, on, sheet, styled } from '../_css.mjs'

const TAGS = inside('tags', 'tag', 'Rain', 'Wind', 'More rain', 'Fog', 'A little sun', 'Hail', 'Rain again')
const CARDS = inside('cards', 'card', 'Tent', 'Lamp', 'Rope', 'Map')
const TAG = '.tag{background-color:lightcyan;padding:8px 14px;border-radius:99px}'

export default makeTopic({
  id: 'wrapping',
  title: 'More than one line',
  paragraphs: [
    'A flex row stays in one line, whatever happens. With `flex-wrap: wrap`, whatever doesn\'t fit goes to the next line:',
    demo(sheet(`.tags{display:flex;flex-wrap:wrap;gap:8px} ${TAG}`), TAGS),
    'You know this from quest 1. The `gap` works between the lines, too. If you want two different spaces, write `gap: 20px 8px`: first between the lines, then between the items.',
    `Now comes one of the best tricks in CSS. Take wrapping, and give the items a starting size **and** the right to grow:\n\n${demo(sheet('.cards{display:flex;flex-wrap:wrap;gap:12px} .card{flex:1 1 200px;background-color:gold;padding:20px}'), CARDS)}`,
    'Switch between **Phone** and **Computer** above the page. Each card wants 200 pixels. If four fit into the row, there are four. If only one fits, each gets a row of its own, and every row is filled to its end. There is no `@media` anywhere!',
    'One thing to know: if one card is left alone in the last row, it takes the whole row. Sometimes that looks good. If not, give the cards a `max-width`. In the next quest you will meet Grid, which solves this in another way.',
    'With wrapping, items don\'t shrink before they have to. They first move to the next line, and only shrink when they are alone and still too wide.',
    'For the lines themselves, there is `align-content`. It shares the free height between the lines, but only if the container is higher than its content.',
  ],
  sandboxCode: page(sheet('.cards{display:flex;flex-wrap:wrap;gap:12px} .card{flex:1 1 200px;background-color:gold;padding:20px}'), CARDS),
  sandboxSnippets: [
    snippet('Not too wide', page(sheet('.cards{display:flex;flex-wrap:wrap;gap:12px} .card{flex:1 1 200px;max-width:240px;background-color:gold;padding:20px}'), CARDS)),
    snippet('Two kinds of gap', page(sheet(`.tags{display:flex;flex-wrap:wrap;gap:24px 6px} ${TAG}`), TAGS)),
    snippet('Tags in the middle', page(sheet(`.tags{display:flex;flex-wrap:wrap;justify-content:center;gap:8px} ${TAG}`), TAGS)),
  ],
  readMore: MDN('Web/CSS/Guides/Flexible_box_layout/Wrapping_items', 'MDN: Wrapping flex items'),
  challenges: [
    styled('easy', 'On to the next line', {
      html: TAGS, before: sheet(`.tags{display:flex;gap:8px} ${TAG} .tag{flex-shrink:0}`), after: sheet(`.tags{display:flex;flex-wrap:wrap;gap:8px} ${TAG} .tag{flex-shrink:0}`),
      prompt: 'On a phone, the weather runs out of the page. Let the tags go to the next line when they don\'t fit.',
      hint: '`flex-wrap: wrap;` belongs to the container.',
      tests: [['The tags may wrap', style('.tags', 'flex-wrap', 'wrap')], ['It fits on a phone', fits(PHONE)], ['All seven are there', count('.tag', 7)]],
    }),
    styled('easy', 'Two gaps', {
      html: TAGS, before: sheet(`.tags{display:flex;flex-wrap:wrap;gap:8px} ${TAG}`), after: sheet(`.tags{display:flex;flex-wrap:wrap;gap:16px 6px} ${TAG}`),
      prompt: 'Make `16px` of space between the **lines**, and `6px` between the tags in a line. One property is enough.',
      hint: '`gap` takes two values: first for the lines, then for the items in them.',
      tests: on('.tags', { '16 pixels between the lines': 'row-gap: 16px', '6 pixels between the tags': 'column-gap: 6px', 'They still wrap': 'flex-wrap: wrap' }),
    }),
    styled('easy', 'Lines in the middle', {
      html: TAGS, before: sheet(`.tags{display:flex;gap:8px} ${TAG}`), after: sheet(`.tags{display:flex;gap:8px;flex-wrap:wrap;justify-content:center} ${TAG}`),
      prompt: 'Let the tags wrap, and move every line to the middle of the page.',
      hint: '`justify-content` works for each line on its own.',
      tests: [...on('.tags', { 'The tags may wrap': 'flex-wrap: wrap', 'Every line is in the middle': 'justify-content: center' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'As many as fit', {
      html: CARDS, before: sheet('.cards{display:flex} .card{background-color:gold;padding:20px}'), after: sheet('.cards{display:flex;flex-wrap:wrap;gap:12px} .card{flex:1 1 200px;background-color:gold;padding:20px}'),
      prompt: 'Use the trick: each card starts with `200px`, may grow and may shrink, and the row wraps. The gap is `12px`.\n\nTry it with both sizes of the page.',
      hint: '`flex: 1 1 200px;` for the cards.',
      tests: [['The cards may wrap', style('.cards', 'flex-wrap', 'wrap')], ['They start with 200 pixels', style('.card', 'flex', '1 1 200px')], ['The gap is 12 pixels', style('.cards', 'column-gap', '12px')], ['On a phone, they stand below each other', column('.card', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Never too wide', {
      html: inside('cards', 'card', 'Left boot', 'Right boot', 'Second left boot'), before: sheet('.cards{display:flex;flex-wrap:wrap;gap:12px} .card{flex:1 1 180px;background-color:burlywood;padding:20px}'), after: sheet('.cards{display:flex;flex-wrap:wrap;gap:12px;justify-content:center} .card{flex:1 1 180px;max-width:260px;background-color:burlywood;padding:20px}'),
      prompt: 'On a computer, the cards get very wide. Let none be wider than `260px`, and move the row to the middle.',
      hint: '`max-width` for the cards, and `justify-content` for the container.',
      tests: [['No card is wider than 260 pixels', style('.card', 'max-width', '260px')], ['The row is in the middle', style('.cards', 'justify-content', 'center')], ['They still grow', style('.card', 'flex-grow', '1')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'A menu that breaks', {
      html: '<nav>\n  <a href="1.html">Soups</a>\n  <a href="2.html">Hot soups</a>\n  <a href="3.html">Cold soups</a>\n  <a href="4.html">Soups we regret</a>\n  <a href="5.html">Spoons</a>\n</nav>', after: sheet('nav{display:flex;flex-wrap:wrap;gap:4px 16px;background-color:maroon;padding:10px 16px} nav a{color:white;padding:8px 0}'),
      prompt: 'Build this menu, so that it also works on a phone:\n\n- the `nav` is a row that may wrap, with `4px` between the lines and `16px` between the links. It is `maroon`, with a padding of `10px 16px`\n- the links are `white`, with a padding of `8px 0`',
      hint: '`gap: 4px 16px;`',
      tests: [...on('nav', { 'The links may wrap': 'flex-wrap: wrap', '4 pixels between the lines': 'row-gap: 4px', '16 pixels between the links': 'column-gap: 16px', 'The background is right': 'background-color: maroon', 'The padding, too': 'padding: 10px 16px' }), ...on('nav a', { 'The links are white': 'color: white', 'They are easy to hit': 'padding: 8px 0' }), ['On a computer, it is one row', row('nav a')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'Side by side, if there is room', {
      html: '<div class="about">\n  <img src="mountain.svg" alt="Two mountains with snow">\n  <div class="words">\n    <h2>We climb slowly</h2>\n    <p>So slowly that last year, a snail asked whether we needed help.</p>\n  </div>\n</div>', after: sheet('.about{display:flex;flex-wrap:wrap;gap:20px} .about img{flex:1 1 240px;min-width:0;height:220px;object-fit:cover} .words{flex:2 1 300px}'),
      prompt: 'Picture and text should stand side by side when there is room, and below each other when there isn\'t, **without** `@media`:\n\n- `.about` wraps, with a gap of `20px`\n- the picture starts with `240px`, and gets one part of the rest. It is `220px` high, and fills its box without being squashed (`object-fit: cover`)\n- `.words` starts with `300px`, and gets **two** parts',
      hint: '`flex: 1 1 240px;` and `flex: 2 1 300px;`.',
      tests: [['They stand side by side on a computer', row('.about > *')], ['And below each other on a phone', column('.about > *', PHONE)], ['The gap is 20 pixels', style('.about', 'column-gap', '20px')], ...on('.about img', { 'The picture starts with 240 pixels': 'flex-basis: 240px', 'It gets one part': 'flex-grow: 1', 'It is 220 pixels high': 'height: 220px', 'It isn\'t squashed': 'object-fit: cover' }), ...on('.words', { 'The text starts with 300 pixels': 'flex-basis: 300px', 'It gets two parts': 'flex-grow: 2' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'Always two', {
      html: inside('photos', 'photo', '1', '2', '3', '4'), after: sheet('.photos{display:flex;flex-wrap:wrap;gap:10px} .photo{flex:0 0 calc(50% - 5px);height:120px;background-color:skyblue}'),
      prompt: 'Four photos should always stand two by two, on every screen, with a gap of `10px`. Half of the row is too much, because of the gap. So the size is `calc(50% - 5px)`.\n\nThe photos don\'t grow and don\'t shrink. They are `120px` high and `skyblue`.',
      hint: '`flex: 0 0 calc(50% - 5px);`. Each of the two gives away half of the gap.',
      tests: [['The photos may wrap', style('.photos', 'flex-wrap', 'wrap')], ['The gap is 10 pixels', style('.photos', 'column-gap', '10px')], ['Two stand side by side', row('.photo:nth-child(-n+2)')], ['On a phone, too', row('.photo:nth-child(-n+2)', PHONE)], ['The third starts a new line', column('.photo:nth-child(odd)')], ['The size is worked out', has('\\.photo', '(flex|flex-basis|width)', '[^;]*calc\\(\\s*50%\\s*-\\s*5px')], ...on('.photo', { 'They don\'t shrink': 'flex-shrink: 0', 'They are 120 pixels high': 'height: 120px', 'They are blue': 'background-color: skyblue' })],
    }),
    styled('expert', 'A form that thinks', {
      html: '<div class="join">\n  <input type="text" aria-label="Your name">\n  <input type="text" aria-label="Your town">\n  <button>Join the snail club</button>\n</div>', after: sheet('.join{display:flex;flex-wrap:wrap;gap:10px;padding:16px;background-color:palegreen;border-radius:12px} .join input{flex:1 1 200px;min-width:0;padding:12px} .join button{flex:1 0 auto;padding:12px 20px}'),
      prompt: 'On a wide page, all three parts stand in one row. On a phone, each fills a row of its own. All of it without `@media`:\n\n- `.join` wraps, with a gap and a padding: `10px` and `16px`. It is `palegreen`, with corners of `12px`\n- the fields start with `200px`, grow, shrink, and may get narrower than the browser wants. Their padding is `12px`\n- the button starts with its own width (`auto`), grows, but **never** shrinks. Its padding is `12px 20px`',
      hint: 'For the button: `flex: 1 0 auto;`.',
      tests: [['On a computer, all stand side by side', row('.join > *')], ['On a phone, below each other', column('.join > *', PHONE)], ...on('.join', { 'The gap is right': 'column-gap: 10px', 'The padding, too': 'padding: 16px', 'It is green': 'background-color: palegreen', 'Its corners are round': 'border-radius: 12px' }), ...on('.join input', { 'The fields start with 200 pixels': 'flex: 1 1 200px', 'They can get narrow': 'min-width: 0', 'They have room': 'padding: 12px' }), ...on('.join button', { 'The button grows': 'flex-grow: 1', 'It never shrinks': 'flex-shrink: 0', 'It starts with its own width': 'flex-basis: auto', 'It has room': 'padding: 12px 20px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'The numbers of the year', {
      html: '<section>\n  <h2>Our year</h2>\n  <div class="numbers">\n    <div class="number"><strong>12</strong> trips</div>\n    <div class="number"><strong>340</strong> kilometers</div>\n    <div class="number"><strong>1</strong> bear</div>\n    <div class="number"><strong>0</strong> photos of it</div>\n  </div>\n</section>', after: sheet('section{background-color:midnightblue;color:white;padding:24px 16px} h2{text-align:center} .numbers{display:flex;flex-wrap:wrap;justify-content:center;gap:12px} .number{flex:1 1 130px;max-width:220px;box-sizing:border-box;border:1px solid slategray;border-radius:10px;padding:16px;text-align:center} .number strong{display:block;font-size:40px}'),
      prompt: 'Write all the CSS:\n\n- the `section` is `midnightblue` with `white` text, and has a padding of `24px 16px`. The `h2` is centered\n- `.numbers` wraps, its lines are in the middle, the gap is `12px`\n- each `.number` starts with `130px`, may grow and shrink, but is never wider than `220px`, together with its padding (`box-sizing`). It has a border of `1px solid slategray`, corners of `10px`, a padding of `16px`, and centered text\n- the `strong` stands in a line of its own, `40px` large',
      hint: 'A `strong` gets a line of its own with `display: block`.',
      tests: [...on('section', { 'The section is dark': 'background-color: midnightblue', 'Its text is white': 'color: white', 'Its padding is right': 'padding: 24px 16px' }), ['The heading is centered', style('h2', 'text-align', 'center')], ...on('.numbers', { 'The boxes may wrap': 'flex-wrap: wrap', 'Their lines are in the middle': 'justify-content: center', 'The gap is 12 pixels': 'column-gap: 12px' }), ...on('.number', { 'They start with 130 pixels': 'flex: 1 1 130px', 'They are never wider than 220': 'max-width: 220px', 'With their padding': 'box-sizing: border-box', 'They have a border': 'border: 1px solid slategray', 'Their corners are round': 'border-radius: 10px', 'They have a padding': 'padding: 16px', 'Their text is centered': 'text-align: center' }), ...on('.number strong', { 'The number has a line of its own': 'display: block', 'It is large': 'font-size: 40px' }), ['On a phone, two stand side by side', row('.number:nth-child(-n+2)', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What happens in a row without `flex-wrap`, if the items don\'t fit?', ['They shrink, and may then stick out', 'They go to the next line', 'The last one disappears', 'The text gets smaller'], 0, 'A flex row stays in one line, unless you allow more.'),
    mc('What does `gap: 20px 8px` mean?', ['20 between the lines, 8 between the items', '8 between the lines, 20 between the items', '20 on the left, 8 on the right', '28 everywhere'], 0, 'First the lines, then the items.', shows('<style>div { display: flex; gap: 20px 8px; }</style><div>a</div>', style('div', 'row-gap', '20px'))),
    mc('Cards have `flex: 1 1 200px` in a row that wraps. What happens on a narrow phone?', ['Each card gets a row of its own and fills it', 'All cards get very narrow', 'Only the first card is shown', 'The page scrolls sideways'], 0, 'Two of them don\'t fit, so the second goes to the next line.', shows(page(sheet('div{display:flex;flex-wrap:wrap} p{flex:1 1 200px}'), '<div><p>a</p><p>b</p></div>'), column('p', PHONE))),
    mc('Seven cards, three in each row, and they may grow. What does the last card look like?', ['It fills the whole last row', 'It is as wide as the others', 'It is invisible', 'It is in the first row'], 0, 'It is alone there, so it takes all the space. A `max-width` prevents that.'),
    mc('Why does this trick need no `@media`?', ['The browser itself counts how many cards fit', 'Phones don\'t know `@media`', 'It does need one', 'Because all cards are equally high'], 0, 'You only say how wide a card would like to be.'),
    mc('Which value shares the free space inside **each** line?', ['`justify-content`', '`flex-wrap`', '`align-content`', '`gap`'], 0, 'It works for every line on its own.'),
    mc('What does `align-content` move?', ['The lines, if there is height left over', 'The text in the items', 'The first item', 'The gap'], 0, 'You need it rarely.'),
    mc('Why is `flex: 0 0 50%` too much for two photos with a gap?', ['Two halves and a gap are more than the row', '50% is not allowed', 'The photos are too high', 'It isn\'t too much'], 0, 'So you take away half of the gap from each: `calc(50% - 5px)`.'),
    qShort('Which value of `flex-wrap` allows more than one line?', 'wrap', '`flex-wrap: wrap;`', shows('<style>div { display: flex; flex-wrap: wrap; }</style><div>a</div>', style('div', 'flex-wrap', 'wrap'))),
  ],
})
