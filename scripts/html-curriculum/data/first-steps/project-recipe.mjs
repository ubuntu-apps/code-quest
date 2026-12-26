// First steps side quest (easy): A recipe. HTML from the first line to the last, with a little color.
import { attribute, codeHas, count, exists, makeProject, mc, order, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const TOP = '<h1>Pancakes</h1>\n<p>For <strong>four</strong> hungry people, in 20 minutes.</p>'
const NEEDS = '<h2>You need</h2>\n<ul>\n  <li>2 eggs</li>\n  <li>1 cup of milk</li>\n  <li>1 cup of flour</li>\n</ul>'
const STEPS = '<h2>How to do it</h2>\n<ol>\n  <li>Mix everything.</li>\n  <li>Heat the pan.</li>\n  <li>Fry until golden.</li>\n</ol>'
const END = '<hr>\n<p><small>From the kitchen of Rosa &amp; Jim</small></p>'

export default makeProject('easy', {
  id: 'proj_recipe',
  title: 'A recipe page',
  paragraphs: [
    'Recipes are some of the most visited pages on the web, and they have everything you know: headings, two kinds of lists, and a bit of small print. In this side quest you build one, step by step:',
    '- the name of the dish, and who it is for\n- a list of what you need\n- numbered steps\n- a line at the end that says where it comes from\n- a warm look',
    'Which list goes where? In a `ul` the order doesn\'t matter: eggs and milk can go into the bag either way. In an `ol` it does: nobody fries first and mixes later.',
    'Each challenge builds one part. The last one puts the whole page together.',
  ],
  sandboxCode: `${TOP}\n\n${NEEDS}\n\n<!-- What is still missing? -->`,
  sandboxSnippets: [
    snippet('Two lists', `${NEEDS}\n\n${STEPS}`),
    snippet('A warm look', page('body {\n  background-color: seashell;\n  color: saddlebrown;\n}\n\nh1 {\n  color: chocolate;\n}', TOP)),
  ],
  challenges: [
    task('easy', 'The name of the dish', {
      prompt: 'Write the main heading `Pancakes`, and below it the paragraph `For four hungry people, in 20 minutes.` The word `four` is strong.',
      hint: '`h1`, then `p` with a `strong` in it.',
      solution: TOP,
      tests: [['The heading is `Pancakes`', text('h1', 'Pancakes')], ['The paragraph is right', text('p', 'For four hungry people, in 20 minutes.')], ['`four` is strong', text('p strong', 'four')], ['The heading comes first', order('h1', 'p')]],
    }),
    task('easy', 'What you need', {
      prompt: 'Add the second-level heading `You need`, and a list **without** numbers: `2 eggs`, `1 cup of milk`, `1 cup of flour`.',
      starter: `${TOP}\n`,
      hint: '`h2`, then `ul` with three `li`.',
      solution: `${TOP}\n${NEEDS}`,
      tests: [['The heading is `You need`', text('h2', 'You need')], ['The list has three items', count('ul > li', 3)], ['One is `2 eggs`', text('li', '2 eggs')], ['One is `1 cup of milk`', text('li', '1 cup of milk')], ['One is `1 cup of flour`', text('li', '1 cup of flour')], ['The top is still there', text('h1', 'Pancakes')]],
    }),
    task('medium', 'The steps', {
      prompt: 'Turn the four lines into a second-level heading and a **numbered** list with three steps.',
      starter: 'How to do it\nMix everything.\nHeat the pan.\nFry until golden.',
      hint: 'A list with numbers is `ol`.',
      solution: STEPS,
      tests: [['The heading is `How to do it`', text('h2', 'How to do it')], ['There is a numbered list with three steps', count('ol > li', 3)], ['The first is `Mix everything.`', text('ol > li:nth-child(1)', 'Mix everything.')], ['The second is `Heat the pan.`', text('ol > li:nth-child(2)', 'Heat the pan.')], ['The third is `Fry until golden.`', text('ol > li:nth-child(3)', 'Fry until golden.')]],
    }),
    task('medium', 'Where it comes from', {
      prompt: 'Below the steps, draw a line across the page. Then add a paragraph with the small text `From the kitchen of Rosa & Jim`.',
      starter: `${STEPS}\n`,
      hint: '`<hr>` for the line, and `<small>` inside the paragraph. Write `&amp;` for `&`.',
      solution: `${STEPS}\n${END}`,
      tests: [['There is a line across the page', count('hr', 1)], ['The text is small', text('p > small', 'From the kitchen of Rosa & Jim')], ['Both stand below the steps', order('ol', 'hr', 'p')]],
    }),
    task('hard', 'A warm look', {
      prompt: 'Add the CSS:\n\n- the page has the background `seashell` and the text color `saddlebrown`\n- the main heading is `chocolate`\n- the items of the list with numbers are `18px` big. The other list stays as it is.',
      starter: page('', `${TOP}\n${NEEDS}\n${STEPS}`),
      hint: 'Three rules: `body`, `h1` and `ol li`.',
      solution: page('body {\n  background-color: seashell;\n  color: saddlebrown;\n}\n\nh1 {\n  color: chocolate;\n}\n\nol li {\n  font-size: 18px;\n}', `${TOP}\n${NEEDS}\n${STEPS}`),
      tests: [['The page is seashell', style('body', 'background-color', 'seashell')], ['The text is saddle brown', style('p, li', 'color', 'saddlebrown')], ['The main heading is chocolate', style('h1', 'color', 'chocolate')], ['The steps are 18 pixels big', style('ol li', 'font-size', '18px')], ['The other list is still 16 pixels', style('ul li', 'font-size', '16px')]],
    }),
    task('expert', 'Your own recipe', {
      prompt: 'Now build a whole recipe page for a dish that **you** like, with your own words:\n\n- one main heading, with a picture below it that has a text\n- two second-level headings\n- a list without numbers, with at least three items\n- a numbered list, with at least three steps\n- a line across the page, and below it a paragraph with small text\n- a background color for the page',
      hint: 'Take the parts from the last challenges, and change the words. `pizza.svg` or `cake.svg` would fit. The `style` goes to the top.',
      solution: page('body {\n  background-color: honeydew;\n}', '<h1>Tomato pizza</h1>\n<img src="pizza.svg" alt="A round pizza with tomatoes" width="150">\n<h2>You need</h2>\n<ul>\n  <li>Dough</li>\n  <li>Tomatoes</li>\n  <li>Cheese</li>\n</ul>\n<h2>How to do it</h2>\n<ol>\n  <li>Roll out the dough.</li>\n  <li>Put everything on top.</li>\n  <li>Bake for 12 minutes.</li>\n</ol>\n<hr>\n<p><small>My favorite on Fridays</small></p>'),
      tests: [['There is one main heading', count('h1', 1)], ['The picture has a text', attribute('img', 'alt')], ['There are two second-level headings', count('h2', 2)], ['One list has at least three items', exists('ul > li:nth-child(3)')], ['The numbered list has at least three steps', exists('ol > li:nth-child(3)')], ['There is a line, and small text below it', order('hr', 'p > small')], ['The page has a background color', codeHas('body\\s*\\{[^}]*background(-color)?\\s*:')], ['Everything is in the right order', order('h1', 'img', 'h2', 'ul', 'ol', 'hr')]],
    }),
  ],
  questions: [
    mc('Which list fits the steps of a recipe?', ['`ol`', '`ul`', '`li`', '`hr`'], 0, 'The order matters, so the steps get numbers.', shows('<ol><li>a</li></ol>', exists('ol > li'))),
    mc('What does `ol li` pick?', ['The items of numbered lists', 'The items of all lists', 'Every list', 'Only the first step'], 0, 'Only an `li` that is inside an `ol`.', shows('<style>ol li { color: red; }</style><ol><li>a</li></ol><ul><li>b</li></ul>', style('ul li', 'color', 'black'))),
    mc('How many `h1` should a recipe page have?', ['One', 'One for each list', 'Six', 'None'], 0, 'It is the title of the whole page. The parts get an `h2`.'),
    mc('You want to add a step between step 1 and step 2. What about the numbers?', ['The browser counts again by itself', 'You have to change them all', 'The new step has no number', 'There are two steps with number 2'], 0, 'You never write the numbers yourself, so they are always right.'),
    mc('What does `&amp;` show?', ['&', 'amp', 'A space', 'and'], 0, 'As in "Rosa & Jim".', shows('<p>&amp;</p>', text('p', '&'))),
    qShort('Which element is one item of a list? Write only its name.', 'li', 'It is the same in `ul` and `ol`.'),
  ],
})
