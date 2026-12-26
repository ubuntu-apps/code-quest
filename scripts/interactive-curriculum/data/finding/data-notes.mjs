// Finding: Notes on elements. data- attributes, dataset, one function for many buttons, filtering.
import { after, attribute, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, each, find, gives, listen, script } from '../_script.mjs'

const MENU = '<button data-price="3">Tea</button>\n<button data-price="5">Cake</button>\n<button data-price="4">Juice</button>\n<p>To pay: $<span id="total">0</span></p>'
const PAY = script(`${find({ total: '#total' })}\nlet sum = 0`, each('button', 'button', 'sum = sum + Number(button.dataset.price)\ntotal.textContent = sum'))
const COLORS = '<div id="wall">My wall</div>\n<button data-color="gold">Sunny</button>\n<button data-color="pink">Sweet</button>\n<button data-color="lightblue">Fresh</button>'
const WALL = '#wall {\n  padding: 20px;\n}'
const PETS = '<button data-show="cat">Cats</button>\n<button data-show="dog">Dogs</button>\n<button data-show="all">All</button>\n<ul>\n  <li data-kind="cat">Mia</li>\n  <li data-kind="dog">Rex</li>\n  <li data-kind="cat">Tiger</li>\n  <li data-kind="dog">Bella</li>\n</ul>'
const QUIZ = '<p>Which one is a fish?</p>\n<button data-right="false">Whale</button>\n<button data-right="true">Shark</button>\n<button data-right="false">Octopus</button>\n<p id="answer"></p>'

