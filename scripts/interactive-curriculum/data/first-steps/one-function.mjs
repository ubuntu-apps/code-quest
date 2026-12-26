// First steps: One function draws the page. Variables that say what is going on, functions with parameters, one listener for several keys.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, shows, snippet, style, task, text, type } from '../_builders.mjs'
import { both, find, on, script } from '../_script.mjs'

const listen = (id, body) => `document.querySelector("#${id}").addEventListener("click", () => {\n${body.split('\n').map((line) => `  ${line}`).join('\n')}\n})`
const PLANT = '<p id="plant">🌱</p>\n<p>Water: <strong id="water">3</strong></p>\n<button id="give">Give water</button>\n<button id="day">A day goes by</button>'
const PLANT_DRAW = 'function draw() {\n  output.textContent = water\n  if (water === 0) {\n    plant.textContent = "🥀"\n  } else {\n    plant.textContent = "🌱"\n  }\n}'
const PLANT_JS = script(`${find({ plant: '#plant', output: '#water' })}\nlet water = 3`, PLANT_DRAW, listen('give', 'water = water + 1\ndraw()'), listen('day', 'water = Math.max(0, water - 1)\ndraw()'))
const SCORE = '<p>Red <strong id="red">0</strong> : <strong id="blue">0</strong> Blue</p>\n<button id="red_goal">Goal for Red</button>\n<button id="blue_goal">Goal for Blue</button>\n<button id="reset">New game</button>'
const score = (draw, reset) => script('let red = 0\nlet blue = 0', `function draw() {\n${draw}\n}`, listen('red_goal', 'red = red + 1\ndraw()'), listen('blue_goal', 'blue = blue + 1\ndraw()'), listen('reset', reset))
const DRAW_BOTH = '  document.querySelector("#red").textContent = red\n  document.querySelector("#blue").textContent = blue'
const LAMP = '<p id="lamp">Off</p>\n<button id="switch">Switch</button>'
const SHOP = '<p id="line">0 muffins: $0</p>\n<button id="more">One more</button>\n<button id="less">One less</button>'
const SHOP_PARTS = find({ line: '#line' })
const STEPS = '<p id="position">0</p>\n<button id="back">Back</button>\n<button id="one">One step</button>\n<button id="five">Five steps</button>'
const DOG = '<h1 id="dog">🐶</h1>\n<p id="mood">Hungry</p>\n<button id="feed">Feed</button>\n<button id="walk">Go for a walk</button>'
const DOOR = '<p id="door">Closed</p>\n<button id="open">Open</button>\n<button id="close">Close</button>'
const ROBOT = '<p id="place">0</p>\n<p>Use the arrow keys.</p>'
const PIZZA = '<label for="size">Size</label>\n<select id="size">\n  <option value="8">Small, $8</option>\n  <option value="12">Large, $12</option>\n</select>\n<button id="topping">Add a topping, $2</button>\n<p id="price">$8</p>'
const gives = (js, answer) => shows(live('<p></p>', `const p = document.querySelector("p")\n${js}`), text('p', answer))

