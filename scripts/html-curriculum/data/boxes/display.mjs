// Boxes: Block or inline. display, inline-block, none, and why padding on a link looks strange.
import { code, codeHasNot, column, count, exists, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const LINKS = '<a href="#">Home</a>\n<a href="#">Shop</a>\n<a href="#">Help</a>'

export default makeTopic({
  id: 'display',
  title: 'Block or inline',
  paragraphs: [
    'Why does every paragraph start on a new line, but a link doesn\'t? Because there are two families of elements, and the property `display` decides which one an element belongs to.',
    '**block:** starts on a new line, takes the whole width, and respects every size. `div`, `p`, `h1` and `ul` are like this.',
    '**inline:** flows with the text, like a word. `a`, `span`, `strong` and `em` are like this. They ignore `width` and `height`. A padding at the top and bottom is painted, but it gets no room, so it lies over the lines around it:',
    code('<style>', '  a {', '    background-color: gold;', '    padding: 12px;', '  }', '</style>', '', '<p>These words stand in the line above.<br>', 'Here is <a href="#">my button</a>, and it covers them.<br>', 'These words stand in the line below.</p>'),
    `**inline-block** is the best of both: it stands in the line, but it is a real box inside. That is the right choice for a button:\n\n${code('<style>', '  a {', '    display: inline-block;', '    background-color: gold;', '    padding: 12px;', '    width: 90px;', '  }', '</style>', '', '<p>Now it has room: <a href="#">my button</a></p>')}`,
    'You can turn any element into any kind. A link with `display: block` fills the whole row, and everywhere in it can be clicked. That is good for menus on a phone.',
    '**none** takes an element away completely, as if it weren\'t there. `visibility: hidden` makes it invisible, but its place stays empty.',
    'One more secret: a line break in the HTML between two `inline-block` elements is a space, so there is a small gap between them. In a `flex` row there isn\'t.',
  ],
  sandboxCode: page('a {\n  display: inline-block;\n  background-color: gold;\n  padding: 12px;\n}', LINKS),
  sandboxSnippets: [
    snippet('Who takes the whole width?', page('* {\n  outline: 1px solid tomato;\n}', '<h2>A heading</h2>\n<p>A paragraph with <strong>strong</strong> words and <a href="#">a link</a>.</p>')),
    snippet('Gone, or only invisible?', page('.a {\n  visibility: hidden;\n}\n\n.b {\n  display: none;\n}', '<p>One</p>\n<p class="a">Invisible</p>\n<p>Two</p>\n<p class="b">Gone</p>\n<p>Three</p>')),
    snippet('A menu for thumbs', page('a {\n  display: block;\n  padding: 14px;\n  border-bottom: 1px solid lightgray;\n}', LINKS)),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/display', 'MDN: display'),
  challenges: [
    task('easy', 'A real button', {
      prompt: 'The link should be `140px` wide, but it ignores that. Add the line that makes it a box within the text.',
      starter: page('.button {\n  background-color: gold;\n  width: 140px;\n  padding: 10px;\n  text-align: center;\n}', '<p>Ready? <a class="button" href="#">Start</a></p>'),
      hint: 'The value of `display` is `inline-block`.',
      solution: page('.button {\n  background-color: gold;\n  width: 140px;\n  padding: 10px;\n  text-align: center;\n  display: inline-block;\n}', '<p>Ready? <a class="button" href="#">Start</a></p>'),
      tests: [['It is a box in the line', style('.button', 'display', 'inline-block')], ['It is 140 pixels wide', style('.button', 'width', '140px')]],
    }),
    task('easy', 'Below each other', {
      prompt: 'Turn these links into a menu for a phone: each stands on its own line and fills the whole row, with a padding of `12px`.',
      starter: page('a {\n  background-color: aliceblue;\n}', LINKS),
      hint: '`display: block;`',
      solution: page('a {\n  background-color: aliceblue;\n  display: block;\n  padding: 12px;\n}', LINKS),
      tests: [['The links are blocks', style('a', 'display', 'block')], ['They stand below each other', column('a')], ['Their padding is 12 pixels', style('a', 'padding', '12px')]],
    }),
    task('easy', 'Gone', {
      prompt: 'The second offer is over. Take the class `over` off the page completely, without an empty place.',
      starter: page('.offer {\n  background-color: lightyellow;\n  padding: 10px;\n  margin-bottom: 8px;\n}', '<div class="offer">Two for one</div>\n<div class="offer over">Free pumpkins</div>\n<div class="offer">Half price on Mondays</div>'),
      hint: 'The value is `none`.',
      solution: page('.offer {\n  background-color: lightyellow;\n  padding: 10px;\n  margin-bottom: 8px;\n}\n\n.over {\n  display: none;\n}', '<div class="offer">Two for one</div>\n<div class="offer over">Free pumpkins</div>\n<div class="offer">Half price on Mondays</div>'),
      tests: [['The second offer is gone', style('.over', 'display', 'none')], ['The others are still there', style('.offer:not(.over)', 'display', 'block')], ['The HTML is the same', count('.offer', 3)]],
    }),
    task('medium', 'Pills in the text', {
      prompt: 'The keys in this sentence should look like real keys: a border of `1px solid gray`, corners of `4px`, and a padding of `4px 8px` that also gets its **room**.',
      starter: page('', '<p>Press <span class="key">Ctrl</span> and <span class="key">Z</span> to undo your last step. Do it again to undo the one before, and so on, until you are back where you began.</p>'),
      hint: 'A `span` is inline. For the padding to get room it must be `inline-block`.',
      solution: page('.key {\n  display: inline-block;\n  border: 1px solid gray;\n  border-radius: 4px;\n  padding: 4px 8px;\n}', '<p>Press <span class="key">Ctrl</span> and <span class="key">Z</span> to undo your last step. Do it again to undo the one before, and so on, until you are back where you began.</p>'),
      tests: [['The keys are boxes in the line', style('.key', 'display', 'inline-block')], ['They have a border', style('.key', 'border', '1px solid gray')], ['Their corners are round', style('.key', 'border-radius', '4px')], ['Their padding is right', style('.key', 'padding', '4px 8px')], ['The sentence begins as before', text('.key:first-child', 'Ctrl')]],
    }),
    task('medium', 'Its place stays', {
      prompt: 'In this game, the card in the middle hasn\'t been turned over yet. Make its text invisible, but its place must stay. The other cards must not move.',
      starter: page('.card {\n  display: inline-block;\n  width: 80px;\n  padding: 20px 0;\n  background-color: plum;\n  text-align: center;\n}', '<div class="card">Fox</div>\n<div class="card secret">Owl</div>\n<div class="card">Bear</div>'),
      hint: 'Not `display: none`, but `visibility`.',
      solution: page('.card {\n  display: inline-block;\n  width: 80px;\n  padding: 20px 0;\n  background-color: plum;\n  text-align: center;\n}\n\n.secret {\n  visibility: hidden;\n}', '<div class="card">Fox</div>\n<div class="card secret">Owl</div>\n<div class="card">Bear</div>'),
      tests: [['The card is invisible', style('.secret', 'visibility', 'hidden')], ['Its place is still there', style('.secret', 'display', 'inline-block')], ['The others can be seen', style('.card:not(.secret)', 'visibility', 'visible')], ['The three stand in a row', row('.card')]],
    }),
    task('medium', 'Words on lines', {
      prompt: 'The street, the town and the country stand in one line, because `span` is inline. Put each on its own line. Don\'t change the HTML.',
      starter: page('', '<p class="address">\n  <span>12 Mill Road</span>\n  <span>Easton</span>\n  <span>Ireland</span>\n</p>'),
      hint: 'The rule is for `.address span`.',
      solution: page('.address span {\n  display: block;\n}', '<p class="address">\n  <span>12 Mill Road</span>\n  <span>Easton</span>\n  <span>Ireland</span>\n</p>'),
      tests: [['The parts stand below each other', column('.address span')], ['Each is a block', style('.address span', 'display', 'block')], ['The HTML is the same', count('p > span', 3)], ['There are no line breaks', count('br', 0)]],
    }),
    task('hard', 'Four small boxes', {
      prompt: 'Without `flex`: make the four numbers stand side by side as boxes, `50px` wide and `50px` high, `navy` with `white` text that is centered. A `line-height` of `50px` puts one line of text in the middle of the height.\n\nThey may have the small gap between them that the line breaks make.',
      starter: page('', '<div class="code">\n  <span>7</span>\n  <span>1</span>\n  <span>9</span>\n  <span>4</span>\n</div>'),
      hint: '`span` ignores a width until it is `inline-block`.',
      solution: page('.code span {\n  display: inline-block;\n  width: 50px;\n  height: 50px;\n  line-height: 50px;\n  text-align: center;\n  background-color: navy;\n  color: white;\n}', '<div class="code">\n  <span>7</span>\n  <span>1</span>\n  <span>9</span>\n  <span>4</span>\n</div>'),
      tests: [['They stand side by side', row('.code span')], ['On a phone, too', row('.code span', PHONE)], ['Each is 50 pixels wide', style('.code span', 'width', '50px')], ['Each is 50 pixels high', style('.code span', 'height', '50px')], ['The numbers are in the middle', style('.code span', 'text-align', 'center')], ['The height of the line is 50 pixels', style('.code span', 'line-height', '50px')], ['They are navy', style('.code span', 'background-color', 'navy')], ['There is no `flex`', codeHasNot('flex|grid|float')]],
    }),
    task('hard', 'The whole card is a link', {
      prompt: 'Only the words can be clicked here, but the whole card should be a link. Take the `div` out, and turn the link itself into the card.\n\nThe link gets the class `card`, and in it stand the two `span` elements, each on its own line. The rule for `.card` needs one more line, and the rule for the `span` elements is new. The link has no line below its text.',
      starter: page('.card {\n  background-color: honeydew;\n  border: 1px solid seagreen;\n  padding: 16px;\n}', '<div class="card">\n  <a href="#">\n    <span>Hut 7</span>\n    <span>Sleeps four, and one dog</span>\n  </a>\n</div>'),
      hint: 'In the HTML it is `<a class="card" href="#">` with the two `span` elements. A link is inline, so both it and the `span` elements need `display: block`.',
      solution: page('.card {\n  display: block;\n  background-color: honeydew;\n  border: 1px solid seagreen;\n  padding: 16px;\n  text-decoration: none;\n}\n\n.card span {\n  display: block;\n}', '<a class="card" href="#">\n  <span>Hut 7</span>\n  <span>Sleeps four, and one dog</span>\n</a>'),
      tests: [['The link is the card', exists('a.card[href]')], ['There is no `div` anymore', count('div', 0)], ['The card is a block', style('.card', 'display', 'block')], ['It still has its padding', style('.card', 'padding', '16px')], ['The two texts stand below each other', column('.card > span')], ['The link has no line', style('.card', 'text-decoration-line', 'none')], ['The first text is still there', text('.card > span', 'Hut 7')]],
    }),
    task('expert', 'Phone and computer', {
      prompt: 'This page has two menus: `.small` for the phone, and `.large` for the computer. The rule in `@media (min-width: 600px) { … }` counts only when the page is at least 600 pixels wide. You will learn more about it later.\n\n- on a phone, only `.small` can be seen\n- on a computer, only `.large` can be seen\n- the links in `.small` are blocks with a padding of `12px`, those in `.large` are `inline-block` with `8px 16px`',
      starter: page('.large {\n  \n}\n\n@media (min-width: 600px) {\n  .small {\n    \n  }\n\n  .large {\n    \n  }\n}', '<div class="small">\n  <a href="#">Rooms</a>\n  <a href="#">Prices</a>\n</div>\n<div class="large">\n  <a href="#">Rooms</a>\n  <a href="#">Prices</a>\n</div>'),
      hint: 'Outside of `@media`, `.large` is `none`. Inside, `.small` is `none` and `.large` is `block` again.',
      solution: page('.small a {\n  display: block;\n  padding: 12px;\n}\n\n.large {\n  display: none;\n}\n\n.large a {\n  display: inline-block;\n  padding: 8px 16px;\n}\n\n@media (min-width: 600px) {\n  .small {\n    display: none;\n  }\n\n  .large {\n    display: block;\n  }\n}', '<div class="small">\n  <a href="#">Rooms</a>\n  <a href="#">Prices</a>\n</div>\n<div class="large">\n  <a href="#">Rooms</a>\n  <a href="#">Prices</a>\n</div>'),
      tests: [['On a phone you see the small menu', style('.small', 'display', 'block', PHONE)], ['And not the large one', style('.large', 'display', 'none', PHONE)], ['On a computer you see the large menu', style('.large', 'display', 'block')], ['And not the small one', style('.small', 'display', 'none')], ['The links in the small menu are blocks', style('.small a', 'display', 'block', PHONE)], ['Their padding is 12 pixels', style('.small a', 'padding', '12px', PHONE)], ['The links in the large one are boxes in a line', style('.large a', 'display', 'inline-block')], ['Their padding is right', style('.large a', 'padding', '8px 16px')]],
    }),
    task('expert', 'A calendar page', {
      prompt: 'Build a small calendar page inside the text, with only `span` elements:\n\n- `.date` is a box in the line, `80px` wide, with a border of `2px solid firebrick`, corners of `8px`, and centered text\n- `.month` is a block with the background `firebrick`, `white` text and a padding of `4px`\n- `.day` is a block, `2rem` big',
      starter: page('', '<p>See you on\n  <span class="date">\n    <span class="month">May</span>\n    <span class="day">17</span>\n  </span>\n  at the lake!</p>'),
      hint: 'The outer one is `inline-block`, and the two inner ones are `block`.',
      solution: page('.date {\n  display: inline-block;\n  width: 80px;\n  border: 2px solid firebrick;\n  border-radius: 8px;\n  text-align: center;\n}\n\n.month {\n  display: block;\n  background-color: firebrick;\n  color: white;\n  padding: 4px;\n}\n\n.day {\n  display: block;\n  font-size: 2rem;\n}', '<p>See you on\n  <span class="date">\n    <span class="month">May</span>\n    <span class="day">17</span>\n  </span>\n  at the lake!</p>'),
      tests: [['The page stands in the line', style('.date', 'display', 'inline-block')], ['It is 80 pixels wide', style('.date', 'width', '80px')], ['It has a border', style('.date', 'border', '2px solid firebrick')], ['Its corners are round', style('.date', 'border-radius', '8px')], ['Its text is centered', style('.date', 'text-align', 'center')], ['The day stands below the month', column('.month, .day')], ['The month is firebrick', style('.month', 'background-color', 'firebrick')], ['With white text', style('.month', 'color', 'white')], ['And a padding of 4 pixels', style('.month', 'padding', '4px')], ['The day is 32 pixels big', style('.day', 'font-size', '32px')], ['There are still three `span` elements', count('p span', 3)]],
    }),
  ],
  questions: [
    mc('Which of these elements starts on a new line?', ['`p`', '`a`', '`span`', '`strong`'], 0, 'A paragraph is a block. The others flow with the text.', shows('<p>a</p>', style('p', 'display', 'block'))),
    mc('Why does a `span` ignore `width: 200px`?', ['It is inline', 'It has no class', 'It is empty', '200 pixels are too much'], 0, 'With `inline-block` or `block`, the width counts.', shows('<span>a</span>', style('span', 'display', 'inline'))),
    mc('What is special about `inline-block`?', ['It stands in the line, but it has real sizes', 'It always takes the whole width', 'It is invisible', 'It works only for pictures'], 0, 'That is why it is so good for buttons.'),
    mc('What is the difference between `display: none` and `visibility: hidden`?', ['With `hidden`, the place stays empty', 'With `none`, the place stays empty', 'There is none', '`hidden` works only for text'], 0, 'With `none`, everything moves up as if the element weren\'t there.'),
    mc('Why is `display: block` good for the links in a phone menu?', ['The whole row can be touched', 'The links get shorter', 'The links get blue', 'The page needs less memory'], 0, 'A thumb hits a row more easily than a word.'),
    mc('Two `inline-block` boxes on two lines of HTML have a small gap. Where does it come from?', ['The line break counts as a space', 'Boxes always have a margin', 'It is a mistake of the browser', 'From the border'], 0, 'It is as wide as a space between two words.'),
    mc('Can a link be a block?', ['Yes, `display` can change any element', 'No, links are always inline', 'Only if it has no text', 'Only in a list'], 0, 'What an element **means** stays the same: it is still a link.', shows('<style>a { display: block; }</style><a href="b">c</a>', style('a', 'display', 'block'))),
    mc('A link in a text has `padding: 20px`, but is still inline. What happens above and below it?', ['The padding lies over the other lines', 'The lines move apart', 'The padding is ignored on all sides', 'The link gets its own line'], 0, 'It is painted, but it gets no room.'),
    qShort('Which value of `display` takes an element off the page?', 'none', '`display: none;`', shows('<style>p { display: none; }</style><p>a</p>', style('p', 'display', 'none'))),
  ],
})
