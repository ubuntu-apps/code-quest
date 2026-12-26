// Movement and effects side quest (medium): A small solar system.
import { codeHas, count, exists, fits, makeProject, mc, page, PHONE, qShort, snippet, style, task, text } from '../_builders.mjs'
import { calm, frame, has, on, sheet, styled } from '../_css.mjs'

const orbit = (name, title, moon = false) => `  <div class="orbit ${name}">\n    <div class="planet" title="${title}">${moon ? '\n      <div class="moon"></div>\n    ' : ''}</div>\n  </div>`
const SPACE = (...orbits) => `<div class="space">\n  <div class="sun"></div>\n${orbits.join('\n')}\n</div>`
const STOP = '<label class="stop"><input type="checkbox"> Stop the world, I want to get off</label>'
const ALL = SPACE(orbit('one', 'Hotball'), orbit('two', 'Home', true), orbit('three', 'Far Out'))
const S1 = 'body{margin:0;background-color:#0b1026;color:white;font-family:system-ui, sans-serif} .space{display:grid;place-items:center;height:360px;overflow:hidden} .space > *{grid-area:1 / 1}'
const S2 = '.sun{width:60px;height:60px;border-radius:50%;background-color:gold;box-shadow:0 0 40px orange;animation:glow 3s ease-in-out infinite alternate} @keyframes glow{to{box-shadow:0 0 70px orangered}}'
const S3 = '.orbit{--size:120px;--time:6s;--color:tomato;box-sizing:border-box;width:var(--size);height:var(--size);border:1px dashed rgb(255 255 255 / 0.3);border-radius:50%;animation:turn var(--time) linear infinite} .planet{width:20px;height:20px;margin:-10px auto 0;border-radius:50%;background-color:var(--color)} @keyframes turn{to{rotate:360deg}}'
const S4 = '.two{--size:200px;--time:12s;--color:deepskyblue} .three{--size:300px;--time:25s;--color:violet}'
const S5 = '.moon{position:relative;top:-12px;left:-12px;width:44px;height:44px;box-sizing:border-box;animation:turn 3s linear infinite} .moon::before{content:"";display:block;width:8px;height:8px;border-radius:50%;background-color:white}'
const S6 = '.stop{display:block;padding:16px;text-align:center} body:has(.stop :checked) .space *{animation-play-state:paused} @media (prefers-reduced-motion:reduce){.sun, .orbit, .moon{animation:none} .two{rotate:120deg} .three{rotate:230deg}}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('medium', {
  id: 'proj_planets',
  title: 'A small solar system',
  paragraphs: [
    'Three planets, a sun, a moon. It took nature a few billion years. You have an afternoon.',
    'The trick: a planet doesn\'t fly in a circle at all. It is firmly attached to the upper edge of a large, round, nearly invisible box. And this box turns around its middle, like a wheel.',
    'All the orbits work the same way. Only their size, their time and their color are different, so those are **variables**. At the end, there is a switch that stops the whole universe.',
  ],
  sandboxCode: page(css(S1, S2, S3, S4, S5, S6), `${ALL}\n${STOP}`),
  sandboxSnippets: [
    snippet('Only the HTML', `${ALL}\n${STOP}`),
    snippet('Seen from the side', page(`${css(S1, S2, S3, S4, S5, S6)}\n\n.space {\n  transform: rotateX(60deg);\n}`, `${ALL}\n${STOP}`)),
  ],
  challenges: [
    styled('easy', 'Space', {
      html: SPACE(), after: css(S1),
      prompt: '- the page has no margin, the background `#0b1026`, `white` text, and the font `system-ui, sans-serif`\n- `.space` is a grid that puts everything in the middle, `360px` high. What sticks out is cut off\n- all its children lie on each other, in the same field: `grid-area: 1 / 1`',
      hint: '`place-items: center;` and `.space > *`.',
      tests: [...on('body', { 'The page has no margin': 'margin: 0', 'It is nearly black': 'background-color: #0b1026', 'The text is white': 'color: white' }), ...on('.space', { 'Space is a grid': 'display: grid', 'Everything is in the middle': 'place-items: center', 'It is 360 pixels high': 'height: 360px', 'It has an end': 'overflow: hidden' }), ['All lie on each other', style('.space > *', 'grid-area', '1 / 1')]],
    }),
    styled('easy', 'The sun', {
      html: SPACE(), before: css(S1), after: css(S1, S2),
      prompt: '- `.sun` is `60px` wide and high, round, and `gold`. It glows: `box-shadow: 0 0 40px orange`\n- the keyframes `glow` end with the shadow `0 0 70px orangered`\n- the sun plays them in `3s` with `ease-in-out`, forever, back and forth',
      hint: 'Four words behind the name: time, rhythm, how often, direction.',
      tests: [...on('.sun', { 'The sun is 60 pixels wide': 'width: 60px', 'And high': 'height: 60px', 'It is round': 'border-radius: 50%', 'It is golden': 'background-color: gold', 'It breathes': 'animation-name: glow', 'For three seconds': 'animation-duration: 3s', 'Gently': 'animation-timing-function: ease-in-out', 'Forever': 'animation-iteration-count: infinite', 'Back and forth': 'animation-direction: alternate' }), ['It glows', has('\\.sun', 'box-shadow', '0(px)?\\s+0(px)?\\s+40px')], ['The glow grows', frame('glow', 'to|100%', 'box-shadow', '0(px)?\\s+0(px)?\\s+70px')]],
    }),
    styled('medium', 'The first planet', {
      html: SPACE(orbit('one', 'Hotball')), before: css(S1, S2), after: css(S1, S2, S3),
      prompt: 'An `.orbit` first gets three variables: `--size: 120px`, `--time: 6s` and `--color: tomato`.\n\n- it is `var(--size)` wide and high, including its border of `1px dashed rgb(255 255 255 / 0.3)`, and round\n- the keyframes `turn` turn once around. The orbit plays them in `var(--time)`, always equally fast, forever\n- the `.planet` is `20px` wide and high, round, in `var(--color)`. With `margin: -10px auto 0`, it sits exactly on the upper edge',
      hint: '`animation: turn var(--time) linear infinite;`',
      tests: [...on('.orbit', { 'The orbit is 120 pixels wide': 'width: 120px', 'And high': 'height: 120px', 'It is round': 'border-radius: 50%', 'You can hardly see it': 'border: 1px dashed rgb(255 255 255 / 0.3)', 'It turns': 'animation-name: turn', 'In six seconds': 'animation-duration: 6s', 'Always equally fast': 'animation-timing-function: linear', 'Forever': 'animation-iteration-count: infinite' }), ['Size and time are variables', codeHas('var\\(\\s*--size[\\s\\S]*var\\(\\s*--time')], ['It goes once around', frame('turn', 'to|100%', 'rotate', '(360deg|1turn)')], ...on('.planet', { 'The planet is 20 pixels wide': 'width: 20px', 'It is round': 'border-radius: 50%', 'It has its color': 'background-color: tomato' }), ['It sits on the edge', has('\\.planet', 'margin', '-10px\\s+auto\\s+0')], ['The color is a variable', codeHas('var\\(\\s*--color')]],
    }),
    task('medium', 'Two more', {
      prompt: 'Now you see what the variables are good for. In the HTML, add two more orbits, each with a `.planet` in it, built like the first:\n\n- class `orbit two`, the `title` of the planet is `Home`\n- class `orbit three`, the `title` is `Far Out`\n\nIn the CSS, there are only variables:\n\n- `.two`: `--size: 200px`, `--time: 12s`, `--color: deepskyblue`\n- `.three`: `--size: 300px`, `--time: 25s`, `--color: violet`',
      starter: page(css(S1, S2, S3), SPACE(orbit('one', 'Hotball'))),
      hint: 'The two new rules have to stand below the one for `.orbit`.',
      solution: page(css(S1, S2, S3, S4), SPACE(orbit('one', 'Hotball'), orbit('two', 'Home'), orbit('three', 'Far Out'))),
      tests: [['There are three orbits', count('.space > .orbit > .planet', 3)], ['One planet is called Home', exists('.orbit.two > .planet[title="Home"]')], ['One is far out', exists('.orbit.three > .planet[title="Far Out"]')], ...on('.two', { 'The second orbit is larger': 'width: 200px', 'It is slower': 'animation-duration: 12s' }), ['Its planet is blue', style('.two .planet', 'background-color', 'deepskyblue')], ...on('.three', { 'The third is the largest': 'width: 300px', 'It takes the longest': 'animation-duration: 25s' }), ['Its planet is violet', style('.three .planet', 'background-color', 'violet')], ['The first is as before', style('.one', 'width', '120px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'The moon', {
      html: SPACE(orbit('one', 'Hotball'), orbit('two', 'Home', true), orbit('three', 'Far Out')), before: css(S1, S2, S3, S4), after: css(S1, S2, S3, S4, S5),
      prompt: 'The moon works in the same way: a box around the planet turns, and on its edge hangs a small circle.\n\n- `.moon` stands `relative` at `top: -12px` and `left: -12px`, and is `44px` wide and high. Then its middle is the middle of the planet. It plays `turn` in `3s`, always equally fast, forever\n- the moon itself is `.moon::before`: empty, a block, `8px` wide and high, round, and `white`',
      hint: 'You can use the keyframes `turn` a second time.',
      tests: [...on('.moon', { 'The box stands around the planet': 'position: relative', 'It begins further up': 'top: -12px', 'And further left': 'left: -12px', 'It is 44 pixels wide': 'width: 44px', 'And high': 'height: 44px', 'It turns, too': 'animation-name: turn', 'Fast': 'animation-duration: 3s', 'Always equally fast': 'animation-timing-function: linear' }), ['The moon exists', has('\\.moon::?before', 'content', '["\']["\']')], ['It is small', has('\\.moon::?before', 'width', '8px')], ['It is white', has('\\.moon::?before', 'background(-color)?', 'white')], ['It is round', has('\\.moon::?before', 'border-radius', '50%')]],
    }),
    task('expert', 'Stop the world', {
      prompt: 'Below `.space`, add a `label` with the class `stop`. In it are a checkbox and the text `Stop the world, I want to get off`.\n\n- `.stop` is a block, centered, with a padding of `16px`\n- if the box is checked, **everything** in `.space` stands still: `body:has(.stop :checked) .space *`\n- for people who want less movement, `.sun`, `.orbit` and `.moon` have no animation. So that the planets don\'t stand in a row then, `.two` is turned by `120deg`, and `.three` by `230deg`',
      starter: page(css(S1, S2, S3, S4, S5), ALL),
      hint: '`animation-play-state: paused;`',
      solution: page(css(S1, S2, S3, S4, S5, S6), `${ALL}\n${STOP}`),
      tests: [['There is a switch below', exists('.space + label.stop > input[type="checkbox"]')], ['Its text is right', text('.stop', 'Stop the world, I want to get off')], ...on('.stop', { 'It is a block': 'display: block', 'It is centered': 'text-align: center', 'It has a padding': 'padding: 16px' }), ['It stops everything', has('(body|html|:root)?:has\\([^{}]*:checked\\s*\\)\\s+\\.space\\s+\\*', 'animation-play-state', 'paused')], ['Without a check mark, it turns', style('.orbit', 'animation-play-state', 'running')], ['Who wants calm sees calm orbits', calm('[^{}]*\\.orbit[^{}]*', 'animation(-name)?', 'none')], ['And a calm sun', calm('[^{}]*\\.sun[^{}]*', 'animation(-name)?', 'none')], ['And a calm moon', calm('[^{}]*\\.moon[^{}]*', 'animation(-name)?', 'none')], ['The second planet has its place', calm('\\.two', 'rotate', '120deg')], ['The third, too', calm('\\.three', 'rotate', '230deg')]],
    }),
  ],
  questions: [
    mc('What really turns when a planet flies in a circle?', ['The large round box it hangs on', 'The planet itself', 'The sun', 'The page'], 0, 'Like a valve on a bicycle wheel.'),
    mc('What is the advantage of `--size`, `--time` and `--color`?', ['A new planet needs only three numbers', 'It runs faster', 'The planets are rounder', 'You save the HTML'], 0, 'The rule for all orbits stays the same.'),
    mc('Why does every orbit use `linear`?', ['With another rhythm, it would brake at the top every time', 'Because it is round', 'So that it is slower', '`linear` is always right'], 0, 'After each round, the animation begins anew.'),
    mc('Why may the moon use the keyframes `turn`, too?', ['Keyframes belong to nobody, everybody can play them', 'Because it is a planet', 'Because it is in the orbit', 'It may not'], 0, 'Only the time is different.'),
    mc('What does `paused` do that `none` doesn\'t?', ['Everything goes on from the same place afterward', 'It is quieter', 'It hides the planets', 'Nothing'], 0, 'With `none`, the planets would jump back to the start.'),
    qShort('How many degrees does a planet need for one full round?', '360', 'Or `1turn`.'),
  ],
})
