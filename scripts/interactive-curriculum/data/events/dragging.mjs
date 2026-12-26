// Events: Grab and drag. pointerdown, pointermove, pointerup, setPointerCapture, touch-action.
import { after, attribute, click, code, codeHas, count, down, exists, live, makeTopic, mc, MDN, point, qShort, snippet, style, task, text, up } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const FIELD = '<div id="field">\n  <div id="dot"></div>\n</div>\n<p id="info">Drag the dot</p>'
const FIELD_CSS = '#field {\n  position: relative;\n  width: 200px;\n  height: 100px;\n  background-color: lightgreen;\n}\n\n#dot {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 20px;\n  height: 20px;\n  background-color: crimson;\n  touch-action: none;\n}'
const PARTS = find({ field: '#field', dot: '#dot', info: '#info' })
const GRAB = on('dot', 'pointerdown', 'dragging = true\ndot.setPointerCapture(event.pointerId)', 'event')
const MOVE_BODY = 'if (!dragging) {\n  return\n}\nconst box = field.getBoundingClientRect()\ndot.style.left = `${event.clientX - box.left - 10}px`\ndot.style.top = `${event.clientY - box.top - 10}px`'
const MOVE = on('dot', 'pointermove', MOVE_BODY, 'event')
const DROP = on('dot', 'pointerup', 'dragging = false')
const DRAG = script(`${PARTS}\nlet dragging = false`, GRAB, MOVE, DROP)
const BUTTON = '<button id="talk">Hold to talk</button>\n<p id="state">Quiet</p>'
const SLIDER = '<div id="bar">\n  <div id="knob"></div>\n</div>\n<p id="info">0</p>'
const SLIDER_CSS = '#bar {\n  position: relative;\n  width: 200px;\n  height: 20px;\n  background-color: lightgray;\n}\n\n#knob {\n  position: absolute;\n  left: 0;\n  width: 20px;\n  height: 20px;\n  background-color: navy;\n  touch-action: none;\n}'
const SLIDE = script(`${find({ bar: '#bar', knob: '#knob', info: '#info' })}\nlet dragging = false`, on('knob', 'pointerdown', 'dragging = true\nknob.setPointerCapture(event.pointerId)', 'event'), on('knob', 'pointermove', 'if (!dragging) {\n  return\n}\nconst x = event.clientX - bar.getBoundingClientRect().left - 10\nconst left = Math.max(0, Math.min(180, x))\nknob.style.left = `${left}px`\ninfo.textContent = Math.round(left / 180 * 100)', 'event'), on('knob', 'pointerup', 'dragging = false'))

