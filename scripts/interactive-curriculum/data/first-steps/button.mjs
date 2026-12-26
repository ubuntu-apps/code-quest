// First steps: A button that does something. querySelector, textContent, addEventListener, classList and hidden.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, shows, snippet, task, text } from '../_builders.mjs'

const HELLO = live(
  '<button id="hello">Say hello</button>\n<p id="answer"></p>',
  'const button = document.querySelector("#hello")\nconst answer = document.querySelector("#answer")\n\nbutton.addEventListener("click", () => {\n  answer.textContent = "Hello!"\n})',
)
const COUNTER = live(
  '<button id="duck">Feed the duck</button>\n<p>Breadcrumbs: <strong id="count">0</strong></p>',
  'const button = document.querySelector("#duck")\nconst output = document.querySelector("#count")\nlet count = 0\n\nbutton.addEventListener("click", () => {\n  count = count + 1\n  output.textContent = count\n})',
)
const SECRET = '<button id="toggle">Show</button>\n<p id="secret" hidden>The cookies are behind the flour.</p>'
const SHOP = '<button id="less">Less</button>\n<strong id="amount">1</strong>\n<button id="more">More</button>'
const MENU = '<button class="dish">Soup</button>\n<button class="dish">Pizza</button>\n<button class="dish">Cake</button>\n<p id="order">Nothing yet.</p>'

