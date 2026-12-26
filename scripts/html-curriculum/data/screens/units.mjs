// Every screen size: Sizes that think along. rem, em, vw, vh, dvh and ch.
import { codeHasNot, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'

const TEXT = '<h1>Slow news</h1>\n<p>The snail has crossed the road.</p>\n<small>Started on Monday.</small>'
const BUTTONS = '<button>Small</button>\n<button class="large">Large</button>'

export default makeTopic({
  id: 'units',
  title: 'Sizes that think along',
  paragraphs: [
    'A pixel is always the same. But there are units that follow something else: the size of the text, or of the screen.',
    '| Unit | What it follows |\n| --- | --- |\n| `rem` | the text size of the whole page, normally 16 pixels |\n| `em` | the text size of this element |\n| `ch` | the width of a digit |\n| `vw` | the width of the window: `100vw` is all of it |\n| `vh` | the height of the window |\n| `dvh` | the height of the window that you can really see on a phone |',
    `**rem for text.** Many people set larger letters in their browser, because they don't see well. With \`font-size: 14px\`, nothing happens for them. With \`rem\`, your page grows along. So \`1rem\` is 16 pixels, \`1.5rem\` is 24, and \`2rem\` is 32:\n\n${demo(sheet('h1{font-size:2.5rem} p{font-size:1.125rem} small{font-size:0.875rem}'), TEXT)}`,
    `**em for what belongs to the text.** The padding of a button should fit its letters. In \`em\`, it grows along when the button gets larger letters:\n\n${demo(sheet('button{font-size:1rem;padding:0.6em 1.2em;border-radius:0.5em} .large{font-size:1.75rem}'), BUTTONS)}`,
    '**vw and vh for large areas.** `min-height: 100vh` fills the window. On phones, the bar of the browser comes and goes, and then `100vh` is often a bit too much. `100dvh` is exactly what you can see right now.',
    'But careful: `width: 100vw` is usually a mistake. On a computer, it doesn\'t leave out the scroll bar, so the page sticks out by a few pixels.',
    'And pixels? They are still right for thin lines, such as `border: 1px solid`, and for shadows.',
  ],
  sandboxCode: page(sheet('h1{font-size:2.5rem} p{font-size:1.125rem} small{font-size:0.875rem}'), TEXT),
  sandboxSnippets: [
    snippet('Grow along', page(sheet('html{font-size:24px} h1{font-size:2rem} .pixels{font-size:14px}'), '<h1>Someone needs large letters</h1>\n<p>I grow along.</p>\n<p class="pixels">I am in pixels, and I don\'t care.</p>')),
    snippet('Buttons with em', page(sheet('button{font-size:1rem;padding:0.6em 1.2em;border-radius:0.5em} .large{font-size:1.75rem}'), BUTTONS)),
    snippet('Half the window', page(sheet('body{margin:0} .half{height:50vh;background-color:lightcoral;display:grid;place-items:center} .other{background-color:lightgreen}'), '<div class="half">Half of the window</div>\n<div class="half other">The other half</div>')),
  ],
  readMore: MDN('Web/CSS/Reference/Values/length', 'MDN: Lengths and their units'),
  challenges: [
    styled('easy', 'From px to rem', {
      html: TEXT, before: sheet('h1{font-size:32px} p{font-size:16px} small{font-size:12px}'), after: sheet('h1{font-size:2rem} p{font-size:1rem} small{font-size:0.75rem}'),
      prompt: 'Write all three sizes in `rem`. They should look exactly as before.',
      hint: 'Divide by 16: 32 pixels are `2rem`, and 12 pixels are `0.75rem`.',
      tests: [['The heading is as large as before', style('h1', 'font-size', '2rem')], ['The text, too', style('p', 'font-size', '1rem')], ['And the small words', style('small', 'font-size', '0.75rem')], ['There are no pixels any more', codeHasNot('\\dpx')]],
    }),
    styled('easy', 'Half a window', {
      html: '<div class="sky">Sky</div>\n<div class="sea">Sea</div>', before: sheet('body{margin:0} .sky{background-color:skyblue} .sea{background-color:steelblue}'), after: sheet('body{margin:0} .sky{background-color:skyblue;height:70vh} .sea{background-color:steelblue;height:30vh}'),
      prompt: 'The sky takes `70` percent of the height of the window, and the sea takes `30`.',
      hint: '`1vh` is one percent of the height of the window.',
      tests: [['The sky is 70vh high', style('.sky', 'height', '70vh')], ['The sea is 30vh high', style('.sea', 'height', '30vh')]],
    }),
    styled('easy', 'As many letters', {
      html: '<label>ZIP code <input class="zip" type="text"></label>', before: '', after: sheet('.zip{width:5ch}'),
      prompt: 'A ZIP code has five digits. Make the field `.zip` just wide enough for them.',
      hint: '`1ch` is as wide as a digit.',
      tests: [['It is five digits wide', style('.zip', 'width', '5ch')], ['It is measured in digits', has('\\.zip', 'width', '5ch')]],
    }),
    styled('medium', 'A padding that grows along', {
      html: '<a class="tag" href="1.html">Small</a>\n<h2><a class="tag" href="2.html">Large</a></h2>', before: sheet('.tag{display:inline-block;background-color:plum;padding:8px 16px;border-radius:8px}'), after: sheet('.tag{display:inline-block;background-color:plum;padding:0.5em 1em;border-radius:0.5em}'),
      prompt: 'In the heading, the letters are larger, but the padding isn\'t. Write padding and corners in `em`: `0.5em 1em` for the padding, `0.5em` for the corners.',
      hint: '`em` follows the text size of this very element.',
      tests: [...on('.tag', { 'The padding grows along': 'padding: 0.5em 1em', 'The corners, too': 'border-radius: 0.5em' }), ['There are no pixels any more', codeHasNot('\\dpx')]],
    }),
    styled('medium', 'What you can really see', {
      html: '<main>\n  <h1>Tap to start</h1>\n</main>', before: sheet('body{margin:0} main{background-color:indigo;color:white;height:800px;width:100vw}'), after: sheet('body{margin:0} main{background-color:indigo;color:white;min-height:100dvh;display:grid;place-items:center}'),
      prompt: '- `main` is at least as high as the part of the window that you can really see (`dvh`). The `800px` go away\n- the `width: 100vw` goes away, it isn\'t needed\n- the heading stands in the very middle, with a grid',
      hint: '`min-height: 100dvh;`',
      tests: [...on('main', { 'It fills what you can see': 'min-height: 100dvh', 'The heading is in the middle': 'justify-items: center', 'Also of the height': 'align-items: center' }), ['It uses `dvh`', has('main', 'min-height', '100dvh')], ['The width is gone', codeHasNot('100vw')], ['The fixed height, too', codeHasNot('800px')]],
    }),
    styled('medium', 'rem or em?', {
      html: '<ul>\n  <li>Outside\n    <ul>\n      <li>Inside\n        <ul>\n          <li>Deep inside</li>\n        </ul>\n      </li>\n    </ul>\n  </li>\n</ul>', before: sheet('li{font-size:1.4em}'), after: sheet('li{font-size:1.4rem}'),
      prompt: 'Each list in a list gets larger, because `em` follows the element around it: 1.4 times 1.4 times 1.4. Change **one** letter, so that all are equally large.',
      hint: 'Which unit always follows the whole page?',
      tests: [['The outer one is right', style('ul > li', 'font-size', '1.4rem')], ['The innermost one is just as large', style('li li li', 'font-size', '1.4rem')], ['It follows the page', has('li', 'font-size', '1\\.4rem')]],
    }),
    styled('hard', 'Larger letters for all', {
      html: '<h1>The large print</h1>\n<p>Here you can read what others hide in the small print.</p>\n<button>I agree with the font</button>', before: sheet('h1{font-size:40px} p{font-size:18px;margin-bottom:24px} button{font-size:16px;padding:8px 16px;border:1px solid black}'), after: sheet('html{font-size:125%} h1{font-size:2.5rem} p{font-size:1.125rem;margin-bottom:1.5rem} button{font-size:1rem;padding:0.5em 1em;border:1px solid black}'),
      prompt: 'First write the sizes in units that grow along:\n\n- `h1`: `2.5rem`. `p`: `1.125rem`, with a margin below of `1.5rem`\n- `button`: `1rem`, with a padding of `0.5em 1em`. Its line stays `1px`\n\nThen make **everything** a quarter larger with a single line: the `html` gets a `font-size` of `125%`.',
      hint: 'Now `1rem` is 20 pixels, and everything follows.',
      tests: [['The page has a text size of 125%', has('html|:root', 'font-size', '125%')], ['The heading follows', style('h1', 'font-size', '50px')], ...on('p', { 'The text follows': 'font-size: 22.5px', 'Its margin, too': 'margin-bottom: 30px' }), ...on('button', { 'The button follows': 'font-size: 20px', 'Its padding, too': 'padding: 10px 20px', 'Its line is still thin': 'border: 1px solid black' }), ['Letters aren\'t measured in pixels', codeHasNot('font-size\\s*:\\s*[\\d.]+px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'A slide', {
      html: '<section>\n  <h1>Why naps?</h1>\n  <p>Because.</p>\n</section>\n<section>\n  <h1>Any questions?</h1>\n  <p>Quietly, please.</p>\n</section>', after: sheet('body{margin:0} section{min-height:100vh;box-sizing:border-box;padding:2rem;display:grid;place-content:center;text-align:center;background-color:linen} section:nth-child(even){background-color:lightblue} h1{font-size:12vw;margin:0} p{font-size:1.5rem}'),
      prompt: 'Each `section` is a slide that fills the window:\n\n- the page has no margin. A slide is at least `100vh` high, with a padding of `2rem` that counts as part of the height\n- its content stands together in the very middle, with centered text\n- slides are `linen`, and every second one is `lightblue`\n- the `h1` has no margin, and grows with the width of the window: `12vw`. The `p` is `1.5rem` large',
      hint: '`display: grid;` and `place-content: center;`. For every second one, `section:nth-child(even)`.',
      tests: [['The page has no margin', style('body', 'margin', '0px')], ...on('section', { 'A slide fills the window': 'min-height: 100vh', 'The padding counts': 'box-sizing: border-box', 'The padding is right': 'padding: 2rem', 'The content is in the middle': 'align-content: center', 'Also of the width': 'justify-content: center', 'The text is centered': 'text-align: center' }), ['The first slide is light', style('section:first-child', 'background-color', 'linen')], ['The second is blue', style('section:nth-child(2)', 'background-color', 'lightblue')], ['The heading grows with the window', style('h1', 'font-size', '12vw')], ['Also on a phone', style('h1', 'font-size', '12vw', PHONE)], ['It has no margin', style('h1', 'margin', '0px')], ['The text is 1.5rem large', style('p', 'font-size', '1.5rem')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Three sizes of a button', {
      prompt: 'Write three `button`: `Tiny` with the class `tiny`, `Normal` without a class, and `Huge` with the class `huge`.\n\n- there is one rule for all: text `1rem`, padding `0.6em 1.2em`, corners `2em`, a border of `1px solid black`, and `mediumspringgreen`\n- the classes `tiny` and `huge` change **only** the text size, to `0.75rem` and `2.5rem`. Everything else follows',
      starter: page('', ''),
      hint: 'In the rules for the classes stands only one line each.',
      solution: page(sheet('button{font-size:1rem;padding:0.6em 1.2em;border-radius:2em;border:1px solid black;background-color:mediumspringgreen} .tiny{font-size:0.75rem} .huge{font-size:2.5rem}'), '<button class="tiny">Tiny</button>\n<button>Normal</button>\n<button class="huge">Huge</button>'),
      tests: [['There are three buttons', count('button', 3)], ['The tiny one is there', text('button.tiny', 'Tiny')], ['The normal one', text('button:not([class])', 'Normal')], ['And the huge one', text('button.huge', 'Huge')], ['The normal text is 1rem', style('button:not([class])', 'font-size', '1rem')], ['The tiny one is smaller', style('.tiny', 'font-size', '0.75rem')], ['The huge one is larger', style('.huge', 'font-size', '2.5rem')], ...on('button', { 'The padding follows the letters': 'padding: 0.6em 1.2em', 'The corners, too': 'border-radius: 2em', 'The line is thin': 'border: 1px solid black', 'They are green': 'background-color: mediumspringgreen' }), ['The classes change only the size', codeHasNot('\\.(tiny|huge)\\s*\\{[^}]*(padding|border|background)')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'An invitation', {
      prompt: 'Write a page without a single pixel, except for one thin line. In a `main` stand an `h1` (`You are invited`), a `p` with at least a sentence, and an `a` with the class `button`.\n\n- the page has no margin. `main` is at least `100dvh` high, a grid, and its content stands together in the middle, everything centered in its field, with a gap of `1.5rem` and a padding of `1rem`. The padding counts as part of the height\n- the `h1` is `3rem` large, without a margin and with centered text\n- the `p` is at most `40ch` wide, without a margin, with a `line-height` of `1.6`\n- the button: padding `0.75em 1.5em`, corners `0.5em`, a line of `1px solid black`',
      starter: page('', ''),
      hint: '`place-content: center;` and `place-items: center;`, as in the lesson about fields.',
      solution: page(sheet('body{margin:0} main{min-height:100dvh;box-sizing:border-box;display:grid;place-content:center;place-items:center;gap:1.5rem;padding:1rem} h1{font-size:3rem;margin:0;text-align:center} p{max-width:40ch;margin:0;line-height:1.6} .button{padding:0.75em 1.5em;border-radius:0.5em;border:1px solid black}'), '<main>\n  <h1>You are invited</h1>\n  <p>On Saturday, the snail arrives. It may take until Sunday. Bring a chair and something to read.</p>\n  <a class="button" href="yes.html">I will be there</a>\n</main>'),
      tests: [['The heading is right', text('main > h1', 'You are invited')], ['There is a text', exists('main > p:not(:empty)')], ['There is a button that leads somewhere', exists('main > a.button[href]')], ...on('main', { 'It fills what you can see': 'min-height: 100dvh', 'The padding counts': 'box-sizing: border-box', 'The content is in the middle': 'align-content: center', 'Also of the width': 'justify-content: center', 'Each part is centered': 'justify-items: center', 'The gap is right': 'row-gap: 1.5rem', 'The padding, too': 'padding: 1rem' }), ...on('h1', { 'The heading is 3rem large': 'font-size: 3rem', 'It has no margin': 'margin: 0', 'It is centered': 'text-align: center' }), ...on('main > p', { 'The lines are 40 letters long at most': 'max-width: 40ch', 'They have air': 'line-height: 1.6', 'The text has no margin': 'margin: 0' }), ...on('a.button', { 'The button has a padding': 'padding: 0.75em 1.5em', 'Round corners': 'border-radius: 0.5em', 'And a thin line': 'border: 1px solid black' }), ['Only the line is in pixels', codeHasNot('(?<!\\b1)px')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('How large is `1.5rem`, if nobody has changed anything?', ['24 pixels', '15 pixels', '16 pixels', '1.5 pixels'], 0, 'One and a half times 16.', shows(page(sheet('p{font-size:1.5rem}'), '<p>a</p>'), style('p', 'font-size', '24px'))),
    mc('Why is `rem` better than `px` for text?', ['It grows along when someone sets larger letters', 'It is sharper', 'It loads faster', 'It is always larger'], 0, 'Many people need that, and you never hear about it.'),
    mc('A button has `font-size: 20px` and `padding: 1em`. How large is the padding?', ['20 pixels', '16 pixels', '1 pixel', '40 pixels'], 0, '`em` follows the text size of the element itself.', shows(page(sheet('button{font-size:20px;padding:1em}'), '<button>a</button>'), style('button', 'padding-left', '20px'))),
    mc('What is `50vw`?', ['Half the width of the window', 'Half the width of the element', '50 pixels', 'Half the height of the window'], 0, 'v for viewport, w for width.'),
    mc('Why does `width: 100vw` often stick out on a computer?', ['It doesn\'t leave out the scroll bar', 'It is measured in letters', 'The window is wider than the screen', 'It is always 100 pixels too wide'], 0, 'Usually you need no width at all.'),
    mc('What is `dvh` for?', ['On phones, the bar of the browser comes and goes, and `dvh` follows', 'For double height', 'For dark mode', 'For printing'], 0, 'It is the height that you can really see right now.'),
    mc('Lists in lists get larger and larger. What was the reason?', ['`font-size` in `em`', '`font-size` in `rem`', 'Too many points', 'A missing `ul`'], 0, 'Each `em` multiplies with the one around it.'),
    mc('Which size may stay in pixels?', ['A line that is `1px` thin', 'The text', 'The width of the page', 'The padding of a button'], 0, 'A thin line should stay thin.'),
    qShort('Which unit follows the text size of the whole page?', 'rem', 'The r stands for root, the outermost element.'),
  ],
})
