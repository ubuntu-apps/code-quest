// Text and color: Letters with style. Weight, italics, capitals, lines and shadows.
import { code, codeHas, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const EVENT = '<p class="kind">concert</p>\n<h1>Three cellos</h1>\n<p>Friday at 8, in the old station. <span class="old">$20</span> <span class="now">$12</span></p>'

export default makeTopic({
  id: 'letters',
  title: 'Letters with style',
  paragraphs: [
    `**Weight.** \`font-weight\` takes a number from 100 to 900. \`400\` is normal and \`700\` is bold. Not every font has all the steps, then the browser takes the nearest one:\n\n${code('<style>', '  h1 {', '    font-weight: 400;', '  }', '', '  .now {', '    font-weight: 700;', '  }', '</style>', '', '<h1>A light heading</h1>', '<p>Only <span class="now">$12</span></p>')}`,
    '`span` is the little brother of `div`: a box without a meaning, but for a few words **inside** a line.',
    '**Slanted.** `font-style: italic` makes text slanted, and `font-style: normal` straight again.',
    `**Capitals.** \`text-transform\` changes how the letters look, but not your text. \`uppercase\` turns all of them into capitals, \`lowercase\` does the opposite, and \`capitalize\` changes the first letter of every word:\n\n${code('<style>', '  .kind {', '    text-transform: uppercase;', '    letter-spacing: 2px;', '  }', '</style>', '', '<p class="kind">concert</p>')}`,
    'Why not just type `CONCERT`? Some screen readers spell words in capitals letter by letter. And if you change your mind later, you change one line, not a hundred words.',
    `**Lines.** \`text-decoration\` draws a line: \`underline\`, \`line-through\` or \`none\`. You can add a color, a kind and a thickness:\n\n${code('<style>', '  .wrong {', '    text-decoration: underline wavy red;', '  }', '', '  .old {', '    text-decoration: line-through;', '  }', '</style>', '', '<p>I <span class="wrong">beleive</span> it was <span class="old">$20</span>.</p>')}`,
    'Underline only links. Everyone will try to click on anything else.',
    `**Shadow.** \`text-shadow\` takes four values: to the right, down, how blurred, and the color:\n\n${code('<style>', '  h1 {', '    color: white;', '    background-color: skyblue;', '    text-shadow: 2px 2px 4px navy;', '  }', '</style>', '', '<h1>Up in the clouds</h1>')}`,
  ],
  sandboxCode: page('.kind {\n  text-transform: uppercase;\n  letter-spacing: 2px;\n  font-size: 0.8rem;\n}\n\nh1 {\n  font-weight: 400;\n}\n\n.old {\n  text-decoration: line-through;\n}\n\n.now {\n  font-weight: 700;\n}', EVENT),
  sandboxSnippets: [
    snippet('From thin to fat', '<p style="font-family: system-ui; font-weight: 200">200</p>\n<p style="font-family: system-ui; font-weight: 400">400, normal</p>\n<p style="font-family: system-ui; font-weight: 600">600</p>\n<p style="font-family: system-ui; font-weight: 700">700, bold</p>\n<p style="font-family: system-ui; font-weight: 900">900</p>'),
    snippet('Lines', page('.a {\n  text-decoration: underline;\n}\n\n.b {\n  text-decoration: underline dotted tomato 3px;\n}\n\n.c {\n  text-decoration: line-through;\n}', '<p class="a">Below</p>\n<p class="b">Dotted</p>\n<p class="c">Through</p>')),
    snippet('Neon', page('body {\n  background-color: black;\n}\n\nh1 {\n  color: white;\n  text-shadow: 0 0 12px magenta;\n}', '<h1>Open all night</h1>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/text-decoration', 'MDN: text-decoration'),
  challenges: [
    task('easy', 'Lighter', {
      prompt: 'Headings are bold by themselves. Give this one the normal weight, as a **number**.',
      starter: page('h1 {\n  \n}', '<h1>A quiet house</h1>'),
      hint: 'Normal is `400`.',
      solution: page('h1 {\n  font-weight: 400;\n}', '<h1>A quiet house</h1>'),
      tests: [['The heading has the weight 400', style('h1', 'font-weight', '400')], ['The value is a number', codeHas('font-weight\\s*:\\s*400')]],
    }),
    task('easy', 'Not this price', {
      prompt: 'Draw a line **through** the old price.',
      starter: page('', EVENT),
      hint: 'A rule for `.old` with `text-decoration`.',
      solution: page('.old {\n  text-decoration: line-through;\n}', EVENT),
      tests: [['The old price is crossed out', style('.old', 'text-decoration-line', 'line-through')], ['The new one isn\'t', style('.now', 'text-decoration-line', 'none')], ['Both are still there', text('.old', '$20')]],
    }),
    task('easy', 'Shout it', {
      prompt: 'Show the class `kind` in capitals. The word in the HTML stays `concert`.',
      starter: page('', EVENT),
      hint: '`text-transform` with the value `uppercase`.',
      solution: page('.kind {\n  text-transform: uppercase;\n}', EVENT),
      tests: [['The word is shown in capitals', style('.kind', 'text-transform', 'uppercase')], ['In the HTML it is still `concert`', text('.kind', 'concert')]],
    }),
    task('medium', 'Red pen', {
      prompt: 'The teacher marks a spelling mistake. Put the word `tommorow` into a `span` with the class `wrong`, and give it a line below that is `wavy` and `red`.',
      starter: page('', '<p>I will do my homework tommorow.</p>'),
      hint: 'The three values stand after each other: `underline wavy red`.',
      solution: page('.wrong {\n  text-decoration: underline wavy red;\n}', '<p>I will do my homework <span class="wrong">tommorow</span>.</p>'),
      tests: [['The word is in a `span.wrong`', text('p > span.wrong', 'tommorow')], ['The line is below the word', style('.wrong', 'text-decoration-line', 'underline')], ['It is wavy', style('.wrong', 'text-decoration-style', 'wavy')], ['It is red', style('.wrong', 'text-decoration-color', 'red')], ['The sentence is still the same', text('p', 'I will do my homework tommorow.')]],
    }),
    task('medium', 'A shadow for the title', {
      prompt: 'Give the title a shadow: `3px` to the right, `3px` down, `5px` blurred, in `black`.',
      starter: page('h1 {\n  color: gold;\n  background-color: seagreen;\n}', '<h1>Jungle night</h1>'),
      hint: 'Four values after `text-shadow:`, with spaces between them.',
      solution: page('h1 {\n  color: gold;\n  background-color: seagreen;\n  text-shadow: 3px 3px 5px black;\n}', '<h1>Jungle night</h1>'),
      tests: [['The shadow is right', style('h1', 'text-shadow', '3px 3px 5px black')], ['The title is still gold', style('h1', 'color', 'gold')]],
    }),
    task('medium', 'Straight in slanted', {
      prompt: 'The whole note is slanted. The name of the ship should stand out, so make it straight again (`normal`), with the weight `600`.',
      starter: page('.note {\n  font-style: italic;\n}', '<p class="note">We crossed the lake on the <span class="ship">Marie</span> in a storm.</p>'),
      hint: 'A rule for `.ship` with `font-style` and `font-weight`.',
      solution: page('.note {\n  font-style: italic;\n}\n\n.ship {\n  font-style: normal;\n  font-weight: 600;\n}', '<p class="note">We crossed the lake on the <span class="ship">Marie</span> in a storm.</p>'),
      tests: [['The name is straight', style('.ship', 'font-style', 'normal')], ['Its weight is 600', style('.ship', 'font-weight', '600')], ['The note is still slanted', style('.note', 'font-style', 'italic')]],
    }),
    task('hard', 'Links for a menu', {
      prompt: 'Style the links in the menu: capitals, `1px` between the letters, the weight `600`, and no line below them.\n\nThe link in the text keeps its line, but the line gets `3px` thick (`text-decoration-thickness`).',
      starter: page('', '<ul class="menu">\n  <li><a href="#">Boats</a></li>\n  <li><a href="#">Prices</a></li>\n</ul>\n<p>Read about <a href="#">our oldest boat</a>.</p>'),
      hint: 'Two selectors: `.menu a` and `p a`.',
      solution: page('.menu a {\n  text-transform: uppercase;\n  letter-spacing: 1px;\n  font-weight: 600;\n  text-decoration: none;\n}\n\np a {\n  text-decoration-thickness: 3px;\n}', '<ul class="menu">\n  <li><a href="#">Boats</a></li>\n  <li><a href="#">Prices</a></li>\n</ul>\n<p>Read about <a href="#">our oldest boat</a>.</p>'),
      tests: [['The menu is in capitals', style('.menu a', 'text-transform', 'uppercase')], ['1 pixel between the letters', style('.menu a', 'letter-spacing', '1px')], ['The weight is 600', style('.menu a', 'font-weight', '600')], ['No line in the menu', style('.menu a', 'text-decoration-line', 'none')], ['The link in the text has its line', style('p a', 'text-decoration-line', 'underline')], ['That line is 3 pixels thick', style('p a', 'text-decoration-thickness', '3px')], ['It isn\'t in capitals', style('p a', 'text-transform', 'none')]],
    }),
    task('hard', 'Done', {
      prompt: 'In this to-do list, the finished items have the class `done`. Show them crossed out and `gray`.\n\nThe word `today` has the class `when`. It is in small capitals, with the property `font-variant` and the value `small-caps`. It should never be crossed out, but it can\'t get rid of the line around it. So find out in which item it stands, and take the class `done` away from it.',
      starter: page('', '<ul>\n  <li class="done">Buy paint</li>\n  <li class="done">Paint the door <span class="when">today</span></li>\n  <li class="done">Find the brush</li>\n</ul>'),
      hint: 'A line from an element is drawn through everything inside it. Nothing in `.when` can remove it, so the item itself has to change.',
      solution: page('.done {\n  text-decoration: line-through;\n  color: gray;\n}\n\n.when {\n  font-variant: small-caps;\n}', '<ul>\n  <li class="done">Buy paint</li>\n  <li>Paint the door <span class="when">today</span></li>\n  <li class="done">Find the brush</li>\n</ul>'),
      tests: [['Two items are done', count('li.done', 2)], ['They are crossed out', style('.done', 'text-decoration-line', 'line-through')], ['They are gray', style('.done', 'color', 'gray')], ['The second item isn\'t crossed out', style('li:nth-child(2)', 'text-decoration-line', 'none')], ['`today` is in small capitals', style('.when', 'font-variant', 'small-caps')], ['There are still three items', count('li', 3)]],
    }),
    task('expert', 'The concert', {
      prompt: 'Style the whole announcement:\n\n- `.kind`: capitals, `0.8rem` big, `3px` between the letters, `crimson`\n- the title: `2.5rem` big, with the weight `300`\n- `.old`: crossed out, `gray`\n- `.now`: the weight `700`, `1.25em` big',
      starter: page('', EVENT),
      hint: 'Four rules, one for each line of the list.',
      solution: page('.kind {\n  text-transform: uppercase;\n  font-size: 0.8rem;\n  letter-spacing: 3px;\n  color: crimson;\n}\n\nh1 {\n  font-size: 2.5rem;\n  font-weight: 300;\n}\n\n.old {\n  text-decoration: line-through;\n  color: gray;\n}\n\n.now {\n  font-weight: 700;\n  font-size: 1.25em;\n}', EVENT),
      tests: [['The kind is in capitals', style('.kind', 'text-transform', 'uppercase')], ['It is `0.8rem` big', style('.kind', 'font-size', '0.8rem')], ['3 pixels between its letters', style('.kind', 'letter-spacing', '3px')], ['It is crimson', style('.kind', 'color', 'crimson')], ['The title is 40 pixels big', style('h1', 'font-size', '40px')], ['Its weight is 300', style('h1', 'font-weight', '300')], ['The old price is crossed out', style('.old', 'text-decoration-line', 'line-through')], ['It is gray', style('.old', 'color', 'gray')], ['The new price has the weight 700', style('.now', 'font-weight', '700')], ['It is 20 pixels big', style('.now', 'font-size', '20px')]],
    }),
    task('expert', 'Neon sign', {
      prompt: 'Build a sign that glows in the dark:\n\n- the page is `black`\n- the main heading `Bar Nova` is `white`, centered, in capitals, with `6px` between the letters\n- it glows: a shadow that isn\'t moved at all, `10px` blurred, in `deeppink`\n- below it, a paragraph `open late` in `deeppink`, centered and slanted',
      hint: 'A shadow that isn\'t moved starts with `0 0`. Center both lines with one rule for `body`.',
      solution: page('body {\n  background-color: black;\n  text-align: center;\n}\n\nh1 {\n  color: white;\n  text-transform: uppercase;\n  letter-spacing: 6px;\n  text-shadow: 0 0 10px deeppink;\n}\n\np {\n  color: deeppink;\n  font-style: italic;\n}', '<h1>Bar Nova</h1>\n<p>open late</p>'),
      tests: [['The page is black', style('body', 'background-color', 'black')], ['The heading is `Bar Nova`', text('h1', 'Bar Nova')], ['It is white', style('h1', 'color', 'white')], ['It is shown in capitals', style('h1', 'text-transform', 'uppercase')], ['6 pixels between its letters', style('h1', 'letter-spacing', '6px')], ['It glows', style('h1', 'text-shadow', '0 0 10px deeppink')], ['The paragraph is `open late`', text('p', 'open late')], ['It is deep pink', style('p', 'color', 'deeppink')], ['It is slanted', style('p', 'font-style', 'italic')], ['Both are centered', style('h1, p', 'text-align', 'center')]],
    }),
  ],
  questions: [
    mc('Which number is the same as `bold`?', ['`700`', '`400`', '`100`', '`1000`'], 0, 'And `400` is normal.', shows('<style>p { font-weight: bold; }</style><p>a</p>', style('p', 'font-weight', '700'))),
    mc('Your HTML says `news`, and the CSS `text-transform: uppercase`. What do people see?', ['NEWS', 'news', 'News', 'Nothing'], 0, 'Only the look changes. In the HTML it is still `news`.', shows('<style>p { text-transform: uppercase; }</style><p>news</p>', text('p', 'news'))),
    mc('What is a `span` for?', ['Marking a few words inside a line', 'Making a new paragraph', 'Drawing a line', 'Adding a picture'], 0, 'Then a rule can reach just these words.'),
    mc('Why should you underline only links?', ['People expect that they can click underlined text', 'Other text can\'t be underlined', 'Lines are slow to load', 'It is against the law'], 0, 'For everything else there are weight, color and size.'),
    mc('How do you cross out an old price?', ['`text-decoration: line-through`', '`text-decoration: underline`', '`font-style: crossed`', '`text-transform: none`'], 0, 'The line goes through the middle of the letters.', shows('<style>p { text-decoration: line-through; }</style><p>a</p>', style('p', 'text-decoration-line', 'line-through'))),
    mc('In `text-shadow: 2px 4px 6px red`, what is `6px`?', ['How blurred the shadow is', 'How far it is moved down', 'How big the letters are', 'How far it is moved to the right'], 0, 'First to the right, then down, then the blur, then the color.', shows('<style>p { text-shadow: 2px 4px 6px red; }</style><p>a</p>', style('p', 'text-shadow', 'red 2px 4px 6px'))),
    mc('A font has only the weights 400 and 700, and you write `900`. What happens?', ['The browser takes the nearest one', 'The text disappears', 'The page shows an error', 'The text gets thin'], 0, 'Here that is 700.'),
    mc('What does `text-transform: capitalize` make of `old town hall`?', ['Old Town Hall', 'OLD TOWN HALL', 'Old town hall', 'old town hall'], 0, 'The first letter of every word becomes a capital.', shows('<style>p { text-transform: capitalize; }</style><p>a</p>', style('p', 'text-transform', 'capitalize'))),
    qShort('Which value of `font-style` makes text slanted?', 'italic', '`font-style: italic;`', shows('<style>p { font-style: italic; }</style><p>a</p>', style('p', 'font-style', 'italic'))),
  ],
})
