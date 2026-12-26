// Text and color side quest (easy): A poster with one quote. Fonts, sizes, spacing and a gradient.
import { codeHas, count, fits, makeProject, mc, order, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const HTML = '<div class="poster">\n  <p class="label">thought of the day</p>\n  <blockquote>The best time to plant a tree was twenty years ago. The second best time is now.</blockquote>\n  <p class="from">an old saying</p>\n</div>'
const POSTER = '.poster {\n  background: linear-gradient(to bottom right, hsl(150 50% 25%), hsl(190 60% 25%));\n  color: white;\n  padding: 3rem 1.5rem;\n  text-align: center;\n}'
const LABEL = '.label {\n  text-transform: uppercase;\n  letter-spacing: 3px;\n  font-size: 0.75rem;\n}'
const QUOTE = 'blockquote {\n  font-family: Georgia, serif;\n  font-size: 1.75rem;\n  line-height: 1.3;\n  margin: 1.5rem 0;\n}'
const FROM = '.from {\n  font-style: italic;\n  color: rgb(255 255 255 / 80%);\n}'

export default makeProject('easy', {
  id: 'proj_poster',
  title: 'A poster with one quote',
  paragraphs: [
    'Three lines of text and nothing else: a poster lives from its letters and its colors. In this side quest you design one.',
    'Every text on it has a job, and you can see that at once:',
    '- the **quote** is what counts: large, in a font like in a book\n- the **label** above it is small, in capitals with space between them\n- the **source** below it is slanted and a little paler',
    'Designers call this a hierarchy. Nobody should have to think about where to look first.',
    'The background is a quiet gradient between two dark colors that are neighbors on the circle. That way white text can be read everywhere on it.',
  ],
  sandboxCode: page(POSTER, HTML),
  sandboxSnippets: [
    snippet('All the same', page('.poster {\n  background-color: hsl(170 50% 25%);\n  color: white;\n  padding: 24px;\n}', HTML)),
    snippet('Two neighbors', page('div {\n  color: white;\n  padding: 30px;\n  margin-bottom: 8px;\n}', '<div style="background: linear-gradient(to right, hsl(150 50% 25%), hsl(190 60% 25%))">Neighbors: quiet</div>\n<div style="background: linear-gradient(to right, hsl(0 90% 50%), hsl(180 90% 40%))">Opposites: loud</div>')),
  ],
  challenges: [
    task('easy', 'The words', {
      prompt: 'Write the HTML: a `div` with the class `poster`, and in it\n\n- a paragraph with the class `label`: `thought of the day`\n- a `blockquote`: `Fall seven times, stand up eight.`\n- a paragraph with the class `from`: `a Japanese saying`',
      hint: 'Three elements inside the `div`, one below the other.',
      solution: '<div class="poster">\n  <p class="label">thought of the day</p>\n  <blockquote>Fall seven times, stand up eight.</blockquote>\n  <p class="from">a Japanese saying</p>\n</div>',
      tests: [['The label is right', text('.poster > p.label', 'thought of the day')], ['The quote is right', text('.poster > blockquote', 'Fall seven times, stand up eight.')], ['The source is right', text('.poster > p.from', 'a Japanese saying')], ['Everything is in the right order', order('.label', 'blockquote', '.from')]],
    }),
    task('easy', 'The background', {
      prompt: 'Give the poster a gradient `to bottom right`, from `hsl(150 50% 25%)` to `hsl(190 60% 25%)`. The text is `white` and centered, and the padding is `3rem 1.5rem`.',
      starter: page('.poster {\n  \n}', HTML),
      hint: '`background: linear-gradient(to bottom right, …, …);`',
      solution: page(POSTER, HTML),
      tests: [['The gradient is right', style('.poster', 'background-image', 'linear-gradient(to bottom right, hsl(150 50% 25%), hsl(190 60% 25%))')], ['The text is white', style('.poster p', 'color', 'white')], ['It is centered', style('.poster', 'text-align', 'center')], ['The padding is right', style('.poster', 'padding', '48px 24px')]],
    }),
    task('medium', 'The quote', {
      prompt: 'The quote is in `Georgia`, or else `serif`, `1.75rem` big, with a line height of `1.3`. Its margin is `1.5rem` above and below, and `0` at the sides.',
      starter: page(POSTER, HTML),
      hint: 'A rule for `blockquote`. The margin is `1.5rem 0`.',
      solution: page(`${POSTER}\n\n${QUOTE}`, HTML),
      tests: [['The font is right', style('blockquote', 'font-family', 'Georgia, serif')], ['It is 28 pixels big', style('blockquote', 'font-size', '28px')], ['The line height is `1.3`', style('blockquote', 'line-height', '1.3')], ['The margin is right', style('blockquote', 'margin', '24px 0px')]],
    }),
    task('medium', 'The label', {
      prompt: 'The label is in capitals, `0.75rem` big, with `3px` between the letters. Do it with CSS, the HTML stays as it is.',
      starter: page(`${POSTER}\n\n${QUOTE}`, HTML),
      hint: '`text-transform`, `font-size` and `letter-spacing`.',
      solution: page(`${POSTER}\n\n${QUOTE}\n\n${LABEL}`, HTML),
      tests: [['It is shown in capitals', style('.label', 'text-transform', 'uppercase')], ['It is 12 pixels big', style('.label', 'font-size', '12px')], ['3 pixels between the letters', style('.label', 'letter-spacing', '3px')], ['The HTML is the same', text('.label', 'thought of the day')]],
    }),
    task('hard', 'The source', {
      prompt: 'The source is slanted, and its color is white with `80%`. Don\'t use `opacity`.\n\nThen put a short line above it: a `border-top` of `1px solid` in white with `40%`, on the element itself, with a `padding-top` of `1rem`.',
      starter: page(`${POSTER}\n\n${QUOTE}\n\n${LABEL}`, HTML),
      hint: 'White with 80% is `rgb(255 255 255 / 80%)`.',
      solution: page(`${POSTER}\n\n${QUOTE}\n\n${LABEL}\n\n.from {\n  font-style: italic;\n  color: rgb(255 255 255 / 80%);\n  border-top: 1px solid rgb(255 255 255 / 40%);\n  padding-top: 1rem;\n}`, HTML),
      tests: [['It is slanted', style('.from', 'font-style', 'italic')], ['It is a little paler', style('.from', 'color', 'rgb(255 255 255 / 80%)')], ['There is a line above it', style('.from', 'border-top', '1px solid rgb(255 255 255 / 40%)')], ['16 pixels between line and text', style('.from', 'padding-top', '16px')], ['It has no `opacity`', style('.from', 'opacity', '1')]],
    }),
    task('expert', 'Your own poster', {
      prompt: 'Now design a poster with a sentence that **you** like, in your own colors. It needs:\n\n- a `div` with the class `poster`, and in it a `p.label`, a `blockquote` and a `p.from`\n- a gradient in the background, and centered text\n- a quote that is `2rem` big, with a line height of `1.2`\n- a label in capitals\n- a slanted source\n\nIt has to fit on a phone.',
      hint: 'Take your last page, and change the words and the two hues. If the text is hard to read, make both colors darker.',
      solution: page('.poster {\n  background: linear-gradient(hsl(260 50% 25%), hsl(300 50% 25%));\n  color: white;\n  padding: 3rem 1.5rem;\n  text-align: center;\n}\n\n.label {\n  text-transform: uppercase;\n  letter-spacing: 2px;\n}\n\nblockquote {\n  font-size: 2rem;\n  line-height: 1.2;\n  margin: 1.5rem 0;\n}\n\n.from {\n  font-style: italic;\n}', '<div class="poster">\n  <p class="label">for Mondays</p>\n  <blockquote>First coffee, then the world.</blockquote>\n  <p class="from">my neighbor</p>\n</div>'),
      tests: [['All three texts are in the poster', count('.poster > .label, .poster > blockquote, .poster > .from', 3)], ['The background is a gradient', codeHas('\\.poster\\s*\\{[^}]*background(-image)?\\s*:[^;}]*gradient\\(')], ['The text is centered', style('.poster', 'text-align', 'center')], ['The quote is 32 pixels big', style('blockquote', 'font-size', '32px')], ['Its line height is `1.2`', style('blockquote', 'line-height', '1.2')], ['The label is in capitals', style('.label', 'text-transform', 'uppercase')], ['The source is slanted', style('.from', 'font-style', 'italic')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What is a hierarchy in design?', ['You see at once what is most important', 'All the texts are equally big', 'The boss chooses the colors', 'The page has many levels of lists'], 0, 'Size, weight and color guide the eye.'),
    mc('Why does the quote have a smaller line height than normal text?', ['Large letters need less space between the lines', 'Quotes are always tight', 'Georgia has no line height', 'White text needs less space'], 0, 'About 1.2 to 1.3 is enough for large text.'),
    mc('Which two hues make a quiet gradient?', ['`200` and `230`', '`0` and `180`', '`60` and `240`', '`120` and `300`'], 0, 'They are neighbors on the circle. The others are opposites.'),
    mc('Why is the label not typed in capitals in the HTML?', ['The look is the job of CSS, and it is easy to change', 'HTML has no capitals', 'Capitals take more memory', 'The browser would make them small again'], 0, 'And some screen readers would spell the word letter by letter.', shows('<style>p { text-transform: uppercase; }</style><p>abc</p>', text('p', 'abc'))),
    mc('How many fonts should a poster have?', ['One or two', 'One for each line', 'At least five', 'None'], 0, 'More looks restless.'),
    qShort('Which element is for a longer quote? Write only its name.', 'blockquote', 'It has a margin at the sides, until you change it.', shows('<blockquote>a</blockquote>', style('blockquote', 'margin-left', '40px'))),
  ],
})
