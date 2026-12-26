// Movement and effects side quest (easy): An aquarium with fish, bubbles and seaweed.
import { count, exists, fits, makeProject, mc, page, PHONE, qShort, snippet, style, task } from '../_builders.mjs'
import { calm, frame, has, on, sheet, styled } from '../_css.mjs'

const FISH = (cls) => `  <div class="fish ${cls}">\n    <div class="tail"></div>\n    <div class="body"></div>\n  </div>`
const PLANTS = '  <div class="weed"></div>\n  <div class="weed tall"></div>'
const BUBBLES = '  <span class="bubble"></span>\n  <span class="bubble"></span>\n  <span class="bubble"></span>'
const tank = (...parts) => `<div class="tank" role="img" aria-label="An aquarium with two fish">\n${parts.join('\n')}\n</div>`
const HTML = tank(FISH('red'), FISH('blue'), PLANTS, BUBBLES)
const S1 = '.tank{position:relative;height:320px;overflow:hidden;border-radius:16px;border:6px solid #333;background-image:linear-gradient(lightskyblue, steelblue)}'
const S2 = '.fish{position:absolute;display:flex;align-items:center} .body{width:70px;height:44px;clip-path:ellipse(50% 50%)} .tail{width:26px;height:36px;margin-right:-10px;clip-path:polygon(0 0, 100% 50%, 0 100%)} .red{top:60px;color:tomato} .blue{top:150px;color:gold} .body, .tail{background-color:currentColor}'
const S3 = '.fish{animation:swim 9s linear infinite} .blue{animation-duration:14s;animation-delay:-5s} @keyframes swim{from{left:-100px} to{left:100%}}'
const S4 = '.weed{position:absolute;bottom:0;left:40px;width:22px;height:110px;border-radius:50% 50% 0 0;background-color:seagreen;transform-origin:bottom;animation:sway 3s ease-in-out infinite alternate} .tall{left:70px;height:150px;animation-delay:-1.5s} @keyframes sway{from{rotate:-6deg} to{rotate:6deg}}'
const S5 = '.bubble{position:absolute;bottom:-20px;left:70%;width:14px;height:14px;border:2px solid white;border-radius:50%;animation:rise 5s ease-in infinite} .bubble:nth-of-type(2){left:75%;animation-delay:-1.6s} .bubble:nth-of-type(3){left:66%;animation-delay:-3.2s} @keyframes rise{to{translate:0 -360px;opacity:0.2}}'
const S6 = '@media (prefers-reduced-motion:reduce){.fish, .weed, .bubble{animation:none} .red{left:20%} .blue{left:55%}}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('easy', {
  id: 'proj_aquarium',
  title: 'An aquarium',
  paragraphs: [
    'Real fish need food, clean water, and somebody who doesn\'t forget them. Yours only need a browser.',
    'You build an aquarium in which everything moves by itself: two fish, seaweed, and bubbles. There isn\'t a single picture in it. Everything consists of boxes, cut out and colored.',
    'And because it moves forever, there is a calm version, too.',
  ],
  sandboxCode: page(css(S1, S2, S3, S4, S5, S6), HTML),
  sandboxSnippets: [
    snippet('Only the HTML', HTML),
    snippet('At night', page(css(S1, S2, S3, S4, S5, S6).replace('lightskyblue, steelblue', '#0d1b3d, #020611').replace('tomato', 'deeppink').replace('gold', 'aqua'), HTML)),
  ],
  challenges: [
    styled('easy', 'Fill in the water', {
      html: tank(), after: css(S1),
      prompt: 'Draw the `.tank`:\n\n- `relative`, because the fish will stand in it\n- `320px` high, and what sticks out is cut off\n- a gradient from `lightskyblue` to `steelblue`\n- a border of `6px solid #333`, with corners of `16px`',
      hint: '`background-image: linear-gradient(lightskyblue, steelblue);`',
      tests: on('.tank', { 'The fish can stand in it': 'position: relative', 'It is 320 pixels high': 'height: 320px', 'Nothing swims out': 'overflow: hidden', 'It is full of water': 'background-image: linear-gradient(lightskyblue, steelblue)', 'It has a frame': 'border: 6px solid #333', 'With round corners': 'border-radius: 16px' }),
    }),
    styled('easy', 'Cut out a fish', {
      html: tank(FISH('red')), before: css(S1, S2.replace('clip-path:ellipse(50% 50%)', '').replace('clip-path:polygon(0 0, 100% 50%, 0 100%)', '')), after: css(S1, S2),
      prompt: 'The fish still consists of two boxes. Take the scissors:\n\n- `.body` becomes an oval: `ellipse(50% 50%)`\n- `.tail` becomes a triangle with the corners `0 0`, `100% 50%`, and `0 100%`',
      hint: 'Both need `clip-path`.',
      tests: [['The body is an oval', style('.body', 'clip-path', 'ellipse(50% 50%)')], ['The tail is a triangle', style('.tail', 'clip-path', 'polygon(0 0, 100% 50%, 0 100%)')]],
    }),
    styled('medium', 'Swim!', {
      html: tank(FISH('red'), FISH('blue')), before: css(S1, S2), after: css(S1, S2, S3),
      prompt: 'Both fish swim from the left to the right, again and again:\n\n- the keyframes `swim` go from `left: -100px` to `left: 100%`\n- `.fish` plays them in `9s`, always equally fast, forever\n- `.blue` is slower: `14s`. And it starts in the middle, with a delay of `-5s`\n\n(`left` is hard work for the browser, but here you need the width of the aquarium. For two fish, that is all right.)',
      hint: '`animation-duration` and `animation-delay` for the second one, below the rule for `.fish`.',
      tests: [['They start outside on the left', frame('swim', 'from|0%', 'left', '-100px')], ['They swim to the right', frame('swim', 'to|100%', 'left', '100%')], ...on('.fish', { 'Both swim': 'animation-name: swim', 'Always equally fast': 'animation-timing-function: linear', 'Forever': 'animation-iteration-count: infinite' }), ['The red one takes 9 seconds', style('.red', 'animation-duration', '9s')], ['The other one 14', style('.blue', 'animation-duration', '14s')], ['It starts in the middle', style('.blue', 'animation-delay', '-5s')]],
    }),
    styled('medium', 'Seaweed', {
      html: tank(FISH('red'), PLANTS), before: css(S1, S2, S3, S4.replace(/transform-origin.*?alternate\}/, '}').replace('animation-delay:-1.5s', '').replace(/@keyframes sway.*$/, '')), after: css(S1, S2, S3, S4),
      prompt: 'The plants sway in the water:\n\n- the keyframes `sway` go from `rotate: -6deg` to `6deg`\n- `.weed` plays them in `3s` with `ease-in-out`, forever, back and forth. It is rooted in the ground, so it turns around its lower end\n- `.tall` starts at `-1.5s`, so that they don\'t sway in step',
      hint: '`transform-origin: bottom;`',
      tests: [['They lean to the left', frame('sway', 'from|0%', 'rotate', '-6deg')], ['And to the right', frame('sway', 'to|100%', 'rotate', '6deg')], ...on('.weed', { 'They sway': 'animation-name: sway', 'For three seconds': 'animation-duration: 3s', 'Gently': 'animation-timing-function: ease-in-out', 'Back and forth': 'animation-direction: alternate' }), ['They are rooted in the ground', has('\\.weed', 'transform-origin', '(center\\s+|50%\\s+)?(bottom|100%)')], ['Not in step', style('.tall', 'animation-delay', '-1.5s')]],
    }),
    styled('hard', 'Bubbles', {
      html: tank(FISH('red'), PLANTS, BUBBLES), before: css(S1, S2, S3, S4), after: css(S1, S2, S3, S4, S5),
      prompt: '- a `.bubble` stands `absolute`, with `bottom: -20px` and `left: 70%`. It is `14px` wide and high, round, with a border of `2px solid white`\n- the keyframes `rise` end `360px` higher, with an `opacity` of `0.2`\n- each bubble plays them in `5s` with `ease-in`, forever\n- the second (`:nth-of-type(2)`) stands at `left: 75%`, and starts at `-1.6s`. The third stands at `66%`, and starts at `-3.2s`',
      hint: 'Up is a minus: `translate: 0 -360px;`',
      tests: [...on('.bubble', { 'A bubble stands freely': 'position: absolute', 'It begins below the ground': 'bottom: -20px', 'It is 14 pixels wide': 'width: 14px', 'And high': 'height: 14px', 'It is round': 'border-radius: 50%', 'It is made of a white line': 'border: 2px solid white', 'It rises': 'animation-name: rise', 'For five seconds': 'animation-duration: 5s', 'Faster and faster': 'animation-timing-function: ease-in', 'Again and again': 'animation-iteration-count: infinite' }), ['It rises to the top', frame('rise', 'to|100%', 'translate', '0(px)?\\s+-360px')], ['It fades', frame('rise', 'to|100%', 'opacity', '(0?\\.2|20%)')], ['The first stands at 70%', has('\\.bubble', 'left', '70%')], ['The second one starts later', style('.bubble:nth-of-type(2)', 'animation-delay', '-1.6s')], ['The third, too', style('.bubble:nth-of-type(3)', 'animation-delay', '-3.2s')]],
    }),
    task('expert', 'Somebody wants it calm', {
      prompt: 'Two things are still missing.\n\n**In the HTML:** the second fish (`fish blue`) with its `tail` and its `body`, directly after the first one. And the aquarium gets `role="img"` and the `aria-label` `An aquarium with two fish`, so that everyone knows what is here.\n\n**In the CSS:** for people who want less movement, `.fish`, `.weed` and `.bubble` have no animation. The fish would then lie on top of each other at the edge, so `.red` stands at `left: 20%`, and `.blue` at `left: 55%`.',
      starter: page(css(S1, S2, S3, S4, S5), HTML.replace(' role="img" aria-label="An aquarium with two fish"', '').replace(`${FISH('blue')}\n`, '')),
      hint: 'One `@media` with three rules.',
      solution: page(css(S1, S2, S3, S4, S5, S6), HTML),
      tests: [['There are two fish', count('.tank > .fish > .tail + .body', 2)], ['The second one is the blue one', exists('.fish.red + .fish.blue')], ['The aquarium has a name', exists('.tank[role="img"][aria-label="An aquarium with two fish"]')], ['Who wants calm sees calm fish', calm('[^{}]*\\.fish[^{}]*', 'animation(-name)?', 'none')], ['And calm plants', calm('[^{}]*\\.weed[^{}]*', 'animation(-name)?', 'none')], ['And calm bubbles', calm('[^{}]*\\.bubble[^{}]*', 'animation(-name)?', 'none')], ['The first fish has its place', calm('\\.red', 'left', '20%')], ['The second, too', calm('\\.blue', 'left', '55%')], ['For all others, it moves', style('.fish', 'animation-name', 'swim')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does the second fish have a negative delay?', ['It starts in the middle of its way at once', 'It swims backward', 'It is slower', 'It waits five seconds'], 0, 'As if it had been swimming for a while.'),
    mc('Why does the seaweed turn around its lower end?', ['It is rooted in the ground', 'It looks larger then', 'Otherwise it doesn\'t turn', 'Because of the fish'], 0, 'Around its middle, it would look like a propeller.'),
    mc('What makes the bubbles stay in the aquarium?', ['`overflow: hidden` on the tank', '`position: absolute`', '`opacity: 0.2`', 'The glass'], 0, 'Everything that sticks out is cut off.'),
    mc('What does `role="img"` with an `aria-label` do here?', ['A screen reader reads one sentence instead of many empty boxes', 'It loads a picture', 'It paints the fish', 'It stops the movement'], 0, 'For people who can\'t see the picture, it is described.'),
    mc('Why does the calm version need a `left` for both fish?', ['Without the animation, nothing tells them where to be', 'They would swim faster', 'Because of the phone', 'The bubbles need room'], 0, 'Always look at what stays when the movement is gone.'),
    qShort('Which rhythm fits a fish that always swims equally fast?', 'linear', 'Like a line.'),
  ],
})