export default makeTopic({
  id: 'button',
  title: 'A button that does something',
  paragraphs: [
    'HTML says what is on a page, and CSS how it looks. **JavaScript** says what happens: when somebody clicks, types or waits. This page does something. Try it, and press its button:',
    code(...HELLO.split('\n')),
    '**Where it stands.** JavaScript goes into `<script>`, at the end of the page. The browser reads from top to bottom, so everything above the script is already there when it runs.',
    '**Step 1: find the element.** `document.querySelector("#hello")` looks for the first element that fits, with the same selectors as in CSS: `#hello` for an id, `.card` for a class, `h1` for an element. If nothing fits, you get `null`, and the next line stops with an error.',
    '**Step 2: wait for the click.** `addEventListener` takes the name of an event and a function. The browser keeps the function, and calls it for each click:',
    code('button.addEventListener("click", () => {', '  answer.textContent = "Hello!"', '})'),
    '**Step 3: change the page.** `textContent` is the text of an element. Give it a new one, and the page shows it at once.',
    '**Remembering something.** A variable **outside** the function keeps its value from click to click. That\'s how a page counts:',
    code(...COUNTER.split('\n')),
    '**Showing and hiding.** `element.hidden = true` hides an element, and `false` shows it again. `!` turns one into the other: `secret.hidden = !secret.hidden`.',
    '**Changing the look.** Leave the colors to CSS, and let JavaScript only switch a class: `element.classList.add("dark")`, `remove("dark")`, or `toggle("dark")`, which does whichever is needed.',
    '**Try your page.** Press **Run**, and your page starts below your code. Then click on it like a visitor. What you write with `console.log(…)` stands below the page.',
  ],
  sandboxCode: HELLO,
  sandboxSnippets: [
    snippet('Count', COUNTER),
    snippet('Light switch', live('<button id="switch">Light</button>\n<p>It\'s bright in here.</p>', 'const button = document.querySelector("#switch")\n\nbutton.addEventListener("click", () => {\n  document.body.classList.toggle("dark")\n})', '.dark {\n  background-color: midnightblue;\n  color: white;\n}')),
    snippet('Element not found', live('<button id="hello">Say hello</button>', '// A mistake: the page has no #helo\nconst button = document.querySelector("#helo")\nbutton.addEventListener("click", () => {\n  button.textContent = "Hello!"\n})')),
  ],
  readMore: MDN('Web/API/EventTarget/addEventListener', 'MDN: addEventListener'),
  challenges: [
    task('easy', 'Say hello', {
      prompt: 'The button waits for a click already, but then nothing happens. Let the paragraph `#answer` say `Hello!`',
      starter: live('<button id="hello">Say hello</button>\n<p id="answer"></p>', 'const button = document.querySelector("#hello")\nconst answer = document.querySelector("#answer")\n\nbutton.addEventListener("click", () => {\n  \n})'),
      hint: 'The text of an element is its `textContent`.',
      solution: HELLO,
      tests: [['Nothing is said before the click', text('#answer', '')], ['After the click it says Hello!', after([click('#hello')], text('#answer', 'Hello!'))]],
    }),
    task('easy', 'Where is the lamp?', {
      prompt: 'This page stops with an error, and the button does nothing. Run it, read the error, and repair the script.',
      starter: live('<button id="lamp">Turn on</button>\n<p id="room">It is dark.</p>', 'const button = document.querySelector("#light")\nconst room = document.querySelector("#room")\n\nbutton.addEventListener("click", () => {\n  room.textContent = "Let there be light!"\n})'),
      hint: 'Compare the id in the HTML with the one in `querySelector`.',
      solution: live('<button id="lamp">Turn on</button>\n<p id="room">It is dark.</p>', 'const button = document.querySelector("#lamp")\nconst room = document.querySelector("#room")\n\nbutton.addEventListener("click", () => {\n  room.textContent = "Let there be light!"\n})'),
      tests: [['It is dark at first', text('#room', 'It is dark.')], ['The button turns on the light', after([click('button')], text('#room', 'Let there be light!'))]],
    }),
    task('easy', 'Too early', {
      prompt: 'The cow says `Moo!` as soon as the page opens. It should wait for the click.',
      starter: live('<button id="cow">Pet the cow</button>\n<p id="sound"></p>', 'const button = document.querySelector("#cow")\nconst sound = document.querySelector("#sound")\n\nfunction moo() {\n  sound.textContent = "Moo!"\n}\n\nbutton.addEventListener("click", moo())'),
      hint: '`moo()` calls the function right away. `moo` only says which one it is.',
      solution: live('<button id="cow">Pet the cow</button>\n<p id="sound"></p>', 'const button = document.querySelector("#cow")\nconst sound = document.querySelector("#sound")\n\nfunction moo() {\n  sound.textContent = "Moo!"\n}\n\nbutton.addEventListener("click", moo)'),
      tests: [['The cow is quiet at first', text('#sound', '')], ['It says Moo! after the click', after([click('#cow')], text('#sound', 'Moo!'))]],
    }),
    task('medium', 'Count the sheep', {
      prompt: 'Each click is one more sheep. Show in `#count` how many there are.',
      starter: live('<button id="sheep">Another sheep</button>\n<p>Sheep: <strong id="count">0</strong></p>', 'const button = document.querySelector("#sheep")\nconst output = document.querySelector("#count")\nlet count = 0\n'),
      hint: 'In the function for the click, first make `count` larger by one. Then put it into `output.textContent`.',
      solution: live('<button id="sheep">Another sheep</button>\n<p>Sheep: <strong id="count">0</strong></p>', 'const button = document.querySelector("#sheep")\nconst output = document.querySelector("#count")\nlet count = 0\n\nbutton.addEventListener("click", () => {\n  count = count + 1\n  output.textContent = count\n})'),
      tests: [['It starts with 0', text('#count', '0')], ['One click, one sheep', after([click('#sheep')], text('#count', '1'))], ['Four clicks, four sheep', after(clicks('#sheep', 4), text('#count', '4'))]],
    }),
    task('medium', 'Good night', {
      prompt: 'The class `dark` is ready in the CSS. Let the button switch it on and off again on the whole page. The page itself is `document.body`.',
      starter: live('<button id="night">Day or night</button>\n<p>Owls like it dark.</p>', 'const button = document.querySelector("#night")\n', '.dark {\n  background-color: midnightblue;\n  color: white;\n}'),
      hint: '`document.body.classList` can `toggle` a class.',
      solution: live('<button id="night">Day or night</button>\n<p>Owls like it dark.</p>', 'const button = document.querySelector("#night")\n\nbutton.addEventListener("click", () => {\n  document.body.classList.toggle("dark")\n})', '.dark {\n  background-color: midnightblue;\n  color: white;\n}'),
      tests: [['It starts by day', count('body.dark', 0)], ['One click brings the night', after([click('#night')], exists('body.dark'))], ['The second one the day', after(clicks('#night', 2), count('body.dark', 0))]],
    }),
    task('medium', 'The secret', {
      prompt: 'The button shows the secret, and hides it again. The text of the button changes, too: `Hide` while the secret can be seen, otherwise `Show`.',
      starter: live(SECRET, 'const button = document.querySelector("#toggle")\nconst secret = document.querySelector("#secret")\n'),
      hint: 'First turn `secret.hidden` around with `!`. Then ask with `if` whether it is hidden now.',
      solution: live(SECRET, 'const button = document.querySelector("#toggle")\nconst secret = document.querySelector("#secret")\n\nbutton.addEventListener("click", () => {\n  secret.hidden = !secret.hidden\n  if (secret.hidden) {\n    button.textContent = "Show"\n  } else {\n    button.textContent = "Hide"\n  }\n})'),
      tests: [['It is secret at first', hidden('#secret')], ['One click shows it', after([click('#toggle')], shown('#secret'))], ['Now the button says Hide', after([click('#toggle')], text('#toggle', 'Hide'))], ['The second click hides it', after(clicks('#toggle', 2), hidden('#secret'))], ['And the button says Show again', after(clicks('#toggle', 2), text('#toggle', 'Show'))]],
    }),
    task('hard', 'More or less', {
      prompt: 'Choose how many cakes you want: `#more` adds one, `#less` takes one away. `#amount` starts at `1`, and never goes below `0`.',
      starter: live(SHOP, 'let amount = 1\n'),
      hint: 'You need two listeners. The one for `#less` only counts down `if (amount > 0)`.',
      solution: live(SHOP, 'const output = document.querySelector("#amount")\nlet amount = 1\n\ndocument.querySelector("#more").addEventListener("click", () => {\n  amount = amount + 1\n  output.textContent = amount\n})\n\ndocument.querySelector("#less").addEventListener("click", () => {\n  if (amount > 0) {\n    amount = amount - 1\n    output.textContent = amount\n  }\n})'),
      tests: [['It starts at 1', text('#amount', '1')], ['More adds one each time', after(clicks('#more', 2), text('#amount', '3'))], ['Less takes one away', after([click('#more'), click('#less')], text('#amount', '1'))], ['There are never fewer than 0', after(clicks('#less', 3), text('#amount', '0'))], ['After that, More goes on from 0', after([...clicks('#less', 3), click('#more')], text('#amount', '1'))]],
    }),
    task('hard', 'Traffic light', {
      prompt: 'Each click brings the next color: `Red`, `Green`, `Yellow`, and then `Red` again. Show the word in `#light`.',
      starter: live('<p id="light">Red</p>\n<button id="next">Next</button>', 'const colors = ["Red", "Green", "Yellow"]\nlet now = 0\n'),
      hint: '`now` is the place in the list. Add one, and when it reaches `colors.length`, go back to `0`.',
      solution: live('<p id="light">Red</p>\n<button id="next">Next</button>', 'const colors = ["Red", "Green", "Yellow"]\nlet now = 0\nconst light = document.querySelector("#light")\n\ndocument.querySelector("#next").addEventListener("click", () => {\n  now = now + 1\n  if (now === colors.length) {\n    now = 0\n  }\n  light.textContent = colors[now]\n})'),
      tests: [['It starts with Red', text('#light', 'Red')], ['Then comes Green', after(clicks('#next', 1), text('#light', 'Green'))], ['Then Yellow', after(clicks('#next', 2), text('#light', 'Yellow'))], ['Then Red again', after(clicks('#next', 3), text('#light', 'Red'))], ['And so on', after(clicks('#next', 7), text('#light', 'Green'))]],
    }),
    task('expert', 'What would you like?', {
      prompt: 'Whichever dish somebody clicks, `#order` says so: `You chose Soup.`\n\nDon\'t write three listeners by hand. `document.querySelectorAll(".dish")` finds all the buttons, and a `for … of` loop gives a listener to each.',
      starter: live(MENU, 'const order = document.querySelector("#order")\n'),
      hint: 'In the loop, `button.textContent` is the name of the dish. A template string puts it into the sentence: `` `You chose ${button.textContent}.` ``',
      solution: live(MENU, 'const order = document.querySelector("#order")\n\nfor (const button of document.querySelectorAll(".dish")) {\n  button.addEventListener("click", () => {\n    order.textContent = `You chose ${button.textContent}.`\n  })\n}'),
      tests: [['Nothing is chosen at first', text('#order', 'Nothing yet.')], ['Soup works', after([click('.dish:nth-of-type(1)')], text('#order', 'You chose Soup.'))], ['Pizza works', after([click('.dish:nth-of-type(2)')], text('#order', 'You chose Pizza.'))], ['The last one counts', after([click('.dish:nth-of-type(1)'), click('.dish:nth-of-type(3)')], text('#order', 'You chose Cake.'))], ['One line finds all the buttons', codeHas('querySelectorAll')]],
    }),
    task('expert', 'A growing list', {
      prompt: 'Write the whole page: a button `#add`, a button `#clear` and an empty `ul`.\n\n- each click on `#add` puts a new `li` at the end of the list: `Item 1`, `Item 2` and so on\n- `#clear` empties the list. After that, it starts with `Item 1` again',
      hint: '`document.createElement("li")` makes an element. Give it a text, then `list.append(item)`. With `list.textContent = ""` the list is empty.',
      solution: live('<button id="add">Add</button>\n<button id="clear">Clear</button>\n<ul></ul>', 'const list = document.querySelector("ul")\nlet count = 0\n\ndocument.querySelector("#add").addEventListener("click", () => {\n  count = count + 1\n  const item = document.createElement("li")\n  item.textContent = `Item ${count}`\n  list.append(item)\n})\n\ndocument.querySelector("#clear").addEventListener("click", () => {\n  count = 0\n  list.textContent = ""\n})'),
      tests: [['There is a list, and it is empty', exists('ul:not(:has(li))')], ['Each click adds an item', after(clicks('#add', 3), count('ul > li', 3))], ['The last one has the right number', after(clicks('#add', 3), text('ul > li:last-child', 'Item 3'))], ['Clear empties the list', after([...clicks('#add', 2), click('#clear')], count('li', 0))], ['Then it starts with Item 1 again', after([...clicks('#add', 2), click('#clear'), click('#add')], text('ul > li:first-child', 'Item 1'))]],
    }),
  ],
  questions: [
    mc('Which line finds `<p id="answer">`?', ['`document.querySelector("#answer")`', '`document.querySelector("answer")`', '`document.querySelector(".answer")`', '`document.querySelector("<p>")`'], 0, 'As in CSS, an id has a `#` in front. A dot is for a class, and a bare name for an element.', shows(live('<p id="answer"></p>', 'document.querySelector("#answer").textContent = "x"'), text('#answer', 'x'))),
    mc('What does `querySelector` give you if nothing on the page fits?', ['`null`', 'An empty element', 'The first element of the page', '`0`'], 0, 'There is nothing to give, so it is `null`. The next line, such as `button.addEventListener(…)`, then stops with an error.', shows(live('<p>x</p>', 'if (document.querySelector("#no") === null) document.querySelector("p").textContent = "yes"'), text('p', 'yes'))),
    mc('Why does the `<script>` stand at the end of the page?', ['So that the elements above it are there when it runs', 'Because it looks better there', 'So that visitors can\'t see it', 'It makes the page start more slowly'], 0, 'The browser reads the page from top to bottom. A script at the top would look for a button that isn\'t there yet.'),
    mc('When does the function in `button.addEventListener("click", greet)` run?', ['At each click on the button', 'As soon as the page opens', 'Only at the first click', 'When the mouse is above the button'], 0, 'The browser keeps the function and calls it again for every click.'),
    mc('What is wrong with `button.addEventListener("click", greet())`?', ['`greet` runs at once, and not at the click', 'It must be called `"onclick"`', 'A button can\'t have a listener', 'Nothing, it works'], 0, 'With `()` the function is called right there. Without them, you hand over the function itself.'),
    mc('What does `title.textContent = "New"` do?', ['It replaces the text of the element', 'It adds a word at the end of the text', 'It makes a new element', 'It only changes the text after a click'], 0, 'The old text is gone, and the page shows the new one at once.', shows(live('<h1>Old</h1>', 'const title = document.querySelector("h1")\ntitle.textContent = "New"'), text('h1', 'New'))),
    mc('A page counts clicks. Where does `let count = 0` belong?', ['Outside the function for the click', 'Inside the function, on its first line', 'Inside the function, on its last line', 'In the CSS'], 0, 'Inside the function, it would start at 0 again with every click, and the page would always show 1.'),
    mc('The page has the class `dark`. What does `document.body.classList.toggle("dark")` do now?', ['It takes the class away', 'It adds the class a second time', 'Nothing, because the class is there already', 'It deletes the rule in the CSS'], 0, '`toggle` adds a class that is missing, and takes away one that is there.', shows(live('<p>x</p>', 'document.body.classList.add("dark")\ndocument.body.classList.toggle("dark")'), count('body.dark', 0))),
    qShort('An element is stored in `box`. Which property do you set to `true` so that it can\'t be seen any more? Write only its name.', 'hidden', '`box.hidden = true` hides it, and `box.hidden = false` brings it back.', shows(live('<p id="box">x</p>', 'document.querySelector("#box").hidden = true'), hidden('#box'))),
  ],
})
