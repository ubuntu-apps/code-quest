// Boxes: Shadows and depth. box-shadow, soft shadows, inset, rings and several shadows.
import { code, codeHas, count, makeTopic, mc, MDN, page, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const CARD = '<div class="card">\n  <h2>Tree house</h2>\n  <p>Two beds, one squirrel.</p>\n</div>'

export default makeTopic({
  id: 'shadows',
  title: 'Shadows and depth',
  paragraphs: [
    `A shadow lifts a box off the page. \`box-shadow\` works like the shadow for text that you know: to the right, down, how blurred, and the color:\n\n${code('<style>', '  .card {', '    padding: 16px;', '    box-shadow: 0 4px 12px gray;', '  }', '</style>', '', '<div class="card">I float a little</div>')}`,
    'On a real desk, the light comes from above. So a natural shadow isn\'t moved to the side (`0`), and falls a bit down.',
    'Black or gray at full strength looks dirty. A see-through black is much softer, and fits every background: `0 4px 12px rgb(0 0 0 / 20%)`.',
    '**Depth has a meaning.** The higher something floats, the larger and softer its shadow: a card floats a little, a window in front of everything floats high. Give the same kind of thing the same shadow on the whole page.',
    `There is an optional **fourth** number before the color. It makes the shadow larger or smaller than the box. With no blur at all, that draws a ring around the box:\n\n${code('<style>', '  .ring {', '    width: 80px;', '    padding: 12px;', '    margin: 12px;', '    box-shadow: 0 0 0 4px gold;', '  }', '</style>', '', '<div class="ring">A ring</div>')}`,
    'A shadow takes **no room**. It lies over whatever is around the box, and nothing on the page moves. So leave some margin for it.',
    `The word \`inset\` puts the shadow **inside**. The box then looks pressed in, like a field to write in:\n\n${code('<style>', '  .field {', '    padding: 12px;', '    box-shadow: inset 0 2px 6px rgb(0 0 0 / 30%);', '  }', '</style>', '', '<div class="field">Pressed in</div>')}`,
    'A box can have several shadows, with commas between them. The first one lies on top.',
  ],
  sandboxCode: page('.card {\n  padding: 16px;\n  margin: 20px;\n  border-radius: 12px;\n  box-shadow: 0 4px 12px rgb(0 0 0 / 20%);\n}', CARD),
  sandboxSnippets: [
    snippet('Three heights', page('div {\n  padding: 16px;\n  margin: 28px 16px;\n}\n\n.low {\n  box-shadow: 0 1px 3px rgb(0 0 0 / 30%);\n}\n\n.middle {\n  box-shadow: 0 6px 16px rgb(0 0 0 / 25%);\n}\n\n.high {\n  box-shadow: 0 16px 40px rgb(0 0 0 / 35%);\n}', '<div class="low">On the table</div>\n<div class="middle">In your hand</div>\n<div class="high">High up</div>')),
    snippet('Dirty or soft?', page('div {\n  background-color: white;\n  padding: 16px;\n  margin: 24px;\n}\n\nbody {\n  background-color: lightyellow;\n}\n\n.a {\n  box-shadow: 5px 5px 5px black;\n}\n\n.b {\n  box-shadow: 0 6px 18px rgb(0 0 0 / 15%);\n}', '<div class="a">Dirty</div>\n<div class="b">Soft</div>')),
    snippet('Two rings', page('.target {\n  width: 60px;\n  height: 60px;\n  margin: 40px;\n  border-radius: 50%;\n  background-color: crimson;\n  box-shadow: 0 0 0 10px white, 0 0 0 20px crimson;\n}', '<div class="target"></div>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/box-shadow', 'MDN: box-shadow'),
  challenges: [
    task('easy', 'Lift it up', {
      prompt: 'Give the card a shadow: not to the side, `6px` down, `14px` blurred, in `gray`.',
      starter: page('.card {\n  padding: 16px;\n  margin: 20px;\n}', CARD),
      hint: '`box-shadow: 0 6px 14px gray;`',
      solution: page('.card {\n  padding: 16px;\n  margin: 20px;\n  box-shadow: 0 6px 14px gray;\n}', CARD),
      tests: [['The shadow is right', style('.card', 'box-shadow', '0 6px 14px gray')], ['The padding is the same', style('.card', 'padding', '16px')]],
    }),
    task('easy', 'Softer', {
      prompt: 'This shadow is as hard as stone. Keep the numbers, but take a black with only `20%`.',
      starter: page('.card {\n  padding: 16px;\n  margin: 20px;\n  box-shadow: 0 8px 20px black;\n}', CARD),
      hint: 'See-through black is `rgb(0 0 0 / 20%)`.',
      solution: page('.card {\n  padding: 16px;\n  margin: 20px;\n  box-shadow: 0 8px 20px rgb(0 0 0 / 20%);\n}', CARD),
      tests: [['The shadow is soft', style('.card', 'box-shadow', '0 8px 20px rgb(0 0 0 / 20%)')]],
    }),
    task('easy', 'Pressed in', {
      prompt: 'Turn the shadow around, so that it lies **inside** the field.',
      starter: page('.field {\n  padding: 12px;\n  border-radius: 6px;\n  box-shadow: 0 2px 6px rgb(0 0 0 / 40%);\n}', '<div class="field">Your name</div>'),
      hint: 'One word before the numbers: `inset`.',
      solution: page('.field {\n  padding: 12px;\n  border-radius: 6px;\n  box-shadow: inset 0 2px 6px rgb(0 0 0 / 40%);\n}', '<div class="field">Your name</div>'),
      tests: [['The shadow lies inside', style('.field', 'box-shadow', 'inset 0 2px 6px rgb(0 0 0 / 40%)')]],
    }),
    task('medium', 'A ring', {
      prompt: 'Mark the chosen color with a ring: not moved, not blurred, `5px` larger than the circle, in `black`. Only the class `chosen` gets it.',
      starter: page('.color {\n  display: inline-block;\n  width: 50px;\n  height: 50px;\n  margin: 10px;\n  border-radius: 50%;\n}\n\n.red {\n  background-color: tomato;\n}\n\n.green {\n  background-color: yellowgreen;\n}', '<span class="color red"></span>\n<span class="color green chosen"></span>'),
      hint: 'Four numbers: `0 0 0 5px`. The last one makes the shadow larger.',
      solution: page('.color {\n  display: inline-block;\n  width: 50px;\n  height: 50px;\n  margin: 10px;\n  border-radius: 50%;\n}\n\n.red {\n  background-color: tomato;\n}\n\n.green {\n  background-color: yellowgreen;\n}\n\n.chosen {\n  box-shadow: 0 0 0 5px black;\n}', '<span class="color red"></span>\n<span class="color green chosen"></span>'),
      tests: [['The chosen one has a ring', style('.chosen', 'box-shadow', '0 0 0 5px black')], ['The other one has none', style('.red', 'box-shadow', 'none')], ['The circles are as big as before', style('.color', 'width', '50px')]],
    }),
    task('medium', 'The mouse lifts it', {
      prompt: 'The card has a small shadow. When the mouse is over it, it should float higher: `0 12px 28px` in black with `30%`. The change takes `0.2s`, in both directions.',
      starter: page('.card {\n  padding: 16px;\n  margin: 20px;\n  box-shadow: 0 2px 6px rgb(0 0 0 / 30%);\n}', CARD),
      hint: '`transition: box-shadow 0.2s;` goes into the first rule, and the large shadow into `.card:hover`.',
      solution: page('.card {\n  padding: 16px;\n  margin: 20px;\n  box-shadow: 0 2px 6px rgb(0 0 0 / 30%);\n  transition: box-shadow 0.2s;\n}\n\n.card:hover {\n  box-shadow: 0 12px 28px rgb(0 0 0 / 30%);\n}', CARD),
      tests: [['Normally the shadow is small', style('.card', 'box-shadow', '0 2px 6px rgb(0 0 0 / 30%)')], ['The change takes 0.2 seconds', style('.card', 'transition-duration', '0.2s')], ['The mouse brings a large one', codeHas('\\.card:hover\\s*\\{[^}]*box-shadow\\s*:[^;}]*12px\\s+28px')]],
    }),
    task('medium', 'Only below', {
      prompt: 'A bar at the top of the page often has a thin shadow, only at its lower edge. Give the bar `0 2px 4px` in black with `25%`, a white background, a padding of `12px`, and `20px` of space below it.\n\nThe page itself has no margin.',
      starter: page('', '<div class="bar">Library</div>\n<p>There are 2,140 books here, and one very old cat.</p>'),
      hint: 'Two rules, for `body` and for `.bar`.',
      solution: page('body {\n  margin: 0;\n}\n\n.bar {\n  background-color: white;\n  padding: 12px;\n  margin-bottom: 20px;\n  box-shadow: 0 2px 4px rgb(0 0 0 / 25%);\n}', '<div class="bar">Library</div>\n<p>There are 2,140 books here, and one very old cat.</p>'),
      tests: [['The page has no margin', style('body', 'margin', '0px')], ['The shadow is right', style('.bar', 'box-shadow', '0 2px 4px rgb(0 0 0 / 25%)')], ['The bar is white', style('.bar', 'background-color', 'white')], ['Its padding is 12 pixels', style('.bar', 'padding', '12px')], ['20 pixels below it', style('.bar', 'margin-bottom', '20px')]],
    }),
    task('hard', 'A target', {
      prompt: 'Make a target from **one** element: a circle of `60px` in `crimson`, and around it three rings of `12px` each: `white`, `crimson`, `white`. A margin of `50px` leaves room for them.\n\nThe page is `darkgreen`.',
      starter: page('body {\n  background-color: darkgreen;\n}', '<div class="target"></div>'),
      hint: 'Three shadows with commas. The first lies on top, so it must be the smallest: `0 0 0 12px white, 0 0 0 24px crimson, …`.',
      solution: page('body {\n  background-color: darkgreen;\n}\n\n.target {\n  width: 60px;\n  height: 60px;\n  margin: 50px;\n  background-color: crimson;\n  border-radius: 50%;\n  box-shadow: 0 0 0 12px white, 0 0 0 24px crimson, 0 0 0 36px white;\n}', '<div class="target"></div>'),
      tests: [['It is 60 pixels wide', style('.target', 'width', '60px')], ['And 60 high', style('.target', 'height', '60px')], ['It is a circle', style('.target', 'border-radius', '50%')], ['It is crimson', style('.target', 'background-color', 'crimson')], ['The three rings are right', style('.target', 'box-shadow', '0 0 0 12px white, 0 0 0 24px crimson, 0 0 0 36px white')], ['There is room for them', style('.target', 'margin', '50px')], ['It is only one element', count('body *', 1)]],
    }),
    task('hard', 'Three heights', {
      prompt: 'Give this page a system. Set three variables in `:root`, and use each where it belongs:\n\n- `--low`: `0 1px 3px rgb(0 0 0 / 30%)`, for `.card`\n- `--high`: `0 16px 40px rgb(0 0 0 / 40%)`, for `.window`\n- `--pressed`: `inset 0 2px 5px rgb(0 0 0 / 30%)`, for `.field`',
      starter: page('.card, .window, .field {\n  padding: 14px;\n  margin: 20px;\n}', '<div class="card">Your trips</div>\n<div class="field">Search</div>\n<div class="window">Delete this trip?</div>'),
      hint: 'A whole shadow can be the value of a variable. You use it with `box-shadow: var(--low);`.',
      solution: page(':root {\n  --low: 0 1px 3px rgb(0 0 0 / 30%);\n  --high: 0 16px 40px rgb(0 0 0 / 40%);\n  --pressed: inset 0 2px 5px rgb(0 0 0 / 30%);\n}\n\n.card, .window, .field {\n  padding: 14px;\n  margin: 20px;\n}\n\n.card {\n  box-shadow: var(--low);\n}\n\n.window {\n  box-shadow: var(--high);\n}\n\n.field {\n  box-shadow: var(--pressed);\n}', '<div class="card">Your trips</div>\n<div class="field">Search</div>\n<div class="window">Delete this trip?</div>'),
      tests: [['The card lies low', style('.card', 'box-shadow', '0 1px 3px rgb(0 0 0 / 30%)')], ['The window floats high', style('.window', 'box-shadow', '0 16px 40px rgb(0 0 0 / 40%)')], ['The field is pressed in', style('.field', 'box-shadow', 'inset 0 2px 5px rgb(0 0 0 / 30%)')], ['The card uses its variable', codeHas('box-shadow\\s*:\\s*var\\(\\s*--low')], ['The window, too', codeHas('box-shadow\\s*:\\s*var\\(\\s*--high')], ['The field, too', codeHas('box-shadow\\s*:\\s*var\\(\\s*--pressed')]],
    }),
    task('expert', 'A key', {
      prompt: 'Draw a key of a keyboard that you could almost press:\n\n- `.key`: a box in the line, a padding of `14px 20px`, background `whitesmoke`, corners of `8px`\n- its shadow has two parts: a hard edge below, `0 5px 0 silver`, and under it a soft one, `0 8px 12px` in black with `25%`\n- while it is pressed (`:active`), only the hard edge is left, `0 1px 0 silver`',
      starter: page('', '<p><a class="key" href="#">Enter</a></p>'),
      hint: 'A blur of 0 gives a hard edge. The two parts stand in one `box-shadow`, with a comma.',
      solution: page('.key {\n  display: inline-block;\n  padding: 14px 20px;\n  background-color: whitesmoke;\n  border-radius: 8px;\n  box-shadow: 0 5px 0 silver, 0 8px 12px rgb(0 0 0 / 25%);\n}\n\n.key:active {\n  box-shadow: 0 1px 0 silver;\n}', '<p><a class="key" href="#">Enter</a></p>'),
      tests: [['The key is a box in the line', style('.key', 'display', 'inline-block')], ['Its padding is right', style('.key', 'padding', '14px 20px')], ['Its corners are round', style('.key', 'border-radius', '8px')], ['It is white smoke', style('.key', 'background-color', 'whitesmoke')], ['It has both shadows', style('.key', 'box-shadow', '0 5px 0 silver, 0 8px 12px rgb(0 0 0 / 25%)')], ['Pressed, only a thin edge is left', codeHas('\\.key:active\\s*\\{[^}]*box-shadow\\s*:\\s*0(px)?\\s+1px\\s+0(px)?\\s+silver')], ['It is still a link', text('a.key', 'Enter')]],
    }),
    task('expert', 'Notes on a board', {
      prompt: 'Pin three notes to a board, side by side:\n\n- `.board`: a row with a gap of `14px`, a padding of `20px`, background `peru`, and pressed in with a shadow inside: `0 0 20px` in black with `50%`\n- `.note`: `lemonchiffon`, a padding of `12px`, a shadow of `2px 4px 6px` in black with `35%`\n- the note with the class `new` has a ring as well: `0 0 0 3px crimson`, in front of its normal shadow',
      starter: page('', '<div class="board">\n  <div class="note">Milk</div>\n  <div class="note new">Call Ed</div>\n  <div class="note">Rent!</div>\n</div>'),
      hint: 'The rule for `.new` replaces the shadow, so it must list both: the ring first, and then the normal one again.',
      solution: page('.board {\n  display: flex;\n  gap: 14px;\n  padding: 20px;\n  background-color: peru;\n  box-shadow: inset 0 0 20px rgb(0 0 0 / 50%);\n}\n\n.note {\n  background-color: lemonchiffon;\n  padding: 12px;\n  box-shadow: 2px 4px 6px rgb(0 0 0 / 35%);\n}\n\n.new {\n  box-shadow: 0 0 0 3px crimson, 2px 4px 6px rgb(0 0 0 / 35%);\n}', '<div class="board">\n  <div class="note">Milk</div>\n  <div class="note new">Call Ed</div>\n  <div class="note">Rent!</div>\n</div>'),
      tests: [['The notes stand side by side', row('.note')], ['They are 14 pixels apart', style('.board', 'column-gap', '14px')], ['The board is pressed in', style('.board', 'box-shadow', 'inset 0 0 20px rgb(0 0 0 / 50%)')], ['Its padding is 20 pixels', style('.board', 'padding', '20px')], ['The notes have their shadow', style('.note:not(.new)', 'box-shadow', '2px 4px 6px rgb(0 0 0 / 35%)')], ['They are lemon chiffon', style('.note', 'background-color', 'lemonchiffon')], ['The new one has a ring and a shadow', style('.new', 'box-shadow', '0 0 0 3px crimson, 2px 4px 6px rgb(0 0 0 / 35%)')]],
    }),
  ],
  questions: [
    mc('In `box-shadow: 0 6px 10px gray`, what is `6px`?', ['How far the shadow is moved down', 'How blurred it is', 'How far it is moved to the right', 'How large the box is'], 0, 'To the right, down, blur, color.', shows('<style>p { box-shadow: 0 6px 10px gray; }</style><p>a</p>', style('p', 'box-shadow', 'gray 0px 6px 10px'))),
    mc('Why is a see-through black better than gray?', ['It is softer and fits every background', 'It loads faster', 'Gray shadows are not allowed', 'It makes the box larger'], 0, 'On a colored page, the color can be seen through the shadow.'),
    mc('Something floats very high above the page. What is its shadow like?', ['Large and soft', 'Small and hard', 'It has none', 'White'], 0, 'The further away something is, the more its shadow spreads.'),
    mc('What does `inset` do?', ['It puts the shadow inside the box', 'It makes the shadow lighter', 'It removes the shadow', 'It moves the box in'], 0, 'The box looks pressed in.', shows('<style>p { box-shadow: inset 0 0 5px red; }</style><p>a</p>', style('p', 'box-shadow', 'inset red 0 0 5px'))),
    mc('How much room does a shadow take?', ['None, it lies over what is around the box', 'As much as its blur', 'As much as a border', 'Double the size of the box'], 0, 'Leave a margin, so that you can see it.'),
    mc('What does `box-shadow: 0 0 0 4px gold` look like?', ['A ring around the box', 'A soft yellow light', 'A line below the box', 'Nothing can be seen'], 0, 'It isn\'t moved and isn\'t blurred, only 4 pixels larger than the box.'),
    mc('A box has two shadows. Which one lies on top?', ['The first one', 'The last one', 'The larger one', 'The darker one'], 0, 'So the smallest ring has to come first.'),
    mc('Why shouldn\'t each card have a different shadow?', ['The same kind of thing should lie at the same height', 'The browser allows only one', 'Shadows must be blue', 'It makes the text smaller'], 0, 'Otherwise the page looks restless, and depth means nothing.'),
    qShort('Which property gives a box a shadow?', 'box-shadow', 'For text it is `text-shadow`.'),
  ],
})
