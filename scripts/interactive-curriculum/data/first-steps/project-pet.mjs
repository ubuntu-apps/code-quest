// First steps side quest (hard): A pet that lives in the page. Several variables, a clock, buttons, keys and an end.
import { after, click, clicks, count, exists, hidden, live, makeProject, mc, press, qShort, shown, shows, snippet, style, task, text, type, wait } from '../_builders.mjs'
import { both, find, on, script } from '../_script.mjs'

const listen = (id, body) => `document.querySelector("#${id}").addEventListener("click", () => {\n${body.split('\n').map((line) => `  ${line}`).join('\n')}\n})`
const NAME = '<h1 id="title">Your pet</h1>\n<label for="name">Its name</label>\n<input id="name">\n<button id="save">That\'s it</button>\n<p id="message"></p>'
const NAME_PARTS = find({ title: '#title', input: '#name', message: '#message' })
const FOOD = '<p>Food: <strong id="food">5</strong> of 10</p>\n<button id="feed">Feed</button>'
const FACE = '<p id="face">🙂</p>\n<button id="feed">Feed</button>\n<button id="play">Play</button>'
const FACE_START = `${find({ face: '#face' })}\nlet food = 5\nlet fun = 5`
const TIME = '<p>Food: <strong id="food">5</strong></p>\n<button id="feed">Feed</button>'
const TIME_START = `${find({ output: '#food' })}\nlet food = 5`
const BAR = '<div id="bar"></div>\n<button id="feed">Feed</button>\n<button id="play">Play</button>'
const BAR_CSS = '#bar {\n  width: 50%;\n  height: 20px;\n  background-color: limegreen;\n}\n\n#bar.low {\n  background-color: tomato;\n}'
const PET = '<h1 id="face">🙂</h1>\n<p>Food: <strong id="food">5</strong></p>\n<p>Fun: <strong id="fun">5</strong></p>\n<button id="feed">Feed</button>\n<button id="play">Play</button>\n<p id="end" hidden>Your pet has moved to the neighbors.</p>'
const PET_JS = script(
  `${find({ face: '#face', foodOutput: '#food', funOutput: '#fun', feed: '#feed', play: '#play', end: '#end' })}\nlet food = 5\nlet fun = 5`,
  'function draw() {\n  foodOutput.textContent = food\n  funOutput.textContent = fun\n  if (food <= 2 || fun <= 2) {\n    face.textContent = "😢"\n  } else {\n    face.textContent = "🙂"\n  }\n}',
  on('feed', 'click', 'food = Math.min(10, food + 2)\ndraw()'),
  on('play', 'click', 'fun = Math.min(10, fun + 2)\ndraw()'),
  'const clock = setInterval(() => {\n  food = food - 1\n  fun = fun - 1\n  draw()\n  if (food === 0 || fun === 0) {\n    clearInterval(clock)\n    end.hidden = false\n    feed.disabled = true\n    play.disabled = true\n  }\n}, 1000)',
)
const call = (name) => [type('#name', name), click('#save')]

