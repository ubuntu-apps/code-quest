// Pages for everyone: Everything has a name. Labels, icon buttons, pictures, hidden words, changing names.
import { after, attribute, click, clicks, code, codeHas, codeHasNot, count, exists, focused, hidden, live, logged, makeTopic, mc, MDN, press, qShort, reload, saved, shown, snippet, store, style, task, text, type, wait } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const HIDDEN = '.only-heard {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip-path: inset(50%);\n}'
const CARDS = 'const things = [\n  { name: "Tent", price: 90 },\n  { name: "Rope", price: 12 },\n]'

export default makeTopic({
  id: 'names_for_all',
  title: 'Everything has a name',
  paragraphs: [
    'Some people can\'t see your page. They use a **screen reader**, a program that reads the page aloud. Others can\'t use a mouse, are deaf, forget easily, or only have one hand free because there is a baby in the other one. A good page works for all of them.',
    'It begins with names. A screen reader says what a thing is, and what it is called: "Save, button". But for a button with only `✕`, it says "Multiplication sign, button", or nothing at all.',
    '**Where the name comes from:** for a button, it is the text in it. For a field, it is the `label`. For a picture, it is `alt`.',
    '**If there is no text to see,** `aria-label` gives it a name:',
    code('<button aria-label="Close">✕</button>'),
    'From JavaScript, it is `button.ariaLabel = "Close"`, or `button.setAttribute("aria-label", "Close")`.',
    '**Ten buttons called "Delete"** don\'t help either: delete what? Take the name of the thing along: `Delete Tent`.',
    '**When a button changes, its name does, too:** a play button that turns into a pause button isn\'t called "Play" any more.',
    '**A picture that is only decoration** gets an empty `alt=""`. Then the screen reader skips it. Without any `alt`, it often reads out the name of the file.',
    '**A label that you can see is better** than one that you can\'t. It helps everybody.',
  ],
  sandboxCode: live('<ul id="list"></ul>', script(CARDS, 'for (const thing of things) {\n  const item = document.createElement("li")\n  const away = document.createElement("button")\n  away.textContent = "✕"\n  away.ariaLabel = `Delete ${thing.name}`\n  away.addEventListener("click", () => item.remove())\n  item.append(`${thing.name} `, away)\n  document.querySelector("#list").append(item)\n}')),
  sandboxSnippets: [
    snippet('Which buttons have no name?', live('<button>Save</button>\n<button><img src="cat.svg" width="30"></button>\n<button aria-label="Close">✕</button>\n<p>Look at the console.</p>', 'for (const button of document.querySelectorAll("button")) {\n  const name = button.ariaLabel ?? button.textContent.trim()\n  console.log(name === "" ? "No name!" : name)\n}')),
  ],
  readMore: MDN('Web/Accessibility/ARIA/Reference/Attributes/aria-label', 'MDN: aria-label'),
  challenges: [
    task('easy', 'What does this button do?', {
      prompt: 'The button only shows `✕`. Give it the name `Close` with JavaScript. What can be seen stays the same.',
      ...both('<button id="x">✕</button>', 'const button = document.querySelector("#x")\n', 'const button = document.querySelector("#x")\nbutton.ariaLabel = "Close"'),
      hint: '`button.ariaLabel = "Close"`',
      tests: [['Its name', attribute('#x', 'aria-label', 'Close')], ['Still to see', text('#x', '✕')]],
    }),
    task('easy', 'What is in the picture?', {
      prompt: 'Each picture should get its `alt` from the data: `words`. The line is only decoration (`words` is empty), and gets an empty `alt`.',
      ...both('<div id="all"></div>', script('const pictures = [\n  { file: "cat.svg", words: "A cat, asleep" },\n  { file: "mountain.svg", words: "" },\n]', 'for (const { file, words } of pictures) {\n  const picture = document.createElement("img")\n  picture.src = file\n  picture.width = 100\n  document.querySelector("#all").append(picture)\n}'), script('const pictures = [\n  { file: "cat.svg", words: "A cat, asleep" },\n  { file: "mountain.svg", words: "" },\n]', 'for (const { file, words } of pictures) {\n  const picture = document.createElement("img")\n  picture.src = file\n  picture.alt = words\n  picture.width = 100\n  document.querySelector("#all").append(picture)\n}')),
      hint: '`picture.alt = words`. An empty text is right here, too.',
      tests: [['The cat', attribute('#all img:nth-child(1)', 'alt', 'A cat, asleep')], ['Only decoration', attribute('#all img:nth-child(2)', 'alt', '')]],
    }),
    task('easy', 'Delete what?', {
      prompt: 'Both buttons are only called `Delete`. Give each one the name with its thing: `Delete Tent`, `Delete Rope`. To see, there is still only `Delete`.',
      ...both('<ul id="list"></ul>', script(CARDS, 'for (const thing of things) {\n  const item = document.createElement("li")\n  const away = document.createElement("button")\n  away.textContent = "Delete"\n  item.append(`${thing.name} `, away)\n  document.querySelector("#list").append(item)\n}'), script(CARDS, 'for (const thing of things) {\n  const item = document.createElement("li")\n  const away = document.createElement("button")\n  away.textContent = "Delete"\n  away.ariaLabel = `Delete ${thing.name}`\n  item.append(`${thing.name} `, away)\n  document.querySelector("#list").append(item)\n}')),
      hint: 'A template with `thing.name`, for `ariaLabel`.',
      tests: [['The first', attribute('li:nth-child(1) button', 'aria-label', 'Delete Tent')], ['The second', attribute('li:nth-child(2) button', 'aria-label', 'Delete Rope')], ['To see', text('li:nth-child(2) button', 'Delete')]],
    }),
    task('medium', 'Play and pause', {
      prompt: 'The button switches between `▶` and `⏸`. But it is always called `Play`. Its name should say what a click does **now**: `Play` or `Pause`.',
      ...both('<button id="go" aria-label="Play">▶</button>', script('let playing = false', listen('#go', 'playing = !playing\ndocument.querySelector("#go").textContent = playing ? "⏸" : "▶"')), script('let playing = false', listen('#go', 'playing = !playing\nconst button = document.querySelector("#go")\nbutton.textContent = playing ? "⏸" : "▶"\nbutton.ariaLabel = playing ? "Pause" : "Play"'))),
      hint: 'Change `ariaLabel` in the same place as the text.',
      tests: [['At first', attribute('#go', 'aria-label', 'Play')], ['While it plays', after([click('#go')], attribute('#go', 'aria-label', 'Pause'))], ['Stopped again', after(clicks('#go', 2), attribute('#go', 'aria-label', 'Play'))]],
    }),
    task('medium', 'Fields with a label', {
      prompt: 'The form is built from the list `fields`, but the fields only have a `placeholder`, which is gone as soon as somebody types. Give each a real `label` in front of it, connected with `for` and `id` (from `key`). The placeholder isn\'t needed any more.',
      ...both('<form id="form"></form>', script('const fields = [\n  { key: "name", words: "Your name" },\n  { key: "town", words: "Your town" },\n]', 'for (const { key, words } of fields) {\n  const row = document.createElement("p")\n  const field = document.createElement("input")\n  field.id = key\n  field.placeholder = words\n  row.append(field)\n  document.querySelector("#form").append(row)\n}'), script('const fields = [\n  { key: "name", words: "Your name" },\n  { key: "town", words: "Your town" },\n]', 'for (const { key, words } of fields) {\n  const row = document.createElement("p")\n  const label = document.createElement("label")\n  const field = document.createElement("input")\n  field.id = key\n  label.htmlFor = key\n  label.textContent = words\n  row.append(label, " ", field)\n  document.querySelector("#form").append(row)\n}')),
      hint: 'In JavaScript, the attribute `for` is called `htmlFor`: `label.htmlFor = key`.',
      tests: [['The label', text('label[for="name"]', 'Your name')], ['The second one', text('p:nth-child(2) label[for="town"]', 'Your town')], ['It belongs to a field', exists('#town')], ['No placeholder', count('[placeholder]', 0)]],
    }),
    task('medium', 'Only to be heard', {
      prompt: 'The number `3` in the basket is clear to everybody who sees the picture next to it. To everybody else, it is only "3". Add a `span` with the class `only-heard` after the number, with the text ` things in the basket` (or ` thing in the basket` for 1). The class is ready: it hides words from the eye, but not from the screen reader.',
      ...both('<button id="add">Add</button>\n<p>🧺 <b id="basket">0</b></p>', script('let many = 0', listen('#add', 'many = many + 1\ndocument.querySelector("#basket").textContent = many')), script('let many = 0', listen('#add', 'many = many + 1\nconst words = document.createElement("span")\nwords.className = "only-heard"\nwords.textContent = many === 1 ? " thing in the basket" : " things in the basket"\ndocument.querySelector("#basket").replaceChildren(String(many), words)')), HIDDEN),
      hint: '`replaceChildren(String(many), words)` replaces the number and the words at once. With `display: none`, a screen reader wouldn\'t say it either.',
      tests: [['One', after([click('#add')], text('#basket', '1 thing in the basket'))], ['Two', after(clicks('#add', 2), text('#basket', '2 things in the basket'))], ['Only one span', after(clicks('#add', 2), count('#basket .only-heard', 1))]],
    }),
    task('hard', 'Name the stars', {
      prompt: 'Five buttons with a star. Their names should be `1 star`, `2 stars` … `5 stars`. A click fills the stars up to there (`★`, the others `☆`), and `#info` says `You gave 3 stars` (or `1 star`). The chosen button gets `aria-pressed="true"`, all others `"false"`, also at first.',
      ...both('<div id="stars" role="group" aria-label="Your rating"></div>\n<p id="info"></p>', 'let given = 0\n', script('let given = 0', 'const inWords = (many) => (many === 1 ? "1 star" : `${many} stars`)', 'const buttons = [1, 2, 3, 4, 5].map((many) => {\n  const button = document.createElement("button")\n  button.ariaLabel = inWords(many)\n  button.addEventListener("click", () => {\n    given = many\n    draw()\n    document.querySelector("#info").textContent = `You gave ${inWords(many)}`\n  })\n  return button\n})\ndocument.querySelector("#stars").append(...buttons)', 'function draw() {\n  buttons.forEach((button, i) => {\n    button.textContent = i < given ? "★" : "☆"\n    button.setAttribute("aria-pressed", i + 1 === given)\n  })\n}', 'draw()')),
      hint: 'One function `inWords(many)` for the name and the message. Build the buttons once, and only change text and `aria-pressed` in `draw()`.',
      tests: [['The first name', attribute('#stars button:nth-child(1)', 'aria-label', '1 star')], ['The last name', attribute('#stars button:nth-child(5)', 'aria-label', '5 stars')], ['Filled', after([click('#stars button:nth-child(3)')], text('#stars button:nth-child(2)', '★'))], ['Not filled', after([click('#stars button:nth-child(3)')], text('#stars button:nth-child(4)', '☆'))], ['Pressed', after([click('#stars button:nth-child(3)')], exists('#stars button:nth-child(3)[aria-pressed="true"]'))], ['Only one', after([click('#stars button:nth-child(3)'), click('#stars button:nth-child(1)')], count('[aria-pressed="false"]', 4))], ['None at first', count('[aria-pressed="false"]', 5)], ['Said', after([click('#stars button:nth-child(1)')], text('#info', 'You gave 1 star'))]],
    }),
    task('hard', 'Which name counts?', {
      prompt: 'Write `nameOf(button)`: first `aria-label` counts, if there is one, and it isn\'t empty. Otherwise the text in it, without spaces at the ends. If there is none, the `alt` of a picture in it. If there is nothing at all: `no name`. The page then writes the names into the list.',
      ...both('<div id="all">\n  <button>Save</button>\n  <button aria-label="Close">✕</button>\n  <button> <img src="cat.svg" alt="Cats" width="20"> </button>\n  <button aria-label=""><img src="dog.svg" width="20"></button>\n</div>\n<ol id="names"></ol>', script('function nameOf(button) {\n  return button.textContent\n}', 'for (const button of document.querySelectorAll("#all button")) {\n  const item = document.createElement("li")\n  item.textContent = nameOf(button)\n  document.querySelector("#names").append(item)\n}'), script('function nameOf(button) {\n  return button.ariaLabel\n    || button.textContent.trim()\n    || button.querySelector("img")?.alt\n    || "no name"\n}', 'for (const button of document.querySelectorAll("#all button")) {\n  const item = document.createElement("li")\n  item.textContent = nameOf(button)\n  document.querySelector("#names").append(item)\n}')),
      hint: 'With `||`, the next one counts if the one before is empty: `a || b || c || "no name"`. And `?.`, because not every button has a picture.',
      tests: [['Its text', text('#names li:nth-child(1)', 'Save')], ['The label wins', text('#names li:nth-child(2)', 'Close')], ['The picture', text('#names li:nth-child(3)', 'Cats')], ['Nothing', text('#names li:nth-child(4)', 'no name')]],
    }),
    task('expert', 'The inspector', {
      prompt: 'Write `problems(area)`: it gives back a list of texts, one for each thing without a name, in the order on the page:\n\n- `button 2: no name` for a button without text and without `aria-label`\n- `img 1: no alt` for a picture without the attribute `alt` (an empty one is fine)\n- `input 1: no label` for a field without a label and without `aria-label`\n\nThe number counts the elements of this kind: 1 for the first. First come all the buttons, then the pictures, then the fields.',
      ...both('<div id="area">\n  <button>Save</button>\n  <button></button>\n  <img src="cat.svg" width="30">\n  <img src="dog.svg" alt="" width="30">\n  <input id="a">\n  <label>Town <input id="b"></label>\n  <label for="c">Zip</label> <input id="c">\n  <input aria-label="Street">\n</div>\n<ul id="list"></ul>', script('function problems(area) {\n  return []\n}', 'for (const words of problems(document.querySelector("#area"))) {\n  const item = document.createElement("li")\n  item.textContent = words\n  document.querySelector("#list").append(item)\n}'), script('function problems(area) {\n  const look = (tag, isGood, words) => [...area.querySelectorAll(tag)]\n    .flatMap((element, i) => (isGood(element) ? [] : [`${tag} ${i + 1}: ${words}`]))\n  return [\n    ...look("button", (button) => button.ariaLabel || button.textContent.trim(), "no name"),\n    ...look("img", (picture) => picture.hasAttribute("alt"), "no alt"),\n    ...look("input", (field) => field.ariaLabel || field.labels.length > 0, "no label"),\n  ]\n}', 'for (const words of problems(document.querySelector("#area"))) {\n  const item = document.createElement("li")\n  item.textContent = words\n  document.querySelector("#list").append(item)\n}'), '#area {\n  max-width: 300px;\n}'),
      hint: 'A field knows its labels: `field.labels` is a list, whether it is around it or connected with `for`. And `picture.hasAttribute("alt")`.',
      tests: [['The button', text('#list li:nth-child(1)', 'button 2: no name')], ['The picture', text('#list li:nth-child(2)', 'img 1: no alt')], ['The field', text('#list li:nth-child(3)', 'input 1: no label')], ['No more', count('#list li', 3)]],
    }),
    task('expert', 'The album', {
      prompt: 'Write the whole page: an album from a list with at least three pictures (such as `cat.svg`, `dog.svg`, `cake.svg`), each with words that say what is to be seen.\n\n- one `#picture` (an `img`) with the right `alt`\n- buttons `#back` and `#next` that only show `←` and `→`, with the names `Previous picture` and `Next picture`; they go around in a circle\n- `#where` says `Picture 1 of 3` (or how many you have)\n- a heart `#like`: `♡` or `♥`; its name is `Like this picture` or `Don\'t like it any more`. Each picture has its own heart',
      hint: 'The state: which one is shown, and for each picture whether it is `liked`. One `draw()` sets everything, also the names.',
      solution: live('<img id="picture" width="200">\n<p>\n  <button id="back" aria-label="Previous picture">←</button>\n  <button id="next" aria-label="Next picture">→</button>\n  <button id="like"></button>\n</p>\n<p id="where"></p>', script('const pictures = [\n  { file: "cat.svg", words: "A cat", liked: false },\n  { file: "dog.svg", words: "A dog", liked: false },\n  { file: "cake.svg", words: "A cake with candles", liked: false },\n]\nlet at = 0', 'function draw() {\n  const { file, words, liked } = pictures[at]\n  const picture = document.querySelector("#picture")\n  const like = document.querySelector("#like")\n  picture.src = file\n  picture.alt = words\n  like.textContent = liked ? "♥" : "♡"\n  like.ariaLabel = liked ? "Don\'t like it any more" : "Like this picture"\n  document.querySelector("#where").textContent = `Picture ${at + 1} of ${pictures.length}`\n}', 'function go(by) {\n  at = (at + by + pictures.length) % pictures.length\n  draw()\n}', listen('#back', 'go(-1)'), listen('#next', 'go(1)'), listen('#like', 'pictures[at].liked = !pictures[at].liked\ndraw()'), 'draw()')),
      tests: [['A picture with alt', exists('#picture[src][alt]:not([alt=""])')], ['Names', attribute('#next', 'aria-label', 'Next picture')], ['Back, too', attribute('#back', 'aria-label', 'Previous picture')], ['The heart', attribute('#like', 'aria-label', 'Like this picture')], ['It is liked', after([click('#like')], attribute('#like', 'aria-label', 'Don\'t like it any more'))], ['To see', after([click('#like')], text('#like', '♥'))], ['Not the next one', after([click('#like'), click('#next')], text('#like', '♡'))], ['There and back', after([click('#like'), click('#next'), click('#back')], text('#like', '♥'))]],
    }),
  ],
  questions: [
    mc('What does a screen reader do?', ['It reads the page aloud', 'It makes the page darker', 'It takes a picture of the page', 'It prints the page'], 0, 'For people who can\'t see the page, or not well.'),
    mc('A button only shows `✕`. How does it get a good name?', ['`aria-label="Close"`', '`class="close"`', '`id="close"`', 'It has one already'], 0, 'Classes and ids are never read aloud.'),
    mc('Where does the name of a normal button come from?', ['The text in it', 'Its color', 'Its `id`', 'The file'], 0, 'If there is text, it needs no `aria-label`.'),
    mc('A picture is only decoration. What do you write?', ['`alt=""`', 'No `alt` at all', '`alt="picture"`', '`alt="decoration"`'], 0, 'Then the screen reader skips it.'),
    mc('Why isn\'t a `placeholder` enough as a name for a field?', ['It is gone as soon as somebody types', 'It is too colorful', 'It isn\'t allowed in forms', 'It is always in English'], 0, 'And it is often hard to read. Use a `label`.'),
    mc('Ten buttons in a list are all called "Delete". What is better?', ['`Delete Tent`, `Delete Rope` …', '`Delete 1`, only for the first', 'No names at all', '`Button`'], 0, 'So everybody knows what will be deleted.'),
    mc('Words in an element with `display: none`: who gets them?', ['Nobody, not even a screen reader', 'Only screen readers', 'Everybody', 'Only the mouse'], 0, 'To hide something only from the eye, it needs a class such as `only-heard`.'),
    mc('What is `alt` after `document.createElement("img").alt`?', ['An empty text', '`null`', 'The name of the file', 'An error'], 0, 'But the attribute isn\'t there: `hasAttribute("alt")` is `false`.', gives('document.createElement("img").alt === ""', 'true')),
    qShort('The attribute `for` of a label has another name in JavaScript: `label.___ = "town"`', 'htmlFor', 'Because `for` already means a loop.'),
  ],
})
