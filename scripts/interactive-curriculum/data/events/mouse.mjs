// Events: The mouse comes by. pointerenter, pointerleave, pointermove, dblclick, and what phones can't do.
import { after, attribute, click, clicks, code, codeHas, count, doubleClick, exists, hidden, live, makeTopic, mc, MDN, point, qShort, shown, snippet, style, task, text } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const STARS = '<p id="stars">\n  <button class="star">☆</button>\n  <button class="star">☆</button>\n  <button class="star">☆</button>\n</p>\n<p id="info">Your rating: none</p>'
const CAT = '<img id="cat" src="cat.svg" alt="A cat" width="120">\n<p id="mood">Sleeping</p>'
const CAT_JS = script(find({ cat: '#cat', mood: '#mood' }), on('cat', 'pointerenter', 'mood.textContent = "Purring"'), on('cat', 'pointerleave', 'mood.textContent = "Sleeping"'))
const DISHES = '<ul>\n  <li data-info="With basil">Tomato soup</li>\n  <li data-info="For two people">Cheese plate</li>\n</ul>\n<p id="help">Point at a dish</p>'
const PHOTOS = '<img class="photo" src="beach.svg" data-other="mountain.svg" alt="A holiday" width="120">\n<img class="photo" src="cat.svg" data-other="dog.svg" alt="A pet" width="120">'

