// Movement and effects: Keyframes. @keyframes, animation-name, duration, from/to and percent.
import { codeHas, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task } from '../_builders.mjs'
import { demo, frame, has, on, sheet, styled } from '../_css.mjs'

const BALL = '<div class="ball"></div>'
const LOOK = 'body{padding:40px} .ball{width:80px;height:80px;border-radius:50%;background-color:tomato}'
const JUMP = '@keyframes jump{from{translate:0 0} 50%{translate:0 -30px} to{translate:0 0}}'
const ZERO = '(0|none)'

export default makeTopic({
  id: 'keyframes',
  title: 'Keyframes',
  paragraphs: [
    'A transition needs a reason: a mouse, a finger, a cursor. An **animation** simply starts. For that, you write down the most important moments, and the browser draws everything in between:',
    demo(sheet(`${LOOK} .ball{animation:jump 1s 3} ${JUMP}`), BALL),
    'Two things belong to it:\n\n1. `@keyframes` with a name of your own. In it stand the moments: `from` is the start, `to` is the end, and `50%` is halfway.\n2. `animation` on the element, with this name, the time, and maybe how often: `animation: jump 1s 3`.',
    'The word comes from the old cartoon studios: the best artist drew only the **key** pictures, and the others drew all the ones in between. The browser is the others.',
    '`from` is the same as `0%`, and `to` the same as `100%`. You can write as many moments as you like, and several with a comma: `0%, 100% { translate: 0 0; }`.',
    'If you leave out `from`, the browser starts with what the element looks like anyway. So for "from invisible to normal", `from { opacity: 0; }` is enough.',
    '`infinite` instead of a number means: forever. Take care with that. Something that never stops next to a text makes it nearly impossible to read. It is right for things that wait, such as a loading sign.',
    'If the name in `animation` isn\'t written exactly like the one behind `@keyframes`, nothing happens, without any message. That is the most common mistake.',
  ],
  sandboxCode: page(sheet(`${LOOK} .ball{animation:jump 1s 3} ${JUMP}`), BALL),
  sandboxSnippets: [
    snippet('It comes in', page(sheet('h1{animation:come-in 0.8s ease-out} @keyframes come-in{from{opacity:0;translate:0 30px}}'), '<h1>Good morning</h1>')),
    snippet('Wrong name', page(sheet(`${LOOK} .ball{animation:jmup 1s infinite} ${JUMP}`), BALL)),
    snippet('A heart', page(sheet('body{padding:40px} .heart{font-size:80px;width:fit-content;color:crimson;animation:beat 1.2s infinite} @keyframes beat{0%, 40%, 100%{scale:1} 20%{scale:1.25} 60%{scale:1.15}}'), '<div class="heart">♥</div>')),
  ],
  readMore: MDN('Web/CSS/Reference/At-rules/@keyframes', 'MDN: @keyframes'),
  challenges: [
    styled('easy', 'Start it', {
      html: BALL, before: sheet(`${LOOK} ${JUMP}`), after: sheet(`${LOOK} .ball{animation:jump 1s 3} ${JUMP}`),
      prompt: 'The keyframes `jump` are ready, but nobody uses them. Let `.ball` jump: `1s` long, and `3` times.',
      hint: '`animation: jump 1s 3;`',
      tests: [...on('.ball', { 'The ball jumps': 'animation-name: jump', 'It takes one second': 'animation-duration: 1s', 'Three times': 'animation-iteration-count: 3' })],
    }),
    styled('easy', 'The most common mistake', {
      html: BALL, before: sheet(`${LOOK} .ball{animation:grow 1s infinite} @keyframes gorw{50%{scale:1.4}}`), after: sheet(`${LOOK} .ball{animation:grow 1s infinite} @keyframes grow{50%{scale:1.4}}`),
      prompt: 'Nothing moves, and there is no message. Find the mistake, and repair the keyframes.',
      hint: 'Read both names aloud.',
      tests: [['The keyframes have the right name', frame('grow', '50%', 'scale', '1\\.4')], ['The ball uses them', style('.ball', 'animation-name', 'grow')]],
    }),
    styled('easy', 'Out of nothing', {
      html: '<h1>Ta-da!</h1>', before: sheet('h1{animation:appear 1s} @keyframes appear{}'), after: sheet('h1{animation:appear 1s} @keyframes appear{from{opacity:0}}'),
      prompt: 'Let the heading start completely transparent. You only need the first moment. The browser knows the end by itself.',
      hint: '`from { opacity: 0; }`',
      tests: [['It starts transparent', frame('appear', 'from|0%', 'opacity', '0\\s*[;}]')], ['The heading appears', style('h1', 'animation-name', 'appear')]],
    }),
    styled('medium', 'Your first keyframes', {
      html: '<div class="boat">Boat</div>', before: sheet('body{padding:40px} .boat{width:100px;padding:20px;text-align:center;background-color:navy;color:white;border-radius:0 0 50px 50px}'), after: sheet('body{padding:40px} .boat{width:100px;padding:20px;text-align:center;background-color:navy;color:white;border-radius:0 0 50px 50px;animation:rock 3s infinite} @keyframes rock{0%, 100%{rotate:-6deg} 50%{rotate:6deg}}'),
      prompt: 'The boat rocks on the waves. Write the keyframes `rock`:\n\n- at `0%` and `100%`, it is turned by `-6deg`\n- at `50%`, by `6deg`\n\nThe boat uses them: `3s`, forever.',
      hint: '`0%, 100% { rotate: -6deg; }`',
      tests: [['It starts turned to the left', frame('rock', '0%|from', 'rotate', '-6deg')], ['It ends there, too', codeHas('@keyframes\\s+rock[\\s\\S]*(100%|to)[^{}]*\\{[^}]*rotate\\s*:\\s*-6deg')], ['Halfway, it leans to the right', frame('rock', '50%', 'rotate', '6deg')], ...on('.boat', { 'The boat rocks': 'animation-name: rock', 'Slowly': 'animation-duration: 3s', 'Forever': 'animation-iteration-count: infinite' })],
    }),
    styled('medium', 'It comes in', {
      html: '<div class="note">\n  <strong>Mail</strong>\n  <p>The goose has written again.</p>\n</div>', before: sheet('.note{max-width:260px;padding:16px;border-radius:12px;background-color:lightgoldenrodyellow;border:1px solid goldenrod}'), after: sheet('.note{max-width:260px;padding:16px;border-radius:12px;background-color:lightgoldenrodyellow;border:1px solid goldenrod;animation:come-in 0.4s ease-out} @keyframes come-in{from{opacity:0;translate:0 24px}}'),
      prompt: 'A message comes in from below. Write the keyframes `come-in` with only the first moment: transparent, and moved down by `24px`. The note uses them in `0.4s`, with `ease-out`.',
      hint: 'In `from`, there are two lines.',
      tests: [['It starts transparent', frame('come-in', 'from|0%', 'opacity', '0\\s*[;}]')], ['And a bit lower', frame('come-in', 'from|0%', 'translate', '0(px)?\\s+24px')], ...on('.note', { 'The note comes in': 'animation-name: come-in', 'In 0.4 seconds': 'animation-duration: 0.4s', 'It brakes': 'animation-timing-function: ease-out', 'Only once': 'animation-iteration-count: 1' })],
    }),
    styled('medium', 'Please wait', {
      html: '<div class="loader" role="status" aria-label="Loading"></div>', before: sheet('body{padding:40px} .loader{width:48px;height:48px;border:6px solid gainsboro;border-top-color:seagreen;border-radius:50%}'), after: sheet('body{padding:40px} .loader{width:48px;height:48px;border:6px solid gainsboro;border-top-color:seagreen;border-radius:50%;animation:spin 1s linear infinite} @keyframes spin{to{rotate:360deg}}'),
      prompt: 'Build the most famous animation of the web. The ring is ready. Write the keyframes `spin`: at the end, it has turned by `360deg`. The ring uses them forever, `1s` per round, and always equally fast.',
      hint: 'Without `linear`, it would stop briefly after every round.',
      tests: [['It turns once completely', frame('spin', 'to|100%', 'rotate', '(360deg|1turn)')], ...on('.loader', { 'The ring turns': 'animation-name: spin', 'One second per round': 'animation-duration: 1s', 'Always equally fast': 'animation-timing-function: linear', 'Forever': 'animation-iteration-count: infinite' })],
    }),
    styled('hard', 'A traffic light', {
      html: '<div class="light">Go?</div>', before: sheet('body{padding:40px} .light{width:120px;height:120px;line-height:120px;border-radius:50%;text-align:center;font-weight:bold}'), after: sheet('body{padding:40px} .light{width:120px;height:120px;line-height:120px;border-radius:50%;text-align:center;font-weight:bold;animation:light 6s infinite} @keyframes light{0%, 45%{background-color:tomato} 50%, 55%{background-color:gold} 60%, 95%{background-color:mediumseagreen} 100%{background-color:tomato}}'),
      prompt: 'The keyframes `light` change only the `background-color`. If two moments are the same, it stays like that in between:\n\n- `0%` and `45%`: `tomato`\n- `50%` and `55%`: `gold`\n- `60%` and `95%`: `mediumseagreen`\n- `100%`: `tomato`\n\n`.light` uses them for `6s`, forever.',
      hint: '`0%, 45% { … }` and so on.',
      tests: [['It starts red', frame('light', '0%|from', 'background(-color)?', 'tomato')], ['It stays red for a while', frame('light', '45%|0%\\s*,\\s*45%|from\\s*,\\s*45%', 'background(-color)?', 'tomato')], ['Then it is yellow', frame('light', '50%', 'background(-color)?', 'gold')], ['Then green', frame('light', '60%', 'background(-color)?', 'mediumseagreen')], ['It stays green', frame('light', '95%|60%\\s*,\\s*95%', 'background(-color)?', 'mediumseagreen')], ['It ends red', frame('light', '100%|to|0%\\s*,\\s*45%\\s*,\\s*100%', 'background(-color)?', 'tomato')], ...on('.light', { 'The light uses it': 'animation-name: light', 'For six seconds': 'animation-duration: 6s', 'Forever': 'animation-iteration-count: infinite' })],
    }),
    styled('hard', 'Two at once', {
      html: '<div class="sky">\n  <div class="balloon">Hop on</div>\n</div>', before: sheet('.sky{height:300px;padding:20px;background-color:lightskyblue;overflow:hidden} .balloon{width:90px;height:110px;line-height:110px;text-align:center;border-radius:50%;background-color:orangered;color:white}'), after: sheet('.sky{height:300px;padding:20px;background-color:lightskyblue;overflow:hidden} .balloon{width:90px;height:110px;line-height:110px;text-align:center;border-radius:50%;background-color:orangered;color:white;animation:rise 4s ease-out, sway 2s infinite} @keyframes rise{from{translate:0 200px}} @keyframes sway{0%, 100%{rotate:-4deg} 50%{rotate:4deg}}'),
      prompt: 'The balloon does two things at the same time:\n\n- `rise`: it starts `200px` lower (`translate: 0 200px`). `4s`, `ease-out`, once\n- `sway`: at `0%` and `100%` it is turned by `-4deg`, at `50%` by `4deg`. `2s`, forever\n\nBoth stand in **one** `animation`, separated by a comma.',
      hint: '`animation: rise 4s ease-out, sway 2s infinite;`',
      tests: [['It starts below', frame('rise', 'from|0%', 'translate', '0(px)?\\s+200px')], ['It sways to the left', frame('sway', '0%|from', 'rotate', '-4deg')], ['And to the right', frame('sway', '50%', 'rotate', '4deg')], ['Both at once', has('\\.balloon', 'animation', '[^;]*(rise[^;,]*,[^;]*sway|sway[^;,]*,[^;]*rise)')], ['Rising takes 4 seconds', has('\\.balloon', 'animation', '[^;]*(rise\\s[^,;]*(?<!\\d)4s|(?<!\\d)4s[^,;]*rise)')], ['Swaying takes 2, forever', has('\\.balloon', 'animation', '[^;]*(sway\\s[^,;]*2s[^,;]*infinite|2s[^,;]*infinite[^,;]*sway|sway\\s[^,;]*infinite[^,;]*2s)')]],
    }),
    task('expert', 'Three dots', {
      prompt: 'Somebody is typing. Write a `div` with the class `typing`, `role="status"` and the `aria-label` `Somebody is typing`. In it are three empty `span`.\n\n- `.typing` is a flex row, as wide as needed (`width: fit-content`), with a gap of `6px`, a padding of `16px`, on `gainsboro`, with corners of `20px`\n- a `span` is `10px` wide and high, round, and `dimgray`\n- the keyframes `hop`: at `0%`, `60%` and `100%` it stands at `0 0`, at `30%` it is `8px` higher\n- all use it for `1.2s`, forever. The second one waits `0.15s` (`animation-delay`), the third `0.3s`',
      starter: page('', ''),
      hint: '`span:nth-child(2) { animation-delay: 0.15s; }`',
      solution: page(sheet('.typing{display:flex;gap:6px;width:fit-content;padding:16px;background-color:gainsboro;border-radius:20px} span{width:10px;height:10px;border-radius:50%;background-color:dimgray;animation:hop 1.2s infinite} span:nth-child(2){animation-delay:0.15s} span:nth-child(3){animation-delay:0.3s} @keyframes hop{0%, 60%, 100%{translate:0 0} 30%{translate:0 -8px}}'), '<div class="typing" role="status" aria-label="Somebody is typing">\n  <span></span>\n  <span></span>\n  <span></span>\n</div>'),
      tests: [['There are three dots', count('.typing[role="status"] > span', 3)], ['A screen reader says what it is', exists('.typing[aria-label="Somebody is typing"]')], ...on('.typing', { 'The dots stand in a row': 'display: flex', 'With a gap': 'column-gap: 6px', 'With a padding': 'padding: 16px', 'On gray': 'background-color: gainsboro', 'With round corners': 'border-radius: 20px' }), ['It is only as wide as needed', has('\\.typing', 'width', 'fit-content')], ...on('.typing > span', { 'A dot is 10 pixels wide': 'width: 10px', 'And high': 'height: 10px', 'It is round': 'border-radius: 50%', 'It is dark': 'background-color: dimgray', 'It hops': 'animation-name: hop', 'For 1.2 seconds': 'animation-duration: 1.2s', 'Forever': 'animation-iteration-count: infinite' }), ['It jumps at 30%', frame('hop', '30%', 'translate', '0(px)?\\s+-8px')], ['Then it rests', frame('hop', '60%|0%\\s*,\\s*60%|from\\s*,\\s*60%', 'translate', ZERO)], ['The second one waits', style('span:nth-child(2)', 'animation-delay', '0.15s')], ['The third even longer', style('span:nth-child(3)', 'animation-delay', '0.3s')]],
    }),
    task('expert', 'A sunrise', {
      prompt: 'Write a `div` with the class `sky`, and in it a `div` with the class `sun`.\n\n- `.sky` is `280px` high, cuts off everything that sticks out, and is a grid with everything in the middle (`place-items: center`). Its color comes from the keyframes `dawn`: `midnightblue` at the start, `lightskyblue` at the end\n- `.sun` is `90px` wide and high, round, and `gold`. Its keyframes `rise` start with `translate: 0 220px`\n- both take `5s`, and stay as they are at the end: `animation-fill-mode: forwards`\n- so that nobody waits in the dark, `.sky` itself has the `background-color` `lightskyblue`',
      starter: page('', ''),
      hint: 'You can write `forwards` into the `animation`: `dawn 5s forwards`.',
      solution: page(sheet('.sky{height:280px;overflow:hidden;display:grid;place-items:center;background-color:lightskyblue;animation:dawn 5s forwards} .sun{width:90px;height:90px;border-radius:50%;background-color:gold;animation:rise 5s forwards} @keyframes dawn{from{background-color:midnightblue} to{background-color:lightskyblue}} @keyframes rise{from{translate:0 220px}}'), '<div class="sky">\n  <div class="sun"></div>\n</div>'),
      tests: [['The sun stands in the sky', exists('.sky > .sun')], ...on('.sky', { 'The sky is 280 pixels high': 'height: 280px', 'Nothing sticks out': 'overflow: hidden', 'The sun is in the middle': 'place-items: center', 'It uses `dawn`': 'animation-name: dawn', 'For five seconds': 'animation-duration: 5s', 'It stays light': 'animation-fill-mode: forwards' }), ...on('.sun', { 'The sun is 90 pixels wide': 'width: 90px', 'It is round': 'border-radius: 50%', 'It is golden': 'background-color: gold', 'It uses `rise`': 'animation-name: rise', 'It takes just as long': 'animation-duration: 5s', 'It stays up': 'animation-fill-mode: forwards' }), ['It starts dark', frame('dawn', 'from|0%', 'background(-color)?', 'midnightblue')], ['It ends light', frame('dawn', 'to|100%', 'background(-color)?', 'lightskyblue')], ['The sun starts below', frame('rise', 'from|0%', 'translate', '0(px)?\\s+220px')], ['The sky is light by itself', has('\\.sky', 'background(-color)?', 'lightskyblue')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What is the difference between a transition and an animation?', ['An animation starts by itself, a transition needs a change', 'An animation is slower', 'A transition can only do colors', 'There is none'], 0, 'And an animation can have more than two moments.'),
    mc('What does `from` mean in `@keyframes`?', ['The start, the same as `0%`', 'The end', 'The name', 'The place where it comes from'], 0, 'And `to` is `100%`.'),
    mc('What does `animation: jump 1s 3` do?', ['It runs `jump` three times, one second each', 'It runs `jump` for 3 seconds, once', 'It jumps 3 pixels', 'It waits 3 seconds'], 0, 'A number without a unit is: how often.', shows(page(sheet('p{animation:jump 1s 3} @keyframes jump{to{scale:1}}'), '<p>a</p>'), style('p', 'animation-iteration-count', '3'))),
    mc('An animation doesn\'t run, and there is no message. What do you check first?', ['Whether both names are the same', 'The battery', 'Whether the page has an `h1`', 'The color'], 0, 'A typing mistake in the name is the most common reason.'),
    mc('`from` is missing in the keyframes. What happens?', ['It starts with what the element looks like anyway', 'Nothing runs', 'It starts invisible', 'It starts at the end'], 0, 'The same is true for `to`.'),
    mc('Which rhythm fits a ring that turns forever?', ['`linear`', '`ease-in`', '`ease-out`', '`ease`'], 0, 'Otherwise it stops briefly after every round.'),
    mc('When is `infinite` a bad idea?', ['Beside a text that people want to read', 'With a loading sign', 'With short times', 'Never'], 0, 'The eye always jumps to what moves.'),
    mc('What does `0%, 100% { scale: 1; }` mean?', ['Start and end are the same', 'It never changes', 'It is only visible at the start', 'It is a mistake'], 0, 'Then it can be repeated without a jump.'),
    qShort('Which word lets an animation run forever?', 'infinite', 'Without an end.'),
  ],
})
