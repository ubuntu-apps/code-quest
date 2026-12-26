// Events: Where was it? clientX and clientY, getBoundingClientRect, percent, position: absolute.
import { after, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, point, qShort, snippet, style, task, text } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const FIELD = '<div id="field">\n  <div id="dot"></div>\n</div>\n<p id="where"></p>'
const FIELD_CSS = '#field {\n  position: relative;\n  width: 200px;\n  height: 100px;\n  background-color: lightgreen;\n}\n\n#dot {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 10px;\n  height: 10px;\n  background-color: crimson;\n}'
const PARTS = find({ field: '#field', dot: '#dot', where: '#where' })
const PLACE = 'const box = field.getBoundingClientRect()\nconst x = Math.round(event.clientX - box.left)\nconst y = Math.round(event.clientY - box.top)'
const SAY = `${PLACE}\nwhere.textContent = \`\${x}, \${y}\``
const BAR = '<div id="bar">\n  <div id="fill"></div>\n</div>\n<p id="info">0%</p>'
const BAR_CSS = '#bar {\n  width: 200px;\n  height: 20px;\n  background-color: lightgray;\n}\n\n#fill {\n  width: 0;\n  height: 20px;\n  background-color: seagreen;\n}'

export default makeTopic({
  id: 'place',
  title: 'Where was it?',
  paragraphs: [
    'A click doesn\'t only know the element. It also knows the exact spot: `event.clientX` is how far it is from the left edge of the window, and `event.clientY` how far from the top, in pixels.',
    '**From the element.** Mostly you want to know where it was **in the field**. So ask where the field itself is, and subtract:',
    code(...PLACE.split('\n')),
    '**`getBoundingClientRect()`** gives the box of an element: `left`, `top`, `width` and `height`. Ask again at each click. The box moves when somebody scrolls.',
    '**y goes down.** In the top left corner, both are 0. Further down, `y` gets **bigger**. That\'s the other way round than in math class.',
    '**Put something there.** An element with `position: absolute` is placed with `left` and `top`, measured from the nearest element around it that has a `position` itself. That\'s why the field says `position: relative`:',
    code('dot.style.left = `${x}px`', 'dot.style.top = `${y}px`'),
    '**In the middle.** This puts the top left corner of the dot at the spot. For a dot of 10 pixels, subtract 5 from both.',
    '**In percent.** `x / box.width * 100` works for a small phone and for a large screen.',
  ],
  sandboxCode: live(FIELD, script(PARTS, on('field', 'click', `${SAY}\ndot.style.left = \`\${x}px\`\ndot.style.top = \`\${y}px\``, 'event')), FIELD_CSS),
  sandboxSnippets: [
    snippet('Follow the pointer', live(FIELD, script(PARTS, on('field', 'pointermove', `${PLACE}\ndot.style.left = \`\${x - 5}px\`\ndot.style.top = \`\${y - 5}px\``, 'event')), FIELD_CSS)),
    snippet('The box of an element', live('<p id="box">How big am I?</p>', 'const box = document.querySelector("#box").getBoundingClientRect()\nconsole.log("left", box.left, "top", box.top)\nconsole.log("width", box.width, "height", box.height)')),
  ],
  readMore: MDN('Web/API/Element/getBoundingClientRect', 'MDN: getBoundingClientRect'),
  challenges: [
    task('easy', 'How far?', {
      prompt: 'The place in the field is already worked out. Show it in `#where`, such as `120, 40`.',
      ...both(FIELD, script(PARTS, on('field', 'click', PLACE, 'event')), script(PARTS, on('field', 'click', SAY, 'event')), FIELD_CSS),
      hint: '`` where.textContent = `${x}, ${y}` ``',
      tests: [['A click at 120, 40', after([click('#field', 120, 40)], text('#where', '120, 40'))], ['A click at 5, 90', after([click('#field', 5, 90)], text('#where', '5, 90'))]],
    }),
    task('easy', 'How big is it?', {
      prompt: 'Show in `#size` how wide and how high the box is: `150 × 60`. Ask the element itself.',
      ...both('<div id="box"></div>\n<p id="size"></p>', 'const box = document.querySelector("#box").getBoundingClientRect()\n', 'const box = document.querySelector("#box").getBoundingClientRect()\ndocument.querySelector("#size").textContent = `${box.width} × ${box.height}`', '#box {\n  width: 150px;\n  height: 60px;\n  background-color: tomato;\n}'),
      hint: '`box.width` and `box.height` are numbers, without `px`.',
      tests: [['The size is right', text('#size', '150 × 60')], ['The script asks', codeHas('\\.width')]],
    }),
    task('easy', 'Not from the window', {
      prompt: 'This page measures from the edge of the **window**, so the numbers are too big. Change it to the place in the field.',
      ...both(FIELD, script(PARTS, on('field', 'click', 'const x = Math.round(event.clientX)\nconst y = Math.round(event.clientY)\nwhere.textContent = `${x}, ${y}`', 'event')), script(PARTS, on('field', 'click', SAY, 'event')), FIELD_CSS),
      hint: 'You need `field.getBoundingClientRect()`. Subtract its `left` and its `top`.',
      tests: [['Its corner is 0, 0', after([click('#field', 0, 0)], text('#where', '0, 0'))], ['A click at 50, 20', after([click('#field', 50, 20)], text('#where', '50, 20'))]],
    }),
    task('medium', 'Jump there', {
      prompt: 'The dot jumps to the spot that was clicked, with its **middle**. The dot is 10 pixels wide and high.',
      ...both(FIELD, script(PARTS, on('field', 'click', PLACE, 'event')), script(PARTS, on('field', 'click', `${PLACE}\ndot.style.left = \`\${x - 5}px\`\ndot.style.top = \`\${y - 5}px\``, 'event')), FIELD_CSS),
      hint: 'Half of 10 is 5: `` dot.style.left = `${x - 5}px` ``.',
      tests: [['100 to the right', after([click('#field', 100, 50)], style('#dot', 'left', '95px'))], ['50 down', after([click('#field', 100, 50)], style('#dot', 'top', '45px'))], ['It jumps again', after([click('#field', 100, 50), click('#field', 20, 80)], style('#dot', 'left', '15px'))]],
    }),
    task('medium', 'Left or right?', {
      prompt: 'A click in the left half of the field shows `Left` in `#where`, and one in the right half `Right`. Use the width of the field, and not a number of your own. The middle itself is `Right`.',
      ...both(FIELD, `${PARTS}\n`, script(PARTS, on('field', 'click', 'const box = field.getBoundingClientRect()\nconst x = event.clientX - box.left\nif (x < box.width / 2) {\n  where.textContent = "Left"\n} else {\n  where.textContent = "Right"\n}', 'event')), FIELD_CSS),
      hint: 'The middle is at `box.width / 2`.',
      tests: [['Left', after([click('#field', 30, 50)], text('#where', 'Left'))], ['Right', after([click('#field', 170, 50)], text('#where', 'Right'))], ['Just left of the middle', after([click('#field', 98, 10)], text('#where', 'Left'))], ['It works for any width', codeHas('width')]],
    }),
    task('medium', 'Jump in the song', {
      prompt: 'The bar shows how much of a song has been played. A click jumps to this place: `#fill` is that wide in percent, and `#info` says it, rounded, such as `75%`.',
      ...both(BAR, `${find({ bar: '#bar', fill: '#fill', info: '#info' })}\n`, script(find({ bar: '#bar', fill: '#fill', info: '#info' }), on('bar', 'click', 'const box = bar.getBoundingClientRect()\nconst percent = Math.round((event.clientX - box.left) / box.width * 100)\nfill.style.width = `${percent}%`\ninfo.textContent = `${percent}%`', 'event')), BAR_CSS),
      hint: 'The place in the bar, divided by the width of the bar, times 100.',
      tests: [['Three quarters', after([click('#bar', 150, 10)], text('#info', '75%'))], ['The bar shows it', after([click('#bar', 150, 10)], style('#fill', 'width', '75%'))], ['Back to a tenth', after([click('#bar', 150, 10), click('#bar', 20, 10)], text('#info', '10%'))]],
    }),
    task('hard', 'The dot stays inside', {
      prompt: 'The dot follows the pointer with its middle, but it never sticks out of the field: `left` goes from 0 to 190, and `top` from 0 to 90.',
      ...both(FIELD, `${PARTS}\n`, script(PARTS, on('field', 'pointermove', 'const box = field.getBoundingClientRect()\nconst x = event.clientX - box.left - 5\nconst y = event.clientY - box.top - 5\ndot.style.left = `${Math.max(0, Math.min(190, x))}px`\ndot.style.top = `${Math.max(0, Math.min(90, y))}px`', 'event')), FIELD_CSS),
      hint: '`Math.max(0, Math.min(190, x))` keeps a number between 0 and 190.',
      tests: [['It follows', after([point('#field', 60, 30)], style('#dot', 'left', '55px'))], ['Down, too', after([point('#field', 60, 30)], style('#dot', 'top', '25px'))], ['Not out on the right', after([point('#field', 199, 50)], style('#dot', 'left', '190px'))], ['Not out on the left', after([point('#field', 60, 30), point('#field', 2, 50)], style('#dot', 'left', '0px'))], ['Not out at the bottom', after([point('#field', 60, 99)], style('#dot', 'top', '90px'))]],
    }),
    task('hard', 'Stamps', {
      prompt: 'Each click leaves a flower in the field: a new `<span class="flower">❀</span>`, with `left` and `top` at the place of the click. `#where` counts them: `3 flowers`.',
      ...both('<div id="field"></div>\n<p id="where"></p>', `${find({ field: '#field', where: '#where' })}\n`, script(find({ field: '#field', where: '#where' }), on('field', 'click', `const box = field.getBoundingClientRect()\nconst x = Math.round(event.clientX - box.left)\nconst y = Math.round(event.clientY - box.top)\nfield.insertAdjacentHTML("beforeend", \`<span class="flower" style="left: \${x}px; top: \${y}px">❀</span>\`)\nwhere.textContent = \`\${field.children.length} flowers\``, 'event')), '#field {\n  position: relative;\n  height: 150px;\n  background-color: lightgreen;\n}\n\n.flower {\n  position: absolute;\n  pointer-events: none;\n}'),
      hint: 'Build the HTML with a template string: `` `<span class="flower" style="left: ${x}px; top: ${y}px">❀</span>` ``. These are only your own numbers, so it is safe.',
      tests: [['One flower', after([click('#field', 40, 30)], count('.flower', 1))], ['It stands at the right place', after([click('#field', 40, 30)], style('.flower', 'left', '40px'))], ['Also from the top', after([click('#field', 40, 30)], style('.flower', 'top', '30px'))], ['Three flowers', after([click('#field', 40, 30), click('#field', 80, 60), click('#field', 10, 90)], text('#where', '3 flowers'))]],
    }),
    task('expert', 'Hot and cold', {
      prompt: 'A treasure is buried at 150, 40 (nobody sees it). After each click, `#where` says how far it is:\n\n- up to 10 pixels: `Found!`\n- up to 50: `Hot`\n- further away: `Cold`\n\n`Math.hypot(dx, dy)` gives the distance, if you know the difference in both directions.',
      ...both('<div id="field"></div>\n<p id="where"></p>', `${find({ field: '#field', where: '#where' })}\n`, script(find({ field: '#field', where: '#where' }), on('field', 'click', 'const box = field.getBoundingClientRect()\nconst dx = event.clientX - box.left - 150\nconst dy = event.clientY - box.top - 40\nconst far = Math.hypot(dx, dy)\nif (far <= 10) {\n  where.textContent = "Found!"\n} else if (far <= 50) {\n  where.textContent = "Hot"\n} else {\n  where.textContent = "Cold"\n}', 'event')), '#field {\n  width: 200px;\n  height: 100px;\n  background-color: tan;\n}'),
      hint: 'First the place in the field. `dx` is its `x` minus 150, and `dy` its `y` minus 40.',
      tests: [['On the spot', after([click('#field', 150, 40)], text('#where', 'Found!'))], ['A little beside it', after([click('#field', 156, 46)], text('#where', 'Found!'))], ['Hot', after([click('#field', 120, 60)], text('#where', 'Hot'))], ['Both directions count', after([click('#field', 110, 85)], text('#where', 'Cold'))], ['Cold', after([click('#field', 10, 10)], text('#where', 'Cold'))]],
    }),
    task('expert', 'Four corners', {
      prompt: 'Write the whole page: an element `#map` that is `200px` wide and `200px` high, and a paragraph `#answer`.\n\nA click on the map writes in which quarter it was: `top left`, `top right`, `bottom left` or `bottom right`.',
      hint: 'Two questions that have nothing to do with each other: is `y` in the upper half, and is `x` in the left one? Put the two words together at the end.',
      solution: live('<div id="map"></div>\n<p id="answer"></p>', script(find({ map: '#map', answer: '#answer' }), on('map', 'click', 'const box = map.getBoundingClientRect()\nconst x = event.clientX - box.left\nconst y = event.clientY - box.top\nconst up = y < box.height / 2 ? "top" : "bottom"\nconst side = x < box.width / 2 ? "left" : "right"\nanswer.textContent = `${up} ${side}`', 'event')), '#map {\n  width: 200px;\n  height: 200px;\n  background-color: lightblue;\n}'),
      tests: [['The map is 200 wide', style('#map', 'width', '200px')], ['Top left', after([click('#map', 20, 20)], text('#answer', 'top left'))], ['Top right', after([click('#map', 180, 20)], text('#answer', 'top right'))], ['Bottom left', after([click('#map', 20, 180)], text('#answer', 'bottom left'))], ['Bottom right', after([click('#map', 180, 180)], text('#answer', 'bottom right'))]],
    }),
  ],
  questions: [
    mc('From where does `event.clientX` measure?', ['From the left edge of the window', 'From the left edge of the element', 'From the middle of the page', 'From the last click'], 0, 'For the place in an element, subtract the `left` of its box.'),
    mc('What does `getBoundingClientRect()` give?', ['The place and the size of an element', 'The color of an element', 'The place of the mouse', 'The text of an element'], 0, 'With `left`, `top`, `width` and `height`.', does('<div style="width: 70px">x</div><p></p>', 'document.querySelector("p").textContent = document.querySelector("div").getBoundingClientRect().width', text('p', '70'))),
    mc('You click further down on the page. What happens to `clientY`?', ['It gets bigger', 'It gets smaller', 'It stays the same', 'It is negative'], 0, 'At the top it is 0.'),
    mc('`clientX` is 130, and the `left` of the field is 30. Where in the field was the click?', ['At 100', 'At 160', 'At 130', 'At 30'], 0, '130 minus 30.'),
    mc('What does a dot need in CSS, so that `left` and `top` move it?', ['`position: absolute`', '`display: none`', '`float: left`', '`color: red`'], 0, 'And the field around it needs `position: relative`.'),
    mc('What does `Math.max(0, Math.min(100, x))` give for `x = 140`?', ['`100`', '`140`', '`0`', '`40`'], 0, 'It keeps every number between 0 and 100.', does('<p></p>', 'document.querySelector("p").textContent = Math.max(0, Math.min(100, 140))', text('p', '100'))),
    mc('A bar is 300 pixels wide, and the click was at 75. How many percent is that?', ['25', '75', '4', '225'], 0, '75 / 300 * 100.', does('<p></p>', 'document.querySelector("p").textContent = 75 / 300 * 100', text('p', '25'))),
    mc('Why do you ask for the box at each click, and not once at the start?', ['The element moves when somebody scrolls', 'The box is deleted after a click', 'It is faster', 'The first answer is always wrong'], 0, 'And it can change its size, too.'),
    qShort('Which property of the event says how far the click was from the top of the window? Write only its name.', ['clientY', 'y'], '`clientX` is for the left edge.'),
  ],
})
