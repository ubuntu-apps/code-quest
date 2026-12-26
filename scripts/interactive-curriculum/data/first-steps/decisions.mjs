// First steps: The page decides. if, else if, else, comparisons, && and ||, and the change event of a select.
import { after, click, clicks, code, exists, live, makeTopic, mc, MDN, qShort, shows, snippet, task, text, type } from '../_builders.mjs'
import { both, find, on, script } from '../_script.mjs'

const ask = (label, button, kind = '') => `<label for="input">${label}</label>\n<input id="input"${kind ? ` type="${kind}"` : ''}>\n<button id="go">${button}</button>\n<p id="answer"></p>`
const PARTS = find({ input: '#input', button: '#go', answer: '#answer' })
const decide = (body) => script(PARTS, on('button', 'click', body))
const say = (what) => [type('#input', String(what)), click('#go')]
const answers = (label, what, answer) => [label, after(say(what), text('#answer', answer))]

const DOOR = ask('The secret word', 'Knock')
const TICKET = ask('Your age', 'Ticket, please', 'number')
const WEATHER = ask('Degrees outside', 'What do I wear?', 'number')
const GRADE = ask('Points, from 0 to 100', 'My grade', 'number')
const YEAR = ask('A year', 'Is it a leap year?', 'number')
const RIDE = '<label for="height">Height in inches</label>\n<input id="height" type="number">\n<label for="age">Age</label>\n<input id="age" type="number">\n<button id="go">May I ride?</button>\n<p id="answer"></p>'
const RIDE_PARTS = find({ height: '#height', age: '#age', button: '#go', answer: '#answer' })
const ride = (height, age) => [type('#height', String(height)), type('#age', String(age)), click('#go')]
const DAYS = '<label for="day">Today is</label>\n<select id="day">\n  <option>Monday</option>\n  <option>Friday</option>\n  <option>Saturday</option>\n  <option>Sunday</option>\n</select>\n<p id="answer">Off to school!</p>'
const DAY_PARTS = find({ day: '#day', answer: '#answer' })
const HANDS = '<p>I take the rock. And you?</p>\n<button id="rock">Rock</button>\n<button id="paper">Paper</button>\n<button id="scissors">Scissors</button>\n<p id="answer"></p>'
const hand = (name, sentence) => `document.querySelector("#${name}").addEventListener("click", () => {\n  answer.textContent = "${sentence}"\n})`
const gives = (js, answer) => shows(live('<p></p>', `const p = document.querySelector("p")\n${js}`), text('p', answer))
const OPEN = decide('if (input.value === "banana") {\n  answer.textContent = "Come in!"\n} else {\n  answer.textContent = "Go away!"\n}')

