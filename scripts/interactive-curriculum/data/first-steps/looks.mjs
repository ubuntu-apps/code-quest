// First steps: Change the look. classList (add, remove, toggle, contains), style, and className for themes.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, shows, snippet, style, task, text, type } from '../_builders.mjs'
import { both, find, on, script } from '../_script.mjs'

const CARD_CSS = '.party {\n  background-color: gold;\n  transform: rotate(-2deg);\n}'
const CARD = '<h1 id="card">Tuesday</h1>\n<button id="go">Party!</button>'
const PARTY = live(CARD, script(find({ card: '#card', button: '#go' }), on('button', 'click', 'card.classList.toggle("party")')), CARD_CSS)
const LIKE = '<p>A photo of a very small dog</p>\n<button id="like">Like</button>'
const LIKED = '.liked {\n  background-color: crimson;\n  color: white;\n}'
const PAINT = '<div id="wall">My wall</div>\n<button id="gold">Gold</button>\n<button id="pink">Pink</button>\n<button id="teal">Teal</button>'
const WALL = '#wall {\n  padding: 30px;\n  background-color: lightgray;\n}'
const paint = (color) => `document.querySelector("#${color}").addEventListener("click", () => {\n  wall.style.backgroundColor = "${color}"\n})`
const BAR = '<div id="track">\n  <div id="bar"></div>\n</div>\n<button id="drink">Drink some water</button>\n<p id="text">0%</p>'
const BAR_CSS = '#track {\n  background-color: lightgray;\n}\n\n#bar {\n  width: 0;\n  height: 20px;\n  background-color: dodgerblue;\n}'
const READER = '<label for="size">Size of the text</label>\n<input id="size" type="range" min="12" max="40" value="16">\n<p id="story">Once upon a time, a button wanted to be a link.</p>'
const BATTERY = '<label for="level">Battery in percent</label>\n<input id="level" type="number">\n<p id="battery">?</p>'
const BATTERY_CSS = '.full {\n  background-color: lightgreen;\n}\n\n.low {\n  background-color: tomato;\n}'
const THEMES = '<label for="theme">Theme</label>\n<select id="theme">\n  <option value="day">Day</option>\n  <option value="night">Night</option>\n  <option value="sea">Sea</option>\n</select>\n<p id="info">Theme: day</p>'
const THEMES_CSS = '.day {\n  background-color: white;\n}\n\n.night {\n  background-color: midnightblue;\n  color: white;\n}\n\n.sea {\n  background-color: lightseagreen;\n}'
const ran = (html, js, test, css) => shows(live(html, js, css), test)

