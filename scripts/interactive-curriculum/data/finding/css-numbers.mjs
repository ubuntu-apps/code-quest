// Finding: Numbers for the CSS. Custom properties with setProperty, style, getComputedStyle, sliders.
import { after, click, clicks, code, codeHas, codeHasNot, count, exists, live, makeTopic, mc, MDN, qShort, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

const CARD = '<div class="card">\n  <h2>Hello!</h2>\n  <button>Press me</button>\n</div>'
const CARD_CSS = ':root {\n  --main: teal;\n}\n\n.card {\n  border: 4px solid var(--main);\n  padding: 12px;\n}\n\nh2 {\n  color: var(--main);\n}\n\nbutton {\n  background-color: var(--main);\n  color: white;\n}'
const PICK = '<label for="color">Color</label>\n<select id="color">\n  <option>teal</option>\n  <option>crimson</option>\n  <option>purple</option>\n</select>'
const ROOT = 'const root = document.documentElement'
const SLIDER = '<label for="space">Space</label>\n<input id="space" type="range" min="0" max="50" value="10">\n<div class="box">Some words</div>\n<div class="box">More words</div>'
const SLIDER_CSS = ':root {\n  --space: 10px;\n}\n\n.box {\n  padding: var(--space);\n  margin-bottom: var(--space);\n  background-color: lightblue;\n}'
const BOX = '<div id="box"></div>\n<button id="wider">Wider</button>'
const BARS = '<div class="bar" data-votes="3">Cats</div>\n<div class="bar" data-votes="6">Dogs</div>\n<div class="bar" data-votes="1">Snakes</div>'
const BARS_CSS = '.bar {\n  background-color: gold;\n  width: 0;\n  white-space: nowrap;\n}'

export default makeTopic({
  id: 'css_numbers',
  title: 'Numbers for the CSS',
  paragraphs: [
    'This card uses one color in three places. In CSS, it stands in a **variable**, `--main`. So JavaScript only has to change one thing, and everything follows:',
    code(...script(ROOT, listen('#color', 'root.style.setProperty("--main", color.value)', 'change')).split('\n')),
    '**In the CSS** a variable begins with two hyphens. `:root` is the `html` element, so the whole page knows it. `var(--main)` uses it.',
    '**In JavaScript** you need `style.setProperty("--main", "crimson")`. A dot doesn\'t work here, because of the hyphens. `document.documentElement` is the same element as `:root`.',
    '**With a unit.** A slider gives you a number, and CSS wants a length: `` root.style.setProperty("--space", `${slider.value}px`) ``.',
    '**Only for one element.** `card.style.setProperty("--main", "purple")` changes the variable for this card and everything in it. The others keep their color.',
    '**What does it look like now?** `card.style.color` only knows what JavaScript or the attribute `style` has set. For everything that comes from the CSS, ask `getComputedStyle(card).color`.',
    '**Back to the CSS.** `card.style.removeProperty("width")` takes your own value away. Then the rule from the CSS counts again.',
  ],
  sandboxCode: live(`${PICK}\n${CARD}`, script(`${ROOT}\n${find({ color: '#color' })}`, on('color', 'change', 'root.style.setProperty("--main", color.value)')), CARD_CSS),
  sandboxSnippets: [
    snippet('A slider', live(SLIDER, script(`${ROOT}\n${find({ space: '#space' })}`, on('space', 'input', 'root.style.setProperty("--space", `${space.value}px`)')), SLIDER_CSS)),
    snippet('Bars', live(BARS, 'for (const bar of document.querySelectorAll(".bar")) {\n  bar.style.width = `${bar.dataset.votes * 30}px`\n}', BARS_CSS)),
  ],
  readMore: MDN('Web/API/CSSStyleDeclaration/setProperty', 'MDN: setProperty'),
  challenges: [
    task('easy', 'All in crimson', {
      prompt: 'After a click on the button, the variable `--main` is `crimson`. You don\'t have to touch the CSS.',
      ...both(CARD, 'const root = document.documentElement\n', script(ROOT, listen('button', 'root.style.setProperty("--main", "crimson")')), CARD_CSS),
      hint: '`root.style.setProperty("--main", "crimson")`, in a listener for the button.',
      tests: [['Teal at first', style('h2', 'color', 'teal')], ['The heading is crimson', after([click('button')], style('h2', 'color', 'crimson'))], ['The button, too', after([click('button')], style('button', 'background-color', 'crimson'))]],
    }),
    task('easy', 'Just a number', {
      prompt: 'The slider does nothing. CSS wants a length, and the script only gives it a number. What is missing?',
      ...both(SLIDER, script(`${ROOT}\n${find({ space: '#space' })}`, on('space', 'input', 'root.style.setProperty("--space", space.value)')), script(`${ROOT}\n${find({ space: '#space' })}`, on('space', 'input', 'root.style.setProperty("--space", `${space.value}px`)')), SLIDER_CSS),
      hint: 'The unit: `` `${space.value}px` ``.',
      tests: [['Move it to 30', after([type('#space', '30')], style('.box', 'padding-top', '30px'))], ['And to 0', after([type('#space', '0')], style('.box', 'padding-top', '0px'))]],
    }),
    task('easy', 'Pick a color', {
      prompt: 'Whoever picks a color in the `select` gets the whole card in it.',
      ...both(`${PICK}\n${CARD}`, `${ROOT}\n${find({ color: '#color' })}\n`, script(`${ROOT}\n${find({ color: '#color' })}`, on('color', 'change', 'root.style.setProperty("--main", color.value)')), CARD_CSS),
      hint: 'The event is `change`, and the color is `color.value`.',
      tests: [['Purple', after([type('#color', 'purple')], style('h2', 'color', 'purple'))], ['Crimson', after([type('#color', 'crimson')], style('button', 'background-color', 'crimson'))], ['It uses the variable', codeHas('setProperty')]],
    }),
    task('medium', 'How many votes?', {
      prompt: 'Each bar has a note with its votes. Make it `20px` wide for each vote.',
      ...both(BARS, '', 'for (const bar of document.querySelectorAll(".bar")) {\n  bar.style.width = `${Number(bar.dataset.votes) * 20}px`\n}', BARS_CSS),
      hint: 'In a loop: the votes times 20, and then `px`.',
      tests: [['The cats', style('.bar:nth-of-type(1)', 'width', '60px')], ['The dogs', style('.bar:nth-of-type(2)', 'width', '120px')], ['The snakes', style('.bar:nth-of-type(3)', 'width', '20px')], ['It reads the notes', codeHas('dataset')]],
    }),
    task('medium', 'Only this card', {
      prompt: 'Each card has its own button. A click makes only **its** card purple, with the variable `--main`.',
      ...both(`${CARD}\n${CARD}`, '', each('button', 'button', 'button.closest(".card").style.setProperty("--main", "purple")'), CARD_CSS),
      hint: 'Set the variable on the card, and not on the whole page: `button.closest(".card").style.setProperty(…)`.',
      tests: [['Its heading is purple', after([click('.card:nth-of-type(2) button')], style('.card:nth-of-type(2) h2', 'color', 'purple'))], ['The other card is teal', after([click('.card:nth-of-type(2) button')], style('.card:nth-of-type(1) h2', 'color', 'teal'))]],
    }),
    task('medium', 'Wider, but not too wide', {
      prompt: 'Each click makes the box 40 pixels wider. It starts with 100, and ends at 220.',
      ...both(BOX, `${find({ box: '#box' })}\nlet width = 100\n`, script(`${find({ box: '#box' })}\nlet width = 100`, listen('#wider', 'width = Math.min(220, width + 40)\nbox.style.width = `${width}px`')), '#box {\n  width: 100px;\n  height: 40px;\n  background-color: tomato;\n}'),
      hint: 'The number lives in the variable. The box only gets it, with `px`. `Math.min` keeps it at 220.',
      tests: [['One click', after([click('#wider')], style('#box', 'width', '140px'))], ['Three clicks', after(clicks('#wider', 3), style('#box', 'width', '220px'))], ['Six clicks', after(clicks('#wider', 6), style('#box', 'width', '220px'))]],
    }),
    task('hard', 'Ask the page', {
      prompt: 'Twice as big: each click doubles the size of the text. The first size only stands in the CSS, so `text.style.fontSize` doesn\'t know it. Ask `getComputedStyle`. It answers with a text such as `"12px"`, and `parseFloat` makes a number of it.',
      ...both('<p id="text">Can you read this?</p>\n<button id="zoom">Bigger</button>', `${find({ text: '#text' })}\n`, script(find({ text: '#text' }), listen('#zoom', 'const size = parseFloat(getComputedStyle(text).fontSize)\ntext.style.fontSize = `${size * 2}px`')), '#text {\n  font-size: 12px;\n}'),
      hint: '`const size = parseFloat(getComputedStyle(text).fontSize)`. Then set `text.style.fontSize`, with `px`.',
      tests: [['One click', after([click('#zoom')], style('#text', 'font-size', '24px'))], ['Two clicks', after(clicks('#zoom', 2), style('#text', 'font-size', '48px'))], ['It asks the page', codeHas('getComputedStyle')]],
    }),
    task('hard', 'Mix a color', {
      prompt: 'Three sliders, from 0 to 255: how much red, green and blue. While one of them moves, the box shows the mix, `rgb(255 128 0)` for example, and `#code` writes the same text.',
      ...both('<label for="r">Red</label>\n<input id="r" type="range" max="255" value="0">\n<label for="g">Green</label>\n<input id="g" type="range" max="255" value="0">\n<label for="b">Blue</label>\n<input id="b" type="range" max="255" value="0">\n<div id="mix"></div>\n<p id="code">rgb(0 0 0)</p>', `${find({ r: '#r', g: '#g', b: '#b', mix: '#mix', codeText: '#code' })}\n`, script(find({ r: '#r', g: '#g', b: '#b', mix: '#mix', codeText: '#code' }), 'function draw() {\n  const color = `rgb(${r.value} ${g.value} ${b.value})`\n  mix.style.backgroundColor = color\n  codeText.textContent = color\n}', 'for (const slider of [r, g, b]) {\n  slider.addEventListener("input", draw)\n}'), '#mix {\n  height: 60px;\n  background-color: black;\n}'),
      hint: 'One function that reads all three, and a loop over `[r, g, b]` for the listeners.',
      tests: [['Red', after([type('#r', '255')], style('#mix', 'background-color', 'red'))], ['Red and some green', after([type('#r', '255'), type('#g', '165')], style('#mix', 'background-color', 'orange'))], ['The text fits', after([type('#r', '255'), type('#g', '165')], text('#code', 'rgb(255 165 0)'))], ['Blue', after([type('#b', '255')], text('#code', 'rgb(0 0 255)'))]],
    }),
    task('expert', 'Reset', {
      prompt: 'The slider changes the variable `--size` of the page, in pixels. The button `#reset` takes it away again, so that the value from the CSS counts. The slider goes back to `16`, too. The script doesn\'t say how big the text normally is.',
      ...both('<label for="size">Size</label>\n<input id="size" type="range" min="10" max="40" value="16">\n<button id="reset">As before</button>\n<p id="text">Once upon a time</p>', `${ROOT}\n${find({ size: '#size' })}\n`, script(`${ROOT}\n${find({ size: '#size' })}`, on('size', 'input', 'root.style.setProperty("--size", `${size.value}px`)'), listen('#reset', 'root.style.removeProperty("--size")\nsize.value = size.defaultValue')), ':root {\n  --size: 16px;\n}\n\n#text {\n  font-size: var(--size);\n}'),
      hint: '`root.style.removeProperty("--size")`. And `size.defaultValue` is the value from the HTML.',
      tests: [['Bigger', after([type('#size', '30')], style('#text', 'font-size', '30px'))], ['As before', after([type('#size', '30'), click('#reset')], style('#text', 'font-size', '16px'))], ['The slider is back', after([type('#size', '30'), click('#reset')], exists('#size[value="16"]'))], ['The CSS decides', codeHas('removeProperty')]],
    }),
    task('expert', 'A page to your taste', {
      prompt: 'Write the whole page: a heading and a paragraph, and two CSS variables in `:root`: `--ink` for the color of the text, and `--paper` for the background of `body`.\n\n- the button `#dark` makes the paper `black` and the ink `white`\n- the button `#light` makes the paper `white` and the ink `black`\n- the script only changes the variables',
      hint: 'Write a function `paint(paper, ink)`. In the CSS: `body { background-color: var(--paper); color: var(--ink); }`.',
      solution: live('<h1>My page</h1>\n<p>Read me by day or by night.</p>\n<button id="dark">Dark</button>\n<button id="light">Light</button>', script(ROOT, 'function paint(paper, ink) {\n  root.style.setProperty("--paper", paper)\n  root.style.setProperty("--ink", ink)\n}', listen('#dark', 'paint("black", "white")'), listen('#light', 'paint("white", "black")')), ':root {\n  --paper: ivory;\n  --ink: black;\n}\n\nbody {\n  background-color: var(--paper);\n  color: var(--ink);\n}'),
      tests: [['There is a heading', exists('h1')], ['The night is black', after([click('#dark')], style('body', 'background-color', 'black'))], ['The ink is white', after([click('#dark')], style('p', 'color', 'white'))], ['The day is white', after([click('#dark'), click('#light')], style('body', 'background-color', 'white'))], ['The CSS uses the variables', codeHas('var\\(\\s*--paper')], ['The script changes them', codeHas('setProperty')]],
    }),
  ],
  questions: [
    mc('How does JavaScript change the CSS variable `--main` of the whole page?', ['`document.documentElement.style.setProperty("--main", "red")`', '`document.style.main = "red"`', '`document.querySelector("--main").value = "red"`', '`var(--main) = "red"`'], 0, '`document.documentElement` is `:root`.', does('<p style="color: var(--main)">x</p>', 'document.documentElement.style.setProperty("--main", "red")', style('p', 'color', 'red'))),
    mc('What is the good thing about a CSS variable for a color?', ['One change is enough for all the places', 'The color is brighter', 'It works without CSS', 'Nobody can change it'], 0, 'Every rule with `var(--main)` follows.'),
    mc('A slider has the value 20. What does `--space` need?', ['`"20px"`', '`"20"`', '`"--20"`', '`"space: 20"`'], 0, 'A length has a unit in CSS.'),
    mc('The CSS says `p { color: red; }`. What is `p.style.color`?', ['An empty text', '`"red"`', '`null`', '`"p"`'], 0, '`style` only knows what stands on the element itself. `getComputedStyle(p).color` knows it.', does('<p>x</p>', 'const p = document.querySelector("p")\np.textContent = p.style.color === "" ? "empty" : "full"', text('p', 'empty'), 'p {\n  color: red;\n}')),
    mc('What does `getComputedStyle(box).width` give?', ['A text, such as `"120px"`', 'A number, such as `120`', '`true` or `false`', 'The rule from the CSS'], 0, '`parseFloat("120px")` makes the number 120 of it.', gives('getComputedStyle(document.querySelector("div")).width', '120px', '<div style="width: 120px">x</div>')),
    mc('What does `parseFloat("12.5px")` give?', ['`12.5`', '`125`', '`12`', '`NaN`'], 0, 'It reads as far as there is a number. `Number("12.5px")` would be `NaN`.', gives('parseFloat("12.5px")', '12.5')),
    mc('A card sets `--main` with `card.style.setProperty(…)`. Who gets the new color?', ['This card, and what is inside it', 'The whole page', 'All the cards', 'Only the text of the page'], 0, 'A variable goes down to everything inside.', does('<div style="--c: red"><p style="color: var(--c, blue)">x</p></div><i style="color: var(--c, blue)">y</i>', '', style('i', 'color', 'blue'))),
    mc('How do you go back to the value from the CSS?', ['`style.removeProperty("width")`', '`style.width = 0`', '`style.width = "css"`', '`remove("width")`'], 0, 'Then your own value is gone, and the rule counts again.', does('<p style="width: 5px">x</p>', 'document.querySelector("p").style.removeProperty("width")', style('p', 'width', '50px'), 'p {\n  width: 50px;\n}')),
    qShort('With which function do you use a variable in CSS? Write only its name.', 'var', 'As in `color: var(--main)`.'),
  ],
})
