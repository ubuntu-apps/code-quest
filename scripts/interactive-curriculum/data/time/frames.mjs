// Time and movement: Picture by picture. requestAnimationFrame, time instead of steps, stopping, easing, counting up.
import { after, click, clicks, code, codeHas, count, down, exists, live, logged, makeTopic, mc, MDN, qShort, snippet, style, task, text, up, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const BALL = '<button id="go">Go</button>\n<div id="ball"></div>'
const CSS = '#ball {\n  width: 40px;\n  height: 40px;\n  margin-top: 10px;\n  border-radius: 50%;\n  background-color: tomato;\n}'
const PARTS = find({ ball: '#ball' })
const FRAME = 'function frame(now) {\n  const part = Math.min(1, (now - start) / 1000)\n  ball.style.translate = `${part * 200}px`\n  if (part < 1) {\n    requestAnimationFrame(frame)\n  }\n}'
const GO = listen('#go', 'start = performance.now()\nrequestAnimationFrame(frame)')

const FILM = 'async function show() {\n  await animate(1000, (part) => {\n    ball.style.translate = `${part * 200}px`\n  })\n  await animate(500, (part) => {\n    ball.style.scale = 1 + part\n  })\n  info.textContent = "Ready"\n}'

export default makeTopic({
  id: 'frames',
  title: 'Picture by picture',
  paragraphs: [
    'A film is made of single pictures, and so is everything that moves on a screen: mostly 60 per second. `requestAnimationFrame` calls your function right before the next picture. It asks for **one** picture, so the function asks for the next one itself:',
    code(...FRAME.split('\n')),
    '**The time comes with it.** `now` is the time of this picture in milliseconds, as with `performance.now()`.',
    '**Go by the time, not by the pictures.** Some screens show 60 pictures per second, others 120. Whoever moves 2 pixels per picture is twice as fast there. So ask: which **part** of the time is over? From 0 at the start to 1 at the end.',
    '**`Math.min(1, …)`** makes sure that it ends exactly at the goal, even if the last picture comes too late.',
    '**From a to b:** `a + (b - a) * part`. That works for places, sizes and numbers.',
    '**Stopping.** Just don\'t ask for the next picture. Or `cancelAnimationFrame(id)`.',
    '**When is a transition enough?** Nearly always, if it goes from A to B. You need frames when your script has to decide something on the way, as in games.',
  ],
  sandboxCode: live(BALL, script(`${PARTS}\nlet start = 0`, FRAME, GO), CSS),
  sandboxSnippets: [
    snippet('How many pictures per second?', live('<p id="info"></p>', 'let many = 0\nconst start = performance.now()\n\nfunction frame(now) {\n  many = many + 1\n  if (now - start < 1000) {\n    requestAnimationFrame(frame)\n  } else {\n    document.querySelector("#info").textContent = `${many} pictures in a second`\n  }\n}\n\nrequestAnimationFrame(frame)')),
    snippet('Slow at the end', live(BALL, script(`${PARTS}\nlet start = 0`, FRAME.replace('part * 200', '(1 - (1 - part) ** 3) * 200'), GO), CSS)),
  ],
  readMore: MDN('Web/API/Window/requestAnimationFrame', 'MDN: requestAnimationFrame'),
  challenges: [
    task('easy', 'Only one picture', {
      prompt: 'The ball moves a tiny bit, and stops. The function has to ask for the next picture, as long as `part` is below 1.',
      ...both(BALL, script(`${PARTS}\nlet start = 0`, 'function frame(now) {\n  const part = Math.min(1, (now - start) / 1000)\n  ball.style.translate = `${part * 200}px`\n}', GO), script(`${PARTS}\nlet start = 0`, FRAME, GO), CSS),
      hint: '`if (part < 1) { requestAnimationFrame(frame) }`, at the end of the function.',
      tests: [['At the goal', after([click('#go'), wait(1100)], style('#ball', 'translate', '200px'))], ['It stays there', after([click('#go'), wait(5000)], style('#ball', 'translate', '200px'))], ['It takes a while', after([click('#go'), wait(500)], count('#ball[style*="200px"]', 0))]],
    }),
    task('easy', 'Too far', {
      prompt: 'This ball doesn\'t stop at 200 pixels, but rolls on forever. Repair it with `Math.min`, and stop asking for pictures at the end.',
      ...both(BALL, script(`${PARTS}\nlet start = 0`, 'function frame(now) {\n  const part = (now - start) / 1000\n  ball.style.translate = `${part * 200}px`\n  requestAnimationFrame(frame)\n}', GO), script(`${PARTS}\nlet start = 0`, FRAME, GO), CSS),
      hint: '`Math.min(1, …)` is never more than 1.',
      tests: [['Exactly 200', after([click('#go'), wait(3000)], style('#ball', 'translate', '200px'))], ['It is on its way', after([click('#go'), wait(300)], exists('#ball[style*="translate"]'))], ['It stops asking', codeHas('if\\s*\\(')]],
    }),
    task('easy', 'Somewhere between', {
      prompt: 'Write the function `between(a, b, part)`: with 0 it gives `a`, with 1 `b`, and with 0.5 the middle. The console shows some of them.',
      ...both('<p>Look at the console.</p>', 'function between(a, b, part) {\n  return a\n}\n\nconsole.log(between(100, 200, 0.5))\nconsole.log(between(100, 200, 1))\nconsole.log(between(50, 10, 0.25))', 'function between(a, b, part) {\n  return a + (b - a) * part\n}\n\nconsole.log(between(100, 200, 0.5))\nconsole.log(between(100, 200, 1))\nconsole.log(between(50, 10, 0.25))'),
      hint: 'Start at `a`, and go a part of the way `b - a`.',
      tests: [['The middle', logged('150')], ['The end', logged('200')], ['Backwards', logged('40')]],
    }),
    task('medium', 'Counting up', {
      prompt: 'The number runs from 0 to 5000 in 2 seconds, always as a whole number. At the end, it is exactly 5000.',
      ...both('<p id="number">0</p>\n<p>happy customers</p>', 'const number = document.querySelector("#number")\nconst start = performance.now()\n', 'const number = document.querySelector("#number")\nconst start = performance.now()\n\nfunction frame(now) {\n  const part = Math.min(1, (now - start) / 2000)\n  number.textContent = Math.round(part * 5000)\n  if (part < 1) {\n    requestAnimationFrame(frame)\n  }\n}\n\nrequestAnimationFrame(frame)'),
      hint: '`Math.round(part * 5000)`, and the time is 2000.',
      tests: [['At the end', after([wait(2100)], text('#number', '5000'))], ['It has started', after([wait(500)], exists('#number:not(:empty)'))], ['Picture by picture', codeHas('requestAnimationFrame')]],
    }),
    task('medium', 'There and back', {
      prompt: 'Each click on `#go` sends the ball to the other side: from 0 to 200 pixels, and at the next click from 200 to 0. It always takes a second.',
      ...both(BALL, script(`${PARTS}\nlet start = 0\nlet from = 200\nlet to = 0`, 'function frame(now) {\n  const part = Math.min(1, (now - start) / 1000)\n  \n  if (part < 1) {\n    requestAnimationFrame(frame)\n  }\n}'), script(`${PARTS}\nlet start = 0\nlet from = 200\nlet to = 0`, 'function frame(now) {\n  const part = Math.min(1, (now - start) / 1000)\n  ball.style.translate = `${from + (to - from) * part}px`\n  if (part < 1) {\n    requestAnimationFrame(frame)\n  }\n}', listen('#go', '[from, to] = [to, from]\nstart = performance.now()\nrequestAnimationFrame(frame)')), CSS),
      hint: 'Swap both at the click: `[from, to] = [to, from]`. The place is `from + (to - from) * part`.',
      tests: [['There', after([click('#go'), wait(1100)], style('#ball', 'translate', '200px'))], ['And back', after([click('#go'), wait(1100), click('#go'), wait(1100)], style('#ball', 'translate', '0px'))], ['And there', after([click('#go'), wait(1100), click('#go'), wait(1100), click('#go'), wait(1100)], style('#ball', 'translate', '200px'))]],
    }),
    task('medium', 'Every screen alike', {
      prompt: 'This bar grows by 1% per picture. On a fast screen, it is done twice as early. Change it: it should always take 5 seconds, whatever the screen can do. At the end, `#info` says `Done`.',
      ...both('<div id="fill"></div>\n<p id="info"></p>', 'const fill = document.querySelector("#fill")\nlet percent = 0\n\nfunction frame() {\n  percent = percent + 1\n  fill.style.width = `${percent}%`\n  if (percent < 100) {\n    requestAnimationFrame(frame)\n  } else {\n    document.querySelector("#info").textContent = "Done"\n  }\n}\n\nrequestAnimationFrame(frame)', 'const fill = document.querySelector("#fill")\nconst start = performance.now()\n\nfunction frame(now) {\n  const percent = Math.min(100, (now - start) / 5000 * 100)\n  fill.style.width = `${percent}%`\n  if (percent < 100) {\n    requestAnimationFrame(frame)\n  } else {\n    document.querySelector("#info").textContent = "Done"\n  }\n}\n\nrequestAnimationFrame(frame)', '#fill {\n  width: 0;\n  height: 16px;\n  background-color: seagreen;\n}'),
      hint: 'Remember the start. `(now - start) / 5000` is the part of the time that is over.',
      tests: [['Not done after 4 seconds', after([wait(4000)], text('#info', ''))], ['Done after 5', after([wait(5100)], text('#info', 'Done'))], ['The full width', after([wait(5100)], style('#fill', 'width', '100%'))]],
    }),
    task('hard', 'Slow at the end', {
      prompt: 'Things look more real if they don\'t stop suddenly. Write `ease(part)`: it gives `1 - (1 - part)³`. For 0 it is still 0, for 1 it is 1, but in the middle, it is much further already. Use it for the ball, too.',
      ...both(BALL, script(`${PARTS}\nlet start = 0`, 'function ease(part) {\n  return part\n}\n\nconsole.log(ease(0), ease(0.5), ease(1))', FRAME, GO), script(`${PARTS}\nlet start = 0`, 'function ease(part) {\n  return 1 - (1 - part) ** 3\n}\n\nconsole.log(ease(0), ease(0.5), ease(1))', FRAME.replace('part * 200', 'ease(part) * 200'), GO), CSS),
      hint: '`x ** 3` is x times x times x. In `frame`, put `ease(part)` where `part` was multiplied.',
      tests: [['The function', logged('0 0.875 1')], ['The ball uses it', codeHas('ease\\(\\s*part\\s*\\)\\s*\\*|\\*\\s*ease\\(\\s*part')], ['It still arrives', after([click('#go'), wait(1100)], style('#ball', 'translate', '200px'))]],
    }),
    task('hard', 'As long as you hold it', {
      prompt: 'While somebody holds `#fill-it`, the glass fills up: from 0 to 100% in 2 seconds. Whoever lets go sooner has to start from 0 again. When it is full, `#info` says `Full!`, and it stays full.',
      ...both('<button id="fill-it">Hold me</button>\n<div id="glass"></div>\n<p id="info"></p>', `${find({ button: '#fill-it', glass: '#glass', info: '#info' })}\nlet start = 0\nlet next\n`, script(`${find({ button: '#fill-it', glass: '#glass', info: '#info' })}\nlet start = 0\nlet next`, 'function frame(now) {\n  const part = Math.min(1, (now - start) / 2000)\n  glass.style.width = `${part * 100}%`\n  if (part < 1) {\n    next = requestAnimationFrame(frame)\n  } else {\n    info.textContent = "Full!"\n  }\n}', on('button', 'pointerdown', 'if (info.textContent === "") {\n  start = performance.now()\n  next = requestAnimationFrame(frame)\n}'), on('document', 'pointerup', 'cancelAnimationFrame(next)\nif (info.textContent === "") {\n  glass.style.width = "0%"\n}')), '#glass {\n  width: 0;\n  height: 30px;\n  background-color: deepskyblue;\n}'),
      hint: 'Keep what `requestAnimationFrame` gives you, and call `cancelAnimationFrame(next)` on `pointerup`.',
      tests: [['Full', after([down('#fill-it'), wait(2100)], text('#info', 'Full!'))], ['It stays full', after([down('#fill-it'), wait(2100), up('#fill-it'), wait(500)], style('#glass', 'width', '100%'))], ['Let go too soon', after([down('#fill-it'), wait(1000), up('#fill-it'), wait(3000)], style('#glass', 'width', '0%'))], ['Not full then', after([down('#fill-it'), wait(1000), up('#fill-it'), wait(3000)], text('#info', ''))], ['From 0 again', after([down('#fill-it'), wait(1500), up('#fill-it'), down('#fill-it'), wait(1500)], text('#info', ''))]],
    }),
    task('expert', 'One function for all', {
      prompt: 'Write `animate(ms, draw)`. For `ms` milliseconds, it calls `draw(part)` at each picture, with `part` from 0 to **exactly** 1. It gives back a promise that is done at the end. The rest is ready: first the ball moves, then it grows, and then `#info` says `Ready`.',
      ...both('<div id="ball"></div>\n<p id="info"></p>', script(find({ ball: '#ball', info: '#info' }), 'function animate(ms, draw) {\n  \n}', FILM, 'show()'), script(find({ ball: '#ball', info: '#info' }), 'function animate(ms, draw) {\n  const start = performance.now()\n  return new Promise((resolve) => {\n    function frame(now) {\n      const part = Math.min(1, (now - start) / ms)\n      draw(part)\n      if (part < 1) {\n        requestAnimationFrame(frame)\n      } else {\n        resolve()\n      }\n    }\n    requestAnimationFrame(frame)\n  })\n}', FILM, 'show()'), `${CSS}\n\nbody {\n  overflow-x: hidden;\n}`),
      hint: '`return new Promise((resolve) => { … })`. In it, a function `frame(now)`: it draws, and then either asks for the next picture, or calls `resolve()`.',
      tests: [['The ball arrives', after([wait(1100)], style('#ball', 'translate', '200px'))], ['Not ready yet', after([wait(1300)], text('#info', ''))], ['It is bigger', after([wait(1700)], style('#ball', 'scale', '2'))], ['Ready', after([wait(1700)], text('#info', 'Ready'))]],
    }),
    task('expert', 'The race', {
      prompt: 'Write the whole page: two elements with the class `runner`, `#red` and `#blue`, a button `#go`, and a paragraph `#info`.\n\n- after a click on `#go`, both run from 0 to 200 pixels (`translate`). Red needs 3 seconds, blue 2\n- when the first one arrives, `#info` says who has won: `blue wins`\n- the other one still runs to the end\n- while they run, `#go` is disabled. After that, they can run again',
      hint: 'Give each its time, for example `data-time`. In one function `frame`, go through both. Only write the winner if `#info` is still empty.',
      solution: live('<button id="go">Go</button>\n<div class="runner" id="red" data-time="3000"></div>\n<div class="runner" id="blue" data-time="2000"></div>\n<p id="info"></p>', script(`${find({ go: '#go', info: '#info' })}\nconst runners = [...document.querySelectorAll(".runner")]\nlet start = 0`, 'function frame(now) {\n  let running = false\n  for (const runner of runners) {\n    const part = Math.min(1, (now - start) / runner.dataset.time)\n    runner.style.translate = `${part * 200}px`\n    if (part < 1) {\n      running = true\n    } else if (info.textContent === "") {\n      info.textContent = `${runner.id} wins`\n    }\n  }\n  if (running) {\n    requestAnimationFrame(frame)\n  } else {\n    go.disabled = false\n  }\n}', on('go', 'click', 'go.disabled = true\ninfo.textContent = ""\nstart = performance.now()\nrequestAnimationFrame(frame)')), '.runner {\n  width: 40px;\n  height: 40px;\n  margin: 10px 0;\n}\n\n#red {\n  background-color: crimson;\n}\n\n#blue {\n  background-color: royalblue;\n}'),
      tests: [['Two runners', exists('.runner ~ .runner')], ['Blue wins', after([click('#go'), wait(2100)], text('#info', 'blue wins'))], ['Nobody has won before', after([click('#go'), wait(1000)], text('#info', ''))], ['Red arrives, too', after([click('#go'), wait(3100)], style('#red', 'translate', '200px'))], ['Blue still wins', after([click('#go'), wait(3100)], text('#info', 'blue wins'))], ['Locked while they run', after([click('#go'), wait(2100)], exists('#go[disabled]'))], ['Then free', after([click('#go'), wait(3100)], exists('#go:not([disabled])'))], ['Once more', after([click('#go'), wait(3100), click('#go'), wait(1000)], text('#info', ''))]],
    }),
  ],
  questions: [
    mc('How often does `requestAnimationFrame(frame)` call the function?', ['Once, for the next picture', '60 times', 'Until it is stopped', 'Once per second'], 0, 'For the next picture, the function has to ask again.'),
    mc('What does the function get as its parameter?', ['The time in milliseconds', 'The number of the picture', 'The element', 'An event'], 0, 'As with `performance.now()`.'),
    mc('Why go by the time, and not by the number of pictures?', ['Some screens show more pictures per second than others', 'Pictures can\'t be counted', 'It is shorter', 'Because of the colors'], 0, 'Otherwise, everything is twice as fast on a fast screen.'),
    mc('What is `100 + (300 - 100) * 0.5`?', ['200', '150', '250', '400'], 0, 'Halfway between 100 and 300.', gives('100 + (300 - 100) * 0.5', '200')),
    mc('What is `Math.min(1, 1.03)`?', ['1', '1.03', '0', '2.03'], 0, 'So it never goes beyond the goal.', gives('Math.min(1, 1.03)', '1')),
    mc('How do you end an animation?', ['Don\'t ask for the next picture', 'With `return false`', 'With `clearInterval`', 'By closing the page'], 0, 'Or `cancelAnimationFrame`, from outside.'),
    mc('A menu slides in from the side. What do you take?', ['A CSS `transition`', '`requestAnimationFrame`', '`setInterval`', 'A film'], 0, 'From A to B is easy for CSS.'),
    mc('And for a game with a ball that hits things?', ['`requestAnimationFrame`', 'A CSS `transition`', 'A link', '`setTimeout` once'], 0, 'There, your script has to decide something for each picture.'),
    qShort('Which function calls off a picture that was asked for? Write only its name.', 'cancelAnimationFrame', 'It needs what `requestAnimationFrame` gave you.'),
  ],
})
