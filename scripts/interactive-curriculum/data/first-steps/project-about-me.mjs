// First steps side quest (easy): A page about you, that answers to clicks and typing.
import { after, click, clicks, codeHas, count, exists, hidden, live, makeProject, mc, qShort, shown, shows, snippet, style, task, text, type } from '../_builders.mjs'
import { both, find, on, script } from '../_script.mjs'

const HEAD = '<h1 id="hello">Hi, I am Robin</h1>\n<p id="fact">I have two cats.</p>\n<button id="next">Another fact</button>'
const FACTS = 'const facts = ["I have two cats.", "I can juggle.", "I never eat olives."]\nlet index = 0'
const NEXT = script(`${find({ fact: '#fact', next: '#next' })}\n${FACTS}`, on('next', 'click', 'index = (index + 1) % facts.length\nfact.textContent = facts[index]'))
const NIGHT = '<button id="night">Night</button>\n<p>Read me in the dark.</p>'
const NIGHT_CSS = '.dark {\n  background-color: midnightblue;\n  color: white;\n}'
const SECRET = '<button id="tell">Tell me a secret</button>\n<p id="secret" hidden>I still sleep with a teddy bear.</p>'
const GREET = '<h1 id="hello">Hi, I am Robin</h1>\n<label for="visitor">And you?</label>\n<input id="visitor">'
const WAVES = '<button id="wave">Wave</button>\n<p id="waves">Nobody has waved yet.</p>'

