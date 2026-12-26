// Parts of a page: Extras from CSS. ::before, ::after, ::marker and ::first-letter.
import { code, codeHas, codeHasNot, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

/** A rule for a pseudo-element has this value (a pattern). */
const extra = (selector, property, value) => codeHas(`${selector}\\s*\\{[^}]*(?<![\\w-])${property}\\s*:\\s*${value}`)
const says = (selector, words) => extra(selector, 'content', `["']\\s*${words}\\s*["']`)

export default makeTopic({
  id: 'extras',
  title: 'Extras from CSS',
  paragraphs: [
    'A small arrow after a link, a quotation mark, a check mark before every item: that is decoration, and it doesn\'t belong in the HTML. CSS can add it.',
    `\`::before\` stands at the beginning **inside** an element, and \`::after\` at its end. What appears there is set by \`content\`:\n\n${code('<style>', '  .more::after {', '    content: " →";', '    color: crimson;', '  }', '</style>', '', '<p><a class="more" href="#">Read on</a></p>')}`,
    'Without `content`, nothing appears at all, no matter what else you write. If you need only a shape, take an empty one: `content: "";`.',
    `They are inline, like a \`span\`. With \`position: absolute\` or \`display: block\` they become boxes, and then you can draw with them:\n\n${code('<style>', '  h2::after {', '    content: "";', '    display: block;', '    width: 60px;', '    height: 4px;', '    background-color: gold;', '  }', '</style>', '', '<h2>With a short line</h2>')}`,
    'Two more: `::marker` is the dot or the number of a list item, and `::first-letter` the first letter of a text.',
    `CSS can even count. \`counter-reset\` starts a counter, \`counter-increment\` adds one, and \`counter()\` shows it:\n\n${code('<style>', '  main { counter-reset: step; }', '  h2 { counter-increment: step; }', '  h2::before { content: "Step " counter(step) ": "; }', '</style>', '', '<main>', '  <h2>Wake up</h2>', '  <h2>Go back to bed</h2>', '</main>')}`,
    'Be careful: people can\'t select this text, and not every screen reader reads it. So **never put anything important there**. If the page makes no sense without it, it belongs in the HTML.',
  ],
  sandboxCode: page('.new::before {\n  content: "new";\n  background-color: crimson;\n  color: white;\n  padding: 2px 6px;\n  margin-right: 8px;\n  border-radius: 4px;\n}\n\nli::marker {\n  color: crimson;\n}', '<ul>\n  <li class="new">Rubber boots</li>\n  <li>Umbrellas</li>\n  <li class="new">Very large umbrellas</li>\n</ul>'),
  sandboxSnippets: [
    snippet('A large quotation mark', page('blockquote {\n  position: relative;\n  margin: 40px 20px 0;\n  padding-left: 40px;\n  font-style: italic;\n}\n\nblockquote::before {\n  content: "“";\n  position: absolute;\n  left: 0;\n  top: -20px;\n  font-size: 80px;\n  color: gold;\n}', '<blockquote>I only came for the soup.</blockquote>')),
    snippet('Another sign for the list', page('li::marker {\n  content: "✓ ";\n  color: seagreen;\n}', '<ul>\n  <li>Passport</li>\n  <li>Toothbrush</li>\n</ul>')),
    snippet('Like in an old book', page('p::first-letter {\n  font-size: 56px;\n  float: left;\n  line-height: 1;\n  margin-right: 8px;\n  color: darkred;\n}', '<p>Once upon a time there was a web page that had no pop-ups at all, and everybody who visited it was happy until the end of their days.</p>')),
  ],
  readMore: MDN('Web/CSS/Reference/Selectors/::before', 'MDN: ::before'),
  challenges: [
    task('easy', 'Read on', {
      prompt: 'Let an arrow appear after every link with the class `more`: a space and `→`. Don\'t change the HTML.',
      starter: page('', '<p>The goat is back. <a class="more" href="goat.html">Read on</a></p>'),
      hint: '`.more::after`, with `content: " →";`',
      solution: page('.more::after {\n  content: " →";\n}', '<p>The goat is back. <a class="more" href="goat.html">Read on</a></p>'),
      tests: [['The arrow comes after the link', says('\\.more::?after', '→')], ['The HTML is the same', text('.more', 'Read on')]],
    }),
    task('easy', 'Colorful dots', {
      prompt: 'Make only the dots of the list `tomato`. The text stays black.',
      starter: page('', '<ul>\n  <li>Paprika</li>\n  <li>Chili</li>\n  <li>Courage</li>\n</ul>'),
      hint: 'The dot is called `::marker`.',
      solution: page('li::marker {\n  color: tomato;\n}', '<ul>\n  <li>Paprika</li>\n  <li>Chili</li>\n  <li>Courage</li>\n</ul>'),
      tests: [['The dots are tomato', extra('li::marker', 'color', '(tomato|#ff6347)')], ['The text is black', style('li', 'color', 'black')]],
    }),
    task('easy', 'Nothing appears', {
      prompt: 'There should be a star `★` before every favorite, but nothing appears. One line is missing.',
      starter: page('.favorite::before {\n  color: orange;\n  margin-right: 6px;\n}', '<p class="favorite">Lentil soup</p>\n<p>Fish soup</p>\n<p class="favorite">Any other soup</p>'),
      hint: 'Without `content`, there is no `::before`.',
      solution: page('.favorite::before {\n  content: "★";\n  color: orange;\n  margin-right: 6px;\n}', '<p class="favorite">Lentil soup</p>\n<p>Fish soup</p>\n<p class="favorite">Any other soup</p>'),
      tests: [['There is a star before the favorites', says('\\.favorite::?before', '★')], ['It is still orange', extra('\\.favorite::?before', 'color', 'orange')], ['The star isn\'t in the HTML', text('.favorite', 'Lentil soup')]],
    }),
    task('medium', 'A short line', {
      prompt: 'Draw a short thick line below the heading, without another element: a block, `50px` wide, `5px` high, in `mediumseagreen`, with `8px` of space above it.',
      starter: page('', '<h1>Meadow school</h1>\n<p>We learn outside, whatever the sky says.</p>'),
      hint: 'A shape needs an empty `content: "";` and `display: block;`.',
      solution: page('h1::after {\n  content: "";\n  display: block;\n  width: 50px;\n  height: 5px;\n  background-color: mediumseagreen;\n  margin-top: 8px;\n}', '<h1>Meadow school</h1>\n<p>We learn outside, whatever the sky says.</p>'),
      tests: [['There is an empty `content`', extra('h1::?after', 'content', '(""|\'\')')], ['It is a block', extra('h1::?after', 'display', 'block')], ['It is 50 pixels wide', extra('h1::?after', 'width', '50px')], ['And 5 high', extra('h1::?after', 'height', '5px')], ['It is green', extra('h1::?after', 'background(-color)?', 'mediumseagreen')], ['8 pixels above it', extra('h1::?after', 'margin(-top)?', '8px')], ['There is no other element', count('h1 *, hr', 0)]],
    }),
    task('medium', 'Between the crumbs', {
      prompt: 'Put a `/` between the crumbs, but not before the first: every `li` that follows another gets it **before** its link. It is `gray`, with a margin of `0 8px`.',
      starter: page('ol {\n  display: flex;\n  list-style: none;\n  padding: 0;\n}', '<nav aria-label="Breadcrumb">\n  <ol>\n    <li><a href="shop.html">Shop</a></li>\n    <li><a href="ladders.html">Ladders</a></li>\n    <li><a href="short.html" aria-current="page">Short ladders</a></li>\n  </ol>\n</nav>'),
      hint: 'The selector is `li + li::before`.',
      solution: page('ol {\n  display: flex;\n  list-style: none;\n  padding: 0;\n}\n\nli + li::before {\n  content: "/";\n  color: gray;\n  margin: 0 8px;\n}', '<nav aria-label="Breadcrumb">\n  <ol>\n    <li><a href="shop.html">Shop</a></li>\n    <li><a href="ladders.html">Ladders</a></li>\n    <li><a href="short.html" aria-current="page">Short ladders</a></li>\n  </ol>\n</nav>'),
      tests: [['There is a line between them, but not before the first', says('li\\s*(\\+\\s*li|~\\s*li|:not\\(\\s*:first-child\\s*\\))::?before', '/')], ['It is gray', extra('::?before', 'color', 'gray')], ['It has space around it', extra('::?before', 'margin', '0(px)? 8px')], ['The HTML is the same', text('li:nth-child(2)', 'Ladders')]],
    }),
    task('medium', 'That belongs in the HTML', {
      prompt: 'Somebody wrote the price into the CSS. It can\'t be selected, and not everyone hears it. Move it into the HTML: the paragraph says `Bus ticket: $3`. The rule goes away. The decoration of the second paragraph stays.',
      starter: page('.price::after {\n  content: " $3";\n}\n\n.tip::before {\n  content: "☞ ";\n}', '<p class="price">Bus ticket:</p>\n<p class="tip">Sit on the left, there is a view.</p>'),
      hint: 'Delete the first rule, and write the words where they belong.',
      solution: page('.tip::before {\n  content: "☞ ";\n}', '<p class="price">Bus ticket: $3</p>\n<p class="tip">Sit on the left, there is a view.</p>'),
      tests: [['The price is in the HTML', text('.price', 'Bus ticket: $3')], ['It isn\'t in the CSS', codeHasNot('content\\s*:[^;}]*\\$')], ['The hand is still there', says('\\.tip::?before', '☞')], ['The tip is the same', text('.tip', 'Sit on the left, there is a view.')]],
    }),
    task('hard', 'Say it with a bubble', {
      prompt: 'Give the bubble its small tip:\n\n- `.bubble` is ready, but the tip has to count from it\n- its `::after` is an empty square of `20px`, `absolute`, `-10px` from the bottom and `24px` from the left\n- it has the same color as the bubble (`palegreen`), and is turned by `45deg` with `rotate`. Only its lower corner sticks out',
      starter: page('.bubble {\n  background-color: palegreen;\n  padding: 20px;\n  border-radius: 14px;\n  max-width: 260px;\n}', '<div class="bubble">Did you feed the fish, or did the cat?</div>'),
      hint: 'Relative outside, absolute inside. That is true for `::after`, too, because it stands **in** the bubble.',
      solution: page('.bubble {\n  position: relative;\n  background-color: palegreen;\n  padding: 20px;\n  border-radius: 14px;\n  max-width: 260px;\n}\n\n.bubble::after {\n  content: "";\n  position: absolute;\n  bottom: -10px;\n  left: 24px;\n  width: 20px;\n  height: 20px;\n  background-color: palegreen;\n  rotate: 45deg;\n}', '<div class="bubble">Did you feed the fish, or did the cat?</div>'),
      tests: [['The tip counts from the bubble', style('.bubble', 'position', 'relative')], ['It has an empty `content`', extra('\\.bubble::?after', 'content', '(""|\'\')')], ['It is absolute', extra('\\.bubble::?after', 'position', 'absolute')], ['It is 20 pixels wide', extra('\\.bubble::?after', 'width', '20px')], ['And 20 high', extra('\\.bubble::?after', 'height', '20px')], ['It sticks out at the bottom', extra('\\.bubble::?after', 'bottom', '-10px')], ['24 pixels from the left', extra('\\.bubble::?after', 'left', '24px')], ['It has the same color', extra('\\.bubble::?after', 'background(-color)?', 'palegreen')], ['It is turned', extra('\\.bubble::?after', '(rotate|transform)', '(rotate\\()?45deg')], ['There is no other element', count('.bubble *', 0)]],
    }),
    task('hard', 'CSS counts for you', {
      prompt: 'Number the chapters by CSS, so that nobody has to renumber them:\n\n- in `main`, the counter `chapter` starts\n- every `h2` adds one to it\n- before every `h2` stands the number, a dot and a space, such as `1. `, in `crimson`',
      starter: page('', '<main>\n  <h1>How to nap</h1>\n  <h2>Find a sofa</h2>\n  <p>Any sofa will do.</p>\n  <h2>Lie down</h2>\n  <p>Shoes are optional.</p>\n  <h2>That was it</h2>\n  <p>Good night.</p>\n</main>'),
      hint: '`counter-reset: chapter;`, `counter-increment: chapter;`, and in the `::before` `content: counter(chapter) ". ";`.',
      solution: page('main {\n  counter-reset: chapter;\n}\n\nh2 {\n  counter-increment: chapter;\n}\n\nh2::before {\n  content: counter(chapter) ". ";\n  color: crimson;\n}', '<main>\n  <h1>How to nap</h1>\n  <h2>Find a sofa</h2>\n  <p>Any sofa will do.</p>\n  <h2>Lie down</h2>\n  <p>Shoes are optional.</p>\n  <h2>That was it</h2>\n  <p>Good night.</p>\n</main>'),
      tests: [['The counter starts in `main`', style('main', 'counter-reset', 'chapter 0')], ['Every chapter adds one', style('h2', 'counter-increment', 'chapter 1')], ['The number stands before it', extra('h2::?before', 'content', 'counter\\(\\s*chapter\\s*\\)\\s*["\']\\. ["\']')], ['It is crimson', extra('h2::?before', 'color', 'crimson')], ['The chapters are still black', style('h2', 'color', 'black')], ['There are no numbers in the HTML', text('h2:first-of-type', 'Find a sofa')]],
    }),
    task('expert', 'A list of steps', {
      prompt: 'Turn this ordered list into steps with round numbers:\n\n- the `ol` has no numbers of its own, no padding, and starts the counter `step`\n- each `li` adds one, is `relative`, and has a padding of `6px 0 24px 48px`\n- `li::before` shows the counter in a circle: `absolute`, at the left (`0`) and the top (`0`), `32px` wide, with a line height of `32px`, centered, `darkorange` with `white` text, and round\n- `li:not(:last-child)::after` is the line to the next number: an empty box, `absolute`, `15px` from the left, `36px` from the top, `4px` from the bottom, `2px` wide, `darkorange`',
      starter: page('', '<ol>\n  <li>Open the box. Keep the box, the cat wants it.</li>\n  <li>Look for the instructions.</li>\n  <li>Build it without them.</li>\n</ol>'),
      hint: 'Start with the `ol` and the `li`, and look at the page after each rule.',
      solution: page('ol {\n  list-style: none;\n  padding: 0;\n  counter-reset: step;\n}\n\nli {\n  counter-increment: step;\n  position: relative;\n  padding: 6px 0 24px 48px;\n}\n\nli::before {\n  content: counter(step);\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 32px;\n  line-height: 32px;\n  text-align: center;\n  background-color: darkorange;\n  color: white;\n  border-radius: 50%;\n}\n\nli:not(:last-child)::after {\n  content: "";\n  position: absolute;\n  left: 15px;\n  top: 36px;\n  bottom: 4px;\n  width: 2px;\n  background-color: darkorange;\n}', '<ol>\n  <li>Open the box. Keep the box, the cat wants it.</li>\n  <li>Look for the instructions.</li>\n  <li>Build it without them.</li>\n</ol>'),
      tests: [['The list has no numbers of its own', style('ol', 'list-style-type', 'none')], ['It has no padding', style('ol', 'padding', '0px')], ['The counter starts', style('ol', 'counter-reset', 'step 0')], ['Each step adds one', style('li', 'counter-increment', 'step 1')], ['The circles count from their step', style('li', 'position', 'relative')], ['There is room for them', style('li', 'padding', '6px 0 24px 48px')], ['They show the number', extra('li::?before', 'content', 'counter\\(\\s*step\\s*\\)')], ['They are absolute', extra('li::?before', 'position', 'absolute')], ['They are 32 pixels wide', extra('li::?before', 'width', '32px')], ['And 32 high', extra('li::?before', 'line-height', '32px')], ['The number is in the middle', extra('li::?before', 'text-align', 'center')], ['They are orange', extra('li::?before', 'background(-color)?', 'darkorange')], ['They are round', extra('li::?before', 'border-radius', '50%')], ['A line leads to the next', extra('li:not\\(\\s*:last-child\\s*\\)::?after', 'content', '(""|\'\')')], ['It is 2 pixels wide', extra('::?after', 'width', '2px')], ['It is in the middle of the circles', extra('::?after', 'left', '15px')], ['It starts below the circle', extra('::?after', 'top', '36px')], ['It ends before the next one', extra('::?after', 'bottom', '4px')]],
    }),
    task('expert', 'Quote of the day', {
      prompt: 'Style the quote without changing the HTML:\n\n- `blockquote`: `relative`, no margin, a padding of `40px 24px 24px`, background `midnightblue`, `white` text, `22px` big\n- a large `“` before it: `absolute`, `0` from the top, `16px` from the left, `80px` big, a line height of `1`, `gold`\n- the first letter of the paragraph is `gold`, too (`::first-letter`)\n- before the name in `cite` there is a `— `. The name stands in its own line (`display: block`), `16px` big, with `12px` of space above\n- the paragraph has no margin',
      starter: page('', '<blockquote>\n  <p>Never trust a page that is finished.</p>\n  <cite>Unknown web developer</cite>\n</blockquote>'),
      hint: 'Six rules: `blockquote`, `blockquote::before`, `blockquote p`, `blockquote p::first-letter`, `cite` and `cite::before`.',
      solution: page('blockquote {\n  position: relative;\n  margin: 0;\n  padding: 40px 24px 24px;\n  background-color: midnightblue;\n  color: white;\n  font-size: 22px;\n}\n\nblockquote::before {\n  content: "“";\n  position: absolute;\n  top: 0;\n  left: 16px;\n  font-size: 80px;\n  line-height: 1;\n  color: gold;\n}\n\nblockquote p {\n  margin: 0;\n}\n\nblockquote p::first-letter {\n  color: gold;\n}\n\ncite {\n  display: block;\n  font-size: 16px;\n  margin-top: 12px;\n}\n\ncite::before {\n  content: "— ";\n}', '<blockquote>\n  <p>Never trust a page that is finished.</p>\n  <cite>Unknown web developer</cite>\n</blockquote>'),
      tests: [['The mark counts from the quote', style('blockquote', 'position', 'relative')], ['The quote has no margin', style('blockquote', 'margin', '0px')], ['Its padding is right', style('blockquote', 'padding', '40px 24px 24px')], ['Its background is right', style('blockquote', 'background-color', 'midnightblue')], ['Its text is white', style('blockquote', 'color', 'white')], ['It is 22 pixels big', style('blockquote', 'font-size', '22px')], ['There is a large mark', says('blockquote::?before', '(“|\\\\201c)')], ['It is absolute', extra('blockquote::?before', 'position', 'absolute')], ['It is 80 pixels big', extra('blockquote::?before', 'font-size', '80px')], ['It is gold', extra('blockquote::?before', 'color', 'gold')], ['The first letter is gold', extra('p::?first-letter', 'color', 'gold')], ['The paragraph has no margin', style('blockquote p', 'margin', '0px')], ['There is a dash before the name', says('cite::?before', '(—|\\\\2014)')], ['The name stands in its own line', style('cite', 'display', 'block')], ['It is 16 pixels big', style('cite', 'font-size', '16px')], ['12 pixels above it', style('cite', 'margin-top', '12px')], ['The HTML is the same', text('cite', 'Unknown web developer')]],
    }),
  ],
  questions: [
    mc('Where does `p::before` stand?', ['Inside the paragraph, at its beginning', 'In front of the paragraph, as its own element', 'In the paragraph before', 'At the top of the page'], 0, 'So the color and the font of the paragraph reach it.'),
    mc('Your `::after` doesn\'t appear. What is probably missing?', ['`content`', '`color`', '`position`', 'A class'], 0, 'Even a shape needs an empty one: `content: "";`.'),
    mc('What belongs into `content`?', ['An arrow that decorates a link', 'The price of a ticket', 'The phone number of a doctor', 'The heading of the page'], 0, 'Nothing that people need. Not everyone can read or hear it.'),
    mc('What is `::marker`?', ['The dot or the number of a list item', 'A yellow pen', 'The mouse pointer', 'The first word'], 0, 'You can change its color without touching the text.'),
    mc('What does `content: "";` do?', ['It makes an empty box that you can shape and color', 'It deletes the text of the element', 'It shows two quotation marks', 'Nothing, it is a mistake'], 0, 'With a width, a height and a background, you can draw with it.'),
    mc('Which selector gives a slash between items, but none before the first?', ['`li + li::before`', '`li::before`', '`li:first-child::after`', '`ol::before`'], 0, 'It is only for items that follow another item.'),
    mc('Why let CSS count the chapters?', ['If you add one, all the numbers are right by themselves', 'It looks bolder', 'HTML can\'t have numbers', 'It loads faster'], 0, 'Nobody has to renumber them.'),
    mc('What does `p::first-letter` pick?', ['The first letter of each paragraph', 'The first paragraph', 'The first word', 'Every capital letter'], 0, 'Old books begin like that.'),
    qShort('Which property says what appears in a `::before`?', 'content', 'Without it, there is nothing.'),
  ],
})
