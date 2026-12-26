// Text and color: Color families. hsl(), light and dark versions of one color, and contrast.
import { code, codeHas, codeHasNot, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const NOTE = '<div class="note">\n  <strong>Saved</strong>\n  <p>Your trip is in the calendar.</p>\n</div>'

export default makeTopic({
  id: 'color_families',
  title: 'Color families',
  paragraphs: [
    'You have a blue and want the same one, only lighter. In `#3d7bd9`, which numbers would you change? Hard to say. `hsl` is made for people. It asks three simple questions:',
    '- **Hue:** which color? A number on a circle, from 0 to 360\n- **Saturation:** how strong? `0%` is gray, `100%` is as bright as it gets\n- **Lightness:** how light? `0%` is black, `100%` is white, and the pure color is at `50%`',
    code('<style>', '  .a { background-color: hsl(210 80% 90%); }', '  .b { background-color: hsl(210 80% 50%); }', '  .c { background-color: hsl(210 80% 20%); color: white; }', '</style>', '', '<div class="a">The same blue, light</div>', '<div class="b">The same blue</div>', '<div class="c">The same blue, dark</div>'),
    'These places on the circle are worth knowing: `0` is red, `60` yellow, `120` green, `180` turquoise, `240` blue and `300` pink. At `360` you are back at red.',
    'With this you can build a whole page out of **one** hue: a very light version for the background, a strong one for buttons, and a very dark one for the text. It always fits together, because it is one family.',
    '**Contrast** is the difference between the text and what is behind it. If it is too small, people can\'t read your text: in bright sun, on an old screen, or with weak eyes. The rule for websites is a contrast of at least 4.5 to 1 for normal text. Black on white has 21 to 1.',
    'You can\'t see this number, but the tools of your browser show it when you click on a color, and many websites work it out. A good rule of thumb with `hsl`: between text and background, there should be at least 50 points of lightness. Yellow and light green look brighter than their number says, so on white they need even more.',
    'And never let color alone carry the message. About one man in twelve can\'t tell red from green. A word or a sign helps everyone.',
  ],
  sandboxCode: page('.note {\n  background-color: hsl(150 60% 92%);\n  border: 1px solid hsl(150 60% 40%);\n  color: hsl(150 60% 15%);\n  padding: 16px;\n}', NOTE),
  sandboxSnippets: [
    snippet('Around the circle', page('div {\n  padding: 8px;\n}', [0, 60, 120, 180, 240, 300].map((hue) => `<div style="background-color: hsl(${hue} 80% 70%)">${hue}</div>`).join('\n'))),
    snippet('From gray to strong', page('div {\n  padding: 12px;\n}', [0, 30, 60, 100].map((strong) => `<div style="background-color: hsl(20 ${strong}% 60%)">${strong}%</div>`).join('\n'))),
    snippet('Too little contrast', page('p {\n  padding: 12px;\n  background-color: hsl(45 90% 85%);\n}\n\n.bad {\n  color: hsl(45 90% 65%);\n}\n\n.good {\n  color: hsl(45 90% 18%);\n}', '<p class="bad">Can you read this in the sun?</p>\n<p class="good">Can you read this in the sun?</p>')),
  ],
  readMore: MDN('Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Color_contrast', 'MDN: Color contrast'),
  challenges: [
    task('easy', 'A lighter one', {
      prompt: 'Make this green lighter: change only the lightness, from `40%` to `85%`.',
      starter: page('.box {\n  background-color: hsl(120 60% 40%);\n  padding: 24px;\n}', '<div class="box">Mint</div>'),
      hint: 'The lightness is the third number.',
      solution: page('.box {\n  background-color: hsl(120 60% 85%);\n  padding: 24px;\n}', '<div class="box">Mint</div>'),
      tests: [['The box is `hsl(120 60% 85%)`', style('.box', 'background-color', 'hsl(120 60% 85%)')]],
    }),
    task('easy', 'Another hue', {
      prompt: 'Turn this red heading into a blue one, exactly as strong and as light. Blue is at `240` on the circle.',
      starter: page('h1 {\n  color: hsl(0 70% 45%);\n}', '<h1>Winter sale</h1>'),
      hint: 'The hue is the first number.',
      solution: page('h1 {\n  color: hsl(240 70% 45%);\n}', '<h1>Winter sale</h1>'),
      tests: [['The heading is `hsl(240 70% 45%)`', style('h1', 'color', 'hsl(240 70% 45%)')]],
    }),
    task('easy', 'Take the color out', {
      prompt: 'Yesterday\'s news should be gray. Set the saturation of its background to `0%`. The other two numbers stay.',
      starter: page('.news {\n  padding: 16px;\n  background-color: hsl(30 90% 80%);\n}\n\n.yesterday {\n  background-color: hsl(30 90% 80%);\n}', '<div class="news">Today: free ice cream</div>\n<div class="news yesterday">Yesterday: rain</div>'),
      hint: 'The saturation is the second number. Change it in the rule for `.yesterday`.',
      solution: page('.news {\n  padding: 16px;\n  background-color: hsl(30 90% 80%);\n}\n\n.yesterday {\n  background-color: hsl(30 0% 80%);\n}', '<div class="news">Today: free ice cream</div>\n<div class="news yesterday">Yesterday: rain</div>'),
      tests: [['Yesterday is gray', style('.yesterday', 'background-color', 'hsl(30 0% 80%)')], ['Today still has its color', style('.news:not(.yesterday)', 'background-color', 'hsl(30 90% 80%)')]],
    }),
    task('medium', 'One family', {
      prompt: 'Color this note with the hue `280` and a saturation of `60%` everywhere. The background has a lightness of `94%`, the text `20%`, and the border (`2px solid`) `50%`.',
      starter: page('.note {\n  padding: 16px;\n}', NOTE),
      hint: 'Three lines in the rule, and in each only the last number is different.',
      solution: page('.note {\n  padding: 16px;\n  background-color: hsl(280 60% 94%);\n  color: hsl(280 60% 20%);\n  border: 2px solid hsl(280 60% 50%);\n}', NOTE),
      tests: [['The background is right', style('.note', 'background-color', 'hsl(280 60% 94%)')], ['The text is right', style('.note', 'color', 'hsl(280 60% 20%)')], ['The border is right', style('.note', 'border', '2px solid hsl(280 60% 50%)')]],
    }),
    task('medium', 'Hard to read', {
      prompt: 'The text on this button is much too pale. Keep the background. Make the text the same hue and saturation, with a lightness of `15%`.',
      starter: page('.button {\n  display: inline-block;\n  padding: 12px 24px;\n  background-color: hsl(50 90% 70%);\n  color: hsl(50 90% 80%);\n}', '<a class="button" href="#">Buy a ticket</a>'),
      hint: 'Only the last number of `color` changes.',
      solution: page('.button {\n  display: inline-block;\n  padding: 12px 24px;\n  background-color: hsl(50 90% 70%);\n  color: hsl(50 90% 15%);\n}', '<a class="button" href="#">Buy a ticket</a>'),
      tests: [['The text is dark now', style('.button', 'color', 'hsl(50 90% 15%)')], ['The background is the same', style('.button', 'background-color', 'hsl(50 90% 70%)')]],
    }),
    task('medium', 'Not by color alone', {
      prompt: 'Two trains, one green and one red. Someone who can\'t tell these colors apart doesn\'t know which one is late.\n\nPut the word in front: `On time: ` before `Boston`, and `Late: ` before `Chicago`, each in a `strong` element with its colon.',
      starter: page('.ok {\n  color: hsl(120 60% 25%);\n}\n\n.late {\n  color: hsl(0 70% 40%);\n}', '<p class="ok">Boston</p>\n<p class="late">Chicago</p>'),
      hint: '`<p class="ok"><strong>On time:</strong> Boston</p>`, and the same for the other one.',
      solution: page('.ok {\n  color: hsl(120 60% 25%);\n}\n\n.late {\n  color: hsl(0 70% 40%);\n}', '<p class="ok"><strong>On time:</strong> Boston</p>\n<p class="late"><strong>Late:</strong> Chicago</p>'),
      tests: [['Boston is on time', text('p.ok', 'On time: Boston')], ['Its word is strong', text('.ok > strong', 'On time:')], ['Chicago is late', text('p.late', 'Late: Chicago')], ['Its word is strong', text('.late > strong', 'Late:')], ['The colors are still there', style('.late', 'color', 'hsl(0 70% 40%)')]],
    }),
    task('hard', 'Three signs, one recipe', {
      prompt: 'Three notes that differ only in their hue: `.info` is `210`, `.good` is `140` and `.bad` is `0`. Each has a background with `80%` and `92%`, and text with `80%` and `22%`.',
      starter: page('.note {\n  padding: 12px;\n  margin-bottom: 8px;\n}', '<p class="note info">Info: The shop closes at 6.</p>\n<p class="note good">Done: Your order is on its way.</p>\n<p class="note bad">Sorry: The card was refused.</p>'),
      hint: 'Write the rule for `.info`, copy it twice, and change the first number.',
      solution: page('.note {\n  padding: 12px;\n  margin-bottom: 8px;\n}\n\n.info {\n  background-color: hsl(210 80% 92%);\n  color: hsl(210 80% 22%);\n}\n\n.good {\n  background-color: hsl(140 80% 92%);\n  color: hsl(140 80% 22%);\n}\n\n.bad {\n  background-color: hsl(0 80% 92%);\n  color: hsl(0 80% 22%);\n}', '<p class="note info">Info: The shop closes at 6.</p>\n<p class="note good">Done: Your order is on its way.</p>\n<p class="note bad">Sorry: The card was refused.</p>'),
      tests: [['The background of `.info`', style('.info', 'background-color', 'hsl(210 80% 92%)')], ['The text of `.info`', style('.info', 'color', 'hsl(210 80% 22%)')], ['The background of `.good`', style('.good', 'background-color', 'hsl(140 80% 92%)')], ['The text of `.good`', style('.good', 'color', 'hsl(140 80% 22%)')], ['The background of `.bad`', style('.bad', 'background-color', 'hsl(0 80% 92%)')], ['The text of `.bad`', style('.bad', 'color', 'hsl(0 80% 22%)')]],
    }),
    task('hard', 'The other side', {
      prompt: 'Two colors on opposite sides of the circle stand out against each other. They are `180` apart.\n\nThe page has the hue `200`. Give the badge the opposite hue, with the saturation `90%` and the lightness `60%`, and its text the same hue with `90%` and `10%`.',
      starter: page('body {\n  background-color: hsl(200 50% 90%);\n}\n\n.badge {\n  padding: 4px 12px;\n}', '<h1>Swim school <span class="badge">new</span></h1>'),
      hint: '200 plus 180 is 380, and after 360 the circle starts again. So it is 20.',
      solution: page('body {\n  background-color: hsl(200 50% 90%);\n}\n\n.badge {\n  padding: 4px 12px;\n  background-color: hsl(20 90% 60%);\n  color: hsl(20 90% 10%);\n}', '<h1>Swim school <span class="badge">new</span></h1>'),
      tests: [['The badge has the opposite hue', style('.badge', 'background-color', 'hsl(20 90% 60%)')], ['Its text, too', style('.badge', 'color', 'hsl(20 90% 10%)')], ['The page is the same', style('body', 'background-color', 'hsl(200 50% 90%)')]],
    }),
    task('expert', 'A page from one hue', {
      prompt: 'Build the look of this page from the single hue `165`:\n\n- the page: `40%` and `95%`, with text in `40%` and `15%`\n- the heading: `70%` and `25%`\n- the button: background `70%` and `30%`, text in `40%` and `97%`\n- the small print: `20%` and `35%`',
      starter: page('.button {\n  display: inline-block;\n  padding: 10px 20px;\n  text-decoration: none;\n}', '<h1>Tea from the hills</h1>\n<p>Picked by hand, dried in the wind.</p>\n<a class="button" href="#">Order a box</a>\n<p><small>We ship on Mondays.</small></p>'),
      hint: 'Rules for `body`, `h1`, `.button` and `small`. Every color starts with `hsl(165 …`.',
      solution: page('body {\n  background-color: hsl(165 40% 95%);\n  color: hsl(165 40% 15%);\n}\n\nh1 {\n  color: hsl(165 70% 25%);\n}\n\n.button {\n  display: inline-block;\n  padding: 10px 20px;\n  text-decoration: none;\n  background-color: hsl(165 70% 30%);\n  color: hsl(165 40% 97%);\n}\n\nsmall {\n  color: hsl(165 20% 35%);\n}', '<h1>Tea from the hills</h1>\n<p>Picked by hand, dried in the wind.</p>\n<a class="button" href="#">Order a box</a>\n<p><small>We ship on Mondays.</small></p>'),
      tests: [['The background of the page', style('body', 'background-color', 'hsl(165 40% 95%)')], ['The text', style('p', 'color', 'hsl(165 40% 15%)')], ['The heading', style('h1', 'color', 'hsl(165 70% 25%)')], ['The background of the button', style('.button', 'background-color', 'hsl(165 70% 30%)')], ['The text of the button', style('.button', 'color', 'hsl(165 40% 97%)')], ['The small print', style('small', 'color', 'hsl(165 20% 35%)')]],
    }),
    task('expert', 'Dark, but readable', {
      prompt: 'Somebody turned this page dark and forgot half of it. Every pair of text and background needs at least 50 points of lightness between them. Change only the **lightness**, and only in the three colors that need it:\n\n- the text of the page becomes `90%`\n- the link becomes `75%`\n- the text on the yellow label becomes `10%`',
      starter: page('body {\n  background-color: hsl(230 30% 12%);\n  color: hsl(230 30% 30%);\n}\n\na {\n  color: hsl(200 90% 25%);\n}\n\n.label {\n  background-color: hsl(48 95% 60%);\n  color: hsl(48 95% 50%);\n  padding: 4px 8px;\n}', '<h1>Night sky</h1>\n<p>Tonight you can see <a href="#">Saturn</a>. <span class="label">clear sky</span></p>'),
      hint: 'In each `color`, change the last number. The backgrounds stay.',
      solution: page('body {\n  background-color: hsl(230 30% 12%);\n  color: hsl(230 30% 90%);\n}\n\na {\n  color: hsl(200 90% 75%);\n}\n\n.label {\n  background-color: hsl(48 95% 60%);\n  color: hsl(48 95% 10%);\n  padding: 4px 8px;\n}', '<h1>Night sky</h1>\n<p>Tonight you can see <a href="#">Saturn</a>. <span class="label">clear sky</span></p>'),
      tests: [['The text of the page', style('p', 'color', 'hsl(230 30% 90%)')], ['The link', style('a', 'color', 'hsl(200 90% 75%)')], ['The text on the label', style('.label', 'color', 'hsl(48 95% 10%)')], ['The page is still dark', style('body', 'background-color', 'hsl(230 30% 12%)')], ['The label is still yellow', style('.label', 'background-color', 'hsl(48 95% 60%)')], ['There is still one label', count('.label', 1)]],
    }),
  ],
  questions: [
    mc('What are the three parts of `hsl`?', ['Hue, saturation, lightness', 'Height, size, length', 'Hot, soft, light', 'Hex, strong, low'], 0, 'Which color, how strong, how light.'),
    mc('Which color is `hsl(0 100% 50%)`?', ['Red', 'Black', 'White', 'Green'], 0, 'The circle starts with red.', shows('<style>p { color: hsl(0 100% 50%); }</style><p>a</p>', style('p', 'color', 'red'))),
    mc('What do you get with a lightness of `100%`?', ['White, whatever the hue is', 'The strongest color', 'Black', 'Nothing'], 0, 'And `0%` is always black.', shows('<style>p { color: hsl(200 80% 100%); }</style><p>a</p>', style('p', 'color', 'white'))),
    mc('Which color is a darker version of `hsl(30 80% 60%)`?', ['`hsl(30 80% 30%)`', '`hsl(30 80% 90%)`', '`hsl(15 80% 60%)`', '`hsl(30 0% 60%)`'], 0, 'Only the lightness gets smaller.'),
    mc('What does a saturation of `0%` give?', ['A gray', 'A bright color', 'Red', 'A see-through color'], 0, 'Then the hue doesn\'t matter anymore.', shows('<style>p { color: hsl(120 0% 50%); }</style><p>a</p>', style('p', 'color', 'hsl(300 0% 50%)'))),
    mc('What is contrast?', ['The difference between text and background', 'The number of colors on a page', 'The size of the letters', 'The brightness of the screen'], 0, 'If it is too small, the text is hard to read.'),
    mc('Which pair is the easiest to read?', ['Lightness 15% on 95%', 'Lightness 45% on 60%', 'Lightness 80% on 95%', 'Lightness 30% on 40%'], 0, '80 points lie between the two.'),
    mc('Why isn\'t a red border enough to show a mistake in a form?', ['Some people can\'t see the red', 'Red is not allowed on websites', 'Borders are too thin', 'Red means "correct" in some browsers'], 0, 'A word such as "Missing" helps everyone.'),
    qShort('Which hue is green? Write the number.', '120', 'Red is 0, green 120 and blue 240.', shows('<style>p { color: hsl(120 100% 50%); }</style><p>a</p>', style('p', 'color', '#00ff00'))),
  ],
})
