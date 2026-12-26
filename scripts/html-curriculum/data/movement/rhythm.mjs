// Movement and effects: The rhythm. Easing curves, delay, and one after the other.
import { codeHasNot, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, has, inside, on, sheet, styled } from '../_css.mjs'

const RACE = '<div class="track">\n  <p class="a">linear</p>\n  <p class="b">ease-out</p>\n  <p class="c">ease-in</p>\n  <p class="d">ease-in-out</p>\n</div>'
const TRACK = '.track{max-width:400px;padding:12px;background-color:whitesmoke} p{width:100px;padding:10px;background-color:steelblue;color:white;transition:translate 1s linear} .track:hover p{translate:180px 0}'
const CURVES = `${TRACK} .b{transition-timing-function:ease-out} .c{transition-timing-function:ease-in} .d{transition-timing-function:ease-in-out}`
const MENU = '<div class="menu">\n  <button>Tools</button>\n  <a href="#">Hammer</a>\n  <a href="#">Saw</a>\n  <a href="#">Bandage</a>\n</div>'
const MENU_CSS = '.menu{width:200px} button{font:inherit;padding:12px 20px} a{display:block;margin-top:6px;padding:12px;background-color:peru;color:white;text-decoration:none}'

export default makeTopic({
  id: 'rhythm',
  title: 'The rhythm',
  paragraphs: [
    'Nothing in the world starts at full speed and stops at once. A car speeds up, and brakes. A ball falls faster and faster. That is why movement needs a rhythm. Put the mouse on the field:',
    demo(sheet(CURVES), RACE),
    'All four need one second. Only the speed on the way is different:\n\n| Word | What it is like | Good for |\n| --- | --- | --- |\n| `ease-out` | quick at first, then it brakes | things that **appear** |\n| `ease-in` | slow at first, then faster and faster | things that **disappear** |\n| `ease-in-out` | slow, quick, slow | things that move from here to there |\n| `linear` | always equally fast | things that turn forever |\n| `ease` | a mixture, the normal case | nearly everything |',
    'The word stands behind the time: `transition: translate 0.3s ease-out`.',
    '**A curve of your own** is `cubic-bezier(…)` with four numbers. The second and the fourth may be larger than 1. Then the movement shoots over its goal and swings back: `cubic-bezier(0.3, 1.6, 0.6, 1)`. On the web, there are pages where you can draw such curves with the mouse.',
    '**Wait a moment.** A second time is the delay: `transition: opacity 0.3s ease-out 0.1s` first waits a tenth of a second.',
    '**One after the other.** If each element waits a bit longer than the one before, a wave comes out of it. A variable helps: `transition-delay: calc(var(--i) * 60ms)`, and every element gets its number in `--i`. Keep it short: with ten elements, nobody wants to wait for the last one.',
  ],
  sandboxCode: page(sheet(CURVES), RACE),
  sandboxSnippets: [
    snippet('Over the goal', page(sheet('body{padding:40px} button{font:inherit;padding:16px 32px;transition:scale 0.4s cubic-bezier(0.3, 2.5, 0.6, 1)} button:hover{scale:1.2}'), '<button>Boing</button>')),
    snippet('A wave', page(sheet('.row{display:flex;gap:8px;padding:40px 10px} .dot{width:40px;height:40px;border-radius:50%;background-color:orchid;transition:translate 0.3s ease-out;transition-delay:calc(var(--i) * 60ms)} .row:hover .dot{translate:0 -24px}'), `<div class="row">\n${[0, 1, 2, 3, 4].map((i) => `  <div class="dot" style="--i: ${i}"></div>`).join('\n')}\n</div>`)),
    snippet('Quickly there, slowly back', page(sheet('body{padding:40px} div{width:100px;height:100px;background-color:gold;transition:rotate 1.5s ease-in-out} div:hover{rotate:180deg;transition-duration:0.2s}'), '<div></div>')),
  ],
  readMore: MDN('Web/CSS/Reference/Values/easing-function', 'MDN: Easing functions'),
  challenges: [
    styled('easy', 'It brakes', {
      html: '<button>Open the drawer</button>', before: sheet('button{font:inherit;padding:14px 24px;transition:translate 0.3s linear} button:hover{translate:20px 0}'), after: sheet('button{font:inherit;padding:14px 24px;transition:translate 0.3s ease-out} button:hover{translate:20px 0}'),
      prompt: 'The drawer stops as if it hit a wall. Let it start quickly, and brake at the end.',
      hint: 'One word changes.',
      tests: [['It brakes at the end', style('button', 'transition-timing-function', 'ease-out')], ['It still takes 0.3 seconds', style('button', 'transition-duration', '0.3s')]],
    }),
    styled('easy', 'Wait a moment', {
      html: '<p class="shy">Oh, hello.</p>', before: sheet('.shy{width:160px;padding:20px;background-color:plum;transition:scale 0.3s} .shy:hover{scale:1.2}'), after: sheet('.shy{width:160px;padding:20px;background-color:plum;transition:scale 0.3s 0.5s} .shy:hover{scale:1.2}'),
      prompt: 'The box is shy. It waits half a second before it grows.',
      hint: 'The second time in the `transition` is the waiting.',
      tests: [['It waits half a second', style('.shy', 'transition-delay', '0.5s')], ['Then it takes 0.3 seconds', style('.shy', 'transition-duration', '0.3s')]],
    }),
    styled('easy', 'From here to there', {
      html: '<div class="field">\n  <div class="sheep">Sheep</div>\n</div>', before: sheet('.field{max-width:320px;padding:20px;background-color:darkseagreen} .sheep{width:70px;padding:16px;background-color:white;border-radius:30px} .field:hover .sheep{translate:160px 0}'), after: sheet('.field{max-width:320px;padding:20px;background-color:darkseagreen} .sheep{width:70px;padding:16px;background-color:white;border-radius:30px;transition:translate 0.8s ease-in-out} .field:hover .sheep{translate:160px 0}'),
      prompt: 'If the mouse is on the field, the sheep jumps to the other side. It should walk: `0.8s` for its `translate`, starting slowly and stopping slowly.',
      hint: '`ease-in-out`',
      tests: [['The sheep walks', style('.sheep', 'transition', 'translate 0.8s ease-in-out')]],
    }),
    styled('medium', 'Boing', {
      html: '<button class="like">Like</button>', before: sheet('body{padding:40px} .like{font:inherit;padding:14px 28px;border:0;border-radius:999px;background-color:hotpink}'), after: sheet('body{padding:40px} .like{font:inherit;padding:14px 28px;border:0;border-radius:999px;background-color:hotpink;transition:scale 0.4s cubic-bezier(0.3, 2, 0.6, 1)} .like:hover{scale:1.15}'),
      prompt: 'With the mouse, the button gets the scale `1.15`. It takes `0.4s` with the curve `cubic-bezier(0.3, 2, 0.6, 1)`, so that it swings a little.',
      hint: 'The curve stands where otherwise a word such as `ease-out` stands.',
      tests: [['It grows', has('\\.like:hover', 'scale', '1\\.15')], ['With its own curve', style('.like', 'transition-timing-function', 'cubic-bezier(0.3, 2, 0.6, 1)')], ['In 0.4 seconds', style('.like', 'transition-duration', '0.4s')], ['Only its size', style('.like', 'transition-property', 'scale')]],
    }),
    styled('medium', 'Appear and disappear', {
      html: '<div class="help">\n  <span>What is this?</span>\n  <p>A question. This is the answer.</p>\n</div>', before: sheet('.help{padding:20px;background-color:lavender} p{padding:12px;background-color:white;opacity:0;translate:0 10px} .help:hover p{opacity:1;translate:0 0}'), after: sheet('.help{padding:20px;background-color:lavender} p{padding:12px;background-color:white;opacity:0;translate:0 10px;transition:opacity 0.15s ease-in, translate 0.15s ease-in} .help:hover p{opacity:1;translate:0 0;transition:opacity 0.3s ease-out, translate 0.3s ease-out}'),
      prompt: 'The way there and the way back may be different. The `transition` of the state you are **going to** counts.\n\n- in the normal state of the `p`, so on the way back: `opacity` and `translate`, each `0.15s ease-in`\n- with the mouse: both `0.3s ease-out`',
      hint: 'Here, a second `transition` really belongs into the rule with `:hover`.',
      tests: [['It disappears quickly', has('p', 'transition', '[^;]*(0?\\.15s|150ms)\\s+ease-in\\s*,[^;]*(0?\\.15s|150ms)\\s+ease-in\\s*[;}]')], ['It appears a bit more slowly', has('\\.help:hover\\s+p', 'transition', '[^;]*(0?\\.3s|300ms)\\s+ease-out\\s*,[^;]*(0?\\.3s|300ms)\\s+ease-out')], ['Transparency and place change', has('p', 'transition', '(opacity[^;]*translate|translate[^;]*opacity)')]],
    }),
    styled('medium', 'First the color, then the size', {
      html: '<div class="stone">Not a stone</div>', before: sheet('body{padding:40px} .stone{width:120px;padding:30px;text-align:center;background-color:darkgray;border-radius:30px} .stone:hover{background-color:gold;scale:1.3}'), after: sheet('body{padding:40px} .stone{width:120px;padding:30px;text-align:center;background-color:darkgray;border-radius:30px;transition:background-color 0.3s, scale 0.3s 0.3s} .stone:hover{background-color:gold;scale:1.3}'),
      prompt: 'Two steps, one after the other: first the `background-color` changes in `0.3s`. The `scale` takes `0.3s`, too, but waits until the color is finished.',
      hint: 'The `scale` gets `0.3s 0.3s`: the second one is the waiting.',
      tests: [['The color starts at once', has('\\.stone', 'transition', '[^;]*background-color\\s+(0?\\.3s|300ms)(\\s+(ease|linear)[\\w-]*)?(\\s+0m?s)?\\s*[,;}]')], ['The size waits for it', has('\\.stone', 'transition', '[^;]*scale\\s+(0?\\.3s|300ms)(\\s+(ease|linear)[\\w-]*)?\\s+(0?\\.3s|300ms)')]],
    }),
    styled('hard', 'A wave', {
      html: inside('row', 'fish', '1', '2', '3', '4', '5').replace(/<div class="fish">(\d)</g, (_, n) => `<div class="fish" style="--i: ${n - 1}">${n}<`), before: sheet('.row{display:flex;gap:8px;padding:50px 10px;background-color:lightskyblue} .fish{width:44px;height:44px;line-height:44px;text-align:center;border-radius:50%;background-color:coral}'), after: sheet('.row{display:flex;gap:8px;padding:50px 10px;background-color:lightskyblue} .fish{width:44px;height:44px;line-height:44px;text-align:center;border-radius:50%;background-color:coral;transition:translate 0.3s ease-out;transition-delay:calc(var(--i) * 80ms)} .row:hover .fish{translate:0 -30px}'),
      prompt: 'Every fish has its number in `--i`, from 0 to 4.\n\n- with the mouse on `.row`, each `.fish` moves up by `30px`, in `0.3s` with `ease-out`\n- each one waits its number times `80ms`',
      hint: '`transition-delay: calc(var(--i) * 80ms);`, below the `transition`.',
      tests: [['They jump up', has('\\.row:hover\\s+\\.fish', 'translate', '0(px)?\\s+-30px')], ['They take 0.3 seconds', style('.fish', 'transition-duration', '0.3s')], ['And brake', style('.fish', 'transition-timing-function', 'ease-out')], ['The first one doesn\'t wait', style('.fish:nth-child(1)', 'transition-delay', '0s')], ['The third waits 160 milliseconds', style('.fish:nth-child(3)', 'transition-delay', '0.16s')], ['The last one 320', style('.fish:nth-child(5)', 'transition-delay', '0.32s')]],
    }),
    styled('hard', 'The same rhythm everywhere', {
      html: '<button>Button</button>\n<a class="card" href="#">Card</a>\n<input value="Field">', before: sheet('button, .card, input{font:inherit;display:block;margin:16px;padding:14px;border:2px solid gray;color:black} button{transition:translate 0.7s linear} .card{transition:box-shadow 1.3s ease-in} input{transition:border-color 0.05s} button:hover{translate:0 -3px} .card:hover{box-shadow:0 8px 16px gray} input:focus{border-color:blue}'), after: sheet(':root{--quick:0.2s;--curve:cubic-bezier(0.2, 0.8, 0.2, 1)} button, .card, input{font:inherit;display:block;margin:16px;padding:14px;border:2px solid gray;color:black} button{transition:translate var(--quick) var(--curve)} .card{transition:box-shadow var(--quick) var(--curve)} input{transition:border-color var(--quick) var(--curve)} button:hover{translate:0 -3px} .card:hover{box-shadow:0 8px 16px gray} input:focus{border-color:blue}'),
      prompt: 'Everything on this page moves at a different speed. That feels restless. Write into `:root`:\n\n- `--quick: 0.2s`\n- `--curve: cubic-bezier(0.2, 0.8, 0.2, 1)`\n\nand use both variables in all three transitions.',
      hint: '`transition: translate var(--quick) var(--curve);`',
      tests: [['The time is a variable', has(':root|html', '--quick', '(0?\\.2s|200ms)')], ['The curve, too', has(':root|html', '--curve', 'cubic-bezier')], ['All take 0.2 seconds', style('button, .card, input', 'transition-duration', '0.2s')], ['With the same curve', style('button, .card, input', 'transition-timing-function', 'cubic-bezier(0.2, 0.8, 0.2, 1)')], ['The button moves', style('button', 'transition-property', 'translate')], ['The card has its shadow', style('.card', 'transition-property', 'box-shadow')], ['The time stands there only once', codeHasNot('0?\\.2s[\\s\\S]*0?\\.2s')]],
    }),
    styled('expert', 'A menu that unfolds', {
      html: MENU, before: sheet(MENU_CSS), after: sheet(`${MENU_CSS} a{opacity:0;translate:-16px 0;transition:opacity 0.25s ease-out, translate 0.25s ease-out} .menu:hover a, .menu:focus-within a{opacity:1;translate:0 0} a:nth-of-type(2){transition-delay:0.07s} a:nth-of-type(3){transition-delay:0.14s}`),
      prompt: 'The three links appear one after the other:\n\n- normally, a link is transparent, and moved to the left by `16px`\n- with the mouse on `.menu`, or with the focus in it (`:focus-within`), it is visible and stands at `0 0`\n- `opacity` and `translate` take `0.25s` with `ease-out`\n- the second link waits `0.07s`, the third `0.14s`',
      hint: '`a:nth-of-type(2)` counts only the links, not the button.',
      tests: [...on('a', { 'At first, they are transparent': 'opacity: 0', 'They wait on the left': 'translate: -16px 0' }), ['They take 0.25 seconds', has('a|\\.menu\\s+a', 'transition', '[^;]*(0?\\.25s|250ms)')], ['They brake', has('a|\\.menu\\s+a', 'transition', '[^;]*ease-out')], ['Transparency and place change', has('a|\\.menu\\s+a', 'transition', '(opacity[^;]*translate|translate[^;]*opacity)')], ['With the mouse, they appear', has('[^{}]*\\.menu:hover\\s+a', 'opacity', '(1|100%)')], ['With the keyboard, too', has('[^{}]*\\.menu:focus-within\\s+a', 'opacity', '(1|100%)')], ['They come in', has('[^{}]*\\.menu:hover\\s+a[^{}]*', 'translate', '(0|none)')], ['The second waits', style('a:nth-of-type(2)', 'transition-delay', '0.07s')], ['The third even longer', style('a:nth-of-type(3)', 'transition-delay', '0.14s')]],
    }),
    task('expert', 'Piano', {
      prompt: 'Write a `div` with the class `piano` and in it eight buttons with the class `key`: `C`, `D`, `E`, `F`, `G`, `A`, `B` and `C`.\n\n- `.piano` is a flex row with a gap of `3px`, and a padding of `16px`, on `#222`\n- a `.key` takes an equal share (`flex: 1`), is `160px` high, `ivory`, has no border, no padding, and corners of `0 0 6px 6px`\n- if it is pressed (`:active`), it goes down by `6px` and becomes `khaki`. That happens **at once**: `transition-duration: 0s`\n- on the way back, `translate` and `background-color` take `0.6s` with `ease-out`, like a note that fades away',
      starter: page('', ''),
      hint: 'The slow `transition` stands in `.key`, and `transition-duration: 0s;` in `.key:active`.',
      solution: page(sheet('.piano{display:flex;gap:3px;padding:16px;background-color:#222} .key{flex:1;height:160px;padding:0;border:0;border-radius:0 0 6px 6px;background-color:ivory;transition:translate 0.6s ease-out, background-color 0.6s ease-out} .key:active{translate:0 6px;background-color:khaki;transition-duration:0s}'), `<div class="piano">\n${[...'CDEFGABC'].map((note) => `  <button class="key">${note}</button>`).join('\n')}\n</div>`),
      tests: [['There are eight keys', count('.piano > button.key', 8)], ['The first is a C', text('.key:first-child', 'C')], ['The last one, too', text('.key:last-child', 'C')], ['Before it comes a B', text('.key:nth-child(7)', 'B')], ...on('.piano', { 'The keys stand in a row': 'display: flex', 'With a small gap': 'column-gap: 3px', 'The piano is dark': 'background-color: #222' }), ...on('.key', { 'All share the width': 'flex-grow: 1', 'They are 160 pixels high': 'height: 160px', 'They are light': 'background-color: ivory', 'They have no border': 'border-width: 0', 'Round corners below': 'border-radius: 0 0 6px 6px' }), ['The note fades away', has('\\.key', 'transition', '[^;]*(0?\\.6s|600ms)')], ['It brakes', has('\\.key', 'transition', '[^;]*ease-out')], ['A pressed key goes down', has('\\.key:active', 'translate', '0(px)?\\s+6px')], ['It changes its color', has('\\.key:active', 'background(-color)?', 'khaki')], ['At once', has('\\.key:active', 'transition(-duration)?', '(0m?s|none)')]],
    }),
  ],
  questions: [
    mc('Something appears. Which rhythm fits?', ['`ease-out`', '`ease-in`', '`linear`', '`ease-never`'], 0, 'It comes quickly, and brakes gently.'),
    mc('What is `linear` good for?', ['For things that turn forever', 'For everything', 'For things that fall', 'For text'], 0, 'With anything else, it looks like a machine.'),
    mc('What does the `0.5s` at the end of `transition: scale 0.2s ease 0.5s` mean?', ['It waits half a second first', 'It takes half a second', 'It is repeated after half a second', 'It goes back after half a second'], 0, 'The first time is the duration, the second one the delay.', shows(page(sheet('p{transition:scale 0.2s ease 0.5s}'), '<p>a</p>'), style('p', 'transition-delay', '0.5s'))),
    mc('How does a movement shoot over its goal?', ['With a number above 1 in `cubic-bezier`', 'With `ease-over`', 'With a longer time', 'With `linear`'], 0, 'In the second or the fourth place.'),
    mc('`--i` is 3. How long is `calc(var(--i) * 50ms)`?', ['150ms', '53ms', '50ms', '3ms'], 0, 'Three times fifty.'),
    mc('Why shouldn\'t a wave of ten elements be too slow?', ['Nobody wants to wait for the last one', 'The browser forgets the last one', 'More than five aren\'t allowed', 'It would run backwards'], 0, '50 to 80 milliseconds per element are enough.'),
    mc('Two different `transition` for `:hover` and the normal state. Which one counts on the way back?', ['The one in the normal state', 'The one in `:hover`', 'Both, added up', 'None'], 0, 'The state you are going to counts.'),
    mc('Why should all movements on a page have a similar rhythm?', ['It feels calm, as if made in one piece', 'The browser can only do one', 'It saves electricity', 'It doesn\'t matter'], 0, 'Variables in `:root` help with that.'),
    qShort('Which word means: always equally fast?', 'linear', 'Like a line.'),
  ],
})
