// Every screen size: Asking the box. Container queries: container-type, @container, names and cqi.
import { codeHasNot, column, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task } from '../_builders.mjs'
import { demo, has, on, sheet, styled, within } from '../_css.mjs'

const card = (indent = '  ') => ['<article class="card">', '  <img src="cat.svg" alt="A gray cat">', '  <div>', '    <h2>Olga</h2>', '    <p>Looking for a warm laptop.</p>', '  </div>', '</article>'].map((line) => indent + line).join('\n')
const TWO = `<div class="page">\n  <main>\n${card('    ')}\n  </main>\n  <aside>\n${card('    ')}\n  </aside>\n</div>`
const PAGE = '.page{display:grid;grid-template-columns:2fr 1fr;gap:12px}'
const CARD = '.card{background-color:mistyrose;padding:10px} .card img{width:100%} .card h2, .card p{margin:0}'
const QUERY = '@container (min-width:320px){.card{display:flex;gap:16px} .card img{width:140px}}'
const ONE = `<div class="place">\n${card()}\n</div>`

export default makeTopic({
  id: 'containers',
  title: 'Asking the box',
  paragraphs: [
    '`@media` asks for the width of the **window**. But that is often the wrong question. The same card stands once in the wide middle, and once in the narrow side. The window is equally wide for both.',
    'What the card really wants to know is: how much room do **I** have? For that there are **container queries**:',
    demo(sheet(`${PAGE} main, aside{container-type:inline-size} ${CARD} ${QUERY}`), TWO),
    'There are two steps:\n\n1. The box **around** the card becomes a container: `container-type: inline-size`. That means: "You may ask for my width."\n2. `@container (min-width: 320px)` works like `@media`, but it asks the nearest container around the element.',
    '**An element can\'t ask itself.** It always asks a box around it. So a card that wants to know its own width needs a wrapper. If a `@container` does nothing, this is nearly always the reason.',
    'If there are several containers inside each other, you can give one a name: `container-name: side`, and then `@container side (min-width: 300px)`. The short form for both lines is `container: side / inline-size`.',
    'And there is a unit: `1cqi` is one percent of the width of the container. It is like `vw`, but for the box: `font-size: clamp(1rem, 8cqi, 3rem)`.',
    'When do you take which? `@media` for the whole page, `@container` for the parts in it.',
  ],
  sandboxCode: page(sheet(`${PAGE} main, aside{container-type:inline-size} ${CARD} ${QUERY}`), TWO),
  sandboxSnippets: [
    snippet('Pull at the corner', page(sheet(`.place{container-type:inline-size;resize:horizontal;overflow:auto;width:250px;max-width:100%;border:2px dashed gray} ${CARD} ${QUERY}`), ONE)),
    snippet('Letters like the box', page(sheet('.box{container-type:inline-size;background-color:khaki;margin-bottom:8px} .box p{font-size:12cqi;margin:0} .half{width:50%}'), '<div class="box"><p>As wide as I am</p></div>\n<div class="box half"><p>As wide as I am</p></div>')),
    snippet('It asks itself', page(sheet('.card{container-type:inline-size;padding:20px;background-color:mistyrose} @container (min-width:100px){.card{background-color:lightgreen}}'), '<div class="card">I would like to be green, but I can\'t ask myself.</div>')),
  ],
  readMore: MDN('Web/CSS/Guides/Containment/Container_queries', 'MDN: Container queries'),
  challenges: [
    styled('easy', 'You may ask me', {
      html: ONE, before: sheet(`${CARD} ${QUERY}`), after: sheet(`.place{container-type:inline-size} ${CARD} ${QUERY}`),
      prompt: 'The rule for the card is finished, but nobody may be asked. Make `.place` a container whose width can be asked for.',
      hint: '`container-type: inline-size;`',
      tests: [['The place may be asked', style('.place', 'container-type', 'inline-size')], ['Now the card is a row', style('.card', 'display', 'flex')], ['Picture and words stand side by side', row('.card > *')]],
    }),
    styled('easy', 'Ask the box', {
      html: TWO, before: sheet(`${PAGE} main, aside{container-type:inline-size} ${CARD} ${QUERY.replace('@container', '@media')}`), after: sheet(`${PAGE} main, aside{container-type:inline-size} ${CARD} ${QUERY}`),
      prompt: 'Both cards become a row, but the one in the narrow side has no room for that. The rule asks the window. Let it ask the box.',
      hint: 'Only one word changes: `@container`.',
      tests: [['The card in the middle is a row', style('main .card', 'display', 'flex')], ['The one in the side isn\'t', style('aside .card', 'display', 'block')], ['It is a question to the box', within('container', '\\.card', 'display', 'flex')]],
    }),
    styled('easy', 'As large as the box', {
      html: '<div class="sign">\n  <strong>Wet paint</strong>\n</div>\n<div class="sign small">\n  <strong>Wet paint</strong>\n</div>', before: sheet('.sign{container-type:inline-size;background-color:orange;margin-bottom:10px} .small{width:40%}'), after: sheet('.sign{container-type:inline-size;background-color:orange;margin-bottom:10px} .small{width:40%} strong{font-size:15cqi}'),
      prompt: 'The signs are containers already. Let the letters be as large as `15` percent of the width of their sign.',
      hint: 'The unit is `cqi`.',
      tests: [['The letters follow the sign', style('.sign strong', 'font-size', '15cqi')], ['On the large sign, they are large', style('.sign:not(.small) strong', 'font-size', '15cqi', PHONE)]],
    }),
    styled('medium', 'Both steps', {
      html: '<div class="shelf">\n  <div class="jars">\n    <div class="jar">Jam</div>\n    <div class="jar">More jam</div>\n    <div class="jar">Pickles?</div>\n  </div>\n</div>', before: sheet('.jars{display:grid;gap:8px} .jar{background-color:plum;padding:16px}'), after: sheet('.shelf{container-type:inline-size} .jars{display:grid;gap:8px} .jar{background-color:plum;padding:16px} @container (min-width:500px){.jars{grid-template-columns:repeat(3, 1fr)}}'),
      prompt: 'When the `.shelf` is at least `500px` wide, the jars stand in three equal columns. The shelf has to be a container for that.',
      hint: 'First the line for `.shelf`, then `@container (min-width: 500px)` with a rule for `.jars`.',
      tests: [['The shelf may be asked', style('.shelf', 'container-type', 'inline-size')], ['On a wide shelf, three columns', style('.jars', 'grid-template-columns', 'repeat(3, 1fr)')], ['On a narrow one, all stand below each other', column('.jar', PHONE)], ['It is a question to the box', within('container', '\\.jars', 'grid-template-columns', 'repeat')]],
    }),
    styled('medium', 'It can\'t ask itself', {
      html: '<section>\n  <div class="offer">\n    <strong>Two left gloves</strong>\n    <span>$2</span>\n  </div>\n</section>', before: sheet('.offer{container-type:inline-size;background-color:gold;padding:16px} @container (min-width:400px){.offer{display:flex;justify-content:space-between}}'), after: sheet('section{container-type:inline-size} .offer{background-color:gold;padding:16px} @container (min-width:400px){.offer{display:flex;justify-content:space-between}}'),
      prompt: 'Name and price should stand far apart when there is room, but nothing happens: `.offer` asks itself. Move the line with the `container-type` to the right box.',
      hint: 'Which element stands around `.offer`?',
      tests: [['The box around it may be asked', style('section', 'container-type', 'inline-size')], ['The offer itself isn\'t a container', style('.offer', 'container-type', 'normal')], ['Now there is a row', style('.offer', 'display', 'flex')], ['Name and price are far apart', style('.offer', 'justify-content', 'space-between')], ['Not on a phone', style('.offer', 'display', 'block', PHONE)]],
    }),
    styled('medium', 'A container with a name', {
      html: '<div class="page">\n  <div class="side">\n    <div class="inner">\n      <p>Wide or narrow?</p>\n    </div>\n  </div>\n</div>', before: sheet('.page{container-type:inline-size} .side{width:70%} .inner{container-type:inline-size;width:50%;background-color:lightcyan} p{margin:0;padding:12px}'), after: sheet('.page{container-type:inline-size} .side{width:70%;container-type:inline-size;container-name:side} .inner{container-type:inline-size;width:50%;background-color:lightcyan} p{margin:0;padding:12px} @container side (min-width:400px){p{background-color:lightgreen}}'),
      prompt: 'Three boxes inside each other. The paragraph should ask the one in the middle: when `.side` is at least `400px` wide, it becomes `lightgreen`.\n\nMake `.side` a container with the name `side`, and use the name in the question.',
      hint: '`container-name: side;` and `@container side (min-width: 400px)`.',
      tests: [...on('.side', { 'The side may be asked': 'container-type: inline-size', 'It has a name': 'container-name: side' }), ['On a computer, the text is green', style('p', 'background-color', 'lightgreen')], ['On a phone, it isn\'t', style('p', 'background-color', 'transparent', PHONE)], ['The question has the name in it', within('container\\s+side', 'p', 'background(-color)?', 'lightgreen')]],
    }),
    styled('hard', 'One card, three places', {
      html: `<div class="page">\n${['wide', 'middle', 'narrow'].map((name) => `  <div class="place ${name}">\n    <article>\n      <img src="mountain.svg" alt="Two mountains with snow">\n      <h2>Up</h2>\n      <p>And down again.</p>\n    </article>\n  </div>`).join('\n')}\n</div>`, before: sheet('.page{display:grid;grid-template-columns:4fr 3fr 1fr;gap:10px} .wide{grid-column:1 / -1} .middle{grid-column:span 2} article{background-color:aliceblue;padding:8px} img{width:100%} h2, p{margin:0}'), after: sheet('.page{display:grid;grid-template-columns:4fr 3fr 1fr;gap:10px} .wide{grid-column:1 / -1} .middle{grid-column:span 2} article{background-color:aliceblue;padding:8px} img{width:100%} h2, p{margin:0} .place{container-type:inline-size} p{display:none} @container (min-width:200px){p{display:block}} @container (min-width:700px){article{display:grid;grid-template-columns:200px 1fr;column-gap:16px} img{grid-row:span 2}}'),
      prompt: 'Each `.place` is a container. The same card has three forms:\n\n- in the narrowest one, there is no room for the `p`. It is hidden\n- from `200px` on, the `p` is shown (`block`)\n- from `700px` on, the `article` is a grid with the columns `200px` and `1fr`, and a `column-gap` of `16px`. The picture is two rows high (`span 2`)',
      hint: 'First `p { display: none; }`, and then two `@container`, the small number first.',
      tests: [['The places may be asked', style('.place', 'container-type', 'inline-size')], ['The narrowest has no text', style('.narrow p', 'display', 'none')], ['The middle one has', style('.middle p', 'display', 'block')], ['The middle one is still simple', style('.middle article', 'display', 'block')], ...on('.wide article', { 'The wide one is a grid': 'display: grid', 'With two columns': 'grid-template-columns: 200px 1fr', 'And a gap': 'column-gap: 16px' }), ['Its picture is two rows high', style('.wide img', 'grid-row', 'span 2')], ['Nobody asked the window', codeHasNot('@media')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'A poster in every size', {
      html: '<div class="frame">\n  <div class="poster">\n    <h2>FOG</h2>\n    <p>The film. If you can find it.</p>\n  </div>\n</div>\n<div class="frame mini">\n  <div class="poster">\n    <h2>FOG</h2>\n    <p>The film. If you can find it.</p>\n  </div>\n</div>', before: sheet('.mini{width:130px;margin-top:12px}'), after: sheet('.mini{width:130px;margin-top:12px} .frame{container-type:inline-size} .poster{background-color:slategray;color:white;padding:8cqi;aspect-ratio:3 / 2} .poster h2{margin:0;font-size:25cqi;line-height:1} .poster p{margin:0;font-size:max(10px, 5cqi)}'),
      prompt: 'The poster should look the same in every size, as if it had been photographed. So everything in it is measured in `cqi`:\n\n- `.frame` is a container\n- `.poster` is `slategray` with `white` text, a padding of `8cqi`, and a shape of `3 / 2` (`aspect-ratio`)\n- the `h2` has no margin, a `line-height` of `1`, and is `25cqi` large\n- the `p` has no margin, and is `5cqi` large, but at least `10px`',
      hint: '"At least" is `max(10px, 5cqi)`.',
      tests: [['The frames may be asked', style('.frame', 'container-type', 'inline-size')], ...on('.poster', { 'The poster is gray': 'background-color: slategray', 'Its text is white': 'color: white', 'Its padding follows the frame': 'padding: 8cqi', 'Its shape is fixed': 'aspect-ratio: 3 / 2' }), ...on('.poster h2', { 'The title follows, too': 'font-size: 25cqi', 'It has no margin': 'margin: 0' }), ['The text is 10 pixels in the small one', style('.mini p', 'font-size', '10px')], ['In the large one, it follows', style('.frame:not(.mini) p', 'font-size', '5cqi')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A card for everywhere', {
      prompt: 'Write a card that works in every place. A `div` with the class `slot` stands there twice. In each is an `article` with a picture (with an `alt`), an `h2` and a `button`.\n\n- the second `.slot` also has the class `thin`, which is `160px` wide\n- `.slot` is a container **with the name** `slot`\n- an `article` is a flex column with a gap of `8px`, `ivory`, with a border of `1px solid tan` and a padding of `10px`. The pictures are `100%` wide, and the `h2` has no margin\n- if the container `slot` is at least `450px` wide, the `article` is a row with everything at the same height in the middle. The picture is `160px` wide there, and the button is pushed to the right with an auto margin',
      starter: page('', ''),
      hint: 'The short form is `container: slot / inline-size;`.',
      solution: page(sheet('.slot{container:slot / inline-size;margin-bottom:12px} .thin{width:160px} article{display:flex;flex-direction:column;gap:8px;background-color:ivory;border:1px solid tan;padding:10px} article img{width:100%} article h2{margin:0} @container slot (min-width:450px){article{flex-direction:row;align-items:center} article img{width:160px} article button{margin-left:auto}}'), ['', ' thin'].map((cls) => `<div class="slot${cls}">\n  <article>\n    <img src="cake.svg" alt="A pink cake">\n    <h2>Cake</h2>\n    <button>Eat</button>\n  </article>\n</div>`).join('\n')),
      tests: [['The card is there twice', count('.slot > article > img[alt]:not([alt=""]) + h2 + button', 2)], ['The second place is thin', style('.slot.thin', 'width', '160px')], ...on('.slot', { 'The places may be asked': 'container-type: inline-size', 'They have a name': 'container-name: slot' }), ['The question has the name in it', within('container\\s+slot', 'article', 'flex-direction', 'row')], ['The wide card is a row', style('.slot:not(.thin) article', 'flex-direction', 'row')], ['At the same height', style('.slot:not(.thin) article', 'align-items', 'center')], ['Its picture is 160 pixels wide', style('.slot:not(.thin) img', 'width', '160px')], ['The button is pushed to the right', has('button', 'margin(-left)?', '[^;]*auto')], ...on('.thin article', { 'The thin card is a column': 'flex-direction: column', 'With a gap': 'row-gap: 8px', 'It is light': 'background-color: ivory', 'It has a border': 'border: 1px solid tan', 'And a padding': 'padding: 10px' }), ['The names have no margin', style('article h2', 'margin', '0px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'Window and box', {
      html: `<div class="page">\n  <main>\n    <h1>Today</h1>\n    <div class="facts">\n      <div>Wind: yes</div>\n      <div>Rain: also</div>\n    </div>\n  </main>\n  <aside>\n    <h2>Tomorrow</h2>\n    <div class="facts">\n      <div>Wind: more</div>\n      <div>Rain: sideways</div>\n    </div>\n  </aside>\n</div>`, before: sheet('.facts div{background-color:lightsteelblue;padding:12px}'), after: sheet('.facts div{background-color:lightsteelblue;padding:12px} .page{display:grid;gap:20px} main, aside{container-type:inline-size} .facts{display:grid;gap:8px} @container (min-width:300px){.facts{grid-template-columns:1fr 1fr}} @media (min-width:700px){.page{grid-template-columns:1fr 240px}}'),
      prompt: 'The page asks the window, the parts ask their box:\n\n- `.page` is a grid with a gap of `20px`. When the **window** is at least `700px` wide, it has the columns `1fr` and `240px`\n- `main` and `aside` are containers\n- `.facts` is a grid with a gap of `8px`. When its **container** is at least `300px` wide, it has two equal columns\n\nLook at the `aside`: on a phone, it has more room than on a computer!',
      hint: 'One `@media` for the page, and one `@container` for the facts.',
      tests: [['On a computer, the page has two columns', style('.page', 'grid-template-columns', '1fr 240px')], ['On a phone, one', column('.page > *', PHONE)], ['The gap is 20 pixels', style('.page', 'row-gap', '20px')], ['Both parts may be asked', style('main, aside', 'container-type', 'inline-size')], ['On a computer, the facts in the middle stand side by side', row('main .facts > *')], ['In the side, below each other', column('aside .facts > *')], ['On a phone, those in the side have room', row('aside .facts > *', PHONE)], ['The facts ask their box', within('container', '\\.facts', 'grid-template-columns', '')], ['The page asks the window', within('media', '\\.page', 'grid-template-columns', '')], ['There are four facts', exists('main .facts > div:nth-child(2)')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What does `@container (min-width: 400px)` ask?', ['Is the box around the element at least 400 pixels wide?', 'Is the window at least 400 pixels wide?', 'Is the element itself 400 pixels wide?', 'Are there 400 boxes?'], 0, 'It is always about the nearest container around it.'),
    mc('What does a box need, so that it can be asked?', ['`container-type: inline-size`', '`display: container`', 'The class `container`', 'A fixed width'], 0, 'inline-size means: the width.', shows(page(sheet('div{container-type:inline-size;width:300px} @container (min-width:200px){p{color:red}}'), '<div><p>a</p></div>'), style('p', 'color', 'red'))),
    mc('A `@container` does nothing. What is the most likely reason?', ['The element asks itself, or there is no container around it', 'The window is too large', 'The browser is asleep', 'The rule needs an id'], 0, 'An element can\'t ask itself.'),
    mc('The same card stands in a wide middle and in a narrow side. Which question fits?', ['`@container`', '`@media`', '`@import`', 'None, you need two cards'], 0, 'The window is equally wide for both.'),
    mc('The two columns of the whole page depend on the window. Which question fits?', ['`@media`', '`@container`', 'Both are wrong', '`:hover`'], 0, 'The page asks the window, the parts ask their box.'),
    mc('The container is 200 pixels wide. How large is `10cqi`?', ['20 pixels', '10 pixels', '200 pixels', '2 pixels'], 0, 'One `cqi` is one percent of its width.', shows(page(sheet('div{container-type:inline-size;width:200px} p{font-size:10cqi}'), '<div><p>a</p></div>'), style('p', 'font-size', '20px'))),
    mc('What is a name for a container good for?', ['You can ask a certain one, if several stand inside each other', 'It is shown on the page', 'Without one, nothing works', 'It makes it faster'], 0, 'Without a name, the nearest one answers.'),
    mc('Why is this better than the class `card-small` for narrow places?', ['The card finds out by itself, wherever you put it', 'Classes are forbidden', 'It is shorter to write', 'It isn\'t better'], 0, 'You can move it, and it fits.'),
    qShort('Which unit is one percent of the width of the container?', 'cqi', 'cq stands for container query.'),
  ],
})
