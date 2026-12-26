// Every screen size side quest (medium): A weather page for day and night, with cards that ask their box.
import { codeHas, column, count, exists, fits, makeProject, mc, page, PHONE, qShort, row, snippet, style, task, text } from '../_builders.mjs'
import { has, on, sheet, styled, within } from '../_css.mjs'

const NOW = '<section class="now">\n  <h1>Foggy Bottom</h1>\n  <p class="degrees">54°</p>\n  <p>Fog. Behind it, probably more fog.</p>\n</section>'
const day = (name, sign, degrees, words) => `  <article class="day">\n    <h2>${name}</h2>\n    <span class="sign">${sign}</span>\n    <strong>${degrees}</strong>\n    <p>${words}</p>\n  </article>`
const DAYS = [day('Mon', '🌫️', '54°', 'Fog'), day('Tue', '🌧️', '50°', 'Wet fog'), day('Wed', '☀️', '71°', 'A mistake, surely'), day('Thu', '🌫️', '55°', 'Back to normal')]
const WEEK = `<section class="week">\n${DAYS.join('\n')}\n</section>`
const TIPS = `<aside>\n  <h2>Our tip</h2>\n${day('Sat', '🌧️', '52°', 'Stay inside and look at this page').replace('class="day"', 'class="day tip"')}\n</aside>`
const HTML = `<main>\n${NOW}\n${WEEK}\n${TIPS}\n</main>`
const V = ':root{color-scheme:light dark;--paper:light-dark(#eef4f8, #10161c);--card:light-dark(white, #1d2831);--ink:light-dark(#1c2a35, #dfe8ee);--space:clamp(1rem, 4vw, 2.5rem)}'
const S1 = `${V} body{margin:0;background-color:var(--paper);color:var(--ink)}`
const S2 = 'main{display:grid;gap:var(--space);padding:var(--space)} .now{text-align:center} .now h1, .now p{margin:0} .degrees{font-size:clamp(5rem, 28vw, 12rem);line-height:1;font-weight:200}'
const S3 = '.week{display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:12px} .day{background-color:var(--card);border-radius:16px;padding:1rem;display:grid;justify-items:center;gap:6px} .day h2, .day p{margin:0} .day h2{font-size:1rem} .day p{text-align:center} .sign{font-size:2.5rem}'
const S4 = 'aside{container-type:inline-size} aside > h2{margin:0 0 8px} @container (min-width:300px){.tip{grid-template-columns:auto auto 1fr;justify-items:start;align-items:center;gap:6px 16px} .tip p{grid-column:1 / -1}}'
const S5 = '@media (min-width:750px){main{grid-template-columns:1fr 210px} .now{grid-column:1 / -1}}'
const css = (...parts) => sheet(parts.join(' '))
const inMain = (...parts) => `<main>\n${parts.join('\n')}\n</main>`

