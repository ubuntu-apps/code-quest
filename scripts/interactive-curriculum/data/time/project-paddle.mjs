// Time and movement side quest (hard): Ball and paddle. Frames, bouncing, paddle, bricks, lives, pause.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, logged, makeProject, mc, point, press, qShort, shown, snippet, style, task, text, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const FIELD = '<div id="field">\n  <div id="ball"></div>\n  <div id="paddle"></div>\n</div>\n<button id="step">One step</button>\n<p id="info"></p>'
const CSS = '#field {\n  position: relative;\n  width: 240px;\n  height: 200px;\n  overflow: hidden;\n  background-color: midnightblue;\n}\n\n#ball {\n  position: absolute;\n  width: 10px;\n  height: 10px;\n  border-radius: 50%;\n  background-color: white;\n}\n\n#paddle {\n  position: absolute;\n  top: 190px;\n  width: 60px;\n  height: 10px;\n  background-color: orange;\n}'
const state = (ball, paddle = 90) => `const ball = { ${ball} }\nlet paddle = ${paddle}`
const DRAW = 'function draw() {\n  const element = document.querySelector("#ball")\n  element.style.left = `${ball.x}px`\n  element.style.top = `${ball.y}px`\n  document.querySelector("#paddle").style.left = `${paddle}px`\n}'
const WALLS = 'if (ball.x < 0 || ball.x > 230) {\n    ball.x = Math.max(0, Math.min(230, ball.x))\n    ball.vx = -ball.vx\n  }\n  if (ball.y < 0) {\n    ball.y = 0\n    ball.vy = -ball.vy\n  }'
const MOVE = `function move() {\n  ball.x += ball.vx\n  ball.y += ball.vy\n  ${WALLS}\n}`
const HITS = 'if (ball.y >= 180 && ball.vy > 0 && ball.x + 10 > paddle && ball.x < paddle + 60) {\n    ball.y = 180\n    ball.vy = -ball.vy\n  }'
const STEP = listen('#step', 'move()\ndraw()')
const steps = (many) => clicks('#step', many)
const BRICKS = 'const bricks = []\nfor (let x = 0; x < 4; x += 1) {\n  const element = document.createElement("div")\n  element.classList.add("brick")\n  element.style.left = `${x * 60}px`\n  document.querySelector("#field").append(element)\n  bricks.push({ x: x * 60, y: 0, element })\n}'
const BRICK_CSS = `${CSS}\n\n.brick {\n  position: absolute;\n  top: 0;\n  width: 58px;\n  height: 20px;\n  background-color: crimson;\n}`

