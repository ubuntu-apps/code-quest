// First steps: One after the other. Arrays, an index, next and previous with a wrap-around, loops over a list, and join.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, shows, snippet, task, text, type } from '../_builders.mjs'
import { both, find, on, script } from '../_script.mjs'

const SHOW = '<h1 id="place"></h1>\n<p id="number"></p>\n<button id="previous">Previous</button>\n<button id="next">Next</button>'
const PLACES = 'const places = ["Beach", "Forest", "Mountain"]\nlet index = 0'
const SHOW_PARTS = find({ place: '#place', number: '#number', previous: '#previous', next: '#next' })
const DRAW = 'function draw() {\n  place.textContent = places[index]\n  number.textContent = `${index + 1} of ${places.length}`\n}'
const NEXT = on('next', 'click', 'index = index + 1\nif (index === places.length) {\n  index = 0\n}\ndraw()')
const PREVIOUS = on('previous', 'click', 'index = index - 1\nif (index < 0) {\n  index = places.length - 1\n}\ndraw()')
const SHOW_JS = script(`${SHOW_PARTS}\n${PLACES}`, DRAW, NEXT, PREVIOUS, 'draw()')
const JOKE = '<p id="joke"></p>\n<button id="next">Next</button>'
const JOKES = 'const jokes = ["What is brown and sticky? A stick.", "Why was 6 afraid of 7? 7 ate 9.", "What do you call a fake noodle? An impasta."]'
const STOP = '<p id="page">Once upon a time</p>\n<button id="next">Turn the page</button>'
const PAGES = 'const pages = ["Once upon a time", "there was a button", "that nobody pressed.", "The end"]\nlet index = 0'
const LIST = '<p id="list"></p>\n<p id="total"></p>'
const ADD = '<label for="guest">Guest</label>\n<input id="guest">\n<button id="add">Add</button>\n<p id="guests">Nobody yet</p>'
const ADD_PARTS = find({ input: '#guest', button: '#add', guests: '#guests' })
const FIND = '<label for="word">An animal</label>\n<input id="word">\n<button id="go">Is it here?</button>\n<p id="answer"></p>'
const FIND_PARTS = find({ input: '#word', button: '#go', answer: '#answer' })
const QUIZ = '<p id="question"></p>\n<label for="answer">Your answer</label>\n<input id="answer">\n<button id="go">Check</button>\n<p id="points">Points: 0</p>'
const QUIZ_PARTS = find({ question: '#question', answer: '#answer', button: '#go', points: '#points' })
const QUIZ_DATA = 'const questions = ["2 + 2", "3 * 3", "10 - 7"]\nconst answers = ["4", "9", "3"]\nlet index = 0\nlet score = 0'
const add = (name) => [type('#guest', name), click('#add')]
const reply = (what) => [type('#answer', what), click('#go')]
const gives = (js, answer) => shows(live('<p></p>', `const p = document.querySelector("p")\n${js}`), text('p', answer))

