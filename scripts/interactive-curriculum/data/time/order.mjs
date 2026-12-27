// Time and movement: One after the other. sleep, async loops, steps in order, skipping, doing two things at once.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, task, text, wait } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const SLEEP = 'const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))'
const LIGHT = '<p id="light">off</p>\n<button id="go">Go</button>'
const PARTS = find({ light: '#light', go: '#go' })
const listenAsync = (selector, body) => listen(selector, body).replace('() =>', 'async () =>')
const SHOW = listenAsync('#go', 'light.textContent = "red"\nawait sleep(2000)\nlight.textContent = "yellow"\nawait sleep(1000)\nlight.textContent = "green"')

export default makeTopic({
  id: 'in_order',
  title: 'One after the other',
  paragraphs: [
    'First this, then wait, then that, wait again … With `setTimeout`, you soon have functions in functions in functions. With one small helper, it reads like a list of what to do:',
    code(SLEEP, '', 'light.textContent = "red"', 'await sleep(2000)', 'light.textContent = "yellow"'),
    '**What `sleep` does.** It gives a promise that is done after some time. `await` waits for it. The page isn\'t blocked: people can still click and scroll.',
    '**`async`.** `await` only works in a function that has `async` in front of it, and that includes listeners.',
    '**In loops as well.** In a `for` loop, `await sleep(500)` makes a pause after each round. In a `forEach`, it doesn\'t work: that one doesn\'t wait.',
    '**Two at the same time.** `await Promise.all([a(), b()])` starts both, and waits until both are done.',
    '**What if somebody clicks again?** Then the whole thing runs twice at the same time. Lock the button, and unlock it at the end.',
    '**Stopping in the middle.** The function has to ask itself after each pause: am I still wanted?',
  ],
  sandboxCode: live(LIGHT, script(`${PARTS}\n${SLEEP}`, SHOW)),
  sandboxSnippets: [
    snippet('A loop with pauses', live('<p id="line"></p>', `${SLEEP}\n\nasync function write(words) {\n  for (const letter of words) {\n    document.querySelector("#line").textContent += letter\n    await sleep(80)\n  }\n}\n\nwrite("Once upon a time …")`)),
    snippet('Both at once', live('<p>Look at the console.</p>', `${SLEEP}\n\nasync function cook(what, ms) {\n  await sleep(ms)\n  console.log(what, "is ready")\n}\n\nasync function dinner() {\n  await Promise.all([cook("Rice", 2000), cook("Fish", 1000)])\n  console.log("Dinner!")\n}\n\ndinner()`)),
  ],
  readMore: MDN('Web/JavaScript/Reference/Statements/async_function', 'MDN: async function'),
  challenges: [
    task('easy', 'Your own pause', {
      prompt: 'Write `sleep(ms)`, so that the rest works: after 1 second, `#info` says `Awake`.',
      ...both('<p id="info">Asleep</p>', 'function sleep(ms) {\n  \n}\n\nasync function night() {\n  await sleep(1000)\n  document.querySelector("#info").textContent = "Awake"\n}\n\nnight()', 'function sleep(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms))\n}\n\nasync function night() {\n  await sleep(1000)\n  document.querySelector("#info").textContent = "Awake"\n}\n\nnight()'),
      hint: '`return new Promise((resolve) => setTimeout(resolve, ms))`',
      tests: [['Asleep', after([wait(900)], text('#info', 'Asleep'))], ['Awake', after([wait(1100)], text('#info', 'Awake'))]],
    }),
    task('easy', 'The traffic light', {
      prompt: 'After the click: `red`, 2 seconds later `yellow`, and 1 second after that `green`. Use `sleep`.',
      ...both(LIGHT, script(`${PARTS}\n${SLEEP}`, listenAsync('#go', 'light.textContent = "red"')), script(`${PARTS}\n${SLEEP}`, SHOW)),
      hint: 'Now you write each pause as long as it is: `await sleep(2000)`, and then `await sleep(1000)`.',
      tests: [['Red', after([click('#go'), wait(1900)], text('#light', 'red'))], ['Yellow', after([click('#go'), wait(2100)], text('#light', 'yellow'))], ['Green', after([click('#go'), wait(3100)], text('#light', 'green'))]],
    }),
    task('easy', 'It doesn\'t wait', {
      prompt: 'All three words come at once here. The pause is there, but something is missing in front of it.',
      ...both('<ul id="list"></ul>', script(SLEEP, 'async function show() {\n  for (const word of ["Ready", "Steady", "Go"]) {\n    const item = document.createElement("li")\n    item.textContent = word\n    document.querySelector("#list").append(item)\n    sleep(1000)\n  }\n}', 'show()'), script(SLEEP, 'async function show() {\n  for (const word of ["Ready", "Steady", "Go"]) {\n    const item = document.createElement("li")\n    item.textContent = word\n    document.querySelector("#list").append(item)\n    await sleep(1000)\n  }\n}', 'show()')),
      hint: 'Without `await`, the promise is made, but nobody waits for it.',
      tests: [['First one', count('#list li', 1)], ['Then two', after([wait(1100)], count('#list li', 2))], ['Then all', after([wait(2100)], count('#list li', 3))]],
    }),
    task('medium', 'Line by line', {
      prompt: 'Write `tell(lines)`: it shows the lines of a story one after the other in `#line`, each for 2 seconds. After the last one, `#line` says `The end`.',
      ...both('<p id="line"></p>', script(`${find({ line: '#line' })}\n${SLEEP}`, 'async function tell(lines) {\n  \n}', 'tell(["It was dark.", "A door opened.", "It was the cat."])'), script(`${find({ line: '#line' })}\n${SLEEP}`, 'async function tell(lines) {\n  for (const words of lines) {\n    line.textContent = words\n    await sleep(2000)\n  }\n  line.textContent = "The end"\n}', 'tell(["It was dark.", "A door opened.", "It was the cat."])')),
      hint: 'A `for` loop: show it, then `await sleep(2000)`. The end comes after the loop.',
      tests: [['The first', text('#line', 'It was dark.')], ['The second', after([wait(2100)], text('#line', 'A door opened.'))], ['The third', after([wait(4100)], text('#line', 'It was the cat.'))], ['The end', after([wait(6100)], text('#line', 'The end'))]],
    }),
    task('medium', 'Not twice', {
      prompt: 'If somebody clicks twice, two countdowns run at the same time, and the numbers jump. Lock the button while it runs, and unlock it at the end.',
      ...both('<p id="number"></p>\n<button id="go">Start</button>', script(`${find({ number: '#number', go: '#go' })}\n${SLEEP}`, listenAsync('#go', 'for (let i = 3; i > 0; i -= 1) {\n  number.textContent = i\n  await sleep(1000)\n}\nnumber.textContent = "Go!"')), script(`${find({ number: '#number', go: '#go' })}\n${SLEEP}`, listenAsync('#go', 'go.disabled = true\nfor (let i = 3; i > 0; i -= 1) {\n  number.textContent = i\n  await sleep(1000)\n}\nnumber.textContent = "Go!"\ngo.disabled = false'))),
      hint: '`go.disabled = true` at the top, and `false` as the last line.',
      tests: [['The second click does nothing', after([click('#go'), wait(1500), click('#go')], text('#number', '2'))], ['Locked', after([click('#go'), wait(1500)], exists('#go[disabled]'))], ['Go!', after([click('#go'), wait(3100)], text('#number', 'Go!'))], ['Free again', after([click('#go'), wait(3100)], count('#go[disabled]', 0))]],
    }),
    task('medium', 'Dinner is ready', {
      prompt: '`cook(id, ms)` is ready. At the moment, one thing is cooked after the other, and dinner takes 6 seconds. Cook all three at the same time: then `#info` says `Dinner!` after 3 seconds.',
      ...both('<ul>\n  <li id="rice">raw</li>\n  <li id="fish">raw</li>\n  <li id="soup">raw</li>\n</ul>\n<p id="info"></p>', script(SLEEP, 'async function cook(id, ms) {\n  await sleep(ms)\n  document.querySelector(`#${id}`).textContent = "ready"\n}', 'async function dinner() {\n  await cook("rice", 2000)\n  await cook("fish", 1000)\n  await cook("soup", 3000)\n  document.querySelector("#info").textContent = "Dinner!"\n}', 'dinner()'), script(SLEEP, 'async function cook(id, ms) {\n  await sleep(ms)\n  document.querySelector(`#${id}`).textContent = "ready"\n}', 'async function dinner() {\n  await Promise.all([cook("rice", 2000), cook("fish", 1000), cook("soup", 3000)])\n  document.querySelector("#info").textContent = "Dinner!"\n}', 'dinner()')),
      hint: '`await Promise.all([cook(…), cook(…), cook(…)])`',
      tests: [['The fish is first', after([wait(1100)], text('#fish', 'ready'))], ['The rice isn\'t', after([wait(1100)], text('#rice', 'raw'))], ['Not without the soup', after([wait(2900)], text('#info', ''))], ['Dinner', after([wait(3100)], text('#info', 'Dinner!'))]],
    }),
    task('hard', 'Remember the lights', {
      prompt: 'The game shows an order, and later people have to repeat it. Write `play(order)`: for each number in the list, the lamp in that place (from 0) has the class `on` for 500 milliseconds. Then there is a pause of 200 milliseconds before the next one, so that the same lamp can come twice. `#info` says `Watch`, and after the last pause `Your turn`.',
      ...both('<div id="lamps">\n  <button class="lamp">1</button>\n  <button class="lamp">2</button>\n  <button class="lamp">3</button>\n</div>\n<p id="info"></p>', script(`${find({ info: '#info' })}\nconst lamps = document.querySelectorAll(".lamp")\n${SLEEP}`, 'async function play(order) {\n  \n}', 'play([2, 0, 0])'), script(`${find({ info: '#info' })}\nconst lamps = document.querySelectorAll(".lamp")\n${SLEEP}`, 'async function play(order) {\n  info.textContent = "Watch"\n  for (const number of order) {\n    lamps[number].classList.add("on")\n    await sleep(500)\n    lamps[number].classList.remove("on")\n    await sleep(200)\n  }\n  info.textContent = "Your turn"\n}', 'play([2, 0, 0])'), '.on {\n  background-color: gold;\n}'),
      hint: 'Four lines in the loop: on, 500, off, 200.',
      tests: [['The third lamp', exists('.lamp:nth-child(3).on')], ['A pause', after([wait(600)], count('.on', 0))], ['Then the first', after([wait(800)], exists('.lamp:nth-child(1).on'))], ['A pause between the same', after([wait(1300)], count('.on', 0))], ['The first again', after([wait(1500)], exists('.lamp:nth-child(1).on'))], ['Watch', text('#info', 'Watch')], ['Your turn', after([wait(2200)], text('#info', 'Your turn'))]],
    }),
    task('hard', 'Skip it', {
      prompt: 'The text is written letter by letter. A click on `#skip` shows the rest at once, and nothing gets mixed up after that. Then `#skip` is hidden, and so it is if nobody skips and the text is done.',
      ...both('<p id="line"></p>\n<button id="skip">Skip</button>', script(`${find({ line: '#line', skip: '#skip' })}\n${SLEEP}`, 'async function write(words) {\n  for (const letter of words) {\n    line.textContent += letter\n    await sleep(100)\n  }\n}', 'write("The cat sleeps.")'), script(`${find({ line: '#line', skip: '#skip' })}\n${SLEEP}\nlet skipped = false`, 'async function write(words) {\n  for (const letter of words) {\n    line.textContent += letter\n    await sleep(100)\n    if (skipped) {\n      return\n    }\n  }\n  skip.hidden = true\n}', 'const words = "The cat sleeps."\nwrite(words)', on('skip', 'click', 'skipped = true\nline.textContent = words\nskip.hidden = true'))),
      hint: 'A variable `skipped`. After each pause, the loop asks for it, and leaves with `return`.',
      tests: [['Letter by letter', after([wait(250)], text('#line', 'The'))], ['Skipped', after([wait(250), click('#skip')], text('#line', 'The cat sleeps.'))], ['And it stays so', after([wait(250), click('#skip'), wait(3000)], text('#line', 'The cat sleeps.'))], ['The button is gone', after([wait(250), click('#skip')], hidden('#skip'))], ['Without skipping', after([wait(1600)], text('#line', 'The cat sleeps.'))], ['Then it is gone, too', after([wait(1600)], hidden('#skip'))]],
    }),
    task('expert', 'Wait for a click', {
      prompt: 'Not only time can be awaited. Write `clickOn(element)`: it gives a promise that is done at the **next** click on it. The tour then goes on only when somebody clicks on `Next`. After the last step, `#line` says `Have fun!`, and `#next` is hidden.',
      ...both('<p id="line"></p>\n<button id="next">Next</button>', script(find({ line: '#line', next: '#next' }), 'function clickOn(element) {\n  \n}', 'async function tour() {\n  for (const words of ["This is the menu.", "Here you can search.", "And here you get out."]) {\n    line.textContent = words\n    await clickOn(next)\n  }\n  \n}', 'tour()'), script(find({ line: '#line', next: '#next' }), 'function clickOn(element) {\n  return new Promise((resolve) => {\n    element.addEventListener("click", resolve, { once: true })\n  })\n}', 'async function tour() {\n  for (const words of ["This is the menu.", "Here you can search.", "And here you get out."]) {\n    line.textContent = words\n    await clickOn(next)\n  }\n  line.textContent = "Have fun!"\n  next.hidden = true\n}', 'tour()')),
      hint: '`element.addEventListener("click", resolve, { once: true })` in a `new Promise((resolve) => …)`.',
      tests: [['The first step', after([wait(5000)], text('#line', 'This is the menu.'))], ['The second', after([click('#next')], text('#line', 'Here you can search.'))], ['The third', after(clicks('#next', 2), text('#line', 'And here you get out.'))], ['Have fun', after(clicks('#next', 3), text('#line', 'Have fun!'))], ['The button is gone', after(clicks('#next', 3), hidden('#next'))]],
    }),
    task('expert', 'Breathe', {
      prompt: 'Write the whole page: a paragraph `#say`, a paragraph `#round`, and a button `#go` with the text `Start`.\n\n- a click starts the exercise: `Breathe in` for 4 seconds, `Hold` for 2 seconds, `Breathe out` for 4 seconds\n- that three times. `#round` says `1 of 3` and so on\n- at the end, `#say` says `Well done`\n- while it runs, `#go` says `Stop`. A click on it stops everything: `#say` is empty **at once** and stays so, and `#go` says `Start` again. Then it can be started anew right away',
      hint: 'Give each run a number: `const mine = ++run`. After each pause, ask whether `mine === run`. Stopping also counts `run` up.',
      solution: live('<p id="say"></p>\n<p id="round"></p>\n<button id="go">Start</button>', script(`${find({ say: '#say', round: '#round', go: '#go' })}\n${SLEEP}\nconst parts = [["Breathe in", 4000], ["Hold", 2000], ["Breathe out", 4000]]\nlet run = 0`, 'async function breathe() {\n  run = run + 1\n  const mine = run\n  go.textContent = "Stop"\n  for (let i = 1; i <= 3; i += 1) {\n    round.textContent = `${i} of 3`\n    for (const [words, ms] of parts) {\n      say.textContent = words\n      await sleep(ms)\n      if (mine !== run) {\n        return\n      }\n    }\n  }\n  say.textContent = "Well done"\n  go.textContent = "Start"\n}', on('go', 'click', 'if (go.textContent === "Start") {\n  breathe()\n  return\n}\nrun = run + 1\nsay.textContent = ""\nround.textContent = ""\ngo.textContent = "Start"'))),
      tests: [['In', after([click('#go')], text('#say', 'Breathe in'))], ['Hold', after([click('#go'), wait(4100)], text('#say', 'Hold'))], ['Out', after([click('#go'), wait(6100)], text('#say', 'Breathe out'))], ['The second round', after([click('#go'), wait(10100)], text('#round', '2 of 3'))], ['Well done', after([click('#go'), wait(30100)], text('#say', 'Well done'))], ['Stopped', after([click('#go'), wait(4100), click('#go'), wait(9000)], text('#say', ''))], ['The button', after([click('#go'), wait(4100), click('#go')], text('#go', 'Start'))], ['Anew right away', after([click('#go'), wait(3000), click('#go'), click('#go'), wait(2000)], text('#say', 'Breathe in'))]],
    }),
  ],
  questions: [
    mc('What does `await sleep(1000)` do?', ['It waits a second, and then goes on with the next line', 'It stops the whole page for a second', 'It runs the next line every second', 'It sends the computer to sleep'], 0, 'People can still click meanwhile.'),
    mc('What does a function need for `await`?', ['`async` in front of it', 'A name', 'A parameter', 'A `return`'], 0, 'Listeners as well: `async () => { … }`.'),
    mc('`sleep(1000)` without `await`. What happens?', ['The next line runs at once', 'It waits all the same', 'An error', 'It waits twice as long'], 0, 'The clock runs, but nobody waits for it.'),
    mc('Two things take 2 and 3 seconds. How long does `Promise.all` with both take?', ['3 seconds', '5 seconds', '2 seconds', '6 seconds'], 0, 'As long as the longest one.'),
    mc('Which loop can wait with `await` in each round?', ['`for (const x of list)`', '`list.forEach(…)`', 'Both', 'Neither'], 0, '`forEach` starts them all at once, and doesn\'t wait.'),
    mc('How does a running `async` function notice that it should stop?', ['It asks a variable after each pause', 'By `clearTimeout` on the function', 'It is stopped by the browser', 'With `return` from outside'], 0, 'Nobody can stop it from outside. It has to look for itself.'),
    mc('Somebody clicks again while the first run is still waiting. What happens, if you don\'t do anything about it?', ['Both runs go on at the same time', 'The first one stops', 'The second click is lost', 'The browser asks'], 0, 'So lock the button, or stop the old run.'),
    mc('What does `resolve` do in `new Promise((resolve) => …)`?', ['It says: done, go on', 'It solves an equation', 'It starts from the beginning', 'It gives an error'], 0, 'Whoever waits with `await` goes on then.'),
    qShort('Which word waits for a promise?', 'await', 'Only in functions with `async`.'),
  ],
})
