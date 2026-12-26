// First steps: Build a small game. Variables for what is going on, one function that draws it, winning, losing and starting again.
import { after, click, clicks, code, count, exists, live, makeTopic, mc, MDN, output, qShort, shows, snippet, task, text, type, wait } from '../_builders.mjs'

const POINTS = '<p id="points"></p>\n<button id="catch">Catch the frog</button>\n<button id="again">Start again</button>'
const on = (id, ...lines) => `document.querySelector("#${id}").addEventListener("click", () => {\n${lines.map((line) => `  ${line}`).join('\n')}\n})`
const DRAW = 'function draw() {\n  document.querySelector("#points").textContent = `Points: ${points}`\n}'

const FROG = live(
  '<p id="points"></p>\n<p id="status"></p>\n<button id="catch">Catch the frog</button>\n<button id="again">Start again</button>',
  `const pointsText = document.querySelector("#points")\nconst statusText = document.querySelector("#status")\nconst catchButton = document.querySelector("#catch")\nlet points = 0\n\nfunction draw() {\n  pointsText.textContent = \`Points: \${points}\`\n  statusText.textContent = points === 5 ? "You win!" : ""\n  catchButton.disabled = points === 5\n}\n\ncatchButton.addEventListener("click", () => {\n  points = points + 1\n  draw()\n})\n\n${on('again', 'points = 0', 'draw()')}\n\ndraw()`,
)

const WIN = '<p id="points">Points: 0</p>\n<p id="status"></p>\n<button id="catch">Catch the frog</button>'
const WIN_AGAIN = `${WIN}\n<button id="again">Start again</button>`
const FIND = 'const pointsText = document.querySelector("#points")\nconst statusText = document.querySelector("#status")\nconst catchButton = document.querySelector("#catch")\nlet points = 0\n'
const CATCH = 'catchButton.addEventListener("click", () => {\n  points = points + 1\n  draw()\n})'
const WON = 'function draw() {\n  pointsText.textContent = `Points: ${points}`\n  if (points === 5) {\n    statusText.textContent = "You win!"\n    catchButton.disabled = true\n  }\n}'

const QUIZ = '<h2>Is a tomato a fruit?</h2>\n<button id="yes">Yes</button>\n<button id="no">No</button>\n<p id="points">Points: 0</p>\n<p id="lives">Lives: 3</p>\n<p id="status"></p>'
const GUESS = '<form>\n  <label for="guess">A number from 1 to 10</label>\n  <input id="guess" type="number">\n  <button>Guess</button>\n</form>\n<p id="status"></p>'
const BEST = '<p id="points">Points: 0</p>\n<p id="best">Best: 0</p>\n<button id="catch">Catch the frog</button>\n<button id="again">Start again</button>'
const CLOCK = '<p id="time">Time: 10</p>\n<p id="points">Points: 0</p>\n<p id="status"></p>\n<button id="start">Start</button>\n<button id="catch" disabled>Catch the frog</button>'
const BOXES = '<button class="box">?</button>\n<button class="box">?</button>\n<button class="box">?</button>\n<p id="points">Points: 0</p>\n<button id="again">Next round</button>'
const box = (n) => click(`.box:nth-of-type(${n})`)
const guess = (...numbers) => numbers.flatMap((number) => [type('#guess', String(number)), click('form button')])
const all = [box(1), box(2), box(3)]

