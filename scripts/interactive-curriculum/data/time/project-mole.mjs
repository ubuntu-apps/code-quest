// Time and movement side quest (medium): Catch the mole. Holes, random, points, time, faster, best result.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, logged, makeProject, mc, qShort, shown, snippet, task, text, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const GARDEN = '<div id="garden">\n  <button class="hole" aria-label="Hole 1"></button>\n  <button class="hole" aria-label="Hole 2"></button>\n  <button class="hole" aria-label="Hole 3"></button>\n  <button class="hole" aria-label="Hole 4"></button>\n  <button class="hole" aria-label="Hole 5"></button>\n  <button class="hole" aria-label="Hole 6"></button>\n</div>\n<p>Points: <b id="points">0</b></p>'
const CSS = '#garden {\n  display: grid;\n  grid-template-columns: repeat(3, 80px);\n  gap: 8px;\n}\n\n.hole {\n  height: 80px;\n  border-radius: 50%;\n  background-color: saddlebrown;\n}\n\n.hole.mole {\n  background-color: gold;\n}'
const HOLES = 'const holes = [...document.querySelectorAll(".hole")]'
const JUMP = 'function jump() {\n  const old = document.querySelector(".mole")\n  const free = holes.filter((hole) => hole !== old)\n  old?.classList.remove("mole")\n  free[Math.floor(Math.random() * free.length)].classList.add("mole")\n}'
const HIT = listen('#garden', 'if (event.target.matches(".mole")) {\n  event.target.classList.remove("mole")\n  points = points + 1\n  document.querySelector("#points").textContent = points\n}', 'click', 'event')

