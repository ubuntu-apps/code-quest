// First steps: Your first script. Where it stands, querySelector, textContent, variables and the console.
import { code, codeHas, exists, live, logged, makeTopic, mc, MDN, qShort, shows, snippet, task, text } from '../_builders.mjs'
import { both, find, script } from '../_script.mjs'

const WELCOME = live('<h1>Welcome</h1>\n<p id="guest"></p>', script(find({ guest: '#guest' }), 'const name = "Ada"\nguest.textContent = `Good to see you, ${name}!`'))
const says = (html, js, assertion) => shows(live(html, js), assertion)

export default makeTopic({
  id: 'first_script',
  title: 'Your first script',
  paragraphs: [
    'You know HTML, which says what is on a page, and CSS, which says how it looks. With **JavaScript**, a page can also **do** something. This page writes its own greeting:',
    code(...WELCOME.split('\n')),
    'Look at the HTML: the second paragraph is empty. The script fills it as soon as the page opens.',
    '**Where it stands.** JavaScript goes between `<script>` and `</script>`, at the end of the page. The browser reads from top to bottom. A script can only find what stands above it.',
    '**Find an element.** `document` is the whole page. `document.querySelector("#guest")` looks for the first element that fits, with the same selectors as in CSS: `h1` for an element, `.card` for a class, `#guest` for an id.',
    '**Change its text.** `textContent` is the text of an element. Give it a new one with `=`, and the page shows it at once. The old text is gone.',
    '**Variables** work as always: `const` for what stays the same, `let` for what changes. Between backticks, `${name}` puts a variable into a text.',
    '**The console.** `console.log(…)` writes something that visitors never see. It\'s a note to yourself, for example about what is in a variable. Here it stands below your page.',
    '**Try your page.** Press **Run**, and your page starts below your code.',
  ],
  sandboxCode: WELCOME,
  sandboxSnippets: [
    snippet('A note to yourself', live('<p>Nobody sees the number.</p>', 'const secret = 6 * 7\nconsole.log("The number is", secret)')),
    snippet('Too early', '<!-- A mistake: the script stands above the paragraph -->\n<script>\n  document.querySelector("#cat").textContent = "Meow!"\n</script>\n\n<p id="cat"></p>'),
  ],
  readMore: MDN('Web/API/Document/querySelector', 'MDN: querySelector'),
  challenges: [
    task('easy', 'Welcome back', {
      prompt: 'Leave the HTML as it is. Let the script change the heading to `Welcome back!`',
      ...both('<h1>Welcome</h1>', 'const title = document.querySelector("h1")\n', 'const title = document.querySelector("h1")\ntitle.textContent = "Welcome back!"'),
      hint: 'The heading is already in `title`. Set its `textContent`.',
      tests: [['The heading says Welcome back!', text('h1', 'Welcome back!')], ['The script has changed it', codeHas('textContent')]],
    }),
    task('easy', 'A note to yourself', {
      prompt: 'Write `Hello, console!` into the console. Visitors of the page won\'t see it.',
      ...both('<p>Nothing to see here.</p>', '', 'console.log("Hello, console!")'),
      hint: '`console.log("…")`, with the text between the quotes.',
      tests: [['The console says Hello, console!', logged('Hello, console!')], ['The page stays as it is', text('p', 'Nothing to see here.')]],
    }),
    task('easy', 'Too early for the cat', {
      prompt: 'The script looks for the cat before the browser has read about it. Run the page, and then put the script where it belongs.',
      starter: '<script>\n  document.querySelector("#cat").textContent = "Meow!"\n</script>\n\n<p id="cat"></p>',
      hint: 'Move the whole script, from `<script>` to `</script>`, below the paragraph.',
      solution: '<p id="cat"></p>\n\n<script>\n  document.querySelector("#cat").textContent = "Meow!"\n</script>',
      tests: [['The cat says Meow!', text('#cat', 'Meow!')], ['The script has done it', codeHas('textContent')]],
    }),
    task('medium', 'Fruit salad', {
      prompt: 'How much fruit is in the salad? Let the script add the two variables, and show the result in `#sum`.',
      ...both('<p>Pieces of fruit: <strong id="sum"></strong></p>', 'const apples = 3\nconst pears = 4\n', 'const apples = 3\nconst pears = 4\ndocument.querySelector("#sum").textContent = apples + pears'),
      hint: 'First find `#sum`. Its new `textContent` is `apples + pears`.',
      tests: [['It shows 7', text('#sum', '7')], ['The script adds the variables', codeHas('apples\\s*\\+\\s*pears|pears\\s*\\+\\s*apples')]],
    }),
    task('medium', 'Name, age and town', {
      prompt: 'Put each variable into its place: `name` into `#name`, `age` into `#age`, and `town` into `#town`.',
      ...both('<ul>\n  <li id="name"></li>\n  <li id="age"></li>\n  <li id="town"></li>\n</ul>', 'const name = "Olga"\nconst age = 93\nconst town = "Bergen"\n', 'const name = "Olga"\nconst age = 93\nconst town = "Bergen"\n\ndocument.querySelector("#name").textContent = name\ndocument.querySelector("#age").textContent = age\ndocument.querySelector("#town").textContent = town'),
      hint: 'You need three lines, one for each id.',
      tests: [['The name is Olga', text('#name', 'Olga')], ['The age is 93', text('#age', '93')], ['The town is Bergen', text('#town', 'Bergen')], ['The script fills them in', codeHas('textContent\\s*=\\s*name')]],
    }),
    task('medium', 'How many cats?', {
      prompt: 'Show the sentence `Ada has 3 cats.` in the paragraph. The name and the number come from the variables, so that the sentence is still right when they change.',
      ...both('<p id="cats"></p>', 'const owner = "Ada"\nconst cats = 3\n', 'const owner = "Ada"\nconst cats = 3\ndocument.querySelector("#cats").textContent = `${owner} has ${cats} cats.`'),
      hint: 'Between backticks: `` `${owner} has …` ``',
      tests: [['The sentence is right', text('#cats', 'Ada has 3 cats.')], ['The name comes from the variable', codeHas('\\$\\{\\s*owner\\s*\\}|owner\\s*\\+')], ['The number, too', codeHas('\\$\\{\\s*cats\\s*\\}|\\+\\s*cats')]],
    }),
    task('hard', 'A long year', {
      prompt: 'Nobody wants to work this out by hand. Let the script calculate how many hours a year of 365 days has, and show `A year has 8760 hours.`',
      ...both('<p id="year"></p>', 'const days = 365\n', 'const days = 365\nconst hours = days * 24\ndocument.querySelector("#year").textContent = `A year has ${hours} hours.`'),
      hint: 'A day has 24 hours. Keep `days * 24` in a variable of its own, and put that into the sentence.',
      tests: [['The sentence is right', text('#year', 'A year has 8760 hours.')], ['The script has calculated it', codeHas('\\*')]],
    }),
    task('hard', 'The bill', {
      prompt: 'Three cakes for $4.25 each, and $2 for the delivery. Show `Total: $14.75` in `#total`, calculated from the variables. If the prices change to round numbers, there should still be two digits for the cents.',
      ...both('<p id="total"></p>', 'const cakes = 3\nconst price = 4.25\nconst delivery = 2\n', 'const cakes = 3\nconst price = 4.25\nconst delivery = 2\n\nconst total = cakes * price + delivery\ndocument.querySelector("#total").textContent = `Total: $${total.toFixed(2)}`'),
      hint: '`total.toFixed(2)` always gives two digits after the point. In a template string, a `$` that stands before `${` is just a dollar sign.',
      tests: [['The total is right', text('#total', 'Total: $14.75')], ['It is calculated from the variables', codeHas('cakes\\s*\\*\\s*price|price\\s*\\*\\s*cakes')], ['There are always two digits', codeHas('toFixed\\(\\s*2\\s*\\)')]],
    }),
    task('expert', 'Salt in the coffee', {
      prompt: 'Somebody has mixed up the labels: `#left` should say what `#right` says, and the other way round. Swap the two texts with the script. It has to work whatever is on the labels, so don\'t type the words again.',
      ...both('<p id="left">Salt</p>\n<p id="right">Sugar</p>', 'const left = document.querySelector("#left")\nconst right = document.querySelector("#right")\n', 'const left = document.querySelector("#left")\nconst right = document.querySelector("#right")\n\nconst label = left.textContent\nleft.textContent = right.textContent\nright.textContent = label'),
      hint: 'If you overwrite the left label first, its old text is lost. Keep it in a third variable before.',
      tests: [['Sugar is on the left', text('#left', 'Sugar')], ['Salt is on the right', text('#right', 'Salt')], ['The texts come from the labels', codeHas('=\\s*(left|right|document\\.querySelector\\([^)]*\\))\\.textContent')]],
    }),
    task('expert', 'The birthday', {
      prompt: 'Write the whole page: an `h1` and an empty paragraph `#age`, and a script with two variables, `born` and `year`. Set them to `2012` and `2030`.\n\nThe script writes into the paragraph `In 2030, Mia will be 18.`, with the age calculated. It writes the same sentence into the console.',
      hint: 'Keep the sentence in a variable. Then you can use it twice: for `textContent`, and for `console.log`.',
      solution: live('<h1>Happy birthday!</h1>\n<p id="age"></p>', 'const born = 2012\nconst year = 2030\nconst sentence = `In ${year}, Mia will be ${year - born}.`\n\ndocument.querySelector("#age").textContent = sentence\nconsole.log(sentence)'),
      tests: [['There is a heading', exists('h1')], ['The paragraph is right', text('p#age', 'In 2030, Mia will be 18.')], ['The console says it, too', logged('In 2030, Mia will be 18.')], ['The age is calculated', codeHas('year\\s*-\\s*born')]],
    }),
  ],
  questions: [
    mc('What is JavaScript for?', ['It lets a page do something', 'It says what is on a page', 'It says which colors a page has', 'It makes pictures smaller'], 0, 'HTML is for what is there, and CSS for how it looks.'),
    mc('A script stands above the paragraph that it wants to change. What happens?', ['It doesn\'t find the paragraph, and stops with an error', 'It waits until the paragraph is there', 'It changes the paragraph as usual', 'It makes a new paragraph'], 0, 'When the script runs, the browser hasn\'t read about the paragraph yet. That is why scripts stand at the end.', { code: '<script>\ndocument.querySelector("p").textContent = "x"\n</script>\n<p></p>', error: 'Element not found' }),
    mc('A page has two paragraphs. Which one does `document.querySelector("p")` give?', ['The first one', 'The last one', 'Both', 'Neither'], 0, 'It stops at the first element that fits.', says('<p>a</p>\n<p>b</p>', 'document.querySelector("p").textContent = "found"', text('p:first-of-type', 'found'))),
    mc('What does `document.querySelector(".note")` look for?', ['An element with the class `note`', 'An element with the id `note`', 'The element `<note>`', 'The text "note"'], 0, 'As in CSS, a dot is for a class.', says('<p class="note"></p>', 'document.querySelector(".note").textContent = "found"', text('p', 'found'))),
    mc('The page has `<h1>Old</h1>`. What does it show after `document.querySelector("h1").textContent = "New"`?', ['New', 'Old', 'Old New', 'Nothing'], 0, 'The new text takes the place of the old one.', says('<h1>Old</h1>', 'document.querySelector("h1").textContent = "New"', text('h1', 'New'))),
    mc('`const pets = 2`. Which of these gives the text "I have 2 pets"?', ['`` `I have ${pets} pets` ``', '`"I have " + "pets"`', '`"I have 2" + pets`', '`"I have + pets + pets"`'], 0, 'Only between backticks does `${…}` put a variable into the text.', says('<p></p>', 'const pets = 2\ndocument.querySelector("p").textContent = `I have ${pets} pets`', text('p', 'I have 2 pets'))),
    mc('Who sees what `console.log("Hi")` writes?', ['Whoever opens the console, so mostly you', 'Every visitor, at the top of the page', 'Nobody, it is deleted at once', 'Only visitors with a phone'], 0, 'It is a good place to look into a variable while you work.', says('<p></p>', 'console.log("Hi")', logged('Hi'))),
    mc('What is `document`?', ['The whole page', 'The script', 'The first element of the page', 'A file on your computer'], 0, 'Everything that is on the page can be found through it.'),
    qShort('Which property holds the text of an element? Write only its name.', 'textContent', 'You can read it, and give it a new text with `=`.', says('<p>x</p>', 'document.querySelector("p").textContent = "y"', text('p', 'y'))),
  ],
})
