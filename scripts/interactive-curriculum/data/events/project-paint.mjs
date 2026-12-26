// Events side quest (hard): Paint with pixels. Hold and move, colors, eraser, undo per stroke, keys.
import { after, click, clicks, codeHas, count, down, exists, live, makeProject, mc, point, press, qShort, snippet, style, task, text, up } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const SHEET = `<div id="sheet">\n${'  <div class="dot"></div>\n'.repeat(16)}</div>`
const COLORS = '<div id="colors">\n  <button data-color="tomato" class="on">Red</button>\n  <button data-color="gold">Yellow</button>\n  <button data-color="white">Eraser</button>\n</div>'
const CSS = '#sheet {\n  display: grid;\n  grid-template-columns: repeat(4, 40px);\n  touch-action: none;\n}\n\n.dot {\n  height: 40px;\n  background-color: white;\n  border: 1px solid lightgray;\n  box-sizing: border-box;\n}\n\n.on {\n  font-weight: bold;\n}'
const PARTS = `${find({ sheet: '#sheet' })}\nlet color = "tomato"\nlet painting = false`
const PAINT = 'function paint(dot) {\n  if (dot) {\n    dot.style.backgroundColor = color\n  }\n}'
const DOWN = on('sheet', 'pointerdown', 'painting = true\npaint(event.target.closest(".dot"))', 'event')
const OVER = on('sheet', 'pointerover', 'if (painting) {\n  paint(event.target.closest(".dot"))\n}', 'event')
const UP = on('document', 'pointerup', 'painting = false')
const PICK = listen('#colors', 'const button = event.target.closest("[data-color]")\nif (!button) {\n  return\n}\ncolor = button.dataset.color\ndocument.querySelector("#colors .on").classList.remove("on")\nbutton.classList.add("on")', 'click', 'event')
const dot = (n) => `.dot:nth-child(${n})`

