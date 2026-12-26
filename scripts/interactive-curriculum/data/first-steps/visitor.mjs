// First steps: Text from the visitor. Input fields, value, Number, calculating and the input event.
import { after, click, code, count, exists, focused, live, makeTopic, mc, MDN, qShort, shows, snippet, task, text, type } from '../_builders.mjs'
import { both, find, on, script } from '../_script.mjs'

const field = (id, label, kind = '') => `<label for="${id}">${label}</label>\n<input id="${id}"${kind ? ` type="${kind}"` : ''}>`
const PARROT = `${field('word', 'Say something')}\n<button id="go">Send</button>\n<p id="answer"></p>`
const PARTS = { input: '#word', button: '#go', answer: '#answer' }
const NUMBER = `${field('word', 'A number', 'number')}\n<button id="go">Send</button>\n<p id="answer"></p>`
const ADD = `${field('first', 'First number', 'number')}\n${field('second', 'Second number', 'number')}\n<button id="go">Add</button>\n<p id="answer"></p>`
const ADD_PARTS = { first: '#first', second: '#second', button: '#go', answer: '#answer' }
const TAG = `${field('name', 'Your name')}\n<p id="tag">Hello, I am …</p>`
const TIP = `${field('bill', 'The bill in dollars', 'number')}\n${field('percent', 'Tip in percent', 'number')}\n<button id="go">How much?</button>\n<p id="answer"></p>`
const TIP_PARTS = { bill: '#bill', percent: '#percent', button: '#go', answer: '#answer' }
const PIZZA = `${field('price', 'Price of the pizza', 'number')}\n${field('people', 'How many people?', 'number')}\n<p id="answer"></p>`
const PIZZA_PARTS = { price: '#price', people: '#people', answer: '#answer' }
const STORY = `${field('animal', 'An animal')}\n${field('place', 'A place')}\n${field('food', 'Something to eat')}\n<button id="go">Tell the story</button>\n<p id="story"></p>`
const STORY_PARTS = { animal: '#animal', place: '#place', food: '#food', button: '#go', story: '#story' }
const say = (what) => [type('#word', what), click('#go')]
const fill = (values) => Object.entries(values).map(([id, value]) => type(`#${id}`, value))
const first = script(find(PARTS), on('button', 'click', 'answer.textContent = `You said: ${input.value}`'))
const listens = (body, assertion, step) => shows(live('<input>\n<p></p>', `const input = document.querySelector("input")\n${on('input', 'input', `document.querySelector("p").textContent = ${body}`)}`), after([step], assertion))