export default makeProject('medium', {
  id: 'proj_weather',
  title: 'The weather in Foggy Bottom',
  paragraphs: [
    'In Foggy Bottom, the weather is always the same. All the more often do people look at their phones to see whether it has changed.',
    'They do it in the morning on the phone, at work on the computer, and at night in bed. So this page needs:\n\n- colors for day and night, all in variables\n- a temperature so large that you can read it without glasses\n- a week that counts its columns by itself\n- a tip that asks **its box** how much room there is\n- one breakpoint for the whole page',
    'A detail to look forward to: the tip has more room on a phone than on a computer, because there it stands in the narrow side.',
  ],
  sandboxCode: page(css(S1, S2, S3, S4, S5), HTML),
  sandboxSnippets: [
    snippet('Only the HTML', HTML),
    snippet('At night', page(css(S1, S2, S3, S4, S5).replace('light dark', 'dark'), HTML)),
  ],
  challenges: [
    styled('easy', 'Day and night', {
      html: inMain(NOW), after: css(S1),
      prompt: 'In `:root` stand:\n\n- `color-scheme: light dark`\n- `--paper`: `#eef4f8` by day, `#10161c` at night\n- `--card`: `white` and `#1d2831`\n- `--ink`: `#1c2a35` and `#dfe8ee`\n- `--space`: `clamp(1rem, 4vw, 2.5rem)`\n\nThe `body` has no margin, and uses paper and ink.',
      hint: '`--paper: light-dark(#eef4f8, #10161c);`',
      tests: [['The page can do both', has(':root|html', 'color-scheme', 'light\\s+dark')], ['The paper has two colors', codeHas('--paper\\s*:\\s*light-dark\\(\\s*#eef4f8\\s*,\\s*#10161c\\s*\\)')], ['The cards, too', codeHas('--card\\s*:\\s*light-dark\\(\\s*(white|#fff|#ffffff)\\s*,\\s*#1d2831\\s*\\)')], ['And the ink', codeHas('--ink\\s*:\\s*light-dark\\(\\s*#1c2a35\\s*,\\s*#dfe8ee\\s*\\)')], ['The space grows', codeHas('--space\\s*:\\s*clamp\\(\\s*1rem\\s*,\\s*4vw\\s*,\\s*2\\.5rem\\s*\\)')], ...on('body', { 'By day, the paper is light': 'background-color: #eef4f8', 'The ink is dark': 'color: #1c2a35', 'The page has no margin': 'margin: 0' })],
    }),
    styled('easy', 'Without glasses', {
      html: inMain(NOW), before: css(S1), after: css(S1, S2),
      prompt: '- `main` is a grid. Its gap and its padding are `--space`\n- `.now` has centered text. Its `h1` and its `p` have no margin\n- `.degrees` is huge: `28vw`, but at least `5rem`, and at most `12rem`. Its `line-height` is `1`, its `font-weight` `200`',
      hint: '`var(--space)` works for `gap` and `padding`.',
      tests: [...on('main', { 'The page is a grid': 'display: grid', 'The gap grows': 'row-gap: 4vw', 'The padding, too': 'padding: 4vw' }), ['They use the variable', has('main', 'padding', 'var\\(\\s*--space')], ['The text is centered', style('.now', 'text-align', 'center')], ['Nothing in it has a margin', style('.now h1, .now p', 'margin', '0px')], ['The number grows', style('.degrees', 'font-size', '28vw', PHONE)], ['It has a ceiling', style('.degrees', 'font-size', '12rem')], ['And a floor', style('.degrees', 'font-size', '5rem', 280)], ...on('.degrees', { 'Its line isn\'t too high': 'line-height: 1', 'It is thin': 'font-weight: 200' }), ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The week', {
      html: inMain(NOW, WEEK), before: css(S1, S2), after: css(S1, S2, S3),
      prompt: '- `.week`: as many equal columns as fit, each at least `130px`, empty ones get folded up, and a gap of `12px`\n- a `.day` has the background `--card`, corners of `16px`, and a padding of `1rem`. It is a grid with everything in the middle (`justify-items`), and a gap of `6px`\n- its `h2` and its `p` have no margin. The `h2` is `1rem` large, and the text of the `p` is centered\n- the `.sign` is `2.5rem` large',
      hint: '`repeat(auto-fit, minmax(130px, 1fr))`',
      tests: [['The week counts its columns', has('\\.week', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*auto-fit\\s*,\\s*minmax\\(\\s*130px')], ['The gap is 12 pixels', style('.week', 'column-gap', '12px')], ...on('.day', { 'By day, a card is white': 'background-color: white', 'Its corners are round': 'border-radius: 16px', 'It has a padding': 'padding: 1rem', 'Everything is in the middle': 'justify-items: center', 'With a small gap': 'row-gap: 6px' }), ['The cards use the variable', has('\\.day', 'background(-color)?', 'var\\(\\s*--card')], ['Name and words have no margin', style('.day h2, .day p', 'margin', '0px')], ['The names are small', style('.day h2', 'font-size', '1rem')], ['The words are centered', style('.day p', 'text-align', 'center')], ['The signs are large', style('.sign', 'font-size', '2.5rem')], ['On a phone, two days stand side by side', row('.day:nth-child(-n+2)', PHONE)], ['On a computer, all four', row('.day')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'A tip that asks', {
      html: HTML, before: css(S1, S2, S3), after: css(S1, S2, S3, S4),
      prompt: 'The tip in the `aside` is a card like the others, but it adapts to its box:\n\n- the `aside` is a container, and its own `h2` (`aside > h2`) has the margin `0 0 8px`\n- if the box is at least `300px` wide, `.tip` has three columns: as wide as needed, as wide as needed, and the rest. Everything starts on the left (`justify-items: start`), at the same height in the middle, with a gap of `6px 16px`. Its `p` takes the whole width',
      hint: '`@container (min-width: 300px)` with a rule for `.tip` and one for `.tip p`.',
      tests: [['The side may be asked', style('aside', 'container-type', 'inline-size')], ['Its heading has a margin only below', style('aside > h2', 'margin', '0px 0px 8px')], ['It is a question to the box', within('container', '\\.tip', 'grid-template-columns', 'auto\\s+auto\\s+1fr')], ...on('.tip', { 'Everything starts on the left': 'justify-items: start', 'At the same height': 'align-items: center', 'The gap is right': 'column-gap: 16px' }), ['Name, sign and degrees stand side by side', row('.tip > :not(p)', PHONE)], ['The words take the whole width', style('.tip p', 'grid-column', '1 / -1')], ['The other days are as before', style('.week .day', 'justify-items', 'center')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'The large screen', {
      html: HTML, before: css(S1, S2, S3, S4), after: css(S1, S2, S3, S4, S5),
      prompt: 'From a window of `750px` on, `main` has two columns: the rest, and `210px`. The part `.now` takes the whole width, and the week and the tip stand below it, side by side.\n\nThen look at the tip: it is narrow now, and has turned back into a simple card.',
      hint: 'One `@media` with two rules.',
      tests: [['On a computer, there are two columns', style('main', 'grid-template-columns', '1fr 210px')], ['The large number takes the whole width', style('.now', 'grid-column', '1 / -1')], ['Week and tip stand side by side', row('.week, aside')], ['There, the tip is a simple card', style('.tip', 'justify-items', 'center')], ['On a phone, all stand below each other', column('main > *', PHONE)], ['There, the tip is wide', style('.tip', 'justify-items', 'start', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Warning: sun', {
      prompt: 'On Wednesday, the sun will shine. The town isn\'t prepared for that.\n\nWrite a `p` with the class `warning` as the **first** element of `main`: `Warning: sun on Wednesday`.\n\n- it has no margin, a padding of `0.75rem 1rem`, corners of `10px`, and centered text. Its background is `#ffd54a` by day and `#6b5200` at night, its text `black` and `white`\n- from `750px` on, it takes the whole width, too\n- when somebody prints the page, `aside` and warning are gone',
      starter: page(css(S1, S2, S3, S4, S5), HTML),
      hint: 'You can write `.warning` into the `@media` that is already there. For paper, there is `@media print`.',
      solution: page(css(S1, S2, S3, S4, '.warning{margin:0;padding:0.75rem 1rem;border-radius:10px;text-align:center;background-color:light-dark(#ffd54a, #6b5200);color:light-dark(black, white)}', S5.replace('.now{', '.now, .warning{'), '@media print{aside, .warning{display:none}}'), HTML.replace('<main>\n', '<main>\n<p class="warning">Warning: sun on Wednesday</p>\n')),
      tests: [['The warning comes first', text('main > p.warning:first-child', 'Warning: sun on Wednesday')], ['The rest is still there', count('main > .now + .week + aside', 1)], ...on('.warning', { 'It has no margin': 'margin: 0', 'It has a padding': 'padding: 0.75rem 1rem', 'Its corners are round': 'border-radius: 10px', 'It is centered': 'text-align: center', 'By day, it is yellow': 'background-color: #ffd54a', 'Its text is black': 'color: black' }), ['It has colors for the night', has('\\.warning', 'background(-color)?', 'light-dark\\(\\s*#ffd54a\\s*,\\s*#6b5200\\s*\\)')], ['Its text, too', has('\\.warning', 'color', 'light-dark\\(\\s*black\\s*,\\s*white\\s*\\)')], ['On a computer, it takes the whole width', style('.warning', 'grid-column', '1 / -1')], ['On paper, it is gone', codeHas('@media\\s+print[\\s\\S]*\\.warning[^{}]*\\{[^}]*display\\s*:\\s*none')], ['The tip, too', codeHas('@media\\s+print[\\s\\S]*aside[^{}]*\\{[^}]*display\\s*:\\s*none')], ['There are four days', exists('.week > .day:nth-child(4)')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does the tip ask its box, and not the window?', ['On a phone it has more room than on a computer', 'The window doesn\'t answer', 'It is shorter', 'Tips are always narrow'], 0, 'In the side, there are only 210 pixels, no matter how large the window is.'),
    mc('Where do you change the colors for the night?', ['Only in `:root`', 'In every rule', 'In the HTML', 'In `@media print`'], 0, 'All the rest uses the variables.'),
    mc('Why does the week need no breakpoint?', ['`auto-fit` counts the columns by itself', 'It has only four days', 'It is hidden on phones', 'It always has two columns'], 0, 'Two on a phone, four on a computer.'),
    mc('How do you try out the night, if your device is set to light?', ['You write `color-scheme: dark` for a moment', 'You wait until evening', 'You turn off the lamp', 'You can\'t'], 0, 'Then `light-dark()` takes the second color.'),
    mc('How large is `28vw` on a phone that is 360 pixels wide?', ['About 100 pixels', '28 pixels', '360 pixels', '10 pixels'], 0, '28 percent of 360.'),
    qShort('Which `@` word asks the box instead of the window?', '@container', 'And `@media` asks the window.'),
  ],
})
