// Grid side quest (easy): A plan for a garden. Drawn with words.
import { count, fits, makeProject, mc, page, PHONE, qShort, snippet, style, task, text } from '../_builders.mjs'
import { on, sheet, styled } from '../_css.mjs'

const BEDS = [['pond', 'Pond'], ['roses', 'Roses'], ['beans', 'Beans'], ['path', 'Path'], ['shed', 'Shed'], ['weeds', 'Weeds']]
const beds = (list) => `<div class="garden">\n${list.map(([cls, words]) => `  <div class="bed ${cls}">${words}</div>`).join('\n')}\n</div>`
const HTML = beds(BEDS)
const S1 = '.garden{display:grid;grid-template-columns:repeat(4, 1fr);grid-auto-rows:70px;gap:6px;background-color:olivedrab;padding:6px}'
const S2 = '.bed{display:grid;place-items:center;border-radius:10px;background-color:yellowgreen}'
const NAMES = BEDS.map(([cls]) => `.${cls}{grid-area:${cls}}`).join(' ')
const S3 = S1.replace('gap:6px;', 'grid-template-areas:"pond pond roses roses" "pond pond path beans" "weeds weeds path beans" "shed shed path beans";gap:6px;')
const S4 = '.pond{background-color:lightskyblue;border-radius:50%} .roses{background-color:lightpink} .path{background-color:tan} .shed{background-color:sienna;color:white}'
const S5 = '@media (min-width:600px){.garden{grid-template-columns:repeat(6, 1fr);grid-template-areas:"pond pond path roses roses roses" "pond pond path beans beans beans" "shed shed path weeds weeds weeds"}}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('easy', {
  id: 'proj_garden',
  title: 'A plan for a garden',
  paragraphs: [
    'You have inherited a garden. Before you start digging, you draw a plan, and of course you draw it in CSS.',
    'It is a grid with four columns. Each part of the garden gets a name, and then you draw the plan with these names:',
    '```text\npond  pond  roses roses\npond  pond  path  beans\nweeds weeds path  beans\nshed  shed  path  beans\n```',
    'At the end, you draw it once more for a wide screen. If you don\'t like where the pond is, you can move it with a few words. In a real garden, that takes a summer.',
  ],
  sandboxCode: page(css(S3, S2, NAMES, S4, S5), HTML),
  sandboxSnippets: [
    snippet('Only the HTML', HTML),
    snippet('A larger pond', page(css(S3.replace('"weeds weeds path beans" "shed shed path beans"', '"pond pond path beans" "shed weeds path beans"'), S2, NAMES, S4), HTML)),
  ],
  challenges: [
    styled('easy', 'Mark out the garden', {
      html: HTML, after: css(S1),
      prompt: 'Make `.garden` a grid: four equal columns, all rows `70px` high, a gap of `6px`, and a padding of `6px`, on `olivedrab`.',
      hint: '`repeat(4, 1fr)` and `grid-auto-rows`.',
      tests: on('.garden', { 'It is a grid': 'display: grid', 'There are four equal columns': 'grid-template-columns: repeat(4, 1fr)', 'The rows are 70 pixels high': 'grid-auto-rows: 70px', 'The gap is 6 pixels': 'column-gap: 6px', 'The padding, too': 'padding: 6px', 'The ground is green': 'background-color: olivedrab' }),
    }),
    styled('easy', 'The beds', {
      html: HTML, before: css(S1), after: css(S1, S2),
      prompt: 'Each `.bed` is `yellowgreen`, with corners of `10px`, and its word stands in the very middle. Use the shortest way: a grid with `place-items`.',
      hint: '`display: grid;` and `place-items: center;`.',
      tests: on('.bed', { 'The word is in the middle': 'justify-items: center', 'Also of the height': 'align-items: center', 'The beds are green': 'background-color: yellowgreen', 'Their corners are round': 'border-radius: 10px' }),
    }),
    styled('medium', 'Give everything a name', {
      html: HTML, before: css(S1, S2), after: css(S3, S2, NAMES),
      prompt: 'Every part gets the name of its class as its area: `.pond` gets `pond`, and so on, also for `roses`, `beans`, `path`, `shed` and `weeds`. Then draw the plan:\n\n```text\npond  pond  roses roses\npond  pond  path  beans\nweeds weeds path  beans\nshed  shed  path  beans\n```',
      hint: 'Six short rules with `grid-area`, and one long `grid-template-areas` with four rows.',
      tests: [...BEDS.map(([cls, words]) => [`${words} has its name`, style(`.${cls}`, 'grid-area', cls)]), ['The plan is right', style('.garden', 'grid-template-areas', '"pond pond roses roses" "pond pond path beans" "weeds weeds path beans" "shed shed path beans"')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Colors', {
      html: HTML, before: css(S3, S2, NAMES), after: css(S3, S2, NAMES, S4),
      prompt: '- the pond is `lightskyblue`, and round (`50%`)\n- the roses are `lightpink`\n- the path is `tan`\n- the shed is `sienna`, with `white` text\n\nBeans and weeds stay green.',
      hint: 'You can write the lines into the rules that are there.',
      tests: [...on('.pond', { 'The pond is blue': 'background-color: lightskyblue', 'It is round': 'border-radius: 50%' }), ['The roses are pink', style('.roses', 'background-color', 'lightpink')], ['The path is brown', style('.path', 'background-color', 'tan')], ...on('.shed', { 'The shed is dark': 'background-color: sienna', 'Its word is white': 'color: white' }), ['The rest is green', style('.beans, .weeds', 'background-color', 'yellowgreen')]],
    }),
    styled('hard', 'On a wide screen', {
      html: HTML, before: css(S3, S2, NAMES, S4), after: css(S3, S2, NAMES, S4, S5),
      prompt: 'From `600px` on (`min-width`), there is more room. Draw the plan again, with **six** equal columns:\n\n```text\npond pond path roses roses roses\npond pond path beans beans beans\nshed shed path weeds weeds weeds\n```',
      hint: 'In the `@media` stands only `.garden`, with the columns and the areas.',
      tests: [['On a computer, there are six columns', style('.garden', 'grid-template-columns', 'repeat(6, 1fr)')], ['The new plan is right', style('.garden', 'grid-template-areas', '"pond pond path roses roses roses" "pond pond path beans beans beans" "shed shed path weeds weeds weeds"')], ['On a phone, there are still four columns', style('.garden', 'grid-template-columns', 'repeat(4, 1fr)', PHONE)], ['The old plan is still there', style('.garden', 'grid-template-areas', '"pond pond roses roses" "pond pond path beans" "weeds weeds path beans" "shed shed path beans"', PHONE)]],
    }),
    task('expert', 'A duck in the pond', {
      prompt: 'A duck has moved in. Write a `div` with the class `duck` and the text `🦆` as the **last** element of the garden. It gets the same area as the pond, `pond`, so it swims on it.\n\nIt stands at the bottom right of the pond, but not quite at the edge: `place-self: end`, with a margin of `20px`. It is `28px` large.',
      starter: page(css(S3, S2, NAMES, S4, S5), HTML),
      hint: 'Two items may have the same area. What comes last in the HTML lies on top.',
      solution: page(css(S3, S2, NAMES, S4, S5, '.duck{grid-area:pond;place-self:end;margin:20px;font-size:28px}'), HTML.replace(/\n<\/div>$/, '\n  <div class="duck">🦆</div>\n</div>')),
      tests: [['The duck is the last in the garden', text('.garden > .duck:last-child', '🦆')], ['The six beds are still there', count('.garden > .bed', 6)], ...on('.duck', { 'It swims on the pond': 'grid-area: pond', 'It is at the bottom': 'align-self: end', 'It is on the right': 'justify-self: end', 'It isn\'t at the edge': 'margin: 20px', 'It is large': 'font-size: 28px' })],
    }),
  ],
  questions: [
    mc('How do you make the pond larger?', ['You write its name into more fields of the plan', 'With a larger `width`', 'With more water', 'With a second pond'], 0, 'As long as it stays a rectangle.'),
    mc('Could the path go around a corner in this plan?', ['No, an area is always a rectangle', 'Yes, with an L of names', 'Yes, with `border-radius`', 'Only on a phone'], 0, 'You could draw it with two areas.'),
    mc('Why do the rules with `grid-area` stand only once?', ['The names stay the same on every screen, only the plan changes', 'They are only for the phone', 'The browser copies them', 'It is a mistake'], 0, 'That is the great thing about this way.'),
    mc('Why does the duck lie on top of the pond, and not below it?', ['It comes later in the HTML', 'It is lighter', 'It has a margin', 'It is larger'], 0, 'Otherwise you would need a `z-index`.'),
    mc('How would you leave a field empty?', ['With a dot in the plan', 'With an empty bed', 'With a space', 'With `none`'], 0, 'The dot stands for "nothing here".'),
    qShort('Which property holds the plan with all the names?', 'grid-template-areas', 'Each row in its own quotation marks.'),
  ],
})