export default makeTopic({
  id: 'visitor',
  title: 'Text from the visitor',
  paragraphs: [
    'A button tells you **that** somebody has clicked. A field tells you **what** somebody thinks. This parrot repeats everything:',
    code(...live(PARROT, first).split('\n')),
    '**What was typed** is in the `value` of the field. Read it inside the function, at the moment of the click. If you read it when the page opens, the field is still empty.',
    '**A value is always text.** Even `<input type="number">` gives you `"2"`, and not `2`. With text, `+` puts two pieces together, so `"2" + "3"` is `"23"`. `Number(…)` turns text into a number:',
    code('const sum = Number(first.value) + Number(second.value)'),
    '**While somebody types.** A button isn\'t always needed. The event `input` comes with every change, so the page can answer at once:',
    code('input.addEventListener("input", () => {', '  answer.textContent = input.value', '})'),
    '**Money.** `toFixed(2)` makes a text with two digits after the point: `(5).toFixed(2)` is `"5.00"`.',
    '**Tidying up.** You can write into a field, too. `input.value = ""` empties it, and `input.focus()` puts the cursor back into it.',
  ],
  sandboxCode: live(PARROT, first),
  sandboxSnippets: [
    snippet('While you type', live(TAG, script(find({ input: '#name', tag: '#tag' }), on('input', 'input', 'tag.textContent = `Hello, I am ${input.value}`')))),
    snippet('Add two numbers', live(ADD, script(find(ADD_PARTS), on('button', 'click', 'answer.textContent = Number(first.value) + Number(second.value)')))),
  ],
  readMore: MDN('Web/API/Element/input_event', 'MDN: The input event'),
  challenges: [
    task('easy', 'The parrot', {
      prompt: 'After a click on `Send`, the parrot repeats in `#answer` exactly what was typed.',
      ...both(PARROT, script(find(PARTS), on('button', 'click', '')), script(find(PARTS), on('button', 'click', 'answer.textContent = input.value'))),
      hint: 'What was typed is in `input.value`.',
      tests: [['It is quiet before the click', after([type('#word', 'Hello')], text('#answer', ''))], ['It repeats Hello', after(say('Hello'), text('#answer', 'Hello'))], ['It repeats everything', after(say('Give me a cookie'), text('#answer', 'Give me a cookie'))]],
    }),
    task('easy', 'The loud parrot', {
      prompt: 'This parrot shouts: from `hello` it makes `HELLO!`, in capital letters and with an exclamation mark.',
      ...both(PARROT, script(find(PARTS), on('button', 'click', 'answer.textContent = input.value')), script(find(PARTS), on('button', 'click', 'answer.textContent = `${input.value.toUpperCase()}!`'))),
      hint: '`toUpperCase()` makes capital letters of a text.',
      tests: [['It shouts HELLO!', after(say('hello'), text('#answer', 'HELLO!'))], ['It shouts longer things, too', after(say('Where is my cookie'), text('#answer', 'WHERE IS MY COOKIE!'))]],
    }),
    task('easy', 'Two and three is 23?', {
      prompt: 'This calculator puts the numbers next to each other. Let it add them.',
      ...both(ADD, script(find(ADD_PARTS), on('button', 'click', 'answer.textContent = first.value + second.value')), script(find(ADD_PARTS), on('button', 'click', 'answer.textContent = Number(first.value) + Number(second.value)'))),
      hint: 'Both values are text. Put `Number(…)` around each of them.',
      tests: [['2 and 3 is 5', after([...fill({ first: '2', second: '3' }), click('#go')], text('#answer', '5'))], ['10 and 15 is 25', after([...fill({ first: '10', second: '15' }), click('#go')], text('#answer', '25'))]],
    }),
    task('medium', 'Dog years', {
      prompt: 'One year of a person is seven years of a dog. Whoever types `10` reads `That is 70 in dog years.`',
      ...both(NUMBER, script(find(PARTS), on('button', 'click', '')), script(find(PARTS), on('button', 'click', 'answer.textContent = `That is ${Number(input.value) * 7} in dog years.`'))),
      hint: 'Between `${` and `}`, you can also calculate.',
      tests: [['10 is 70', after(say('10'), text('#answer', 'That is 70 in dog years.'))], ['3 is 21', after(say('3'), text('#answer', 'That is 21 in dog years.'))]],
    }),
    task('medium', 'The name tag', {
      prompt: 'The tag changes **while** somebody types, without any button. For `Bo` it says `Hello, I am Bo`.',
      ...both(TAG, `${find({ input: '#name', tag: '#tag' })}\n`, script(find({ input: '#name', tag: '#tag' }), on('input', 'input', 'tag.textContent = `Hello, I am ${input.value}`'))),
      hint: 'Listen to the event `input` on the field.',
      tests: [['It says Bo', after([type('#name', 'Bo')], text('#tag', 'Hello, I am Bo'))], ['It goes on changing', after([type('#name', 'Bo'), type('#name', 'Bodil')], text('#tag', 'Hello, I am Bodil'))]],
    }),
    task('medium', 'Chatty and tidy', {
      prompt: 'After each click on `Send`, the parrot repeats the word. Then the field is empty again, and the cursor is back in it.',
      ...both(PARROT, script(find(PARTS), on('button', 'click', 'answer.textContent = input.value')), script(find(PARTS), on('button', 'click', 'answer.textContent = input.value\ninput.value = ""\ninput.focus()'))),
      hint: 'First copy the value, and only then set it to `""`. The cursor goes back with `focus()`.',
      tests: [['It still repeats the word', after(say('Peanut'), text('#answer', 'Peanut'))], ['The field is empty', after(say('Peanut'), exists('#word[value=""]'))], ['The cursor is in the field', after(say('Peanut'), focused('#word'))]],
    }),
    task('hard', 'The tip', {
      prompt: 'For a bill of `50` and a tip of `10` percent, show `Tip: $5.00`. There are always two digits for the cents.',
      ...both(TIP, script(find(TIP_PARTS), on('button', 'click', '')), script(find(TIP_PARTS), on('button', 'click', 'const tip = Number(bill.value) * Number(percent.value) / 100\nanswer.textContent = `Tip: $${tip.toFixed(2)}`'))),
      hint: 'The bill times the percent, divided by 100. Then `toFixed(2)`.',
      tests: [['10 percent of 50 is $5.00', after([...fill({ bill: '50', percent: '10' }), click('#go')], text('#answer', 'Tip: $5.00'))], ['15 percent of 42 is $6.30', after([...fill({ bill: '42', percent: '15' }), click('#go')], text('#answer', 'Tip: $6.30'))]],
    }),
    task('hard', 'Sharing a pizza', {
      prompt: 'Two fields, no button: whenever one of them changes, `#answer` is worked out again. A pizza for `15` and `2` people gives `Each pays $7.50`.',
      ...both(PIZZA, `${find(PIZZA_PARTS)}\n`, script(find(PIZZA_PARTS), 'function share() {\n  const each = Number(price.value) / Number(people.value)\n  answer.textContent = `Each pays $${each.toFixed(2)}`\n}', 'price.addEventListener("input", share)\npeople.addEventListener("input", share)')),
      hint: 'Write a function with a name, and give it to both listeners: `price.addEventListener("input", share)`, without parentheses after `share`.',
      tests: [['2 people pay $7.50 each', after(fill({ price: '15', people: '2' }), text('#answer', 'Each pays $7.50'))], ['It doesn\'t matter which field comes last', after(fill({ people: '4', price: '10' }), text('#answer', 'Each pays $2.50'))], ['A third guest changes it', after([...fill({ price: '15', people: '2' }), type('#people', '3')], text('#answer', 'Each pays $5.00'))]],
    }),
    task('expert', 'The story machine', {
      prompt: 'Three words make a story. For `cat`, `Paris` and `soup` it is\n\n`One day, a cat went to Paris. It ate all the soup.`\n\nAfter that, all three fields are empty, and the cursor is in the first one.',
      ...both(STORY, `${find(STORY_PARTS)}\n`, script(find(STORY_PARTS), on('button', 'click', 'story.textContent = `One day, a ${animal.value} went to ${place.value}. It ate all the ${food.value}.`\nanimal.value = ""\nplace.value = ""\nfood.value = ""\nanimal.focus()'))),
      hint: 'One long template string with three times `${…}`. Empty the fields only when the story is told.',
      tests: (() => {
        const told = [...fill({ animal: 'cat', place: 'Paris', food: 'soup' }), click('#go')]
        const again = [...told, ...fill({ animal: 'robot', place: 'the moon', food: 'screws' }), click('#go')]
        return [['The story is right', after(told, text('#story', 'One day, a cat went to Paris. It ate all the soup.'))], ['There is a second one', after(again, text('#story', 'One day, a robot went to the moon. It ate all the screws.'))], ['The fields are empty', after(told, exists('#animal[value=""] ~ #place[value=""] ~ #food[value=""]'))], ['The cursor is in the first one', after(told, focused('#animal'))]]
      })(),
    }),
    task('expert', 'Warm or cold?', {
      prompt: 'Write the whole page: two fields for numbers, `#celsius` and `#fahrenheit`, each with a `label`. Whoever types into one of them sees the other change at once.\n\n- Fahrenheit is Celsius times 1.8, plus 32\n- Celsius is Fahrenheit minus 32, divided by 1.8\n- both are rounded with `Math.round`',
      hint: 'Each field gets a listener that sets the `value` of the other. Setting a value in JavaScript sends no `input` event, so they don\'t keep calling each other.',
      solution: live(`${field('celsius', 'Celsius', 'number')}\n${field('fahrenheit', 'Fahrenheit', 'number')}`, script(find({ celsius: '#celsius', fahrenheit: '#fahrenheit' }), on('celsius', 'input', 'fahrenheit.value = Math.round(Number(celsius.value) * 1.8 + 32)'), on('fahrenheit', 'input', 'celsius.value = Math.round((Number(fahrenheit.value) - 32) / 1.8)'))),
      tests: [['Both fields have a label', count('label', 2)], ['Water boils at 212', after([type('#celsius', '100')], exists('#fahrenheit[value="212"]'))], ['It freezes at 32', after([type('#celsius', '0')], exists('#fahrenheit[value="32"]'))], ['It works the other way round', after([type('#fahrenheit', '50')], exists('#celsius[value="10"]'))], ['The result is rounded', after([type('#fahrenheit', '100')], exists('#celsius[value="38"]'))]],
    }),
  ],
  questions: [
    mc('Where is what somebody has typed into a field?', ['In `input.value`', 'In `input.textContent`', 'In `input.text`', 'In `input.label`'], 0, 'A field has no text between two tags, so its `textContent` is always empty.', listens('input.value', text('p', 'hi'), type('input', 'hi'))),
    mc('What does `"2" + "3"` give?', ['`"23"`', '`5`', '`6`', 'An error'], 0, 'With texts, `+` puts them together.', shows(live('<p></p>', 'document.querySelector("p").textContent = "2" + "3"'), text('p', '23'))),
    mc('What does `Number("12") + 1` give?', ['`13`', '`121`', '`12`', 'An error'], 0, '`Number` makes a real number of the text, and then `+` adds.', shows(live('<p></p>', 'document.querySelector("p").textContent = Number("12") + 1'), text('p', '13'))),
    mc('Somebody types `7` into `<input type="number">`. What kind of value do you get?', ['A text', 'A number', 'A button', 'Nothing until a click'], 0, '`type="number"` only changes which keys people get. The value is still text.', listens('typeof input.value', text('p', 'string'), type('input', '7'))),
    mc('When does the event `input` come?', ['With every change while somebody types', 'Only when the page opens', 'Only when somebody clicks a button', 'Once each second'], 0, 'So the page can answer at once.', listens('"typed"', text('p', 'typed'), type('input', 'a'))),
    mc('A script reads `const name = input.value` outside of any function. After a click, it greets an empty name. Why?', ['The field was still empty when the page opened', 'A value can only be read once', '`name` has to be a `let`', 'The field needs a label'], 0, 'Read the value inside the function, at the moment when you need it.'),
    mc('What does `(3).toFixed(2)` give?', ['`"3.00"`', '`"3"`', '`"3.2"`', '`"32"`'], 0, 'Two digits after the point, as for money.', shows(live('<p></p>', 'document.querySelector("p").textContent = (3).toFixed(2)'), text('p', '3.00'))),
    mc('How do you empty a field?', ['`input.value = ""`', '`input.empty()`', '`input.textContent = ""`', '`input = ""`'], 0, 'You can read the value of a field, and also write it.', shows(live('<input value="x">', 'const input = document.querySelector("input")\ninput.value = ""'), exists('input[value=""]'))),
    qShort('A field is stored in `input`. What do you write to put the cursor into it?', 'input.focus()', 'It is a small kindness: the next word can be typed at once.', shows(live('<input>', 'const input = document.querySelector("input")\ninput.focus()'), focused('input'))),
  ],
})
