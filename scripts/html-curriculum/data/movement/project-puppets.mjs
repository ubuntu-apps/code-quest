// Movement and effects side quest (hard): A puppet theater with curtain, spotlight and a play in keyframes.
import { count, exists, fits, makeProject, mc, order, page, PHONE, qShort, snippet, style, task, text } from '../_builders.mjs'
import { calm, frame, has, on, sheet, styled } from '../_css.mjs'

const PLAY = '  <div class="scene">\n    <div class="light"></div>\n    <div class="puppet">\n      <div class="head"></div>\n      <div class="arm left"></div>\n      <div class="arm right"></div>\n      <div class="coat"></div>\n    </div>\n  </div>'
const CURTAIN = '  <div class="curtain left"></div>\n  <div class="curtain right"></div>'
const stage = (...parts) => `<div class="stage" role="img" aria-label="A puppet waves on a small stage">\n${parts.join('\n')}\n</div>`
const TEXT = '<p class="line one">Good evening!</p>\n<p class="line two">Tonight you will see nothing.</p>\n<p class="line three">That was it. Thank you!</p>'
const S1 = 'body{margin:0;padding:16px;background-color:#1a1016;color:#ffe9c9;font-family:Georgia, serif;text-align:center} .stage{position:relative;max-width:480px;height:300px;margin:0 auto;overflow:hidden;border:10px solid goldenrod;border-radius:18px 18px 0 0;background-color:#2b1a3d}'
const S2 = '.puppet{position:absolute;bottom:0;left:50%;width:120px;height:200px;margin-left:-60px;transform-origin:top} .head{width:64px;height:64px;margin:0 auto;border-radius:50%;background-color:bisque} .coat{position:absolute;top:58px;width:120px;height:142px;background-color:crimson;clip-path:polygon(35% 0, 65% 0, 100% 100%, 0 100%)} .arm{position:absolute;top:70px;width:16px;height:80px;border-radius:8px;background-color:darkred;transform-origin:top} .arm.left{left:24px;rotate:25deg} .arm.right{right:24px;rotate:-25deg}'
const S3 = '.curtain{position:absolute;inset:0 50% 0 0;background-image:repeating-linear-gradient(90deg, darkred 0 14px, firebrick 14px 28px)} .curtain.right{inset:0 0 0 50%} .curtain{animation:open-left 2s 0.5s ease-in-out both} .curtain.right{animation-name:open-right} @keyframes open-left{from{translate:0 0} to{translate:-88% 0}} @keyframes open-right{from{translate:0 0} to{translate:88% 0}}'
const S4 = '.puppet{animation:sway 2s 2.5s ease-in-out infinite alternate} .arm.right{animation:wave 0.4s 3s ease-in-out 6 alternate} @keyframes sway{from{rotate:-3deg} to{rotate:3deg}} @keyframes wave{to{rotate:-150deg}}'
const S5 = '.light{position:absolute;inset:0;background-color:rgb(255 240 180 / 0.35);clip-path:polygon(45% 0, 55% 0, 85% 100%, 15% 100%);filter:blur(4px);animation:flicker 1.5s 2.5s infinite alternate backwards} @keyframes flicker{from{opacity:0.6} to{opacity:1}}'
const S6 = '.line{margin:14px 0;font-size:1.25rem;animation:speak 0.5s ease-out backwards} .one{animation-delay:3s} .two{animation-delay:5s} .three{animation-delay:7s} @keyframes speak{from{opacity:0;translate:0 10px}}'
const S7 = '@media (prefers-reduced-motion:reduce){.curtain, .puppet, .arm, .light, .line{animation:none} .curtain{translate:-88% 0} .curtain.right{translate:88% 0}}'
const css = (...parts) => sheet(parts.join(' '))

