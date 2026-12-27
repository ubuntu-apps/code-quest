// Events side quest (medium): Through the maze. Arrow keys, walls, buttons for phones, steps, and the exit.
import { after, click, clicks, codeHas, count, exists, live, makeProject, mc, press, qShort, snippet, style, task, text } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

// 5 columns and 4 rows; # is a wall, S the start, E the exit.
const PLAN = ['S.#..', '#....', '..#.#', '#...E']
const CELLS = PLAN.join('').split('').map((sign) => `  <div class="${{ '#': 'cell wall', E: 'cell exit' }[sign] ?? 'cell'}"></div>`).join('\n')
const MAZE = `<div id="maze">\n${CELLS}\n</div>\n<p>Steps: <span id="steps">0</span></p>\n<p id="info"></p>`
const CSS = '#maze {\n  display: grid;\n  grid-template-columns: repeat(5, 40px);\n}\n\n.cell {\n  height: 40px;\n  background-color: beige;\n}\n\n.wall {\n  background-color: darkslategray;\n}\n\n.exit {\n  background-color: gold;\n}\n\n.me {\n  background-color: tomato;\n}'
const TOP = 'const cells = document.querySelectorAll(".cell")\nlet column = 0\nlet row = 0'
const DRAW = 'function draw() {\n  document.querySelector(".me")?.classList.remove("me")\n  cells[row * 5 + column].classList.add("me")\n}'
const FREE = 'function isFree(c, r) {\n  if (c < 0 || c > 4 || r < 0 || r > 3) {\n    return false\n  }\n  return !cells[r * 5 + c].classList.contains("wall")\n}'
const GO = 'function go(right, down) {\n  if (isFree(column + right, row + down)) {\n    column += right\n    row += down\n    draw()\n  }\n}'
const KEYS = on('document', 'keydown', 'if (event.key === "ArrowRight") go(1, 0)\nif (event.key === "ArrowLeft") go(-1, 0)\nif (event.key === "ArrowDown") go(0, 1)\nif (event.key === "ArrowUp") go(0, -1)', 'event')
const PAD = '<div id="pad">\n  <button data-go="0,-1" aria-label="Up">↑</button>\n  <button data-go="-1,0" aria-label="Left">←</button>\n  <button data-go="1,0" aria-label="Right">→</button>\n  <button data-go="0,1" aria-label="Down">↓</button>\n</div>'
const walk = (ways) => [...ways].map((way) => press({ r: 'ArrowRight', l: 'ArrowLeft', d: 'ArrowDown', u: 'ArrowUp' }[way]))
const WAY_OUT = 'rdddrrr'
const at = (column, row) => `.cell.me:nth-child(${row * 5 + column + 1})`

