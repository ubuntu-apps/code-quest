// Movement and effects: Directing an animation. direction, delay, fill-mode, steps, play-state.
import { count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task } from '../_builders.mjs'
import { demo, frame, has, on, sheet, styled } from '../_css.mjs'

const WALK = '@keyframes walk{from{translate:0 0} to{translate:180px 0}}'
const DOG = 'body{padding:24px} .dog{width:70px;padding:14px;text-align:center;background-color:peru;color:white;border-radius:20px}'
const HTML = '<div class="dog">Dog</div>'
const STARS = `<div class="sky">\n${[0, 1, 2, 3, 4].map((i) => `  <span style="--i: ${i}">★</span>`).join('\n')}\n</div>`

export default makeTopic({
  id: 'details',
  title: 'Directing an animation',
  paragraphs: [
    'You are the director now. With a few more words, you decide exactly how your keyframes are played:',
    demo(sheet(`${DOG} .dog{animation:walk 2s ease-in-out infinite alternate} ${WALK}`), HTML),
    '**alternate** plays it forward and backward by turns. Without it, the dog would jump back to the start every time. Two moments are enough, you save the way back.',
    '**The delay** is the second time, just like with a transition: `animation: walk 2s 1s` waits a second. A trick: with a **negative** delay, such as `-1s`, the animation starts right in the middle, as if it had been running for a second already.',
    '**Before and after.** Normally, an element looks as if nothing had happened before and after its animation. `animation-fill-mode` changes that:\n\n| Value | What it does |\n| --- | --- |\n| `forwards` | the last picture stays |\n| `backwards` | the first picture is shown while it waits |\n| `both` | both |',
    'If something fades in with a delay, it needs `backwards`. Otherwise you see it for a moment, then it disappears, and then it comes.',
    '**Steps instead of flowing:** `steps(4)` jumps in four steps, like the second hand of a station clock.',
    '**Stop!** `animation-play-state: paused` holds the picture. People like that with the mouse: `.dog:hover { animation-play-state: paused; }`.',
    'All of these may stand in one `animation`. It is clearer to write the rare ones into lines of their own.',
  ],
  sandboxCode: page(sheet(`${DOG} .dog{animation:walk 2s ease-in-out infinite alternate} ${WALK}`), HTML),
  sandboxSnippets: [
    snippet('A second hand', page(sheet('body{padding:40px} .clock{position:relative;width:160px;height:160px;border:6px solid black;border-radius:50%} .hand{position:absolute;bottom:50%;left:50%;width:4px;height:65px;margin-left:-2px;background-color:crimson;transform-origin:bottom;animation:tick 60s steps(60) infinite} @keyframes tick{to{rotate:360deg}}'), '<div class="clock">\n  <div class="hand"></div>\n</div>')),
    snippet('Hold it with the mouse', page(sheet(`${DOG} .dog{animation:walk 2s linear infinite alternate} .dog:hover{animation-play-state:paused} ${WALK}`), HTML)),
    snippet('Stars that twinkle', page(sheet('.sky{padding:30px;background-color:midnightblue;color:gold;font-size:40px} span{display:inline-block;animation:twinkle 1.5s infinite alternate;animation-delay:calc(var(--i) * -0.6s)} @keyframes twinkle{to{opacity:0.2;scale:0.7}}'), STARS)),
  ],
  readMore: MDN('Web/CSS/Guides/Animations/Using', 'MDN: Using CSS animations'),
  challenges: [
    styled('easy', 'And back again', {
      html: HTML, before: sheet(`${DOG} .dog{animation:walk 2s infinite} ${WALK}`), after: sheet(`${DOG} .dog{animation:walk 2s infinite alternate} ${WALK}`),
      prompt: 'The dog walks to the right, and then suddenly stands on the left again. Let it walk back.',
      hint: 'One more word in the `animation`.',
      tests: [['It walks back, too', style('.dog', 'animation-direction', 'alternate')], ['Forever', style('.dog', 'animation-iteration-count', 'infinite')]],
    }),
    styled('easy', 'Stay there!', {
      html: HTML, before: sheet(`${DOG} .dog{animation:walk 1.5s ease-out} ${WALK}`), after: sheet(`${DOG} .dog{animation:walk 1.5s ease-out forwards} ${WALK}`),
      prompt: 'The dog walks once to the right. As soon as it is there, it stands on the left again. Let the last picture stay.',
      hint: '`forwards`',
      tests: [['The dog stays', style('.dog', 'animation-fill-mode', 'forwards')], ['It still walks', style('.dog', 'animation-name', 'walk')]],
    }),
    styled('easy', 'Hold it', {
      html: HTML, before: sheet(`${DOG} .dog{animation:walk 2s infinite alternate} ${WALK}`), after: sheet(`${DOG} .dog{animation:walk 2s infinite alternate} .dog:hover{animation-play-state:paused} ${WALK}`),
      prompt: 'To pet the dog, you have to be able to stop it. It stands still as long as the mouse is on it.',
      hint: '`animation-play-state: paused;`',
      tests: [['With the mouse, it stands still', has('\\.dog:hover', 'animation-play-state', 'paused')], ['Without the mouse, it walks', style('.dog', 'animation-play-state', 'running')]],
    }),
    styled('medium', 'It flashes up', {
      html: '<h1>Tonight</h1>\n<p class="late">A film about wool</p>', before: sheet('.late{animation:fade 0.6s 1s} @keyframes fade{from{opacity:0}}'), after: sheet('.late{animation:fade 0.6s 1s backwards} @keyframes fade{from{opacity:0}}'),
      prompt: 'The second line should wait for one second, and then fade in. But you see it right at the start, then it disappears, and only then does it come. Repair that: the first picture should already be shown while it waits.',
      hint: 'The word is `backwards`. (`both` works, too.)',
      tests: [['While waiting, the first picture is shown', has('\\.late', 'animation(-fill-mode)?', '[^;]*(backwards|both)')], ['It still waits a second', style('.late', 'animation-delay', '1s')], ['Then it fades in', style('.late', 'animation-duration', '0.6s')]],
    }),
    styled('medium', 'Tick, tick, tick', {
      html: '<div class="clock">\n  <div class="hand"></div>\n</div>', before: sheet('body{padding:20px} .clock{position:relative;width:160px;height:160px;border:6px solid black;border-radius:50%} .hand{position:absolute;bottom:50%;left:50%;width:4px;height:65px;margin-left:-2px;background-color:crimson;transform-origin:bottom;animation:tick 60s linear infinite} @keyframes tick{to{rotate:360deg}}'), after: sheet('body{padding:20px} .clock{position:relative;width:160px;height:160px;border:6px solid black;border-radius:50%} .hand{position:absolute;bottom:50%;left:50%;width:4px;height:65px;margin-left:-2px;background-color:crimson;transform-origin:bottom;animation:tick 60s steps(60) infinite} @keyframes tick{to{rotate:360deg}}'),
      prompt: 'The second hand glides around in 60 seconds. It should tick, in `60` steps.',
      hint: '`steps(60)` instead of `linear`.',
      tests: [['The hand ticks', style('.hand', 'animation-timing-function', 'steps(60)')], ['A round takes a minute', style('.hand', 'animation-duration', '60s')]],
    }),
    styled('medium', 'Not all at once', {
      html: STARS, before: sheet('.sky{padding:30px;background-color:midnightblue;color:gold;font-size:40px} span{display:inline-block;animation:twinkle 1.5s infinite alternate} @keyframes twinkle{to{opacity:0.2}}'), after: sheet('.sky{padding:30px;background-color:midnightblue;color:gold;font-size:40px} span{display:inline-block;animation:twinkle 1.5s infinite alternate;animation-delay:calc(var(--i) * -0.6s)} @keyframes twinkle{to{opacity:0.2}}'),
      prompt: 'All the stars twinkle at the same time, like a broken lamp. Each has its number in `--i`. Give it the delay: number times `-0.6s`. With the minus, all of them start right away, each at a different place.',
      hint: '`calc(var(--i) * -0.6s)`',
      tests: [['The first one starts at the front', style('span:nth-child(1)', 'animation-delay', '0s')], ['The second is already further along', style('span:nth-child(2)', 'animation-delay', '-0.6s')], ['The last one the furthest', style('span:nth-child(5)', 'animation-delay', '-2.4s')]],
    }),
    styled('hard', 'It types by itself', {
      html: '<p class="type">Dear goose,</p>', before: sheet('.type{font-family:monospace;font-size:24px;width:11ch;overflow:hidden;white-space:nowrap}'), after: sheet('.type{font-family:monospace;font-size:24px;width:11ch;overflow:hidden;white-space:nowrap;animation:type 2.2s steps(11)} @keyframes type{from{width:0}}'),
      prompt: 'The line has 11 characters and is `11ch` wide. What sticks out is cut off. Write the keyframes `type`, in which the `width` starts at `0`, and play them in `2.2s` with exactly `11` steps. Then it looks as if somebody were typing.',
      hint: '`from { width: 0; }` is enough. The end is known.',
      tests: [['It starts empty', frame('type', 'from|0%', 'width', '0')], ...on('.type', { 'It types': 'animation-name: type', 'In 2.2 seconds': 'animation-duration: 2.2s', 'Letter by letter': 'animation-timing-function: steps(11)' }), ['The line is 11 characters wide', has('\\.type', 'width', '11ch')]],
    }),
    styled('hard', 'Words that run', {
      html: '<div class="ticker" tabindex="0">\n  <p>The bakery is out of bread. The bakery has bread again. The bread was in the bakery.</p>\n</div>', before: sheet('.ticker{overflow:hidden;background-color:black;color:gold;padding:12px 0} .ticker p{margin:0;width:max-content}'), after: sheet('.ticker{overflow:hidden;background-color:black;color:gold;padding:12px 0} .ticker p{margin:0;width:max-content;animation:run 14s linear infinite} .ticker:hover p, .ticker:focus p{animation-play-state:paused} @keyframes run{from{translate:100vw 0} to{translate:-100% 0}}'),
      prompt: 'News in a running line:\n\n- the keyframes `run` start at `translate: 100vw 0`, so to the right of the page, and end at `-100% 0`, so when the whole text is gone on the left\n- the `p` plays them in `14s`, always equally fast, forever\n- so that you can read it in peace, it stops when the mouse is on `.ticker` or when it has the focus (`:focus`)',
      hint: '`.ticker:hover p, .ticker:focus p { … }`',
      tests: [['It starts on the right', frame('run', 'from|0%', 'translate', '100vw')], ['It ends on the left', frame('run', 'to|100%', 'translate', '-100%')], ...on('.ticker p', { 'The text runs': 'animation-name: run', 'For 14 seconds': 'animation-duration: 14s', 'Always equally fast': 'animation-timing-function: linear', 'Forever': 'animation-iteration-count: infinite' }), ['With the mouse, it stops', has('\\.ticker:hover\\s+p|\\.ticker:focus(-visible)?\\s+p,\\s*\\.ticker:hover\\s+p', 'animation-play-state', 'paused')], ['With the keyboard, too', has('\\.ticker:focus(-visible|-within)?\\s+p|\\.ticker:hover\\s+p,\\s*\\.ticker:focus(-visible|-within)?\\s+p', 'animation-play-state', 'paused')]],
    }),
    task('expert', 'Music!', {
      prompt: 'Write a `div` with the class `bars` and five empty `span` in it.\n\n- `.bars` is a flex row, everything at the bottom (`end`), with a gap of `5px`, `80px` high\n- a `span` is `12px` wide, `100%` high, and `hotpink`. It grows from its lower end (`transform-origin: bottom`)\n- the keyframes `dance` go from `scale: 1 0.2` to `scale: 1 1`\n- each `span` plays them in `0.5s`, forever, back and forth\n- so that they don\'t all do the same, the 2nd starts at `-0.2s`, the 3rd at `-0.4s`, the 4th at `-0.1s`, and the 5th at `-0.3s`',
      starter: page('', ''),
      hint: 'The delays are negative, so all start at once.',
      solution: page(sheet('.bars{display:flex;align-items:end;gap:5px;height:80px} span{width:12px;height:100%;background-color:hotpink;transform-origin:bottom;animation:dance 0.5s infinite alternate} span:nth-child(2){animation-delay:-0.2s} span:nth-child(3){animation-delay:-0.4s} span:nth-child(4){animation-delay:-0.1s} span:nth-child(5){animation-delay:-0.3s} @keyframes dance{from{scale:1 0.2} to{scale:1 1}}'), '<div class="bars">\n  <span></span>\n  <span></span>\n  <span></span>\n  <span></span>\n  <span></span>\n</div>'),
      tests: [['There are five bars', count('.bars > span', 5)], ...on('.bars', { 'They stand in a row': 'display: flex', 'At the bottom': 'align-items: end', 'With a gap': 'column-gap: 5px', 'The row is 80 pixels high': 'height: 80px' }), ...on('.bars > span', { 'A bar is 12 pixels wide': 'width: 12px', 'It is pink': 'background-color: hotpink', 'It dances': 'animation-name: dance', 'Fast': 'animation-duration: 0.5s', 'Forever': 'animation-iteration-count: infinite', 'Back and forth': 'animation-direction: alternate' }), ['It grows from below', has('span', 'transform-origin', '(center\\s+|50%\\s+)?(bottom|100%)')], ['It starts small', frame('dance', 'from|0%', 'scale', '1\\s+0?\\.2')], ['The second starts further along', style('span:nth-child(2)', 'animation-delay', '-0.2s')], ['The third, too', style('span:nth-child(3)', 'animation-delay', '-0.4s')], ['The fourth', style('span:nth-child(4)', 'animation-delay', '-0.1s')], ['And the fifth', style('span:nth-child(5)', 'animation-delay', '-0.3s')]],
    }),
    styled('expert', 'One after the other', {
      html: '<ol class="credits">\n  <li>Director: You</li>\n  <li>Camera: Also you</li>\n  <li>Duck: A duck</li>\n  <li>No duck was woken up</li>\n</ol>', before: sheet('.credits{list-style:none;margin:0;padding:30px;background-color:black;color:white;text-align:center} .credits li{padding:8px}'), after: sheet('.credits{list-style:none;margin:0;padding:30px;background-color:black;color:white;text-align:center} .credits li{padding:8px;animation:come-in 0.7s ease-out backwards} .credits li:nth-child(2){animation-delay:0.5s} .credits li:nth-child(3){animation-delay:1s} .credits li:nth-child(4){animation-delay:1.5s} @keyframes come-in{from{opacity:0;translate:0 20px}}'),
      prompt: 'The credits of a film: line by line comes in from below.\n\n- the keyframes `come-in` start transparent, and `20px` lower\n- each `li` plays them once, in `0.7s` with `ease-out`. While it waits, you don\'t see it yet\n- the second waits `0.5s`, the third `1s`, the fourth `1.5s`',
      hint: 'You don\'t see it yet: that is `backwards`.',
      tests: [['They start transparent', frame('come-in', 'from|0%', 'opacity', '0\\s*[;}]')], ['And a bit lower', frame('come-in', 'from|0%', 'translate', '0(px)?\\s+20px')], ...on('.credits li', { 'All lines come in': 'animation-name: come-in', 'In 0.7 seconds': 'animation-duration: 0.7s', 'They brake': 'animation-timing-function: ease-out' }), ['While waiting, they are invisible', has('[^{}]*li', 'animation(-fill-mode)?', '[^;]*(backwards|both)')], ['The first comes at once', style('li:nth-child(1)', 'animation-delay', '0s')], ['Then the second', style('li:nth-child(2)', 'animation-delay', '0.5s')], ['The third', style('li:nth-child(3)', 'animation-delay', '1s')], ['And the duck, sleeping', style('li:nth-child(4)', 'animation-delay', '1.5s')]],
    }),
  ],
  questions: [
    mc('What does `alternate` do?', ['It plays forward and backward by turns', 'It plays every second time', 'It changes the color', 'It takes another animation'], 0, 'Then nothing jumps back to the start.'),
    mc('After an animation, everything jumps back to the start. What helps?', ['`animation-fill-mode: forwards`', '`animation-delay: 1s`', '`steps(1)`', '`infinite`'], 0, 'The last picture stays.'),
    mc('What does `animation-delay: -1s` do?', ['It starts at once, as if it had been running for a second', 'It is a mistake', 'It runs backward', 'It ends a second earlier'], 0, 'Good for many elements that shouldn\'t do the same thing.'),
    mc('What is `steps(4)`?', ['The movement jumps in four steps', 'It runs four times', 'It takes four seconds', 'Four elements move'], 0, 'Like a clock that ticks.'),
    mc('Something fades in with a delay, but you see it at the start. What is missing?', ['`backwards`', '`forwards`', '`alternate`', '`paused`'], 0, 'Then the first picture is shown while it waits.'),
    mc('How do you stop an animation while the mouse is on it?', ['`animation-play-state: paused;`', '`animation: stop;`', '`animation-delay: hover;`', '`display: none;`'], 0, 'It goes on exactly where it stopped.'),
    mc('In `animation: walk 2s 1s`, which time is the delay?', ['The second', 'The first', 'Both', 'None'], 0, 'As with a transition.', shows(page(sheet('p{animation:walk 2s 1s} @keyframes walk{to{scale:1}}'), '<p>a</p>'), style('p', 'animation-delay', '1s'))),
    mc('What does `both` mean in `animation-fill-mode`?', ['`forwards` and `backwards` together', 'Two animations', 'Left and right', 'Two times'], 0, 'The first picture before, and the last one after.'),
    qShort('Which value of `animation-play-state` holds the picture?', 'paused', 'The normal one is `running`.'),
  ],
})