export default makeProject('hard', {
  id: 'proj_pet',
  title: 'A pet in the page',
  paragraphs: [
    'In the nineties, millions of people carried a tiny pet in their pocket. It lived in a plastic egg, and beeped when it was hungry. In this side quest you build one that lives in a page.',
    '**What does it have to remember?** How much food it has had, and how much fun. Two numbers from 0 to 10. Everything you see follows from them: the face, the bar and the end.',
    '**Time goes by.** Every second, both numbers go down by 1. So this page changes even if nobody touches it.',
    '**Staying within limits.** `Math.min(10, food + 2)` gives the smaller of the two, so it is never more than 10. `Math.max(0, food - 1)` is never less than 0.',
    '**One thing after another.** Each challenge builds one part. If something goes wrong in the last one, comment out half of it, and see whether the rest works.',
  ],
  sandboxCode: live(PET, PET_JS),
  sandboxSnippets: [
    snippet('Limits', live('<p id="result"></p>', 'let food = 9\nfood = Math.min(10, food + 2)\ndocument.querySelector("#result").textContent = food')),
    snippet('A name', live(NAME, script(NAME_PARTS, listen('save', 'title.textContent = input.value')))),
  ],
  challenges: [
    task('easy', 'A name for it', {
      prompt: 'After a click on the button, the heading shows the name of the pet. If the field is empty, or has only spaces, the heading stays as it is, and `#message` says `It needs a name.` With a name, the message is gone again.',
      ...both(NAME, `${NAME_PARTS}\n`, script(NAME_PARTS, listen('save', 'const name = input.value.trim()\nif (name === "") {\n  message.textContent = "It needs a name."\n} else {\n  title.textContent = name\n  message.textContent = ""\n}'))),
      hint: '`trim()` takes away the spaces at both ends. After that, compare with `""`.',
      tests: [['It is called Pixel', after(call('Pixel'), text('#title', 'Pixel'))], ['It needs a name', after([click('#save')], text('#message', 'It needs a name.'))], ['Spaces are no name', after(call('   '), text('#title', 'Your pet'))], ['The message goes away', after([click('#save'), ...call('Pixel')], text('#message', ''))]],
    }),
    task('medium', 'Not too much', {
      prompt: 'Each click on `Feed` gives 2 food. But a stomach has its limits: it\'s never more than 10.',
      ...both(FOOD, `${find({ output: '#food', button: '#feed' })}\nlet food = 5\n`, script(`${find({ output: '#food', button: '#feed' })}\nlet food = 5`, on('button', 'click', 'food = Math.min(10, food + 2)\noutput.textContent = food'))),
      hint: '`Math.min(10, food + 2)` gives the smaller one of the two. An `if` works, too.',
      tests: [['One meal', after([click('#feed')], text('#food', '7'))], ['Two meals', after(clicks('#feed', 2), text('#food', '9'))], ['Three meals: full', after(clicks('#feed', 3), text('#food', '10'))], ['It can\'t burst', after(clicks('#feed', 6), text('#food', '10'))]],
    }),
    task('medium', 'How is it?', {
      prompt: '`Feed` gives 2 food, and takes 1 fun (eating is boring). `Play` gives 2 fun, and takes 1 food. `draw()` picks the face:\n\n- 😢 if one of them is 2 or less\n- 😍 if both are 6 or more\n- 🙂 otherwise',
      ...both(FACE, `${FACE_START}\n\nfunction draw() {\n  \n}\n`, script(FACE_START, 'function draw() {\n  if (food <= 2 || fun <= 2) {\n    face.textContent = "😢"\n  } else if (food >= 6 && fun >= 6) {\n    face.textContent = "😍"\n  } else {\n    face.textContent = "🙂"\n  }\n}', listen('feed', 'food = food + 2\nfun = fun - 1\ndraw()'), listen('play', 'fun = fun + 2\nfood = food - 1\ndraw()'))),
      hint: '"One of them" is `||`, and "both" is `&&`. Ask for the sad face first.',
      tests: [['One meal changes nothing', after([click('#feed')], text('#face', '🙂'))], ['One meal and one game: in love', after([click('#feed'), click('#play')], text('#face', '😍'))], ['Only food makes it sad', after(clicks('#feed', 3), text('#face', '😢'))], ['Only games, too', after(clicks('#play', 3), text('#face', '😢'))]],
    }),
    task('hard', 'It gets hungry', {
      prompt: 'Every second, the food goes down by 1, but never below 0. `Feed` gives 2, as before (this time without a limit).',
      ...both(TIME, `${TIME_START}\n`, script(TIME_START, 'function draw() {\n  output.textContent = food\n}', listen('feed', 'food = food + 2\ndraw()'), 'setInterval(() => {\n  food = Math.max(0, food - 1)\n  draw()\n}, 1000)')),
      hint: '`setInterval(() => { … }, 1000)`, and in it `Math.max(0, food - 1)`.',
      tests: [['After two seconds, 3 are left', after([wait(2100)], text('#food', '3'))], ['It stops at 0', after([wait(9100)], text('#food', '0'))], ['A meal helps', after([wait(2100), click('#feed')], text('#food', '5'))], ['Even when it was at 0', after([wait(9100), click('#feed')], text('#food', '2'))], ['Then it goes on', after([click('#feed'), wait(3100)], text('#food', '4'))]],
    }),
    task('hard', 'The bar', {
      prompt: 'Now you see how it feels. The mood starts at 5, and is always between 0 and 10. `Feed` makes it 1 better, and `Play` 2 better. The key `n` ("no!") makes it 1 worse.\n\n- the bar is 10 percent wide for each point\n- with 3 or less, it also has the class `low`',
      ...both(BAR, `${find({ bar: '#bar' })}\nlet mood = 5\n`, script(`${find({ bar: '#bar' })}\nlet mood = 5`, 'function change(points) {\n  mood = Math.max(0, Math.min(10, mood + points))\n  bar.style.width = `${mood * 10}%`\n  bar.classList.toggle("low", mood <= 3)\n}', listen('feed', 'change(1)'), listen('play', 'change(2)'), 'document.addEventListener("keydown", (event) => {\n  if (event.key === "n") {\n    change(-1)\n  }\n})'), BAR_CSS),
      hint: 'One function `change(points)` for all three. `toggle` can take a second value: `bar.classList.toggle("low", mood <= 3)` adds the class if it is `true`, and removes it otherwise.',
      tests: [['Feeding is 60%', after([click('#feed')], style('#bar', 'width', '60%'))], ['Playing is 70%', after([click('#play')], style('#bar', 'width', '70%'))], ['It ends at 100%', after(clicks('#play', 5), style('#bar', 'width', '100%'))], ['A "no!" is 40%', after([press('n')], style('#bar', 'width', '40%'))], ['Two make it red', after([press('n'), press('n')], exists('#bar.low'))], ['Playing helps', after([press('n'), press('n'), click('#play')], count('.low', 0))], ['Too many still end at 0', after([...Array.from({ length: 7 }, () => press('n')), click('#feed')], style('#bar', 'width', '10%'))]],
    }),
    task('expert', 'It is alive', {
      prompt: 'Put everything together. `#food` and `#fun` start at 5, and both go down by 1 every second. `Feed` gives 2 food, and `Play` 2 fun, never more than 10.\n\n- the face is 😢 if one of them is 2 or less, and otherwise 🙂\n- when one of them is 0, the pet moves out: the clock stops, `#end` shows up, and both buttons are disabled',
      ...both(PET, '\n', PET_JS),
      hint: 'Four parts: the variables, `draw()`, a listener for each button, and the clock. The clock also asks whether one of them is 0, and then calls `clearInterval`.',
      tests: [['Two seconds later', after([wait(2100)], text('#food', '3'))], ['The fun goes down, too', after([wait(2100)], text('#fun', '3'))], ['After three, it is sad', after([wait(3100)], text('#face', '😢'))], ['Food and games help', after([wait(3100), click('#feed'), click('#play')], text('#face', '🙂'))], ['It never has more than 10', after(clicks('#feed', 5), text('#food', '10'))], ['It stays for a while', after([wait(4100)], hidden('#end'))], ['After five seconds alone, it moves out', after([wait(5100)], shown('#end'))], ['Then the buttons are off', after([wait(5100)], count('button:disabled', 2))], ['And the clock has stopped', after([click('#feed'), wait(9100)], text('#food', '2'))]],
    }),
  ],
  questions: [
    mc('What is `Math.min(10, 12)`?', ['`10`', '`12`', '`2`', '`22`'], 0, 'The smaller one. So the food is never more than 10.', shows(live('<p></p>', 'document.querySelector("p").textContent = Math.min(10, 12)'), text('p', '10'))),
    mc('What is `Math.max(0, -1)`?', ['`0`', '`-1`', '`1`', 'An error'], 0, 'The bigger one. So the food is never less than 0.', shows(live('<p></p>', 'document.querySelector("p").textContent = String(Math.max(0, -1))'), text('p', '0'))),
    mc('The pet is sad if the food **or** the fun is low. Which one is right?', ['`food <= 2 || fun <= 2`', '`food <= 2 && fun <= 2`', '`food || fun <= 2`', '`food + fun <= 2`'], 0, 'With `&&`, both would have to be low.', shows(live('<p></p>', 'const food = 9\nconst fun = 1\ndocument.querySelector("p").textContent = [food <= 2 || fun <= 2, food <= 2 && fun <= 2].join()'), text('p', 'true,false'))),
    mc('`mood` is 5. What does `bar.classList.toggle("low", mood <= 3)` do?', ['It makes sure that the class isn\'t there', 'It adds the class', 'It always switches the class', 'It sets the mood to 3'], 0, 'With a second value, `toggle` follows it: `true` adds the class, and `false` removes it.', shows(live('<p class="low">x</p>', 'const mood = 5\ndocument.querySelector("p").classList.toggle("low", mood <= 3)'), count('.low', 0))),
    mc('The pet has moved out, but the numbers go on falling below 0. What was forgotten?', ['`clearInterval`', '`draw()`', '`querySelector`', '`hidden`'], 0, 'A clock runs until somebody stops it.'),
    qShort('Which function gives the bigger one of two numbers? Write it with its object, without parentheses.', 'Math.max', '`Math.min` gives the smaller one.', shows(live('<p></p>', 'document.querySelector("p").textContent = Math.max(3, 8)'), text('p', '8'))),
  ],
})
