// Finding: Reading the page. textContent to read, trim, split, replace, += and words.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, script } from '../_script.mjs'

const STORY = '<p id="story">The fox saw a hen. The hen saw the fox first.</p>'
const FIELD = '<label for="input">Your text</label>\n<textarea id="input"></textarea>\n<p id="info">0 words</p>'
const COUNT = 'const words = story.textContent.trim().split(/\\s+/)'
const LOG = '<button id="ding">Ding</button>\n<button id="dong">Dong</button>\n<p id="log"></p>'
const PRICES = '<ul>\n  <li>Tea: <span class="price">$3.50</span></li>\n  <li>Cake: <span class="price">$4.25</span></li>\n  <li>Soup: <span class="price">$6.00</span></li>\n</ul>\n<button id="sale">Half price</button>'

export default makeTopic({
  id: 'reading_text',
  title: 'Reading the page',
  paragraphs: [
    'You have written into many elements. `textContent` can also be **read**. So a page can count its own words:',
    code(...script(find({ story: '#story', info: '#info' }), COUNT + '\ninfo.textContent = `${words.length} words`').split('\n')),
    '**Spaces and line breaks.** `textContent` gives you the text just as it stands in the HTML, with all the spaces in front and the line breaks. `trim()` takes them away from both ends.',
    '**Words.** `text.split(" ")` cuts a text at every space, and gives an array. If there may be several spaces in a row, use `split(/\\s+/)`, which means "one or more spaces of any kind".',
    '**Changing a part.** `replace("hen", "goose")` changes the first hen, and `replaceAll("hen", "goose")` all of them. Both give a **new** text. The page only changes when you put it back.',
    '**Adding something.** `log.textContent += " Ding"` keeps the old text, and puts the new one behind it.',
    '**Numbers in a text.** `"$3.50"` isn\'t a number because of the dollar sign. `slice(1)` gives everything from the second character on: `Number("$3.50".slice(1))` is `3.5`.',
    '**Only the text.** For `<p>Hi <b>you</b></p>`, the `textContent` is `Hi you`. If you write a new text, the `<b>` is gone.',
  ],
  sandboxCode: live(`${STORY}\n<p id="info"></p>`, script(find({ story: '#story', info: '#info' }), COUNT + '\ninfo.textContent = `${words.length} words`')),
  sandboxSnippets: [
    snippet('Another animal', live(`${STORY}\n<button id="go">Goose!</button>`, script(find({ story: '#story' }), listen('#go', 'story.textContent = story.textContent.replaceAll("hen", "goose")')))),
    snippet('A log', live(LOG, script(find({ log: '#log' }), listen('#ding', 'log.textContent += "Ding "'), listen('#dong', 'log.textContent += "Dong "')))),
  ],
  readMore: MDN('Web/API/Node/textContent', 'MDN: textContent'),
  challenges: [
    task('easy', 'An echo', {
      prompt: 'After each click, `#echo` shows the same text as the heading. Read it from the heading.',
      ...both('<h1>Hello, mountain!</h1>\n<button id="go">Shout</button>\n<p id="echo"></p>', '', listen('#go', 'document.querySelector("#echo").textContent = document.querySelector("h1").textContent')),
      hint: 'On the right side of `=`, `textContent` is read. On the left side, it is written.',
      tests: [['It is quiet at first', text('#echo', '')], ['The echo answers', after([click('#go')], text('#echo', 'Hello, mountain!'))], ['It reads the heading', codeHas('=\\s*[^=]*textContent')]],
    }),
    task('easy', 'Ding, dong', {
      prompt: 'Each click adds its word and a space to `#log`. After `Ding`, `Dong` and `Dong`, it says `Ding Dong Dong`.',
      ...both(LOG, script(find({ log: '#log' }), listen('#ding', 'log.textContent = "Ding "'), listen('#dong', 'log.textContent = "Dong "')), script(find({ log: '#log' }), listen('#ding', 'log.textContent += "Ding "'), listen('#dong', 'log.textContent += "Dong "'))),
      hint: '`=` replaces the old text. `+=` puts the new one behind it.',
      tests: [['Ding and dong', after([click('#ding'), click('#dong')], text('#log', 'Ding Dong'))], ['It goes on', after([click('#ding'), ...clicks('#dong', 2)], text('#log', 'Ding Dong Dong'))]],
    }),
    task('easy', 'Not a hen, a goose', {
      prompt: 'After the click, every `hen` in the story is a `goose`.',
      ...both(`${STORY}\n<button id="go">Goose!</button>`, script(find({ story: '#story' }), listen('#go', 'story.textContent.replaceAll("hen", "goose")')), script(find({ story: '#story' }), listen('#go', 'story.textContent = story.textContent.replaceAll("hen", "goose")'))),
      hint: '`replaceAll` gives a new text, but nobody puts it back into the page yet.',
      tests: [['Two geese', after([click('#go')], text('#story', 'The fox saw a goose. The goose saw the fox first.'))]],
    }),
    task('medium', 'How many words?', {
      prompt: 'Whoever types into the field sees how many words it has: `3 words`. An empty field has `0 words`. Several spaces in a row are only one gap.',
      ...both(FIELD, `${find({ input: '#input', info: '#info' })}\n`, script(find({ input: '#input', info: '#info' }), listen('#input', 'const typed = input.value.trim()\nif (typed === "") {\n  info.textContent = "0 words"\n} else {\n  info.textContent = `${typed.split(/\\s+/).length} words`\n}', 'input'))),
      hint: '`"".split(/\\s+/)` still gives one piece. So ask for the empty text first.',
      tests: [['Three words', after([type('#input', 'I like tea')], text('#info', '3 words'))], ['Many spaces', after([type('#input', '  one    two ')], text('#info', '2 words'))], ['Empty again', after([type('#input', 'one'), type('#input', '')], text('#info', '0 words'))]],
    }),
    task('medium', 'Loud headings', {
      prompt: 'After the click, all the `h2` are written in capital letters. The text comes from the headings themselves.',
      ...both('<h2>Breakfast</h2>\n<p>Bread and jam</p>\n<h2>Dinner</h2>\n<p>Soup</p>\n<button id="go">Louder!</button>', '', listen('#go', 'for (const heading of document.querySelectorAll("h2")) {\n  heading.textContent = heading.textContent.toUpperCase()\n}')),
      hint: 'In a loop: read, change with `toUpperCase()`, and write back.',
      tests: [['Breakfast is loud', after([click('#go')], text('h2:nth-of-type(1)', 'BREAKFAST'))], ['Dinner, too', after([click('#go')], text('h2:nth-of-type(2)', 'DINNER'))], ['The soup is quiet', after([click('#go')], text('p:nth-of-type(2)', 'Soup'))], ['It reads the headings', codeHas('toUpperCase')]],
    }),
    task('medium', 'Initials', {
      prompt: 'Show the initials of each person in the `span` after the name: for `Ada Lovelace`, that\'s `AL`.',
      ...both('<p><b>Ada Lovelace</b> <span></span></p>\n<p><b>Grace Hopper</b> <span></span></p>', '', 'for (const person of document.querySelectorAll("b")) {\n  const names = person.textContent.split(" ")\n  person.nextElementSibling.textContent = names[0][0] + names[1][0]\n}'),
      hint: '`split(" ")` gives the two names. The first letter of a text is `name[0]`.',
      tests: [['AL', text('p:nth-of-type(1) span', 'AL')], ['GH', text('p:nth-of-type(2) span', 'GH')], ['The names are still there', text('p:nth-of-type(1) b', 'Ada Lovelace')], ['It reads the names', codeHas('textContent[^=]*(split|\\[)|match|charAt')]],
    }),
    task('hard', 'Half price', {
      prompt: 'After the click, each price is half as much, with a dollar sign and two digits: `$3.50` becomes `$1.75`. A second click makes half of it again.',
      ...both(PRICES, '', listen('#sale', 'for (const price of document.querySelectorAll(".price")) {\n  const amount = Number(price.textContent.slice(1))\n  price.textContent = `$${(amount / 2).toFixed(2)}`\n}')),
      hint: '`price.textContent.slice(1)` leaves out the dollar sign. At the end, put it back in front of `toFixed(2)`.',
      tests: [['The tea', after([click('#sale')], text('li:nth-child(1) .price', '$1.75'))], ['The soup', after([click('#sale')], text('li:nth-child(3) .price', '$3.00'))], ['Twice', after(clicks('#sale', 2), text('li:nth-child(3) .price', '$1.50'))]],
    }),
    task('hard', 'How long to read?', {
      prompt: 'Somebody reads about 5 words in 2 seconds. Show how long the article takes, rounded up to whole seconds, such as `4 seconds`. Mind the spaces and line breaks in the HTML.',
      ...both('<article>\n  The sea is\n  never   quiet, but\n  it never hurries.\n</article>\n<p id="time"></p>', 'const article = document.querySelector("article")\n', 'const article = document.querySelector("article")\nconst words = article.textContent.trim().split(/\\s+/).length\ndocument.querySelector("#time").textContent = `${Math.ceil(words / 5 * 2)} seconds`'),
      hint: 'First `trim()`, then `split(/\\s+/)`. There are 9 words. `Math.ceil` rounds up.',
      tests: [['It takes 4 seconds', text('#time', '4 seconds')], ['It counts the words', codeHas('split|match')]],
    }),
    task('expert', 'Find the word', {
      prompt: 'Whoever types a word sees how often it stands in the story: `2 times`. Capital letters don\'t matter, so `the` also counts `The`. For an empty field, it\'s `0 times`. Whole words only: `he` isn\'t in `the`.',
      ...both(`${STORY}\n<label for="word">A word</label>\n<input id="word">\n<p id="found">0 times</p>`, `${find({ story: '#story', word: '#word', found: '#found' })}\n`, script(find({ story: '#story', word: '#word', found: '#found' }), 'const words = story.textContent.toLowerCase().replaceAll(".", "").split(" ")', listen('#word', 'let times = 0\nfor (const one of words) {\n  if (one === word.value.toLowerCase()) {\n    times = times + 1\n  }\n}\nfound.textContent = `${times} times`', 'input'))),
      hint: 'Make small letters of everything, take away the dots, and cut the story into words. Then go through them and count.',
      tests: [['The hen comes twice', after([type('#word', 'hen')], text('#found', '2 times'))], ['So does the fox, even at the end', after([type('#word', 'fox')], text('#found', '2 times'))], ['Capital letters don\'t matter', after([type('#word', 'THE')], text('#found', '3 times'))], ['Only whole words', after([type('#word', 'he')], text('#found', '0 times'))], ['An empty field', after([type('#word', 'fox'), type('#word', '')], text('#found', '0 times'))]],
    }),
    task('expert', 'The secret message', {
      prompt: 'Write the whole page: a paragraph `#message` with at least two words of your own, and a button `#flip`. Each click writes the message backwards: `Hello you` becomes `uoy olleH`. So two clicks bring it back.',
      hint: '`[...text]` makes an array of the letters. Arrays have `reverse()`, and `join("")` makes a text of them again.',
      solution: live('<p id="message">Hello you</p>\n<button id="flip">Flip</button>', script(find({ message: '#message' }), listen('#flip', 'message.textContent = [...message.textContent].reverse().join("")'))),
      tests: [['There is a message', exists('#message:not(:empty)')], ['The script reads it', codeHas('textContent')], ['It turns the letters around', codeHas('reverse\\(|for\\s*\\(|while|reduce')], ['After a click there is still a message', after([click('#flip')], exists('#message:not(:empty)'))]],
    }),
  ],
  questions: [
    mc('What does `const words = title.textContent` do?', ['It reads the text of the title', 'It changes the title', 'It empties the title', 'It counts the words'], 0, 'Reading changes nothing on the page.', gives('document.querySelector("h1").textContent', 'Hi', '<h1>Hi</h1>')),
    mc('`<p>Hi <b>you</b></p>`. What is the `textContent` of the paragraph?', ['`Hi you`', '`Hi`', '`Hi <b>you</b>`', '`you`'], 0, 'The text of everything inside, without the tags.', gives('document.querySelector("p").textContent', 'Hi you', '<p>Hi <b>you</b></p>')),
    mc('What does `text.replaceAll("a", "b")` do with the variable `text`?', ['Nothing, it gives a new text', 'It changes `text`', 'It deletes `text`', 'It makes an array of `text`'], 0, 'Texts never change. Store the new one, or put it into the page.', gives('text', 'cat', '', 'const text = "cat"\ntext.replaceAll("a", "b")')),
    mc('`log` says "One". What does it say after `log.textContent += " two"`?', ['One two', 'two', 'One', 'two One'], 0, '`+=` puts something behind what is there.', does('<p>One</p>', 'document.querySelector("p").textContent += " two"', text('p', 'One two'))),
    mc('What does `"red green blue".split(" ")` give?', ['An array with three texts', 'A text without spaces', 'The number 3', 'The text "red"'], 0, 'It cuts the text at each space.', gives('"red green blue".split(" ").length', '3')),
    mc('What is `Number("$5")`?', ['`NaN`, so not a number', '`5`', '`0`', '`500`'], 0, 'Take away the dollar sign first.', gives('Number("$5")', 'NaN')),
    mc('What does `"  hi  ".trim().length` give?', ['`2`', '`6`', '`4`', '`0`'], 0, 'The four spaces are gone.', gives('"  hi  ".trim().length', '2')),
    mc('What is `"Mia"[0]`?', ['`"M"`', '`"Mia"`', '`"i"`', '`0`'], 0, 'The first letter. Counting starts at 0.', gives('"Mia"[0]', 'M')),
    qShort('Which function makes one text of an array, such as `letters`? Write only its name.', 'join', '`split` is the way back.', gives('["a", "b"].join("")', 'ab')),
  ],
})
