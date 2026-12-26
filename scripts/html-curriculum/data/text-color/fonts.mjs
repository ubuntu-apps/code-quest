// Text and color: Fonts. font-family, fallbacks, font families and inheriting.
import { code, codeHas, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const STORY = '<h1>The last ferry</h1>\n<p>It left at nine, with nobody on board.</p>'
const HELP = '<h2>Leave the program</h2>\n<p class="keys">Ctrl + Q</p>\n<p>Your work is saved.</p>'

export default makeTopic({
  id: 'fonts',
  title: 'Fonts',
  paragraphs: [
    'A **font** is a set of letters with one look. Without CSS, most browsers show every page in the same old one. `font-family` picks another:',
    code('<style>', '  body {', '    font-family: Verdana, sans-serif;', '  }', '</style>', '', '<h1>Hello</h1>', '<p>I look different now.</p>'),
    'Why two names? A font only works if it is on the **reader\'s** computer or phone. So you write a list: the browser takes the first one that it finds. The last name is always a general one, which every device has.',
    `There are three general ones that you will need:\n\n${code('<p style="font-family: serif">serif: with small feet, like a printed book</p>', '<p style="font-family: sans-serif">sans-serif: without them, clear on screens</p>', '<p style="font-family: monospace">monospace: every letter is equally wide</p>')}`,
    'These lines have their CSS in an attribute called `style`. That is handy for a quick test, but on a real page a rule is better.',
    `Fonts that nearly everyone has are Arial, Verdana, Georgia, Times New Roman and Courier New. If a name has a space in it, put it in quotes:\n\n${code('<style>', '  .code {', '    font-family: "Courier New", monospace;', '  }', '</style>', '', '<p class="code">print("Hi")</p>')}`,
    '`system-ui` is the font that the device uses itself. With it, a page feels at home on every phone.',
    'The font is passed on to everything inside, so one rule for `body` is enough for the page. Only buttons and text fields keep their own font. `font-family: inherit` tells them to take the one around them.',
    'Two fonts are plenty for a page: one for the headings, one for the text.',
  ],
  sandboxCode: page('body {\n  font-family: Verdana, sans-serif;\n}\n\nh1 {\n  font-family: Georgia, serif;\n}', STORY),
  sandboxSnippets: [
    snippet('Five fonts', '<p style="font-family: Arial, sans-serif">Arial</p>\n<p style="font-family: Verdana, sans-serif">Verdana</p>\n<p style="font-family: Georgia, serif">Georgia</p>\n<p style="font-family: \'Times New Roman\', serif">Times New Roman</p>\n<p style="font-family: \'Courier New\', monospace">Courier New</p>'),
    snippet('The device\'s own font', page('body {\n  font-family: system-ui, sans-serif;\n}', STORY)),
    snippet('A stubborn button', page('body {\n  font-family: Georgia, serif;\n}\n\n.good {\n  font-family: inherit;\n}', '<p>The text is in Georgia.</p>\n<button>I am not.</button>\n<button class="good">I am.</button>')),
  ],
  readMore: MDN('Learn_web_development/Core/Text_styling/Fundamentals', 'MDN: Fundamental text and font styling'),
  challenges: [
    task('easy', 'Like a book', {
      prompt: 'Show the whole page in `Georgia`, or in any other `serif` font if the device doesn\'t have it.',
      starter: page('body {\n  \n}', STORY),
      hint: '`font-family:`, then the two names with a comma between them.',
      solution: page('body {\n  font-family: Georgia, serif;\n}', STORY),
      tests: [['The page is in Georgia, or another serif font', style('body', 'font-family', 'Georgia, serif')], ['The paragraph, too', style('p', 'font-family', 'Georgia, serif')], ['The text is still there', text('h1', 'The last ferry')]],
    }),
    task('easy', 'Like a machine', {
      prompt: 'On help pages, keys are often shown in letters of equal width. Give the class `keys` the font `monospace`. The rest stays as it is.',
      starter: page('', HELP),
      hint: 'A rule for `.keys`. A general font alone is fine.',
      solution: page('.keys {\n  font-family: monospace;\n}', HELP),
      tests: [['The keys are in monospace', style('.keys', 'font-family', 'monospace')], ['The last paragraph isn\'t', style('p:last-child', 'font-family', 'initial')], ['The text is still there', text('.keys', 'Ctrl + Q')]],
    }),
    task('easy', 'The other way round', {
      prompt: 'The author wants `Verdana`, but the browser never gets to it: it finds the first name every time. Turn the list around.',
      starter: page('body {\n  font-family: sans-serif, Verdana;\n}', STORY),
      hint: 'The general name always comes last.',
      solution: page('body {\n  font-family: Verdana, sans-serif;\n}', STORY),
      tests: [['Verdana comes first, then `sans-serif`', style('body', 'font-family', 'Verdana, sans-serif')]],
    }),
    task('medium', 'Two fonts', {
      prompt: 'Give the page `Arial` with `sans-serif` as a fallback, and the heading `Georgia` with `serif`.',
      starter: page('', STORY),
      hint: 'One rule for `body` and one for `h1`.',
      solution: page('body {\n  font-family: Arial, sans-serif;\n}\n\nh1 {\n  font-family: Georgia, serif;\n}', STORY),
      tests: [['The paragraph is in Arial', style('p', 'font-family', 'Arial, sans-serif')], ['It gets the font from the page', style('body', 'font-family', 'Arial, sans-serif')], ['The heading is in Georgia', style('h1', 'font-family', 'Georgia, serif')]],
    }),
    task('medium', 'A name with a space', {
      prompt: 'This line looks right, but the browser reads all three words as **one** name and finds no such font. The keys should be in `Courier New`, or else in `monospace`.',
      starter: page('.keys {\n  font-family: Courier New monospace;\n}', HELP),
      hint: 'Two things are missing: quotes around the name with the space, and a comma.',
      solution: page('.keys {\n  font-family: "Courier New", monospace;\n}', HELP),
      tests: [['The font is `"Courier New", monospace`', style('.keys', 'font-family', '"Courier New", monospace')], ['The rest of the page has its old font', style('p:last-child', 'font-family', 'initial')]],
    }),
    task('medium', 'At home on every phone', {
      prompt: 'Give the page the font of the device itself, with `sans-serif` as a fallback. The quote stays in `Georgia`, or else a `serif` font.',
      starter: page('', '<h1>My garden</h1>\n<p>Three trees and a bench.</p>\n<blockquote>If you have a garden, you have friends.</blockquote>'),
      hint: 'The name is `system-ui`. The quote is a `blockquote`.',
      solution: page('body {\n  font-family: system-ui, sans-serif;\n}\n\nblockquote {\n  font-family: Georgia, serif;\n}', '<h1>My garden</h1>\n<p>Three trees and a bench.</p>\n<blockquote>If you have a garden, you have friends.</blockquote>'),
      tests: [['The page has the font of the device', style('body', 'font-family', 'system-ui, sans-serif')], ['The paragraph, too', style('p', 'font-family', 'system-ui, sans-serif')], ['The quote is in Georgia', style('blockquote', 'font-family', 'Georgia, serif')]],
    }),
    task('hard', 'The stubborn button', {
      prompt: 'Everything is in Georgia, except the button. Tell it to take the font around it, without writing the name `Georgia` a second time.',
      starter: page('body {\n  font-family: Georgia, serif;\n}', '<p>Shall we go?</p>\n<button>Yes, please</button>'),
      hint: 'The value is `inherit`.',
      solution: page('body {\n  font-family: Georgia, serif;\n}\n\nbutton {\n  font-family: inherit;\n}', '<p>Shall we go?</p>\n<button>Yes, please</button>'),
      tests: [['The button is in Georgia', style('button', 'font-family', 'Georgia, serif')], ['`Georgia` is written only once', codeHas('^(?![\\s\\S]*Georgia[\\s\\S]*Georgia)')], ['The button is still there', text('button', 'Yes, please')]],
    }),
    task('hard', 'Only the numbers', {
      prompt: 'In a column of prices, letters of equal width put the digits exactly below each other. Give the prices the font `Courier New`, or else `monospace`. The names of the dishes and the heading are in `Verdana`, or else `sans-serif`.\n\nDon\'t change the HTML.',
      starter: page('', '<h1>Lunch</h1>\n<ul>\n  <li><span>11.50</span> Soup</li>\n  <li><span>18.00</span> Fish</li>\n</ul>'),
      hint: 'The page gets Verdana. The prices are `span` elements inside the list.',
      solution: page('body {\n  font-family: Verdana, sans-serif;\n}\n\nli span {\n  font-family: "Courier New", monospace;\n}', '<h1>Lunch</h1>\n<ul>\n  <li><span>11.50</span> Soup</li>\n  <li><span>18.00</span> Fish</li>\n</ul>'),
      tests: [['The prices are in Courier New', style('li span', 'font-family', '"Courier New", monospace')], ['The dishes are in Verdana', style('li', 'font-family', 'Verdana, sans-serif')], ['The heading, too', style('h1', 'font-family', 'Verdana, sans-serif')], ['There are still two prices', count('li > span', 2)]],
    }),
    task('expert', 'Four mistakes', {
      prompt: 'The page should be in `Trebuchet MS`, or else in `sans-serif`. The heading and the button should be in `Georgia`, or else in `serif`. Repair the rules.',
      starter: page('body {\n  font-family: Trebuchet MS sans-serif;\n}\n\nh1 {\n  font: Georgia, serif;\n}\n\n.button {\n  font-family: serif, Georgia;\n}', '<h1>Tea time</h1>\n<p>Every day at five.</p>\n<button>Come in</button>'),
      hint: 'Quotes and a comma are missing in the first rule. The second has the wrong property. The third has a dot that doesn\'t belong there, and its list is the wrong way round.',
      solution: page('body {\n  font-family: "Trebuchet MS", sans-serif;\n}\n\nh1 {\n  font-family: Georgia, serif;\n}\n\nbutton {\n  font-family: Georgia, serif;\n}', '<h1>Tea time</h1>\n<p>Every day at five.</p>\n<button>Come in</button>'),
      tests: [['The page is in Trebuchet MS', style('p', 'font-family', '"Trebuchet MS", sans-serif')], ['The heading is in Georgia', style('h1', 'font-family', 'Georgia, serif')], ['The button is in Georgia', style('button', 'font-family', 'Georgia, serif')], ['The button has no class', count('button[class]', 0)]],
    }),
    task('expert', 'A page for programmers', {
      prompt: 'Style this page:\n\n- all the text: the font of the device, or else `sans-serif`\n- the two headings: `Georgia`, or else `serif`, with a single rule\n- every `code` element: `Consolas`, then `Courier New`, then `monospace`\n- the button takes the font of the page',
      starter: page('', '<h1>Your first loop</h1>\n<p>Write <code>for</code> and a colon.</p>\n<h2>And then?</h2>\n<p>Press <code>Enter</code>.</p>\n<button>Try it</button>'),
      hint: 'Four rules. A list of fonts can have three names, and only the one with the space needs quotes.',
      solution: page('body {\n  font-family: system-ui, sans-serif;\n}\n\nh1, h2 {\n  font-family: Georgia, serif;\n}\n\ncode {\n  font-family: Consolas, "Courier New", monospace;\n}\n\nbutton {\n  font-family: inherit;\n}', '<h1>Your first loop</h1>\n<p>Write <code>for</code> and a colon.</p>\n<h2>And then?</h2>\n<p>Press <code>Enter</code>.</p>\n<button>Try it</button>'),
      tests: [['The text has the font of the device', style('p', 'font-family', 'system-ui, sans-serif')], ['Both headings are in Georgia', style('h1, h2', 'font-family', 'Georgia, serif')], ['`Georgia` is written only once', codeHas('^(?![\\s\\S]*Georgia[\\s\\S]*Georgia)')], ['The code has its three fonts', style('code', 'font-family', 'Consolas, "Courier New", monospace')], ['The button has the font of the page', style('button', 'font-family', 'system-ui, sans-serif')]],
    }),
  ],
  questions: [
    mc('Why does `font-family` get a list of fonts?', ['Not every device has every font', 'The browser mixes them', 'Each word gets another font', 'A page needs at least two fonts'], 0, 'The browser takes the first one that it finds.'),
    mc('Which list is right?', ['`Georgia, serif`', '`serif, Georgia`', '`Georgia serif`', '`Georgia; serif`'], 0, 'First the font you want, then a comma, then the general one.', shows('<style>p { font-family: Georgia, serif; }</style><p>a</p>', style('p', 'font-family', 'Georgia, serif'))),
    mc('What is special about `monospace`?', ['Every letter is equally wide', 'Every letter is bold', 'It has no small letters', 'It only works on phones'], 0, 'That is why it is used for code and for columns of numbers.'),
    mc('Which name needs quotes?', ['`Times New Roman`', '`Arial`', '`Georgia`', '`sans-serif`'], 0, 'Names with a space are written in quotes.', shows('<style>p { font-family: "Times New Roman", serif; }</style><p>a</p>', style('p', 'font-family', '"Times New Roman", serif'))),
    mc('Only `body` has a `font-family`. Which font does a paragraph have?', ['The one from `body`', 'The browser\'s old one', 'None', 'A random one'], 0, 'The font is passed on to everything inside.', shows('<style>body { font-family: Verdana; }</style><p>a</p>', style('p', 'font-family', 'Verdana'))),
    mc('And a button?', ['It keeps a font of its own', 'It always takes the one from `body`', 'It has no font', 'It uses the font of the heading'], 0, 'You need `font-family: inherit` for it.'),
    mc('What does `system-ui` stand for?', ['The font that the device itself uses', 'A font that you must buy', 'The oldest font on the computer', 'The font of this app'], 0, 'On an iPhone it is another one than on Windows.'),
    mc('What are the "small feet" of a `serif` font?', ['Little strokes at the ends of the letters', 'Letters below the line', 'The dots on the i', 'Lines below the words'], 0, '`sans` is French for "without": a `sans-serif` font doesn\'t have them.'),
    qShort('Which property picks the font?', 'font-family', 'For example `font-family: Georgia, serif;`'),
  ],
})