export default makeProject('hard', {
  id: 'proj_paint',
  title: 'Paint with pixels',
  paragraphs: [
    'This is a small painting program. The sheet has 16 squares, and each one can have a color:',
    '- a click paints a square\n- hold and move, and you paint a whole line\n- choose a color, or the eraser\n- take the last line back, all at once\n- shortcuts for the colors',
    '**`pointerover`** comes when the pointer moves onto an element, just like `pointerenter`. But it **rises**. So one listener on the sheet hears of all the squares.',
    '**Letting go** can happen anywhere, also beside the sheet. That\'s why `pointerup` is on `document`.',
    '**For fingers,** one more thing is needed: a finger holds on to the element it first touched. `event.target.releasePointerCapture(event.pointerId)` in `pointerdown` sets it free.',
  ],
  sandboxCode: live(`${COLORS}\n${SHEET}`, script(PARTS, PAINT, on('sheet', 'pointerdown', 'event.target.releasePointerCapture(event.pointerId)\npainting = true\npaint(event.target.closest(".dot"))', 'event'), OVER, UP, PICK), CSS),
  sandboxSnippets: [
    snippet('Only with clicks', live(SHEET, script(find({ sheet: '#sheet' }), on('sheet', 'click', 'const dot = event.target.closest(".dot")\nif (dot) {\n  dot.style.backgroundColor = "tomato"\n}', 'event')), CSS)),
  ],
  challenges: [
    task('easy', 'The first dot', {
      prompt: 'As soon as the pointer goes **down** on a square, it gets the color `tomato`. Use one listener on the sheet.',
      ...both(SHEET, `${find({ sheet: '#sheet' })}\n`, script(find({ sheet: '#sheet' }), on('sheet', 'pointerdown', 'const dot = event.target.closest(".dot")\nif (dot) {\n  dot.style.backgroundColor = "tomato"\n}', 'event')), CSS),
      hint: '`event.target.closest(".dot")` is the square, and `style.backgroundColor` its color.',
      tests: [['Square 6', after([down(dot(6))], style(dot(6), 'background-color', 'tomato'))], ['Square 7 is still white', after([down(dot(6))], style(dot(7), 'background-color', 'white'))]],
    }),
    task('medium', 'A whole line', {
      prompt: 'While the pointer is held down, every square it moves over is painted, too. After it lets go, nothing is painted any more.',
      ...both(SHEET, script(PARTS, PAINT, DOWN) + '\n', script(PARTS, PAINT, DOWN, OVER, UP), CSS),
      hint: '`pointerover` on the sheet paints only if `painting` is `true`. `pointerup` on `document` makes it `false`.',
      tests: [['Three in a row', after([down(dot(1)), point(dot(2)), point(dot(3))], style(dot(3), 'background-color', 'tomato'))], ['Then let go', after([down(dot(1)), point(dot(2)), up(dot(2)), point(dot(3))], style(dot(3), 'background-color', 'white'))], ['Not without holding', after([point(dot(5)), point(dot(6))], style(dot(6), 'background-color', 'white'))]],
    }),
    task('medium', 'Colors', {
      prompt: 'A click on a button in `#colors` chooses its color, from `data-color`. The class `on` moves to this button.',
      ...both(`${COLORS}\n${SHEET}`, script(PARTS, PAINT, DOWN, OVER, UP) + '\n', script(PARTS, PAINT, DOWN, OVER, UP, PICK), CSS),
      hint: 'Change the variable `color`. `paint` uses it already.',
      tests: [['Yellow', after([click('[data-color="gold"]'), click(dot(1))], style(dot(1), 'background-color', 'gold'))], ['The button shows it', after([click('[data-color="gold"]')], exists('[data-color="gold"].on'))], ['Only one', after([click('[data-color="gold"]')], count('.on', 1))], ['The eraser', after([click(dot(1)), click('[data-color="white"]'), click(dot(1))], style(dot(1), 'background-color', 'white'))]],
    }),
    task('hard', 'How many are painted?', {
      prompt: '`#info` always says how many squares have a color, such as `3 of 16`. Painting over a square doesn\'t count twice, and the eraser makes the number smaller. So give each square that is painted the class `painted`, and count those.',
      ...both(`${COLORS}\n${SHEET}\n<p id="info">0 of 16</p>`, script(PARTS, PAINT, DOWN, OVER, UP, PICK), script(PARTS, 'function paint(dot) {\n  if (!dot) {\n    return\n  }\n  dot.style.backgroundColor = color\n  dot.classList.toggle("painted", color !== "white")\n  const painted = document.querySelectorAll(".painted").length\n  document.querySelector("#info").textContent = `${painted} of ${sheet.children.length}`\n}', DOWN, OVER, UP, PICK), CSS),
      hint: '`dot.classList.toggle("painted", color !== "white")`, and then `querySelectorAll(".painted").length`.',
      tests: [['Three', after([down(dot(1)), point(dot(2)), point(dot(3))], text('#info', '3 of 16'))], ['Not twice', after([click(dot(1)), click(dot(1))], text('#info', '1 of 16'))], ['The eraser', after([click(dot(1)), click(dot(2)), click('[data-color="white"]'), click(dot(1))], text('#info', '1 of 16'))]],
    }),
    task('hard', 'With keys', {
      prompt: 'The keys `1`, `2` and `3` choose the first, the second and the third color, just like a click on the button. `c` makes the whole sheet white.',
      ...both(`${COLORS}\n${SHEET}`, script(PARTS, PAINT, DOWN, OVER, UP, PICK) + '\n', script(PARTS, PAINT, DOWN, OVER, UP, PICK, on('document', 'keydown', 'const button = document.querySelectorAll("[data-color]")[event.key - 1]\nif (button) {\n  button.click()\n} else if (event.key === "c") {\n  for (const dot of sheet.children) {\n    dot.style.backgroundColor = "white"\n  }\n}', 'event')), CSS),
      hint: '`button.click()` does the same as a real click. `event.key` is a text, but `"2" - 1` is the number 1.',
      tests: [['The 2 is yellow', after([press('2'), click(dot(4))], style(dot(4), 'background-color', 'gold'))], ['The button shows it', after([press('2')], exists('[data-color="gold"].on'))], ['The c cleans up', after([click(dot(4)), click(dot(9)), press('c')], style(dot(9), 'background-color', 'white'))], ['The 9 does nothing', after([press('9'), click(dot(4))], style(dot(4), 'background-color', 'tomato'))]],
    }),
    task('expert', 'Take the line back', {
      prompt: 'The button `#undo` takes back the last **line**: everything that was painted from the moment the pointer went down until it let go. The squares get the colors they had before that. Several clicks go back further. When there is nothing left, it does nothing.',
      ...both(`${COLORS}\n<button id="undo">Undo</button>\n${SHEET}`, script(PARTS, 'const history = []'.replace('history', 'before'), PAINT, DOWN, OVER, UP, PICK) + '\n', script(PARTS, 'const before = []', PAINT, on('sheet', 'pointerdown', 'before.push([...sheet.children].map((dot) => dot.style.backgroundColor))\npainting = true\npaint(event.target.closest(".dot"))', 'event'), OVER, UP, PICK, listen('#undo', 'const colors = before.pop()\nif (!colors) {\n  return\n}\ncolors.forEach((old, i) => {\n  sheet.children[i].style.backgroundColor = old\n})')), CSS),
      hint: 'At `pointerdown`, before you paint, put a list of all 16 colors into `before`: `[...sheet.children].map((dot) => dot.style.backgroundColor)`. `#undo` takes the last list with `pop()`, and gives the colors back.',
      tests: [['The line is gone', after([down(dot(1)), point(dot(2)), up(dot(2)), click('#undo')], style(dot(2), 'background-color', 'white'))], ['All of it', after([down(dot(1)), point(dot(2)), up(dot(2)), click('#undo')], style(dot(1), 'background-color', 'white'))], ['Only the last one', after([click(dot(5)), click(dot(6)), click('#undo')], style(dot(5), 'background-color', 'tomato'))], ['The color from before', after([click(dot(5)), click('[data-color="gold"]'), click(dot(5)), click('#undo')], style(dot(5), 'background-color', 'tomato'))], ['Too often', after([click(dot(5)), ...clicks('#undo', 3)], style(dot(5), 'background-color', 'white'))]],
    }),
  ],
  questions: [
    mc('Why is the listener on the sheet for `pointerover`, and not for `pointerenter`?', ['`pointerover` rises, so the sheet hears of each square', '`pointerenter` only works for a mouse', '`pointerover` comes only once', 'There is no difference'], 0, 'For the sheet, `pointerenter` would only come once, at its edge.'),
    mc('Why is `pointerup` on `document`?', ['The pointer may be beside the sheet when it lets go', 'The sheet has no events', 'It is shorter', 'So that it comes twice'], 0, 'Otherwise the program would go on painting when the pointer comes back.'),
    mc('What does `button.click()` do in a script?', ['The same as if somebody had clicked on the button', 'It waits for a click', 'It adds a listener', 'It asks whether there was a click'], 0, 'All its listeners run.', does('<button>a</button><p>0</p>', 'const button = document.querySelector("button")\nbutton.addEventListener("click", () => {\n  document.querySelector("p").textContent = "1"\n})\nbutton.click()', text('p', '1'))),
    mc('What is `"3" - 1` in JavaScript?', ['The number 2', 'The text `"31"`', 'An error', '`NaN`'], 0, 'With a minus, it makes a number of the text. With a plus, it would glue them together.', does('<p></p>', 'document.querySelector("p").textContent = "3" - 1', text('p', '2'))),
    mc('What does `before.pop()` give if the list is empty?', ['`undefined`', '`0`', 'An empty list', 'An error'], 0, 'So ask before you use it.', does('<p></p>', 'document.querySelector("p").textContent = String([].pop())', text('p', 'undefined'))),
    qShort('Which event tells the program that the line is finished? Write only its name.', ['pointerup', 'mouseup'], 'Then `painting` is `false` again.'),
  ],
})
