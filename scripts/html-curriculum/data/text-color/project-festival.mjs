// Text and color side quest (hard): A festival with three stages. One component, many themes.
import { codeHas, codeHasNot, column, count, exists, fits, gap, makeProject, mc, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const act = (stage, time, name) => `  <li class="act ${stage}"><span class="time">${time}</span> ${name}</li>`
const PLAN = `<ul class="plan">\n${[act('lake', '18:00', 'The Quiet Frogs'), act('wood', '19:30', 'Mira Stone'), act('hill', '21:00', 'Brass & Bones').replace('&', '&amp;')].join('\n')}\n</ul>`
const HEAD = '<div class="head">\n  <h1>Three Stages</h1>\n  <p>July 9, all night long</p>\n</div>'
const LEGEND = '<ul class="legend">\n  <li class="lake">Lake</li>\n  <li class="wood">Wood</li>\n  <li class="hill">Hill</li>\n</ul>'
const HUES = '.lake {\n  --hue: 200;\n}\n\n.wood {\n  --hue: 130;\n}\n\n.hill {\n  --hue: 25;\n}'
const BODY = 'body {\n  margin: 0;\n  background-color: hsl(250 40% 10%);\n  color: hsl(250 40% 95%);\n  font-family: system-ui, sans-serif;\n}'
const HEAD_CSS = '.head {\n  background: linear-gradient(135deg, hsl(250 70% 35%), hsl(310 70% 40%));\n  padding: 3rem 1.25rem;\n  text-align: center;\n}\n\nh1 {\n  font-size: 2.5rem;\n  font-weight: 900;\n  text-transform: uppercase;\n  letter-spacing: 2px;\n  line-height: 1.1;\n  margin: 0;\n  text-shadow: 0 4px 12px rgb(0 0 0 / 40%);\n}'
const PLAN_CSS = '.plan {\n  list-style: none;\n  padding: 1.25rem;\n  margin: 0;\n}\n\n.act {\n  background-color: hsl(var(--hue) 50% 18%);\n  border-left: 6px solid hsl(var(--hue) 80% 60%);\n  padding: 1rem;\n  margin-bottom: 0.75rem;\n}\n\n.time {\n  color: hsl(var(--hue) 80% 75%);\n  font-weight: 700;\n}'
const LEGEND_CSS = '.legend {\n  list-style: none;\n  padding: 0 1.25rem;\n  display: flex;\n  gap: 0.75rem;\n}\n\n.legend li {\n  background-color: hsl(var(--hue) 80% 60%);\n  color: hsl(var(--hue) 80% 10%);\n  padding: 0.25rem 0.75rem;\n  border-radius: 1rem;\n}'

export default makeProject('hard', {
  id: 'proj_festival',
  title: 'A festival with three stages',
  paragraphs: [
    'A music festival has three stages: at the lake, in the wood and on the hill. Each has its own color, on the plan, in the list and later on the T-shirts. In this side quest you build the page with the program of the evening.',
    'The interesting part is the system behind it. You could write every color three times. But you will write **one** recipe for a card, and each stage only brings its hue:',
    code3('.act {', '  background-color: hsl(var(--hue) 50% 18%);', '}', '', '.lake {', '  --hue: 200;', '}'),
    'If a fourth stage opens next year, it takes three lines.',
    'The page is dark, because people will read it at night in a field. So the colors need a high lightness for text, and a low one for backgrounds.',
    'You build it from the inside out: the hues, a card, the list, the head of the page, and at the end the whole thing.',
  ],
  sandboxCode: page(`${HUES}\n\n${PLAN_CSS}`, PLAN),
  sandboxSnippets: [
    snippet('One recipe, any hue', page('div {\n  background-color: hsl(var(--hue) 50% 18%);\n  border-left: 6px solid hsl(var(--hue) 80% 60%);\n  color: white;\n  padding: 12px;\n  margin-bottom: 6px;\n}', [0, 60, 120, 180, 240, 300].map((hue) => `<div style="--hue: ${hue}">--hue: ${hue}</div>`).join('\n'))),
    snippet('Pills', page('span {\n  background-color: gold;\n  padding: 4px 12px;\n  border-radius: 16px;\n}', '<span>round</span> <span>as a pill</span>')),
  ],
  challenges: [
    task('easy', 'Three hues', {
      prompt: 'Give each stage its hue, as the variable `--hue`: `.lake` is `200`, `.wood` is `130` and `.hill` is `25`. The recipe for the cards is ready.',
      starter: page('.act {\n  background-color: hsl(var(--hue) 60% 80%);\n  padding: 1rem;\n}', PLAN),
      hint: 'Three short rules with one line each, such as `--hue: 200;`.',
      solution: page(`.act {\n  background-color: hsl(var(--hue) 60% 80%);\n  padding: 1rem;\n}\n\n${HUES}`, PLAN),
      tests: [['The lake is blue', style('.lake', 'background-color', 'hsl(200 60% 80%)')], ['The wood is green', style('.wood', 'background-color', 'hsl(130 60% 80%)')], ['The hill is orange', style('.hill', 'background-color', 'hsl(25 60% 80%)')], ['Only the recipe has a background', codeHasNot('background[\\s\\S]*background')]],
    }),
    task('medium', 'The recipe for a card', {
      prompt: 'Now the real recipe, for a dark page. Every color uses `--hue`:\n\n- `.act`: background `50%` and `18%`, a `border-left` of `6px solid` with `80%` and `60%`, a padding of `1rem` and `0.75rem` of space below\n- `.time`: the color with `80%` and `75%`, and the weight `700`',
      starter: page(`body {\n  background-color: hsl(250 40% 10%);\n  color: white;\n}\n\n${HUES}`, PLAN),
      hint: 'The border is `6px solid hsl(var(--hue) 80% 60%)`.',
      solution: page(`body {\n  background-color: hsl(250 40% 10%);\n  color: white;\n}\n\n${HUES}\n\n.act {\n  background-color: hsl(var(--hue) 50% 18%);\n  border-left: 6px solid hsl(var(--hue) 80% 60%);\n  padding: 1rem;\n  margin-bottom: 0.75rem;\n}\n\n.time {\n  color: hsl(var(--hue) 80% 75%);\n  font-weight: 700;\n}`, PLAN),
      tests: [['The background at the lake', style('.lake', 'background-color', 'hsl(200 50% 18%)')], ['The background on the hill', style('.hill', 'background-color', 'hsl(25 50% 18%)')], ['The line in the wood', style('.wood', 'border-left', '6px solid hsl(130 80% 60%)')], ['The padding is 16 pixels', style('.act', 'padding', '16px')], ['12 pixels below each card', style('.act', 'margin-bottom', '12px')], ['The time at the lake', style('.lake .time', 'color', 'hsl(200 80% 75%)')], ['The time on the hill', style('.hill .time', 'color', 'hsl(25 80% 75%)')], ['The times have the weight 700', style('.time', 'font-weight', '700')], ['Every hue stands there only once', codeHasNot('\\b(200|130)\\b[\\s\\S]*\\b\\1\\b')]],
    }),
    task('medium', 'One more act', {
      prompt: 'The Night Owls play at the lake at `23:00`. Add them as the last item, built like the others. Then take the markers of the list away, and the space on its left.',
      starter: page(`${HUES}\n\n.act {\n  background-color: hsl(var(--hue) 60% 80%);\n  padding: 1rem;\n  margin-bottom: 0.75rem;\n}`, PLAN),
      hint: 'Copy the first item and change the time and the name. In the CSS, `.plan` gets `list-style: none;` and `padding: 0;`.',
      solution: page(`${HUES}\n\n.act {\n  background-color: hsl(var(--hue) 60% 80%);\n  padding: 1rem;\n  margin-bottom: 0.75rem;\n}\n\n.plan {\n  list-style: none;\n  padding: 0;\n}`, PLAN.replace('\n</ul>', `\n${act('lake', '23:00', 'The Night Owls')}\n</ul>`)),
      tests: [['There are four acts', count('.plan > li.act', 4)], ['The last one is right', text('.plan > li:last-child', '23:00 The Night Owls')], ['Its time is marked', text('.plan > li:last-child > .time', '23:00')], ['It is at the lake', style('.plan > li:last-child', 'background-color', 'hsl(200 60% 80%)')], ['There are no markers', style('.plan', 'list-style-type', 'none')], ['There is no space on the left', style('.plan', 'padding-left', '0px')]],
    }),
    task('hard', 'Loud letters', {
      prompt: 'The head of the page may be loud:\n\n- `.head`: a gradient at `135deg` from `hsl(250 70% 35%)` to `hsl(310 70% 40%)`, a padding of `3rem 1.25rem`, centered `white` text\n- `h1`: `2.5rem` big, the weight `900`, capitals, `2px` between the letters, a line height of `1.1`, no margin\n- its shadow: not moved to the side, `4px` down, `12px` blurred, black with `40%`',
      starter: page('body {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n}', HEAD),
      hint: 'The shadow is `0 4px 12px rgb(0 0 0 / 40%)`.',
      solution: page(`body {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n}\n\n${HEAD_CSS.replace('  text-align: center;\n', '  text-align: center;\n  color: white;\n')}`, HEAD),
      tests: [['The gradient is right', style('.head', 'background-image', 'linear-gradient(135deg, hsl(250 70% 35%), hsl(310 70% 40%))')], ['The padding is right', style('.head', 'padding', '48px 20px')], ['The text is centered', style('.head', 'text-align', 'center')], ['It is white', style('.head h1, .head p', 'color', 'white')], ['The title is 40 pixels big', style('h1', 'font-size', '40px')], ['Its weight is 900', style('h1', 'font-weight', '900')], ['It is in capitals', style('h1', 'text-transform', 'uppercase')], ['2 pixels between the letters', style('h1', 'letter-spacing', '2px')], ['The line height is `1.1`', style('h1', 'line-height', '1.1')], ['It has no margin', style('h1', 'margin', '0px')], ['The shadow is right', style('h1', 'text-shadow', '0 4px 12px rgb(0 0 0 / 40%)')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'Which color is which?', {
      prompt: 'People need a legend. Turn this list into a row of pills:\n\n- `.legend`: no markers, no padding, in a row, `0.75rem` apart\n- its items: background `80%` and `60%` of their hue, text `80%` and `10%`, a padding of `0.25rem 0.75rem`, corners of `1rem`',
      starter: page(HUES, LEGEND),
      hint: 'The hue comes from the class on each item, so one rule for `.legend li` is enough.',
      solution: page(`${HUES}\n\n${LEGEND_CSS.replace('padding: 0 1.25rem;', 'padding: 0;')}`, LEGEND),
      tests: [['There are no markers', style('.legend', 'list-style-type', 'none')], ['The pills stand in a row', row('.legend > li')], ['They are 12 pixels apart', gap('.legend > li', 12)], ['The lake has its color', style('.legend .lake', 'background-color', 'hsl(200 80% 60%)')], ['The hill has its color', style('.legend .hill', 'background-color', 'hsl(25 80% 60%)')], ['The text in the wood is dark', style('.legend .wood', 'color', 'hsl(130 80% 10%)')], ['The padding is right', style('.legend li', 'padding', '4px 12px')], ['The corners are round', style('.legend li', 'border-radius', '16px')]],
    }),
    task('expert', 'The whole festival', {
      prompt: 'All the parts are here, but the page isn\'t finished:\n\n- the page has no margin, the background `hsl(250 40% 10%)`, the text `hsl(250 40% 95%)`, and the font `system-ui`, or else `sans-serif`\n- a fourth stage opens: `.tent` with the hue `320`. Add it to the legend, as `Tent`\n- in the plan, `DJ Pillow` plays there at `22:00`. The program has to stay in the order of the times\n- below the plan, add a paragraph with the class `note`: `Bring a flashlight.` It is slanted, centered, and `0.9rem` big',
      starter: page([HUES, HEAD_CSS, LEGEND_CSS, PLAN_CSS].join('\n\n'), [HEAD, LEGEND, PLAN.replace('\n</ul>', `\n${act('lake', '23:00', 'The Night Owls')}\n</ul>`)].join('\n\n')),
      hint: 'The new act stands between `21:00` and `23:00`. For the stage itself, one rule with `--hue: 320;` is enough.',
      solution: page([BODY, HUES, '.tent {\n  --hue: 320;\n}', HEAD_CSS, LEGEND_CSS, PLAN_CSS, '.note {\n  font-style: italic;\n  text-align: center;\n  font-size: 0.9rem;\n}'].join('\n\n'), [HEAD, LEGEND.replace('\n</ul>', '\n  <li class="tent">Tent</li>\n</ul>'), PLAN.replace('\n</ul>', `\n${act('tent', '22:00', 'DJ Pillow')}\n${act('lake', '23:00', 'The Night Owls')}\n</ul>`), '<p class="note">Bring a flashlight.</p>'].join('\n\n')),
      tests: [['The page has no margin', style('body', 'margin', '0px')], ['It is dark', style('body', 'background-color', 'hsl(250 40% 10%)')], ['The text is light', style('.act', 'color', 'hsl(250 40% 95%)')], ['The font is right', style('body', 'font-family', 'system-ui, sans-serif')], ['The legend has four stages', count('.legend > li', 4)], ['The tent is in it', text('.legend > li.tent', 'Tent')], ['It has its own color', style('.legend > .tent', 'background-color', 'hsl(320 80% 60%)')], ['The plan has five acts', count('.plan > .act', 5)], ['`DJ Pillow` is the fourth', text('.plan > li:nth-child(4)', '22:00 DJ Pillow')], ['The act has the color of the tent', style('.plan > li:nth-child(4)', 'border-left', '6px solid hsl(320 80% 60%)')], ['The last one is still at 23:00', text('.plan > li:last-child > .time', '23:00')], ['The acts stand below each other', column('.act')], ['The note is there', text('p.note', 'Bring a flashlight.')], ['It is slanted', style('.note', 'font-style', 'italic')], ['It is centered', style('.note', 'text-align', 'center')], ['It is `0.9rem` big', style('.note', 'font-size', '0.9rem')], ['Everything is in the right order', order('.head', '.legend', '.plan', '.note')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('A new stage opens. What does it need in the CSS?', ['A rule that sets its `--hue`', 'A new recipe for the cards', 'A new font', 'Its own page'], 0, 'The recipe takes the hue and does the rest.', shows('<style>.act { color: hsl(var(--hue) 80% 40%); } .new { --hue: 50; }</style><p class="act new">a</p>', style('p', 'color', 'hsl(50 80% 40%)'))),
    mc('What does `hsl(var(--hue) 80% 75%)` become if `--hue` is `25`?', ['`hsl(25 80% 75%)`', '`hsl(80 25% 75%)`', '`hsl(105 80% 75%)`', 'Nothing, that is a mistake'], 0, 'The value is simply put in its place.', shows('<style>p { --hue: 25; color: hsl(var(--hue) 80% 75%); }</style><p>a</p>', style('p', 'color', 'hsl(25 80% 75%)'))),
    mc('Which lightness fits text on a dark page?', ['`90%`', '`10%`', '`25%`', '`0%`'], 0, 'Light text on a dark background, with a big difference.'),
    mc('Why does the page have a legend?', ['A color means nothing until someone says what it stands for', 'Every website must have one', 'It makes the page longer', 'It is needed for the variables'], 0, 'And whoever can\'t tell the colors apart can still read the words.'),
    mc('How do you turn a box into a pill?', ['With a `border-radius` that is at least half its height', 'With `border: pill`', 'With `opacity: 0.5`', 'With a `padding` of 0'], 0, 'Then the two ends are half circles.'),
    qShort('In `text-shadow: 0 4px 12px black`, how many pixels is the shadow moved down? Write only the number.', '4', 'The first value is for the side, the second for down.', shows('<style>p { text-shadow: 0 4px 12px black; }</style><p>a</p>', style('p', 'text-shadow', 'black 0px 4px 12px'))),
  ],
})

/** CSS alone, as text without a "Try it" button. */
function code3(...lines) {
  return `\`\`\`text\n${lines.join('\n')}\n\`\`\``
}