export default makeProject('medium', {
  id: 'proj_mole',
  title: 'Catch the mole',
  paragraphs: [
    'There is a mole in the garden. It looks out of one hole, then out of another, and whoever is quick enough catches it. Build the game:',
    '- the mole jumps from hole to hole\n- a point for each catch\n- 20 seconds of time\n- faster and faster\n- the best result',
    '**By chance.** `Math.random()` gives a number from 0 up to just below 1. `Math.floor(Math.random() * 6)` gives 0, 1, 2, 3, 4 or 5.',
    '**The class is the truth.** The hole with the class `mole` is where the mole is now. So the script doesn\'t need to remember it.',
  ],
  sandboxCode: live(GARDEN, script(`${HOLES}\nlet points = 0`, JUMP, HIT, 'setInterval(jump, 1000)'), CSS),
  sandboxSnippets: [
    snippet('Chance', live('<p>Look at the console.</p>', 'for (let i = 0; i < 5; i += 1) {\n  console.log(Math.floor(Math.random() * 6))\n}')),
  ],
  challenges: [
    task('easy', 'It looks out', {
      prompt: 'Every second, the mole looks out of another hole, chosen by chance: only that one has the class `mole`. For now, it may also be the same hole again. At the start, there is none.',
      ...both(GARDEN, `${HOLES}\n`, script(HOLES, 'function jump() {\n  document.querySelector(".mole")?.classList.remove("mole")\n  holes[Math.floor(Math.random() * holes.length)].classList.add("mole")\n}', 'setInterval(jump, 1000)'), CSS),
      hint: 'First take the class away where it is, then add it to `holes[Math.floor(Math.random() * holes.length)]`.',
      tests: [['Nobody at first', count('.mole', 0)], ['There it is', after([wait(1100)], count('.hole.mole', 1))], ['Always only one', after([wait(9100)], count('.hole.mole', 1))]],
    }),
    task('medium', 'Always another hole', {
      prompt: 'Sometimes the mole stays in its hole, and that looks as if the game was stuck. Write `jump`, so that it is **always** another hole. The page counts in `#same` how often it has stayed.',
      ...both(`${GARDEN}\n<p>Stayed: <b id="same">0</b></p>`, script(HOLES, 'function jump() {\n  document.querySelector(".mole")?.classList.remove("mole")\n  holes[Math.floor(Math.random() * holes.length)].classList.add("mole")\n}', 'let same = 0\nsetInterval(() => {\n  const before = document.querySelector(".mole")\n  jump()\n  if (before === document.querySelector(".mole")) {\n    same = same + 1\n    document.querySelector("#same").textContent = same\n  }\n}, 100)'), script(HOLES, JUMP, 'let same = 0\nsetInterval(() => {\n  const before = document.querySelector(".mole")\n  jump()\n  if (before === document.querySelector(".mole")) {\n    same = same + 1\n    document.querySelector("#same").textContent = same\n  }\n}, 100)'), CSS),
      hint: 'Make a list of the other holes with `filter`, and choose from that one.',
      tests: [['It never stays', after([wait(20000)], text('#same', '0'))], ['It is there', after([wait(20000)], count('.mole', 1))]],
    }),
    task('medium', 'Got it!', {
      prompt: 'A click on the mole gives a point, and it is gone until its next jump. A click on an empty hole costs a point, but never below 0.',
      ...both(GARDEN, script(`${HOLES}\nlet points = 0`, JUMP, 'setInterval(jump, 1000)') + '\n', script(`${HOLES}\nlet points = 0`, JUMP, 'setInterval(jump, 1000)', listen('#garden', 'if (!event.target.matches(".hole")) {\n  return\n}\nif (event.target.matches(".mole")) {\n  event.target.classList.remove("mole")\n  points = points + 1\n} else {\n  points = Math.max(0, points - 1)\n}\ndocument.querySelector("#points").textContent = points', 'click', 'event')), CSS),
      hint: 'One listener on `#garden`. `event.target.matches(".mole")` says whether it was the mole.',
      tests: [['A point', after([wait(1100), click('.mole')], text('#points', '1'))], ['It is gone', after([wait(1100), click('.mole')], count('.mole', 0))], ['Two points', after([wait(1100), click('.mole'), wait(1000), click('.mole')], text('#points', '2'))], ['Missed', after([wait(1100), click('.mole'), wait(1000), click('.hole:not(.mole)')], text('#points', '0'))], ['Never below 0', after([wait(1100), click('.hole:not(.mole)')], text('#points', '0'))]],
    }),
    task('hard', 'Twenty seconds', {
      prompt: '`#start` starts a game: 0 points, and `#time` counts down from 20. The mole jumps every second. At 0, it is over: no mole any more, no points any more, and `#info` says `You have caught 3`. While a game runs, `#start` is disabled. After that, a new game can begin.',
      ...both(`${GARDEN}\n<p>Time: <b id="time">20</b></p>\n<button id="start">Start</button>\n<p id="info"></p>`, script(`${HOLES}\n${find({ time: '#time', button: '#start', info: '#info' })}\nlet points = 0`, JUMP, HIT) + '\n', script(`${HOLES}\n${find({ time: '#time', button: '#start', info: '#info' })}\nlet points = 0`, JUMP, HIT, on('button', 'click', 'let left = 20\npoints = 0\ndocument.querySelector("#points").textContent = 0\ntime.textContent = left\ninfo.textContent = ""\nbutton.disabled = true\nconst clock = setInterval(() => {\n  left = left - 1\n  time.textContent = left\n  if (left > 0) {\n    jump()\n    return\n  }\n  clearInterval(clock)\n  document.querySelector(".mole")?.classList.remove("mole")\n  info.textContent = `You have caught ${points}`\n  button.disabled = false\n}, 1000)')), CSS),
      hint: 'One interval is enough for the time and for the mole. At 0: stop it, and take the class `mole` away. Then no click can hit it.',
      tests: [['It runs', after([click('#start'), wait(5100)], text('#time', '15'))], ['With a mole', after([click('#start'), wait(5100)], count('.mole', 1))], ['Over', after([click('#start'), wait(1100), click('.mole'), wait(1000), click('.mole'), wait(19000)], text('#info', 'You have caught 2'))], ['No mole any more', after([click('#start'), wait(21000)], count('.mole', 0))], ['Locked', after([click('#start'), wait(5100)], exists('#start[disabled]'))], ['A new game from 0', after([click('#start'), wait(1100), click('.mole'), wait(20000), click('#start')], text('#points', '0'))]],
    }),
    task('hard', 'Faster and faster', {
      prompt: 'After each catch, the mole jumps a tenth faster: the pause is 1000 milliseconds at first, then 900, 810 … rounded, but never below 300. `#pause` shows the pause. The new speed counts right after the catch. An interval can\'t do that, so use `setTimeout` again and again.',
      ...both(`${GARDEN}\n<p>Pause: <b id="pause">1000</b></p>`, script(`${HOLES}\nlet points = 0\nlet pause = 1000\nlet clock`, JUMP, HIT, 'setInterval(jump, pause)'), script(`${HOLES}\nlet points = 0\nlet pause = 1000\nlet clock`, JUMP, 'function next() {\n  clearTimeout(clock)\n  clock = setTimeout(() => {\n    jump()\n    next()\n  }, pause)\n}', listen('#garden', 'if (event.target.matches(".mole")) {\n  event.target.classList.remove("mole")\n  points = points + 1\n  document.querySelector("#points").textContent = points\n  pause = Math.max(300, Math.round(pause * 0.9))\n  document.querySelector("#pause").textContent = pause\n  next()\n}', 'click', 'event'), 'next()'), CSS),
      hint: 'A function `next()`: it waits for `pause`, then the mole jumps, and it calls itself again. After a catch, stop the old clock, and call `next()`.',
      tests: [['The first jump', after([wait(1100)], count('.mole', 1))], ['Still 1000', after([wait(3100)], text('#pause', '1000'))], ['900', after([wait(1100), click('.mole')], text('#pause', '900'))], ['It comes sooner', after([wait(1100), click('.mole'), wait(950)], count('.mole', 1))], ['But not too soon', after([wait(1100), click('.mole'), wait(850)], count('.mole', 0))], ['810', after([wait(1100), click('.mole'), wait(950), click('.mole')], text('#pause', '810'))], ['Never below 300', codeHas('Math\\.max\\(\\s*300|<\\s*300|Math\\.max\\([^)]*300')]],
    }),
    task('expert', 'Two kinds of moles', {
      prompt: 'Now there is also a golden mole. Each second, `jump(chance)` puts one out: if `chance` is below 0.2, it is golden, with **both** classes `mole` and `gold`, otherwise a normal one. A golden one gives 5 points, but it is gone after 600 milliseconds, if nobody has caught it. Keep the best number of points in `#best`: it only grows, also when points are lost by clicking on an empty hole (minus 1, not below 0).',
      ...both(`${GARDEN}\n<p>Best: <b id="best">0</b></p>\n<label><input type="checkbox" id="lucky"> Only golden ones</label>`, script(`${HOLES}\nlet points = 0`, 'function jump(chance) {\n  \n}', 'setInterval(() => jump(document.querySelector("#lucky").checked ? 0.1 : 0.9), 1000)'), script(`${HOLES}\nlet points = 0\nlet best = 0`, 'function jump(chance) {\n  const old = document.querySelector(".mole")\n  old?.classList.remove("mole", "gold")\n  const free = holes.filter((hole) => hole !== old)\n  const hole = free[Math.floor(Math.random() * free.length)]\n  hole.classList.add("mole")\n  if (chance < 0.2) {\n    hole.classList.add("gold")\n    setTimeout(() => {\n      if (hole.matches(".gold")) {\n        hole.classList.remove("mole", "gold")\n      }\n    }, 600)\n  }\n}', listen('#garden', 'const hole = event.target\nif (!hole.matches(".hole")) {\n  return\n}\nif (hole.matches(".gold")) {\n  points = points + 5\n} else {\n  points = hole.matches(".mole") ? points + 1 : Math.max(0, points - 1)\n}\nhole.classList.remove("mole", "gold")\nbest = Math.max(best, points)\ndocument.querySelector("#points").textContent = points\ndocument.querySelector("#best").textContent = best', 'click', 'event'), 'setInterval(() => jump(document.querySelector("#lucky").checked ? 0.1 : 0.9), 1000)'), `${CSS}\n\n.hole.gold {\n  outline: 6px solid orange;\n}`),
      hint: 'The golden one gets its own `setTimeout`. When it runs out, look first whether the mole is still there. `best = Math.max(best, points)`.',
      tests: [['A normal one', after([wait(1100), click('.mole')], text('#points', '1'))], ['Not golden', after([wait(1100)], count('.gold', 0))], ['A golden one', after([click('#lucky'), wait(1100)], count('.mole.gold', 1))], ['Five points', after([click('#lucky'), wait(1100), click('.gold')], text('#points', '5'))], ['Gone soon', after([click('#lucky'), wait(1700)], count('.mole', 0))], ['The best stays', after([click('#lucky'), wait(1100), click('.gold'), ...clicks('.hole', 2)], text('#best', '5'))], ['The points don\'t', after([click('#lucky'), wait(1100), click('.gold'), ...clicks('.hole', 2)], text('#points', '3'))]],
    }),
  ],
  questions: [
    mc('Which numbers can `Math.floor(Math.random() * 6)` give?', ['0 to 5', '1 to 6', '0 to 6', '1 to 5'], 0, '`Math.random()` never reaches 1.'),
    mc('How do you choose one entry of `list` by chance?', ['`list[Math.floor(Math.random() * list.length)]`', '`list[Math.random()]`', '`list.random()`', '`list[Math.random() * 10]`'], 0, 'That fits for any length.'),
    mc('The mole must not come out of the same hole twice. What is the best way?', ['Choose from the other holes only', 'Choose once more, and hope', 'Take the next hole each time', 'Use fewer holes'], 0, '`holes.filter((hole) => hole !== old)`'),
    mc('Why `setTimeout` again and again, instead of an interval, for a mole that gets faster?', ['Each pause can have another length', 'It is more exact', 'Intervals can\'t be stopped', 'It uses less power'], 0, 'An interval keeps its time.'),
    mc('What does `old?.classList.remove("mole")` do if `old` is `null`?', ['Nothing', 'It gives an error', 'It removes all moles', 'It makes a new mole'], 0, 'The question mark asks first whether there is something.', does('<p>ok</p>', 'document.querySelector(".mole")?.classList.remove("mole")', text('p', 'ok'))),
    qShort('Points can\'t go below 0: `Math.___(0, points - 1)`. Which word is missing?', 'max', 'The larger one of the two.'),
  ],
})
