// Flexbox: One goes its own way. align-self and margins with auto.
import { codeHasNot, column, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'

const NAV = '<nav>\n  <a href="home.html">Home</a>\n  <a href="maps.html">Maps</a>\n  <a class="login" href="login.html">Sign in</a>\n</nav>'
const CARD = '<div class="card">\n  <h2>Yellow boat</h2>\n  <p>It leaks a little.</p>\n  <button>Rent it</button>\n</div>'

export default makeTopic({
  id: 'alone',
  title: 'One goes its own way',
  paragraphs: [
    'So far, every property of the container was for **all** the items. But often it is one of them that should stand somewhere else: the button at the bottom, or the last link on the right.',
    `**Auto margins.** \`margin-left: auto\` takes all the free space on the left side of an item, and so pushes it to the right:\n\n${demo(sheet('nav{display:flex;gap:16px;background-color:lavender;padding:12px} .login{margin-left:auto}'), NAV)}`,
    'Everything before it stays on the left, and everything after it goes along to the right. That is why it is better here than `space-between`, which would pull **all** links apart.',
    `In a column, \`margin-top: auto\` does the same downward. So a button sticks to the bottom of its card, no matter how short the text is:\n\n${demo(sheet('.card{display:flex;flex-direction:column;height:220px;background-color:lemonchiffon;padding:16px} .card button{margin-top:auto}'), CARD)}`,
    `**align-self.** This is \`align-items\` for a single item. It has the same values: \`start\`, \`center\`, \`end\`, \`stretch\` and \`baseline\`:\n\n${demo(sheet('.row{display:flex;gap:8px;height:140px;background-color:whitesmoke} .row div{background-color:orange;padding:12px} .row .own{align-self:end}'), '<div class="row">\n  <div>Stretched</div>\n  <div class="own">Not me</div>\n  <div>Stretched</div>\n</div>')}`,
    'There is no such thing for the main axis: a `justify-self` does nothing in Flexbox. For that, you have the auto margins.',
    'And `margin: auto` on all four sides? Then the item floats in the very middle of its container.',
  ],
  sandboxCode: page(sheet('nav{display:flex;gap:16px;background-color:lavender;padding:12px} .login{margin-left:auto}'), NAV),
  sandboxSnippets: [
    snippet('In the very middle', page(sheet('.sea{display:flex;height:220px;background-color:lightblue} .island{margin:auto;font-size:50px}'), '<div class="sea">\n  <span class="island">🏝️</span>\n</div>')),
    snippet('Buttons at the bottom', page(sheet('.cards{display:flex;gap:10px} .card{flex:1;display:flex;flex-direction:column;background-color:lemonchiffon;padding:12px} .card button{margin-top:auto}'), `<div class="cards">\n${CARD.replace('It leaks a little.', 'It leaks a little, mostly on Mondays, and on all other days, too.')}\n${CARD.replace('Yellow boat', 'Boat')}\n</div>`)),
    snippet('One wide button', page(sheet('.box{display:flex;flex-direction:column;align-items:start;gap:8px;background-color:whitesmoke;padding:12px} .wide{align-self:stretch}'), '<div class="box">\n  <button>Small</button>\n  <button>Also small</button>\n  <button class="wide">As wide as the box</button>\n</div>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/align-self', 'MDN: align-self'),
  challenges: [
    styled('easy', 'Push it to the right', {
      html: NAV, before: sheet('nav{display:flex;gap:16px;background-color:lavender;padding:12px}'), after: sheet('nav{display:flex;gap:16px;background-color:lavender;padding:12px} .login{margin-left:auto}'),
      prompt: 'The link `Sign in` belongs on the right side. The other two stay on the left.',
      hint: 'A rule for `.login` with `margin-left`.',
      tests: [['The free space is on its left', has('\\.login', 'margin(-left)?', '[^;]*auto')], ['The links stand side by side', row('nav a')], ['The other links stay on the left', codeHasNot('space-between')]],
    }),
    styled('easy', 'Down to the bottom', {
      html: CARD, before: sheet('.card{display:flex;flex-direction:column;height:260px;background-color:lemonchiffon;padding:16px}'), after: sheet('.card{display:flex;flex-direction:column;height:260px;background-color:lemonchiffon;padding:16px} .card button{margin-top:auto}'),
      prompt: 'Push the button to the bottom of its card.',
      hint: 'The free space should lie **above** the button.',
      tests: [['The free space is above the button', has('button', 'margin(-top)?', '\\s*auto')], ['The card is still a column', style('.card', 'flex-direction', 'column')], ['It is as high as before', style('.card', 'height', '260px')]],
    }),
    styled('easy', 'Only this one', {
      html: '<div class="birds">\n  <span>🐦</span>\n  <span>🐦</span>\n  <span class="tired">🐤</span>\n  <span>🐦</span>\n</div>', before: sheet('.birds{display:flex;align-items:start;gap:12px;height:160px;font-size:40px;background-color:lightcyan}'), after: sheet('.birds{display:flex;align-items:start;gap:12px;height:160px;font-size:40px;background-color:lightcyan} .tired{align-self:end}'),
      prompt: 'The birds fly at the top. The yellow one is tired. Let only this bird sit on the ground.',
      hint: '`align-self` on `.tired`, with the value `end`.',
      tests: [['The tired bird sits on the ground', style('.tired', 'align-self', 'end')], ['The others still fly', style('.birds', 'align-items', 'start')]],
    }),
    styled('medium', 'A wide button', {
      html: '<div class="ticket">\n  <strong>Ferry to the island</strong>\n  <span>Runs when the captain is awake</span>\n  <button>Buy a ticket</button>\n</div>', before: sheet('.ticket{display:flex;flex-direction:column;gap:10px;padding:16px;background-color:azure}'), after: sheet('.ticket{display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px;background-color:azure} .ticket button{align-self:stretch}'),
      prompt: 'Center everything in this column with `align-items`. Only the button should be as wide as the ticket.',
      hint: 'The button gets `align-self: stretch;`.',
      tests: [['Everything is in the middle', style('.ticket', 'align-items', 'center')], ['The button is as wide as the ticket', style('.ticket button', 'align-self', 'stretch')], ['The parts stand below each other', column('.ticket > *')]],
    }),
    styled('medium', 'Both go along', {
      html: '<nav>\n  <strong>Pond</strong>\n  <a href="ducks.html">Ducks</a>\n  <a href="frogs.html">Frogs</a>\n  <a class="cart" href="cart.html">Cart</a>\n  <a href="help.html">Help</a>\n</nav>', before: sheet('nav{display:flex;justify-content:space-between;gap:14px;padding:12px;background-color:honeydew}'), after: sheet('nav{display:flex;gap:14px;padding:12px;background-color:honeydew} .cart{margin-left:auto}'),
      prompt: 'The name and the first two links belong on the left, and `Cart` and `Help` on the right. Now everything is pulled apart. Take away the `justify-content`, and use **one** auto margin.',
      hint: 'Whatever comes after the pushed item goes along with it.',
      tests: [['Nothing is pulled apart', style('nav', 'justify-content', 'normal')], ['The cart is pushed to the right', has('\\.cart', 'margin(-left)?', '[^;]*auto')], ['All stand side by side', row('nav > *')], ['The gap is as before', style('nav', 'column-gap', '14px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'In the very middle', {
      html: '<div class="empty">\n  <p>Nothing here yet.<br>Not even dust.</p>\n</div>', after: sheet('.empty{display:flex;height:240px;border:2px dashed gray;border-radius:12px} .empty p{margin:auto;text-align:center}'),
      prompt: 'Make `.empty` a flex container, `240px` high, with a border of `2px dashed gray` and corners of `12px`. Move the paragraph to the very middle with **one** line: an auto margin on all sides. Its text is centered.',
      hint: '`margin: auto;` on the paragraph.',
      tests: [...on('.empty', { 'It is a container': 'display: flex', 'It is 240 pixels high': 'height: 240px', 'It has a dashed border': 'border: 2px dashed gray', 'Its corners are round': 'border-radius: 12px' }), ['The text is in the middle', has('p', 'margin', 'auto')], ['Its lines are centered', style('.empty p', 'text-align', 'center')]],
    }),
    styled('hard', 'Prices in one line', {
      html: '<div class="plans">\n  <div class="plan">\n    <h2>Small</h2>\n    <p>One snail, one leaf.</p>\n    <button>Take it</button>\n  </div>\n  <div class="plan best">\n    <h2>Medium</h2>\n    <p>Three snails, a head of lettuce, and somebody who counts them every evening.</p>\n    <button>Take it</button>\n  </div>\n  <div class="plan">\n    <h2>Large</h2>\n    <p>We don\'t talk about the large plan.</p>\n    <button>Take it</button>\n  </div>\n</div>',
      after: sheet('.plans{display:flex;gap:12px} .plan{flex:1;display:flex;flex-direction:column;background-color:whitesmoke;padding:16px;border-radius:10px} .plan button{margin-top:auto;padding:10px} .best{background-color:khaki} @media (max-width:500px){.plans{flex-direction:column}}'),
      prompt: 'Three offers with texts of different lengths, but all the buttons at the same height:\n\n- `.plans`: a row with a gap of `12px`. On a phone (`max-width: 500px`), a column\n- each `.plan` gets the same share, and is itself a column on `whitesmoke`, with a padding of `16px` and corners of `10px`\n- the buttons stick to the bottom. They have a padding of `10px`\n- the plan with the class `best` is `khaki`',
      hint: 'The plans are equally high by themselves. So the free height only has to go above the buttons.',
      tests: [['The plans stand side by side', row('.plan')], ['On a phone, below each other', column('.plan', PHONE)], ['The gap is 12 pixels', style('.plans', 'column-gap', '12px')], ...on('.plan', { 'They share the space': 'flex-grow: 1', 'Each is a column': 'flex-direction: column', 'Each is a container': 'display: flex', 'They have a padding': 'padding: 16px', 'Their corners are round': 'border-radius: 10px' }), ['The best one is yellow', style('.best', 'background-color', 'khaki')], ['The others are gray', style('.plan:not(.best)', 'background-color', 'whitesmoke')], ['The buttons stick to the bottom', has('button', 'margin(-top)?', '\\s*auto')], ['They have room', style('.plan button', 'padding', '10px')]],
    }),
    styled('hard', 'Who said it?', {
      html: '<div class="chat">\n  <p>Did you feed the fish?</p>\n  <p class="me">We have a fish?</p>\n  <p>Had.</p>\n  <p class="me">Oh.</p>\n</div>', after: sheet('.chat{display:flex;flex-direction:column;align-items:start;gap:8px} .chat p{margin:0;max-width:75%;padding:10px 14px;border-radius:16px;background-color:gainsboro} .chat .me{align-self:end;background-color:royalblue;color:white}'),
      prompt: 'In this chat, the others stand on the left and `.me` on the right:\n\n- `.chat`: a column with a gap of `8px`, all items at the `start`\n- the paragraphs: no margin, at most `75%` wide, a padding of `10px 14px`, corners of `16px`, on `gainsboro`\n- `.me` stands at the `end`, on `royalblue`, with `white` text',
      hint: 'A rule for `.chat p` is stronger than one for `.me` alone. Write `.chat .me`.',
      tests: [...on('.chat', { 'The chat is a column': 'flex-direction: column', 'All start on the left': 'align-items: start', 'The gap is 8 pixels': 'row-gap: 8px' }), ...on('.me', { 'My lines are on the right': 'align-self: end', 'They are blue': 'background-color: royalblue', 'Their text is white': 'color: white' }), ['The others aren\'t moved', style('p:not(.me)', 'align-self', 'auto')], ['They are gray', style('p:not(.me)', 'background-color', 'gainsboro')], ...on('.chat p', { 'They have no margin': 'margin: 0', 'They are at most 75% wide': 'max-width: 75%', 'They have a padding': 'padding: 10px 14px', 'Their corners are round': 'border-radius: 16px' })],
    }),
    styled('expert', 'A program with a menu', {
      html: '<nav>\n  <strong>Notes</strong>\n  <a href="all.html">All notes</a>\n  <a href="lost.html">Lost notes</a>\n  <a class="settings" href="settings.html">Settings</a>\n</nav>', after: sheet('body{margin:0} nav{display:flex;flex-direction:column;gap:14px;width:180px;height:100vh;box-sizing:border-box;padding:20px;background-color:indigo;color:white} nav a{color:white} .settings{margin-top:auto} @media (max-width:500px){nav{flex-direction:row;width:100%;height:auto} .settings{margin-top:0;margin-left:auto}}'),
      prompt: 'On a computer, a menu stands on the left, with the settings at the bottom. On a phone, it lies at the top, with the settings on the right:\n\n- the page has no margin\n- the `nav` is a column with a gap of `14px`, `180px` wide and as high as the window (`100vh`), together with its padding of `20px`. It is `indigo`, with `white` text and `white` links\n- `.settings` is pushed to the bottom\n- on a phone (`max-width: 500px`), the `nav` is a row, `100%` wide, with the height `auto`. There, `.settings` has the `margin-top` `0`, and is pushed to the right',
      hint: 'In the `@media`, `.settings` needs two lines: one takes back the old margin, and one sets the new one.',
      tests: [['The page has no margin', style('body', 'margin', '0px')], ...on('nav', { 'The menu is a column': 'flex-direction: column', 'It is 180 pixels wide': 'width: 180px', 'It is as high as the window': 'height: 100vh', 'Its padding is inside': 'box-sizing: border-box', 'The padding is right': 'padding: 20px', 'The gap, too': 'row-gap: 14px', 'It is indigo': 'background-color: indigo' }), ['The links are white', style('nav a', 'color', 'white')], ['The settings are at the bottom', has('\\.settings', 'margin(-top)?', '\\s*auto')], ['On a phone, all stand side by side', row('nav > *', PHONE)], ['There, the margin on top is gone', style('.settings', 'margin-top', '0px', PHONE)], ['And the settings are on the right', has('\\.settings', 'margin(-left)?', '[^;]*auto')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'The poster', {
      html: '<div class="poster">\n  <span class="date">June 9</span>\n  <h1>Night of the owls</h1>\n  <p>Bring a lamp. Don\'t turn it on.</p>\n  <a href="forest.html">To the forest</a>\n</div>', after: sheet('.poster{display:flex;flex-direction:column;align-items:center;gap:12px;height:420px;box-sizing:border-box;padding:20px;background-color:#1d2b1f;color:white;text-align:center} .date{align-self:end;background-color:gold;color:black;padding:6px 12px} h1{margin:auto 0 0} p{margin:0 0 auto} a{align-self:stretch;background-color:seagreen;color:white;padding:14px}'),
      prompt: 'Date at the top right, title in the middle, a wide link at the bottom:\n\n- `.poster`: a column, everything in the middle of the width, a gap of `12px`, `420px` high with its padding of `20px`, on `#1d2b1f`, with `white` centered text\n- `.date` stands at the `end`, `gold` with `black` text, padding `6px 12px`\n- the `h1` has all the free space **above** it, and no other margin. The `p` has it **below**, and no other margin\n- the link is as wide as the poster, `seagreen` with `white` text, padding `14px`',
      hint: 'Two auto margins share the free space equally. `margin: auto 0 0;` for the heading, `margin: 0 0 auto;` for the text.',
      tests: [...on('.poster', { 'The poster is a column': 'flex-direction: column', 'Everything is in the middle': 'align-items: center', 'The gap is right': 'row-gap: 12px', 'It is 420 pixels high': 'height: 420px', 'Its padding is inside': 'box-sizing: border-box', 'Its padding is right': 'padding: 20px', 'It is dark': 'background-color: #1d2b1f', 'Its text is white': 'color: white', 'And centered': 'text-align: center' }), ...on('.date', { 'The date is on the right': 'align-self: end', 'It is gold': 'background-color: gold', 'Its text is black': 'color: black', 'It has a padding': 'padding: 6px 12px' }), ['The free space is above the title', has('h1', 'margin(-top)?', '\\s*auto')], ['And below the text', has('(?<![\\w-])p', 'margin(-bottom)?', '([^;]*\\s)?auto')], ...on('h1', { 'The title has no margin below': 'margin-bottom: 0' }), ...on('p', { 'The text has none above': 'margin-top: 0' }), ...on('.poster a', { 'The link is as wide as the poster': 'align-self: stretch', 'It is green': 'background-color: seagreen', 'Its text is white': 'color: white', 'It has room': 'padding: 14px' })],
    }),
  ],
  questions: [
    mc('What does `margin-left: auto` do in a row?', ['It pushes the item to the right', 'It centers the item', 'It removes the margin', 'It makes the item wider'], 0, 'The margin takes all the free space on the left side.'),
    mc('What is `align-self`?', ['`align-items` for a single item', 'A way to center text', '`justify-content` for a single item', 'A second name for `margin`'], 0, 'It has the same values.', shows('<style>div { display: flex; height: 90px; } b { align-self: end; }</style><div><b>a</b></div>', style('b', 'align-self', 'end'))),
    mc('A card is a column. How do you push its button to the bottom?', ['`margin-top: auto;` on the button', '`margin-left: auto;` on the button', '`justify-content: center;` on the card', '`bottom: 0;` on the card'], 0, 'All the free height then lies above the button.'),
    mc('One link gets `margin-left: auto`, and one more link comes after it. Where does that one stand?', ['On the right, beside it', 'On the left', 'In the next line', 'In the middle'], 0, 'Everything after the pushed item goes along.'),
    mc('Why not simply `space-between` for a menu with one link on the right?', ['It would pull all the links apart', 'It works only for pictures', 'It needs a fixed width', 'It is too new'], 0, 'With more than two items, the space lies between all of them.'),
    mc('What does `justify-self` do in Flexbox?', ['Nothing. Use an auto margin', 'It centers the item', 'It moves the item to the end', 'It hides the item'], 0, 'In Grid it works, as you will see in the next quest.'),
    mc('In a column, which line makes a single button as wide as the column?', ['`align-self: stretch;`', '`align-self: center;`', '`margin-top: auto;`', '`flex-wrap: wrap;`'], 0, 'In a column, the cross axis is the width.'),
    mc('An item has `margin: auto` in a high container. Where does it stand?', ['In the very middle', 'At the top left', 'At the bottom', 'Outside'], 0, 'The free space is shared equally on all four sides.'),
    qShort('A link should stand at the right end of a row, all others on the left. Which value does its `margin-left` get?', 'auto', 'The space on its left takes everything that is free.'),
  ],
})
