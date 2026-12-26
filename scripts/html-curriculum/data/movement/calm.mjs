// Movement and effects: For everyone. prefers-reduced-motion, flashing, stopping and what stays without movement.
import { codeHas, codeHasNot, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { calm, demo, frame, has, on, sheet, styled, within } from '../_css.mjs'

const Q = 'prefers-reduced-motion\\s*:\\s*no-preference'
const CARD = '<div class="card">\n  <h2>Fresh bread</h2>\n  <p>Still warm.</p>\n</div>'
const LOOK = '.card{max-width:260px;padding:20px;border-radius:14px;background-color:wheat}'
const FLY = '@keyframes fly-in{from{opacity:0;translate:-300px 0;rotate:-90deg}}'

export default makeTopic({
  id: 'calm',
  title: 'For everyone',
  paragraphs: [
    'Large movements on a screen make some people really sick: dizzy, with a headache, sometimes for hours. That is why there is a switch in the settings of every phone and computer: **reduce motion**.',
    'In quest 7, you already met the question for it. Now you need it:',
    demo(sheet(`${LOOK} .card{animation:fly-in 0.8s ease-out} ${FLY} @media (prefers-reduced-motion:reduce){.card{animation:none}}`), CARD),
    '**Less isn\'t nothing.** The page shouldn\'t become dead. Soft colors and fading don\'t bother anybody. What has to go is what flies, turns, zooms, or moves with scrolling.',
    '**Or the other way around:** first write the page without movement. Then add it only for those who don\'t mind:\n\n```css\n@media (prefers-reduced-motion: no-preference) {\n  .card {\n    animation: fly-in 0.8s;\n  }\n}\n```\n\nThat is safer, because nothing can be forgotten.',
    '**Watch the end.** If an element starts with `opacity: 0` and only the animation makes it visible, it stays invisible forever with `animation: none`. So write the finished state into the normal rule, and the invisible one only into `from`.',
    '**Nothing may flash** more than three times a second. That can trigger seizures, for some people with a danger to their lives. This is not a question of taste.',
    '**Whatever moves by itself** for longer than five seconds beside other content has to be stoppable.',
    'Try it out: on Windows under Settings, Accessibility, Visual effects. On a Mac, an iPhone and on Android, it is also found under Accessibility.',
  ],
  sandboxCode: page(sheet(`${LOOK} .card{animation:fly-in 0.8s ease-out} ${FLY} @media (prefers-reduced-motion:reduce){.card{animation:none}}`), CARD),
  sandboxSnippets: [
    snippet('The other way around', page(sheet(`${LOOK} ${FLY} @media (prefers-reduced-motion:no-preference){.card{animation:fly-in 0.8s ease-out}}`), CARD)),
    snippet('Only fading', page(sheet(`${LOOK} .card{animation:fly-in 0.8s ease-out} ${FLY} @keyframes fade{from{opacity:0}} @media (prefers-reduced-motion:reduce){.card{animation-name:fade}}`), CARD)),
    snippet('Which one are you?', page(sheet('.yes{display:none} @media (prefers-reduced-motion:reduce){.yes{display:block} .no{display:none}}'), '<p class="yes">You have asked for less movement.</p>\n<p class="no">Movement is fine with you.</p>')),
  ],
  readMore: MDN('Web/CSS/Reference/At-rules/@media/prefers-reduced-motion', 'MDN: prefers-reduced-motion'),
  challenges: [
    styled('easy', 'Please hold still', {
      html: CARD, before: sheet(`${LOOK} .card{animation:fly-in 0.8s ease-out} ${FLY}`), after: sheet(`${LOOK} .card{animation:fly-in 0.8s ease-out} ${FLY} @media (prefers-reduced-motion:reduce){.card{animation:none}}`),
      prompt: 'For people who want less movement, the card shouldn\'t fly. Write `@media (prefers-reduced-motion: reduce)`, and in it take the `animation` away from the card.',
      hint: '`animation: none;`',
      tests: [['Who wants calm gets calm', calm('\\.card', 'animation(-name)?', 'none')], ['For all others, it flies', style('.card', 'animation-name', 'fly-in')]],
    }),
    styled('easy', 'Only if you don\'t mind', {
      html: '<button>Order</button>', before: sheet('button{font:inherit;padding:14px 24px;animation:wobble 0.5s 3} @keyframes wobble{0%, 100%{rotate:0deg} 50%{rotate:4deg}}'), after: sheet('button{font:inherit;padding:14px 24px} @media (prefers-reduced-motion:no-preference){button{animation:wobble 0.5s 3}} @keyframes wobble{0%, 100%{rotate:0deg} 50%{rotate:4deg}}'),
      prompt: 'Turn it around: the button only wobbles for people who have **no** objection. Move its `animation` into `@media (prefers-reduced-motion: no-preference)`.',
      hint: 'In the normal rule, only font and padding stay.',
      tests: [['It wobbles only for those who don\'t mind', within(Q, 'button', 'animation', '[^;]*wobble')], ['It stands there only once', codeHasNot('animation[^-][\\s\\S]*animation[^-]')]],
    }),
    styled('easy', 'Far too fast', {
      html: '<p class="sale">Sale!</p>', before: sheet('.sale{display:inline-block;padding:20px;font-size:30px;background-color:gold;animation:flash 0.1s infinite alternate} @keyframes flash{to{background-color:red}}'), after: sheet('.sale{display:inline-block;padding:20px;font-size:30px;background-color:gold} @keyframes flash{to{background-color:red}}').replace(/\n\n@keyframes[\s\S]*$/, ''),
      prompt: 'This sign flashes ten times a second. That is dangerous for some people, and unpleasant for all the others. Delete the `animation` **and** its keyframes. A golden sign is noticeable enough.',
      hint: 'What nobody uses any more should go.',
      tests: [['Nothing flashes any more', style('.sale', 'animation-name', 'none')], ['The keyframes are gone, too', codeHasNot('@keyframes')], ['The sign is still golden', style('.sale', 'background-color', 'gold')]],
    }),
    styled('medium', 'Fading is fine', {
      html: CARD, before: sheet(`${LOOK} .card{animation:fly-in 0.8s ease-out} ${FLY}`), after: sheet(`${LOOK} .card{animation:fly-in 0.8s ease-out} ${FLY} @keyframes fade{from{opacity:0}} @media (prefers-reduced-motion:reduce){.card{animation-name:fade}}`),
      prompt: 'The card doesn\'t have to stand there suddenly. Write a second set of keyframes, `fade`, that only starts transparent. People who want less movement get these: change the `animation-name` for them.',
      hint: 'Time and rhythm stay the same if you only change the `animation-name`.',
      tests: [['There is a calm version', frame('fade', 'from|0%', 'opacity', '0\\s*[;}]')], ['It doesn\'t move', codeHasNot('@keyframes\\s+fade\\s*\\{[^@]*(translate|rotate|scale)[^@]*\\}\\s*\\}')], ['Who wants calm gets it', calm('\\.card', 'animation(-name)?', '[^;]*fade')], ['For all others, it flies', style('.card', 'animation-name', 'fly-in')]],
    }),
    styled('medium', 'Invisible forever', {
      html: '<h1>Good news</h1>', before: sheet('h1{opacity:0;animation:appear 1s forwards} @keyframes appear{to{opacity:1}} @media (prefers-reduced-motion:reduce){h1{animation:none}}'), after: sheet('h1{animation:appear 1s} @keyframes appear{from{opacity:0}} @media (prefers-reduced-motion:reduce){h1{animation:none}}'),
      prompt: 'People who want less movement never see this heading. It starts transparent, and nothing makes it visible for them.\n\nRepair it: the normal rule has no `opacity` any more, and no `forwards`. The keyframes get `from` with `opacity: 0` instead of `to`.',
      hint: 'The normal rule always describes the finished state.',
      tests: [['Without the animation, you can see it', codeHasNot('h1\\s*\\{[^}]*opacity')], ['The keyframes start invisible', frame('appear', 'from|0%', 'opacity', '0\\s*[;}]')], ['It still fades in', style('h1', 'animation-name', 'appear')], ['Nothing has to be held at the end', style('h1', 'animation-fill-mode', 'none')], ['Who wants calm gets calm', calm('h1', 'animation(-name)?', 'none')]],
    }),
    styled('medium', 'The hover, too', {
      html: '<a class="tile" href="#">Garden</a>', before: sheet('.tile{display:block;width:160px;padding:40px 20px;text-align:center;background-color:olivedrab;color:white;transition:scale 0.3s, background-color 0.3s} .tile:hover{scale:1.3;background-color:darkgreen}'), after: sheet('.tile{display:block;width:160px;padding:40px 20px;text-align:center;background-color:olivedrab;color:white;transition:scale 0.3s, background-color 0.3s} .tile:hover{scale:1.3;background-color:darkgreen} @media (prefers-reduced-motion:reduce){.tile:hover{scale:1}}'),
      prompt: 'With the mouse, the tile jumps toward you. For people who want less movement, it stays at the scale `1`. The change of color may stay, because it shows that the mouse is there.',
      hint: 'In the media query stands `.tile:hover` with a single line.',
      tests: [['Who wants calm gets no jump', calm('\\.tile(:hover)?', 'scale', '(1|none)')], ['The color still changes', has('\\.tile:hover', 'background(-color)?', 'darkgreen')], ['For all others, it grows', has('\\.tile:hover', 'scale', '1\\.3')]],
    }),
    styled('hard', 'A net for the whole page', {
      html: '<div class="sun"></div>\n<div class="cloud"></div>\n<button>Rain, please</button>', before: sheet('.sun{width:70px;height:70px;border-radius:50%;background-color:gold;animation:grow 2s infinite alternate} .cloud{width:120px;height:50px;margin:16px 0;border-radius:25px;background-color:lightsteelblue;animation:drift 5s infinite alternate} button{font:inherit;padding:12px;transition:translate 0.3s} button:hover{translate:0 -4px} @keyframes grow{to{scale:1.3}} @keyframes drift{to{translate:150px 0}}'), after: sheet('.sun{width:70px;height:70px;border-radius:50%;background-color:gold;animation:grow 2s infinite alternate} .cloud{width:120px;height:50px;margin:16px 0;border-radius:25px;background-color:lightsteelblue;animation:drift 5s infinite alternate} button{font:inherit;padding:12px;transition:translate 0.3s} button:hover{translate:0 -4px} @keyframes grow{to{scale:1.3}} @keyframes drift{to{translate:150px 0}} @media (prefers-reduced-motion:reduce){*, *::before, *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important}}'),
      prompt: 'On old, large pages you can stretch a net under everything. For people who want less movement, **all** elements, `*, *::before, *::after`, get:\n\n- `animation-duration: 0.01ms`\n- `animation-iteration-count: 1`\n- `transition-duration: 0.01ms`\n\nEach with `!important`. This is one of the few places where that is right.',
      hint: '`animation-duration: 0.01ms !important;`',
      tests: [['Animations are over at once', calm('\\*', 'animation-duration', '0?\\.01ms\\s*!\\s*important')], ['They run only once', calm('\\*', 'animation-iteration-count', '1\\s*!\\s*important')], ['Transitions are over at once', calm('\\*', 'transition-duration', '0?\\.01ms\\s*!\\s*important')], ['It is also true for `::before`', codeHas('\\*::before[^{}]*\\{')], ['For all others, the sun grows', style('.sun', 'animation-name', 'grow')]],
    }),
    styled('hard', 'A stop button', {
      html: '<label><input type="checkbox" class="stop"> Stop the fish</label>\n<div class="tank">\n  <div class="fish">Fish</div>\n</div>', before: sheet('.tank{margin-top:12px;padding:50px 10px;background-color:lightskyblue;overflow:hidden} .fish{width:70px;padding:12px;text-align:center;border-radius:30px;background-color:coral;animation:swim 4s ease-in-out infinite alternate} @keyframes swim{to{translate:220px 0}}'), after: sheet('.tank{margin-top:12px;padding:50px 10px;background-color:lightskyblue;overflow:hidden} .fish{width:70px;padding:12px;text-align:center;border-radius:30px;background-color:coral;animation:swim 4s ease-in-out infinite alternate} body:has(.stop:checked) .fish{animation-play-state:paused} @keyframes swim{to{translate:220px 0}} @media (prefers-reduced-motion:reduce){.fish{animation:none}}'),
      prompt: 'The fish swims forever, so you have to be able to stop it.\n\n- if the checkbox `.stop` is checked anywhere on the page, the `.fish` stands still (`paused`)\n- for people who want less movement, it has no animation at all',
      hint: '`body:has(.stop:checked) .fish`',
      tests: [['The checkbox stops the fish', has('(body|html|:root)?:has\\([^{}]*:checked\\s*\\)[^{}]*\\.fish', 'animation-play-state', 'paused')], ['Without a check mark, it swims', style('.fish', 'animation-play-state', 'running')], ['Who wants calm gets calm', calm('\\.fish', 'animation(-name)?', 'none')]],
    }),
    styled('expert', 'Calm by default', {
      html: '<h1>Lighthouse</h1>\n<div class="tower">\n  <div class="lamp"></div>\n</div>\n<a class="button" href="#">Climb up</a>', before: sheet('.tower{width:80px;height:160px;margin:20px;background-color:firebrick} .lamp{height:40px;background-color:gold} .button{display:inline-block;padding:14px 24px;background-color:navy;color:white}'), after: sheet('.tower{width:80px;height:160px;margin:20px;background-color:firebrick} .lamp{height:40px;background-color:gold} .button{display:inline-block;padding:14px 24px;background-color:navy;color:white} .button:hover, .button:focus-visible{background-color:royalblue} @media (prefers-reduced-motion:no-preference){h1{animation:come-in 0.6s ease-out} .lamp{animation:shine 3s infinite alternate} .button{transition:translate 0.2s} .button:hover{translate:0 -4px}} @keyframes come-in{from{opacity:0;translate:0 20px}} @keyframes shine{to{opacity:0.4}}'),
      prompt: 'The page works without any movement. Add it only for people who don\'t mind.\n\n**For all:** with the mouse and with the keyboard, the button becomes `royalblue`.\n\n**Only with `no-preference`:**\n\n- the `h1` plays `come-in`: `0.6s`, `ease-out`\n- `.lamp` plays `shine`: `3s`, forever, back and forth\n- the `translate` of the button takes `0.2s`, and with the mouse it is `0 -4px`\n\nThe keyframes: `come-in` starts transparent and `20px` lower, `shine` ends with an `opacity` of `0.4`.',
      hint: 'All four rules stand together in one `@media (prefers-reduced-motion: no-preference) { … }`.',
      tests: [['Everybody sees the color', has('\\.button:hover[^{}]*|\\.button:focus-visible\\s*,\\s*\\.button:hover', 'background(-color)?', 'royalblue')], ['With the keyboard, too', has('[^{}]*\\.button:focus-visible', 'background(-color)?', 'royalblue')], ['The heading comes in only for some', within(Q, 'h1', 'animation', '[^;]*come-in')], ['The lamp, too', within(Q, '\\.lamp', 'animation', '[^;]*shine[^;]*')], ['It goes back and forth', within(Q, '\\.lamp', 'animation(-direction)?', '[^;]*alternate')], ['The button moves softly', within(Q, '\\.button', 'transition', '[^;]*translate\\s+(0?\\.2s|200ms)')], ['With the mouse, it rises', within(Q, '\\.button:hover', 'translate', '0(px)?\\s+-4px')], ['`come-in` starts transparent', frame('come-in', 'from|0%', 'opacity', '0\\s*[;}]')], ['And lower', frame('come-in', 'from|0%', 'translate', '0(px)?\\s+20px')], ['`shine` gets weaker', frame('shine', 'to|100%', 'opacity', '(0?\\.4|40%)')]],
    }),
    task('expert', 'A calm loader', {
      prompt: 'Something is loading, and everybody should notice, with movement or without.\n\nWrite a `div` with the class `loading` and `role="status"`. In it stand a `div` with the class `ring` and a `p` with the text `The soup is loading`.\n\n- `.loading` is a flex row with a gap of `14px`, everything in the middle of the height\n- `.ring` is `36px` wide and high, with a border of `5px solid lightgray`, on top in `tomato` (`border-top-color`), and round. It plays `spin` (once around): `1s`, `linear`, forever\n- for people who want less movement, it doesn\'t turn but breathes: `pulse` in `2s`, forever, back and forth. These keyframes end with an `opacity` of `0.3`',
      starter: page('', ''),
      hint: 'In the media query: `animation: pulse 2s infinite alternate;`',
      solution: page(sheet('.loading{display:flex;align-items:center;gap:14px} .ring{width:36px;height:36px;border:5px solid lightgray;border-top-color:tomato;border-radius:50%;animation:spin 1s linear infinite} @keyframes spin{to{rotate:360deg}} @keyframes pulse{to{opacity:0.3}} @media (prefers-reduced-motion:reduce){.ring{animation:pulse 2s infinite alternate}}'), '<div class="loading" role="status">\n  <div class="ring"></div>\n  <p>The soup is loading</p>\n</div>'),
      tests: [['A screen reader notices it', count('div.loading[role="status"] > .ring', 1)], ['The text is there', text('.loading > p', 'The soup is loading')], ...on('.loading', { 'Ring and text stand in a row': 'display: flex', 'At the same height': 'align-items: center', 'With a gap': 'column-gap: 14px' }), ...on('.ring', { 'The ring is 36 pixels wide': 'width: 36px', 'And high': 'height: 36px', 'It has a thick border': 'border-left: 5px solid lightgray', 'On top, it is red': 'border-top-color: tomato', 'It is round': 'border-radius: 50%', 'It turns': 'animation-name: spin', 'One second per round': 'animation-duration: 1s', 'Always equally fast': 'animation-timing-function: linear' }), ['`spin` goes once around', frame('spin', 'to|100%', 'rotate', '(360deg|1turn)')], ['`pulse` gets weaker', frame('pulse', 'to|100%', 'opacity', '(0?\\.3|30%)')], ['Who wants calm sees it breathe', calm('\\.ring', 'animation', '[^;]*pulse')], ['Back and forth', calm('\\.ring', 'animation(-direction)?', '[^;]*alternate')]],
    }),
  ],
  questions: [
    mc('Why do some people turn off movement?', ['Large movements make them dizzy or sick', 'To save paper', 'Because it is old-fashioned', 'So that pages load in color'], 0, 'It is a setting of the computer or the phone.'),
    mc('What does `@media (prefers-reduced-motion: reduce)` ask?', ['Whether somebody has asked for less movement', 'Whether the phone is lying still', 'Whether the page is slow', 'Whether there is an animation'], 0, 'What you do then is up to you.'),
    mc('Which of these may usually stay?', ['A button that softly changes its color', 'A picture that flies through the page', 'A text that turns', 'A background that moves with scrolling'], 0, 'Soft colors and fading don\'t bother anybody.'),
    mc('How often may something flash at most?', ['Three times a second', 'Ten times a second', 'Thirty times a second', 'As often as you like'], 0, 'More can trigger seizures.'),
    mc('An element has `opacity: 0`, and only its animation makes it visible. What is the risk?', ['Without the animation, it stays invisible', 'It is visible twice', 'It is too bright', 'None'], 0, 'So the normal rule describes the finished state.'),
    mc('What is the advantage of `no-preference`?', ['Without the setting nothing moves, so nothing is forgotten', 'It is shorter', 'It is faster', 'It works without CSS'], 0, 'First calm, then movement for those who don\'t mind.'),
    mc('Something moves forever beside a text. What does it need?', ['A way to stop it', 'A shadow', 'More colors', 'A second text'], 0, 'After five seconds at the latest.'),
    mc('Is "less movement" the same as "no movement"?', ['No, calm transitions are fine', 'Yes, everything has to go', 'Yes, also scrolling', 'Only on phones'], 0, 'The word is `reduce`.', shows(page(sheet('@media (prefers-reduced-motion:reduce){p{color:red}} p{color:blue}'), '<p>a</p>'), style('p', 'color', 'blue'))),
    qShort('`@media (prefers-reduced-motion: …)` for people who want less movement: which word is missing?', 'reduce', 'The other one is `no-preference`.'),
  ],
})