export default makeProject('medium', {
  id: 'proj_maze',
  title: 'Through the maze',
  paragraphs: [
    'A maze is a grid of squares, and some of them are walls. The red one is you. Build the game:',
    '- the arrow keys move you, one square at a time\n- nobody walks through walls, or out of the maze\n- buttons do the same for people on a phone\n- it counts your steps, and notices when you are out',
    '**Column and row.** Two numbers say where you are. The squares themselves are in one long list, five in each row. So the square in column `c` and row `r` is number `r * 5 + c`.',
    '**First ask, then go.** `isFree(c, r)` looks at the square **before** you step on it. That way there is never a wrong place to correct.',
  ],
  sandboxCode: live(MAZE, script(TOP, DRAW, FREE, GO, KEYS, 'draw()'), CSS),
  sandboxSnippets: [
    snippet('No walls yet', live(MAZE, script(TOP, DRAW, on('document', 'keydown', 'if (event.key === "ArrowRight" && column < 4) {\n  column = column + 1\n  draw()\n}', 'event'), 'draw()'), CSS)),
  ],
  challenges: [
    task('easy', 'Here you are', {
      prompt: 'Write the function `draw()`: it takes the class `me` away from the old square, and gives it to the one in `column` and `row`. It is already called at the end.',
      ...both(MAZE, script(TOP, 'function draw() {\n  \n}', 'draw()'), script(TOP, DRAW, 'draw()'), CSS),
      hint: 'The square is `cells[row * 5 + column]`. At the start, no square has the class yet, so use `?.`.',
      tests: [['You are at the start', exists(at(0, 0))], ['Only once', count('.me', 1)], ['It works for every place', codeHas('row \\* 5|5 \\* row')]],
    }),
    task('medium', 'Walk', {
      prompt: 'The four arrow keys change `column` or `row` by 1, and then call `draw()`. There are no walls and no edges yet. The way goes one to the right and one down.',
      ...both(MAZE, script(TOP, DRAW, 'draw()') + '\n', script(TOP, DRAW, 'draw()', on('document', 'keydown', 'if (event.key === "ArrowRight") column += 1\nif (event.key === "ArrowLeft") column -= 1\nif (event.key === "ArrowDown") row += 1\nif (event.key === "ArrowUp") row -= 1\ndraw()', 'event')), CSS),
      hint: 'Left and right change the column, up and down the row. Down is `row += 1`.',
      tests: [['One to the right', after(walk('r'), exists(at(1, 0)))], ['Then down', after(walk('rd'), exists(at(1, 1)))], ['There and back', after(walk('rdul'), exists(at(0, 0)))], ['Only one square is red', after(walk('rd'), count('.me', 1))]],
    }),
    task('medium', 'Is it free?', {
      prompt: 'Write `isFree(c, r)`. It gives `false` if the place is outside of the maze (columns 0 to 4, rows 0 to 3), or if there is a wall. Otherwise it gives `true`. The rest is done.',
      ...both(MAZE, script(TOP, DRAW, 'function isFree(c, r) {\n  return true\n}', GO, KEYS, 'draw()'), script(TOP, DRAW, FREE, GO, KEYS, 'draw()'), CSS),
      hint: 'First ask for the edges, because outside of them, there is no square to look at. Then `classList.contains("wall")`.',
      tests: [['The wall below', after(walk('d'), exists(at(0, 0)))], ['Not out on the left', after(walk('l'), exists(at(0, 0)))], ['Not out at the top', after(walk('u'), exists(at(0, 0)))], ['The second wall', after(walk('rr'), exists(at(1, 0)))], ['A free way', after(walk('rdrr'), exists(at(3, 1)))]],
    }),
    task('hard', 'For phones', {
      prompt: 'The four buttons do the same as the arrow keys. Each has a note such as `data-go="1,0"`: one to the right, and none down. One listener on `#pad` is enough.',
      ...both(`${MAZE}\n${PAD}`, script(TOP, DRAW, FREE, GO, KEYS, 'draw()') + '\n', script(TOP, DRAW, FREE, GO, KEYS, 'draw()', listen('#pad', 'const button = event.target.closest("[data-go]")\nif (button) {\n  const [right, down] = button.dataset.go.split(",").map(Number)\n  go(right, down)\n}', 'click', 'event')), CSS),
      hint: '`"1,0".split(",")` gives the list `["1", "0"]`, and `.map(Number)` makes numbers of it.',
      tests: [['Right', after([click('[data-go="1,0"]')], exists(at(1, 0)))], ['Then down', after([click('[data-go="1,0"]'), click('[data-go="0,1"]')], exists(at(1, 1)))], ['Walls stay walls', after([click('[data-go="0,1"]')], exists(at(0, 0)))], ['Keys and buttons together', after([...walk('rd'), click('[data-go="-1,0"]'), click('[data-go="0,-1"]')], exists(at(1, 0)))]],
    }),
    task('hard', 'Out!', {
      prompt: '`#steps` counts the steps, but not the ones into a wall. On the golden square, `#info` says `Out in 7 steps!` (with the right number), and after that, nobody moves any more.',
      ...both(MAZE, `${script(`${TOP}\nlet steps = 0`, DRAW, FREE, GO, KEYS, 'draw()')}`, script(`${TOP}\nlet steps = 0`, DRAW, FREE, 'function go(right, down) {\n  if (cells[row * 5 + column].classList.contains("exit") || !isFree(column + right, row + down)) {\n    return\n  }\n  column += right\n  row += down\n  draw()\n  steps += 1\n  document.querySelector("#steps").textContent = steps\n  if (cells[row * 5 + column].classList.contains("exit")) {\n    document.querySelector("#info").textContent = `Out in ${steps} steps!`\n  }\n}', KEYS, 'draw()'), CSS),
      hint: 'Everything happens in `go`. Count where you really move. Then ask whether the square has the class `exit`.',
      tests: [['Two steps', after(walk('rd'), text('#steps', '2'))], ['Walls don\'t count', after(walk('dlru'), text('#steps', '1'))], ['Out', after(walk(WAY_OUT), text('#info', 'Out in 7 steps!'))], ['Then it is over', after(walk(`${WAY_OUT}l`), text('#steps', '7'))]],
    }),
    task('expert', 'Back again', {
      prompt: 'Now with a way back. Keep the places where you have been in a list, `path`.\n\n- the button `#undo` goes one step back, but not further than the start\n- the squares where you have been have the class `trail` (the start, too, but not the one you are on)\n- after a step back, the square you left isn\'t part of the trail any more, unless you had been there before\n- `#steps` shows how long the path is, without the start',
      ...both(`${MAZE}\n<button id="undo">Back</button>`, script('const cells = document.querySelectorAll(".cell")\nconst path = [[0, 0]]', FREE) + '\n', script('const cells = document.querySelectorAll(".cell")\nconst path = [[0, 0]]', FREE, 'function draw() {\n  for (const cell of cells) {\n    cell.classList.remove("me", "trail")\n  }\n  for (const [column, row] of path) {\n    cells[row * 5 + column].classList.add("trail")\n  }\n  const [column, row] = path[path.length - 1]\n  const here = cells[row * 5 + column]\n  here.classList.remove("trail")\n  here.classList.add("me")\n  document.querySelector("#steps").textContent = path.length - 1\n}', 'function go(right, down) {\n  const [column, row] = path[path.length - 1]\n  if (isFree(column + right, row + down)) {\n    path.push([column + right, row + down])\n    draw()\n  }\n}', KEYS, listen('#undo', 'if (path.length > 1) {\n  path.pop()\n  draw()\n}'), 'draw()'), `${CSS}\n\n.trail {\n  background-color: mistyrose;\n}`),
      hint: 'You are always at the last place in the list. A step is a `push`, a step back is a `pop`. `draw()` cleans up all the squares, and then paints them anew from the list.',
      tests: [['You are at the start', exists(at(0, 0))], ['Two steps', after(walk('rd'), exists(at(1, 1)))], ['A trail of two', after(walk('rd'), count('.trail', 2))], ['One back', after([...walk('rd'), click('#undo')], exists(at(1, 0)))], ['The trail is shorter', after([...walk('rd'), click('#undo')], count('.trail', 1))], ['The number fits', after([...walk('rdr'), click('#undo')], text('#steps', '2'))], ['Not before the start', after(clicks('#undo', 2), exists(at(0, 0)))]],
    }),
  ],
  questions: [
    mc('Five squares are in each row. Which number does the square in column 2, row 3 have?', ['17', '13', '6', '11'], 0, '`3 * 5 + 2`. We count from 0.', does('<p></p>', 'document.querySelector("p").textContent = 3 * 5 + 2', text('p', '17'))),
    mc('Why does `isFree` ask for the edges first?', ['Outside of them, there is no square to look at', 'Because edges are the most common', 'Walls are never at the edge', 'It doesn\'t matter'], 0, '`cells[-1]` is `undefined`, and that has no `classList`.'),
    mc('Which key makes `row` smaller?', ['`ArrowUp`', '`ArrowDown`', '`ArrowLeft`', '`ArrowRight`'], 0, 'Row 0 is at the top.'),
    mc('What does `"0,-1".split(",").map(Number)` give?', ['The list `[0, -1]`', 'The number `-1`', 'The text `"0"`', 'An empty list'], 0, 'First two texts, then two numbers.', does('<p></p>', 'const [a, b] = "0,-1".split(",").map(Number)\ndocument.querySelector("p").textContent = a + b', text('p', '-1'))),
    mc('Why are there buttons as well as arrow keys?', ['A phone has no arrow keys', 'Buttons are faster', 'Keys only work once', 'So that the page is longer'], 0, 'And with a keyboard, the buttons aren\'t needed. Both ways call the same function.'),
    qShort('What is `event.key` for the arrow that points down?', ['ArrowDown', '"ArrowDown"'], 'It makes `row` bigger.'),
  ],
})
