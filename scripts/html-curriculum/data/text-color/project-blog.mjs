// Text and color side quest (medium): A blog post that people read to the end. Variables, type and links.
import { codeHas, codeHasNot, count, fits, makeProject, mc, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const HTML = '<div class="post">\n  <p class="topic">Garden</p>\n  <h1>The year I grew one tomato</h1>\n  <p class="by">by Nora Bell, 4 minutes</p>\n  <p>It began with <a href="#">a packet of seeds</a> and a lot of hope. I had read three books, and I owned a hat.</p>\n  <h2>May</h2>\n  <p>Forty seeds, forty small pots. I gave them all names.</p>\n  <blockquote>You will have too many, said my aunt. Everybody does.</blockquote>\n  <h2>August</h2>\n  <p>The snails came on a Tuesday. By Friday there was only Gerald left. He was <a href="#">delicious</a>.</p>\n</div>'
const ROOT = ':root {\n  --accent: hsl(10 70% 42%);\n  --paper: hsl(40 50% 97%);\n  --ink: hsl(20 20% 18%);\n  --quiet: hsl(20 10% 40%);\n}'
const BODY = 'body {\n  background-color: var(--paper);\n  color: var(--ink);\n  font-family: Georgia, serif;\n}'
const POST = '.post {\n  max-width: 60ch;\n  margin: 0 auto;\n  line-height: 1.7;\n}'
const HEADS = 'h1, h2 {\n  font-family: system-ui, sans-serif;\n  line-height: 1.2;\n}\n\nh1 {\n  font-size: 2.25rem;\n}\n\nh2 {\n  font-size: 1.4rem;\n  margin-top: 2.5rem;\n  margin-bottom: 0.5rem;\n}'
const SMALL = '.topic {\n  color: var(--accent);\n  text-transform: uppercase;\n  letter-spacing: 2px;\n  font-size: 0.8rem;\n}\n\n.by {\n  color: var(--quiet);\n  font-size: 0.9rem;\n}'
const QUOTE = 'blockquote {\n  border-left: 4px solid var(--accent);\n  margin: 1.5rem 0;\n  padding-left: 1rem;\n  font-style: italic;\n}'
const LINKS = 'a {\n  color: var(--accent);\n}\n\na:hover {\n  text-decoration: none;\n}\n\na:focus-visible {\n  outline: 3px solid var(--accent);\n}'

export default makeProject('medium', {
  id: 'proj_blog',
  title: 'A post that people read to the end',
  paragraphs: [
    'A blog post is nothing but text. If it looks like a wall, nobody reads it, even if it is wonderful. In this side quest you turn a wall into something that people enjoy.',
    'Here is the plan:',
    '- first the **colors**, as variables: one strong color, the paper, the ink, and a quiet one for less important things\n- then the **room**: short lines in the middle, with air between them\n- then the **headings**: another font, and more space above than below\n- at the end the **details**: the topic, the author, the quote and the links',
    'The HTML is always the same, and you never change it. Everything happens in the CSS.',
    'Watch the preview after each step, on the phone and on the computer. The post gets better every time, and you will see why.',
  ],
  sandboxCode: page([ROOT, BODY].join('\n\n'), HTML),
  sandboxSnippets: [
    snippet('The wall', HTML),
    snippet('Space above the headings', page('.a {\n  margin: 16px 0;\n}\n\n.b {\n  margin: 40px 0 8px;\n}', '<p>End of a part.</p>\n<h2 class="a">To whom do I belong?</h2>\n<p>Start of a part.</p>\n<hr>\n<p>End of a part.</p>\n<h2 class="b">To the text below me!</h2>\n<p>Start of a part.</p>')),
  ],
  challenges: [
    task('easy', 'Four colors', {
      prompt: 'Set four variables for the page:\n\n- `--accent`: `hsl(10 70% 42%)`\n- `--paper`: `hsl(40 50% 97%)`\n- `--ink`: `hsl(20 20% 18%)`\n- `--quiet`: `hsl(20 10% 40%)`\n\nThe page has the background `--paper` and the text color `--ink`, and its font is `Georgia`, or else `serif`.',
      starter: page(':root {\n  \n}\n\nbody {\n  \n}', HTML),
      hint: 'Each variable is a line in `:root`. In `body` you use them with `var(…)`.',
      solution: page([ROOT, BODY].join('\n\n'), HTML),
      tests: [['The background is right', style('body', 'background-color', 'hsl(40 50% 97%)')], ['The text is right', style('body', 'color', 'hsl(20 20% 18%)')], ['Both come from variables', codeHas('body\\s*\\{(?=[^}]*var\\(\\s*--paper)(?=[^}]*var\\(\\s*--ink)')], ['`--accent` is set', codeHas('--accent\\s*:\\s*hsl\\(\\s*10[\\s,]+70%[\\s,]+42%')], ['`--quiet` is set', codeHas('--quiet\\s*:\\s*hsl\\(\\s*20[\\s,]+10%[\\s,]+40%')], ['The font is right', style('body', 'font-family', 'Georgia, serif')]],
    }),
    task('medium', 'Room to read', {
      prompt: 'The post is at most `60ch` wide, stands in the middle, and has a line height of `1.7`.',
      starter: page([ROOT, BODY].join('\n\n'), HTML),
      hint: 'A rule for `.post` with `max-width`, `margin` and `line-height`.',
      solution: page([ROOT, BODY, POST].join('\n\n'), HTML),
      tests: [['It is at most `60ch` wide', style('.post', 'max-width', '60ch')], ['It is in the middle', codeHas('margin[^;}]*auto')], ['The line height is `1.7`', style('.post p', 'line-height', '1.7')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('medium', 'The headings', {
      prompt: 'Both kinds of headings: the font `system-ui`, or else `sans-serif`, and a line height of `1.2`.\n\n- `h1`: `2.25rem` big\n- `h2`: `1.4rem` big, with `2.5rem` above and only `0.5rem` below',
      starter: page([ROOT, BODY, POST].join('\n\n'), HTML),
      hint: 'What both share goes into a rule for `h1, h2`. The rest goes into one rule each.',
      solution: page([ROOT, BODY, POST, HEADS].join('\n\n'), HTML),
      tests: [['Both have the font of the device', style('h1, h2', 'font-family', 'system-ui, sans-serif')], ['The line height is `1.2`', style('h1, h2', 'line-height', '1.2')], ['`h1` is 36 pixels big', style('h1', 'font-size', '36px')], ['`h2` is `1.4rem` big', style('h2', 'font-size', '1.4rem')], ['40 pixels above it', style('h2', 'margin-top', '40px')], ['8 pixels below it', style('h2', 'margin-bottom', '8px')]],
    }),
    task('hard', 'Topic and author', {
      prompt: 'Two small texts, with two different jobs:\n\n- `.topic`: the color `--accent`, capitals, `2px` between the letters, `0.8rem` big\n- `.by`: the color `--quiet`, `0.9rem` big',
      starter: page([ROOT, BODY, POST, HEADS].join('\n\n'), HTML),
      hint: 'Use the variables, not the colors themselves.',
      solution: page([ROOT, BODY, POST, HEADS, SMALL].join('\n\n'), HTML),
      tests: [['The topic has the strong color', style('.topic', 'color', 'hsl(10 70% 42%)')], ['It comes from the variable', codeHas('\\.topic\\s*\\{[^}]*var\\(\\s*--accent')], ['It is in capitals', style('.topic', 'text-transform', 'uppercase')], ['2 pixels between the letters', style('.topic', 'letter-spacing', '2px')], ['It is `0.8rem` big', style('.topic', 'font-size', '0.8rem')], ['The author has the quiet color', style('.by', 'color', 'hsl(20 10% 40%)')], ['It comes from the variable, too', codeHas('\\.by\\s*\\{[^}]*var\\(\\s*--quiet')], ['The author is `0.9rem` big', style('.by', 'font-size', '0.9rem')]],
    }),
    task('hard', 'Quote and links', {
      prompt: 'The quote gets a line on its left: `4px solid` in `--accent`. Its margin is `1.5rem 0`, the padding on the left `1rem`, and it is slanted.\n\nThe links are in `--accent`. Under the mouse, their line disappears. With the keyboard, they get an outline of `3px solid` in `--accent`.',
      starter: page([ROOT, BODY, POST, HEADS, SMALL].join('\n\n'), HTML),
      hint: 'Four rules: `blockquote`, `a`, `a:hover` and `a:focus-visible`.',
      solution: page([ROOT, BODY, POST, HEADS, SMALL, QUOTE, LINKS].join('\n\n'), HTML),
      tests: [['The quote has its line', style('blockquote', 'border-left', '4px solid hsl(10 70% 42%)')], ['Its margin is right', style('blockquote', 'margin', '24px 0px')], ['16 pixels between line and text', style('blockquote', 'padding-left', '16px')], ['It is slanted', style('blockquote', 'font-style', 'italic')], ['The links have the strong color', style('a', 'color', 'hsl(10 70% 42%)')], ['Normally they have a line', style('a', 'text-decoration-line', 'underline')], ['Under the mouse it disappears', codeHas('a:hover\\s*\\{[^}]*text-decoration(-line)?\\s*:\\s*none')], ['The keyboard brings up an outline', codeHas('a:focus-visible\\s*\\{[^}]*outline\\s*:(?=[^;}]*3px)(?=[^;}]*var\\(\\s*--accent)')], ['The color stands there only once', codeHasNot('10[\\s,]+70%[\\s\\S]*10[\\s,]+70%')]],
    }),
    task('expert', 'The same post at night', {
      prompt: 'Because everything uses variables, a dark version takes only one more rule. Give the class `dark` its own four values, then add this class to the `body` of the page:\n\n- `--accent`: `hsl(10 90% 72%)`\n- `--paper`: `hsl(20 20% 10%)`\n- `--ink`: `hsl(40 30% 90%)`\n- `--quiet`: `hsl(40 10% 65%)`\n\nThe `body` element isn\'t written in the HTML yet, so put it around the post: `<body class="dark">`.',
      starter: page([ROOT, BODY, POST, HEADS, SMALL, QUOTE, LINKS].join('\n\n'), HTML),
      hint: 'The rule is `.dark { … }` with four lines, below the one for `:root`. After the post comes `</body>`.',
      solution: page([ROOT, '.dark {\n  --accent: hsl(10 90% 72%);\n  --paper: hsl(20 20% 10%);\n  --ink: hsl(40 30% 90%);\n  --quiet: hsl(40 10% 65%);\n}', BODY, POST, HEADS, SMALL, QUOTE, LINKS].join('\n\n'), `<body class="dark">\n${HTML}\n</body>`),
      tests: [['The page has the class `dark`', count('body.dark', 1)], ['The background is dark', style('body', 'background-color', 'hsl(20 20% 10%)')], ['The text is light', style('body', 'color', 'hsl(40 30% 90%)')], ['The topic has the new strong color', style('.topic', 'color', 'hsl(10 90% 72%)')], ['The links, too', style('a', 'color', 'hsl(10 90% 72%)')], ['The line of the quote, too', style('blockquote', 'border-left', '4px solid hsl(10 90% 72%)')], ['The author has the new quiet color', style('.by', 'color', 'hsl(40 10% 65%)')], ['The light values are still in `:root`', codeHas(':root\\s*\\{[^}]*40[\\s,]+50%[\\s,]+97%')], ['`.dark` only sets variables', codeHasNot('\\.dark\\s*\\{[^}]*[;{]\\s*(background|color)')], ['The post is complete', text('h1', 'The year I grew one tomato')]],
    }),
  ],
  questions: [
    mc('Why should an `h2` have more space above it than below it?', ['It belongs to the text below it', 'It looks more modern', 'Phones need it', 'Otherwise it is cut off'], 0, 'Space shows what belongs together.'),
    mc('What is a quiet color good for?', ['Less important things, such as the author\'s name', 'The main heading', 'The button to buy', 'Warnings'], 0, 'It steps back, but it can still be read.'),
    mc('What makes the dark version of this page so easy?', ['All the colors are variables', 'The page has no pictures', 'Georgia is a dark font', 'The post is short'], 0, 'Only the values change. The other rules stay as they are.'),
    mc('Which font is a good choice for long text?', ['One that is calm and easy to read, such as Georgia', 'One in capitals only', 'A different one for each paragraph', 'The thinnest one'], 0, 'People should notice the story, not the letters.'),
    mc('The strong color changes from red to blue. What do you have to edit?', ['One line in `:root`', 'Every rule with a color', 'The HTML', 'Every link'], 0, 'That is what variables are for.', shows('<style>:root { --accent: blue; } a, h1 { color: var(--accent); }</style><h1>a</h1><a href="b">c</a>', style('a', 'color', 'blue'))),
    qShort('Which unit is about as wide as one character?', 'ch', '`60ch` is a good length for a line.', shows('<style>p { max-width: 60ch; }</style><p>a</p>', style('p', 'max-width', '60ch'))),
  ],
})