export default makeTopic({
  id: 'one_function',
  title: 'One function draws the page',
  paragraphs: [
    'Two buttons change the same plant. If each of them also has to know how a plant looks, you write everything twice, and one day you forget one of them. This is easier:',
    code(...PLANT_JS.split('\n')),
    '**What does the page have to remember?** Here it\'s only one number, `water`. It stands in a variable at the top. The page is just a picture of it.',
    '**One function draws the picture.** `draw()` looks at the variable, and makes the whole page fit. It never changes the variable.',
    '**Every listener has two steps:** change the variable, and call `draw()`. How a thirsty plant looks is none of its business.',
    '**Call it once at the start,** too, if the HTML doesn\'t show the right thing yet.',
    '**Functions that take something.** A parameter makes one function useful for several buttons:',
    code('function move(steps) {', '  position = position + steps', '  draw()', '}'),
    '`move(1)` goes one step forward, and `move(-1)` goes back.',
    '**Handing over a function.** `addEventListener("click", draw)` has no parentheses, because the browser should call it later. With `draw()`, you would call it right now.',
    '**Keys.** The event `keydown` on `document` comes with each key. Its function gets an object that knows which one: `event.key` is `"a"`, `"Enter"` or `"ArrowLeft"`.',
  ],
  sandboxCode: live(PLANT, PLANT_JS),
  sandboxSnippets: [
    snippet('Steps', live(STEPS, script(`${find({ output: '#position' })}\nlet position = 0`, 'function move(steps) {\n  position = position + steps\n  output.textContent = position\n}', listen('back', 'move(-1)'), listen('one', 'move(1)'), listen('five', 'move(5)')))),
    snippet('Which key?', live('<p id="key">Click here, and press a key.</p>', script(find({ output: '#key' }), 'document.addEventListener("keydown", (event) => {\n  output.textContent = event.key\n})'))),
  ],
  readMore: MDN('Learn_web_development/Core/Scripting/Functions', 'MDN: Functions'),
  challenges: [
    task('easy', 'The scoreboard', {
      prompt: 'The goals are counted, but nobody sees them. Write the two lines for `draw()`, so that `#red` and `#blue` show the variables.',
      ...both(SCORE, score('  ', 'red = 0\nblue = 0\ndraw()'), score(DRAW_BOTH, 'red = 0\nblue = 0\ndraw()')),
      hint: 'For Red it is `document.querySelector("#red").textContent = red`.',
      tests: [['A goal for Red', after([click('#red_goal')], text('#red', '1'))], ['Two for Blue', after(clicks('#blue_goal', 2), text('#blue', '2'))], ['A new game starts with 0', after([click('#red_goal'), click('#reset')], text('#red', '0'))]],
    }),
    task('easy', 'Somebody forgot to draw', {
      prompt: 'The button `New game` does nothing until the next goal. What is missing in its listener?',
      ...both(SCORE, score(DRAW_BOTH, 'red = 0\nblue = 0'), score(DRAW_BOTH, 'red = 0\nblue = 0\ndraw()')),
      hint: 'The variables are 0, but the page doesn\'t know it yet.',
      tests: [['Red is back to 0', after([click('#red_goal'), click('#reset')], text('#red', '0'))], ['Blue, too', after([click('#blue_goal'), click('#reset')], text('#blue', '0'))], ['Goals still count', after([click('#red_goal'), click('#reset'), ...clicks('#red_goal', 2)], text('#red', '2'))]],
    }),
    task('easy', 'Not now, later!', {
      prompt: 'This lamp is on as soon as the page opens, and the button does nothing. The function is called too early. Remove two characters.',
      ...both(LAMP, `${find({ lamp: '#lamp', button: '#switch' })}\n\nfunction light() {\n  lamp.textContent = "On"\n}\n\nbutton.addEventListener("click", light())`, `${find({ lamp: '#lamp', button: '#switch' })}\n\nfunction light() {\n  lamp.textContent = "On"\n}\n\nbutton.addEventListener("click", light)`),
      hint: '`light()` calls the function. `light` only says which one it is.',
      tests: [['The lamp is off at first', text('#lamp', 'Off')], ['The button turns it on', after([click('#switch')], text('#lamp', 'On'))]],
    }),
    task('medium', 'On and off', {
      prompt: 'The variable `isOn` says whether the lamp is on. Each click turns it into the opposite, and `draw()` shows `On` or `Off`.',
      ...both(LAMP, `${find({ lamp: '#lamp', button: '#switch' })}\nlet isOn = false\n\nfunction draw() {\n  \n}\n`, script(`${find({ lamp: '#lamp', button: '#switch' })}\nlet isOn = false`, 'function draw() {\n  if (isOn) {\n    lamp.textContent = "On"\n  } else {\n    lamp.textContent = "Off"\n  }\n}', on('button', 'click', 'isOn = !isOn\ndraw()'))),
      hint: '`isOn = !isOn` turns `true` into `false`, and back again.',
      tests: [['One click turns it on', after([click('#switch')], text('#lamp', 'On'))], ['Two turn it off', after(clicks('#switch', 2), text('#lamp', 'Off'))], ['Three turn it on again', after(clicks('#switch', 3), text('#lamp', 'On'))]],
    }),
    task('medium', 'Muffins', {
      prompt: 'A muffin costs $3. `draw()` writes the line, such as `2 muffins: $6`. The buttons add one or take one away, but never go below 0.',
      ...both(SHOP, `${SHOP_PARTS}\nlet muffins = 0\n\nfunction draw() {\n  \n}\n`, script(`${SHOP_PARTS}\nlet muffins = 0`, 'function draw() {\n  line.textContent = `${muffins} muffins: $${muffins * 3}`\n}', listen('more', 'muffins = muffins + 1\ndraw()'), listen('less', 'if (muffins > 0) {\n  muffins = muffins - 1\n}\ndraw()'))),
      hint: 'In the listener for `#less`, ask first whether there is a muffin to take away.',
      tests: [['Two muffins cost $6', after(clicks('#more', 2), text('#line', '2 muffins: $6'))], ['One less', after([...clicks('#more', 3), click('#less')], text('#line', '2 muffins: $6'))], ['It stops at 0', after([...clicks('#less', 2), click('#more')], text('#line', '1 muffins: $3'))]],
    }),
    task('medium', 'One step, five steps', {
      prompt: 'Write the function `move(steps)`. It adds the steps to `position`, and shows the new position. Then use it for all three buttons: `#back` goes 1 back, `#one` goes 1 forward, and `#five` goes 5 forward.',
      ...both(STEPS, `${find({ output: '#position' })}\nlet position = 0\n`, script(`${find({ output: '#position' })}\nlet position = 0`, 'function move(steps) {\n  position = position + steps\n  output.textContent = position\n}', listen('back', 'move(-1)'), listen('one', 'move(1)'), listen('five', 'move(5)'))),
      hint: 'Going back is `move(-1)`.',
      tests: [['One step', after([click('#one')], text('#position', '1'))], ['Five steps', after([click('#five')], text('#position', '5'))], ['Five, one, and back', after([click('#five'), click('#one'), ...clicks('#back', 2)], text('#position', '4'))], ['It is one function', codeHas('function\\s+move|move\\s*=')]],
    }),
    task('hard', 'A happy dog', {
      prompt: 'The page remembers two things: `isFed` and `wasOut`. `#feed` and `#walk` set them to `true`. `#mood` shows\n\n- `Hungry` as long as the dog isn\'t fed\n- `Bored`, if it is fed, but wasn\'t out yet\n- `Happy`, if both is done, in any order',
      ...both(DOG, `${find({ mood: '#mood' })}\nlet isFed = false\nlet wasOut = false\n`, script(`${find({ mood: '#mood' })}\nlet isFed = false\nlet wasOut = false`, 'function draw() {\n  if (!isFed) {\n    mood.textContent = "Hungry"\n  } else if (!wasOut) {\n    mood.textContent = "Bored"\n  } else {\n    mood.textContent = "Happy"\n  }\n}', listen('feed', 'isFed = true\ndraw()'), listen('walk', 'wasOut = true\ndraw()'))),
      hint: '`!isFed` means "not fed". Ask for that first, and then for `!wasOut`.',
      tests: [['After food, it is bored', after([click('#feed')], text('#mood', 'Bored'))], ['After a walk, it is still hungry', after([click('#walk')], text('#mood', 'Hungry'))], ['Food and a walk', after([click('#feed'), click('#walk')], text('#mood', 'Happy'))], ['A walk and food', after([click('#walk'), click('#feed')], text('#mood', 'Happy'))]],
    }),
    task('hard', 'Only what makes sense', {
      prompt: 'An open door can\'t be opened. So `draw()` does three things: it shows `Open` or `Closed`, it hides the button `#open` when the door is open, and it hides `#close` when it is closed. That should already be right when the page opens.',
      ...both(DOOR, `${find({ door: '#door', openButton: '#open', closeButton: '#close' })}\nlet isOpen = false\n`, script(`${find({ door: '#door', openButton: '#open', closeButton: '#close' })}\nlet isOpen = false`, 'function draw() {\n  openButton.hidden = isOpen\n  closeButton.hidden = !isOpen\n  if (isOpen) {\n    door.textContent = "Open"\n  } else {\n    door.textContent = "Closed"\n  }\n}', on('openButton', 'click', 'isOpen = true\ndraw()'), on('closeButton', 'click', 'isOpen = false\ndraw()'), 'draw()')),
      hint: '`openButton.hidden = isOpen` needs no `if`. And call `draw()` once at the end of the script.',
      tests: [['At first, you can only open it', hidden('#close')], ['The other button is there', shown('#open')], ['Then it is open', after([click('#open')], text('#door', 'Open'))], ['Now you can only close it', after([click('#open')], hidden('#open'))], ['It closes again', after([click('#open'), click('#close')], text('#door', 'Closed'))], ['And can be opened again', after([click('#open'), click('#close')], shown('#open'))]],
    }),
    task('expert', 'The robot', {
      prompt: 'The robot stands on place 0. `ArrowRight` moves it one place forward, and `ArrowLeft` one place back. It can\'t leave the board: the places go from 0 to 5. Other keys do nothing.',
      ...both(ROBOT, `${find({ output: '#place' })}\nlet place = 0\n`, script(`${find({ output: '#place' })}\nlet place = 0`, 'document.addEventListener("keydown", (event) => {\n  if (event.key === "ArrowRight" && place < 5) {\n    place = place + 1\n  }\n  if (event.key === "ArrowLeft" && place > 0) {\n    place = place - 1\n  }\n  output.textContent = place\n})')),
      hint: 'Listen to `keydown` on `document`. Each `if` asks two things: which key it is, and whether there is still room.',
      tests: [['One place forward', after([press('ArrowRight')], text('#place', '1'))], ['Forward and back', after([press('ArrowRight'), press('ArrowRight'), press('ArrowLeft')], text('#place', '1'))], ['It stops at 0', after([press('ArrowLeft'), press('ArrowRight')], text('#place', '1'))], ['It stops at 5', after(Array.from({ length: 8 }, () => press('ArrowRight')), text('#place', '5'))], ['Other keys do nothing', after([press('ArrowRight'), press('a')], text('#place', '1'))]],
    }),
    task('expert', 'The pizza', {
      prompt: 'A pizza has a size and toppings. `#price` always shows what it costs: the value of the size, and $2 for each topping, such as `$16`. It changes when somebody picks another size, and when somebody adds a topping. Work out the price in one single place.',
      ...both(PIZZA, `${find({ size: '#size', price: '#price' })}\nlet toppings = 0\n`, script(`${find({ size: '#size', price: '#price' })}\nlet toppings = 0`, 'function draw() {\n  price.textContent = `$${Number(size.value) + toppings * 2}`\n}', 'size.addEventListener("change", draw)', listen('topping', 'toppings = toppings + 1\ndraw()'))),
      hint: '`draw()` calculates `Number(size.value) + toppings * 2`. The `change` of the select can call it directly.',
      tests: [['It starts with $8', text('#price', '$8')], ['Two toppings', after(clicks('#topping', 2), text('#price', '$12'))], ['A large one', after([type('#size', '12')], text('#price', '$12'))], ['A large one with two toppings', after([type('#size', '12'), ...clicks('#topping', 2)], text('#price', '$16'))], ['Toppings stay when the size changes', after([...clicks('#topping', 2), type('#size', '12')], text('#price', '$16'))]],
    }),
  ],
  questions: [
    mc('What does `draw()` do in this lesson?', ['It makes the page fit the variables', 'It changes the variables', 'It paints a picture with the mouse', 'It waits for a click'], 0, 'The listeners change the variables, and `draw()` shows them.'),
    mc('A listener changes a variable, but the page stays the same. What was probably forgotten?', ['To call `draw()`', 'To add a second button', 'To reload the page', 'To write `const`'], 0, 'A page doesn\'t watch your variables. Somebody has to draw it again.', gives('let n = 1\np.textContent = n\nn = 2', '1')),
    mc('What is right for a button that should call `draw` with each click?', ['`button.addEventListener("click", draw)`', '`button.addEventListener("click", draw())`', '`button.addEventListener(draw, "click")`', '`button.addEventListener("draw", click)`'], 0, 'Without parentheses, the browser gets the function itself, and calls it later.', shows(live('<button>x</button>\n<p>a</p>', 'const button = document.querySelector("button")\nfunction draw() {\n  document.querySelector("p").textContent = "b"\n}\nbutton.addEventListener("click", draw)'), after([click('button')], text('p', 'b')))),
    mc('`isOn` is `true`. What is it after `isOn = !isOn`?', ['`false`', '`true`', '`"!true"`', '`undefined`'], 0, '`!` means "not".', gives('let isOn = true\nisOn = !isOn\np.textContent = isOn', 'false')),
    mc('`position` is 4. Then somebody calls `move(-1)`, which does `position = position + steps`. What is `position` now?', ['`3`', '`5`', '`-1`', '`4`'], 0, '`steps` is -1, and 4 + -1 is 3.', gives('let position = 4\nfunction move(steps) {\n  position = position + steps\n}\nmove(-1)\np.textContent = position', '3')),
    mc('Why is it good to work out a price in only one place?', ['When the price changes, you only change one line', 'The browser allows it only once', 'It makes the page wider', 'Variables can only be read once'], 0, 'With two places, one of them is forgotten sooner or later.'),
    mc('What does `element.hidden = !isOpen` do when `isOpen` is `false`?', ['It hides the element', 'It shows the element', 'It deletes the element', 'It opens the element'], 0, '`!false` is `true`, so `hidden` is `true`.', shows(live('<p>x</p>', 'const isOpen = false\ndocument.querySelector("p").hidden = !isOpen'), hidden('p'))),
    mc('Where does a variable stand that has to survive from click to click?', ['Outside of the functions, at the top', 'Inside the listener', 'Inside `draw()`', 'In the CSS'], 0, 'Inside a function, it would be made new with each call.'),
    qShort('A `keydown` listener gets `event`. How do you read which key it was? Write the object, a dot and the property.', 'event.key', 'For the arrow to the left, it is `"ArrowLeft"`.', shows(live('<p></p>', 'document.addEventListener("keydown", (event) => {\n  document.querySelector("p").textContent = event.key\n})'), after([press('a')], text('p', 'a')))),
  ],
})
