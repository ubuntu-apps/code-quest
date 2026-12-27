// Finding side quest (easy): A photo album. Big picture, captions, hearts and a way through.
import { after, attribute, click, clicks, codeHas, count, exists, live, makeProject, mc, qShort, snippet, style, task, text } from '../_builders.mjs'
import { both, does, each, find, gives, listen, script } from '../_script.mjs'

const SMALL = '<p>\n  <img class="small" src="beach.svg" alt="The beach" width="60">\n  <img class="small" src="mountain.svg" alt="The mountain" width="60">\n  <img class="small" src="cat.svg" alt="Our cat" width="60">\n</p>'
const BIG = '<img id="big" src="beach.svg" alt="The beach" width="200">\n<p id="caption">The beach</p>'
const PARTS = find({ big: '#big', caption: '#caption' })
const SHOW = 'function show(small) {\n  big.src = small.getAttribute("src")\n  big.alt = small.alt\n  caption.textContent = small.alt\n}'
const HEART = '<div class="photo">\n  <img src="cat.svg" alt="Our cat" width="80">\n  <button class="heart">♡</button>\n</div>\n<div class="photo">\n  <img src="dog.svg" alt="Our dog" width="80">\n  <button class="heart">♡</button>\n</div>\n<p id="loved">0 favorites</p>'

