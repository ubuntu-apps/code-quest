// Parts of a page: Headings in order. h1 to h6 as a table of contents.
import { code, count, exists, makeTopic, mc, MDN, order, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const GOOD = '<h1>Growing tomatoes</h1>\n<h2>Planting</h2>\n<h3>The soil</h3>\n<p>Dark and soft.</p>\n<h3>The pot</h3>\n<p>Larger than you think.</p>\n<h2>Eating</h2>\n<p>Quickly, before the birds come.</p>'

export default makeTopic({
  id: 'headings',
  title: 'Headings in order',
  paragraphs: [
    'There are six headings, from `h1` to `h6`. The number isn\'t a size. It says how deep you are in the text, like the numbers in a table of contents:',
    code('<h1>Growing tomatoes</h1>', '<h2>Planting</h2>', '<h3>The soil</h3>', '<h3>The pot</h3>', '<h2>Eating</h2>'),
    'Read it as an outline: the soil and the pot belong to planting, and planting and eating belong to the tomatoes.',
    'People with a screen reader often listen to the headings first, and then jump to the right one. It is what you do with your eyes when you scroll through a long page.',
    '- one `h1`, for the topic of the whole page\n- an `h2` for each chapter, and an `h3` for a part of a chapter\n- don\'t skip a step on the way down: after an `h2` comes an `h3`, not an `h4`\n- on the way up you may jump: after an `h4`, the next chapter is an `h2`',
    `**Is it too large?** Then change the size with CSS, and not the number:\n\n${code('<style>', '  h2 {', '    font-size: 18px;', '  }', '</style>', '', '<h1>Garden</h1>', '<h2>A quiet chapter</h2>')}`,
    'And the other way round: text that is only large and bold is no heading. A price or a slogan is a `p` with a class.',
    'In your browser\'s tools you can look at the outline of any page. Many famous websites get it wrong!',
  ],
  sandboxCode: page('h3 {\n  color: seagreen;\n}', GOOD),
  sandboxSnippets: [
    snippet('All six', '<h1>One</h1>\n<h2>Two</h2>\n<h3>Three</h3>\n<h4>Four</h4>\n<h5>Five</h5>\n<h6>Six</h6>'),
    snippet('See the outline', page('h1, h2, h3 {\n  font-size: 16px;\n  margin: 4px 0;\n}\n\nh2 {\n  margin-left: 20px;\n}\n\nh3 {\n  margin-left: 40px;\n}\n\np {\n  display: none;\n}', GOOD)),
    snippet('Large, but no heading', page('.price {\n  font-size: 40px;\n  font-weight: bold;\n  margin: 0;\n}', '<h1>Kayak for two</h1>\n<p class="price">$25</p>\n<p>for one hour, without the paddles</p>')),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/Heading_Elements', 'MDN: The heading elements'),
  challenges: [
    task('easy', 'One step too far', {
      prompt: 'After the `h1`, this page jumps right to `h4`. Correct the two chapters.',
      starter: '<h1>Museum of Spoons</h1>\n<h4>Opening hours</h4>\n<p>Daily, except on fork day.</p>\n<h4>Tickets</h4>\n<p>One spoon.</p>',
      hint: 'The step after `h1` is `h2`. Change the opening and the closing tags.',
      solution: '<h1>Museum of Spoons</h1>\n<h2>Opening hours</h2>\n<p>Daily, except on fork day.</p>\n<h2>Tickets</h2>\n<p>One spoon.</p>',
      tests: [['There are two chapters', count('h2', 2)], ['The first is `Opening hours`', text('h2:first-of-type', 'Opening hours')], ['The second is `Tickets`', text('h2:last-of-type', 'Tickets')], ['There is no `h4`', count('h4', 0)], ['There is one `h1`', count('h1', 1)]],
    }),
    task('easy', 'Quieter', {
      prompt: 'The chapters shout too loud. Somebody wanted to turn them into `h5`, but that would be wrong. Make every `h2` `18px` big instead.',
      starter: page('', '<h1>Quiet hotel</h1>\n<h2>Rooms</h2>\n<p>With thick walls.</p>\n<h2>Breakfast</h2>\n<p>Without crunchy things.</p>'),
      hint: 'One rule for `h2` with a `font-size`.',
      solution: page('h2 {\n  font-size: 18px;\n}', '<h1>Quiet hotel</h1>\n<h2>Rooms</h2>\n<p>With thick walls.</p>\n<h2>Breakfast</h2>\n<p>Without crunchy things.</p>'),
      tests: [['The chapters are 18 pixels big', style('h2', 'font-size', '18px')], ['They are still `h2`', count('h2', 2)], ['The `h1` is as big as before', style('h1', 'font-size', '32px')]],
    }),
    task('easy', 'It only looks like one', {
      prompt: 'These two lines look like headings, but they are paragraphs in bold. Nobody can jump to them. Turn them into real headings of the right level, without the `strong`.',
      starter: '<h1>First aid for plants</h1>\n<p><strong>Too dry</strong></p>\n<p>Water it.</p>\n<p><strong>Too wet</strong></p>\n<p>Say sorry, and wait.</p>',
      hint: 'They are chapters of the page, so they are `h2`.',
      solution: '<h1>First aid for plants</h1>\n<h2>Too dry</h2>\n<p>Water it.</p>\n<h2>Too wet</h2>\n<p>Say sorry, and wait.</p>',
      tests: [['`Too dry` is a chapter', text('h2:first-of-type', 'Too dry')], ['`Too wet` is one, too', text('h2:last-of-type', 'Too wet')], ['There is no `strong`', count('strong', 0)], ['The other paragraphs are still there', count('p', 2)]],
    }),
    task('medium', 'Write the outline', {
      prompt: 'Write only the headings for this table of contents, in this order and on the right levels:\n\n1. Winter in the city (the page)\n   - Skating (a chapter)\n     - Renting skates (a part of it)\n     - Falling with style (a part of it)\n   - Hot chocolate (a chapter)',
      hint: 'You need one `h1`, two `h2` and two `h3`.',
      solution: '<h1>Winter in the city</h1>\n<h2>Skating</h2>\n<h3>Renting skates</h3>\n<h3>Falling with style</h3>\n<h2>Hot chocolate</h2>',
      tests: [['The page is about winter', text('h1', 'Winter in the city')], ['The first chapter follows it', text('h1 + h2', 'Skating')], ['Its first part comes next', text('h2 + h3', 'Renting skates')], ['Then its second part', text('h3 + h3', 'Falling with style')], ['The last chapter is right', text('h3 + h2', 'Hot chocolate')], ['There are five headings', count('h1, h2, h3, h4, h5, h6', 5)]],
    }),
    task('medium', 'One page, one topic', {
      prompt: 'Every heading here is an `h1`. Only the first is the topic of the page. `Dogs` and `Cats` are its chapters, and `Large dogs` belongs to the dogs. Correct the levels.',
      starter: '<h1>Animal home</h1>\n<h1>Dogs</h1>\n<p>Nine dogs are waiting.</p>\n<h1>Large dogs</h1>\n<p>Bruno needs a sofa of his own.</p>\n<h1>Cats</h1>\n<p>The cats aren\'t waiting for anyone.</p>',
      hint: '`Dogs` and `Cats` are on the same level, and `Large dogs` is one below.',
      solution: '<h1>Animal home</h1>\n<h2>Dogs</h2>\n<p>Nine dogs are waiting.</p>\n<h3>Large dogs</h3>\n<p>Bruno needs a sofa of his own.</p>\n<h2>Cats</h2>\n<p>The cats aren\'t waiting for anyone.</p>',
      tests: [['There is one `h1`', count('h1', 1)], ['`Dogs` is a chapter', text('h2:first-of-type', 'Dogs')], ['`Cats` is a chapter', text('h2:last-of-type', 'Cats')], ['`Large dogs` belongs to the dogs', text('h3', 'Large dogs')], ['The order is the same', order('h1', 'h2', 'h3', 'h3 ~ h2')]],
    }),
    task('medium', 'Not a heading', {
      prompt: 'The price and the slogan were made headings only because they should be large. Turn both into paragraphs with a class: `slogan` and `price`. They still look large and bold: `24px` with the weight `700`.',
      starter: page('', '<h1>Hammock Deluxe</h1>\n<h2>Do nothing, but better.</h2>\n<h2>$89</h2>\n<h2>What is in the box</h2>\n<p>One hammock, no instructions.</p>'),
      hint: 'Only `What is in the box` is a real chapter. The rule can be for both classes at once: `.slogan, .price`.',
      solution: page('.slogan, .price {\n  font-size: 24px;\n  font-weight: 700;\n}', '<h1>Hammock Deluxe</h1>\n<p class="slogan">Do nothing, but better.</p>\n<p class="price">$89</p>\n<h2>What is in the box</h2>\n<p>One hammock, no instructions.</p>'),
      tests: [['The slogan is a paragraph', text('p.slogan', 'Do nothing, but better.')], ['The price, too', text('p.price', '$89')], ['There is one chapter left', text('h2', 'What is in the box')], ['It is the only one', count('h2', 1)], ['Slogan and price are 24 pixels big', style('.slogan, .price', 'font-size', '24px')], ['They are bold', style('.slogan, .price', 'font-weight', '700')]],
    }),
    task('hard', 'Space that shows the outline', {
      prompt: 'A heading belongs to the text **below** it, so there should be more space above it than below:\n\n- `h1`: `32px` big, no margin above, `24px` below\n- `h2`: `22px` big, `36px` above, `8px` below\n- `h3`: `17px` big, `20px` above, `4px` below\n- paragraphs: no margin above, `12px` below',
      starter: page('', GOOD),
      hint: 'With `margin: 36px 0 8px;` you set the top, the sides and the bottom at once.',
      solution: page('h1 {\n  font-size: 32px;\n  margin: 0 0 24px;\n}\n\nh2 {\n  font-size: 22px;\n  margin: 36px 0 8px;\n}\n\nh3 {\n  font-size: 17px;\n  margin: 20px 0 4px;\n}\n\np {\n  margin: 0 0 12px;\n}', GOOD),
      tests: [['The `h1` is 32 pixels big', style('h1', 'font-size', '32px')], ['Its margins are right', style('h1', 'margin', '0 0 24px')], ['The `h2` are 22 pixels big', style('h2', 'font-size', '22px')], ['Their margins are right', style('h2', 'margin', '36px 0 8px')], ['The `h3` are 17 pixels big', style('h3', 'font-size', '17px')], ['Their margins are right', style('h3', 'margin', '20px 0 4px')], ['The margins of the paragraphs are right', style('p', 'margin', '0 0 12px')]],
    }),
    task('hard', 'In the right parts', {
      prompt: 'Put this text into `main`, and each chapter into its own `section`. Then correct the levels of the headings: `Sailing` is the topic of the page, `Wind` and `Water` are its chapters, and `Too much wind` is a part of `Wind`, so it stays in the same section.',
      starter: '<h3>Sailing</h3>\n<h2>Wind</h2>\n<p>You need some.</p>\n<h2>Too much wind</h2>\n<p>You don\'t need this.</p>\n<h4>Water</h4>\n<p>Stay above it.</p>',
      hint: 'There are only two sections. The first holds two headings and two paragraphs.',
      solution: '<main>\n  <h1>Sailing</h1>\n  <section>\n    <h2>Wind</h2>\n    <p>You need some.</p>\n    <h3>Too much wind</h3>\n    <p>You don\'t need this.</p>\n  </section>\n  <section>\n    <h2>Water</h2>\n    <p>Stay above it.</p>\n  </section>\n</main>',
      tests: [['`Sailing` is the topic', text('main > h1', 'Sailing')], ['There are two sections', count('main > section', 2)], ['The first starts with `Wind`', text('section:first-of-type > h2:first-child', 'Wind')], ['`Too much wind` is a part of it', text('section:first-of-type > h3', 'Too much wind')], ['The first section has two paragraphs', count('section:first-of-type > p', 2)], ['The second starts with `Water`', text('section:last-of-type > h2:first-child', 'Water')], ['There are four headings', count('h1, h2, h3, h4', 4)]],
    }),
    task('expert', 'The outline detective', {
      prompt: 'This page has four mistakes in its headings. Find and correct them:\n\n- there are two topics, but the page is about `Rock Island`\n- one heading skips a step\n- one heading is only a note and should be an ordinary paragraph\n- one heading is missing: before the last paragraph, a chapter with the name `Leaving` has to start',
      starter: '<h1>Rock Island</h1>\n<h2>Arriving</h2>\n<p>The boat comes at nine, or it doesn\'t.</p>\n<h4>Luggage</h4>\n<p>One bag for each person.</p>\n<h1>Living</h1>\n<p>There are two shops, and both are closed.</p>\n<h3>Please don\'t feed the sheep.</h3>\n<p>Nobody ever wants to. Then the boat comes.</p>',
      hint: '`Luggage` belongs to `Arriving`, and `Living` is a chapter like it.',
      solution: '<h1>Rock Island</h1>\n<h2>Arriving</h2>\n<p>The boat comes at nine, or it doesn\'t.</p>\n<h3>Luggage</h3>\n<p>One bag for each person.</p>\n<h2>Living</h2>\n<p>There are two shops, and both are closed.</p>\n<p>Please don\'t feed the sheep.</p>\n<h2>Leaving</h2>\n<p>Nobody ever wants to. Then the boat comes.</p>',
      tests: [['There is one topic', count('h1', 1)], ['It is the island', text('h1', 'Rock Island')], ['There are three chapters', count('h2', 3)], ['`Living` is one of them', text('h2', 'Living')], ['`Luggage` is one step below `Arriving`', text('h3', 'Luggage')], ['It is the only `h3`', count('h3', 1)], ['The note about the sheep is a paragraph', text('p', 'Please don\'t feed the sheep.')], ['The chapter `Leaving` comes last', text('h2:last-of-type', 'Leaving')], ['It stands before the last paragraph', exists('h2 + p:last-child')], ['There is no `h4`', count('h4', 0)]],
    }),
    task('expert', 'Numbers and lines', {
      prompt: 'Style the headings of this guide without changing the HTML:\n\n- `h1`: centered, with a line below of `4px double black` and a padding of `12px` there\n- `h2`: on a `darkslateblue` background with `white` text, a padding of `8px 12px`, and `20px` big\n- `h3`: with a line on the left of `4px solid darkslateblue`, a padding of `8px` there, and `16px` big\n- the paragraphs after an `h3` have the same distance from the left as its text: a margin on the left of `12px`. For that you need the selector `h3 + p`, which picks a `p` right after an `h3`',
      starter: page('', GOOD),
      hint: '`h3 + p` means: a paragraph that comes directly after an `h3`.',
      solution: page('h1 {\n  text-align: center;\n  border-bottom: 4px double black;\n  padding-bottom: 12px;\n}\n\nh2 {\n  background-color: darkslateblue;\n  color: white;\n  padding: 8px 12px;\n  font-size: 20px;\n}\n\nh3 {\n  border-left: 4px solid darkslateblue;\n  padding-left: 8px;\n  font-size: 16px;\n}\n\nh3 + p {\n  margin-left: 12px;\n}', GOOD),
      tests: [['The `h1` is centered', style('h1', 'text-align', 'center')], ['It has a double line', style('h1', 'border-bottom', '4px double black')], ['With space above the line', style('h1', 'padding-bottom', '12px')], ['The `h2` have their background', style('h2', 'background-color', 'darkslateblue')], ['Their text is white', style('h2', 'color', 'white')], ['Their padding is right', style('h2', 'padding', '8px 12px')], ['They are 20 pixels big', style('h2', 'font-size', '20px')], ['The `h3` have a line on the left', style('h3', 'border-left', '4px solid darkslateblue')], ['With space beside it', style('h3', 'padding-left', '8px')], ['They are 16 pixels big', style('h3', 'font-size', '16px')], ['The paragraphs after them are moved', style('h3 + p', 'margin-left', '12px')], ['The last paragraph isn\'t', style('h2 + p', 'margin-left', '0px')], ['There are no classes', count('[class]', 0)]],
    }),
  ],
  questions: [
    mc('What does the number in `h3` say?', ['How deep you are in the outline', 'How many pixels it is big', 'That it is the third heading', 'That it is used three times'], 0, 'Its size is only what the browser starts with.'),
    mc('What should come after an `h2`, one level deeper?', ['`h3`', '`h4`', '`h1`', '`h6`'], 0, 'Don\'t skip a step on the way down.'),
    mc('A heading looks too large. What do you do?', ['Change its `font-size`', 'Take a larger number, such as `h5`', 'Use a `p` instead', 'Delete it'], 0, 'The number is for the outline, CSS is for the looks.'),
    mc('What do many people with a screen reader do first?', ['They listen to the headings', 'They read every word', 'They look at the colors', 'They print the page'], 0, 'Then they jump to the one they need.'),
    mc('After an `h4`, a new chapter of the page starts. Which heading is right?', ['`h2`', '`h5`', '`h4`', '`h3`'], 0, 'On the way up you may jump over steps.'),
    mc('How many `h1` should a page have?', ['One', 'One for each chapter', 'At least three', 'None'], 0, 'It is the topic of the whole page.'),
    mc('Which of these is **not** a heading?', ['A large price', 'The name of a chapter', 'The topic of the page', 'The title of an article'], 0, 'Large and bold isn\'t the same as a heading.'),
    mc('What does `h3 + p` pick?', ['A paragraph right after an `h3`', 'All `h3` and all paragraphs', 'A paragraph in an `h3`', 'The third paragraph'], 0, 'The plus means: the very next element.', shows('<style>h3 + p { color: red; }</style><h3>a</h3><p>b</p><p>c</p>', style('p:last-child', 'color', 'black'))),
    qShort('Which heading is right for the topic of the whole page? Write only its name.', 'h1', 'The chapters below it are `h2`.'),
  ],
})
