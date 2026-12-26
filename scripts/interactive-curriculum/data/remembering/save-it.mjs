// Remembering things: Still there tomorrow. setItem, getItem, null, only texts, removeItem.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, logged, makeTopic, mc, MDN, qShort, reload, reopen, saved, shown, snippet, store, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, script } from '../_script.mjs'

const LIKES = '<button id="like">Like</button>\n<p>Likes: <b id="many"></b></p>'
const START = 'let likes = Number(localStorage.getItem("likes"))'
const DRAW = 'function draw() {\n  document.querySelector("#many").textContent = likes\n}'
const LIKE = listen('#like', 'likes = likes + 1\nlocalStorage.setItem("likes", likes)\ndraw()')
const NAME = '<label>Name <input id="name"></label>\n<button id="save">Save</button>\n<p id="hello"></p>'

export default makeTopic({
  id: 'save_it',
  title: 'Still there tomorrow',
  paragraphs: [
    'A variable lives only as long as the page is open. Load it again, and everything starts from the beginning. For things that should stay, each browser has a small cupboard: **`localStorage`**.',
    code('localStorage.setItem("name", "Ada")      // put it in', 'localStorage.getItem("name")             // "Ada"', 'localStorage.removeItem("name")          // take it out'),
    '**Two texts:** the first one is the **key**, so the label on the box. The second one is what is in it.',
    '**Nothing there?** Then `getItem` gives `null`. That is always so on the first visit, so think of it every time.',
    '**Only texts.** Whatever you put in comes out as a text: 5 becomes `"5"`. Make a number of it again with `Number(…)`. And `Number(null)` is 0, which is handy for counters.',
    '**Two moments.** Load **once**, when the page starts. Save **whenever** something changes. If you forget the second one, the first one doesn\'t help.',
    '**Where is it?** Only in this browser, on this device, for this website. Not on your phone, and not on a server.',
    'Under "Your page", you see here what your page has saved. **Start again** is like loading a page anew: what is saved stays. **Clear it** empties the cupboard.',
  ],
  sandboxCode: live(LIKES, script(START, DRAW, LIKE, 'draw()')),
  sandboxSnippets: [
    snippet('It becomes a text', live('<p>Look at the console.</p>', 'localStorage.setItem("age", 7)\nconsole.log(typeof localStorage.getItem("age"))\nconsole.log(localStorage.getItem("age") + 1)\nconsole.log(Number(localStorage.getItem("age")) + 1)')),
  ],
  readMore: MDN('Web/API/Window/localStorage', 'MDN: localStorage'),
  challenges: [
    task('easy', 'Put it in', {
      prompt: 'A click on `#save` saves the text from the field under the key `name`.',
      ...both(NAME, listen('#save', 'const name = document.querySelector("#name").value\n'), listen('#save', 'const name = document.querySelector("#name").value\nlocalStorage.setItem("name", name)')),
      hint: '`localStorage.setItem("name", name)`',
      tests: [['Saved', after([type('#name', 'Ada'), click('#save')], saved('name', 'Ada'))], ['The new one counts', after([type('#name', 'Ada'), click('#save'), type('#name', 'Bo'), click('#save')], saved('name', 'Bo'))], ['Only after the click', after([type('#name', 'Ada')], saved('name', null))]],
    }),
    task('easy', 'Take it out', {
      prompt: 'When the page starts, `#hello` says `Hello, Ada!`, with the name that is saved. If nothing is saved, it says `Who are you?`.',
      ...both(NAME, script(listen('#save', 'localStorage.setItem("name", document.querySelector("#name").value)'), 'document.querySelector("#hello").textContent = "Who are you?"'), script(listen('#save', 'localStorage.setItem("name", document.querySelector("#name").value)'), 'const name = localStorage.getItem("name")\ndocument.querySelector("#hello").textContent = name === null ? "Who are you?" : `Hello, ${name}!`')),
      hint: '`const name = localStorage.getItem("name")`. The first time, it is `null`.',
      tests: [['The first visit', text('#hello', 'Who are you?')], ['After loading again', after([type('#name', 'Ada'), click('#save'), reload()], text('#hello', 'Hello, Ada!'))], ['Another name', after([store('name', 'Bo'), reload()], text('#hello', 'Hello, Bo!'))]],
    }),
    task('easy', 'Always from 0', {
      prompt: 'The likes are saved, but after loading again, the page starts from 0. Repair the first line.',
      ...both(LIKES, script('let likes = 0', DRAW, LIKE, 'draw()'), script(START, DRAW, LIKE, 'draw()')),
      hint: '`let likes = Number(localStorage.getItem("likes"))`. For `null`, that is 0.',
      tests: [['At first', text('#many', '0')], ['Two', after(clicks('#like', 2), text('#many', '2'))], ['Still two', after([...clicks('#like', 2), reload()], text('#many', '2'))], ['And on', after([...clicks('#like', 2), reload(), click('#like')], text('#many', '3'))]],
    }),
    task('medium', '5 and 1 is 51', {
      prompt: 'After loading again, a click turns 5 into 51. What came out of the cupboard is a text. Repair it.',
      ...both('<button id="more">+ 1</button>\n<p id="number"></p>', script('let number = localStorage.getItem("number") ?? 5', 'function draw() {\n  document.querySelector("#number").textContent = number\n}', listen('#more', 'number = number + 1\nlocalStorage.setItem("number", number)\ndraw()'), 'draw()'), script('let number = Number(localStorage.getItem("number") ?? 5)', 'function draw() {\n  document.querySelector("#number").textContent = number\n}', listen('#more', 'number = number + 1\nlocalStorage.setItem("number", number)\ndraw()'), 'draw()')),
      hint: 'Put `Number(…)` around everything after the equals sign.',
      tests: [['At first', text('#number', '5')], ['One more', after([click('#more')], text('#number', '6'))], ['After loading again', after([click('#more'), reload(), click('#more')], text('#number', '7'))]],
    }),
    task('medium', 'Forget it', {
      prompt: '`#forget` takes the name out of the cupboard, and `#hello` says `Who are you?` again at once. The button is hidden if there is nothing to forget. Write one function `draw()` for all of it.',
      ...both(`${NAME}\n<button id="forget">Forget me</button>`, script('function draw() {\n  const name = localStorage.getItem("name")\n  document.querySelector("#hello").textContent = name === null ? "Who are you?" : `Hello, ${name}!`\n}', listen('#save', 'localStorage.setItem("name", document.querySelector("#name").value)\ndraw()'), 'draw()'), script('function draw() {\n  const name = localStorage.getItem("name")\n  document.querySelector("#hello").textContent = name === null ? "Who are you?" : `Hello, ${name}!`\n  document.querySelector("#forget").hidden = name === null\n}', listen('#save', 'localStorage.setItem("name", document.querySelector("#name").value)\ndraw()'), listen('#forget', 'localStorage.removeItem("name")\ndraw()'), 'draw()')),
      hint: '`localStorage.removeItem("name")`, then `draw()`.',
      tests: [['Nothing to forget', hidden('#forget')], ['Now there is', after([type('#name', 'Ada'), click('#save')], shown('#forget'))], ['Forgotten', after([type('#name', 'Ada'), click('#save'), click('#forget')], text('#hello', 'Who are you?'))], ['Out of the cupboard', after([type('#name', 'Ada'), click('#save'), click('#forget')], saved('name', null))], ['Also after loading', after([type('#name', 'Ada'), click('#save'), click('#forget'), reload()], hidden('#forget'))]],
    }),
    task('medium', 'How often were you here?', {
      prompt: 'Count the visits under the key `visits`. The first time, `#info` says `Welcome!`, and then `Visit number 2`, `Visit number 3` …',
      ...both('<p id="info"></p>', '', 'const visits = Number(localStorage.getItem("visits")) + 1\nlocalStorage.setItem("visits", visits)\ndocument.querySelector("#info").textContent = visits === 1 ? "Welcome!" : `Visit number ${visits}`'),
      hint: 'Read, add 1, and save again, all at the start.',
      tests: [['The first', text('#info', 'Welcome!')], ['It is counted', saved('visits', '1')], ['The second', after([reload()], text('#info', 'Visit number 2'))], ['The fourth', after([reload(), reload(), reload()], text('#info', 'Visit number 4'))]],
    }),
    task('hard', 'The best result', {
      prompt: 'In this game, you click as often as you can. `#best` shows the best result ever, or `–` if there is none yet. `#again` ends a round: only if it was **better** than the best one, save it under `best`. Then the clicks start from 0.',
      ...both('<button id="hit">Hit</button>\n<button id="again">End of the round</button>\n<p>Now: <b id="now">0</b>, best: <b id="best">–</b></p>', script('let now = 0', listen('#hit', 'now = now + 1\ndocument.querySelector("#now").textContent = now')), script('let now = 0', 'function draw() {\n  document.querySelector("#now").textContent = now\n  document.querySelector("#best").textContent = localStorage.getItem("best") ?? "–"\n}', listen('#hit', 'now = now + 1\ndraw()'), listen('#again', 'if (now > Number(localStorage.getItem("best"))) {\n  localStorage.setItem("best", now)\n}\nnow = 0\ndraw()'), 'draw()')),
      hint: '`if (now > Number(localStorage.getItem("best")))`. Texts would be compared letter by letter: `"9" > "10"`.',
      tests: [['None yet', text('#best', '–')], ['The first round', after([...clicks('#hit', 3), click('#again')], text('#best', '3'))], ['A worse one', after([...clicks('#hit', 3), click('#again'), click('#hit'), click('#again')], text('#best', '3'))], ['After loading', after([...clicks('#hit', 3), click('#again'), reload()], text('#best', '3'))], ['10 is more than 9', after([store('best', '9'), reload(), ...clicks('#hit', 10), click('#again')], text('#best', '10'))], ['A round without a hit', after([click('#again')], text('#best', '–'))]],
    }),
    task('hard', 'The shopping list on paper', {
      prompt: 'The text in the big field stays: save it at each `input` under `list`, and put it back when the page starts. An empty field is taken out of the cupboard completely.',
      ...both('<label for="list">Shopping</label>\n<textarea id="list" rows="5"></textarea>', find({ list: '#list' }) + '\n', script(find({ list: '#list' }), 'list.value = localStorage.getItem("list") ?? ""', 'list.addEventListener("input", () => {\n  if (list.value === "") {\n    localStorage.removeItem("list")\n  } else {\n    localStorage.setItem("list", list.value)\n  }\n})')),
      hint: 'If you write `null` into a field, it is empty. In other places you would see the word "null", so `?? ""` is a good habit.',
      tests: [['Saved', after([type('#list', 'Milk')], saved('list', 'Milk'))], ['It is back', after([type('#list', 'Milk'), reload()], text('#list', 'Milk'))], ['Empty at first', text('#list', '')], ['Taken out', after([type('#list', 'Milk'), type('#list', '')], saved('list', null))]],
    }),
    task('expert', 'Your own little helper', {
      prompt: 'Write two functions: `keep(key, value)` saves, and `recall(key, otherwise)` gives back what is saved, or `otherwise`. If `otherwise` is a **number**, the result is a number as well. The lines below use them already.',
      ...both('<p>Look at the console.</p>', 'function keep(key, value) {\n  \n}\n\nfunction recall(key, otherwise) {\n  \n}\n\nconsole.log(recall("name", "nobody"))\nkeep("name", "Ada")\nconsole.log(recall("name", "nobody"))\nkeep("age", 36)\nconsole.log(recall("age", 0) + 1)\nkeep("points", 0)\nconsole.log(recall("points", 10))', 'function keep(key, value) {\n  localStorage.setItem(key, value)\n}\n\nfunction recall(key, otherwise) {\n  const value = localStorage.getItem(key)\n  if (value === null) {\n    return otherwise\n  }\n  return typeof otherwise === "number" ? Number(value) : value\n}\n\nconsole.log(recall("name", "nobody"))\nkeep("name", "Ada")\nconsole.log(recall("name", "nobody"))\nkeep("age", 36)\nconsole.log(recall("age", 0) + 1)\nkeep("points", 0)\nconsole.log(recall("points", 10))'),
      hint: 'Ask for `value === null`. With `if (!value)`, an empty text would count as "nothing there" as well.',
      tests: [['Nothing there', logged('nobody')], ['A name', logged('Ada')], ['A number', logged('37')], ['0 is also something', logged('0')], ['Saved', saved('age', '36')]],
    }),
    task('expert', 'The mood', {
      prompt: 'Write the whole page: three buttons with the class `mood` (`😀`, `😐`, `😢`), a paragraph `#today` and a paragraph `#count`.\n\n- a click saves the mood under `mood`, and `#today` shows it. Without one, `#today` says `How are you?`\n- `#count` says how often a mood was chosen in all, such as `3 times`, under the key `times`; at first it is `0 times`\n- after loading again, everything is as before\n- `#reset` deletes both keys, and the page looks as on the first visit',
      hint: 'One function `draw()`, which reads both keys, and is called at the start and after each click.',
      solution: live('<button class="mood">😀</button>\n<button class="mood">😐</button>\n<button class="mood">😢</button>\n<p id="today"></p>\n<p id="count"></p>\n<button id="reset">Start again</button>', script('function draw() {\n  document.querySelector("#today").textContent = localStorage.getItem("mood") ?? "How are you?"\n  document.querySelector("#count").textContent = `${localStorage.getItem("times") ?? 0} times`\n}', 'for (const button of document.querySelectorAll(".mood")) {\n  button.addEventListener("click", () => {\n    localStorage.setItem("mood", button.textContent)\n    localStorage.setItem("times", Number(localStorage.getItem("times")) + 1)\n    draw()\n  })\n}', listen('#reset', 'localStorage.removeItem("mood")\nlocalStorage.removeItem("times")\ndraw()'), 'draw()')),
      tests: [['The first visit', text('#today', 'How are you?')], ['0 times', text('#count', '0 times')], ['Happy', after([click('.mood')], text('#today', '😀'))], ['Counted', after(clicks('.mood', 3), text('#count', '3 times'))], ['Still there', after([...clicks('.mood', 2), reload()], text('#today', '😀'))], ['And the number', after([...clicks('.mood', 2), reload(), click('.mood')], text('#count', '3 times'))], ['Start again', after([click('.mood'), click('#reset')], text('#today', 'How are you?'))], ['Nothing is left', after([click('.mood'), click('#reset')], saved('times', null))], ['Three moods', count('.mood', 3)]],
    }),
  ],
  questions: [
    mc('What does `localStorage.getItem("name")` give if nothing was saved?', ['`null`', '`undefined`', '`0`', 'An error'], 0, 'So think of the first visit.', does('<p></p>', 'document.querySelector("p").textContent = localStorage.getItem("name") === null', text('p', 'true'))),
    mc('You save the number 5. What comes out again?', ['The text `"5"`', 'The number 5', '`null`', '`true`'], 0, 'The cupboard only holds texts.', does('<p></p>', 'localStorage.setItem("a", 5)\ndocument.querySelector("p").textContent = typeof localStorage.getItem("a")', text('p', 'string'))),
    mc('What is `Number(null)`?', ['0', '`null`', '`NaN`', '1'], 0, 'Handy for counters on the first visit.', gives('Number(null)', '0')),
    mc('Somebody saves something on the computer. Is it also on their phone?', ['No, it is only in this browser', 'Yes, always', 'Yes, if it is a number', 'Only at night'], 0, 'For several devices, you need a server.'),
    mc('When do you save?', ['Whenever something changes', 'Only when the page starts', 'Never, the browser does it', 'Once a day'], 0, 'And you load once, at the start.'),
    mc('What does the first text in `setItem("color", "red")` do?', ['It is the key, to find it again', 'It is what is saved', 'It is the color of the page', 'It is the name of the file'], 0, 'Like the label on a box.'),
    mc('What does a second `setItem` with the same key do?', ['It replaces what was there', 'It adds a second entry', 'It gives an error', 'Nothing'], 0, 'Each key is there only once.', does('<p></p>', 'localStorage.setItem("a", 1)\nlocalStorage.setItem("a", 2)\ndocument.querySelector("p").textContent = `${localStorage.length} ${localStorage.getItem("a")}`', text('p', '1 2'))),
    mc('What does `"9" > "10"` give?', ['`true`, because texts are compared letter by letter', '`false`, because 9 is less', 'An error', '`null`'], 0, 'So make numbers of them first.', gives('"9" > "10"', 'true')),
    qShort('Which word takes something out of the cupboard for good? `localStorage.___("name")`', 'removeItem', 'And `clear()` empties all of it.'),
  ],
})