export default makeProject('easy', {
  id: 'proj_about_me',
  title: 'A page that answers',
  paragraphs: [
    'Many people have a page about themselves. Most of them just stand there. In this side quest you build one that answers:',
    '- it greets visitors by their name\n- it has more than one fact to tell\n- it keeps a secret, but not for long\n- it has a night mode\n- it counts who waves',
    'Each challenge builds one part. All of them follow the same three steps: find the element, wait for the event, and change the page.',
    'In the last challenge you put a page together for **yourself**, with your own words.',
  ],
  sandboxCode: live(HEAD, NEXT),
  sandboxSnippets: [
    snippet('Night mode', live(NIGHT, script(find({ button: '#night' }), on('button', 'click', 'document.body.classList.toggle("dark")')), NIGHT_CSS)),
    snippet('Wave', live(WAVES, script(`${find({ button: '#wave', output: '#waves' })}\nlet waves = 0`, on('button', 'click', 'waves = waves + 1\noutput.textContent = `Waves: ${waves}`')))),
  ],
  challenges: [
    task('easy', 'Hello, visitor', {
      prompt: 'While somebody types a name, the heading changes. For `Kim` it says `Hi Kim, I am Robin`.',
      ...both(GREET, `${find({ hello: '#hello', input: '#visitor' })}\n`, script(find({ hello: '#hello', input: '#visitor' }), on('input', 'input', 'hello.textContent = `Hi ${input.value}, I am Robin`'))),
      hint: 'The event is `input`, and the name is in `input.value`.',
      tests: [['Kim is greeted', after([type('#visitor', 'Kim')], text('#hello', 'Hi Kim, I am Robin'))], ['Somebody else, too', after([type('#visitor', 'Kim'), type('#visitor', 'Noor')], text('#hello', 'Hi Noor, I am Robin'))]],
    }),
    task('easy', 'My secret', {
      prompt: 'The first click on the button shows the secret. The next click hides it again, and so on.',
      ...both(SECRET, `${find({ button: '#tell', secret: '#secret' })}\n`, script(find({ button: '#tell', secret: '#secret' }), on('button', 'click', 'secret.hidden = !secret.hidden'))),
      hint: '`!` turns `true` into `false`, and back: `secret.hidden = !secret.hidden`.',
      tests: [['At first, nobody sees it', hidden('#secret')], ['One click shows it', after([click('#tell')], shown('#secret'))], ['Two hide it', after(clicks('#tell', 2), hidden('#secret'))]],
    }),
    task('medium', 'Another fact', {
      prompt: 'Each click shows the next fact from the array. After the last one, the first comes again.',
      ...both(HEAD, `${find({ fact: '#fact', next: '#next' })}\n${FACTS}\n`, NEXT),
      hint: 'You need `index = index + 1`, and at the end back to 0. Or in one line: `(index + 1) % facts.length`.',
      tests: [['It starts with the cats', text('#fact', 'I have two cats.')], ['Then the juggling', after([click('#next')], text('#fact', 'I can juggle.'))], ['Then the olives', after(clicks('#next', 2), text('#fact', 'I never eat olives.'))], ['Then the cats again', after(clicks('#next', 3), text('#fact', 'I have two cats.'))]],
    }),
    task('medium', 'Night mode', {
      prompt: 'The button switches the class `dark` of the whole page (`document.body`) on and off. The button itself always offers the other mode: `Day` when it is dark, and `Night` when it is bright.',
      ...both(NIGHT, `${find({ button: '#night' })}\n`, script(find({ button: '#night' }), on('button', 'click', 'document.body.classList.toggle("dark")\nif (document.body.classList.contains("dark")) {\n  button.textContent = "Day"\n} else {\n  button.textContent = "Night"\n}')), NIGHT_CSS),
      hint: 'First `toggle`, and then ask with `contains`.',
      tests: [['One click makes it dark', after([click('#night')], style('body', 'background-color', 'midnightblue'))], ['The button offers the day', after([click('#night')], text('#night', 'Day'))], ['The day comes back', after(clicks('#night', 2), count('body.dark', 0))], ['The button offers the night', after(clicks('#night', 2), text('#night', 'Night'))]],
    }),
    task('hard', 'Somebody waves', {
      prompt: 'Count how often somebody waves:\n\n- after the first click, it says `1 person waved.`\n- after that, `2 people waved.`, `3 people waved.` and so on',
      ...both(WAVES, `${find({ button: '#wave', output: '#waves' })}\n`, script(`${find({ button: '#wave', output: '#waves' })}\nlet waves = 0`, on('button', 'click', 'waves = waves + 1\nif (waves === 1) {\n  output.textContent = "1 person waved."\n} else {\n  output.textContent = `${waves} people waved.`\n}'))),
      hint: 'The number needs a variable outside of the function. For exactly 1, the sentence is different.',
      tests: [['Nobody at first', text('#waves', 'Nobody has waved yet.')], ['One person', after([click('#wave')], text('#waves', '1 person waved.'))], ['Two people', after(clicks('#wave', 2), text('#waves', '2 people waved.'))], ['Five people', after(clicks('#wave', 5), text('#waves', '5 people waved.'))]],
    }),
    task('expert', 'Your own page', {
      prompt: 'Now build a page about **yourself** (or about somebody you made up), with your own words:\n\n- one main heading\n- a paragraph `#fact`, and a button `#next` that shows another fact, from an array with at least three\n- a button `#tell` that shows the paragraph `#secret`, which is hidden at first\n- a button `#night` that switches the class `dark` of the page on and off, with a CSS rule for it',
      hint: 'Take the parts from the last challenges, and change the words. All three buttons can live in one script.',
      solution: live('<h1>Hello, I am Mika</h1>\n<p id="fact">I live next to a bakery.</p>\n<button id="next">Another fact</button>\n<button id="tell">A secret</button>\n<button id="night">Night</button>\n<p id="secret" hidden>I ate the last cookie.</p>', script(`${find({ fact: '#fact', secret: '#secret' })}\nconst facts = ["I live next to a bakery.", "I collect stamps.", "I can whistle two songs."]\nlet index = 0`, 'document.querySelector("#next").addEventListener("click", () => {\n  index = (index + 1) % facts.length\n  fact.textContent = facts[index]\n})', 'document.querySelector("#tell").addEventListener("click", () => {\n  secret.hidden = false\n})', 'document.querySelector("#night").addEventListener("click", () => {\n  document.body.classList.toggle("dark")\n})'), '.dark {\n  background-color: black;\n  color: white;\n}'),
      tests: [['There is one main heading', count('h1', 1)], ['There is a fact and a button for more', exists('#fact:not(:empty) ~ #next, #next ~ #fact:not(:empty), :has(#fact):has(#next)')], ['The facts are in an array with at least three', codeHas('\\[\\s*("[^"]*"|\'[^\']*\'|`[^`]*`)\\s*(,\\s*("[^"]*"|\'[^\']*\'|`[^`]*`)\\s*){2,},?\\s*\\]')], ['The secret is hidden at first', hidden('#secret')], ['The button tells it', after([click('#tell')], shown('#secret'))], ['The night begins', after([click('#night')], exists('body.dark'))], ['The night ends', after(clicks('#night', 2), count('body.dark', 0))]],
    }),
  ],
  questions: [
    mc('Which three steps does almost every button follow?', ['Find the element, wait for the event, change the page', 'Change the page, reload it, wait', 'Write the CSS, delete the HTML, click', 'Open the console, close it, click'], 0, '`querySelector`, `addEventListener`, and for example `textContent`.'),
    mc('There are 3 facts, and `index` is 2. What is `(index + 1) % facts.length`?', ['`0`', '`3`', '`2`', '`1`'], 0, 'So the first fact comes after the last one.', shows(live('<p></p>', 'const facts = ["a", "b", "c"]\nlet index = 2\ndocument.querySelector("p").textContent = String((index + 1) % facts.length)'), text('p', '0'))),
    mc('`secret.hidden` is `true`. What does the visitor see?', ['Not the secret', 'The secret', 'The word "true"', 'An error'], 0, 'With `false`, it shows up.', shows(live('<p>x</p>', 'const secret = document.querySelector("p")\nsecret.hidden = true'), hidden('p'))),
    mc('What is `document.body`?', ['The element around everything you see', 'The first paragraph', 'The script', 'The heading'], 0, 'A class on it can change the look of the whole page.', shows(live('<p>x</p>', 'document.body.classList.add("a")'), exists('body.a > p'))),
    mc('Why does the page say "1 person", but "2 people"?', ['An `if` picks the right sentence', 'HTML knows English', 'The browser translates it', 'CSS changes the word'], 0, 'Little things like this make a page feel friendly.'),
    qShort('Which event comes with every letter that somebody types into a field? Write only the word between the quotes.', 'input', 'It comes with every change, so also when a letter is deleted.', shows(live('<input>\n<p></p>', 'document.querySelector("input").addEventListener("input", () => {\n  document.querySelector("p").textContent = "typed"\n})'), after([type('input', 'a')], text('p', 'typed')))),
  ],
})