export default makeTopic({
  id: 'dragging',
  title: 'Grab and drag',
  paragraphs: [
    'A click has two halves: `pointerdown`, when the button or the finger goes down, and `pointerup`, when it lets go. With a `pointermove` in between, you can drag things:',
    code(...script(`let dragging = false`, GRAB, MOVE, DROP).split('\n')),
    '**Remember it.** `pointermove` also comes when nobody holds the dot. So a variable, `dragging`, remembers whether it has been grabbed.',
    '**Don\'t lose it.** A fast mouse is quicker than the dot, and slips off it. With `dot.setPointerCapture(event.pointerId)`, all moves go to the dot until the pointer lets go, wherever it is.',
    '**On a phone,** a finger that moves also scrolls the page. `touch-action: none` in the CSS of the dot tells the browser not to.',
    '**In the middle.** The dot is 20 pixels wide, so half of it, 10, is subtracted. Then the pointer holds it in its middle.',
    '**Not only dragging.** Sometimes you just need the two halves: to talk as long as somebody holds a button, for example.',
    '**Another way, too.** Not everybody can drag. So offer buttons or keys that do the same. For a slider, `<input type="range">` can do all that already.',
  ],
  sandboxCode: live(FIELD, DRAG, FIELD_CSS),
  sandboxSnippets: [
    snippet('Hold to talk', live(BUTTON, script(find({ talk: '#talk', state: '#state' }), on('talk', 'pointerdown', 'state.textContent = "Talking …"'), on('talk', 'pointerup', 'state.textContent = "Quiet"')))),
    snippet('Your own slider', live(SLIDER, SLIDE, SLIDER_CSS)),
  ],
  readMore: MDN('Web/API/Element/setPointerCapture', 'MDN: setPointerCapture'),
  challenges: [
    task('easy', 'Hold to talk', {
      prompt: 'As long as somebody holds the button, `#state` says `Talking`. When it is let go, it says `Quiet`.',
      ...both(BUTTON, `${find({ talk: '#talk', state: '#state' })}\n`, script(find({ talk: '#talk', state: '#state' }), on('talk', 'pointerdown', 'state.textContent = "Talking"'), on('talk', 'pointerup', 'state.textContent = "Quiet"'))),
      hint: '`pointerdown` and `pointerup`, one listener for each.',
      tests: [['Held', after([down('#talk')], text('#state', 'Talking'))], ['Let go', after([down('#talk'), up('#talk')], text('#state', 'Quiet'))], ['Quiet at first', text('#state', 'Quiet')]],
    }),
    task('easy', 'Look, it is held', {
      prompt: 'While the box is held, it has the class `held`, so that it has a shadow. After that, the class is gone.',
      ...both('<div id="box">Lift me</div>', `${find({ box: '#box' })}\n`, script(find({ box: '#box' }), on('box', 'pointerdown', 'box.classList.add("held")'), on('box', 'pointerup', 'box.classList.remove("held")')), '#box {\n  width: 100px;\n  padding: 20px;\n  background-color: khaki;\n}\n\n.held {\n  box-shadow: 0 8px 16px gray;\n}'),
      hint: 'Add the class at `pointerdown`, and remove it at `pointerup`.',
      tests: [['Held', after([down('#box')], exists('#box.held'))], ['Let go', after([down('#box'), up('#box')], count('.held', 0))]],
    }),
    task('easy', 'It never stops', {
      prompt: 'This dot can be dragged, but it never lets go. Add what is missing.',
      ...both(FIELD, script(`${PARTS}\nlet dragging = false`, GRAB, MOVE) + '\n', DRAG, FIELD_CSS),
      hint: 'At `pointerup`, `dragging` has to be `false` again.',
      tests: [['It follows', after([down('#dot', 10, 10), point('#field', 60, 40)], style('#dot', 'left', '50px'))], ['Then it stays', after([down('#dot', 10, 10), point('#field', 60, 40), up('#field', 60, 40), point('#dot', 15, 15)], style('#dot', 'left', '50px'))]],
    }),
    task('medium', 'Drag the dot', {
      prompt: 'Grabbing and letting go already work. Write what happens in between: while `dragging` is `true`, the dot follows the pointer with its middle. It is 20 pixels wide and high.',
      ...both(FIELD, script(`${PARTS}\nlet dragging = false`, GRAB, DROP) + '\n', script(`${PARTS}\nlet dragging = false`, GRAB, DROP, MOVE), FIELD_CSS),
      hint: 'In `pointermove`: leave at once if nobody is dragging. Otherwise work out the place in the field, minus 10.',
      tests: [['It follows', after([down('#dot', 10, 10), point('#field', 110, 60)], style('#dot', 'left', '100px'))], ['Down, too', after([down('#dot', 10, 10), point('#field', 110, 60)], style('#dot', 'top', '50px'))], ['It goes on and on', after([down('#dot', 10, 10), point('#field', 110, 60), point('#field', 40, 30)], style('#dot', 'left', '30px'))], ['Not without holding it', after([point('#dot', 15, 15), point('#dot', 18, 12)], style('#dot', 'left', '0px'))]],
    }),
    task('medium', 'How far?', {
      prompt: 'Somebody holds the field, moves the pointer, and lets go. Then `#info` says how far it went to the right, such as `80 pixels`. To the left, the number is negative.',
      ...both('<div id="field"></div>\n<p id="info"></p>', `${find({ field: '#field', info: '#info' })}\nlet start = 0\n`, script(`${find({ field: '#field', info: '#info' })}\nlet start = 0`, on('field', 'pointerdown', 'start = event.clientX\nfield.setPointerCapture(event.pointerId)', 'event'), on('field', 'pointerup', 'info.textContent = `${Math.round(event.clientX - start)} pixels`', 'event')), '#field {\n  width: 200px;\n  height: 80px;\n  background-color: lightblue;\n  touch-action: none;\n}'),
      hint: 'Remember `event.clientX` at `pointerdown`, and subtract it at `pointerup`. Here you don\'t need the box of the field.',
      tests: [['To the right', after([down('#field', 20, 30), up('#field', 100, 30)], text('#info', '80 pixels'))], ['To the left', after([down('#field', 90, 30), up('#field', 40, 30)], text('#info', '-50 pixels'))]],
    }),
    task('medium', 'Swipe to the next picture', {
      prompt: 'Swipe over the picture: more than 50 pixels to the left shows the next one, and more than 50 to the right the one before. A shorter way does nothing. After the last picture comes the first, and the other way round.',
      ...both('<div id="frame">\n  <img id="photo" src="beach.svg" alt="A holiday picture" width="200" draggable="false">\n</div>', 'const pictures = ["beach.svg", "mountain.svg", "cat.svg"]\nlet at = 0\nlet start = 0\n\nfunction show(number) {\n  at = (number + pictures.length) % pictures.length\n  document.querySelector("#photo").src = pictures[at]\n}\n\nconst frame = document.querySelector("#frame")\n', script('const pictures = ["beach.svg", "mountain.svg", "cat.svg"]\nlet at = 0\nlet start = 0', 'function show(number) {\n  at = (number + pictures.length) % pictures.length\n  document.querySelector("#photo").src = pictures[at]\n}', 'const frame = document.querySelector("#frame")', on('frame', 'pointerdown', 'start = event.clientX\nframe.setPointerCapture(event.pointerId)', 'event'), on('frame', 'pointerup', 'const way = event.clientX - start\nif (way < -50) {\n  show(at + 1)\n} else if (way > 50) {\n  show(at - 1)\n}', 'event')), '#frame {\n  width: 200px;\n  touch-action: none;\n}'),
      hint: 'Work out the way at `pointerup`, as in the last challenge. Less than −50 calls `show(at + 1)`.',
      tests: [['Swipe to the left', after([down('#frame', 150, 40), up('#frame', 50, 40)], attribute('#photo', 'src', 'mountain.svg'))], ['Swipe to the right', after([down('#frame', 50, 40), up('#frame', 150, 40)], attribute('#photo', 'src', 'cat.svg'))], ['Too short', after([down('#frame', 50, 40), up('#frame', 80, 40)], attribute('#photo', 'src', 'beach.svg'))]],
    }),
    task('hard', 'Your own slider', {
      prompt: 'Drag the knob along the bar. It only moves to the side, and stays between 0 and 180 pixels. `#info` shows how far it is, from `0` to `100`, rounded.',
      ...both(SLIDER, `${find({ bar: '#bar', knob: '#knob', info: '#info' })}\nlet dragging = false\n`, SLIDE, SLIDER_CSS),
      hint: '`left` is `Math.max(0, Math.min(180, x))`, where `x` is the place in the bar minus 10. The number is `left / 180 * 100`.',
      tests: [['In the middle', after([down('#knob', 10, 10), point('#bar', 100, 10)], text('#info', '50'))], ['The knob is there', after([down('#knob', 10, 10), point('#bar', 100, 10)], style('#knob', 'left', '90px'))], ['Not beyond the end', after([down('#knob', 10, 10), point('#bar', 260, 10)], text('#info', '100'))], ['Not before the start', after([down('#knob', 10, 10), point('#bar', 100, 10), point('#bar', -30, 10)], style('#knob', 'left', '0px'))], ['Then it stays', after([down('#knob', 10, 10), point('#bar', 100, 10), up('#bar', 100, 10), point('#knob', 3, 3)], text('#info', '50'))]],
    }),
    task('hard', 'Where you grab it', {
      prompt: 'This dot is large, and it jumps with its corner to the pointer as soon as you move. Change it so that it hangs where it was grabbed: remember at `pointerdown` how far the pointer is from the left and the top edge of the dot, and subtract that instead of nothing.',
      ...both('<div id="field">\n  <div id="card">Card</div>\n</div>', script(`${find({ field: '#field', card: '#card' })}\nlet dragging = false`, on('card', 'pointerdown', 'dragging = true\ncard.setPointerCapture(event.pointerId)', 'event'), on('card', 'pointermove', 'if (!dragging) {\n  return\n}\nconst box = field.getBoundingClientRect()\ncard.style.left = `${event.clientX - box.left}px`\ncard.style.top = `${event.clientY - box.top}px`', 'event'), on('card', 'pointerup', 'dragging = false')), script(`${find({ field: '#field', card: '#card' })}\nlet dragging = false\nlet dx = 0\nlet dy = 0`, on('card', 'pointerdown', 'const box = card.getBoundingClientRect()\ndx = event.clientX - box.left\ndy = event.clientY - box.top\ndragging = true\ncard.setPointerCapture(event.pointerId)', 'event'), on('card', 'pointermove', 'if (!dragging) {\n  return\n}\nconst box = field.getBoundingClientRect()\ncard.style.left = `${event.clientX - box.left - dx}px`\ncard.style.top = `${event.clientY - box.top - dy}px`', 'event'), on('card', 'pointerup', 'dragging = false')), '#field {\n  position: relative;\n  width: 250px;\n  height: 150px;\n  background-color: seagreen;\n}\n\n#card {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 60px;\n  height: 80px;\n  background-color: white;\n  touch-action: none;\n}'),
      hint: 'Two variables, `dx` and `dy`, outside of the functions. At `pointerdown`, ask for the box of the **card**.',
      tests: [['Grabbed near the corner', after([down('#card', 5, 5), point('#field', 105, 45)], style('#card', 'left', '100px'))], ['Grabbed further in', after([down('#card', 50, 70), point('#field', 150, 100)], style('#card', 'left', '100px'))], ['From the top, too', after([down('#card', 50, 70), point('#field', 150, 100)], style('#card', 'top', '30px'))]],
    }),
    task('expert', 'Into the basket', {
      prompt: 'Drag the apple. If it is let go over the basket, `#info` says `Thank you!`, and the apple is hidden. Everywhere else, it goes back to its place (`left` and `top` are `0px`).',
      ...both('<div id="field">\n  <div id="apple">🍎</div>\n  <div id="basket">Basket</div>\n</div>\n<p id="info"></p>', script(`${find({ field: '#field', apple: '#apple', basket: '#basket', info: '#info' })}\nlet dragging = false`, on('apple', 'pointerdown', 'dragging = true\napple.setPointerCapture(event.pointerId)', 'event'), on('apple', 'pointermove', 'if (dragging) {\n  const box = field.getBoundingClientRect()\n  apple.style.left = `${event.clientX - box.left - 15}px`\n  apple.style.top = `${event.clientY - box.top - 15}px`\n}', 'event')) + '\n', script(`${find({ field: '#field', apple: '#apple', basket: '#basket', info: '#info' })}\nlet dragging = false`, on('apple', 'pointerdown', 'dragging = true\napple.setPointerCapture(event.pointerId)', 'event'), on('apple', 'pointermove', 'if (dragging) {\n  const box = field.getBoundingClientRect()\n  apple.style.left = `${event.clientX - box.left - 15}px`\n  apple.style.top = `${event.clientY - box.top - 15}px`\n}', 'event'), on('apple', 'pointerup', 'dragging = false\nconst box = basket.getBoundingClientRect()\nconst inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom\nif (inside) {\n  apple.hidden = true\n  info.textContent = "Thank you!"\n} else {\n  apple.style.left = "0px"\n  apple.style.top = "0px"\n}', 'event')), '#field {\n  position: relative;\n  width: 250px;\n  height: 150px;\n  background-color: lightgreen;\n}\n\n#apple {\n  position: absolute;\n  left: 0;\n  top: 0;\n  font-size: 24px;\n  touch-action: none;\n}\n\n#basket {\n  position: absolute;\n  left: 150px;\n  top: 70px;\n  width: 80px;\n  height: 60px;\n  background-color: tan;\n}'),
      hint: 'The box of the basket also has `right` and `bottom`. The pointer is inside if it is between `left` and `right`, and between `top` and `bottom`.',
      tests: [['In the basket', after([down('#apple', 10, 10), point('#field', 180, 100), up('#field', 180, 100)], text('#info', 'Thank you!'))], ['The apple is gone', after([down('#apple', 10, 10), point('#field', 180, 100), up('#field', 180, 100)], exists('#apple[hidden]'))], ['Beside it, it goes back', after([down('#apple', 10, 10), point('#field', 100, 100), up('#field', 100, 100)], style('#apple', 'left', '0px'))], ['Above it doesn\'t count', after([down('#apple', 10, 10), point('#field', 180, 30), up('#field', 180, 30)], text('#info', ''))]],
    }),
    task('expert', 'Press for a long time', {
      prompt: 'Write the whole page: a button `#delete`, and a paragraph `#info` that says `Safe`. So that nobody deletes something by mistake, the button has to be held for two whole seconds:\n\n- after two seconds, `#info` says `Deleted`\n- while it is held, it says `Hold on`\n- if it is let go too early, it says `Safe` again, and nothing is deleted later either',
      hint: '`pointerdown` starts a `setTimeout` of 2,000 milliseconds, and `pointerup` stops it with `clearTimeout`. After it is deleted, letting go must not change the text.',
      solution: live('<button id="delete">Delete</button>\n<p id="info">Safe</p>', script(`${find({ button: '#delete', info: '#info' })}\nlet clock`, on('button', 'pointerdown', 'info.textContent = "Hold on"\nclock = setTimeout(() => {\n  info.textContent = "Deleted"\n}, 2000)'), on('button', 'pointerup', 'clearTimeout(clock)\nif (info.textContent === "Hold on") {\n  info.textContent = "Safe"\n}'))),
      tests: [['Safe at first', text('#info', 'Safe')], ['While it is held', after([down('#delete'), { wait: 1000 }], text('#info', 'Hold on'))], ['After two seconds', after([down('#delete'), { wait: 2100 }], text('#info', 'Deleted'))], ['It stays deleted', after([down('#delete'), { wait: 2100 }, up('#delete')], text('#info', 'Deleted'))], ['Too early', after([down('#delete'), { wait: 1000 }, up('#delete'), { wait: 3000 }], text('#info', 'Safe'))]],
    }),
  ],
  questions: [
    mc('Which two events are the halves of a click?', ['`pointerdown` and `pointerup`', '`pointerenter` and `pointerleave`', '`click` and `dblclick`', '`focus` and `blur`'], 0, 'First down, then up. After that comes `click`.'),
    mc('Why does the script need a variable such as `dragging`?', ['`pointermove` also comes when nothing is held', 'Otherwise `pointermove` never comes', 'The browser asks for it', 'To count the moves'], 0, 'Without it, the dot would follow every mouse that comes by.'),
    mc('What does `dot.setPointerCapture(event.pointerId)` do?', ['The dot gets all the moves until the pointer lets go', 'It hides the pointer', 'It makes a photo of the dot', 'It moves the dot to the pointer'], 0, 'Even if the pointer slips off the dot.'),
    mc('A finger drags the dot, but the whole page scrolls. What helps?', ['`touch-action: none` in the CSS', '`overflow: scroll` in the CSS', '`dblclick`', 'A larger dot'], 0, 'It tells the browser that your script looks after the finger.'),
    mc('In which order do they come when somebody drags?', ['`pointerdown`, `pointermove`, `pointerup`', '`pointermove`, `pointerup`, `pointerdown`', '`pointerup`, `pointerdown`, `pointermove`', 'All at the same time'], 0, 'And `pointermove` comes many times.'),
    mc('A dot is 30 pixels wide. How much do you subtract, so that the pointer holds its middle?', ['15', '30', '60', '3'], 0, 'Half of its width.'),
    mc('Why should there be another way than dragging?', ['Not everybody can drag', 'Dragging is forbidden on phones', 'Browsers only allow it once', 'It makes the page shorter'], 0, 'A keyboard can\'t drag, for example. Buttons help.'),
    mc('You need a simple slider for the volume. What is the best way?', ['`<input type="range">`', 'A dot and three listeners', 'Eleven buttons', 'A picture of a slider'], 0, 'It works with a mouse, a finger and the keyboard, without a script.'),
    qShort('Which event comes when a finger or the mouse button lets go? Write only its name.', ['pointerup', 'mouseup'], 'Its partner is `pointerdown`.'),
  ],
})
