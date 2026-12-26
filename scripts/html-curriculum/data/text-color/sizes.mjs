// Text and color: Sizes that grow along. px, rem, em and percent.
import { code, codeHasNot, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task } from '../_builders.mjs'

const NEWS = '<h1>Town news</h1>\n<h2>The bridge is open</h2>\n<p>After two years, you can cross the river again.</p>\n<p class="date">May 12</p>'

export default makeTopic({
  id: 'sizes',
  title: 'Sizes that grow along',
  paragraphs: [
    'So far you wrote sizes in pixels. That works, but it has a weak point: some people set a larger text size in their browser, because they don\'t see well. A size in `px` ignores that. The units in this lesson grow along.',
    `**rem** counts in "text sizes of the page". Normally \`1rem\` is 16 pixels, so \`2rem\` is 32:\n\n${code('<style>', '  h1 {', '    font-size: 2.5rem;', '  }', '', '  .date {', '    font-size: 0.875rem;', '  }', '</style>', '', '<h1>40 pixels</h1>', '<p class="date">14 pixels</p>')}`,
    'To turn pixels into `rem`, divide by 16: 24 / 16 is `1.5rem`. If the reader chooses larger text, `1rem` becomes 20 pixels or more, and the whole page follows.',
    `**em** looks at the element itself. In \`font-size\` it counts in the size of the element **around** it. Everywhere else, in the element's **own** text size:\n\n${code('<style>', '  a {', '    background-color: gold;', '    padding: 0.5em 1em;', '  }', '', '  .big {', '    font-size: 2rem;', '  }', '</style>', '', '<p><a href="#">Small</a></p>', '<p><a class="big" href="#">Big</a></p>')}`,
    'The padding is written only once, and it still fits both: half a letter high, one letter wide.',
    '**%** in `font-size` is the same as `em`: `150%` is `1.5em`.',
    'Careful with `em` in elements that stand inside each other. A list with `font-size: 1.2em` in another such list is 1.2 times 1.2 as big, and it goes on like that. `rem` never does that.',
    'A good habit: `rem` for text sizes, `em` for the space inside buttons, and `px` for thin lines.',
  ],
  sandboxCode: page('h1 {\n  font-size: 2.5rem;\n}\n\nh2 {\n  font-size: 1.5rem;\n}\n\n.date {\n  font-size: 0.875rem;\n}', NEWS),
  sandboxSnippets: [
    snippet('A reader who wants it larger', page('html {\n  font-size: 150%;\n}\n\n.rem {\n  font-size: 1rem;\n}\n\n.px {\n  font-size: 16px;\n}', '<p class="rem">I grow along.</p>\n<p class="px">I don\'t.</p>')),
    snippet('em in em in em', page('li {\n  font-size: 1.3em;\n}', '<ul>\n  <li>Big\n    <ul>\n      <li>Bigger\n        <ul>\n          <li>Biggest</li>\n        </ul>\n      </li>\n    </ul>\n  </li>\n</ul>')),
    snippet('One padding, two sizes', page('a {\n  display: inline-block;\n  background-color: gold;\n  padding: 0.5em 1em;\n}\n\n.big {\n  font-size: 2rem;\n}', '<a href="#">Small</a>\n<a class="big" href="#">Big</a>')),
  ],
  readMore: MDN('Learn_web_development/Core/Styling_basics/Values_and_units', 'MDN: Values and units'),
  challenges: [
    task('easy', 'Three times', {
      prompt: 'Make the heading three times as big as normal text. Use `rem`.',
      starter: page('h1 {\n  \n}', '<h1>Sale!</h1>\n<p>Until Friday.</p>'),
      hint: '`font-size: 3rem;`',
      solution: page('h1 {\n  font-size: 3rem;\n}', '<h1>Sale!</h1>\n<p>Until Friday.</p>'),
      tests: [['The heading is 48 pixels big', style('h1', 'font-size', '48px')], ['There is no `px` in your code', codeHasNot('\\dpx')]],
    }),
    task('easy', 'Do the math', {
      prompt: 'The designer wants this text `20px` big. Write it in `rem`.',
      starter: page('p {\n  font-size: 1rem;\n}', '<p>Please ring twice.</p>'),
      hint: '20 divided by 16.',
      solution: page('p {\n  font-size: 1.25rem;\n}', '<p>Please ring twice.</p>'),
      tests: [['The text is 20 pixels big', style('p', 'font-size', '20px')], ['There is no `px` in your code', codeHasNot('\\dpx')]],
    }),
    task('easy', 'A little smaller', {
      prompt: 'The date is less important than the text. Make it `0.75rem` big and `gray`.',
      starter: page('', NEWS),
      hint: 'A rule for `.date` with two lines.',
      solution: page('.date {\n  font-size: 0.75rem;\n  color: gray;\n}', NEWS),
      tests: [['The date is 12 pixels big', style('.date', 'font-size', '12px')], ['It is gray', style('.date', 'color', 'gray')], ['The other text is as big as before', style('p:not(.date)', 'font-size', '16px')]],
    }),
    task('medium', 'No more pixels', {
      prompt: 'Turn all the sizes into `rem`. The page must look exactly as before.',
      starter: page('h1 {\n  font-size: 40px;\n}\n\nh2 {\n  font-size: 24px;\n}\n\n.date {\n  font-size: 14px;\n}', NEWS),
      hint: '40 / 16, 24 / 16 and 14 / 16. The last one is `0.875`.',
      solution: page('h1 {\n  font-size: 2.5rem;\n}\n\nh2 {\n  font-size: 1.5rem;\n}\n\n.date {\n  font-size: 0.875rem;\n}', NEWS),
      tests: [['The main heading is still 40 pixels big', style('h1', 'font-size', '40px')], ['The second one is still 24', style('h2', 'font-size', '24px')], ['The date is still 14', style('.date', 'font-size', '14px')], ['There is no `px` in your code', codeHasNot('\\dpx')]],
    }),
    task('medium', 'Buttons that fit', {
      prompt: 'Give both buttons a padding of `0.5em` at the top and bottom, and `1.5em` at the sides, with **one** rule. The large button is `2rem` big.',
      starter: page('.button {\n  display: inline-block;\n  background-color: lightgreen;\n}\n\n.large {\n  \n}', '<p><a class="button" href="#">Join</a></p>\n<p><a class="button large" href="#">Join now</a></p>'),
      hint: 'The padding belongs in the rule for `.button`, and only the size in the one for `.large`.',
      solution: page('.button {\n  display: inline-block;\n  background-color: lightgreen;\n  padding: 0.5em 1.5em;\n}\n\n.large {\n  font-size: 2rem;\n}', '<p><a class="button" href="#">Join</a></p>\n<p><a class="button large" href="#">Join now</a></p>'),
      tests: [['The large button has 32 pixel letters', style('.large', 'font-size', '32px')], ['8 pixels above the small text', style('.button:not(.large)', 'padding-top', '8px')], ['24 pixels beside it', style('.button:not(.large)', 'padding-left', '24px')], ['16 pixels above the large text', style('.large', 'padding-top', '16px')], ['48 pixels beside it', style('.large', 'padding-left', '48px')]],
    }),
    task('medium', 'The growing list', {
      prompt: 'All the items should be 20 pixels big, but the inner ones grow. Change the unit, and the number if you have to.',
      starter: page('li {\n  font-size: 1.25em;\n}', '<ul>\n  <li>Animals\n    <ul>\n      <li>Goats\n        <ul>\n          <li>Berta</li>\n        </ul>\n      </li>\n    </ul>\n  </li>\n</ul>'),
      hint: '`rem` always counts from the size of the page, no matter how deep the list is.',
      solution: page('li {\n  font-size: 1.25rem;\n}', '<ul>\n  <li>Animals\n    <ul>\n      <li>Goats\n        <ul>\n          <li>Berta</li>\n        </ul>\n      </li>\n    </ul>\n  </li>\n</ul>'),
      tests: [['Every item is 20 pixels big', style('li', 'font-size', '20px')], ['There are still three items', count('li', 3)], ['There is no `px` in your code', codeHasNot('\\dpx')]],
    }),
    task('hard', 'Everything a bit larger', {
      prompt: 'A reader can make the whole page larger, and so can you. Set the text size of the `html` element to `125%`, and nothing else.\n\nThe heading and the note use `rem`, so they grow along. The logo uses `px` and should do that as well: write its size in `rem`, so that it was 32 pixels before.',
      starter: page('h1 {\n  font-size: 2rem;\n}\n\n.note {\n  font-size: 0.8rem;\n}\n\n.logo {\n  font-size: 32px;\n}', '<p class="logo">☀</p>\n<h1>Good morning</h1>\n<p class="note">Sunrise at 6:12</p>'),
      hint: 'Two changes: a new rule for `html`, and `2rem` for the logo.',
      solution: page('html {\n  font-size: 125%;\n}\n\nh1 {\n  font-size: 2rem;\n}\n\n.note {\n  font-size: 0.8rem;\n}\n\n.logo {\n  font-size: 2rem;\n}', '<p class="logo">☀</p>\n<h1>Good morning</h1>\n<p class="note">Sunrise at 6:12</p>'),
      tests: [['Normal text is now 20 pixels big', style('body', 'font-size', '20px')], ['The heading is 40', style('h1', 'font-size', '40px')], ['The note is 16', style('.note', 'font-size', '16px')], ['The logo is 40, too', style('.logo', 'font-size', '40px')], ['There is no `px` in your code', codeHasNot('\\dpx')]],
    }),
    task('hard', 'A ladder of headings', {
      prompt: 'Good headings get smaller step by step. Here each step is 1.25 times the one below. The text is `1rem`, so the sizes are `1.25rem` for `h3`, `1.5625rem` for `h2` and `1.953rem` for `h1`.\n\nEach heading also gets a `margin-bottom` of half its **own** size.',
      starter: page('', '<h1>Birds</h1>\n<h2>In the city</h2>\n<h3>The pigeon</h3>\n<p>It walks more than it flies.</p>'),
      hint: 'For "half its own size" write `margin-bottom: 0.5em;` in a rule for all three.',
      solution: page('h1, h2, h3 {\n  margin-bottom: 0.5em;\n}\n\nh1 {\n  font-size: 1.953rem;\n}\n\nh2 {\n  font-size: 1.5625rem;\n}\n\nh3 {\n  font-size: 1.25rem;\n}', '<h1>Birds</h1>\n<h2>In the city</h2>\n<h3>The pigeon</h3>\n<p>It walks more than it flies.</p>'),
      tests: [['`h1` is `1.953rem` big', style('h1', 'font-size', '1.953rem')], ['`h2` is `1.5625rem` big', style('h2', 'font-size', '1.5625rem')], ['`h3` is `1.25rem` big', style('h3', 'font-size', '1.25rem')], ['The space below `h1` is half its size', style('h1', 'margin-bottom', '0.5em')], ['Below `h2`, too', style('h2', 'margin-bottom', '0.5em')], ['Below `h3`, too', style('h3', 'margin-bottom', '10px')]],
    }),
    task('expert', 'A card in two sizes', {
      prompt: 'Build a card that can be made larger with a single property. Write every size in the card in `em`:\n\n- `.card`: a padding of `1em` and corners of `0.5em`\n- the heading in it: `1.5em` big, and no margin\n- `.large` has a `font-size` of `1.5rem`, and nothing else',
      starter: page('.card {\n  background-color: lightblue;\n  margin-bottom: 12px;\n}', '<div class="card">\n  <h2>Lisbon</h2>\n  <p>3 hours by plane</p>\n</div>\n<div class="card large">\n  <h2>Oslo</h2>\n  <p>2 hours by plane</p>\n</div>'),
      hint: 'The rules for `.card` and `.card h2` use only `em`. The larger text of `.large` then makes everything else grow.',
      solution: page('.card {\n  background-color: lightblue;\n  margin-bottom: 12px;\n  padding: 1em;\n  border-radius: 0.5em;\n}\n\n.card h2 {\n  font-size: 1.5em;\n  margin: 0;\n}\n\n.large {\n  font-size: 1.5rem;\n}', '<div class="card">\n  <h2>Lisbon</h2>\n  <p>3 hours by plane</p>\n</div>\n<div class="card large">\n  <h2>Oslo</h2>\n  <p>2 hours by plane</p>\n</div>'),
      tests: [['The small card has a padding of 16 pixels', style('.card:not(.large)', 'padding', '16px')], ['The large one of 24', style('.large', 'padding', '24px')], ['The corners of the small one: 8 pixels', style('.card:not(.large)', 'border-radius', '8px')], ['Of the large one: 12', style('.large', 'border-radius', '12px')], ['The small heading is 24 pixels big', style('.card:not(.large) h2', 'font-size', '24px')], ['The large one is 36', style('.large h2', 'font-size', '36px')], ['The headings have no margin', style('.card h2', 'margin', '0px')]],
    }),
    task('expert', 'Which unit where', {
      prompt: 'Style this sign with the right units:\n\n- `h1`: `3rem` big\n- `.sign`: a border of `2px solid black`, and a padding of `2rem`\n- `.sign p`: `1.25rem` big\n- `.tag`: `0.8em` of the text around it, with a padding of `0.25em 0.75em`, on `gold`',
      starter: page('', '<div class="sign">\n  <h1>Boats</h1>\n  <p>Rent one by the hour <span class="tag">new</span></p>\n</div>'),
      hint: 'Use exactly the units from the list. The tag stands in the paragraph, so its `0.8em` count from `1.25rem`.',
      solution: page('h1 {\n  font-size: 3rem;\n}\n\n.sign {\n  border: 2px solid black;\n  padding: 2rem;\n}\n\n.sign p {\n  font-size: 1.25rem;\n}\n\n.tag {\n  font-size: 0.8em;\n  padding: 0.25em 0.75em;\n  background-color: gold;\n}', '<div class="sign">\n  <h1>Boats</h1>\n  <p>Rent one by the hour <span class="tag">new</span></p>\n</div>'),
      tests: [['The heading is 48 pixels big', style('h1', 'font-size', '48px')], ['The border is 2 pixels thick', style('.sign', 'border-top-width', '2px')], ['The padding of the sign is 32 pixels', style('.sign', 'padding', '32px')], ['The text is 20 pixels big', style('.sign p', 'font-size', '20px')], ['The tag is 16 pixels big', style('.tag', 'font-size', '16px')], ['It has 4 pixels above its text', style('.tag', 'padding-top', '4px')], ['And 12 pixels beside it', style('.tag', 'padding-left', '12px')], ['It is gold', style('.tag', 'background-color', 'gold')]],
    }),
  ],
  questions: [
    mc('How big is `2rem` on a normal page?', ['32 pixels', '2 pixels', '16 pixels', '20 pixels'], 0, 'One `rem` is 16 pixels, if nobody has changed it.', shows('<style>p { font-size: 2rem; }</style><p>a</p>', style('p', 'font-size', '32px'))),
    mc('Why is `rem` better than `px` for text?', ['The text grows if the reader wants larger text', 'The page loads faster', 'It is shorter to write', 'The letters get sharper'], 0, 'A size in `px` ignores what the reader has chosen.'),
    mc('How do you write 24 pixels in `rem`?', ['`1.5rem`', '`24rem`', '`2.4rem`', '`0.24rem`'], 0, '24 divided by 16.', shows('<style>p { font-size: 1.5rem; }</style><p>a</p>', style('p', 'font-size', '24px'))),
    mc('What does `em` count from in `padding: 1em`?', ['The element\'s own text size', 'The width of the page', 'The size of the main heading', 'The height of the screen'], 0, 'So larger text gets more space around it.', shows('<style>p { font-size: 30px; padding: 1em; }</style><p>a</p>', style('p', 'padding', '30px'))),
    mc('A `div` has `font-size: 20px`. A paragraph in it has `font-size: 2em`. How big is it?', ['40 pixels', '32 pixels', '22 pixels', '2 pixels'], 0, 'In `font-size`, `em` counts from the element around it.', shows('<style>div { font-size: 20px; } p { font-size: 2em; }</style><div><p>a</p></div>', style('p', 'font-size', '40px'))),
    mc('And if that paragraph has `font-size: 2rem`?', ['32 pixels', '40 pixels', '20 pixels', '64 pixels'], 0, '`rem` doesn\'t care about the `div`. It counts from the page.', shows('<style>div { font-size: 20px; } p { font-size: 2rem; }</style><div><p>a</p></div>', style('p', 'font-size', '32px'))),
    mc('What is `font-size: 150%` the same as?', ['`font-size: 1.5em`', '`font-size: 150px`', '`font-size: 15rem`', '`font-size: 0.5em`'], 0, 'Both mean one and a half times the size around it.', shows('<style>p { font-size: 150%; }</style><p>a</p>', style('p', 'font-size', '1.5em'))),
    mc('What is `px` still a good choice for?', ['Thin lines such as a border', 'The text of the page', 'The size of the headings', 'Nothing at all'], 0, 'A line may stay thin, even if the text gets larger.'),
    qShort('Which unit counts from the text size of the page? Write only the unit.', 'rem', 'The r stands for "root", the outermost element.'),
  ],
})