export default makeTopic({
  id: 'looks',
  title: 'Change the look',
  paragraphs: [
    'A page can change its looks while somebody uses it: a heart turns red, a bar grows, the night begins. Press the button twice:',
    code(...PARTY.split('\n')),
    '**Classes first.** CSS knows how a party looks. JavaScript only says **when** there is one. So everything about colors stays in one place. `classList` has four words:',
    '- `add("party")` gives the class to the element\n- `remove("party")` takes it away\n- `toggle("party")` does whichever is needed\n- `contains("party")` asks whether it\'s there: `true` or `false`',
    'There is no dot in these names. The dot belongs to selectors, and here you say the name itself.',
    '**When you need a number.** Some looks can\'t be prepared in CSS, such as a bar that is 37 percent wide. For those there is `style`:',
    code('bar.style.width = `${percent}%`'),
    'The value is a text, just as in CSS, so don\'t forget the unit. And a property with a hyphen loses it: `background-color` becomes `backgroundColor`, and `font-size` becomes `fontSize`.',
    '**All classes at once.** `element.className = "night"` throws away all the classes that were there, and sets this one. That\'s handy when there should only ever be one, such as a theme.',
  ],
  sandboxCode: PARTY,
  sandboxSnippets: [
    snippet('Paint a wall', live(PAINT, script(find({ wall: '#wall' }), paint('gold'), paint('pink'), paint('teal')), WALL)),
    snippet('A growing bar', live(BAR, script(`${find({ bar: '#bar', info: '#text' })}\nlet percent = 0`, 'document.querySelector("#drink").addEventListener("click", () => {\n  percent = percent + 10\n  bar.style.width = `${percent}%`\n  info.textContent = `${percent}%`\n})'), BAR_CSS)),
  ],
  readMore: MDN('Web/API/Element/classList', 'MDN: classList'),
  challenges: [
    task('easy', 'Good morning', {
      prompt: 'The class `sunny` is ready in the CSS. Give it to the heading when somebody clicks the button.',
      ...both('<h1 id="sky">Still dark</h1>\n<button id="go">Sunrise</button>', script(find({ sky: '#sky', button: '#go' }), on('button', 'click', '')), script(find({ sky: '#sky', button: '#go' }), on('button', 'click', 'sky.classList.add("sunny")')), '.sunny {\n  background-color: gold;\n}'),
      hint: '`sky.classList` can `add` a class. The name stands between quotes, without a dot.',
      tests: [['It is dark at first', count('.sunny', 0)], ['The sun rises', after([click('#go')], exists('#sky.sunny'))], ['It stays up', after(clicks('#go', 2), exists('#sky.sunny'))]],
    }),
    task('easy', 'Glasses on', {
      prompt: 'This text is blurry, because it has the class `blurry`. Let the button take it away.',
      ...both('<p id="text" class="blurry">Now you can read me.</p>\n<button id="go">Put on glasses</button>', `${find({ words: '#text', button: '#go' })}\n`, script(find({ words: '#text', button: '#go' }), on('button', 'click', 'words.classList.remove("blurry")')), '.blurry {\n  filter: blur(3px);\n}'),
      hint: 'You need a listener, and `classList.remove`.',
      tests: [['It is blurry at first', exists('#text.blurry')], ['The glasses help', after([click('#go')], count('.blurry', 0))], ['The text is still there', after([click('#go')], text('#text', 'Now you can read me.'))]],
    }),
    task('easy', 'A dot too many', {
      prompt: 'The button should make the text big, but nothing happens. Find the reason.',
      ...both('<p id="text">Read me!</p>\n<button id="go">Bigger</button>', script(find({ words: '#text', button: '#go' }), on('button', 'click', 'words.classList.add(".big")')), script(find({ words: '#text', button: '#go' }), on('button', 'click', 'words.classList.add("big")')), '.big {\n  font-size: 40px;\n}'),
      hint: 'The dot is only for selectors. The name of the class is just `big`.',
      tests: [['It is small at first', style('#text', 'font-size', '16px')], ['After the click, it is big', after([click('#go')], style('#text', 'font-size', '40px'))]],
    }),
    task('medium', 'Like', {
      prompt: 'A click on the button switches the class `liked` on and off, on the button itself. Its text changes, too: `Liked` with the class, `Like` without it.',
      ...both(LIKE, `${find({ button: '#like' })}\n`, script(find({ button: '#like' }), on('button', 'click', 'button.classList.toggle("liked")\nif (button.classList.contains("liked")) {\n  button.textContent = "Liked"\n} else {\n  button.textContent = "Like"\n}')), LIKED),
      hint: 'First `toggle`. Then ask with `contains` whether the class is there now.',
      tests: [['One click likes it', after([click('#like')], exists('#like.liked'))], ['Then it says Liked', after([click('#like')], text('#like', 'Liked'))], ['The second click takes it back', after(clicks('#like', 2), count('.liked', 0))], ['Then it says Like', after(clicks('#like', 2), text('#like', 'Like'))]],
    }),
    task('medium', 'Paint the wall', {
      prompt: 'Each button paints the wall in the color that it is named after: `gold`, `pink` or `teal`. There are no classes for this, so set the background color with `style`.',
      ...both(PAINT, `${find({ wall: '#wall' })}\n`, script(find({ wall: '#wall' }), paint('gold'), paint('pink'), paint('teal')), WALL),
      hint: '`wall.style.backgroundColor = "gold"`. In JavaScript, the hyphen is gone, and the next letter is a capital.',
      tests: [['Gold works', after([click('#gold')], style('#wall', 'background-color', 'gold'))], ['Pink works', after([click('#pink')], style('#wall', 'background-color', 'pink'))], ['You can paint over it', after([click('#pink'), click('#teal')], style('#wall', 'background-color', 'teal'))]],
    }),
    task('medium', 'Eight glasses a day', {
      prompt: 'Each click makes the bar 10 percent wider, and `#text` says how much it is, such as `30%`.',
      ...both(BAR, `${find({ bar: '#bar', info: '#text', button: '#drink' })}\nlet percent = 0\n`, script(`${find({ bar: '#bar', info: '#text', button: '#drink' })}\nlet percent = 0`, on('button', 'click', 'percent = percent + 10\nbar.style.width = `${percent}%`\ninfo.textContent = `${percent}%`')), BAR_CSS),
      hint: 'Both the width and the text are `` `${percent}%` ``.',
      tests: [['One click is 10%', after([click('#drink')], text('#text', '10%'))], ['The bar has grown', after([click('#drink')], style('#bar', 'width', '10%'))], ['Four clicks are 40%', after(clicks('#drink', 4), style('#bar', 'width', '40%'))], ['The text agrees', after(clicks('#drink', 4), text('#text', '40%'))]],
    }),
    task('hard', 'For tired eyes', {
      prompt: 'Whoever moves the slider changes the size of the story, while they are moving it. The value of the slider is the size in pixels.',
      ...both(READER, `${find({ size: '#size', story: '#story' })}\n`, script(find({ size: '#size', story: '#story' }), on('size', 'input', 'story.style.fontSize = `${size.value}px`'))),
      hint: 'A slider has the event `input` and a `value`, like every other field. `style.fontSize` needs the unit `px`.',
      tests: [['It starts with 16 pixels', style('#story', 'font-size', '16px')], ['Move it to 30', after([type('#size', '30')], style('#story', 'font-size', '30px'))], ['And back to 14', after([type('#size', '30'), type('#size', '14')], style('#story', 'font-size', '14px'))]],
    }),
    task('hard', 'The battery', {
      prompt: 'While somebody types a number, the battery changes:\n\n- from 80 on, it has the class `full` and says `Full`\n- below 20, it has the class `low` and says `Charge me!`\n- in between, it has neither, and says `Fine`',
      ...both(BATTERY, `${find({ level: '#level', battery: '#battery' })}\n`, script(find({ level: '#level', battery: '#battery' }), on('level', 'input', 'const percent = Number(level.value)\nbattery.classList.remove("full", "low")\nif (percent >= 80) {\n  battery.classList.add("full")\n  battery.textContent = "Full"\n} else if (percent < 20) {\n  battery.classList.add("low")\n  battery.textContent = "Charge me!"\n} else {\n  battery.textContent = "Fine"\n}')), BATTERY_CSS),
      hint: 'First take both classes away: `battery.classList.remove("full", "low")`. Then add the one that fits.',
      tests: [['80 is full', after([type('#level', '80')], exists('#battery.full'))], ['It says so', after([type('#level', '95')], text('#battery', 'Full'))], ['19 is low', after([type('#level', '19')], exists('#battery.low'))], ['It asks for power', after([type('#level', '5')], text('#battery', 'Charge me!'))], ['50 is fine', after([type('#level', '50')], text('#battery', 'Fine'))], ['Old classes go away', after([type('#level', '95'), type('#level', '5'), type('#level', '50')], count('.full, .low', 0))]],
    }),
    task('expert', 'Day, night and sea', {
      prompt: 'The page has three themes. Whoever picks one gets it at once: the whole page has the class with this name, and never two of them. `#info` says for example `Theme: sea`.',
      ...both(THEMES, `${find({ theme: '#theme', info: '#info' })}\n`, script(find({ theme: '#theme', info: '#info' }), on('theme', 'change', 'document.body.className = theme.value\ninfo.textContent = `Theme: ${theme.value}`')), THEMES_CSS),
      hint: 'The values of the options are the names of the classes. `document.body.className = …` replaces the old class.',
      tests: [['The night is dark', after([type('#theme', 'night')], exists('body.night'))], ['The info says so', after([type('#theme', 'night')], text('#info', 'Theme: night'))], ['The sea is next', after([type('#theme', 'night'), type('#theme', 'sea')], style('body', 'background-color', 'lightseagreen'))], ['The night is over then', after([type('#theme', 'night'), type('#theme', 'sea')], count('body.night', 0))], ['No theme is written twice', codeHas('theme\\.value|target\\.value')]],
    }),
    task('expert', 'The lamp', {
      prompt: 'Write the whole page: a `div` `#lamp`, `100px` wide and high, that is `black` at first, and four buttons.\n\n- `#warm` makes it `orange`, and `#cold` makes it `lightblue`\n- `#off` makes it `black` again\n- `#bigger` makes it `20px` wider and higher with each click',
      hint: 'The colors can be classes, or `style.backgroundColor`. For the size, you need a variable that remembers it.',
      solution: live('<div id="lamp"></div>\n<button id="warm">Warm</button>\n<button id="cold">Cold</button>\n<button id="off">Off</button>\n<button id="bigger">Bigger</button>', script(`${find({ lamp: '#lamp' })}\nlet size = 100`, 'document.querySelector("#warm").addEventListener("click", () => {\n  lamp.style.backgroundColor = "orange"\n})', 'document.querySelector("#cold").addEventListener("click", () => {\n  lamp.style.backgroundColor = "lightblue"\n})', 'document.querySelector("#off").addEventListener("click", () => {\n  lamp.style.backgroundColor = "black"\n})', 'document.querySelector("#bigger").addEventListener("click", () => {\n  size = size + 20\n  lamp.style.width = `${size}px`\n  lamp.style.height = `${size}px`\n})'), '#lamp {\n  width: 100px;\n  height: 100px;\n  background-color: black;\n}'),
      tests: [['It is off at first', style('#lamp', 'background-color', 'black')], ['It is 100 pixels wide', style('#lamp', 'width', '100px')], ['Warm is orange', after([click('#warm')], style('#lamp', 'background-color', 'orange'))], ['Cold is light blue', after([click('#warm'), click('#cold')], style('#lamp', 'background-color', 'lightblue'))], ['Off is black', after([click('#cold'), click('#off')], style('#lamp', 'background-color', 'black'))], ['It grows wider', after(clicks('#bigger', 2), style('#lamp', 'width', '140px'))], ['And higher', after(clicks('#bigger', 2), style('#lamp', 'height', '140px'))]],
    }),
  ],
  questions: [
    mc('Why does JavaScript only switch a class, and CSS says how it looks?', ['So that all the looks stay in one place', 'JavaScript can\'t change colors', 'Classes can\'t be used in CSS', 'It makes the page black and white'], 0, 'Whoever wants another color later only has to look into the CSS.'),
    mc('An element has the class `big`. What does `classList.toggle("big")` do?', ['It takes the class away', 'It adds it a second time', 'Nothing', 'It makes the element twice as big'], 0, 'If the class weren\'t there, `toggle` would add it.', ran('<p class="big">x</p>', 'document.querySelector("p").classList.toggle("big")', count('.big', 0))),
    mc('Which line gives the element the class `red`?', ['`box.classList.add("red")`', '`box.classList.add(".red")`', '`box.addClass = "red"`', '`box.classList = add("red")`'], 0, 'The name stands there without a dot.', ran('<p>x</p>', 'const box = document.querySelector("p")\nbox.classList.add("red")', exists('p.red'))),
    mc('How is `background-color` written after `style.`?', ['`backgroundColor`', '`background-color`', '`colorOfBackground`', '`background(color)`'], 0, 'A hyphen would be a minus in JavaScript.', ran('<p>x</p>', 'document.querySelector("p").style.backgroundColor = "gold"', style('p', 'background-color', 'gold'))),
    mc('`bar.style.width = 50` changes nothing. What is missing?', ['The unit, such as `"50px"`', 'A dot before `width`', 'The word `let`', 'A class'], 0, 'The value is written as in CSS, and there a width has a unit.', ran('<p style="width: 20px">x</p>', 'document.querySelector("p").style.width = 50', style('p', 'width', '20px'))),
    mc('What does `card.classList.contains("open")` give?', ['`true` or `false`', 'The number of classes', 'The class', 'The text of the card'], 0, 'That\'s just right for an `if`.', ran('<p class="open">x</p>', 'const card = document.querySelector("p")\ncard.textContent = card.classList.contains("open")', text('p', 'true'))),
    mc('An element has the classes `a` and `b`. Which ones does it have after `element.className = "c"`?', ['Only `c`', '`a`, `b` and `c`', '`b` and `c`', 'None'], 0, '`className` replaces all of them. `classList.add` would keep the others.', ran('<p class="a b">x</p>', 'const element = document.querySelector("p")\nelement.className = "c"', exists('p.c:not(.a):not(.b)'))),
    mc('When is `style` better than a class?', ['When the value is only known while the page runs, such as `37%`', 'Always', 'When there are two colors', 'When the CSS is long'], 0, 'You can\'t write a class for each of a hundred widths.'),
    qShort('Which word of `classList` takes a class away, whether it is there or not? Write only the word.', 'remove', 'If the class isn\'t there, nothing happens, and there is no error.', ran('<p class="a">x</p>', 'document.querySelector("p").classList.remove("a", "z")', count('.a', 0))),
  ],
})
