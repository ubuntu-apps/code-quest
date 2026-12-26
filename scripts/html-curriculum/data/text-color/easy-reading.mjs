// Text and color: Easy to read. line-height, line length, alignment, letter-spacing and long words.
import { code, codeHas, count, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const TALE = '<h1>The well</h1>\n<p>Every morning the old man walked to the well, and every morning the well was a little deeper. He told nobody about it, because nobody asked.</p>\n<p>One day a child asked. So he took the child by the hand, and they went to look together.</p>'

export default makeTopic({
  id: 'easy_reading',
  title: 'Easy to read',
  paragraphs: [
    'Good text is more than a nice font. Three things decide if people read on: the space between the lines, the length of the lines, and a calm left edge.',
    `**The space between the lines** is \`line-height\`. The number has no unit. It means "times the text size":\n\n${code('<style>', '  p {', '    line-height: 1.6;', '  }', '</style>', '', '<p>Our eyes jump from the end of one line to the start of the next. If the lines are too close, they land on the wrong one.</p>')}`,
    'Between `1.5` and `1.7` is good for normal text. Large headings need less, about `1.2`.',
    `**The length of a line** should be about 60 characters. There is a unit for that: \`1ch\` is as wide as the digit 0. On a phone the lines are short anyway:\n\n${code('<style>', '  .story {', '    max-width: 60ch;', '  }', '</style>', '', '<div class="story">', '  <p>On a wide screen I stop here, even though there would be a lot more room on the right side of the page.</p>', '</div>')}`,
    '**The edge.** `text-align` can be `left`, `center`, `right` or `justify`. Centered text is fine for a title or a short line. For longer text, the eye needs a straight left edge. `justify` makes both edges straight, but on a phone it tears holes between the words.',
    '`letter-spacing` puts space between the letters. It helps with short words in capitals. For normal text, leave it alone.',
    `And one trap: a very long word, such as an email address, doesn't break. On a phone it sticks out at the side. \`overflow-wrap: break-word\` lets it break when there is no other way:\n\n${code('<style>', '  p {', '    overflow-wrap: break-word;', '  }', '</style>', '', '<p>Donaudampfschifffahrtsgesellschaftskapitaenswitwe</p>')}`,
  ],
  sandboxCode: page('.story {\n  max-width: 60ch;\n  line-height: 1.6;\n}', `<div class="story">\n${TALE.split('\n').map((line) => `  ${line}`).join('\n')}\n</div>`),
  sandboxSnippets: [
    snippet('Too tight, good, too wide', page('.a {\n  line-height: 1;\n}\n\n.b {\n  line-height: 1.6;\n}\n\n.c {\n  line-height: 2.6;\n}', '<p class="a">This text has no air between its lines, and that makes it hard to read for long.</p>\n<p class="b">This text has enough air between its lines, so that your eyes find the next one.</p>\n<p class="c">These lines have so much air that they fall apart, and the text is no text anymore.</p>')),
    snippet('Capitals with space', page('.label {\n  letter-spacing: 3px;\n}', '<p>CHAPTER ONE</p>\n<p class="label">CHAPTER ONE</p>')),
    snippet('Justify', page('p {\n  text-align: justify;\n}', '<p>Both edges are straight, but extraordinarily uncomfortable holes appear between unfortunate neighbors.</p>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/line-height', 'MDN: line-height'),
  challenges: [
    task('easy', 'Some air', {
      prompt: 'Give the paragraphs a line height of `1.6`.',
      starter: page('p {\n  \n}', TALE),
      hint: 'The property is `line-height`, and the number has no unit.',
      solution: page('p {\n  line-height: 1.6;\n}', TALE),
      tests: [['The lines have more air', style('p', 'line-height', '1.6')], ['There are still two paragraphs', count('p', 2)]],
    }),
    task('easy', 'Back to the left', {
      prompt: 'Somebody centered everything. Only the heading should be centered. The paragraphs start on the left again.',
      starter: page('body {\n  text-align: center;\n}', TALE),
      hint: 'Change the selector from the page to the heading.',
      solution: page('h1 {\n  text-align: center;\n}', TALE),
      tests: [['The heading is centered', style('h1', 'text-align', 'center')], ['The paragraphs start on the left', codeHas('^(?![\\s\\S]*body\\s*\\{[^}]*center)[\\s\\S]*center|p\\s*\\{[^}]*text-align\\s*:\\s*(left|start)')], ['There are still two paragraphs', count('p', 2)]],
    }),
    task('easy', 'Signed on the right', {
      prompt: 'In a letter, the name often stands on the right. Align the class `name` there.',
      starter: page('', '<p>See you on Sunday, and bring the dog.</p>\n<p class="name">Aunt Vera</p>'),
      hint: '`text-align` with the value `right`.',
      solution: page('.name {\n  text-align: right;\n}', '<p>See you on Sunday, and bring the dog.</p>\n<p class="name">Aunt Vera</p>'),
      tests: [['The name stands on the right', style('.name', 'text-align', 'right')], ['The other paragraph doesn\'t', style('p:first-of-type', 'text-align', 'start')]],
    }),
    task('medium', 'Not too long', {
      prompt: 'On a computer, the lines run across the whole screen. Let the story be at most `50ch` wide, with a line height of `1.7`.',
      starter: page('.story {\n  \n}', `<div class="story">\n${TALE.split('\n').map((line) => `  ${line}`).join('\n')}\n</div>`),
      hint: '`max-width` with the unit `ch`.',
      solution: page('.story {\n  max-width: 50ch;\n  line-height: 1.7;\n}', `<div class="story">\n${TALE.split('\n').map((line) => `  ${line}`).join('\n')}\n</div>`),
      tests: [['The story is at most `50ch` wide', style('.story', 'max-width', '50ch')], ['The line height is `1.7`', style('.story', 'line-height', '1.7')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('medium', 'The long word', {
      prompt: 'This email address sticks out on a phone. Let it break when there is no room.',
      starter: page('', '<h1>Join us</h1>\n<p>walkingwithdogsandtheirpeopleonsundays@example.com</p>'),
      hint: 'The property is `overflow-wrap`.',
      solution: page('p {\n  overflow-wrap: break-word;\n}', '<h1>Join us</h1>\n<p>walkingwithdogsandtheirpeopleonsundays@example.com</p>'),
      tests: [['Nothing sticks out on a phone', fits(PHONE)], ['The address is complete', text('p', 'walkingwithdogsandtheirpeopleonsundays@example.com')], ['The letters are as big as before', style('p', 'font-size', '16px')]],
    }),
    task('medium', 'A label', {
      prompt: 'The word `CHAPTER 3` stands above the title. Give it `2px` of space between the letters, a size of `0.75rem` and the color `gray`.',
      starter: page('', '<p class="label">CHAPTER 3</p>\n<h1>The storm</h1>'),
      hint: 'The space is `letter-spacing`.',
      solution: page('.label {\n  letter-spacing: 2px;\n  font-size: 0.75rem;\n  color: gray;\n}', '<p class="label">CHAPTER 3</p>\n<h1>The storm</h1>'),
      tests: [['2 pixels between the letters', style('.label', 'letter-spacing', '2px')], ['It is 12 pixels big', style('.label', 'font-size', '12px')], ['It is gray', style('.label', 'color', 'gray')], ['The title has normal spaces', style('h1', 'letter-spacing', 'normal')]],
    }),
    task('hard', 'Title and text', {
      prompt: 'This title takes two lines on a phone, and they are too far apart, because it got the line height of the text. Give the page a line height of `1.6`, and the title one of `1.2`.\n\nA line height with a unit is passed on as a fixed size, so don\'t use one.',
      starter: page('body {\n  line-height: 26px;\n}\n\nh1 {\n  font-size: 2.5rem;\n}', '<h1>How to teach a cat to come when you call</h1>\n<p>You can\'t. But you can learn to call when it is coming anyway.</p>'),
      hint: 'Change the value in the rule for `body`, and add a line to the one for `h1`.',
      solution: page('body {\n  line-height: 1.6;\n}\n\nh1 {\n  font-size: 2.5rem;\n  line-height: 1.2;\n}', '<h1>How to teach a cat to come when you call</h1>\n<p>You can\'t. But you can learn to call when it is coming anyway.</p>'),
      tests: [['The text has a line height of `1.6`', style('p', 'line-height', '1.6')], ['The title has one of `1.2`', style('h1', 'line-height', '1.2')], ['The title is still 40 pixels big', style('h1', 'font-size', '40px')], ['No line height has a unit', codeHas('^(?![\\s\\S]*line-height\\s*:\\s*[\\d.]+[a-z%])')]],
    }),
    task('hard', 'Like in a novel', {
      prompt: 'In printed books, there is no space between the paragraphs. Instead, the first line is moved to the right.\n\nTake the margins away, and give the paragraphs a `text-indent` of `1.5em`. But the **first** paragraph after the heading starts at the edge.',
      starter: page('', TALE),
      hint: 'The first paragraph is not `:first-child`, because the heading comes before it. `h1 + p` picks the paragraph right after a heading.',
      solution: page('p {\n  margin: 0;\n  text-indent: 1.5em;\n}\n\nh1 + p {\n  text-indent: 0;\n}', TALE),
      tests: [['The paragraphs have no margin', style('p', 'margin', '0px')], ['The second one is moved to the right', style('p:last-child', 'text-indent', '24px')], ['The first one starts at the edge', style('h1 + p', 'text-indent', '0px')], ['The paragraphs have no classes', count('p[class]', 0)]],
    }),
    task('expert', 'An article', {
      prompt: 'Make this article a pleasure to read:\n\n- `.article`: at most `60ch` wide, in the middle, a line height of `1.6`, and long words may break\n- the title: `2.25rem` big, with a line height of `1.2`\n- `.intro`: `1.25rem` big\n- `.by`: `0.875rem`, on the right',
      starter: page('', '<div class="article">\n  <h1>Slow bread</h1>\n  <p class="intro">Good things take time, and bread takes a night.</p>\n  <p>Mix flour, water and salt. Then go to bed. The dough does the rest while you sleep. Questions? breadthattakesitstimeandtastesbetterforit@example.com.</p>\n  <p class="by">Ana Lopez</p>\n</div>'),
      hint: '`margin: 0 auto;` for the middle, and `overflow-wrap: break-word;` for the address.',
      solution: page('.article {\n  max-width: 60ch;\n  margin: 0 auto;\n  line-height: 1.6;\n  overflow-wrap: break-word;\n}\n\nh1 {\n  font-size: 2.25rem;\n  line-height: 1.2;\n}\n\n.intro {\n  font-size: 1.25rem;\n}\n\n.by {\n  font-size: 0.875rem;\n  text-align: right;\n}', '<div class="article">\n  <h1>Slow bread</h1>\n  <p class="intro">Good things take time, and bread takes a night.</p>\n  <p>Mix flour, water and salt. Then go to bed. The dough does the rest while you sleep. Questions? breadthattakesitstimeandtastesbetterforit@example.com.</p>\n  <p class="by">Ana Lopez</p>\n</div>'),
      tests: [['The article is at most `60ch` wide', style('.article', 'max-width', '60ch')], ['It is in the middle', codeHas('margin[^;}]*auto')], ['Its text has a line height of `1.6`', style('.article p', 'line-height', '1.6')], ['Long words may break', style('.article', 'overflow-wrap', 'break-word')], ['The title is 36 pixels big', style('h1', 'font-size', '36px')], ['It has a line height of `1.2`', style('h1', 'line-height', '1.2')], ['The intro is 20 pixels big', style('.intro', 'font-size', '20px')], ['The author is 14 pixels big', style('.by', 'font-size', '14px')], ['The author stands on the right', style('.by', 'text-align', 'right')], ['Nothing sticks out on a phone', fits(PHONE)]],
    }),
    task('expert', 'What went wrong?', {
      prompt: 'Nobody reads this page to the end. Repair it, by changing only the four values:\n\n- the text starts on the left\n- the lines have a height of `1.6`\n- the letters have normal spaces between them (`normal`)\n- the lines are at most `55ch` long',
      starter: page('.text {\n  text-align: justify;\n  line-height: 0.9;\n  letter-spacing: 4px;\n  max-width: 100%;\n}', '<div class="text">\n  <h1>Terms of use</h1>\n  <p>You may borrow the ladder for a week. Please bring it back clean, in one piece, and with all of its steps.</p>\n</div>'),
      hint: '`left`, `1.6`, `normal` and `55ch`.',
      solution: page('.text {\n  text-align: left;\n  line-height: 1.6;\n  letter-spacing: normal;\n  max-width: 55ch;\n}', '<div class="text">\n  <h1>Terms of use</h1>\n  <p>You may borrow the ladder for a week. Please bring it back clean, in one piece, and with all of its steps.</p>\n</div>'),
      tests: [['The text starts on the left', codeHas('text-align\\s*:\\s*(left|start)')], ['The line height is `1.6`', style('.text p', 'line-height', '1.6')], ['The letters have normal spaces', style('.text p', 'letter-spacing', 'normal')], ['The lines are at most `55ch` long', style('.text', 'max-width', '55ch')]],
    }),
  ],
  questions: [
    mc('Which `line-height` is good for normal text?', ['`1.6`', '`0.8`', '`3`', '`16`'], 0, 'Between 1.5 and 1.7 times the text size is easy to read.'),
    mc('Your text is 20 pixels big, with `line-height: 1.5`. How high is a line?', ['30 pixels', '1.5 pixels', '21.5 pixels', '35 pixels'], 0, '20 times 1.5.', shows('<style>p { font-size: 20px; line-height: 1.5; }</style><p>a</p>', style('p', 'line-height', '30px'))),
    mc('How long should the lines of a story be?', ['About 60 characters', 'As long as the screen', 'About 10 characters', 'Exactly 1000 pixels'], 0, 'If they are much longer, the eye loses its way back.'),
    mc('What is `1ch`?', ['The width of the digit 0', 'The height of a line', 'One centimeter', 'One chapter'], 0, 'So `60ch` is about 60 characters.'),
    mc('Where is centered text a good idea?', ['In a title or a short line', 'In a long article', 'In every paragraph', 'In a list of 50 items'], 0, 'Longer text needs a straight left edge.'),
    mc('Why does a very long word stick out on a phone?', ['It has no space where the line could break', 'Long words are always larger', 'Phones don\'t know long words', 'Its letters are bold'], 0, 'A line breaks between words. `overflow-wrap: break-word` helps when there is only one word.'),
    mc('What does `h1 + p` pick?', ['The paragraph right after an `h1`', 'Every `h1` and every `p`', 'Every `p` inside an `h1`', 'The `h1` before a `p`'], 0, 'The plus stands for "comes directly after".', shows('<style>h1 + p { color: red; }</style><h1>a</h1><p>b</p><p>c</p>', style('p:last-child', 'color', 'black'))),
    mc('What does `text-align: justify` do?', ['It makes both edges of the text straight', 'It puts the text in the middle', 'It makes the text bold', 'It checks the spelling'], 0, 'The spaces between the words get wider for that.'),
    qShort('Which property sets the height of the lines?', 'line-height', 'For example `line-height: 1.6;`'),
  ],
})
