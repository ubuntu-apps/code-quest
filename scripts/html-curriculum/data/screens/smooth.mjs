// Every screen size: Growing without jumps. min(), max(), clamp() and calc() with vw.
import { codeHasNot, column, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'

const TITLE = '<h1>The tallest small tower</h1>\n<p>Nine feet, with the flag.</p>'

export default makeTopic({
  id: 'smooth',
  title: 'Growing without jumps',
  paragraphs: [
    'A heading should be large on a computer and smaller on a phone. With `@media`, it jumps from one size to the other. It can also grow **smoothly**.',
    'The first idea is `font-size: 8vw`. But on a phone that is only 29 pixels, and on a very large screen 200. It needs a floor and a ceiling:',
    demo(sheet('h1{font-size:clamp(2rem, 8vw, 5rem)}'), TITLE),
    '`clamp()` takes three values:\n\n1. the smallest: never less than `2rem`\n2. the one it would like to have: `8vw`, which grows with the window\n3. the largest: never more than `5rem`',
    'Read it like a thermostat: at least this warm, at most that warm, and in between it follows the weather.',
    '`min(a, b)` takes the smaller of two values, and so sets a **ceiling**. `max(a, b)` takes the larger one, and so sets a **floor**. That is the wrong way round from what you would think, and everybody gets it wrong at first.',
    'It works for every size, not only for text: `padding: clamp(1rem, 5vw, 4rem)`, `gap: clamp(8px, 3vw, 40px)`.',
    `For text, add a bit of \`rem\` to the middle: \`clamp(2rem, 1rem + 5vw, 5rem)\`. In these functions, you may calculate just like that, without \`calc()\`. With the \`rem\` in it, the text also gets larger for people who zoom in.`,
  ],
  sandboxCode: page(sheet('h1{font-size:clamp(2rem, 8vw, 5rem)}'), TITLE),
  sandboxSnippets: [
    snippet('Everything grows along', page(sheet('body{margin:0} main{padding:clamp(1rem, 8vw, 6rem);background-color:mistyrose} h1{font-size:clamp(1.75rem, 1rem + 5vw, 5rem);margin:0} p{font-size:clamp(1rem, 0.9rem + 0.6vw, 1.5rem)}'), `<main>\n${TITLE}\n</main>`)),
    snippet('A floor with max', page(sheet('.bar{width:max(200px, 40%);background-color:gold;padding:12px}'), '<div class="bar">40 percent, but at least 200 pixels</div>')),
    snippet('Without a ceiling', page(sheet('h1{font-size:15vw;margin:0}'), '<h1>Help!</h1>')),
  ],
  readMore: MDN('Web/CSS/Reference/Values/clamp', 'MDN: clamp()'),
  challenges: [
    styled('easy', 'Floor and ceiling', {
      html: TITLE, before: sheet('h1{font-size:10vw}'), after: sheet('h1{font-size:clamp(2.5rem, 10vw, 4.5rem)}'),
      prompt: 'The heading grows with the window, without any limits. Let it never be smaller than `2.5rem`, and never larger than `4.5rem`. In between, it stays `10vw`.',
      hint: '`clamp(smallest, wish, largest)`',
      tests: [['On a phone, the floor holds', style('h1', 'font-size', '2.5rem', PHONE)], ['On a computer, the ceiling', style('h1', 'font-size', '4.5rem', 1000)], ['In between, it grows', style('h1', 'font-size', '10vw', 500)], ['One line is enough', has('h1', 'font-size', 'clamp\\(')]],
    }),
    styled('easy', 'Less on a phone', {
      html: '<main>\n  <h1>Please keep your distance</h1>\n  <p>Thank you.</p>\n</main>', before: sheet('main{background-color:lavender;padding:80px}'), after: sheet('main{background-color:lavender;padding:clamp(16px, 10vw, 80px)}'),
      prompt: 'On a phone, `80px` of padding is far too much. Write it with `clamp()`: at least `16px`, at most `80px`, and `10vw` in between.',
      hint: 'It works for a padding in the same way as for text.',
      tests: [['On a wide screen, 80 pixels', style('main', 'padding', '80px', 1000)], ['On a phone, 10vw', style('main', 'padding', '36px', PHONE)], ['The floor is right', has('main', 'padding', 'clamp\\(\\s*(16px|1rem)\\s*,')]],
    }),
    styled('easy', 'min or max?', {
      html: '<div class="box">At least as wide as my text needs</div>', before: sheet('.box{width:min(220px, 50%);background-color:lightgreen;padding:12px;box-sizing:border-box}'), after: sheet('.box{width:max(220px, 50%);background-color:lightgreen;padding:12px;box-sizing:border-box}'),
      prompt: 'The box should be half as wide as the page, but **at least** `220px`. Somebody took the wrong function. Change one word.',
      hint: 'A floor is the larger of two values.',
      tests: [['On a computer, half', style('.box', 'width', '50%')], ['On a phone, 220 pixels', style('.box', 'width', '220px', PHONE)]],
    }),
    styled('medium', 'Without any @media', {
      html: TITLE, before: sheet('h1{font-size:28px} @media (min-width:500px){h1{font-size:40px}} @media (min-width:700px){h1{font-size:56px}} @media (min-width:1000px){h1{font-size:80px}}'), after: sheet('h1{font-size:clamp(28px, 8vw, 80px)}'),
      prompt: 'Three `@media` for one heading are too many. Replace all of it by one line: at least `28px`, at most `80px`, and `8vw` in between.',
      hint: 'After that, there is only one rule left.',
      tests: [['There is no `@media` any more', codeHasNot('@media')], ['On a phone, it is small', style('h1', 'font-size', '8vw', PHONE)], ['In between, it grows', style('h1', 'font-size', '8vw', 700)], ['The ceiling is 80 pixels', style('h1', 'font-size', '80px', 1200)], ['The floor is 28 pixels', style('h1', 'font-size', '28px', 320)]],
    }),
    styled('medium', 'With a bit of rem', {
      html: TITLE, before: sheet('h1{font-size:clamp(2rem, 7vw, 5rem)}'), after: sheet('h1{font-size:clamp(2rem, 1rem + 5vw, 5rem)}'),
      prompt: 'The wish should not only follow the window, but also the letters that people have set. Replace `7vw` by `1rem` plus `5vw`.',
      hint: 'Around the `+` there have to be spaces.',
      tests: [['In between, it follows both', style('h1', 'font-size', 'calc(1rem + 5vw)', 700)], ['On a phone, too', style('h1', 'font-size', 'calc(1rem + 5vw)', PHONE)], ['The ceiling is as before', style('h1', 'font-size', '5rem', 1400)]],
    }),
    styled('medium', 'Gaps, too', {
      html: '<div class="stones">\n  <div>1</div>\n  <div>2</div>\n  <div>3</div>\n  <div>4</div>\n</div>', before: sheet('.stones div{background-color:darkgray;padding:20px 0;text-align:center}'), after: sheet('.stones div{background-color:darkgray;padding:20px 0;text-align:center} .stones{display:grid;grid-template-columns:repeat(4, 1fr);gap:clamp(6px, 4vw, 40px)}'),
      prompt: 'Lay four stones side by side in four equal columns. The gap is `4vw`, but at least `6px`, and at most `40px`.',
      hint: '`gap` takes a `clamp()` as well.',
      tests: [['There are four equal columns', style('.stones', 'grid-template-columns', 'repeat(4, 1fr)')], ['On a phone, the gap is small', style('.stones', 'column-gap', '4vw', PHONE)], ['On a computer, it has grown', style('.stones', 'column-gap', '4vw')], ['It has a ceiling', style('.stones', 'column-gap', '40px', 1200)], ['All stand side by side', row('.stones div', PHONE)]],
    }),
    styled('hard', 'Variables that grow', {
      html: '<header>\n  <h1>Tower</h1>\n</header>\n<main>\n  <h2>Opening hours</h2>\n  <p>Whenever the ladder is there.</p>\n</main>', before: sheet('body{margin:0} header{background-color:peru;padding:24px} main{padding:24px} h1{font-size:40px;margin:0} h2{font-size:28px;margin:0}'), after: sheet(':root{--space:clamp(1rem, 5vw, 4rem);--large:clamp(2rem, 1rem + 6vw, 6rem);--medium:clamp(1.5rem, 1rem + 2vw, 2.5rem)} body{margin:0} header{background-color:peru;padding:var(--space)} main{padding:var(--space)} h1{font-size:var(--large);margin:0} h2{font-size:var(--medium);margin:0}'),
      prompt: 'Write the sizes that grow only **once**, as variables in `:root`, and use them everywhere:\n\n- `--space`: `clamp(1rem, 5vw, 4rem)`, for the padding of `header` and `main`\n- `--large`: `clamp(2rem, 1rem + 6vw, 6rem)`, for the `h1`\n- `--medium`: `clamp(1.5rem, 1rem + 2vw, 2.5rem)`, for the `h2`',
      hint: '`padding: var(--space);`',
      tests: [['The padding grows', style('header, main', 'padding', '5vw')], ['It has a floor', style('header, main', 'padding', '1rem', 310)], ['It uses the variable', has('main', 'padding', 'var\\(\\s*--space')], ['The large one grows', style('h1', 'font-size', 'calc(1rem + 6vw)')], ['It uses its variable', has('h1', 'font-size', 'var\\(\\s*--large')], ['The medium one grows, too', style('h2', 'font-size', 'calc(1rem + 2vw)')], ['On a phone, its floor holds', style('h2', 'font-size', '1.5rem', PHONE)], ['It uses its variable, too', has('h2', 'font-size', 'var\\(\\s*--medium')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'Always in the middle', {
      html: '<main>\n  <h1>A path through the fog</h1>\n  <p>On a phone, there is a bit of air on the left and on the right. On a wide screen, the text stands in the middle, and is at most 700 pixels wide.</p>\n</main>', after: sheet('body{margin:0;background-color:whitesmoke} main{background-color:white;padding:2rem max(1rem, (100% - 700px) / 2)}'),
      prompt: 'Here is a trick: the white of `main` goes from edge to edge, but its text stays in the middle. That works with the padding alone.\n\n- the page has no margin, and is `whitesmoke`\n- `main` is `white`. Its padding is `2rem` at the top and at the bottom. On the left and on the right, it is the larger of two values: `1rem`, or half of what is left over, `(100% - 700px) / 2`',
      hint: '`padding: 2rem max(1rem, (100% - 700px) / 2);`',
      tests: [['The page has no margin', style('body', 'margin', '0px')], ['It is light gray', style('body', 'background-color', 'whitesmoke')], ['The middle is white', style('main', 'background-color', 'white')], ['On a phone, there is a bit of air', style('main', 'padding', '2rem 1rem', PHONE)], ['On a computer, half of the rest', style('main', 'padding', '2rem 50px')], ['On a wide screen, even more', style('main', 'padding', '2rem 250px', 1200)], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A poster for every wall', {
      prompt: 'Write a `section` with an `h1` (`SILENCE`), a `p` with at least a sentence, and an `a`. No `@media` is allowed.\n\n- the `section` is `gold`, with a padding of `clamp(1.5rem, 8vw, 7rem)`\n- the `h1` has no margin, a `line-height` of `1`, and a size of `clamp(2.5rem, 13vw, 9rem)`\n- the `p` is at most `45ch` wide, and its size is `clamp(1rem, 0.8rem + 1vw, 1.5rem)`\n- the link is a box (`inline-block`), `black` with `white` text, with a padding of `0.8em 1.6em`',
      starter: page('', ''),
      hint: 'Four rules, and each has its own way to grow.',
      solution: page(sheet('section{background-color:gold;padding:clamp(1.5rem, 8vw, 7rem)} h1{margin:0;line-height:1;font-size:clamp(2.5rem, 13vw, 9rem)} p{max-width:45ch;font-size:clamp(1rem, 0.8rem + 1vw, 1.5rem)} a{display:inline-block;background-color:black;color:white;padding:0.8em 1.6em}'), '<section>\n  <h1>SILENCE</h1>\n  <p>The loudest festival about being quiet. Three days, no bands, one owl.</p>\n  <a href="tickets.html">Whisper for tickets</a>\n</section>'),
      tests: [['The heading is right', text('section > h1', 'SILENCE')], ['There is a text', exists('section > p:not(:empty)')], ['There is a link', exists('section > a[href]')], ['There is no `@media`', codeHasNot('@media')], ['The poster is gold', style('section', 'background-color', 'gold')], ['Its padding grows', style('section', 'padding', '8vw')], ['With a floor', style('section', 'padding', '8vw', PHONE)], ['And a ceiling', style('section', 'padding', '7rem', 1600)], ...on('h1', { 'The heading has no margin': 'margin: 0', 'It grows': 'font-size: 13vw' }), ['On a small screen, the floor holds', style('h1', 'font-size', '2.5rem', 300)], ['On a very wide one, the ceiling', style('h1', 'font-size', '9rem', 1400)], ['The lines aren\'t too long', style('p', 'max-width', '45ch')], ['The text grows a little', style('p', 'font-size', 'calc(0.8rem + 1vw)')], ...on('a', { 'The link is a box': 'display: inline-block', 'It is black': 'background-color: black', 'Its text is white': 'color: white', 'Its padding follows the letters': 'padding: 0.8em 1.6em' }), ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'One page, no jumps', {
      prompt: 'Write a page with a `header` (with an `h1`) and a `main` with six `article`, each with an `h2` and a `p`. There is no `@media`.\n\n- in `:root` stand two variables: `--space` with `clamp(0.75rem, 3vw, 2rem)`, and `--title` with `clamp(2rem, 1rem + 5vw, 4rem)`\n- the page has no margin. `header` and `main` have a padding of `--space`, and the `h1` has the size `--title`\n- `main` is a grid with a gap of `--space`, and as many equal columns as fit, each at least `min(240px, 100%)`\n- each `article` is `seashell`, with a padding of `--space`',
      starter: page('', ''),
      hint: '`repeat(auto-fill, minmax(min(240px, 100%), 1fr))`',
      solution: page(sheet(':root{--space:clamp(0.75rem, 3vw, 2rem);--title:clamp(2rem, 1rem + 5vw, 4rem)} body{margin:0} header, main{padding:var(--space)} h1{font-size:var(--title)} main{display:grid;gap:var(--space);grid-template-columns:repeat(auto-fill, minmax(min(240px, 100%), 1fr))} article{background-color:seashell;padding:var(--space)}'), `<header>\n  <h1>Six kinds of quiet</h1>\n</header>\n<main>\n${[['Snow', 'The best one.'], ['Library', 'With pages.'], ['Sunday', 'Until ten.'], ['Lake', 'Until somebody jumps.'], ['Phone', 'When it is empty.'], ['Night', 'Except for the fridge.']].map(([name, words]) => `  <article>\n    <h2>${name}</h2>\n    <p>${words}</p>\n  </article>`).join('\n')}\n</main>`),
      tests: [['There is a heading', exists('header > h1')], ['There are six parts', count('main > article > h2 + p', 6)], ['There is no `@media`', codeHasNot('@media')], ['The page has no margin', style('body', 'margin', '0px')], ['The padding grows', style('header, main, article', 'padding', '3vw')], ['It has a floor', style('header, main, article', 'padding', '0.75rem', PHONE)], ['It uses the variable', has('main', 'padding', 'var\\(\\s*--space')], ['The heading grows', style('h1', 'font-size', 'calc(1rem + 5vw)')], ['The gap grows', style('main', 'column-gap', '3vw')], ['The grid counts by itself', has('main', 'grid-template-columns', '[^;]*repeat\\(\\s*auto-(fill|fit)\\s*,\\s*minmax\\(\\s*min\\(')], ['The parts are light', style('article', 'background-color', 'seashell')], ['On a phone, all stand below each other', column('article', PHONE)], ['On a computer, two at least stand side by side', row('article:nth-child(-n+2)')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What are the three values of `clamp()`?', ['The smallest, the wish, the largest', 'The largest, the wish, the smallest', 'Phone, tablet, computer', 'Top, middle, bottom'], 0, 'The one in the middle grows, the other two are the limits.'),
    mc('The window is 1000 pixels wide. How large is `clamp(20px, 5vw, 40px)`?', ['40 pixels', '50 pixels', '20 pixels', '5 pixels'], 0, '5vw would be 50, but the ceiling is 40.', shows(page(sheet('p{font-size:clamp(20px, 10vw, 40px)}'), '<p>a</p>'), style('p', 'font-size', '40px'))),
    mc('And at 300 pixels, with the same `clamp(20px, 5vw, 40px)`?', ['20 pixels', '15 pixels', '40 pixels', '30 pixels'], 0, '5vw would be 15, but the floor is 20.'),
    mc('What does `max(200px, 50%)` do?', ['It is at least 200 pixels', 'It is at most 200 pixels', 'It is always 200 pixels', 'It is always 50 percent'], 0, 'The larger one wins, so 200 is the floor.'),
    mc('What is the advantage over several `@media`?', ['It grows smoothly, and is only one line', 'It is louder', 'It works without a window', 'There is none'], 0, 'No jumps, and less to write.'),
    mc('Why `1rem + 5vw`, and not only `5vw`?', ['So the text also follows the letters that people have set', 'So it gets smaller', 'Because `vw` alone is a mistake', 'So it is an even number'], 0, 'With `vw` alone, zooming hardly changes anything.'),
    mc('Where can you use `clamp()`?', ['For every size: text, padding, gap, width', 'Only for text', 'Only in `@media`', 'Only for pictures'], 0, 'Wherever a length may stand.'),
    mc('What is wrong with `clamp(1rem, 1rem+2vw, 3rem)`?', ['There have to be spaces around the plus', 'There are too many values', '`rem` and `vw` can\'t be added', 'Nothing'], 0, '`1rem + 2vw` is right.'),
    qShort('Which function has a floor, a wish and a ceiling?', 'clamp', '`clamp(smallest, wish, largest)`'),
  ],
})
