// Flexbox: Rows and columns. The container and its items, flex-direction and inline-flex.
import { codeHasNot, column, count, exists, fits, gap, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task } from '../_builders.mjs'
import { css, demo, inside, rule } from '../_css.mjs'

const BOX = rule('.box', 'background-color: gold', 'padding: 12px')
const THREE = inside('row', 'box', 'One', 'Two', 'Three')

export default makeTopic({
  id: 'directions',
  title: 'Rows and columns',
  paragraphs: [
    'You have used `display: flex` many times by now, to put things side by side. In this quest you learn how it really works. It is one of the most useful tools in CSS, and it is called **Flexbox**.',
    `There are always two roles. The box with \`display: flex\` is the **container**, and its children are the **items**:\n\n${demo(css(rule('.row', 'display: flex', 'gap: 8px'), BOX), THREE)}`,
    'Only the **direct** children are items. What stands inside of an item isn\'t touched, and still flows as usual.',
    `Items can also stand below each other. \`flex-direction\` sets the direction:\n\n${demo(css(rule('.row', 'display: flex', 'flex-direction: column', 'gap: 8px'), BOX), THREE)}`,
    'Why would you want that? Boxes stand below each other anyway! Because then you get everything else that Flexbox can do: the `gap`, and soon the sharing of space.',
    'The direction is called the **main axis**. In a row it runs from left to right, in a column from top to bottom. The other direction is the **cross axis**. Nearly every property of Flexbox works along one of the two, so ask yourself first: which way does my box run?',
    'Every item becomes a box, even a `span` or a link. So padding and width work, and you don\'t need `display: block` for them.',
    '`row-reverse` and `column-reverse` turn the order around. But only for the eyes: a screen reader and the Tab key still follow the HTML. So if the order matters, change the HTML.',
    'And `inline-flex`? The container itself then stands in the line, like a word. That is handy for a button with a sign in it.',
  ],
  sandboxCode: page(css(rule('.row', 'display: flex', 'flex-direction: row', 'gap: 8px'), BOX), THREE),
  sandboxSnippets: [
    snippet('Turned around', page(css(rule('.row', 'display: flex', 'flex-direction: row-reverse', 'gap: 8px'), BOX), THREE)),
    snippet('Only the children', page(css(rule('.row', 'display: flex', 'gap: 8px'), BOX), '<div class="row">\n  <div class="box">\n    <p>I am in an item.</p>\n    <p>So I am still below.</p>\n  </div>\n  <div class="box">I am an item.</div>\n</div>')),
    snippet('A button with a sign', page(rule('button', 'display: inline-flex', 'gap: 8px', 'padding: 12px'), '<p>Do you like it? <button><span>♥</span><span>Yes</span></button></p>')),
  ],
  readMore: MDN('Web/CSS/Guides/Flexible_box_layout/Basic_concepts', 'MDN: Basic concepts of flexbox'),
  challenges: [
    task('easy', 'Into a row', {
      prompt: 'Put the three boxes side by side, `10px` apart. The rule goes on the box around them.',
      starter: page(BOX, THREE),
      hint: 'The container is `.row`. It needs `display` and `gap`.',
      solution: page(css(rule('.row', 'display: flex', 'gap: 10px'), BOX), THREE),
      tests: [['The boxes stand side by side', row('.box')], ['They are 10 pixels apart', gap('.box', 10)], ['The container is flexible', style('.row', 'display', 'flex')]],
    }),
    task('easy', 'Into a column', {
      prompt: 'These buttons stand side by side, but they should stand below each other, still `8px` apart. Add one line.',
      starter: page(rule('.buttons', 'display: flex', 'gap: 8px'), '<div class="buttons">\n  <button>Coffee</button>\n  <button>Tea</button>\n  <button>Go back to bed</button>\n</div>'),
      hint: '`flex-direction` with the value `column`.',
      solution: page(rule('.buttons', 'display: flex', 'flex-direction: column', 'gap: 8px'), '<div class="buttons">\n  <button>Coffee</button>\n  <button>Tea</button>\n  <button>Go back to bed</button>\n</div>'),
      tests: [['They stand below each other', column('button')], ['They are 8 pixels apart', gap('button', 8)], ['It is still a flex box', style('.buttons', 'display', 'flex')]],
    }),
    task('easy', 'Turn it around', {
      prompt: 'The countdown runs the wrong way. Turn the row around with CSS, without changing the HTML.',
      starter: page(css(rule('.count', 'display: flex', 'gap: 8px'), rule('.number', 'background-color: tomato', 'padding: 12px')), inside('count', 'number', '1', '2', '3')),
      hint: 'The value is `row-reverse`.',
      solution: page(css(rule('.count', 'display: flex', 'flex-direction: row-reverse', 'gap: 8px'), rule('.number', 'background-color: tomato', 'padding: 12px')), inside('count', 'number', '1', '2', '3')),
      tests: [['The row is turned around', style('.count', 'flex-direction', 'row-reverse')], ['The HTML is the same', exists('.number:first-child:not(:last-child)')], ['There are still three numbers', count('.number', 3)]],
    }),
    task('medium', 'The wrong box', {
      prompt: 'The pictures should stand side by side, but nothing happens. The rule is on the wrong element. Move it to where it belongs.',
      starter: page(css(rule('.photos', 'background-color: whitesmoke', 'padding: 10px'), rule('.photos img', 'display: flex', 'gap: 10px', 'width: 90px')), '<div class="photos">\n  <img src="cat.svg" alt="A gray cat">\n  <img src="pizza.svg" alt="A pizza">\n  <img src="cake.svg" alt="A pink cake">\n</div>'),
      hint: '`display` and `gap` belong to the container. The width stays with the pictures.',
      solution: page(css(rule('.photos', 'background-color: whitesmoke', 'padding: 10px', 'display: flex', 'gap: 10px'), rule('.photos img', 'width: 90px')), '<div class="photos">\n  <img src="cat.svg" alt="A gray cat">\n  <img src="pizza.svg" alt="A pizza">\n  <img src="cake.svg" alt="A pink cake">\n</div>'),
      tests: [['The container is flexible', style('.photos', 'display', 'flex')], ['The pictures stand side by side', row('.photos img')], ['They are 10 pixels apart', gap('.photos img', 10)], ['They aren\'t containers themselves', codeHasNot('img\\s*\\{[^}]*display\\s*:\\s*flex')], ['They are still 90 pixels wide', style('.photos img', 'width', '90px')]],
    }),
    task('medium', 'Only the direct children', {
      prompt: 'The two cards should stand side by side. In between, there is a box that somebody forgot. Remove this box (`wrapper`) from the HTML, so that the cards are the children of `.row`.',
      starter: page(css(rule('.row', 'display: flex', 'gap: 12px'), rule('.card', 'background-color: lightblue', 'padding: 16px')), '<div class="row">\n  <div class="wrapper">\n    <div class="card">Left sock</div>\n    <div class="card">Right sock</div>\n  </div>\n</div>'),
      hint: 'Delete the opening tag of the `wrapper`, and also its closing tag.',
      solution: page(css(rule('.row', 'display: flex', 'gap: 12px'), rule('.card', 'background-color: lightblue', 'padding: 16px')), '<div class="row">\n  <div class="card">Left sock</div>\n  <div class="card">Right sock</div>\n</div>'),
      tests: [['The cards are the children of the row', count('.row > .card', 2)], ['The extra box is gone', count('.wrapper', 0)], ['They stand side by side', row('.card')], ['They are 12 pixels apart', gap('.card', 12)]],
    }),
    task('medium', 'Links become boxes', {
      prompt: 'The links stand in a `nav`. Make the `nav` a row with a gap of `6px`, and give every link a padding of `12px 16px` and the background `lavender`. You need **no** `display` for the links.',
      starter: page('', '<nav>\n  <a href="index.html">Home</a>\n  <a href="boats.html">Boats</a>\n  <a href="fish.html">Fish</a>\n</nav>'),
      hint: 'Two rules, for `nav` and for `nav a`.',
      solution: page(css(rule('nav', 'display: flex', 'gap: 6px'), rule('nav a', 'padding: 12px 16px', 'background-color: lavender')), '<nav>\n  <a href="index.html">Home</a>\n  <a href="boats.html">Boats</a>\n  <a href="fish.html">Fish</a>\n</nav>'),
      tests: [['The links stand side by side', row('nav a')], ['They are 6 pixels apart', gap('nav a', 6)], ['Their padding is right', style('nav a', 'padding', '12px 16px')], ['They are lavender', style('nav a', 'background-color', 'lavender')], ['They are boxes by themselves', codeHasNot('nav a\\s*\\{[^}]*display')]],
    }),
    task('hard', 'Row here, column there', {
      prompt: 'On a computer, the three boxes stand side by side. On a phone (`max-width: 500px`) they stand below each other. They are always `12px` apart.',
      starter: page(rule('.day', 'background-color: palegreen', 'padding: 16px'), inside('days', 'day', 'Friday: pack', 'Saturday: drive', 'Sunday: drive back')),
      hint: 'In the `@media`, you only need to change the `flex-direction`.',
      solution: page(css(rule('.days', 'display: flex', 'gap: 12px'), rule('.day', 'background-color: palegreen', 'padding: 16px'), '@media (max-width: 500px) {\n  .days {\n    flex-direction: column;\n  }\n}'), inside('days', 'day', 'Friday: pack', 'Saturday: drive', 'Sunday: drive back')),
      tests: [['On a computer, they stand side by side', row('.day')], ['On a phone, they stand below each other', column('.day', PHONE)], ['They are 12 pixels apart', style('.days', 'column-gap', '12px')], ['On a phone, too', style('.days', 'row-gap', '12px', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'A button in the text', {
      prompt: 'The button in this sentence has a sign and a word. Make the button a flex container that stays **in the line**, with a gap of `8px` and a padding of `10px 14px`. It is `seagreen` with `white` text, without a border, and has corners of `8px`.',
      starter: page('', '<p>If the goat is in your kitchen, press <button><span>⚠</span><span>Help</span></button> and wait.</p>'),
      hint: 'With `display: flex` it would also stay here, because it is a button. But `inline-flex` says what you mean.',
      solution: page(rule('button', 'display: inline-flex', 'gap: 8px', 'padding: 10px 14px', 'background-color: seagreen', 'color: white', 'border: 0', 'border-radius: 8px'), '<p>If the goat is in your kitchen, press <button><span>⚠</span><span>Help</span></button> and wait.</p>'),
      tests: [['It stays in the line', style('button', 'display', 'inline-flex')], ['Sign and word stand side by side', row('button span')], ['They are 8 pixels apart', gap('button span', 8)], ['The padding is right', style('button', 'padding', '10px 14px')], ['It is green', style('button', 'background-color', 'seagreen')], ['Its text is white', style('button', 'color', 'white')], ['It has no border', style('button', 'border-top-width', '0px')], ['Its corners are round', style('button', 'border-radius', '8px')]],
    }),
    task('expert', 'Phone first', {
      prompt: 'This time the other way round: the first rule is for the phone, and `@media (min-width: 600px)` is for everything wider.\n\n- `.tools` is a column with a gap of `10px`. From 600 pixels on, it is a row with a gap of `20px`\n- every `.tool` has the background `moccasin`, a padding of `14px`, and is itself a row with a gap of `8px`: the sign stands beside the word',
      starter: page('', '<div class="tools">\n  <div class="tool"><span>🔨</span><span>Hammer</span></div>\n  <div class="tool"><span>🪚</span><span>Saw</span></div>\n  <div class="tool"><span>🩹</span><span>Bandage</span></div>\n</div>'),
      hint: 'An item can be a container, too. So `.tool` also gets `display: flex;`.',
      solution: page(css(rule('.tools', 'display: flex', 'flex-direction: column', 'gap: 10px'), rule('.tool', 'display: flex', 'gap: 8px', 'background-color: moccasin', 'padding: 14px'), '@media (min-width: 600px) {\n  .tools {\n    flex-direction: row;\n    gap: 20px;\n  }\n}'), '<div class="tools">\n  <div class="tool"><span>🔨</span><span>Hammer</span></div>\n  <div class="tool"><span>🪚</span><span>Saw</span></div>\n  <div class="tool"><span>🩹</span><span>Bandage</span></div>\n</div>'),
      tests: [['On a phone, the tools stand below each other', column('.tool', PHONE)], ['10 pixels apart', style('.tools', 'row-gap', '10px', PHONE)], ['On a computer, they stand side by side', row('.tool')], ['20 pixels apart', gap('.tool', 20)], ['Each tool is a row', style('.tool', 'display', 'flex')], ['The sign stands beside the word', row('.tool:first-child span')], ['8 pixels between them', gap('.tool:first-child span', 8)], ['The padding is right', style('.tool', 'padding', '14px')], ['The background, too', style('.tool', 'background-color', 'moccasin')]],
    }),
    task('expert', 'A chat', {
      prompt: 'Write the HTML and the CSS for a chat:\n\n- a `div` with the class `chat`: a column with a gap of `10px`, at most `400px` wide\n- in it, three `div` with the class `line`. Each is a row with a gap of `8px`, and holds a picture and a `p`\n- the pictures: `cat.svg` for the first and the third, `logo.svg` for the second, `40px` wide and high, round, with an `alt`\n- the paragraphs have no margin, a padding of `10px`, the background `whitesmoke`, and corners of `10px`\n- the second line runs the other way round, so its picture is on the right: give it the class `me` as well',
      starter: page('', ''),
      hint: '`.me` needs only `flex-direction: row-reverse;`.',
      solution: page(css(rule('.chat', 'display: flex', 'flex-direction: column', 'gap: 10px', 'max-width: 400px'), rule('.line', 'display: flex', 'gap: 8px'), rule('.me', 'flex-direction: row-reverse'), rule('.line img', 'width: 40px', 'height: 40px', 'border-radius: 50%'), rule('.line p', 'margin: 0', 'padding: 10px', 'background-color: whitesmoke', 'border-radius: 10px')), '<div class="chat">\n  <div class="line">\n    <img src="cat.svg" alt="The cat">\n    <p>Food?</p>\n  </div>\n  <div class="line me">\n    <img src="logo.svg" alt="Me">\n    <p>You just ate.</p>\n  </div>\n  <div class="line">\n    <img src="cat.svg" alt="The cat">\n    <p>That was then.</p>\n  </div>\n</div>'),
      tests: [['There are three lines', count('.chat > .line', 3)], ['Each has a picture and a text', count('.line > img + p', 3)], ['They stand below each other', column('.line')], ['They are 10 pixels apart', gap('.line', 10)], ['The chat is at most 400 pixels wide', style('.chat', 'max-width', '400px')], ['Picture and text stand side by side', row('.line:first-child > *')], ['8 pixels between them', gap('.line:first-child > *', 8)], ['The second runs the other way', style('.line:nth-child(2)', 'flex-direction', 'row-reverse')], ['It has the class `me`', count('.line.me:nth-child(2)', 1)], ['The others don\'t', style('.line:not(.me)', 'flex-direction', 'row')], ['The pictures are 40 pixels wide', style('.line img', 'width', '40px')], ['And 40 high', style('.line img', 'height', '40px')], ['They are round', style('.line img', 'border-radius', '50%')], ['The texts have no margin', style('.line p', 'margin', '0px')], ['They have a background', style('.line p', 'background-color', 'whitesmoke')], ['And a padding', style('.line p', 'padding', '10px')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What are the "items" of a flex container?', ['Its direct children', 'Everything inside of it', 'Only its first child', 'The boxes beside it'], 0, 'What stands inside of an item isn\'t touched.'),
    mc('Which line puts the items below each other?', ['`flex-direction: column;`', '`flex-direction: down;`', '`display: column;`', '`flex-wrap: wrap;`'], 0, 'The main axis then runs from top to bottom.', shows('<style>div { display: flex; flex-direction: column; }</style><div><p>a</p><p>b</p></div>', column('p'))),
    mc('In which direction do the items stand if you say nothing?', ['In a row', 'In a column', 'On top of each other', 'In a circle'], 0, 'The normal value is `row`.', shows('<style>div { display: flex; }</style><div><p>a</p><p>b</p></div>', style('div', 'flex-direction', 'row'))),
    mc('In a column, where does the main axis run?', ['From top to bottom', 'From left to right', 'From corner to corner', 'It has none'], 0, 'The main axis is always the direction of the items.'),
    mc('What does `row-reverse` change?', ['Only what you see, not the order in the HTML', 'The order in the HTML', 'The color of every second item', 'The direction of the letters'], 0, 'The Tab key and a screen reader still follow the HTML.'),
    mc('A `span` stands in a flex container. Does a `width` work for it?', ['Yes, every item becomes a box', 'No, a `span` is inline', 'Only with `display: block`', 'Only in a column'], 0, 'That is one thing less to think about.', shows('<style>div { display: flex; } span { width: 90px; }</style><div><span>a</span></div>', style('span', 'width', '90px'))),
    mc('What is `inline-flex` for?', ['A container that stands in the line, like a word', 'Items that are inline', 'A very thin container', 'Old browsers'], 0, 'For example a button with a sign.'),
    mc('Your cards don\'t stand side by side, although `.row` has `display: flex`. What do you check first?', ['Whether the cards are direct children of `.row`', 'Whether the cards have a color', 'Whether the page has a heading', 'Whether the `gap` is large enough'], 0, 'A forgotten box in between is a common reason.'),
    qShort('Which property turns a row into a column?', 'flex-direction', '`flex-direction: column;`'),
  ],
})
