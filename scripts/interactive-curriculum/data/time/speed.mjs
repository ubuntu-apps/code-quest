// Time and movement: It has speed. Place and speed, walls, gravity, friction, following, wrapping.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, style, task, text, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const FIELD = '<div id="field">\n  <div id="ball"></div>\n</div>\n<button id="step">One step</button>'
const CSS = '#field {\n  position: relative;\n  width: 200px;\n  height: 120px;\n  border: 2px solid black;\n}\n\n#ball {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 20px;\n  height: 20px;\n  border-radius: 50%;\n  background-color: tomato;\n}'
const BALL = find({ ball: '#ball' })
const DRAW = 'function draw() {\n  ball.style.left = `${x}px`\n  ball.style.top = `${y}px`\n}'
const STEP = listen('#step', 'move()\ndraw()')
const steps = (many) => clicks('#step', many)

export default makeTopic({
  id: 'speed',
  title: 'It has speed',
  paragraphs: [
    'A ball in a game has a **place**, `x` and `y`, and a **speed**, `vx` and `vy`. For each step, the place changes by the speed:',
    code('x = x + vx', 'y = y + vy'),
    '**The direction is in the sign.** `vx = 3` goes to the right, `vx = -3` to the left. On a screen, `y` grows **downwards**: `vy = 3` falls.',
    '**Bouncing off a wall** means turning the speed around: `vx = -vx`. Also put the ball back to the wall. Otherwise it may get stuck in there, and turn around at each step.',
    code('if (x > 180) {', '  x = 180', '  vx = -vx', '}'),
    '**Gravity** changes the speed, and not the place: `vy = vy + 1` at each step. So it falls faster and faster.',
    '**Friction** makes everything a little slower: `vx = vx * 0.9`.',
    '**Separate the two:** `move()` only reckons, and `draw()` only shows. Then you can try out your rules step by step, as with the button here. Later, `requestAnimationFrame` calls both, again and again.',
    '**The field is 200 wide, the ball 20.** So its left edge can go up to 180.',
  ],
  sandboxCode: live(FIELD, script(`${BALL}\nlet x = 0\nlet y = 0\nlet vx = 2\nlet vy = 1.5`, 'function move() {\n  x = x + vx\n  y = y + vy\n  if (x < 0 || x > 180) {\n    vx = -vx\n  }\n  if (y < 0 || y > 100) {\n    vy = -vy\n  }\n}', DRAW, 'function frame() {\n  move()\n  draw()\n  requestAnimationFrame(frame)\n}', 'requestAnimationFrame(frame)'), CSS),
  sandboxSnippets: [
    snippet('Gravity', live(FIELD, script(`${BALL}\nlet x = 0\nlet y = 0\nlet vx = 1\nlet vy = 0`, 'function move() {\n  vy = vy + 0.2\n  x = Math.min(180, x + vx)\n  y = y + vy\n  if (y > 100) {\n    y = 100\n    vy = -vy * 0.8\n  }\n}', DRAW, 'function frame() {\n  move()\n  draw()\n  requestAnimationFrame(frame)\n}', 'requestAnimationFrame(frame)'), CSS)),
  ],
  readMore: MDN('Games/Tutorials/2D_Breakout_game_pure_JavaScript/Move_the_ball', 'MDN: Move the ball'),
  challenges: [
    task('easy', 'One step', {
      prompt: 'Write `move()`: at each step, the ball goes 5 pixels to the right and 2 down. Use `vx` and `vy`.',
      ...both(FIELD, script(`${BALL}\nlet x = 0\nlet y = 0\nconst vx = 5\nconst vy = 2`, 'function move() {\n  \n}', DRAW, STEP), script(`${BALL}\nlet x = 0\nlet y = 0\nconst vx = 5\nconst vy = 2`, 'function move() {\n  x = x + vx\n  y = y + vy\n}', DRAW, STEP), CSS),
      hint: 'Two lines: `x = x + vx`, and the same for `y`.',
      tests: [['One step', after(steps(1), style('#ball', 'left', '5px'))], ['Down as well', after(steps(3), style('#ball', 'top', '6px'))], ['Ten steps', after(steps(10), style('#ball', 'left', '50px'))]],
    }),
    task('easy', 'The wrong way', {
      prompt: 'The ball starts on the right, and should go up and to the left. Only change the two numbers for the speed: 4 to the left and 3 up at each step.',
      ...both(FIELD, script(`${BALL}\nlet x = 180\nlet y = 100\nconst vx = 4\nconst vy = 3`, 'function move() {\n  x = x + vx\n  y = y + vy\n}', DRAW, STEP), script(`${BALL}\nlet x = 180\nlet y = 100\nconst vx = -4\nconst vy = -3`, 'function move() {\n  x = x + vx\n  y = y + vy\n}', DRAW, STEP), CSS),
      hint: 'Left and up are negative.',
      tests: [['To the left', after(steps(5), style('#ball', 'left', '160px'))], ['Up', after(steps(5), style('#ball', 'top', '85px'))]],
    }),
    task('easy', 'Around the world', {
      prompt: 'If the ball leaves on the right (`x` above 200), it comes in again on the left, at -20. So it disappears completely first.',
      ...both(FIELD, script(`${BALL}\nlet x = 160\nconst y = 50\nconst vx = 15`, 'function move() {\n  x = x + vx\n}', DRAW, STEP), script(`${BALL}\nlet x = 160\nconst y = 50\nconst vx = 15`, 'function move() {\n  x = x + vx\n  if (x > 200) {\n    x = -20\n  }\n}', DRAW, STEP), `${CSS}\n\n#field {\n  overflow: hidden;\n}`),
      hint: 'After the step, ask: `if (x > 200)`.',
      tests: [['Still there', after(steps(2), style('#ball', 'left', '190px'))], ['From the left', after(steps(3), style('#ball', 'left', '-20px'))], ['And on', after(steps(4), style('#ball', 'left', '-5px'))]],
    }),
    task('medium', 'Bounce', {
      prompt: 'The ball bounces off the walls on the left and on the right. If it is beyond 180, put it at 180, and turn the speed around. The same at 0.',
      ...both(FIELD, script(`${BALL}\nlet x = 0\nconst y = 50\nlet vx = 50`, 'function move() {\n  x = x + vx\n}', DRAW, STEP), script(`${BALL}\nlet x = 0\nconst y = 50\nlet vx = 50`, 'function move() {\n  x = x + vx\n  if (x > 180) {\n    x = 180\n    vx = -vx\n  }\n  if (x < 0) {\n    x = 0\n    vx = -vx\n  }\n}', DRAW, STEP), CSS),
      hint: 'Two questions, one for each wall. `vx = -vx` turns it around.',
      tests: [['Before the wall', after(steps(3), style('#ball', 'left', '150px'))], ['At the wall', after(steps(4), style('#ball', 'left', '180px'))], ['Back', after(steps(5), style('#ball', 'left', '130px'))], ['At the left wall', after(steps(8), style('#ball', 'left', '0px'))], ['And to the right again', after(steps(9), style('#ball', 'left', '50px'))]],
    }),
    task('medium', 'It falls', {
      prompt: 'Gravity: at each step, first the speed `vy` grows by 2, and then the ball moves. On the floor (100), it stays lying: `y` is 100, and `vy` is 0.',
      ...both(FIELD, script(`${BALL}\nconst x = 90\nlet y = 0\nlet vy = 0`, 'function move() {\n  \n}', DRAW, STEP), script(`${BALL}\nconst x = 90\nlet y = 0\nlet vy = 0`, 'function move() {\n  vy = vy + 2\n  y = y + vy\n  if (y > 100) {\n    y = 100\n    vy = 0\n  }\n}', DRAW, STEP), CSS),
      hint: '`vy = vy + 2`, then `y = y + vy`. Then the question for the floor.',
      tests: [['Slow at first', after(steps(1), style('#ball', 'top', '2px'))], ['Faster and faster', after(steps(4), style('#ball', 'top', '20px'))], ['On the floor', after(steps(12), style('#ball', 'top', '100px'))], ['It stays there', after(steps(20), style('#ball', 'top', '100px'))]],
    }),
    task('medium', 'It rolls to a stop', {
      prompt: 'At each step, the ball moves, and then loses half of its speed. If the speed is below 1, it is 0. `#speed` shows it.',
      ...both(`${FIELD}\n<p>Speed: <b id="speed">64</b></p>`, script(`${BALL}\nlet x = 0\nconst y = 50\nlet vx = 64`, 'function move() {\n  x = x + vx\n}', DRAW, listen('#step', 'move()\ndraw()\ndocument.querySelector("#speed").textContent = vx')), script(`${BALL}\nlet x = 0\nconst y = 50\nlet vx = 64`, 'function move() {\n  x = x + vx\n  vx = vx / 2\n  if (vx < 1) {\n    vx = 0\n  }\n}', DRAW, listen('#step', 'move()\ndraw()\ndocument.querySelector("#speed").textContent = vx')), CSS),
      hint: '`vx = vx / 2`, after the move.',
      tests: [['The first step', after(steps(1), style('#ball', 'left', '64px'))], ['The second is shorter', after(steps(2), style('#ball', 'left', '96px'))], ['Half of the speed', after(steps(2), text('#speed', '16'))], ['It stops', after(steps(9), text('#speed', '0'))], ['It stays there', after(steps(12), style('#ball', 'left', '127px'))]],
    }),
    task('hard', 'Lower and lower', {
      prompt: 'The ball falls, and bounces: at each step, `vy` grows by 10, and then it moves. If it is beyond the floor (100), it is put at 100, and its speed turns around and is halved, rounded down: `Math.floor(vy / 2)`. The page now runs by itself, one step every 100 milliseconds.',
      ...both('<div id="field">\n  <div id="ball"></div>\n</div>\n<p>Speed: <b id="speed">0</b></p>', script(`${BALL}\nconst x = 90\nlet y = 0\nlet vy = 0`, 'function move() {\n  \n}', DRAW, 'setInterval(() => {\n  move()\n  draw()\n  document.querySelector("#speed").textContent = vy\n}, 100)'), script(`${BALL}\nconst x = 90\nlet y = 0\nlet vy = 0`, 'function move() {\n  vy = vy + 10\n  y = y + vy\n  if (y > 100) {\n    y = 100\n    vy = -Math.floor(vy / 2)\n  }\n}', DRAW, 'setInterval(() => {\n  move()\n  draw()\n  document.querySelector("#speed").textContent = vy\n}, 100)'), CSS),
      hint: 'As with gravity. On the floor: `vy = -Math.floor(vy / 2)`.',
      tests: [['It falls', after([wait(350)], style('#ball', 'top', '60px'))], ['It hits the floor', after([wait(550)], style('#ball', 'top', '100px'))], ['It goes up', after([wait(550)], text('#speed', '-25'))], ['In the air', after([wait(650)], style('#ball', 'top', '85px'))], ['Lower than before', after([wait(750)], style('#ball', 'top', '80px'))]],
    }),
    task('hard', 'The follower', {
      prompt: 'The ball follows the place that was clicked last. At each step, it goes a **tenth** of the way that is left. So it is fast at first, and slow at the end. The goal is in `goalX`; the buttons set it.',
      ...both('<div id="field">\n  <div id="ball"></div>\n</div>\n<button id="left">Left</button>\n<button id="right">Right</button>\n<button id="step">One step</button>', script(`${BALL}\nlet x = 0\nconst y = 50\nlet goalX = 0`, 'function move() {\n  \n}', DRAW, listen('#left', 'goalX = 0'), listen('#right', 'goalX = 180'), STEP), script(`${BALL}\nlet x = 0\nconst y = 50\nlet goalX = 0`, 'function move() {\n  x = x + (goalX - x) / 10\n}', DRAW, listen('#left', 'goalX = 0'), listen('#right', 'goalX = 180'), STEP), CSS),
      hint: 'The way that is left is `goalX - x`. If the goal is on the left, it is negative by itself.',
      tests: [['A tenth', after([click('#right'), ...steps(1)], style('#ball', 'left', '18px'))], ['Then a little less', after([click('#right'), ...steps(2)], style('#ball', 'left', '34.2px'))], ['Without a goal, it stays', after(steps(3), style('#ball', 'left', '0px'))], ['And back', after([click('#right'), ...steps(1), click('#left'), ...steps(1)], style('#ball', 'left', '16.2px'))]],
    }),
    task('expert', 'Many balls', {
      prompt: 'Not one ball, but as many as you like: `balls` is a list of objects. For each, make a `div` with the class `ball` in `#field`. Each step moves all of them, and all bounce off all four walls (0 to 180 and 0 to 100), as before: back to the wall, and turned around. `#add` adds one at 0/0 with the speed 10/10.',
      ...both('<div id="field"></div>\n<button id="step">One step</button>\n<button id="add">One more</button>', 'const field = document.querySelector("#field")\nconst balls = []\n\nfunction add(x, y, vx, vy) {\n  \n}\n\nadd(170, 50, 20, 0)\nadd(50, 90, 0, 20)\n', script('const field = document.querySelector("#field")\nconst balls = []', 'function add(x, y, vx, vy) {\n  const element = document.createElement("div")\n  element.classList.add("ball")\n  field.append(element)\n  balls.push({ x, y, vx, vy, element })\n}', 'function move(ball) {\n  ball.x += ball.vx\n  ball.y += ball.vy\n  if (ball.x < 0 || ball.x > 180) {\n    ball.x = Math.max(0, Math.min(180, ball.x))\n    ball.vx = -ball.vx\n  }\n  if (ball.y < 0 || ball.y > 100) {\n    ball.y = Math.max(0, Math.min(100, ball.y))\n    ball.vy = -ball.vy\n  }\n}', 'function draw() {\n  for (const ball of balls) {\n    ball.element.style.left = `${ball.x}px`\n    ball.element.style.top = `${ball.y}px`\n  }\n}', 'add(170, 50, 20, 0)\nadd(50, 90, 0, 20)\ndraw()', listen('#step', 'balls.forEach(move)\ndraw()'), listen('#add', 'add(0, 0, 10, 10)\ndraw()')), CSS.replace('#ball', '.ball')),
      hint: 'Keep the element in the object as well: `balls.push({ x, y, vx, vy, element })`. `move(ball)` reckons with `ball.x` and so on.',
      tests: [['Two at the start', count('#field .ball', 2)], ['In their places', style('.ball:nth-child(1)', 'left', '170px')], ['Off the right wall', after(steps(1), style('.ball:nth-child(1)', 'left', '180px'))], ['And back', after(steps(2), style('.ball:nth-child(1)', 'left', '160px'))], ['Off the floor', after(steps(2), style('.ball:nth-child(2)', 'top', '80px'))], ['One more', after([click('#add'), ...steps(3)], style('.ball:nth-child(3)', 'left', '30px'))]],
    }),
    task('expert', 'The jump', {
      prompt: 'Write the whole page: a `#field` (200 by 120) with a `#hero` in it (20 by 20, `position: absolute`), and the buttons `#jump` and `#step`.\n\n- the hero stands on the floor: `top` is 100px\n- `#jump` gives it the speed -15, but only if it stands on the floor. Nobody jumps in the air\n- each step: first it moves by its speed, and then the speed grows by 5\n- on the floor, it stops, and can jump again',
      hint: 'With -15, it is at 85, 75, 70, 70, 75, 85, and 100 again. Below the floor means: `y >= 100` after the move.',
      solution: live('<div id="field">\n  <div id="hero"></div>\n</div>\n<button id="jump">Jump</button>\n<button id="step">One step</button>', script(`${find({ hero: '#hero' })}\nlet y = 100\nlet vy = 0`, 'function draw() {\n  hero.style.top = `${y}px`\n}', listen('#jump', 'if (y === 100 && vy === 0) {\n  vy = -15\n}'), listen('#step', 'y = y + vy\nvy = vy + 5\nif (y >= 100) {\n  y = 100\n  vy = 0\n}\ndraw()'), 'draw()'), '#field {\n  position: relative;\n  width: 200px;\n  height: 120px;\n  border: 2px solid black;\n}\n\n#hero {\n  position: absolute;\n  left: 20px;\n  width: 20px;\n  height: 20px;\n  background-color: teal;\n}'),
      tests: [['On the floor', style('#hero', 'top', '100px')], ['It stays there', after(steps(3), style('#hero', 'top', '100px'))], ['Up', after([click('#jump'), ...steps(1)], style('#hero', 'top', '85px'))], ['At the top', after([click('#jump'), ...steps(3)], style('#hero', 'top', '70px'))], ['Not in the air', after([click('#jump'), ...steps(3), click('#jump'), ...steps(1)], style('#hero', 'top', '70px'))], ['Down again', after([click('#jump'), ...steps(9)], style('#hero', 'top', '100px'))], ['And once more', after([click('#jump'), ...steps(9), click('#jump'), ...steps(1)], style('#hero', 'top', '85px'))]],
    }),
  ],
  questions: [
    mc('`vx` is -5. Where does the ball go?', ['To the left', 'To the right', 'Up', 'Down'], 0, 'Negative is left, or up for `vy`.'),
    mc('On a screen, `y` gets larger. Where does it go?', ['Down', 'Up', 'To the right', 'Backwards'], 0, 'The 0 is at the top.'),
    mc('How does a ball bounce off a wall?', ['Its speed turns around', 'Its place is 0 again', 'It gets a new color', 'Its speed is 0'], 0, '`vx = -vx`'),
    mc('Why do you also put it back to the wall?', ['Otherwise it can get stuck in there', 'It looks nicer', 'Because of the colors', 'Otherwise it is too fast'], 0, 'Still beyond the wall, it would turn around again and again.'),
    mc('What does gravity change at each step?', ['The speed', 'Only the place', 'The size', 'The floor'], 0, 'That\'s why things fall faster and faster.'),
    mc('`vx = vx * 0.9` at each step. What happens?', ['The ball gets slower and slower', 'The ball gets faster', 'It turns around', 'It stops at once'], 0, 'That\'s friction.'),
    mc('The field is 300 wide, and the ball 30. What is the largest `x` for its left edge?', ['270', '300', '330', '30'], 0, 'The width of the ball has to fit in as well.'),
    mc('Why are `move()` and `draw()` two functions?', ['One reckons, the other shows, and you can test each by itself', 'A function can only have one line', 'Because of the speed limit', 'Browsers ask for it'], 0, 'That keeps games easy to understand.'),
    qShort('`x` is 10 and `vx` is 4. Where is `x` after 5 steps?', '30', '10, and 5 times 4 more.'),
  ],
})