export default makeTopic({
  id: 'data_notes',
  title: 'Notes on elements',
  paragraphs: [
    'What does each of these buttons cost? You could write it into the script. But then the name stands in the HTML and the price somewhere else. With `data-`, you stick a note onto the element itself:',
    code(...live(MENU, PAY).split('\n')),
    '**In the HTML** you may invent any name, as long as it starts with `data-`: `data-price`, `data-color`, `data-kind`. Nobody sees it on the page.',
    '**In JavaScript** all the notes are in `dataset`, without the `data-`: `button.dataset.price`. A hyphen becomes a capital letter, so `data-best-before` is `dataset.bestBefore`.',
    '**A note is always text.** `data-price="3"` gives `"3"`, and `data-right="false"` gives `"false"`. That\'s a text, too, and an `if` would take it for true. So compare: `button.dataset.right === "true"`.',
    '**Writing a note.** `item.dataset.done = "yes"` sets it, or changes it. CSS can see that, too: `[data-done="yes"] { … }`.',
    '**One script for everything.** A new button with a new price needs no change in JavaScript. That\'s the best thing about it.',
    '**Not for secrets.** Everybody can look into the HTML of a page. So the right answer of a real exam doesn\'t belong there.',
  ],
  sandboxCode: live(MENU, PAY),
  sandboxSnippets: [
    snippet('Paint the wall', live(COLORS, script(find({ wall: '#wall' }), each('button', 'button', 'wall.style.backgroundColor = button.dataset.color')), WALL)),
    snippet('Only cats', live(PETS, each('button', 'button', 'for (const pet of document.querySelectorAll("li")) {\n  const wanted = button.dataset.show\n  pet.hidden = wanted !== "all" && pet.dataset.kind !== wanted\n}'))),
  ],
  readMore: MDN('Web/HTML/How_to/Use_data_attributes', 'MDN: Using data attributes'),
  challenges: [
    task('easy', 'Read the note', {
      prompt: 'The box has a note: where it comes from. Show it in `#from`.',
      ...both('<div id="box" data-from="Peru">A box</div>\n<p>From: <strong id="from"></strong></p>', 'const box = document.querySelector("#box")\n', 'const box = document.querySelector("#box")\ndocument.querySelector("#from").textContent = box.dataset.from'),
      hint: '`data-from` is `box.dataset.from`.',
      tests: [['It is from Peru', text('#from', 'Peru')], ['The script reads the note', codeHas('dataset|getAttribute')]],
    }),
    task('easy', 'Three colors, one loop', {
      prompt: 'Each button has a note with a color. A click paints the wall in it.',
      ...both(COLORS, script(find({ wall: '#wall' }), each('button', 'button', '')), script(find({ wall: '#wall' }), each('button', 'button', 'wall.style.backgroundColor = button.dataset.color')), WALL),
      hint: 'One line in the listener: `wall.style.backgroundColor = button.dataset.color`.',
      tests: [['Sunny is gold', after([click('button:nth-of-type(1)')], style('#wall', 'background-color', 'gold'))], ['Sweet is pink', after([click('button:nth-of-type(2)')], style('#wall', 'background-color', 'pink'))], ['Fresh is light blue', after([click('button:nth-of-type(3)')], style('#wall', 'background-color', 'lightblue'))]],
    }),
    task('easy', '035?', {
      prompt: 'Tea and cake cost $8 together, but this page says $035. Repair the sum.',
      ...both(MENU, PAY.replace('Number(button.dataset.price)', 'button.dataset.price'), PAY),
      hint: 'A note is always text. You know how to make a number of it.',
      tests: [['Tea and cake', after([click('button:nth-of-type(1)'), click('button:nth-of-type(2)')], text('#total', '8'))], ['Three juices', after(clicks('button:nth-of-type(3)', 3), text('#total', '12'))]],
    }),
    task('medium', 'Everybody is right', {
      prompt: 'This quiz praises every answer. `#answer` should say `Yes!` for the shark, and `Try again.` for the others. Find the mistake in the question of the `if`.',
      ...both(QUIZ, script(find({ answer: '#answer' }), each('button', 'button', 'if (button.dataset.right) {\n  answer.textContent = "Yes!"\n} else {\n  answer.textContent = "Try again."\n}')), script(find({ answer: '#answer' }), each('button', 'button', 'if (button.dataset.right === "true") {\n  answer.textContent = "Yes!"\n} else {\n  answer.textContent = "Try again."\n}'))),
      hint: '`"false"` is a text that isn\'t empty, so an `if` takes it for true. Compare it with `"true"`.',
      tests: [['The shark is right', after([click('button:nth-of-type(2)')], text('#answer', 'Yes!'))], ['The whale isn\'t', after([click('button:nth-of-type(1)')], text('#answer', 'Try again.'))], ['The octopus isn\'t either', after([click('button:nth-of-type(3)')], text('#answer', 'Try again.'))]],
    }),
    task('medium', 'Best before', {
      prompt: 'Each food has the note `data-best-before` with a year. Give the class `old` to everything that is from before 2027. (`Number(…)` makes a number of the note.)',
      ...both('<ul>\n  <li data-best-before="2026">Milk</li>\n  <li data-best-before="2029">Rice</li>\n  <li data-best-before="2027">Honey</li>\n  <li data-best-before="2024">Jam</li>\n</ul>', '', 'for (const food of document.querySelectorAll("li")) {\n  if (Number(food.dataset.bestBefore) < 2027) {\n    food.classList.add("old")\n  }\n}', '.old {\n  color: red;\n}'),
      hint: 'A hyphen becomes a capital letter: `food.dataset.bestBefore`.',
      tests: [['Two are old', count('.old', 2)], ['The milk is', exists('li.old[data-best-before="2026"]')], ['The jam is', exists('li.old[data-best-before="2024"]')], ['The script decides it', codeHas('<|>')]],
    }),
    task('medium', 'Done', {
      prompt: 'Each task has the note `data-done="no"`. A click on it changes the note to `yes`, and the next click back to `no`. The CSS does the rest.',
      ...both('<ul>\n  <li data-done="no">Wash the car</li>\n  <li data-done="no">Call Grandma</li>\n</ul>', '', each('li', 'item', 'if (item.dataset.done === "yes") {\n  item.dataset.done = "no"\n} else {\n  item.dataset.done = "yes"\n}'), '[data-done="yes"] {\n  text-decoration: line-through;\n}'),
      hint: '`item.dataset.done` can be read, and written.',
      tests: [['The car is washed', after([click('li:nth-child(1)')], attribute('li:nth-child(1)', 'data-done', 'yes'))], ['Grandma waits', after([click('li:nth-child(1)')], attribute('li:nth-child(2)', 'data-done', 'no'))], ['It is crossed out', after([click('li:nth-child(1)')], style('li:nth-child(1)', 'text-decoration', 'line-through'))], ['Two clicks take it back', after(clicks('li:nth-child(1)', 2), attribute('li:nth-child(1)', 'data-done', 'no'))]],
    }),
    task('hard', 'Cats, dogs, all', {
      prompt: 'A click on a button only shows the pets whose `data-kind` fits its `data-show`. `All` shows everybody again.',
      ...both(PETS, '', each('button', 'button', 'const wanted = button.dataset.show\nfor (const pet of document.querySelectorAll("li")) {\n  pet.hidden = wanted !== "all" && pet.dataset.kind !== wanted\n}')),
      hint: 'In the listener, go through all the pets. A pet is hidden if `wanted` isn\'t `"all"` **and** isn\'t its kind.',
      tests: [['Two cats', after([click('[data-show="cat"]')], count('li:not([hidden])', 2))], ['Rex is hidden', after([click('[data-show="cat"]')], hidden('li[data-kind="dog"]'))], ['Then the dogs', after([click('[data-show="cat"]'), click('[data-show="dog"]')], shown('li[data-kind="dog"]'))], ['No cats now', after([click('[data-show="cat"]'), click('[data-show="dog"]')], hidden('li[data-kind="cat"]'))], ['All of them', after([click('[data-show="cat"]'), click('[data-show="all"]')], count('li:not([hidden])', 4))]],
    }),
    task('hard', 'Only three left', {
      prompt: 'Each product has a note with how many are left. A click on its button sells one: the note goes down by 1, and the button says how many are left, such as `Buy (2 left)`. At 0 it says `Sold out`, and is disabled.',
      ...both('<button data-left="3">Buy (3 left)</button>\n<button data-left="1">Buy (1 left)</button>', '', each('button', 'button', 'const left = Number(button.dataset.left) - 1\nbutton.dataset.left = left\nif (left === 0) {\n  button.textContent = "Sold out"\n  button.disabled = true\n} else {\n  button.textContent = `Buy (${left} left)`\n}')),
      hint: 'Read the note into a variable, minus 1, and write it back. Then decide what the button says.',
      tests: [['Two left', after([click('button:nth-of-type(1)')], text('button:nth-of-type(1)', 'Buy (2 left)'))], ['The note knows it', after([click('button:nth-of-type(1)')], attribute('button:nth-of-type(1)', 'data-left', '2'))], ['The other one is sold out', after([click('button:nth-of-type(2)')], text('button:nth-of-type(2)', 'Sold out'))], ['It is disabled', after([click('button:nth-of-type(2)')], count('button:disabled', 1))], ['Three clicks', after(clicks('button:nth-of-type(1)', 3), text('button:nth-of-type(1)', 'Sold out'))]],
    }),
    task('expert', 'Cheap first', {
      prompt: 'The field says how much somebody wants to spend. While they type, only the things that cost at most that much can be seen, and `#info` says how many, such as `2 things`. An empty field shows everything.',
      ...both('<label for="money">At most $</label>\n<input id="money" type="number">\n<p id="info">4 things</p>\n<ul>\n  <li data-price="4">Pencil</li>\n  <li data-price="12">Ball</li>\n  <li data-price="35">Lamp</li>\n  <li data-price="9">Cup</li>\n</ul>', `${find({ money: '#money', info: '#info' })}\n`, script(find({ money: '#money', info: '#info' }), listen('#money', 'let seen = 0\nfor (const thing of document.querySelectorAll("li")) {\n  const fits = money.value === "" || Number(thing.dataset.price) <= Number(money.value)\n  thing.hidden = !fits\n  if (fits) {\n    seen = seen + 1\n  }\n}\ninfo.textContent = `${seen} things`', 'input'))),
      hint: 'First work out in a variable whether the thing fits: the field is empty, or the price is small enough. Compare numbers, not texts: `"9" < "12"` is `false`!',
      tests: [['Two for $10', after([type('#money', '10')], count('li:not([hidden])', 2))], ['It says so', after([type('#money', '10')], text('#info', '2 things'))], ['Exactly $12 is enough for the ball', after([type('#money', '12')], text('#info', '3 things'))], ['Nothing for $1', after([type('#money', '1')], text('#info', '0 things'))], ['Empty shows everything', after([type('#money', '1'), type('#money', '')], text('#info', '4 things'))]],
    }),
    task('expert', 'The piano', {
      prompt: 'Write the whole page: at least three buttons, each with the note `data-tone`, such as `data-tone="Do"`, and a paragraph `#melody`.\n\nEach click adds the tone of its button to the melody, with a space between them: `Do Mi Do`. There is only one loop, and it also works for new buttons.',
      hint: '`melody.textContent += …` adds something. A space at the end isn\'t seen.',
      solution: live('<button data-tone="Do">C</button>\n<button data-tone="Re">D</button>\n<button data-tone="Mi">E</button>\n<p id="melody"></p>', script(find({ melody: '#melody' }), each('[data-tone]', 'button', 'melody.textContent += `${button.dataset.tone} `'))),
      tests: [['There are at least three', exists('button[data-tone] ~ button[data-tone] ~ button[data-tone]')], ['Nothing is played at first', text('#melody', '')], ['One tone', after([click('button[data-tone]')], exists('#melody:not(:empty)'))], ['The tone comes from the note', codeHas('dataset\\.tone|getAttribute\\(\\s*["\']data-tone')], ['There is one loop', codeHas('querySelectorAll')]],
    }),
  ],
  questions: [
    mc('How do you read the note `data-size="5"`?', ['`element.dataset.size`', '`element.data.size`', '`element.size`', '`element.dataset["data-size"]`'], 0, 'Without the `data-`.', gives('document.querySelector("p").dataset.size', '5', '<p data-size="5">x</p>')),
    mc('What does `data-size="5"` give you, 5 or something else?', ['The text `"5"`', 'The number `5`', 'An array with 5 things', '`true`'], 0, 'Use `Number(…)` before you calculate with it.', gives('typeof document.querySelector("p").dataset.size', 'string', '<p data-size="5">x</p>')),
    mc('What is `data-first-name` called in `dataset`?', ['`firstName`', '`first-name`', '`name`', '`dataFirstName`'], 0, 'The hyphen goes away, and the next letter is a capital.', gives('document.querySelector("p").dataset.firstName', 'Ada', '<p data-first-name="Ada">x</p>')),
    mc('`<p data-open="false">`. Does the block after `if (p.dataset.open)` run?', ['Yes, because `"false"` is a text that isn\'t empty', 'No, because it is false', 'Only after a click', 'No, there is an error'], 0, 'Compare instead: `p.dataset.open === "true"`.', gives('document.querySelector("p").dataset.open ? "yes" : "no"', 'yes', '<p data-open="false">x</p>')),
    mc('What does a visitor see of `data-price="3"`?', ['Nothing', 'The number 3', 'A price tag', 'The text "data-price"'], 0, 'Unless they look into the HTML of the page.'),
    mc('Which selector picks the elements with the note `data-kind="cat"`?', ['`[data-kind="cat"]`', '`.data-kind-cat`', '`#cat`', '`data-kind.cat`'], 0, 'Square brackets are for attributes, in CSS and in `querySelector`.', gives('document.querySelectorAll(\'[data-kind="cat"]\').length', '1', '<p data-kind="cat">x</p><p data-kind="dog">y</p>')),
    mc('What does `item.dataset.done = "yes"` do in the HTML?', ['It sets `data-done="yes"`', 'It adds the class `done`', 'It writes "yes" on the page', 'Nothing'], 0, 'So CSS can react to it.', does('<p>x</p>', 'document.querySelector("p").dataset.done = "yes"', attribute('p', 'data-done', 'yes'))),
    mc('What is `"9" < "12"`?', ['`false`, because they are compared like words', '`true`, because 9 is less than 12', 'An error', '`3`'], 0, '"9" comes after "1", as in a dictionary. Turn notes into numbers first.', gives('"9" < "12"', 'false')),
    qShort('Which property of an element holds all its notes? Write only its name.', 'dataset', 'As in `button.dataset.price`.', gives('document.querySelector("p").dataset.a', '1', '<p data-a="1">x</p>')),
  ],
})
