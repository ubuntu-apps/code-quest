// Movement and effects: Soft instead of sudden. transition on movement, several properties, both states.
import { codeHasNot, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'

const BTN = '<button>Take off</button>'
const BASE = 'body{padding:24px} button{font:inherit;padding:14px 28px;border:0;border-radius:10px;background-color:royalblue;color:white}'
const CARD = '<a class="card" href="#">\n  <h2>Attic</h2>\n  <p>Dusty, but with a view.</p>\n</a>'
const CARDS = 'body{padding:24px} .card{display:block;max-width:240px;padding:20px;border-radius:14px;background-color:white;color:black;text-decoration:none;box-shadow:0 2px 6px silver}'

export default makeTopic({
  id: 'soft',
  title: 'Soft instead of sudden',
  paragraphs: [
    'You know `transition` from the second quest: it lets a change happen slowly. Together with movement, it really shows what it can do. Put the mouse on the button, or go there with the Tab key:',
    demo(sheet(`${BASE} button{transition:translate 0.2s} button:hover, button:focus-visible{translate:0 -6px}`), BTN),
    'Three things belong to it:\n\n1. the **normal** state\n2. the **other** state, such as `:hover`\n3. the `transition`, and it stands in the **normal** state. Then it also works on the way back',
    'After the name of the property comes the time: `0.2s` or `200ms`. For small things, `0.15s` to `0.3s` are right. Everything above half a second feels like waiting.',
    '**Several at once** are separated by a comma: `transition: translate 0.2s, box-shadow 0.2s`. There is also `all`, but then things move that you never thought of.',
    '**What can change softly?** Everything that has something in between: colors, lengths, numbers, angles. Between `display: none` and `block` there is nothing in between. For fading something out, take `opacity`.',
    '**What is easy for the browser?** `translate`, `rotate`, `scale` and `opacity`. With `width`, `margin` or `top`, it has to calculate the whole page anew for each picture, 60 times a second. On an old phone, that jerks.',
    'Always think of `:focus-visible`, too: not everyone has a mouse.',
  ],
  sandboxCode: page(sheet(`${BASE} button{transition:translate 0.2s} button:hover, button:focus-visible{translate:0 -6px}`), BTN),
  sandboxSnippets: [
    snippet('Without and with', page(sheet('body{padding:24px} div{width:90px;height:90px;margin-bottom:20px;background-color:tomato} div:hover{rotate:90deg} .soft{transition:rotate 0.4s}'), '<div></div>\n<div class="soft"></div>')),
    snippet('A card that rises', page(sheet(`${CARDS} .card{transition:translate 0.25s, box-shadow 0.25s} .card:hover, .card:focus-visible{translate:0 -8px;box-shadow:0 14px 28px silver}`), CARD)),
    snippet('Far too slow', page(sheet(`${BASE} button{transition:scale 4s} button:hover{scale:2}`), '<button>Any time now</button>')),
  ],
  readMore: MDN('Web/CSS/Guides/Transitions/Using', 'MDN: Using CSS transitions'),
  challenges: [
    styled('easy', 'Not so sudden', {
      html: BTN, before: sheet(`${BASE} button:hover{scale:1.1}`), after: sheet(`${BASE} button{transition:scale 0.2s} button:hover{scale:1.1}`),
      prompt: 'The button grows all of a sudden. Let the change of its `scale` take `0.2s`.',
      hint: 'The `transition` belongs into the rule for `button`, not into the one with `:hover`.',
      tests: [['The change is soft', style('button', 'transition', 'scale 0.2s')], ['It still grows', has('button:hover', 'scale', '1\\.1')]],
    }),
    styled('easy', 'Raise it', {
      html: BTN, before: sheet(`${BASE} button{transition:translate 0.2s}`), after: sheet(`${BASE} button{transition:translate 0.2s} button:hover{translate:0 -4px}`),
      prompt: 'The transition is ready, but nothing ever changes. When the mouse is on the button, it moves up by `4px`.',
      hint: 'Up is a minus: `translate: 0 -4px;`',
      tests: [['With the mouse, it moves up', has('button:hover', 'translate', '0(px)?\\s+-4px')], ['Softly', style('button', 'transition', 'translate 0.2s')], ['Without the mouse, it stays', style('button', 'translate', 'none')]],
    }),
    styled('easy', 'The way back', {
      html: BTN, before: sheet(`${BASE} button:hover{rotate:5deg;transition:rotate 0.3s}`), after: sheet(`${BASE} button{transition:rotate 0.3s} button:hover{rotate:5deg}`),
      prompt: 'On the way there it is soft, on the way back it jumps. The `transition` stands in the wrong place. Move it.',
      hint: 'It belongs to the normal state.',
      tests: [['The way back is soft, too', style('button', 'transition', 'rotate 0.3s')], ['The button still turns', has('button:hover', 'rotate', '5deg')], ['It stands there only once', codeHasNot('transition[\\s\\S]*transition')]],
    }),
    styled('medium', 'With the keyboard, too', {
      html: BTN, before: sheet(`${BASE} button{transition:translate 0.2s, background-color 0.2s} button:hover{translate:0 -4px;background-color:navy}`), after: sheet(`${BASE} button{transition:translate 0.2s, background-color 0.2s} button:hover, button:focus-visible{translate:0 -4px;background-color:navy}`),
      prompt: 'People who use the keyboard don\'t see anything of this. Let the same happen when somebody gets to the button with the Tab key.',
      hint: 'A comma and a second selector.',
      tests: [['With the keyboard, it moves, too', has('button:focus-visible|button:hover,\\s*button:focus-visible', 'translate', '0(px)?\\s+-4px')], ['It gets darker', has('button:focus-visible|button:hover,\\s*button:focus-visible', 'background(-color)?', 'navy')], ['With the mouse as before', has('button:hover|button:focus-visible,\\s*button:hover', 'translate', '0(px)?\\s+-4px')]],
    }),
    styled('medium', 'Two at once', {
      html: CARD, before: sheet(CARDS), after: sheet(`${CARDS} .card{transition:translate 0.25s, box-shadow 0.25s} .card:hover{translate:0 -8px;box-shadow:0 14px 28px silver}`),
      prompt: 'Let the card rise when the mouse is on it: it moves up by `8px`, and its shadow becomes `0 14px 28px silver`. Both take `0.25s`, and only these two.',
      hint: '`transition: translate 0.25s, box-shadow 0.25s;`',
      tests: [['Both are soft', has('\\.card', 'transition', '(translate\\s+(0?\\.25s|250ms)[^;,]*,\\s*box-shadow\\s+(0?\\.25s|250ms)|box-shadow\\s+(0?\\.25s|250ms)[^;,]*,\\s*translate\\s+(0?\\.25s|250ms))')], ['The card rises', has('\\.card:hover', 'translate', '0(px)?\\s+-8px')], ['Its shadow grows', has('\\.card:hover', 'box-shadow', '0(px)?\\s+14px\\s+28px')], ['Not everything moves', codeHasNot('transition\\s*:\\s*all')]],
    }),
    styled('medium', 'Pressed', {
      html: BTN, before: sheet(`${BASE} button{box-shadow:0 6px 0 navy;transition:translate 0.1s, box-shadow 0.1s}`), after: sheet(`${BASE} button{box-shadow:0 6px 0 navy;transition:translate 0.1s, box-shadow 0.1s} button:active{translate:0 6px;box-shadow:0 0 0 navy}`),
      prompt: 'This button has a thick edge, like a real key. While you press it (`:active`), it goes down by `6px`, and the edge disappears: its shadow is `0 0 0 navy`.',
      hint: '`button:active` with two lines.',
      tests: [['It goes down', has('button:active', 'translate', '0(px)?\\s+6px')], ['The edge disappears', has('button:active', 'box-shadow', '0(px)?\\s+0(px)?\\s+0')], ['Normally, it has an edge', style('button', 'box-shadow', '0 6px 0 navy')]],
    }),
    styled('hard', 'It fades in', {
      html: '<figure>\n  <img src="beach.svg" alt="A beach">\n  <figcaption>Sand. A lot of sand.</figcaption>\n</figure>', before: sheet('figure{position:relative;width:280px;margin:20px;overflow:hidden;border-radius:12px} img{display:block;width:100%} figcaption{position:absolute;inset:auto 0 0;padding:12px;background-color:black;color:white}'), after: sheet('figure{position:relative;width:280px;margin:20px;overflow:hidden;border-radius:12px} img{display:block;width:100%} figcaption{position:absolute;inset:auto 0 0;padding:12px;background-color:black;color:white;opacity:0;translate:0 100%;transition:opacity 0.3s, translate 0.3s} figure:hover figcaption{opacity:1;translate:0 0}'),
      prompt: 'The text should appear only when the mouse is on the picture:\n\n- normally, the `figcaption` is fully transparent, and moved down by its own height (`100%`)\n- if the mouse is on the `figure`, it is fully visible, and stands at `0 0` again\n- both take `0.3s`',
      hint: 'The rule for the other state is `figure:hover figcaption`.',
      tests: [...on('figcaption', { 'At first, it is transparent': 'opacity: 0', 'It waits below': 'translate: 0 100%' }), ['Transparency is soft', has('figcaption', 'transition', '[^;]*opacity\\s+(0?\\.3s|300ms)')], ['The movement, too', has('figcaption', 'transition', '[^;]*translate\\s+(0?\\.3s|300ms)')], ['With the mouse, you can see it', has('figure:hover\\s+figcaption', 'opacity', '(1|100%)')], ['It comes up', has('figure:hover\\s+figcaption', 'translate', '(0|none)')]],
    }),
    styled('hard', 'Easy for the browser', {
      html: '<div class="bar">\n  <div class="fill"></div>\n</div>\n<a class="next" href="#">Next page</a>', before: sheet('.bar{width:200px;height:20px;background-color:gainsboro} .fill{height:20px;width:20%;background-color:seagreen;transition:width 0.3s} .bar:hover .fill{width:100%} .next{display:inline-block;margin-top:20px;transition:margin-left 0.2s} .next:hover{margin-left:10px}'), after: sheet('.bar{width:200px;height:20px;background-color:gainsboro} .fill{height:20px;width:100%;scale:0.2 1;transform-origin:left;background-color:seagreen;transition:scale 0.3s} .bar:hover .fill{scale:1 1} .next{display:inline-block;margin-top:20px;transition:translate 0.2s} .next:hover{translate:10px 0}'),
      prompt: 'Here, `width` and `margin-left` move. That is hard work for the browser. Do the same with properties that are easy:\n\n- `.fill` is always `100%` wide, but has the scale `0.2 1`, starting from the `left` (`transform-origin`). With the mouse on `.bar`, it has `1 1`. The transition belongs to `scale` now\n- `.next` moves with `translate: 10px 0`, and its transition belongs to `translate`\n\nThe times stay the same.',
      hint: 'Replace `width` by `scale`, and `margin-left` by `translate`.',
      tests: [['The bar is small at first', style('.fill', 'scale', '0.2 1')], ['It grows from the left', has('\\.fill', 'transform-origin', '(left|0)')], ['Its scale is soft', style('.fill', 'transition', 'scale 0.3s')], ['With the mouse, it is full', has('\\.bar:hover\\s+\\.fill', 'scale', '(1|none)')], ['The link moves easily', has('\\.next:hover', 'translate', '10px')], ['It is soft, too', style('.next', 'transition', 'translate 0.2s')], ['No margin moves any more', codeHasNot('margin-left')]],
    }),
    task('expert', 'Three doors', {
      prompt: 'Write three links in a `nav`, `Kitchen`, `Cellar` and `Exit`, each with an `href`.\n\n- the `nav` is a flex row that may wrap, with a gap of `12px`\n- a link has a padding of `14px 22px`, is `sienna` with `white` text, without a line below, and has corners of `8px`\n- with the mouse **and** with the keyboard (`:hover`, `:focus-visible`), it moves up by `3px`, and becomes `saddlebrown`\n- both take `0.15s`\n- while it is pressed (`:active`), it has the `scale` `0.96`. This rule comes last',
      starter: page('', ''),
      hint: 'Only what is in the list of the `transition` changes softly. `scale` may jump: a press is quick.',
      solution: page(sheet('nav{display:flex;flex-wrap:wrap;gap:12px} a{padding:14px 22px;background-color:sienna;color:white;text-decoration:none;border-radius:8px;transition:translate 0.15s, background-color 0.15s} a:hover, a:focus-visible{translate:0 -3px;background-color:saddlebrown} a:active{scale:0.96}'), '<nav>\n  <a href="#kitchen">Kitchen</a>\n  <a href="#cellar">Cellar</a>\n  <a href="#exit">Exit</a>\n</nav>'),
      tests: [['There are three links', count('nav a[href]', 3)], ['The last one is the exit', text('nav a:last-of-type', 'Exit')], ...on('nav', { 'The row may wrap': 'flex-wrap: wrap', 'It has a gap': 'column-gap: 12px' }), ...on('nav a', { 'The doors have a padding': 'padding: 14px 22px', 'They are brown': 'background-color: sienna', 'Their text is white': 'color: white', 'There is no line below': 'text-decoration-line: none', 'The corners are round': 'border-radius: 8px' }), ['The movement is soft', has('[^{}]*a', 'transition', '[^;]*translate\\s+(0?\\.15s|150ms)')], ['The color, too', has('[^{}]*a', 'transition', '[^;]*background-color\\s+(0?\\.15s|150ms)')], ['With the mouse, they rise', has('[^{}]*a:hover[^{}]*', 'translate', '0(px)?\\s+-3px')], ['With the keyboard, too', has('[^{}]*a:focus-visible[^{}]*', 'translate', '0(px)?\\s+-3px')], ['They get darker', has('[^{}]*a:hover[^{}]*', 'background(-color)?', 'saddlebrown')], ['Pressed, they are smaller', has('[^{}]*a:active', 'scale', '0?\\.96')]],
    }),
    styled('expert', 'The menu slides in', {
      html: '<button class="open">Menu</button>\n<nav>\n  <a href="#">Home</a>\n  <a href="#">Garden</a>\n  <a href="#">Moles</a>\n</nav>', before: sheet('body{margin:0;overflow-x:hidden} .open{margin:16px;padding:12px 20px;font:inherit} nav{position:fixed;inset:0 auto 0 0;width:200px;padding:20px;background-color:midnightblue} nav a{display:block;padding:12px;color:white}'), after: sheet('body{margin:0;overflow-x:hidden} .open{margin:16px;padding:12px 20px;font:inherit} nav{position:fixed;inset:0 auto 0 0;width:200px;padding:20px;background-color:midnightblue;translate:-100% 0;visibility:hidden;transition:translate 0.3s, visibility 0.3s} nav a{display:block;padding:12px;color:white} body:has(.open:focus) nav, nav:focus-within{translate:0 0;visibility:visible}'),
      prompt: 'A menu that waits outside of the page on the left:\n\n- the `nav` is moved to the left by its own width (`-100% 0`), and is `hidden` with `visibility`. Then nobody gets into the invisible links with the Tab key\n- `translate` **and** `visibility` take `0.3s`\n- if the button has the focus, or something in the menu (`body:has(.open:focus) nav, nav:focus-within`), it stands at `0 0`, and is `visible`\n\nTry it: click on the button.',
      hint: '`visibility` waits until the end when it hides, and is there at once when it shows. That is exactly what you need.',
      tests: [...on('nav', { 'The menu waits outside': 'translate: -100% 0', 'It is hidden': 'visibility: hidden' }), ['It slides', has('nav', 'transition', '[^;]*translate\\s+(0?\\.3s|300ms)')], ['It hides softly', has('nav', 'transition', '[^;]*visibility\\s+(0?\\.3s|300ms)')], ['With the button, it comes in', has('body:has\\(\\s*\\.open:focus(-visible)?\\s*\\)\\s+nav', 'translate', '(0|none)')], ['It is visible then', has('body:has\\(\\s*\\.open:focus(-visible)?\\s*\\)\\s+nav', 'visibility', 'visible')], ['It stays while you are in it', has('nav:focus-within|body:has\\([^{}]*nav:focus-within', 'translate', '(0|none)')], ['There are three links', count('nav a', 3)]],
    }),
  ],
  questions: [
    mc('Where does the `transition` belong?', ['Into the rule for the normal state', 'Into the rule with `:hover`', 'Into the `body`', 'Behind the HTML'], 0, 'Then the way back is soft, too.'),
    mc('Which time is right for a button?', ['0.2 seconds', '2 seconds', '10 seconds', '0.001 seconds'], 0, 'Everything above half a second feels like waiting.'),
    mc('Which property is easy for the browser to move?', ['`translate`', '`width`', '`margin-top`', '`left`'], 0, 'And `rotate`, `scale` and `opacity`.'),
    mc('Why does `display` not change softly?', ['Between `none` and `block`, there is nothing in between', 'It is too old', 'It only works with `all`', 'Because of the mouse'], 0, 'For fading, there is `opacity`.'),
    mc('What is the problem with `transition: all 0.3s`?', ['Things move that you never thought of', 'It doesn\'t work', 'It is slower to type', 'It only works once'], 0, 'Better name what should move.'),
    mc('When does `:active` apply?', ['While something is being pressed', 'When the page is loaded', 'When the mouse is near', 'After a click, forever'], 0, 'As long as the finger or the mouse button is down.'),
    mc('How do you separate two properties in a `transition`?', ['With a comma', 'With a semicolon', 'With `and`', 'With a plus sign'], 0, 'Each with its own time.', shows(page(sheet('p{transition:scale 0.2s, opacity 0.4s}'), '<p>a</p>'), style('p', 'transition-duration', '0.2s, 0.4s'))),
    mc('What does `:focus-visible` add to `:hover`?', ['The same for people with a keyboard', 'More speed', 'A second mouse', 'Nothing'], 0, 'Not everyone has a mouse.'),
    qShort('How many milliseconds are `0.25s`?', '250', 'So `250ms` is the same.'),
  ],
})
