// Text and color: Lists with character. Markers, positions, menus and definition lists.
import { attribute, code, codeHas, count, exists, makeTopic, mc, MDN, order, page, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const PACK = '<ul>\n  <li>Tent</li>\n  <li>Lamp</li>\n  <li>Chocolate</li>\n</ul>'

export default makeTopic({
  id: 'lists',
  title: 'Lists with character',
  paragraphs: [
    `The sign before an item is called its **marker**. \`list-style-type\` changes it:\n\n${code('<style>', '  ul {', '    list-style-type: square;', '  }', '', '  ol {', '    list-style-type: upper-roman;', '  }', '</style>', '', '<ul>', '  <li>A square</li>', '</ul>', '<ol>', '  <li>Chapter one</li>', '  <li>Chapter two</li>', '</ol>')}`,
    'For `ul` there are `disc`, `circle` and `square`. For `ol` there are `decimal` (1, 2, 3), `lower-alpha` (a, b, c), `upper-roman` (I, II, III) and more. A text in quotes works, too: `list-style-type: "→ "`.',
    `With \`::marker\` you style only the sign, not the text. Here there are two colons, because the marker is a part of the item:\n\n${code('<style>', '  li::marker {', '    color: tomato;', '    font-weight: bold;', '  }', '</style>', '', '<ol>', '  <li>Tomato numbers</li>', '  <li>Black text</li>', '</ol>')}`,
    'The space on the left belongs to the list: a `padding-left` of 40 pixels, where the markers stand. If you make it smaller, leave about `20px`, or the markers fall off the page.',
    `**A menu is a list, too.** Take away the markers and the space, and put it in a row:\n\n${code('<style>', '  .menu {', '    list-style: none;', '    padding: 0;', '    display: flex;', '    gap: 16px;', '  }', '</style>', '', '<ul class="menu">', '  <li><a href="#">Home</a></li>', '  <li><a href="#">Contact</a></li>', '</ul>')}`,
    `And there is a third kind of list, for pairs: a word and what it means, a day and its hours. \`dl\` is the list, \`dt\` the word and \`dd\` what belongs to it:\n\n${code('<dl>', '  <dt>Monday</dt>', '  <dd>closed</dd>', '  <dt>Tuesday</dt>', '  <dd>9 to 5</dd>', '</dl>')}`,
    'Numbered lists can start anywhere: `<ol start="5">` begins with 5, and `<ol reversed>` counts down.',
  ],
  sandboxCode: page('ul {\n  list-style-type: "★ ";\n}\n\nli::marker {\n  color: orange;\n}\n\nli {\n  margin-bottom: 8px;\n}', PACK),
  sandboxSnippets: [
    snippet('Many markers', '<ol style="list-style-type: lower-alpha">\n  <li>lower-alpha</li>\n</ol>\n<ol style="list-style-type: upper-roman">\n  <li>upper-roman</li>\n</ol>\n<ol style="list-style-type: decimal-leading-zero">\n  <li>decimal-leading-zero</li>\n</ol>\n<ul style="list-style-type: circle">\n  <li>circle</li>\n</ul>'),
    snippet('Count down', '<ol reversed>\n  <li>Ready</li>\n  <li>Steady</li>\n  <li>Go!</li>\n</ol>'),
    snippet('Pairs', page('dt {\n  font-weight: bold;\n}\n\ndd {\n  margin: 0 0 12px;\n}', '<dl>\n  <dt>HTML</dt>\n  <dd>What is on the page</dd>\n  <dt>CSS</dt>\n  <dd>What it looks like</dd>\n</dl>')),
  ],
  readMore: MDN('Learn_web_development/Core/Text_styling/Styling_lists', 'MDN: Styling lists'),
  challenges: [
    task('easy', 'Little squares', {
      prompt: 'Give the list square markers.',
      starter: page('ul {\n  \n}', PACK),
      hint: '`list-style-type` with the value `square`.',
      solution: page('ul {\n  list-style-type: square;\n}', PACK),
      tests: [['The markers are squares', style('ul', 'list-style-type', 'square')], ['There are still three items', count('li', 3)]],
    }),
    task('easy', 'a, b, c', {
      prompt: 'The answers in this quiz should be numbered with small letters: a, b, c.',
      starter: page('', '<p>Where do penguins live?</p>\n<ol>\n  <li>At the North Pole</li>\n  <li>In the south</li>\n  <li>In my fridge</li>\n</ol>'),
      hint: 'The value is `lower-alpha`.',
      solution: page('ol {\n  list-style-type: lower-alpha;\n}', '<p>Where do penguins live?</p>\n<ol>\n  <li>At the North Pole</li>\n  <li>In the south</li>\n  <li>In my fridge</li>\n</ol>'),
      tests: [['The answers have small letters', style('ol', 'list-style-type', 'lower-alpha')], ['There are still three answers', count('ol > li', 3)]],
    }),
    task('easy', 'No markers', {
      prompt: 'Take the markers of this list away, and also the space on its left.',
      starter: page('.friends {\n  \n}', '<ul class="friends">\n  <li>Ada</li>\n  <li>Grace</li>\n</ul>'),
      hint: '`list-style: none;` and `padding: 0;`.',
      solution: page('.friends {\n  list-style: none;\n  padding: 0;\n}', '<ul class="friends">\n  <li>Ada</li>\n  <li>Grace</li>\n</ul>'),
      tests: [['There are no markers', style('.friends', 'list-style-type', 'none')], ['There is no space on the left', style('.friends', 'padding-left', '0px')], ['There are still two friends', count('li', 2)]],
    }),
    task('medium', 'Colorful numbers', {
      prompt: 'Only the **numbers** of the steps should be `crimson` and `bold`. The text stays black and normal.',
      starter: page('', '<ol>\n  <li>Open the box.</li>\n  <li>Read the instructions.</li>\n  <li>Call a friend.</li>\n</ol>'),
      hint: 'The selector is `li::marker`, with two colons.',
      solution: page('li::marker {\n  color: crimson;\n  font-weight: bold;\n}', '<ol>\n  <li>Open the box.</li>\n  <li>Read the instructions.</li>\n  <li>Call a friend.</li>\n</ol>'),
      tests: [['The numbers are crimson', codeHas('::marker\\s*\\{[^}]*color\\s*:\\s*(crimson|#dc143c)')], ['They are bold', codeHas('::marker\\s*\\{[^}]*font-weight\\s*:\\s*(bold|700)')], ['The text is black', style('li', 'color', 'black')], ['It isn\'t bold', style('li', 'font-weight', 'normal')]],
    }),
    task('medium', 'The second half', {
      prompt: 'This list goes on where the last page ended. It should start with number `6`. Do it in the HTML, without writing the numbers yourself.',
      starter: '<h2>The best songs, part 2</h2>\n<ol>\n  <li>Blue Train</li>\n  <li>Long Way Home</li>\n  <li>Two Left Shoes</li>\n</ol>',
      hint: 'The attribute `start` belongs in the opening tag of the `ol`.',
      solution: '<h2>The best songs, part 2</h2>\n<ol start="6">\n  <li>Blue Train</li>\n  <li>Long Way Home</li>\n  <li>Two Left Shoes</li>\n</ol>',
      tests: [['The list starts with 6', attribute('ol', 'start', '6')], ['The first is still `Blue Train`', text('li:first-child', 'Blue Train')], ['There are still three songs', count('ol > li', 3)]],
    }),
    task('medium', 'When are you open?', {
      prompt: 'Days and hours are pairs. Turn these lines into a definition list: `Weekdays` belongs to `9 to 6`, and `Weekend` to `10 to 2`.',
      starter: 'Weekdays\n9 to 6\nWeekend\n10 to 2',
      hint: '`dl` around everything, `dt` for the days and `dd` for the hours.',
      solution: '<dl>\n  <dt>Weekdays</dt>\n  <dd>9 to 6</dd>\n  <dt>Weekend</dt>\n  <dd>10 to 2</dd>\n</dl>',
      tests: [['There is one `dl`', count('dl', 1)], ['`Weekdays` is the first word', text('dl > dt:first-of-type', 'Weekdays')], ['Its hours come right after it', text('dt:first-of-type + dd', '9 to 6')], ['`Weekend` is the second', text('dl > dt:last-of-type', 'Weekend')], ['Its hours come right after it, too', text('dt:last-of-type + dd', '10 to 2')]],
    }),
    task('hard', 'A menu in a row', {
      prompt: 'Turn this list into a menu:\n\n- no markers, and no space on its left\n- the items stand in a row, `24px` apart\n- the links are `darkslateblue`, without a line',
      starter: page('', '<ul class="menu">\n  <li><a href="index.html">Start</a></li>\n  <li><a href="boats.html">Boats</a></li>\n  <li><a href="contact.html">Contact</a></li>\n</ul>'),
      hint: 'The list gets `list-style`, `padding`, `display` and `gap`. The links need a rule of their own.',
      solution: page('.menu {\n  list-style: none;\n  padding: 0;\n  display: flex;\n  gap: 24px;\n}\n\n.menu a {\n  color: darkslateblue;\n  text-decoration: none;\n}', '<ul class="menu">\n  <li><a href="index.html">Start</a></li>\n  <li><a href="boats.html">Boats</a></li>\n  <li><a href="contact.html">Contact</a></li>\n</ul>'),
      tests: [['There are no markers', style('.menu', 'list-style-type', 'none')], ['There is no space on the left', style('.menu', 'padding-left', '0px')], ['The items stand in a row', row('.menu > li')], ['They are 24 pixels apart', style('.menu', 'column-gap', '24px')], ['The links have their color', style('.menu a', 'color', 'darkslateblue')], ['They have no line', style('.menu a', 'text-decoration-line', 'none')], ['It is still a list', count('ul > li > a', 3)]],
    }),
    task('hard', 'Lists in lists', {
      prompt: 'Give the outer list square markers and the inner one circles. In the inner list the text is `0.9em` big and `dimgray`.\n\nDon\'t add any classes.',
      starter: page('', '<ul>\n  <li>Fruit\n    <ul>\n      <li>Apples</li>\n      <li>Plums</li>\n    </ul>\n  </li>\n  <li>Bread</li>\n</ul>'),
      hint: 'The inner list is `ul ul`: a list inside a list. Its rule is more exact, so it wins.',
      solution: page('ul {\n  list-style-type: square;\n}\n\nul ul {\n  list-style-type: circle;\n  font-size: 0.9em;\n  color: dimgray;\n}', '<ul>\n  <li>Fruit\n    <ul>\n      <li>Apples</li>\n      <li>Plums</li>\n    </ul>\n  </li>\n  <li>Bread</li>\n</ul>'),
      tests: [['The outer list has squares', style('body > ul', 'list-style-type', 'square')], ['The inner one has circles', style('ul ul', 'list-style-type', 'circle')], ['Its text is smaller', style('ul ul li', 'font-size', '14.4px')], ['It is dim gray', style('ul ul li', 'color', 'dimgray')], ['The outer items are black', style('body > ul > li', 'color', 'black')], ['There are no classes', count('[class]', 0)]],
    }),
    task('expert', 'Pros and cons', {
      prompt: 'Two lists with their own markers:\n\n- the list with the class `pro` has the marker `"+ "`, and `seagreen` markers\n- the list with the class `con` has the marker `"- "`, and `firebrick` markers\n- in both lists, each item has `6px` of space below it, and the padding on the left is `20px`\n- all the markers are `bold`',
      starter: page('', '<h1>Should I get a goat?</h1>\n<ul class="pro">\n  <li>It mows the lawn</li>\n  <li>Fresh milk</li>\n</ul>\n<ul class="con">\n  <li>It eats the roses</li>\n  <li>I live on the fifth floor</li>\n</ul>'),
      hint: 'What both have in common goes into rules for `ul`, `li` and `li::marker`. The differences go into `.pro`, `.con`, `.pro li::marker` and `.con li::marker`.',
      solution: page('ul {\n  padding-left: 20px;\n}\n\nli {\n  margin-bottom: 6px;\n}\n\nli::marker {\n  font-weight: bold;\n}\n\n.pro {\n  list-style-type: "+ ";\n}\n\n.con {\n  list-style-type: "- ";\n}\n\n.pro li::marker {\n  color: seagreen;\n}\n\n.con li::marker {\n  color: firebrick;\n}', '<h1>Should I get a goat?</h1>\n<ul class="pro">\n  <li>It mows the lawn</li>\n  <li>Fresh milk</li>\n</ul>\n<ul class="con">\n  <li>It eats the roses</li>\n  <li>I live on the fifth floor</li>\n</ul>'),
      tests: [['The pros have a plus', style('.pro', 'list-style-type', '"+ "')], ['The cons have a minus', style('.con', 'list-style-type', '"- "')], ['The plus is sea green', codeHas('\\.pro[^{,]*::marker\\s*\\{[^}]*color\\s*:\\s*seagreen')], ['The minus is firebrick', codeHas('\\.con[^{,]*::marker\\s*\\{[^}]*color\\s*:\\s*firebrick')], ['The markers are bold', codeHas('::marker\\s*\\{[^}]*font-weight\\s*:\\s*(bold|700)')], ['6 pixels below each item', style('li', 'margin-bottom', '6px')], ['The padding on the left is 20 pixels', style('ul', 'padding-left', '20px')], ['The text is black', style('li', 'color', 'black')]],
    }),
    task('expert', 'A small dictionary', {
      prompt: 'Build a page for people who travel:\n\n- the main heading `Useful words`\n- a definition list with two pairs: `tak` means `thank you`, and `hej` means `hello`\n- the words are `bold` and `midnightblue`\n- their meaning has no margin on the left, `12px` below it, and is slanted\n- below that, the second-level heading `Practice` and a numbered list that counts **down**, with `Say it`, `Write it`, `Forget it`',
      hint: '`dt` for the words, `dd` for the meaning. Counting down is the attribute `reversed` in the `ol`.',
      solution: page('dt {\n  font-weight: bold;\n  color: midnightblue;\n}\n\ndd {\n  margin-left: 0;\n  margin-bottom: 12px;\n  font-style: italic;\n}', '<h1>Useful words</h1>\n<dl>\n  <dt>tak</dt>\n  <dd>thank you</dd>\n  <dt>hej</dt>\n  <dd>hello</dd>\n</dl>\n<h2>Practice</h2>\n<ol reversed>\n  <li>Say it</li>\n  <li>Write it</li>\n  <li>Forget it</li>\n</ol>'),
      tests: [['The heading is `Useful words`', text('h1', 'Useful words')], ['`tak` means `thank you`', text('dl > dt:first-of-type + dd', 'thank you')], ['The first word is `tak`', text('dt:first-of-type', 'tak')], ['The second word is `hej`', text('dt:last-of-type', 'hej')], ['It means `hello`', text('dt:last-of-type + dd', 'hello')], ['The words are bold', style('dt', 'font-weight', 'bold')], ['They are midnight blue', style('dt', 'color', 'midnightblue')], ['The meaning has no margin on the left', style('dd', 'margin-left', '0px')], ['12 pixels below it', style('dd', 'margin-bottom', '12px')], ['It is slanted', style('dd', 'font-style', 'italic')], ['The second heading is `Practice`', text('h2', 'Practice')], ['The list counts down', exists('ol[reversed]')], ['It has three items', count('ol > li', 3)], ['Everything is in the right order', order('h1', 'dl', 'h2', 'ol')]],
    }),
  ],
  questions: [
    mc('What is a marker?', ['The sign before an item of a list', 'A yellow line behind the text', 'The first word of a list', 'The end of a list'], 0, 'A dot, a number, or whatever you choose.'),
    mc('What does `list-style: none` do?', ['It takes the markers away', 'It hides the list', 'It puts the items in a row', 'It removes the last item'], 0, 'The space on the left stays, until you write `padding: 0`.', shows('<style>ul { list-style: none; }</style><ul><li>a</li></ul>', style('ul', 'list-style-type', 'none'))),
    mc('Which value gives I, II, III?', ['`upper-roman`', '`upper-alpha`', '`decimal`', '`square`'], 0, '`lower-roman` gives i, ii, iii.', shows('<style>ol { list-style-type: upper-roman; }</style><ol><li>a</li></ol>', style('ol', 'list-style-type', 'upper-roman'))),
    mc('How do you color only the numbers of a list?', ['`li::marker { color: red; }`', '`li { color: red; }`', '`ol { color: red; }`', '`li.number { color: red; }`'], 0, 'The two colons pick a part of the element.'),
    mc('What is a `dl` good for?', ['Pairs, such as a word and its meaning', 'Long texts', 'Pictures', 'Lists that are downloaded'], 0, 'It is a definition list.', shows('<dl><dt>a</dt><dd>b</dd></dl>', order('dt', 'dd'))),
    mc('Why is a website\'s menu usually an `ul`?', ['It is a list of links', 'Links work only in lists', 'It looks better without CSS', 'It is an old habit without a reason'], 0, 'A screen reader can then say: "List with five items".'),
    mc('Where do the markers stand?', ['In the padding on the left of the list', 'In the margin of the page', 'In the text of the item', 'In the border'], 0, 'If you take the padding away, they fall off the edge.', shows('<ul><li>a</li></ul>', style('ul', 'padding-left', '40px'))),
    mc('What does `<ol start="10">` do?', ['The first number is 10', 'The list has 10 items', 'The list appears after 10 seconds', 'Every number is 10'], 0, 'After that it goes on with 11.', shows('<ol start="10"><li>a</li></ol>', attribute('ol', 'start', '10'))),
    qShort('In a definition list, which element holds the word that is explained? Write only its name.', 'dt', '`dt` is the term, `dd` its description.'),
  ],
})