export default makeProject('easy', {
  id: 'proj_album',
  title: 'The photo album',
  paragraphs: [
    'An album has many small pictures, and one big one. In this side quest you build it, step by step:',
    '- a click on a small picture makes it big\n- a line below says what it is\n- a frame shows which one is open\n- hearts for your favorites\n- buttons to go through',
    'Everything the page needs is already in the HTML: each picture has its `src` and its `alt`. The script only copies it. So a new picture works without a new line of JavaScript.',
    'And don\'t forget: when the picture changes, its text changes, too.',
  ],
  sandboxCode: live(`${BIG}\n${SMALL}`, script(PARTS, SHOW, 'for (const small of document.querySelectorAll(".small")) {\n  small.addEventListener("click", () => show(small))\n}')),
  sandboxSnippets: [
    snippet('Hearts', live(HEART, each('.heart', 'heart', 'heart.textContent = heart.textContent === "♡" ? "♥" : "♡"'))),
  ],
  challenges: [
    task('easy', 'Big, please', {
      prompt: 'A click on a small picture shows it in `#big`, with its `alt`.',
      ...both(`${BIG}\n${SMALL}`, `${PARTS}\n`, script(PARTS, each('.small', 'small', 'big.src = small.getAttribute("src")\nbig.alt = small.alt'))),
      hint: 'Two lines in the listener: one for `src`, and one for `alt`.',
      tests: [['The cat is big', after([click('.small:nth-of-type(3)')], attribute('#big', 'alt', 'Our cat'))], ['With its picture', after([click('.small:nth-of-type(3)')], attribute('#big', 'src', 'cat.svg'))], ['Then the mountain', after([click('.small:nth-of-type(3)'), click('.small:nth-of-type(2)')], attribute('#big', 'alt', 'The mountain'))]],
    }),
    task('easy', 'What is it?', {
      prompt: '`#caption` always says what the big picture shows. Take the words from the picture that was clicked.',
      ...both(`${BIG}\n${SMALL}`, script(PARTS, each('.small', 'small', 'big.src = small.getAttribute("src")\nbig.alt = small.alt')), script(PARTS, each('.small', 'small', 'big.src = small.getAttribute("src")\nbig.alt = small.alt\ncaption.textContent = small.alt'))),
      hint: 'The words are in `small.alt`.',
      tests: [['Our cat', after([click('.small:nth-of-type(3)')], text('#caption', 'Our cat'))], ['The mountain', after([click('.small:nth-of-type(2)')], text('#caption', 'The mountain'))], ['The picture still changes', after([click('.small:nth-of-type(2)')], attribute('#big', 'alt', 'The mountain'))]],
    }),
    task('medium', 'The frame', {
      prompt: 'The small picture that was clicked has the class `open`, and no other one.',
      ...both(SMALL, '', each('.small', 'small', 'document.querySelector(".open")?.classList.remove("open")\nsmall.classList.add("open")'), '.open {\n  outline: 4px solid gold;\n}'),
      hint: 'First take the class from the old one, if there is one.',
      tests: [['The cat has it', after([click('.small:nth-of-type(3)')], exists('.open[alt="Our cat"]'))], ['Then the beach', after([click('.small:nth-of-type(3)'), click('.small:nth-of-type(1)')], exists('.open[alt="The beach"]'))], ['Only one', after([click('.small:nth-of-type(3)'), click('.small:nth-of-type(1)')], count('.open', 1))]],
    }),
    task('medium', 'My favorites', {
      prompt: 'A click on a heart fills it (`♥`), and the next one empties it (`♡`). `#loved` counts the full ones, such as `2 favorites`.',
      ...both(HEART, 'const loved = document.querySelector("#loved")\n', script('const loved = document.querySelector("#loved")\nlet hearts = 0', each('.heart', 'heart', 'if (heart.textContent === "♡") {\n  heart.textContent = "♥"\n  hearts = hearts + 1\n} else {\n  heart.textContent = "♡"\n  hearts = hearts - 1\n}\nloved.textContent = `${hearts} favorites`'))),
      hint: 'Ask which heart it shows now. Then change both the heart and the number.',
      tests: [['The cat is loved', after([click('.photo:nth-of-type(1) .heart')], text('.photo:nth-of-type(1) .heart', '♥'))], ['It counts', after([click('.photo:nth-of-type(1) .heart'), click('.photo:nth-of-type(2) .heart')], text('#loved', '2 favorites'))], ['Not any more', after(clicks('.photo:nth-of-type(1) .heart', 2), text('.photo:nth-of-type(1) .heart', '♡'))], ['It counts that, too', after(clicks('.photo:nth-of-type(1) .heart', 2), text('#loved', '0 favorites'))]],
    }),
    task('hard', 'Next', {
      prompt: 'The button `#next` shows the next small picture in `#big`, with its text and its caption. After the last one, the first one comes again.',
      ...both(`${BIG}\n<button id="next">Next</button>\n${SMALL}`, `${PARTS}\nconst smalls = document.querySelectorAll(".small")\nlet index = 0\n`, script(`${PARTS}\nconst smalls = document.querySelectorAll(".small")\nlet index = 0`, SHOW, listen('#next', 'index = (index + 1) % smalls.length\nshow(smalls[index])'))),
      hint: 'Write a function `show(small)`. The button makes `index` bigger, and calls `show(smalls[index])`.',
      tests: [['The mountain', after([click('#next')], text('#caption', 'The mountain'))], ['The cat', after(clicks('#next', 2), attribute('#big', 'alt', 'Our cat'))], ['The beach again', after(clicks('#next', 3), text('#caption', 'The beach'))]],
    }),
    task('expert', 'Your own album', {
      prompt: 'Now the whole album, with pictures of your choice (`beach.svg`, `cake.svg`, `cat.svg`, `coffee.svg`, `dog.svg`, `mountain.svg`, `pizza.svg`):\n\n- at least three pictures with the class `small`, each with an `alt`\n- the picture `#big` and the paragraph `#caption`\n- a click on a small one shows it in `#big`, with its `alt`, and `#caption` says the same\n- the small one has the class `open`, and no other one',
      hint: 'Take the parts from the last challenges. One loop for the small ones, and one function `show(small)` that does all three things.',
      solution: live('<h1>Our summer</h1>\n<img id="big" src="pizza.svg" alt="The best pizza" width="200">\n<p id="caption">The best pizza</p>\n<img class="small" src="pizza.svg" alt="The best pizza" width="60">\n<img class="small" src="dog.svg" alt="Rex on the sofa" width="60">\n<img class="small" src="coffee.svg" alt="Coffee at Rosa\'s" width="60">', script(PARTS, SHOW + '\n', each('.small', 'small', 'show(small)\ndocument.querySelector(".open")?.classList.remove("open")\nsmall.classList.add("open")')), '.open {\n  outline: 3px solid tomato;\n}'),
      tests: [['There are at least three', exists('.small ~ .small ~ .small')], ['Each has a text', attribute('.small', 'alt')], ['A click opens one', after([click('.small ~ .small')], count('.small.open', 1))], ['Another click opens another', after([click('.small ~ .small'), click('.small')], count('.small.open', 1))], ['The big one has a text', after([click('.small ~ .small')], attribute('#big', 'alt'))], ['The caption isn\'t empty', after([click('.small ~ .small')], exists('#caption:not(:empty)'))], ['The words come from the picture', codeHas('\\.alt|getAttribute\\(\\s*["\']alt')]],
    }),
  ],
  questions: [
    mc('Why does the script copy `src` and `alt` from the small picture?', ['A new picture then works without a new line', 'The big picture is loaded faster', 'It has to be done for every page', 'The `alt` would be deleted otherwise'], 0, 'What a picture shows stands in one place only, the HTML.'),
    mc('The `src` of the big picture has changed, and the `alt` hasn\'t. Who notices?', ['Somebody who can\'t see the picture', 'Everybody', 'Only the browser', 'Nobody, it isn\'t important'], 0, 'They hear about the wrong picture.'),
    mc('What does `smalls[(index + 1) % smalls.length]` give at the last picture?', ['The first one', 'The last one again', '`undefined`', 'The one before'], 0, 'The remainder brings it back to 0.', gives('["a", "b", "c"][(2 + 1) % 3]', 'a')),
    mc('What does `?.` do in `document.querySelector(".open")?.classList.remove("open")`?', ['It stops there if nothing was found', 'It asks the visitor', 'It waits until something is found', 'It finds all of them'], 0, 'At the first click, no picture is open yet.'),
    mc('What does `heart.textContent === "♡"` ask?', ['Whether the heart is empty', 'Whether the heart is red', 'Whether there is a heart', 'Whether the heart was clicked'], 0, 'The text itself says what is going on.', gives('document.querySelector("b").textContent === "♡"', 'true', '<b>♡</b>')),
    qShort('Which attribute of a picture holds the words for people who can\'t see it?', 'alt', 'It is short for "alternative text".'),
  ],
})