export default makeTopic({
  id: 'slides',
  title: 'One after the other',
  paragraphs: [
    'Photos, jokes, the pages of a story: often there are several things, and the page shows one at a time. This show has three places:',
    code(...SHOW_JS.split('\n')),
    '**An array** keeps many things in one variable, in order. `places[0]` is the first one, because counting starts at 0. `places.length` is how many there are.',
    '**Where are we?** The page only has to remember a number, the `index`. `draw()` looks up what belongs to it. For people it shows `index + 1`, because nobody says "photo 0 of 3".',
    '**At the end.** With three things, the last index is 2. `places[3]` doesn\'t exist, and gives `undefined`. So `next` starts again at 0. Going back from 0 leads to the last one, `places.length - 1`.',
    '**A shorter way** to start again is the remainder: `(index + 1) % places.length`. For three places it gives 1, 2, 0, 1, 2, 0 …',
    '**Adding something.** `places.push("Lake")` puts it at the end. The show has four places then, without any other change.',
    '**All at once.** `for (const name of places)` goes through the whole list. And `places.join(", ")` makes one text of it, with a comma between the things.',
    '**Is it there?** `places.includes("Beach")` is `true` or `false`.',
  ],
  sandboxCode: live(SHOW, SHOW_JS),
  sandboxSnippets: [
    snippet('Add guests', live(ADD, script(`${ADD_PARTS}\nconst names = []`, on('button', 'click', 'names.push(input.value)\nguests.textContent = names.join(", ")')))),
    snippet('The whole list', live(LIST, 'const prices = [4, 2, 5]\nlet sum = 0\nfor (const price of prices) {\n  sum = sum + price\n}\ndocument.querySelector("#list").textContent = prices.join(" + ")\ndocument.querySelector("#total").textContent = `= ${sum}`')),
  ],
  readMore: MDN('Learn_web_development/Core/Scripting/Arrays', 'MDN: Arrays'),
  challenges: [
    task('easy', 'First and last', {
      prompt: 'Show the first animal in `#first`, and the last one in `#last`. Take them from the array.',
      ...both('<p>First: <strong id="first"></strong></p>\n<p>Last: <strong id="last"></strong></p>', 'const animals = ["ant", "bear", "cat", "zebra"]\n', 'const animals = ["ant", "bear", "cat", "zebra"]\ndocument.querySelector("#first").textContent = animals[0]\ndocument.querySelector("#last").textContent = animals[animals.length - 1]'),
      hint: 'The first index is 0. The last one is `animals.length - 1`.',
      tests: [['The first is the ant', text('#first', 'ant')], ['The last is the zebra', text('#last', 'zebra')], ['They come from the array', codeHas('animals\\s*(\\[|\\.at\\()')]],
    }),
    task('easy', 'How many?', {
      prompt: 'Show `4 friends: Ana, Ben, Cleo, Dan` in `#list`. Both the number and the names come from the array.',
      ...both('<p id="list"></p>', 'const friends = ["Ana", "Ben", "Cleo", "Dan"]\n', 'const friends = ["Ana", "Ben", "Cleo", "Dan"]\ndocument.querySelector("#list").textContent = `${friends.length} friends: ${friends.join(", ")}`'),
      hint: '`friends.length` and `friends.join(", ")`.',
      tests: [['The line is right', text('#list', '4 friends: Ana, Ben, Cleo, Dan')], ['The number is counted', codeHas('friends\\.length')], ['The names come from the array', codeHas('join|friends\\s*\\[|of\\s+friends')]],
    }),
    task('easy', 'The next joke', {
      prompt: 'The page shows the first joke. Let the button show the next one with each click. (Don\'t worry about the end yet.)',
      ...both(JOKE, `${find({ joke: '#joke', next: '#next' })}\n${JOKES}\nlet index = 0\n\njoke.textContent = jokes[index]\n`, script(`${find({ joke: '#joke', next: '#next' })}\n${JOKES}\nlet index = 0`, 'joke.textContent = jokes[index]', on('next', 'click', 'index = index + 1\njoke.textContent = jokes[index]'))),
      hint: 'First make `index` one bigger. Then show `jokes[index]`.',
      tests: [['It starts with the stick', text('#joke', 'What is brown and sticky? A stick.')], ['Then come the numbers', after([click('#next')], text('#joke', 'Why was 6 afraid of 7? 7 ate 9.'))], ['Then the noodle', after(clicks('#next', 2), text('#joke', 'What do you call a fake noodle? An impasta.'))]],
    }),
    task('medium', 'Round and round', {
      prompt: 'After the last place, this page shows nothing at all. Let it start again with the first one.',
      ...both('<h1 id="place"></h1>\n<button id="next">Next</button>', script(`${find({ place: '#place', next: '#next' })}\n${PLACES}`, 'place.textContent = places[index]', on('next', 'click', 'index = index + 1\nplace.textContent = places[index]')), script(`${find({ place: '#place', next: '#next' })}\n${PLACES}`, 'place.textContent = places[index]', on('next', 'click', 'index = index + 1\nif (index === places.length) {\n  index = 0\n}\nplace.textContent = places[index]'))),
      hint: 'When `index` is as big as `places.length`, there is nothing left. Set it back to 0.',
      tests: [['It starts at the beach', text('#place', 'Beach')], ['The third is the mountain', after(clicks('#next', 2), text('#place', 'Mountain'))], ['Then the beach again', after(clicks('#next', 3), text('#place', 'Beach'))], ['And on it goes', after(clicks('#next', 7), text('#place', 'Forest'))]],
    }),
    task('medium', 'The end', {
      prompt: 'A story shouldn\'t start again. When the last page is there, the button is disabled, and can\'t be pressed any more.',
      ...both(STOP, script(`${find({ page: '#page', next: '#next' })}\n${PAGES}`, on('next', 'click', 'index = index + 1\npage.textContent = pages[index]')), script(`${find({ page: '#page', next: '#next' })}\n${PAGES}`, on('next', 'click', 'index = index + 1\npage.textContent = pages[index]\nif (index === pages.length - 1) {\n  next.disabled = true\n}'))),
      hint: 'The last index is `pages.length - 1`. A button is switched off with `next.disabled = true`.',
      tests: [['The second page', after([click('#next')], text('#page', 'there was a button'))], ['You can still go on', after(clicks('#next', 2), count('#next:disabled', 0))], ['The last page', after(clicks('#next', 3), text('#page', 'The end'))], ['Then the button is off', after(clicks('#next', 3), exists('#next:disabled'))]],
    }),
    task('medium', 'The guest list', {
      prompt: 'Each click on `Add` puts the name into the array `names`. Then `#guests` shows them all, such as `Ana, Ben`, and the field is empty again.',
      ...both(ADD, `${ADD_PARTS}\nconst names = []\n`, script(`${ADD_PARTS}\nconst names = []`, on('button', 'click', 'names.push(input.value)\nguests.textContent = names.join(", ")\ninput.value = ""'))),
      hint: '`names.push(…)` adds, and `names.join(", ")` makes one text of them.',
      tests: [['Nobody is there at first', text('#guests', 'Nobody yet')], ['Ana is the first', after(add('Ana'), text('#guests', 'Ana'))], ['Ben is the second', after([...add('Ana'), ...add('Ben')], text('#guests', 'Ana, Ben'))], ['The field is empty', after(add('Ana'), exists('#guest[value=""]'))]],
    }),
    task('hard', 'What does it cost?', {
      prompt: 'Go through the prices with a loop, and add them up. `#total` shows `Total: $21`. It has to be right for any other prices, too.',
      ...both(LIST, 'const prices = [4, 2, 5, 10]\ndocument.querySelector("#list").textContent = prices.join(" + ")\n', 'const prices = [4, 2, 5, 10]\ndocument.querySelector("#list").textContent = prices.join(" + ")\n\nlet sum = 0\nfor (const price of prices) {\n  sum = sum + price\n}\ndocument.querySelector("#total").textContent = `Total: $${sum}`'),
      hint: 'Start with `let sum = 0` before the loop. In the loop, add one price at a time.',
      tests: [['The total is $21', text('#total', 'Total: $21')], ['There is a loop', codeHas('for\\s*\\(|forEach|reduce|while')]],
    }),
    task('hard', 'Back and forth', {
      prompt: 'Make the show complete: `Next` and `Previous`, both going round at the ends, and `#number` with the place in the list, such as `2 of 3`. All of it is already there when the page opens.',
      ...both(SHOW, `${SHOW_PARTS}\n${PLACES}\n`, SHOW_JS),
      hint: 'Write `draw()` first, and call it at the end of the script. For `Previous`, an index below 0 becomes `places.length - 1`.',
      tests: [['It starts at the beach', text('#place', 'Beach')], ['This is 1 of 3', text('#number', '1 of 3')], ['Next is the forest', after([click('#next')], text('#place', 'Forest'))], ['It goes round forward', after(clicks('#next', 3), text('#place', 'Beach'))], ['It goes round backward', after([click('#previous')], text('#place', 'Mountain'))], ['Then it is 3 of 3', after([click('#previous')], text('#number', '3 of 3'))], ['Back and forth is where you were', after([click('#next'), click('#previous')], text('#number', '1 of 3'))]],
    }),
    task('expert', 'Is it here?', {
      prompt: 'Whoever types an animal that is in the array reads `Yes, we have a lion.` For others it is `No, but we would like a unicorn.`, and the animal is added. So the next time, the answer is yes.\n\nCapital letters don\'t matter: `Lion` is the same as `lion`. The answer is written in small letters.',
      ...both(FIND, `${FIND_PARTS}\nconst animals = ["lion", "bear", "wolf"]\n`, script(`${FIND_PARTS}\nconst animals = ["lion", "bear", "wolf"]`, on('button', 'click', 'const animal = input.value.toLowerCase()\nif (animals.includes(animal)) {\n  answer.textContent = `Yes, we have a ${animal}.`\n} else {\n  answer.textContent = `No, but we would like a ${animal}.`\n  animals.push(animal)\n}'))),
      hint: 'Keep `input.value.toLowerCase()` in a variable, and use only that. Then ask with `animals.includes(…)`.',
      tests: (() => {
        const look = (what) => [type('#word', what), click('#go')]
        return [['There is a lion', after(look('lion'), text('#answer', 'Yes, we have a lion.'))], ['Capital letters don\'t matter', after(look('WOLF'), text('#answer', 'Yes, we have a wolf.'))], ['There is no unicorn', after(look('unicorn'), text('#answer', 'No, but we would like a unicorn.'))], ['Next time there is one', after([...look('unicorn'), ...look('Unicorn')], text('#answer', 'Yes, we have a unicorn.'))]]
      })(),
    }),
    task('expert', 'Three questions', {
      prompt: 'The two arrays belong together: `answers[0]` is the answer to `questions[0]`. The page asks one question after the other.\n\n- a right answer gives a point: `Points: 1`\n- right or wrong, the next question comes, and the field is empty\n- after the last one, `#question` says `Done!`, and the button is disabled',
      ...both(QUIZ, `${QUIZ_PARTS}\n${QUIZ_DATA}\n\nquestion.textContent = questions[index]\n`, script(`${QUIZ_PARTS}\n${QUIZ_DATA}`, 'question.textContent = questions[index]', on('button', 'click', 'if (answer.value === answers[index]) {\n  score = score + 1\n  points.textContent = `Points: ${score}`\n}\nanswer.value = ""\nindex = index + 1\nif (index < questions.length) {\n  question.textContent = questions[index]\n} else {\n  question.textContent = "Done!"\n  button.disabled = true\n}'))),
      hint: 'Compare first, as long as `index` still belongs to the old question. Only then make it bigger.',
      tests: [['It asks 2 + 2', text('#question', '2 + 2')], ['A right answer is a point', after(reply('4'), text('#points', 'Points: 1'))], ['A wrong one isn\'t', after(reply('5'), text('#points', 'Points: 0'))], ['Either way, the next one comes', after(reply('5'), text('#question', '3 * 3'))], ['The field is empty', after(reply('4'), exists('#answer[value=""]'))], ['Two of three are right', after([...reply('4'), ...reply('8'), ...reply('3')], text('#points', 'Points: 2'))], ['Then it is done', after([...reply('4'), ...reply('9'), ...reply('3')], text('#question', 'Done!'))], ['The button is off', after([...reply('4'), ...reply('9'), ...reply('3')], exists('#go:disabled'))]],
    }),
  ],
  questions: [
    mc('`const pets = ["cat", "dog", "fish"]`. What is `pets[1]`?', ['"dog"', '"cat"', '"fish"', '`undefined`'], 0, 'Counting starts at 0, so 1 is the second one.', gives('const pets = ["cat", "dog", "fish"]\np.textContent = pets[1]', 'dog')),
    mc('An array has 5 things. What is the index of the last one?', ['`4`', '`5`', '`6`', '`0`'], 0, 'The indexes are 0, 1, 2, 3 and 4.', gives('const list = [1, 2, 3, 4, 5]\np.textContent = list.length - 1', '4')),
    mc('What do you get from `["a", "b"][2]`?', ['`undefined`', '"b"', 'An error', '"a"'], 0, 'There is nothing at that place. JavaScript doesn\'t complain, so you have to pay attention yourself.', gives('p.textContent = String(["a", "b"][2])', 'undefined')),
    mc('`index` is 2, and there are 3 photos. What is `(index + 1) % 3`?', ['`0`', '`3`', '`1`', '`2`'], 0, '3 divided by 3 leaves no remainder. That is how a show starts again.', gives('p.textContent = String((2 + 1) % 3)', '0')),
    mc('What does `["red", "blue"].join(" and ")` give?', ['"red and blue"', '"redblue and "', '"and red and blue"', '`["red", "and", "blue"]`'], 0, 'The text only goes between the things.', gives('p.textContent = ["red", "blue"].join(" and ")', 'red and blue')),
    mc('How do you add "Lake" at the end of `places`?', ['`places.push("Lake")`', '`places.add("Lake")`', '`places + "Lake"`', '`places.length = "Lake"`'], 0, '`push` puts something behind the last one.', gives('const places = ["Sea"]\nplaces.push("Lake")\np.textContent = places.join()', 'Sea,Lake')),
    mc('What does `for (const name of names)` do?', ['It runs the block once for each name', 'It looks for the longest name', 'It gives all the names a number', 'It runs the block once'], 0, 'In each round, `name` is the next one.', gives('for (const name of ["a", "b"]) p.textContent += `${name}!`', 'a!b!')),
    mc('Why does the show write `index + 1` on the page?', ['People start counting at 1', 'The first photo is missing', 'The last photo is hidden', 'JavaScript starts counting at 1'], 0, 'For JavaScript, the first one has the index 0.'),
    qShort('`names` is an array. What do you write to get how many names there are?', 'names.length', 'There are no parentheses, because it is a property.', gives('const names = ["a", "b"]\np.textContent = names.length', '2')),
  ],
})