export default makeTopic({
  id: 'decisions',
  title: 'The page decides',
  paragraphs: [
    'A page that always says the same is a poster. With `if`, it gives different answers. This door only opens for the right word (psst, it\'s `banana`):',
    code(...live(DOOR, OPEN).split('\n')),
    '**The question** stands between the parentheses, and its answer is `true` or `false`. If it\'s `true`, the first block runs, otherwise the one after `else`.',
    '**Comparing.** `===` asks whether two things are equal, and `!==` whether they are different. For numbers there are also `<`, `>`, `<=` (at most) and `>=` (at least).',
    '**One `=` or three?** A single `=` doesn\'t ask anything. It **stores** something. `if (word = "banana")` puts the banana into the variable, and lets everybody in.',
    '**More than two ways.** `else if` asks the next question, but only if the ones before were `false`. So the order matters:',
    code('if (degrees < 32) {', '  answer.textContent = "Ice!"', '} else if (degrees < 60) {', '  answer.textContent = "Cool."', '} else {', '  answer.textContent = "Warm."', '}'),
    '**Two questions at once.** `&&` means **and**: both have to be true. `||` means **or**: one is enough.',
    '**Choosing from a list.** A `select` has a `value`, too. Its event is `change`, which comes when somebody has picked something else.',
    '**Numbers first.** The value of a field is text, so turn it into a number with `Number(…)` before you compare it with one.',
  ],
  sandboxCode: live(DOOR, OPEN),
  sandboxSnippets: [
    snippet('Three answers', live(WEATHER, decide('const degrees = Number(input.value)\nif (degrees < 32) {\n  answer.textContent = "Ice!"\n} else if (degrees < 60) {\n  answer.textContent = "Cool."\n} else {\n  answer.textContent = "Warm."\n}'))),
    snippet('Choose a day', live(DAYS, script(DAY_PARTS, on('day', 'change', 'answer.textContent = `So it\'s ${day.value}.`')))),
  ],
  readMore: MDN('Learn_web_development/Core/Scripting/Conditionals', 'MDN: Making decisions in your code'),
  challenges: [
    task('easy', 'The secret word', {
      prompt: 'Whoever types `pickle` reads `Come in!` Everybody else reads `Go away!`',
      ...both(DOOR, decide(''), OPEN.replace('banana', 'pickle')),
      hint: '`if (input.value === "pickle")`, then `else`. Each has its own block between `{` and `}`.',
      tests: [answers('The right word opens the door', 'pickle', 'Come in!'), answers('A wrong word doesn\'t', 'cucumber', 'Go away!'), answers('No word doesn\'t either', '', 'Go away!')],
    }),
    task('easy', 'Tickets', {
      prompt: 'Children **under** 12 pay $5: `Child: $5`. Everybody else pays $9: `Adult: $9`.',
      ...both(TICKET, decide('const age = Number(input.value)\n'), decide('const age = Number(input.value)\nif (age < 12) {\n  answer.textContent = "Child: $5"\n} else {\n  answer.textContent = "Adult: $9"\n}')),
      hint: 'Under 12 is `age < 12`.',
      tests: [answers('Somebody of 7 is a child', 7, 'Child: $5'), answers('At 11 you still are', 11, 'Child: $5'), answers('At 12 you aren\'t any more', 12, 'Adult: $9'), answers('And not at 80', 80, 'Adult: $9')],
    }),
    task('easy', 'Everybody gets in', {
      prompt: 'This door opens for every word. Try it, and repair the question.',
      ...both(DOOR, decide('let word = input.value\nif (word = "banana") {\n  answer.textContent = "Come in!"\n} else {\n  answer.textContent = "Go away!"\n}'), decide('let word = input.value\nif (word === "banana") {\n  answer.textContent = "Come in!"\n} else {\n  answer.textContent = "Go away!"\n}')),
      hint: 'One `=` stores something. How many do you need to compare?',
      tests: [answers('The right word still works', 'banana', 'Come in!'), answers('A wrong one doesn\'t', 'apple', 'Go away!')],
    }),
    task('medium', 'What do I wear?', {
      prompt: 'The page helps you get dressed:\n\n- below 40 degrees: `Take a coat.`\n- from 40 to 64: `Take a sweater.`\n- from 65 on: `T-shirt weather!`',
      ...both(WEATHER, decide('const degrees = Number(input.value)\n'), decide('const degrees = Number(input.value)\nif (degrees < 40) {\n  answer.textContent = "Take a coat."\n} else if (degrees < 65) {\n  answer.textContent = "Take a sweater."\n} else {\n  answer.textContent = "T-shirt weather!"\n}')),
      hint: 'Ask for the lowest first. After `degrees < 40`, the next question is only `else if (degrees < 65)`.',
      tests: [answers('20 needs a coat', 20, 'Take a coat.'), answers('39 does, too', 39, 'Take a coat.'), answers('40 is for a sweater', 40, 'Take a sweater.'), answers('64 is, too', 64, 'Take a sweater.'), answers('65 is T-shirt weather', 65, 'T-shirt weather!')],
    }),
    task('medium', 'The big wheel', {
      prompt: 'You may ride if you are at least 48 inches tall **and** at least 8 years old: `Hop on!` Otherwise it\'s `Not today.`',
      ...both(RIDE, script(RIDE_PARTS, on('button', 'click', '')), script(RIDE_PARTS, on('button', 'click', 'if (Number(height.value) >= 48 && Number(age.value) >= 8) {\n  answer.textContent = "Hop on!"\n} else {\n  answer.textContent = "Not today."\n}'))),
      hint: '"At least" is `>=`, and "and" is `&&`.',
      tests: [['Tall and old enough', after(ride(60, 12), text('#answer', 'Hop on!'))], ['Exactly 48 and 8 is enough', after(ride(48, 8), text('#answer', 'Hop on!'))], ['Tall, but too young', after(ride(50, 7), text('#answer', 'Not today.'))], ['Old enough, but too small', after(ride(47, 30), text('#answer', 'Not today.'))], ['100 inches is a lot', after(ride(100, 100), text('#answer', 'Hop on!'))]],
    }),
    task('medium', 'Weekend?', {
      prompt: 'Whenever somebody picks a day, the page answers: on `Saturday` **or** `Sunday` with `Sleep in!`, and otherwise with `Off to school!`',
      ...both(DAYS, `${DAY_PARTS}\n`, script(DAY_PARTS, on('day', 'change', 'if (day.value === "Saturday" || day.value === "Sunday") {\n  answer.textContent = "Sleep in!"\n} else {\n  answer.textContent = "Off to school!"\n}'))),
      hint: 'Listen to `change` on the `select`. Around `||`, both sides need a whole question: `day.value === "Saturday" || day.value === "Sunday"`.',
      tests: [['On Saturday you sleep in', after([type('#day', 'Saturday')], text('#answer', 'Sleep in!'))], ['On Sunday, too', after([type('#day', 'Sunday')], text('#answer', 'Sleep in!'))], ['On Friday you don\'t', after([type('#day', 'Sunday'), type('#day', 'Friday')], text('#answer', 'Off to school!'))]],
    }),
    task('hard', 'I take the rock', {
      prompt: 'The page always takes the rock (it isn\'t very clever). So it answers\n\n- `Draw.` to the rock\n- `You win!` to the paper\n- `You lose!` to the scissors',
      ...both(HANDS, `${find({ answer: '#answer' })}\n`, script(find({ answer: '#answer' }), hand('rock', 'Draw.'), hand('paper', 'You win!'), hand('scissors', 'You lose!'))),
      hint: 'You don\'t even need an `if`. Each button has its own listener, and its own answer.',
      tests: [['Rock is a draw', after([click('#rock')], text('#answer', 'Draw.'))], ['Paper wins', after([click('#paper')], text('#answer', 'You win!'))], ['Scissors lose', after([click('#scissors')], text('#answer', 'You lose!'))], ['You can play again', after([click('#paper'), click('#rock')], text('#answer', 'Draw.'))]],
    }),
    task('hard', 'Grades', {
      prompt: 'From points to a grade:\n\n- an empty field, less than 0 or more than 100: `That can\'t be.`\n- from 90 on: `A`, from 80 on: `B`\n- below that: `Keep going!`',
      ...both(GRADE, decide(''), decide('const points = Number(input.value)\nif (input.value === "" || points < 0 || points > 100) {\n  answer.textContent = "That can\'t be."\n} else if (points >= 90) {\n  answer.textContent = "A"\n} else if (points >= 80) {\n  answer.textContent = "B"\n} else {\n  answer.textContent = "Keep going!"\n}')),
      hint: 'First sort out what can\'t be, with `||`. `Number("")` is 0, so you have to ask for the empty field itself.',
      tests: [answers('An empty field can\'t be', '', 'That can\'t be.'), answers('101 can\'t be', 101, 'That can\'t be.'), answers('Neither can -1', -1, 'That can\'t be.'), answers('100 is an A', 100, 'A'), answers('90 is one, too', 90, 'A'), answers('89 is a B', 89, 'B'), answers('80 is one, too', 80, 'B'), answers('79 keeps going', 79, 'Keep going!'), answers('0 is possible', 0, 'Keep going!')],
    }),
    task('expert', 'Leap years', {
      prompt: 'A year is a leap year if it can be divided by 4. But if it can also be divided by 100, it isn\'t one, unless it can even be divided by 400. The page answers `Yes` or `No`.\n\n`year % 4 === 0` asks whether there is no remainder.',
      ...both(YEAR, decide('const year = Number(input.value)\n'), decide('const year = Number(input.value)\nif ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) {\n  answer.textContent = "Yes"\n} else {\n  answer.textContent = "No"\n}')),
      hint: 'You can also ask three times in a row: first for 400, then for 100, and at last for 4.',
      tests: [answers('2024 is one', 2024, 'Yes'), answers('2023 isn\'t', 2023, 'No'), answers('1900 isn\'t, because of the 100', 1900, 'No'), answers('2000 is, because of the 400', 2000, 'Yes')],
    }),
    task('expert', 'The juice machine', {
      prompt: 'Write the whole page. A juice costs $3.\n\n- the button `#coin` puts in a dollar. `#money` shows how much there is, from `$0` on\n- the button `#buy` gives a juice, if there is enough money: `#answer` says `Enjoy your juice!`, and the $3 are gone\n- if there isn\'t, `#answer` says how much is missing, such as `$2 more, please.`',
      hint: 'Keep the money in a variable outside of the functions. What is missing is `3 - money`.',
      solution: live('<button id="coin">Put in $1</button>\n<button id="buy">Buy a juice</button>\n<p id="money">$0</p>\n<p id="answer"></p>', script(`${find({ output: '#money', answer: '#answer' })}\nlet money = 0`, 'document.querySelector("#coin").addEventListener("click", () => {\n  money = money + 1\n  output.textContent = `$${money}`\n})', 'document.querySelector("#buy").addEventListener("click", () => {\n  if (money >= 3) {\n    money = money - 3\n    output.textContent = `$${money}`\n    answer.textContent = "Enjoy your juice!"\n  } else {\n    answer.textContent = `$${3 - money} more, please.`\n  }\n})')),
      tests: [['It starts with $0', text('#money', '$0')], ['Coins are counted', after(clicks('#coin', 2), text('#money', '$2'))], ['Without money, $3 are missing', after([click('#buy')], text('#answer', '$3 more, please.'))], ['With $1, two are missing', after([click('#coin'), click('#buy')], text('#answer', '$2 more, please.'))], ['With $3, there is a juice', after([...clicks('#coin', 3), click('#buy')], text('#answer', 'Enjoy your juice!'))], ['The rest of the money stays', after([...clicks('#coin', 5), click('#buy')], text('#money', '$2'))], ['Two juices need $6', after([...clicks('#coin', 5), click('#buy'), click('#buy')], text('#answer', '$1 more, please.'))]],
    }),
  ],
  questions: [
    mc('What does `===` do?', ['It asks whether two things are equal', 'It stores something in a variable', 'It makes two things equal', 'It adds three times'], 0, 'The answer is `true` or `false`. A single `=` stores.', gives('p.textContent = 2 === 2', 'true')),
    mc('`age` is 12. What is `age < 12`?', ['`false`', '`true`', '`12`', 'An error'], 0, '12 isn\'t less than 12. `age <= 12` would be `true`.', gives('const age = 12\np.textContent = age < 12', 'false')),
    mc('When is `a && b` true?', ['When both are true', 'When at least one is true', 'When both are false', 'Always'], 0, '`&&` means "and".', gives('p.textContent = [true && true, true && false].join()', 'true,false')),
    mc('When is `a || b` false?', ['Only when both are false', 'When one of them is false', 'When both are true', 'Never'], 0, '`||` means "or", so one that is true is enough.', gives('p.textContent = [true || false, false || false].join()', 'true,false')),
    mc('What is wrong with `if (color = "red")`?', ['It stores "red" instead of asking', 'The quotes are missing', '`color` can\'t be compared', 'Nothing'], 0, 'After that, `color` is always "red", and the block always runs.', gives('let color = "blue"\nif (color = "red") p.textContent = color', 'red')),
    mc('`temp` is 20. Which block runs: `if (temp > 10)`, `else if (temp > 15)` or `else`?', ['Only the first', 'Only the second', 'The first and the second', 'Only the `else`'], 0, 'As soon as one question is true, the others aren\'t asked any more.', gives('const temp = 20\nif (temp > 10) p.textContent += "1"\nelse if (temp > 15) p.textContent += "2"\nelse p.textContent += "3"', '1')),
    mc('Which event tells you that somebody has picked something in a `select`?', ['`change`', '`pick`', '`select`', '`open`'], 0, 'Then its new value is in `select.value`.', shows(live('<select><option>a</option><option>b</option></select>\n<p></p>', 'const select = document.querySelector("select")\nselect.addEventListener("change", () => {\n  document.querySelector("p").textContent = select.value\n})'), after([type('select', 'b')], text('p', 'b')))),
    mc('How do you ask whether `n` is from 1 to 10?', ['`n >= 1 && n <= 10`', '`n >= 1 || n <= 10`', '`n === 1 && n === 10`', '`n > 1 && n < 10`'], 0, 'With `||`, every number would do. And `>` and `<` alone leave out 1 and 10.', gives('const ok = (n) => n >= 1 && n <= 10\np.textContent = [ok(0), ok(1), ok(10), ok(11)].join()', 'false,true,true,false')),
    qShort('Which word starts the block that runs when the answer to the `if` is `false`?', 'else', 'It has no question of its own.', gives('if (1 > 2) p.textContent = "a"\nelse p.textContent = "b"', 'b')),
  ],
})