export default makeTopic({
  id: 'mouse',
  title: 'The mouse comes by',
  paragraphs: [
    'Sometimes a page should react before anybody clicks. This cat purrs as long as the mouse is on it:',
    code(...CAT_JS.split('\n')),
    '**`pointerenter`** comes once when the pointer moves onto the element, and **`pointerleave`** once when it leaves. What it does in between doesn\'t matter.',
    '**`pointermove`** comes again and again while it moves there, many times a second. So only do little things in it.',
    '**Why "pointer"?** It means the mouse, a finger or a pen. There are older names just for the mouse: `mouseenter`, `mouseleave` and `mousemove`. They work, too.',
    '**Two clicks.** `dblclick` comes after a double click. Before it, there are also two normal `click`s.',
    '**CSS can do much of it.** For another color, `:hover` is enough, without any JavaScript. You need the events when something **else** should change, or when a text or a picture does.',
    '**Phones have no mouse.** A finger can\'t hover over something. And somebody who uses the keyboard never comes by with a mouse, either. So nothing important should only be there for the mouse. A click, or `focus`, should show it, too.',
  ],
  sandboxCode: live(CAT, CAT_JS),
  sandboxSnippets: [
    snippet('Help for each dish', live(DISHES, script(find({ help: '#help' }), each('li', 'dish', 'help.textContent = dish.dataset.info', 'pointerenter')))),
    snippet('It never stops', live('<div id="field">Move over me</div>\n<p id="count">0</p>', script(`${find({ field: '#field', output: '#count' })}\nlet moves = 0`, on('field', 'pointermove', 'moves = moves + 1\noutput.textContent = moves')), '#field {\n  height: 100px;\n  background-color: lightblue;\n}')),
  ],
  readMore: MDN('Web/API/Pointer_events', 'MDN: Pointer events'),
  challenges: [
    task('easy', 'The cat purrs', {
      prompt: 'As long as the pointer is on the cat, `#mood` says `Purring`, and otherwise `Sleeping`.',
      ...both(CAT, `${find({ cat: '#cat', mood: '#mood' })}\n`, CAT_JS),
      hint: 'Two listeners on the cat: `pointerenter` and `pointerleave`.',
      tests: [['It is asleep at first', text('#mood', 'Sleeping')], ['It purrs', after([point('#cat')], text('#mood', 'Purring'))], ['It falls asleep again', after([point('#cat'), point('#mood')], text('#mood', 'Sleeping'))]],
    }),
    task('easy', 'Help for each dish', {
      prompt: 'When the pointer comes to a dish, `#help` shows its `data-info`. When it leaves, it says `Point at a dish` again.',
      ...both(DISHES, `${find({ help: '#help' })}\n`, script(find({ help: '#help' }), 'for (const dish of document.querySelectorAll("li")) {\n  dish.addEventListener("pointerenter", () => {\n    help.textContent = dish.dataset.info\n  })\n  dish.addEventListener("pointerleave", () => {\n    help.textContent = "Point at a dish"\n  })\n}')),
      hint: 'In one loop, each dish gets two listeners.',
      tests: [['The soup', after([point('li:nth-child(1)')], text('#help', 'With basil'))], ['The cheese', after([point('li:nth-child(1)'), point('li:nth-child(2)')], text('#help', 'For two people'))], ['Away from both', after([point('li:nth-child(2)'), point('#help')], text('#help', 'Point at a dish'))]],
    }),
    task('easy', 'Double click', {
      prompt: 'Only a **double** click makes the text big, by switching the class `big`. The next double click makes it small again.',
      ...both('<p id="text">Click me twice</p>', `${find({ words: '#text' })}\n`, script(find({ words: '#text' }), on('words', 'dblclick', 'words.classList.toggle("big")')), '.big {\n  font-size: 32px;\n}'),
      hint: 'The event is called `dblclick`.',
      tests: [['One click does nothing', after([click('#text')], count('.big', 0))], ['A double click does', after([doubleClick('#text')], exists('#text.big'))], ['And back again', after([doubleClick('#text'), doubleClick('#text')], count('.big', 0))]],
    }),
    task('medium', 'The other side', {
      prompt: 'Each photo has a second picture in `data-other`. It shows it as long as the pointer is there. After that, the first one comes back.',
      ...both(PHOTOS, '', 'for (const photo of document.querySelectorAll(".photo")) {\n  const first = photo.src\n  photo.addEventListener("pointerenter", () => {\n    photo.src = photo.dataset.other\n  })\n  photo.addEventListener("pointerleave", () => {\n    photo.src = first\n  })\n}'),
      hint: 'Keep the first `src` in a variable in the loop, before anything changes.',
      tests: [['The mountain', after([point('.photo:nth-of-type(1)')], attribute('.photo:nth-of-type(1)', 'src', 'mountain.svg'))], ['The cat stays', after([point('.photo:nth-of-type(1)')], attribute('.photo:nth-of-type(2)', 'src', 'cat.svg'))], ['The beach is back', after([point('.photo:nth-of-type(1)'), point('.photo:nth-of-type(2)')], attribute('.photo:nth-of-type(1)', 'src', 'beach.svg'))]],
    }),
    task('medium', 'How often?', {
      prompt: 'Count how often the pointer comes to the pond. Each visit counts once, however much it moves there. `#visits` says for example `Visits: 2`.',
      ...both('<div id="pond">\n  <button>Duck</button>\n</div>\n<p id="visits">Visits: 0</p>', script(`${find({ pond: '#pond', output: '#visits' })}\nlet visits = 0`, on('pond', 'pointermove', 'visits = visits + 1\noutput.textContent = `Visits: ${visits}`')), script(`${find({ pond: '#pond', output: '#visits' })}\nlet visits = 0`, on('pond', 'pointerenter', 'visits = visits + 1\noutput.textContent = `Visits: ${visits}`')), '#pond {\n  padding: 40px;\n  background-color: lightblue;\n}'),
      hint: '`pointermove` comes with every little movement. Which event comes only once?',
      tests: [['One visit', after([point('#pond', 5, 5), point('#pond', 9, 9)], text('#visits', 'Visits: 1'))], ['The duck is in the pond', after([point('#pond', 5, 5), point('#pond button'), point('#pond', 5, 5)], text('#visits', 'Visits: 1'))], ['Two visits', after([point('#pond', 5, 5), point('#visits'), point('#pond', 5, 5)], text('#visits', 'Visits: 2'))]],
    }),
    task('medium', 'For fingers, too', {
      prompt: 'On a phone, nobody ever sees this help. Let a click on `#what` show it and hide it, in addition to the mouse. With the mouse, `pointerenter` has already shown it, so a click then hides it, and that\'s fine.',
      ...both('<button id="what">What is this?</button>\n<p id="tip" hidden>A very small dragon.</p>', script(find({ what: '#what', tip: '#tip' }), on('what', 'pointerenter', 'if (event.pointerType === "mouse") {\n  tip.hidden = false\n}', 'event')) + '\n', script(find({ what: '#what', tip: '#tip' }), on('what', 'pointerenter', 'if (event.pointerType === "mouse") {\n  tip.hidden = false\n}', 'event'), on('what', 'click', 'tip.hidden = !tip.hidden'))),
      hint: 'One more listener: `tip.hidden = !tip.hidden`.',
      tests: [['The mouse shows it', after([point('#what')], shown('#tip'))], ['A click after that hides it', after([click('#what')], hidden('#tip'))], ['The next click shows it', after(clicks('#what', 2), shown('#tip'))]],
    }),
    task('hard', 'How many stars?', {
      prompt: 'When the pointer is on the second star, the first two are full (`★`). When it leaves `#stars`, all of them are empty again (`☆`). A click isn\'t needed yet.',
      ...both(STARS, 'const stars = document.querySelectorAll(".star")\n', script('const stars = document.querySelectorAll(".star")', 'function draw(many) {\n  stars.forEach((star, i) => {\n    star.textContent = i < many ? "★" : "☆"\n  })\n}', 'stars.forEach((star, i) => {\n  star.addEventListener("pointerenter", () => draw(i + 1))\n})', listen('#stars', 'draw(0)', 'pointerleave'))),
      hint: 'Write a function `draw(many)` that fills the first `many` stars. Each star calls it with its own number, and leaving calls `draw(0)`.',
      tests: [['Two are full', after([point('.star:nth-child(2)')], text('.star:nth-child(2)', '★'))], ['The first, too', after([point('.star:nth-child(2)')], text('.star:nth-child(1)', '★'))], ['The third isn\'t', after([point('.star:nth-child(3)'), point('.star:nth-child(2)')], text('.star:nth-child(3)', '☆'))], ['All are empty again', after([point('.star:nth-child(2)'), point('#info')], text('.star:nth-child(1)', '☆'))]],
    }),
    task('hard', 'A rating that stays', {
      prompt: 'Now with a click: it keeps the rating, and `#info` says `Your rating: 2`. While the pointer moves over the stars, they still show what a click **would** give. When it leaves, they show the rating that was kept.',
      ...both(STARS, 'const stars = document.querySelectorAll(".star")\nlet rating = 0\n\nfunction draw(many) {\n  stars.forEach((star, i) => {\n    star.textContent = i < many ? "★" : "☆"\n  })\n}\n', script('const stars = document.querySelectorAll(".star")\nlet rating = 0', 'function draw(many) {\n  stars.forEach((star, i) => {\n    star.textContent = i < many ? "★" : "☆"\n  })\n}', 'stars.forEach((star, i) => {\n  star.addEventListener("pointerenter", () => draw(i + 1))\n  star.addEventListener("click", () => {\n    rating = i + 1\n    draw(rating)\n    document.querySelector("#info").textContent = `Your rating: ${rating}`\n  })\n})', listen('#stars', 'draw(rating)', 'pointerleave'))),
      hint: 'Leaving calls `draw(rating)` instead of `draw(0)`.',
      tests: [['Two stars', after([click('.star:nth-child(2)')], text('#info', 'Your rating: 2'))], ['They stay', after([click('.star:nth-child(2)'), point('#info')], text('.star:nth-child(2)', '★'))], ['Look at three', after([click('.star:nth-child(2)'), point('.star:nth-child(3)')], text('.star:nth-child(3)', '★'))], ['It is still two', after([click('.star:nth-child(2)'), point('.star:nth-child(3)'), point('#info')], text('.star:nth-child(3)', '☆'))]],
    }),
    task('expert', 'Hot potato', {
      prompt: 'The potato gets hotter by 1 for each whole second that the pointer stays on it, and `#heat` shows it. When the pointer leaves, it stops. When it comes back, it goes on from there. At 5, the potato says `Ouch!`, and nothing changes any more.',
      ...both('<div id="potato">🥔</div>\n<p>Heat: <span id="heat">0</span></p>', `${find({ potato: '#potato', output: '#heat' })}\nlet heat = 0\nlet clock\n`, script(`${find({ potato: '#potato', output: '#heat' })}\nlet heat = 0\nlet clock`, on('potato', 'pointerenter', 'if (heat >= 5) {\n  return\n}\nclock = setInterval(() => {\n  heat = heat + 1\n  output.textContent = heat\n  if (heat === 5) {\n    clearInterval(clock)\n    potato.textContent = "Ouch!"\n  }\n}, 1000)'), on('potato', 'pointerleave', 'clearInterval(clock)')), '#potato {\n  width: 100px;\n  font-size: 40px;\n}'),
      hint: 'Coming starts a clock with `setInterval`, and leaving stops it with `clearInterval`. Mind that nobody can start it after the end.',
      tests: [['Two seconds', after([point('#potato'), { wait: 2100 }], text('#heat', '2'))], ['It stops when you leave', after([point('#potato'), { wait: 2100 }, point('#heat'), { wait: 3000 }], text('#heat', '2'))], ['It goes on later', after([point('#potato'), { wait: 2100 }, point('#heat'), point('#potato'), { wait: 1100 }], text('#heat', '3'))], ['Ouch!', after([point('#potato'), { wait: 9000 }], text('#potato', 'Ouch!'))], ['It stays at 5', after([point('#potato'), { wait: 9000 }, point('#heat'), point('#potato'), { wait: 3000 }], text('#heat', '5'))]],
    }),
    task('expert', 'The planets', {
      prompt: 'Write the whole page: at least three buttons with the class `planet` and the note `data-moons`, and a paragraph `#info` that says `Choose a planet`.\n\n- as long as the pointer is on a planet, `#info` says for example `Moons of Mars: 2`, from the text and the note\n- when it leaves, it says `Choose a planet` again\n- after a click, the sentence stays, even when the pointer leaves (until another one is clicked)',
      hint: 'Keep the sentence that should stay in a variable, `kept`. Leaving writes `kept`, and a click changes it.',
      solution: live('<button class="planet" data-moons="1">Earth</button>\n<button class="planet" data-moons="2">Mars</button>\n<button class="planet" data-moons="0">Venus</button>\n<p id="info">Choose a planet</p>', script(`${find({ info: '#info' })}\nlet kept = "Choose a planet"`, 'for (const planet of document.querySelectorAll(".planet")) {\n  const sentence = `Moons of ${planet.textContent}: ${planet.dataset.moons}`\n  planet.addEventListener("pointerenter", () => {\n    info.textContent = sentence\n  })\n  planet.addEventListener("pointerleave", () => {\n    info.textContent = kept\n  })\n  planet.addEventListener("click", () => {\n    kept = sentence\n    info.textContent = sentence\n  })\n}')),
      tests: [['There are at least three', exists('.planet[data-moons] ~ .planet[data-moons] ~ .planet[data-moons]')], ['It asks at first', text('#info', 'Choose a planet')], ['It asks again after leaving', after([point('.planet'), point('#info')], text('#info', 'Choose a planet'))], ['The sentence comes from the notes', codeHas('dataset\\.moons')], ['A click makes it stay', codeHas('"click"|\'click\'')]],
    }),
  ],
  questions: [
    mc('When does `pointerenter` come?', ['Once, when the pointer moves onto the element', 'Again and again while it moves there', 'When somebody clicks', 'When the pointer leaves'], 0, 'For every movement there is `pointermove`.', does('<b>x</b><p>0</p>', 'const p = document.querySelector("p")\ndocument.querySelector("b").addEventListener("pointerenter", () => {\n  p.textContent = Number(p.textContent) + 1\n})', after([point('b', 1, 1), point('b', 2, 2)], text('p', '1')))),
    mc('A link should turn red under the mouse. What is the best way?', ['`:hover` in the CSS', '`pointermove`', '`dblclick`', 'A clock'], 0, 'No JavaScript is needed for that.'),
    mc('A price can only be seen with `pointerenter`. Who has a problem?', ['People with a phone or a keyboard', 'Nobody', 'People with a big screen', 'People with two mice'], 0, 'A finger can\'t hover, and a keyboard doesn\'t either.'),
    mc('What does "pointer" mean in `pointermove`?', ['A mouse, a finger or a pen', 'Only a mouse', 'Only a finger', 'An arrow key'], 0, 'One event for all of them.'),
    mc('Which event is `dblclick`?', ['A double click', 'A click with two fingers', 'A click with the right button', 'A click on two elements'], 0, 'Before it, two normal clicks come as well.', does('<b>x</b><p>a</p>', 'document.querySelector("b").addEventListener("dblclick", () => {\n  document.querySelector("p").textContent = "b"\n})', after([doubleClick('b')], text('p', 'b')))),
    mc('Why should you only do little things in `pointermove`?', ['It comes many times a second', 'It only comes once', 'It stops the mouse', 'It works only at night'], 0, 'Otherwise the page gets slow.'),
    mc('`i < many ? "★" : "☆"`. What does it give when `i` is 2 and `many` is 2?', ['The empty star, `"☆"`', 'The full star, `"★"`', '`2`', '`true`'], 0, '2 isn\'t less than 2, so it is what stands after the colon.', does('<p></p>', 'const i = 2\nconst many = 2\ndocument.querySelector("p").textContent = i < many ? "★" : "☆"', text('p', '☆'))),
    mc('What is the older name of `pointerleave` for the mouse?', ['`mouseleave`', '`mousegone`', '`mouseend`', '`leavemouse`'], 0, 'You will find it in many scripts.'),
    qShort('Which event comes when the pointer goes away from an element? Write only its name.', ['pointerleave', 'mouseleave'], 'It is the partner of `pointerenter`.'),
  ],
})