export default makeProject('hard', {
  id: 'proj_paddle',
  title: 'Ball and paddle',
  paragraphs: [
    'One of the oldest video games, and still a good one: a ball flies through the field and breaks bricks, and a paddle keeps it from falling out. You build it piece by piece:',
    '- the ball bounces off the walls\n- the paddle follows the mouse and the keys\n- the ball bounces off the paddle\n- bricks that break\n- lives, a start and an end',
    '**Step by step at first.** The button `One step` calls `move()` and `draw()` once. So you can look closely at what happens. In the last challenge, `requestAnimationFrame` does it.',
    '**The measures.** The field is 240 by 200, the ball 10 by 10, and the paddle 60 by 10. So the ball can go from 0 to 230, and touches the paddle at 180.',
    '**Only when it falls.** The ball may only bounce off the paddle if `vy` is above 0. Otherwise it can get stuck on it.',
  ],
  sandboxCode: live(FIELD.replace('<button id="step">One step</button>\n', ''), script(state('x: 20, y: 60, vx: 2, vy: 2'), DRAW, MOVE.replace(/\n}$/, `\n  ${HITS}\n  if (ball.y > 200) {\n    ball.y = 60\n  }\n}`), listen('#field', 'const box = event.currentTarget.getBoundingClientRect()\npaddle = Math.max(0, Math.min(180, event.clientX - box.left - 30))', 'pointermove', 'event'), 'function frame() {\n  move()\n  draw()\n  requestAnimationFrame(frame)\n}', 'requestAnimationFrame(frame)'), CSS),
  sandboxSnippets: [
    snippet('Four bricks', live('<div id="field"></div>', BRICKS, BRICK_CSS)),
  ],
  challenges: [
    task('easy', 'Three walls', {
      prompt: 'Write `move()`: the ball moves by `vx` and `vy`, and bounces off the wall on the left (0), on the right (230) and at the top (0): back to the wall, and turned around. At the bottom, it is open.',
      ...both(FIELD, script(state('x: 200, y: 25, vx: 20, vy: -10'), DRAW, 'function move() {\n  \n}', STEP, 'draw()'), script(state('x: 200, y: 25, vx: 20, vy: -10'), DRAW, MOVE, STEP, 'draw()'), CSS),
      hint: 'First move. Then a question for the left and the right, and one for the top.',
      tests: [['One step', after(steps(1), style('#ball', 'left', '220px'))], ['Off the right wall', after(steps(2), style('#ball', 'left', '230px'))], ['And back', after(steps(3), style('#ball', 'left', '210px'))], ['Off the top', after(steps(3), style('#ball', 'top', '0px'))], ['And down', after(steps(4), style('#ball', 'top', '10px'))], ['Off the left wall', after(steps(14), style('#ball', 'left', '0px'))]],
    }),
    task('medium', 'The paddle', {
      prompt: 'The paddle follows the mouse in the field: its **middle** is under the mouse. And the arrow keys move it by 20 pixels. It always stays in the field, so `paddle` is between 0 and 180.',
      ...both(FIELD, script(state('x: 20, y: 60, vx: 2, vy: 2'), DRAW, 'draw()') + '\n', script(state('x: 20, y: 60, vx: 2, vy: 2'), DRAW, 'function steer(x) {\n  paddle = Math.max(0, Math.min(180, x))\n  draw()\n}', listen('#field', 'const box = event.currentTarget.getBoundingClientRect()\nsteer(event.clientX - box.left - 30)', 'pointermove', 'event'), on('document', 'keydown', 'if (event.key === "ArrowLeft") {\n  steer(paddle - 20)\n} else if (event.key === "ArrowRight") {\n  steer(paddle + 20)\n}', 'event'), 'draw()'), CSS),
      hint: '`event.clientX - box.left` is the place in the field. Half of the paddle, 30, comes off. One function `steer(x)` for both.',
      tests: [['The mouse', after([point(['#field', 130, 50])], style('#paddle', 'left', '100px'))], ['At the left edge', after([point(['#field', 5, 50])], style('#paddle', 'left', '0px'))], ['At the right edge', after([point(['#field', 235, 50])], style('#paddle', 'left', '180px'))], ['To the right', after([press('ArrowRight')], style('#paddle', 'left', '110px'))], ['To the left, but not out', after(Array(6).fill(press('ArrowLeft')), style('#paddle', 'left', '0px'))]],
    }),
    task('medium', 'Bounce off it', {
      prompt: 'If the ball falls (`vy` above 0), has reached 180, and is over the paddle, it bounces: `y` is 180, and `vy` turns around. If the paddle isn\'t there, the ball falls on, and below 200, `#info` says `Lost`.',
      ...both(FIELD, script(state('x: 100, y: 130, vx: 0, vy: 20'), DRAW, MOVE, STEP, on('document', 'keydown', 'if (event.key === "ArrowLeft") {\n  paddle = 0\n}\ndraw()', 'event'), 'draw()'), script(state('x: 100, y: 130, vx: 0, vy: 20'), DRAW, MOVE.replace(/\n}$/, `\n  ${HITS}\n  if (ball.y > 200) {\n    document.querySelector("#info").textContent = "Lost"\n  }\n}`), STEP, on('document', 'keydown', 'if (event.key === "ArrowLeft") {\n  paddle = 0\n}\ndraw()', 'event'), 'draw()'), CSS),
      hint: 'Over the paddle means: `ball.x + 10 > paddle && ball.x < paddle + 60`.',
      tests: [['On the paddle', after(steps(3), style('#ball', 'top', '180px'))], ['Up again', after(steps(4), style('#ball', 'top', '160px'))], ['Not lost', after(steps(6), text('#info', ''))], ['Without a paddle', after([press('ArrowLeft'), ...steps(4)], text('#info', 'Lost'))]],
    }),
    task('hard', 'Bricks', {
      prompt: 'There are four bricks at the top, 60 by 20 each, in the list `bricks`. If the ball touches one, the brick disappears, and the ball turns around from top to bottom (`vy = -vy`). Only one brick per step. When all are gone, `#info` says `You win!`.',
      ...both(FIELD, script(state('x: 25, y: 40, vx: 30, vy: -15'), BRICKS, DRAW, MOVE, STEP, 'draw()'), script(state('x: 25, y: 40, vx: 30, vy: -15'), BRICKS, DRAW, MOVE.replace(/\n}$/, '\n  const hit = bricks.findIndex((brick) => ball.x < brick.x + 60 && ball.x + 10 > brick.x && ball.y < brick.y + 20 && ball.y + 10 > brick.y)\n  if (hit >= 0) {\n    bricks[hit].element.remove()\n    bricks.splice(hit, 1)\n    ball.vy = -ball.vy\n  }\n  if (bricks.length === 0) {\n    document.querySelector("#info").textContent = "You win!"\n  }\n}'), listen('#step', 'move()\nif (ball.y > 40) {\n  ball.y = 40\n  ball.vy = -15\n}\ndraw()'), 'draw()'), BRICK_CSS),
      starter: live(FIELD, script(state('x: 25, y: 40, vx: 30, vy: -15'), BRICKS, DRAW, MOVE, listen('#step', 'move()\nif (ball.y > 40) {\n  ball.y = 40\n  ball.vy = -15\n}\ndraw()'), 'draw()'), BRICK_CSS),
      hint: '`bricks.findIndex((brick) => …)` gives the place of the first one that is touched, or -1. `splice(hit, 1)` takes it out of the list.',
      tests: [['Four bricks', count('.brick', 4)], ['Not touched yet', after(steps(1), count('.brick', 4))], ['The first is gone', after(steps(2), count('.brick', 3))], ['The ball goes down again', after(steps(3), style('#ball', 'top', '25px'))], ['Not won yet', after(steps(2), text('#info', ''))], ['You win', after(steps(60), text('#info', 'You win!'))]],
    }),
    task('hard', 'Where it hits', {
      prompt: 'The game gets interesting if people can aim: `aim(x, paddle)` gives the new `vx`, depending on where the ball hits the paddle. In the middle, 0; at the left end, -6; at the right end, 6; evenly in between, and rounded to whole numbers. `x` is the left edge of the ball, which is 10 wide. The paddle is 60 wide.',
      ...both('<p>Look at the console.</p>', 'function aim(x, paddle) {\n  return 0\n}\n\nconsole.log("middle", aim(115, 90))\nconsole.log("left end", aim(85, 90))\nconsole.log("right end", aim(145, 90))\nconsole.log("a little to the right", aim(130, 90))\nconsole.log("another place", aim(5, 0))', 'function aim(x, paddle) {\n  const middle = paddle + 30\n  return Math.round((x + 5 - middle) / 30 * 6)\n}\n\nconsole.log("middle", aim(115, 90))\nconsole.log("left end", aim(85, 90))\nconsole.log("right end", aim(145, 90))\nconsole.log("a little to the right", aim(130, 90))\nconsole.log("another place", aim(5, 0))'),
      hint: 'The middle of the ball is `x + 5`, and the middle of the paddle `paddle + 30`. How far apart are they? Divided by 30, that is between -1 and 1.',
      tests: [['In the middle', logged('middle 0')], ['At the left end', logged('left end -6')], ['At the right end', logged('right end 6')], ['In between', logged('a little to the right 3')], ['Another paddle', logged('another place -4')]],
    }),
    task('expert', 'The whole game', {
      prompt: 'Now it runs by itself. `#start` starts it with `requestAnimationFrame`. There are 3 lives, in `#lives`.\n\n- if the ball falls out (below 200), a life is gone, and the ball starts again at x 100, y 60, **right away**\n- with 0 lives, the game stops, and `#info` says `Game over`\n- the space bar, `" "`, pauses the game, and `#info` says `Pause`. Another press goes on, and `#info` is empty\n- `#start` is disabled while a game runs. After the end, it starts a new one with 3 lives\n\n`move()`, the walls and the paddle are ready.',
      ...both(FIELD.replace('id="step">One step', 'id="start">Start') + '\n<p>Lives: <b id="lives">3</b></p>', script(`${state('x: 100, y: 60, vx: 0, vy: 5', 0)}\n${find({ startButton: '#start', info: '#info', output: '#lives' })}\nlet lives = 3`, DRAW, MOVE.replace(/\n}$/, `\n  ${HITS}\n}`), 'draw()') + '\n', script(`${state('x: 100, y: 60, vx: 0, vy: 5', 0)}\n${find({ startButton: '#start', info: '#info', output: '#lives' })}\nlet lives = 3\nlet running = false\nlet paused = false`, DRAW, MOVE.replace(/\n}$/, `\n  ${HITS}\n}`), 'function frame() {\n  if (!running || paused) {\n    return\n  }\n  move()\n  if (ball.y > 200) {\n    lives = lives - 1\n    output.textContent = lives\n    ball.x = 100\n    ball.y = 60\n  }\n  draw()\n  if (lives === 0) {\n    running = false\n    info.textContent = "Game over"\n    startButton.disabled = false\n    return\n  }\n  requestAnimationFrame(frame)\n}', on('startButton', 'click', 'lives = 3\noutput.textContent = lives\ninfo.textContent = ""\nrunning = true\npaused = false\nstartButton.disabled = true\nstartButton.blur()\nrequestAnimationFrame(frame)'), on('document', 'keydown', 'if (event.key !== " " || !running) {\n  return\n}\nevent.preventDefault()\npaused = !paused\ninfo.textContent = paused ? "Pause" : ""\nif (!paused) {\n  requestAnimationFrame(frame)\n}', 'event'), 'draw()'), CSS),
      hint: 'Two variables, `running` and `paused`. `frame()` leaves right at the top if the game doesn\'t run, or is paused. Whoever goes on has to ask for a picture again.',
      tests: [['Nothing without Start', after([wait(3000)], text('#lives', '3'))], ['A life is gone', after([click('#start'), wait(700)], text('#lives', '2'))], ['Locked', after([click('#start'), wait(700)], exists('#start[disabled]'))], ['Game over', after([click('#start'), wait(3000)], text('#info', 'Game over'))], ['No lives left', after([click('#start'), wait(3000)], text('#lives', '0'))], ['Pause', after([click('#start'), wait(100), press(' ')], text('#info', 'Pause'))], ['Nothing happens then', after([click('#start'), wait(100), press(' '), wait(5000)], text('#lives', '3'))], ['It goes on', after([click('#start'), wait(100), press(' '), wait(5000), press(' '), wait(700)], text('#lives', '2'))], ['A new game', after([click('#start'), wait(3000), click('#start')], text('#lives', '3'))]],
    }),
  ],
  questions: [
    mc('Why may the ball only bounce off the paddle while it falls?', ['Otherwise it can get stuck on it, and turn around at every step', 'Otherwise it is too fast', 'Because the paddle is at the bottom', 'So that the game gets harder'], 0, 'After the bounce, it still touches the paddle for a moment.'),
    mc('What does `findIndex` give if nothing fits?', ['`-1`', '`null`', '`0`', 'An error'], 0, '0 would be the first one.', gives('[1, 2].findIndex((x) => x > 5)', '-1')),
    mc('What does `bricks.splice(2, 1)` do?', ['It takes out one entry, at place 2', 'It takes out two entries', 'It copies the list', 'It puts a 1 in at place 2'], 0, 'The third brick is gone then.', does('<p></p>', 'const list = ["a", "b", "c", "d"]\nlist.splice(2, 1)\ndocument.querySelector("p").textContent = list.join("")', text('p', 'abd'))),
    mc('The game is paused. What does `frame()` do?', ['It leaves, and doesn\'t ask for a new picture', 'It runs more slowly', 'It deletes the ball', 'It waits with `alert`'], 0, 'Whoever goes on asks for a picture again.'),
    mc('Why is it good to try the game with a button for one step?', ['You see exactly what happens at each step', 'It is faster', 'The ball is larger then', 'Otherwise it doesn\'t work'], 0, 'At 60 pictures per second, nobody sees a mistake.'),
    qShort('The field is 240 wide, and the ball 10. What is the largest `x` that the ball can have?', '230', 'Its right edge is then at 240.'),
  ],
})