export default makeTopic({
  id: 'small_game',
  title: 'Build a small game',
  paragraphs: [
    'You can find elements, wait for clicks and change the page. That\'s all a small game needs. In this one you catch a frog five times. Try it:',
    code(...FROG.split('\n')),
    '**What is going on?** Before you write a game, ask what it has to remember. Here it is only one thing, the points. Each gets a variable at the top. A game with lives and a clock has three.',
    '**One function draws everything.** `draw()` looks at the variables, and makes the page fit them. It doesn\'t matter how they got that way. Whoever changes a variable calls `draw()` afterwards:',
    output('a click  →  change the variables  →  draw()'),
    'Call `draw()` once at the very end of the script, too. Otherwise the page is empty until the first click.',
    '**Winning and losing.** Both are only an `if` in `draw()`. With `button.disabled = true`, nobody can go on after the end.',
    '**Starting again** is easy now: set the variables back, and draw. If something from the last game is still there, `draw()` has forgotten to clean it up. So let it also say what happens when nobody has won.',
    '**A clock.** `setInterval` calls a function again and again, here every second (1,000 milliseconds). Keep what it gives you: `clearInterval` needs it to stop the clock.',
    code('const clock = setInterval(() => {', '  time = time - 1', '  draw()', '  if (time === 0) {', '    clearInterval(clock)', '  }', '}, 1000)'),
    '**Luck.** `Math.floor(Math.random() * 3)` is 0, 1 or 2, and you never know which.',
  ],
  sandboxCode: FROG,
  sandboxSnippets: [
    snippet('A clock', live('<p id="time"></p>\n<button id="start">Start</button>', `const timeText = document.querySelector("#time")\nconst startButton = document.querySelector("#start")\nlet time = 5\n\nfunction draw() {\n  timeText.textContent = time === 0 ? "Liftoff!" : time\n}\n\nstartButton.addEventListener("click", () => {\n  startButton.disabled = true\n  const clock = setInterval(() => {\n    time = time - 1\n    draw()\n    if (time === 0) {\n      clearInterval(clock)\n    }\n  }, 1000)\n})\n\ndraw()`)),
    snippet('Roll a die', live('<button id="roll">Roll</button>\n<p id="die"></p>', on('roll', 'const number = Math.floor(Math.random() * 6) + 1', 'document.querySelector("#die").textContent = `You rolled a ${number}.`'))),
  ],
  readMore: MDN('Web/API/Window/setInterval', 'MDN: setInterval'),
  challenges: [
    task('easy', 'One frog, one point', {
      prompt: 'The button does nothing yet. With each click, there is one more point, and the page shows it.',
      starter: live('<p id="points"></p>\n<button id="catch">Catch the frog</button>', `let points = 0\n\n${DRAW}\n\ndocument.querySelector("#catch").addEventListener("click", () => {\n  \n})\n\ndraw()`),
      hint: 'Two lines: first change `points`, then call `draw()`.',
      solution: live('<p id="points"></p>\n<button id="catch">Catch the frog</button>', `let points = 0\n\n${DRAW}\n\n${on('catch', 'points = points + 1', 'draw()')}\n\ndraw()`),
      tests: [['It starts with 0 points', text('#points', 'Points: 0')], ['One frog, one point', after([click('#catch')], text('#points', 'Points: 1'))], ['Three frogs, three points', after(clicks('#catch', 3), text('#points', 'Points: 3'))]],
    }),
    task('easy', 'Start again', {
      prompt: 'Make the second button work: the game starts again with `Points: 0`.',
      starter: live(POINTS, `let points = 0\n\n${DRAW}\n\n${on('catch', 'points = points + 1', 'draw()')}\n\ndraw()`),
      hint: 'A second listener, for `#again`. It sets `points` back to `0`, and draws.',
      solution: live(POINTS, `let points = 0\n\n${DRAW}\n\n${on('catch', 'points = points + 1', 'draw()')}\n\n${on('again', 'points = 0', 'draw()')}\n\ndraw()`),
      tests: [['Frogs still count', after(clicks('#catch', 2), text('#points', 'Points: 2'))], ['Start again goes back to 0', after([...clicks('#catch', 2), click('#again')], text('#points', 'Points: 0'))], ['The next frog is the first one', after([...clicks('#catch', 2), click('#again'), click('#catch')], text('#points', 'Points: 1'))]],
    }),
    task('easy', 'Nothing to see', {
      prompt: 'The points only show after the first click. They should be there from the start.',
      starter: live(POINTS, `let points = 0\n\n${DRAW}\n\n${on('catch', 'points = points + 1', 'draw()')}\n\n${on('again', 'points = 0', 'draw()')}`),
      hint: 'Somebody has to call `draw()` once when the page opens.',
      solution: live(POINTS, `let points = 0\n\n${DRAW}\n\n${on('catch', 'points = points + 1', 'draw()')}\n\n${on('again', 'points = 0', 'draw()')}\n\ndraw()`),
      tests: [['The points are there from the start', text('#points', 'Points: 0')], ['And they still count', after([click('#catch')], text('#points', 'Points: 1'))]],
    }),
    task('medium', 'You win!', {
      prompt: 'Whoever has caught 5 frogs wins: `#status` says `You win!`, and the button is `disabled`.',
      starter: live(WIN, `${FIND}\nfunction draw() {\n  pointsText.textContent = \`Points: \${points}\`\n}\n\n${CATCH}`),
      hint: 'In `draw()`, ask `if (points === 5)`. Then set the text, and `catchButton.disabled = true`.',
      solution: live(WIN, `${FIND}\n${WON}\n\n${CATCH}`),
      tests: [['Four frogs aren\'t enough', after(clicks('#catch', 4), text('#status', ''))], ['The button still works then', after(clicks('#catch', 4), count('#catch:disabled', 0))], ['Five frogs win', after(clicks('#catch', 5), text('#status', 'You win!'))], ['Then the button is off', after(clicks('#catch', 5), exists('#catch:disabled'))]],
    }),
    task('medium', 'After the win', {
      prompt: 'Win this game, and start again: the points go back, but `You win!` stays, and the button is still off. Repair it.',
      starter: live(WIN_AGAIN, `${FIND}\n${WON}\n\n${CATCH}\n\n${on('again', 'points = 0', 'draw()')}`),
      hint: '`draw()` only knows what to do after a win. Add an `else` that empties the text, and sets `disabled` to `false`.',
      solution: live(WIN_AGAIN, `${FIND}\nfunction draw() {\n  pointsText.textContent = \`Points: \${points}\`\n  if (points === 5) {\n    statusText.textContent = "You win!"\n    catchButton.disabled = true\n  } else {\n    statusText.textContent = ""\n    catchButton.disabled = false\n  }\n}\n\n${CATCH}\n\n${on('again', 'points = 0', 'draw()')}`),
      tests: [['Five frogs still win', after(clicks('#catch', 5), text('#status', 'You win!'))], ['After that the points go back', after([...clicks('#catch', 5), click('#again')], text('#points', 'Points: 0'))], ['The old message is gone', after([...clicks('#catch', 5), click('#again')], text('#status', ''))], ['And the button works', after([...clicks('#catch', 5), click('#again'), click('#catch')], text('#points', 'Points: 1'))]],
    }),
    task('medium', 'Three lives', {
      prompt: 'A tomato is a fruit, so `#yes` brings a point. `#no` costs one of the three lives.\n\nWhen there are no lives left, `#status` says `Game over`, and both buttons are `disabled`.',
      starter: live(QUIZ, 'const find = (selector) => document.querySelector(selector)\nlet points = 0\nlet lives = 3\n\nfunction draw() {\n  \n}\n'),
      hint: '`draw()` writes both lines, `Points: …` and `Lives: …`, and asks whether `lives === 0`. The two listeners only change a number, and draw.',
      solution: live(QUIZ, 'const find = (selector) => document.querySelector(selector)\nlet points = 0\nlet lives = 3\n\nfunction draw() {\n  find("#points").textContent = `Points: ${points}`\n  find("#lives").textContent = `Lives: ${lives}`\n  if (lives === 0) {\n    find("#status").textContent = "Game over"\n    find("#yes").disabled = true\n    find("#no").disabled = true\n  }\n}\n\nfind("#yes").addEventListener("click", () => {\n  points = points + 1\n  draw()\n})\n\nfind("#no").addEventListener("click", () => {\n  lives = lives - 1\n  draw()\n})'),
      tests: [['Yes brings points', after(clicks('#yes', 2), text('#points', 'Points: 2'))], ['Yes costs no life', after(clicks('#yes', 2), text('#lives', 'Lives: 3'))], ['No costs a life', after([click('#no')], text('#lives', 'Lives: 2'))], ['With one life left, the game goes on', after(clicks('#no', 2), count('button:disabled', 0))], ['Without lives, it is over', after(clicks('#no', 3), text('#status', 'Game over'))], ['Then both buttons are off', after(clicks('#no', 3), count('button:disabled', 2))]],
    }),
    task('hard', 'Guess the number', {
      prompt: 'The secret number is 7. After each guess, `#status` says\n\n- `Too low.` or `Too high.`\n- `Right! That took 3 guesses.` with the right count. If it was the very first, `Right! That took 1 guess.`',
      starter: live(GUESS, 'const secret = 7\nlet guesses = 0\n'),
      hint: 'Listen to `submit`, and don\'t forget `event.preventDefault()`. Count first, then compare `Number(field.value)` with `secret`.',
      solution: live(GUESS, 'const secret = 7\nlet guesses = 0\nconst field = document.querySelector("#guess")\nconst statusText = document.querySelector("#status")\n\ndocument.querySelector("form").addEventListener("submit", (event) => {\n  event.preventDefault()\n  guesses = guesses + 1\n  const number = Number(field.value)\n  if (number < secret) {\n    statusText.textContent = "Too low."\n  } else if (number > secret) {\n    statusText.textContent = "Too high."\n  } else {\n    statusText.textContent = `Right! That took ${guesses} ${guesses === 1 ? "guess" : "guesses"}.`\n  }\n})'),
      tests: [['Three is too low', after(guess(3), text('#status', 'Too low.'))], ['Ten is too high', after(guess(10), text('#status', 'Too high.'))], ['It counts the guesses', after(guess(3, 10, 7), text('#status', 'Right! That took 3 guesses.'))], ['One guess is only one', after(guess(7), text('#status', 'Right! That took 1 guess.'))]],
    }),
    task('hard', 'Your best game', {
      prompt: 'Show the best game so far in `#best`, such as `Best: 4`. It grows together with the points when they pass it. `Start again` sets the points back, but not the best.',
      starter: live(BEST, 'const pointsText = document.querySelector("#points")\nconst bestText = document.querySelector("#best")\nlet points = 0\nlet best = 0\n'),
      hint: 'After each frog: `if (points > best)`, then `best = points`.',
      solution: live(BEST, `const pointsText = document.querySelector("#points")\nconst bestText = document.querySelector("#best")\nlet points = 0\nlet best = 0\n\nfunction draw() {\n  pointsText.textContent = \`Points: \${points}\`\n  bestText.textContent = \`Best: \${best}\`\n}\n\n${on('catch', 'points = points + 1', 'if (points > best) {', '  best = points', '}', 'draw()')}\n\n${on('again', 'points = 0', 'draw()')}`),
      tests: [['The first game is the best so far', after(clicks('#catch', 3), text('#best', 'Best: 3'))], ['The points go back', after([...clicks('#catch', 3), click('#again')], text('#points', 'Points: 0'))], ['The best stays', after([...clicks('#catch', 3), click('#again')], text('#best', 'Best: 3'))], ['A worse game doesn\'t change it', after([...clicks('#catch', 3), click('#again'), ...clicks('#catch', 2)], text('#best', 'Best: 3'))], ['A better one does', after([...clicks('#catch', 3), click('#again'), ...clicks('#catch', 4)], text('#best', 'Best: 4'))]],
    }),
    task('expert', 'Ten seconds', {
      prompt: 'How many frogs can you catch in ten seconds?\n\n- `#start` begins a game: the time goes from `Time: 10` down to `Time: 0`, one each second\n- while the clock runs, `#catch` works and `#start` is `disabled`\n- at 0, the clock stops, `#status` says `Time is up!`, `#catch` is off, and `#start` works again\n- a new game begins with 10 seconds, 0 points and an empty `#status`',
      starter: live(CLOCK, 'const find = (selector) => document.querySelector(selector)\nlet time = 10\nlet points = 0\nlet running = false\n'),
      hint: 'Let `draw()` set everything from the three variables: `find("#catch").disabled = !running`, for example. In the interval, count down. At 0, call `clearInterval`, and set `running` to `false`.',
      solution: live(CLOCK, 'const find = (selector) => document.querySelector(selector)\nlet time = 10\nlet points = 0\nlet running = false\n\nfunction draw() {\n  find("#time").textContent = `Time: ${time}`\n  find("#points").textContent = `Points: ${points}`\n  find("#status").textContent = time === 0 ? "Time is up!" : ""\n  find("#start").disabled = running\n  find("#catch").disabled = !running\n}\n\nfind("#start").addEventListener("click", () => {\n  time = 10\n  points = 0\n  running = true\n  draw()\n  const clock = setInterval(() => {\n    time = time - 1\n    if (time === 0) {\n      clearInterval(clock)\n      running = false\n    }\n    draw()\n  }, 1000)\n})\n\nfind("#catch").addEventListener("click", () => {\n  points = points + 1\n  draw()\n})'),
      tests: (() => {
        const start = click('#start')
        return [
          ['Nothing runs before the start', after([wait(3000)], text('#time', 'Time: 10'))],
          ['The clock counts down', after([start, wait(3000)], text('#time', 'Time: 7'))],
          ['Frogs count while it runs', after([start, wait(1000), ...clicks('#catch', 2)], text('#points', 'Points: 2'))],
          ['The start button is off meanwhile', after([start, wait(1000)], exists('#start:disabled'))],
          ['The clock stops at 0', after([start, wait(15000)], text('#time', 'Time: 0'))],
          ['It says that the time is up', after([start, wait(15000)], text('#status', 'Time is up!'))],
          ['Then no frog counts any more', after([start, click('#catch'), wait(15000), click('#catch')], text('#points', 'Points: 1'))],
          ['A new game starts from the beginning', after([start, click('#catch'), wait(15000), start], text('#points', 'Points: 0'))],
          ['Its clock isn\'t too fast', after([start, wait(15000), start, wait(2000)], text('#time', 'Time: 8'))],
          ['The old message is gone', after([start, wait(15000), start], text('#status', ''))],
        ]
      })(),
    }),
    task('expert', 'Find the star', {
      prompt: 'A star hides in one of three boxes, and only luck knows in which.\n\n- a click on the right box brings a point. Its text becomes `★`, it gets the class `star`, and all three boxes are `disabled`\n- a wrong box shows `✗`, and only this one is `disabled`\n- `#again` begins the next round: all boxes show `?`, work again and have no star, and the star hides anew. The points stay',
      starter: live(BOXES, 'const boxes = [...document.querySelectorAll(".box")]\nlet points = 0\nlet star = Math.floor(Math.random() * 3)\n', '.star {\n  background-color: gold;\n}'),
      hint: '`boxes.forEach((box, number) => { … })` gives each box its listener, and tells it its number. Compare that with `star`.',
      solution: live(BOXES, 'const boxes = [...document.querySelectorAll(".box")]\nlet points = 0\nlet star = Math.floor(Math.random() * 3)\n\nboxes.forEach((box, number) => {\n  box.addEventListener("click", () => {\n    if (number !== star) {\n      box.textContent = "✗"\n      box.disabled = true\n      return\n    }\n    box.textContent = "★"\n    box.classList.add("star")\n    points = points + 1\n    document.querySelector("#points").textContent = `Points: ${points}`\n    for (const other of boxes) {\n      other.disabled = true\n    }\n  })\n})\n\ndocument.querySelector("#again").addEventListener("click", () => {\n  star = Math.floor(Math.random() * 3)\n  for (const box of boxes) {\n    box.textContent = "?"\n    box.disabled = false\n    box.classList.remove("star")\n  }\n})', '.star {\n  background-color: gold;\n}'),
      tests: (() => {
        const next = click('#again')
        return [
          ['The star is in one of the boxes', after(all, count('.box.star', 1))],
          ['It can be seen', after(all, text('.box.star', '★'))],
          ['It is one point', after(all, text('#points', 'Points: 1'))],
          ['Then all boxes are off', after(all, count('.box:disabled', 3))],
          ['One click opens only one box', after([box(2)], text('.box:nth-of-type(1)', '?'))],
          ['In the next round, no star is left', after([...all, next], count('.star', 0))],
          ['All boxes work again', after([...all, next], count('.box:disabled', 0))],
          ['They all show ? again', after([...all, next], text('.box:nth-of-type(3)', '?'))],
          ['The points go on', after([...all, next, ...all, next, ...all], text('#points', 'Points: 3'))],
        ]
      })(),
    }),
  ],
  questions: [
    mc('What does a game keep in its variables?', ['What is going on: the points, the lives, the time', 'The colors of the page', 'The text of the script', 'The names of all the elements'], 0, 'Everything that the page shows can be worked out from them. That is why `draw()` needs nothing else.'),
    mc('What is the job of `draw()`?', ['It makes the page fit the variables', 'It counts the points', 'It waits for clicks', 'It paints a picture'], 0, 'The listeners change the variables, and `draw()` shows them. So each part has only one job.'),
    mc('The points go up, but the page still shows the old number. What is probably missing?', ['A call of `draw()` after the change', 'A second variable for the points', 'A larger button', 'A `<script>` at the top'], 0, 'Changing a variable doesn\'t change the page. Something has to write the new number into it.', shows(live('<p>0</p>', 'let points = 0\npoints = 1'), text('p', '0'))),
    mc('How do you make sure that nobody can click a button after the end?', ['`button.disabled = true`', '`button.click = false`', '`button.textContent = "Stop"`', '`button.stop()`'], 0, 'A button that is disabled looks gray, and sends no clicks.', shows(live('<button>x</button>\n<p>quiet</p>', 'const button = document.querySelector("button")\nbutton.addEventListener("click", () => {\n  document.querySelector("p").textContent = "clicked"\n})\nbutton.disabled = true'), after([click('button')], text('p', 'quiet')))),
    mc('After "Start again", the old "You win!" is still there. Why?', ['`draw()` only says what to show after a win, not what to show otherwise', 'The points weren\'t set back', 'A text can only be set once', 'The button is disabled'], 0, 'With an `else` that empties the text, `draw()` is right in both cases.'),
    mc('How often does `setInterval(tick, 1000)` call `tick`?', ['Once each second, until you stop it', 'Once, after one second', '1,000 times each second', '1,000 times, and then never again'], 0, 'The number is in milliseconds. `setTimeout` is the one that calls a function only once.', shows(live('<p></p>', 'let n = 0\nsetInterval(() => {\n  n = n + 1\n  document.querySelector("p").textContent = n\n}, 1000)'), after([wait(3000)], text('p', '3')))),
    mc('What do you need to stop a clock?', ['`clearInterval`, and what `setInterval` gave you', '`setInterval` with `0`', '`stopInterval()`', 'Nothing, it stops when the time is 0'], 0, '`const clock = setInterval(…)` keeps it, and `clearInterval(clock)` stops exactly this clock.', shows(live('<p>0</p>', 'let n = 0\nconst clock = setInterval(() => {\n  n = n + 1\n  document.querySelector("p").textContent = n\n  if (n === 2) clearInterval(clock)\n}, 1000)'), after([wait(9000)], text('p', '2')))),
    mc('Which numbers can `Math.floor(Math.random() * 3)` be?', ['0, 1 or 2', '1, 2 or 3', '0, 1, 2 or 3', 'Only 3'], 0, '`Math.random()` is always less than 1, so three times that is always less than 3. `Math.floor` rounds down.', shows(live('<p></p>', 'const seen = new Set()\nfor (let i = 0; i < 500; i++) {\n  seen.add(Math.floor(Math.random() * 3))\n}\ndocument.querySelector("p").textContent = [...seen].sort().join()'), text('p', '0,1,2'))),
    qShort('A variable is called `lives`. What do you write to take one away? Start with `lives = `.', 'lives = lives - 1', 'The right side is worked out first, and then stored in `lives`. `lives--` does the same.', shows(live('<p></p>', 'let lives = 3\nlives = lives - 1\ndocument.querySelector("p").textContent = lives'), text('p', '2'))),
  ],
})