export default makeProject('hard', {
  id: 'proj_puppets',
  title: 'A puppet theater',
  paragraphs: [
    'The curtain opens. A light goes on. A puppet bows, waves, and says three sentences. Nobody has to hold the strings, because you wrote them down beforehand.',
    'This is a small **play**, so everything has to happen in the right order. For that, you need a plan:\n\n| Second | What happens |\n| --- | --- |\n| 0.5 | the curtain opens, for 2 seconds |\n| 2.5 | the puppet sways, the light flickers |\n| 3 | it waves, and says the first sentence |\n| 5 | the second sentence |\n| 7 | the third |',
    'The delays keep all of it together. And whoever wants no movement sees an open stage with a puppet that stands still, and all three sentences.',
  ],
  sandboxCode: page(css(S1, S2, S3, S4, S5, S6, S7), `${stage(PLAY, CURTAIN)}\n${TEXT}`),
  sandboxSnippets: [
    snippet('Only the HTML', `${stage(PLAY, CURTAIN)}\n${TEXT}`),
    snippet('A sad play', page(css(S1, S2, S3, S4, S5, S6, S7).replace('crimson', 'slategray').replaceAll('Good evening', 'Oh'), `${stage(PLAY, CURTAIN)}\n${TEXT.replace('Good evening!', 'Oh. You came.').replace('Thank you!', 'You may cry now.')}`)),
  ],
  challenges: [
    styled('easy', 'Sew the coat', {
      html: stage(PLAY), before: css(S1, S2.replace('clip-path:polygon(35% 0, 65% 0, 100% 100%, 0 100%)', '')), after: css(S1, S2),
      prompt: 'The puppet still wears a red box. Cut a coat out of `.coat`: at the top, it goes from `35%` to `65%`, at the bottom it is as wide as the box. Begin with the upper left corner, and go clockwise.',
      hint: '`polygon(35% 0, 65% 0, 100% 100%, 0 100%)`',
      tests: [['The coat fits', style('.coat', 'clip-path', 'polygon(35% 0, 65% 0, 100% 100%, 0 100%)')]],
    }),
    styled('easy', 'A bow to the left, a bow to the right', {
      html: stage(PLAY), before: css(S1, S2), after: css(S1, S2, '.puppet{animation:sway 2s 2.5s ease-in-out infinite alternate} @keyframes sway{from{rotate:-3deg} to{rotate:3deg}}'),
      prompt: 'The puppet hangs on its strings and sways. The keyframes `sway` go from `rotate: -3deg` to `3deg`. `.puppet` plays them in `2s` with `ease-in-out`, forever, back and forth, and waits `2.5s` before.',
      hint: '`animation: sway 2s 2.5s ease-in-out infinite alternate;`',
      tests: [['It leans to the left', frame('sway', 'from|0%', 'rotate', '-3deg')], ['And to the right', frame('sway', 'to|100%', 'rotate', '3deg')], ...on('.puppet', { 'The puppet sways': 'animation-name: sway', 'For two seconds': 'animation-duration: 2s', 'It waits for the curtain': 'animation-delay: 2.5s', 'Forever': 'animation-iteration-count: infinite', 'Back and forth': 'animation-direction: alternate', 'Gently': 'animation-timing-function: ease-in-out' })],
    }),
    styled('medium', 'Curtain up!', {
      html: stage(PLAY, CURTAIN), before: css(S1, S2, S3.replace(/ \.curtain\{animation.*$/, '')), after: css(S1, S2, S3),
      prompt: 'Both halves of the curtain are closed. They open to the sides, and a narrow strip stays:\n\n- the keyframes `open-left` go from `translate: 0 0` to `-88% 0`, `open-right` go to `88% 0`\n- `.curtain` plays `open-left` in `2s`, after `0.5s`, with `ease-in-out`. The first picture is shown while it waits, and the last one stays (`both`)\n- for `.curtain.right`, only the name is different: `open-right`',
      hint: '`.curtain.right { animation-name: open-right; }`',
      tests: [['The left half opens to the left', frame('open-left', 'to|100%', 'translate', '-88%')], ['The right one to the right', frame('open-right', 'to|100%', 'translate', '88%')], ...on('.curtain', { 'It takes two seconds': 'animation-duration: 2s', 'It waits a moment': 'animation-delay: 0.5s', 'It moves gently': 'animation-timing-function: ease-in-out', 'It stays open': 'animation-fill-mode: both' }), ['The left one plays its part', style('.curtain.left', 'animation-name', 'open-left')], ['The right one, too', style('.curtain.right', 'animation-name', 'open-right')]],
    }),
    styled('medium', 'Light!', {
      html: stage(PLAY, CURTAIN), before: css(S1, S2, S3), after: css(S1, S2, S3, S5),
      prompt: 'A spotlight shines from above:\n\n- `.light` stands `absolute`, fills the whole stage (`inset: 0`), and is `rgb(255 240 180 / 0.35)`\n- it is cut into a cone: from `45%` to `55%` at the top, from `85%` back to `15%` at the bottom\n- it is blurred by `4px`\n- the keyframes `flicker` go from an `opacity` of `0.6` to `1`. The light plays them in `1.5s`, after `2.5s`, forever, back and forth, with the first picture while it waits (`backwards`)',
      hint: '`polygon(45% 0, 55% 0, 85% 100%, 15% 100%)`',
      tests: [...on('.light', { 'The light stands freely': 'position: absolute', 'It fills the stage': 'inset: 0', 'It is warm': 'background-color: rgb(255 240 180 / 0.35)', 'It is a cone': 'clip-path: polygon(45% 0, 55% 0, 85% 100%, 15% 100%)', 'It is soft': 'filter: blur(4px)', 'It flickers': 'animation-name: flicker', 'For 1.5 seconds': 'animation-duration: 1.5s', 'It waits for the curtain': 'animation-delay: 2.5s', 'It shows its first picture meanwhile': 'animation-fill-mode: backwards', 'Back and forth': 'animation-direction: alternate' }), ['It starts weaker', frame('flicker', 'from|0%', 'opacity', '(0?\\.6|60%)')], ['And gets stronger', frame('flicker', 'to|100%', 'opacity', '(1|100%)')]],
    }),
    styled('hard', 'It waves', {
      html: stage(PLAY, CURTAIN), before: css(S1, S2, S3, S5), after: css(S1, S2, S3, S5, S4),
      prompt: 'Now two movements lie on top of each other: the puppet sways, and its arm waves.\n\n- `sway` as before: from `-3deg` to `3deg`, `2s`, after `2.5s`, `ease-in-out`, forever, back and forth, on `.puppet`\n- the keyframes `wave` end with `rotate: -150deg`. The start is where the arm hangs anyway\n- `.arm.right` plays them in `0.4s`, after `3s`, with `ease-in-out`, `6` times, back and forth\n\nThink about why it has to be an even number.',
      hint: 'Back and forth: after an even number, the arm is down again.',
      tests: [['The puppet sways', style('.puppet', 'animation-name', 'sway')], ['It leans both ways', frame('sway', 'to|100%', 'rotate', '3deg')], ['The arm goes up', frame('wave', 'to|100%', 'rotate', '-150deg')], ...on('.arm.right', { 'The right arm waves': 'animation-name: wave', 'Quickly': 'animation-duration: 0.4s', 'After three seconds': 'animation-delay: 3s', 'Six times': 'animation-iteration-count: 6', 'Up and down': 'animation-direction: alternate' }), ['The left one doesn\'t', style('.arm.left', 'animation-name', 'none')]],
    }),
    task('expert', 'The whole play', {
      prompt: 'The stage is ready. The puppet still has nothing to say.\n\n**In the HTML**, three `p` stand below the stage, all with the class `line`, and in addition `one`, `two` and `three`: `Good evening!`, `Tonight you will see nothing.`, `That was it. Thank you!`\n\n**In the CSS:**\n\n- a `.line` has the margin `14px 0`, and is `1.25rem` large. It plays `speak` in `0.5s` with `ease-out`, and is invisible while it waits. `speak` starts transparent and `10px` lower\n- the lines wait `3s`, `5s` and `7s`\n- for people who want less movement, `.curtain`, `.puppet`, `.arm`, `.light` and `.line` have no animation. But then the curtain would stay closed! So `.curtain` stands at `-88% 0`, and `.curtain.right` at `88% 0`',
      starter: page(css(S1, S2, S3, S4, S5), stage(PLAY, CURTAIN)),
      hint: 'In the media query stand three rules: one with five selectors, and two for the curtain.',
      solution: page(css(S1, S2, S3, S4, S5, S6, S7), `${stage(PLAY, CURTAIN)}\n${TEXT}`),
      tests: [['There are three lines', count('.stage ~ p.line', 3)], ['First comes the greeting', text('.line.one', 'Good evening!')], ['Then the announcement', text('.line.two', 'Tonight you will see nothing.')], ['Then the end', text('.line.three', 'That was it. Thank you!')], ['In this order', order('.stage', '.one', '.two', '.three')], ...on('.line', { 'The lines have air': 'margin: 14px 0', 'They are larger': 'font-size: 1.25rem', 'They are spoken': 'animation-name: speak', 'Quickly': 'animation-duration: 0.5s', 'While waiting, they are invisible': 'animation-fill-mode: backwards' }), ['They start transparent', frame('speak', 'from|0%', 'opacity', '0\\s*[;}]')], ['And lower', frame('speak', 'from|0%', 'translate', '0(px)?\\s+10px')], ['The first comes after 3 seconds', style('.one', 'animation-delay', '3s')], ['The second after 5', style('.two', 'animation-delay', '5s')], ['The third after 7', style('.three', 'animation-delay', '7s')], ['Who wants calm gets calm', calm('[^{}]*\\.puppet[^{}]*', 'animation(-name)?', 'none')], ['The lines, too', calm('[^{}]*\\.line[^{}]*', 'animation(-name)?', 'none')], ['The curtain is open anyway', calm('\\.curtain(\\.left)?', 'translate', '-88%')], ['On both sides', calm('\\.curtain\\.right', 'translate', '88%')], ['The puppet is still there', exists('.puppet > .head')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What keeps the order of the play together?', ['The delays', 'The order in the HTML', 'The colors', 'The names of the keyframes'], 0, 'Every part knows when it is its turn.'),
    mc('Why does the curtain use `both`?', ['It is closed before and stays open after', 'It has two halves', 'It opens twice', 'It is played in both directions'], 0, '`backwards` for before, `forwards` for after.'),
    mc('The arm waves 6 times with `alternate`. Where is it at the end?', ['Down, where it began', 'Up', 'In the middle', 'It is gone'], 0, 'After an odd number, it would be up and then jump down.'),
    mc('What would happen with reduced motion if you only wrote `animation: none`?', ['The curtain would stay closed', 'The play would be faster', 'The puppet would wave forever', 'Nothing'], 0, 'Always look at what is left without the movement.'),
    mc('The puppet sways, and its arm waves at the same time. Why does that work?', ['They are two elements, each with its own animation', 'It doesn\'t work', 'Because of `both`', 'The arm is faster'], 0, 'The arm hangs in the puppet, so it sways along.'),
    qShort('Which value of `animation-fill-mode` shows the first picture while the animation is waiting: `forwards` or `backwards`?', 'backwards', 'So nothing flashes up before.'),
  ],
})
