// Time and movement: Softly, please. CSS transitions started by scripts, fading out, delays, reduced motion.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, snippet, style, task, text, wait } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const BOX = '<button id="go">Go</button>\n<div id="box"></div>'
const BOX_CSS = '#box {\n  width: 60px;\n  height: 60px;\n  background-color: teal;\n  transition: translate 0.5s;\n}\n\n#box.right {\n  translate: 150px;\n}'
const NOTE = '<p id="note">You have a new message. <button id="close">OK</button></p>'
const NOTE_CSS = '#note {\n  padding: 10px;\n  background-color: lightyellow;\n  transition: opacity 0.3s;\n}\n\n#note.gone {\n  opacity: 0;\n}'
const CARDS = '<div class="card">One</div>\n<div class="card">Two</div>\n<div class="card">Three</div>'

export default makeTopic({
  id: 'softly',
  title: 'Softly, please',
  paragraphs: [
    'For most movements, you don\'t need a clock. CSS can do it, and better: you say how it is before and after, and `transition` makes the way from one to the other:',
    code('#box {', '  transition: translate 0.5s;', '}', '#box.right {', '  translate: 150px;', '}'),
    '**Your script only sets the class:** `box.classList.toggle("right")`. The browser does all the pictures in between.',
    '**What works well:** `translate`, `rotate`, `scale`, `opacity` and colors. They don\'t push other things around, and stay smooth, also on a slow phone.',
    '**`hidden` can\'t be soft.** Something is there, or it isn\'t. So first let it fade away with `opacity`, and remove it when that is done, for example after 300 milliseconds.',
    '**One after another.** With `transition-delay`, each one can start a little later. Your script can give each its own: `card.style.transitionDelay = "0.2s"`.',
    '**For some people, movement is bad:** they get dizzy. They can say so in the settings of their computer. In CSS, you hear it with `@media (prefers-reduced-motion: reduce)`, and there you switch the transitions off.',
  ],
  sandboxCode: live(BOX, listen('#go', 'document.querySelector("#box").classList.toggle("right")'), BOX_CSS),
  sandboxSnippets: [
    snippet('Fade away, then remove', live(NOTE, listen('#close', 'const note = document.querySelector("#note")\nnote.classList.add("gone")\nsetTimeout(() => note.remove(), 300)'), NOTE_CSS)),
    snippet('A dance', live(BOX, listen('#go', 'const box = document.querySelector("#box")\nbox.style.rotate = "360deg"\nbox.style.scale = "1.5"'), '#box {\n  width: 60px;\n  height: 60px;\n  margin: 30px;\n  background-color: tomato;\n  transition: rotate 1s, scale 1s;\n}')),
  ],
  readMore: MDN('Web/CSS/Guides/Transitions/Using', 'MDN: Transitions'),
  challenges: [
    task('easy', 'To the right', {
      prompt: 'The CSS is ready. A click on `#go` sends the box to the right, and the next click back again.',
      ...both(BOX, '', listen('#go', 'document.querySelector("#box").classList.toggle("right")'), BOX_CSS),
      hint: '`classList.toggle("right")`',
      tests: [['To the right', after([click('#go')], style('#box', 'translate', '150px'))], ['And back', after(clicks('#go', 2), count('.right', 0))]],
    }),
    task('easy', 'It jumps', {
      prompt: 'The box grows at a click, but with a jump. Change the CSS: it should take 0.4 seconds.',
      ...both(BOX, listen('#go', 'document.querySelector("#box").classList.toggle("big")'), listen('#go', 'document.querySelector("#box").classList.toggle("big")'), '#box {\n  width: 60px;\n  height: 60px;\n  margin: 40px;\n  background-color: teal;\n}\n\n#box.big {\n  scale: 1.8;\n}'),
      solution: live(BOX, listen('#go', 'document.querySelector("#box").classList.toggle("big")'), '#box {\n  width: 60px;\n  height: 60px;\n  margin: 40px;\n  background-color: teal;\n  transition: scale 0.4s;\n}\n\n#box.big {\n  scale: 1.8;\n}'),
      hint: '`transition: scale 0.4s`, in the rule for `#box`, so that it works in both directions.',
      tests: [['It takes 0.4 seconds', style('#box', 'transition-duration', '0.4s')], ['It still grows', after([click('#go')], style('#box', 'scale', '1.8'))], ['Also on the way back', codeHas('#box\\s*\\{[^}]*transition')]],
    }),
    task('easy', 'Around itself', {
      prompt: 'Each click on `#go` turns the box by another 90 degrees: 90, 180, 270, 360, 450 … Set `box.style.rotate`.',
      ...both(BOX, 'const box = document.querySelector("#box")\nlet angle = 0\n', script('const box = document.querySelector("#box")\nlet angle = 0', listen('#go', 'angle = angle + 90\nbox.style.rotate = `${angle}deg`')), '#box {\n  width: 60px;\n  height: 60px;\n  margin: 20px;\n  background-color: teal;\n  transition: rotate 0.3s;\n}'),
      hint: 'Don\'t start from 0 again after 360. Otherwise, it turns all the way back.',
      tests: [['Once', after([click('#go')], style('#box', 'rotate', '90deg'))], ['Three times', after(clicks('#go', 3), style('#box', 'rotate', '270deg'))], ['Further than once around', after(clicks('#go', 5), style('#box', 'rotate', '450deg'))]],
    }),
    task('medium', 'Fade away', {
      prompt: 'A click on `OK` gives the note the class `gone`, and it fades. 300 milliseconds later, it is removed from the page.',
      ...both(NOTE, '', listen('#close', 'const note = document.querySelector("#note")\nnote.classList.add("gone")\nsetTimeout(() => note.remove(), 300)'), NOTE_CSS),
      hint: 'First the class. Then `setTimeout(() => note.remove(), 300)`.',
      tests: [['It fades', after([click('#close')], style('#note', 'opacity', '0'))], ['It is still there for a moment', after([click('#close'), wait(200)], exists('#note.gone'))], ['Then it is gone', after([click('#close'), wait(350)], count('#note', 0))]],
    }),
    task('medium', 'One after another', {
      prompt: 'A click on `#go` gives all the cards the class `in`. The first comes right away, the second 0.1 seconds later, the third 0.2 seconds, and so on. Set `transitionDelay` for each, also if there are more cards some day.',
      ...both(`<button id="go">Show</button>\n${CARDS}`, '', listen('#go', 'document.querySelectorAll(".card").forEach((card, i) => {\n  card.style.transitionDelay = `${i * 0.1}s`\n  card.classList.add("in")\n})'), '.card {\n  opacity: 0;\n  transition: opacity 0.4s;\n}\n\n.card.in {\n  opacity: 1;\n}'),
      hint: '`forEach((card, i) => …)`, and the delay is `${i * 0.1}s`.',
      tests: [['All of them', after([click('#go')], count('.card.in', 3))], ['The first at once', after([click('#go')], style('.card:nth-of-type(1)', 'transition-delay', '0s'))], ['The second', after([click('#go')], style('.card:nth-of-type(2)', 'transition-delay', '0.1s'))], ['The third', after([click('#go')], style('.card:nth-of-type(3)', 'transition-delay', '0.2s'))]],
    }),
    task('medium', 'For those who get dizzy', {
      prompt: 'Whoever wants less movement should get it: write a media query for `prefers-reduced-motion: reduce`, in which the box has no transition. For everybody else, it stays as it is.',
      ...both(BOX, listen('#go', 'document.querySelector("#box").classList.toggle("right")'), '', BOX_CSS),
      solution: live(BOX, listen('#go', 'document.querySelector("#box").classList.toggle("right")'), `${BOX_CSS}\n\n@media (prefers-reduced-motion: reduce) {\n  #box {\n    transition: none;\n  }\n}`),
      hint: '`@media (prefers-reduced-motion: reduce) { #box { transition: none; } }`, at the end of the CSS.',
      tests: [['The question', codeHas('@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)')], ['No transition in it', codeHas('reduce\\)\\s*\\{[^@]*transition[^:]*:\\s*(none|0)')], ['It still moves', after([click('#go')], style('#box', 'translate', '150px'))], ['For the others, it is soft', style('#box', 'transition-duration', '0.5s')]],
    }),
    task('hard', 'The menu from the side', {
      prompt: 'The menu stands outside on the left, and slides in with the class `open`. `#menu-button` opens and closes it, and `Escape` closes it. While it is closed, nobody should get into its links with the keyboard: it is `inert` then, also at the start.',
      ...both('<button id="menu-button">Menu</button>\n<nav id="menu">\n  <a href="#one">One</a>\n  <a href="#two">Two</a>\n</nav>', `${find({ menu: '#menu' })}\n`, script(find({ menu: '#menu' }), 'function show(open) {\n  menu.classList.toggle("open", open)\n  menu.inert = !open\n}', listen('#menu-button', 'show(!menu.classList.contains("open"))'), on('document', 'keydown', 'if (event.key === "Escape") {\n  show(false)\n}', 'event'), 'show(false)'), 'body {\n  overflow-x: hidden;\n}\n\n#menu {\n  position: fixed;\n  top: 60px;\n  left: 0;\n  width: 140px;\n  padding: 10px;\n  background-color: lavender;\n  translate: -100%;\n  transition: translate 0.3s;\n}\n\n#menu.open {\n  translate: 0;\n}'),
      hint: 'A function `show(open)` for both: `toggle("open", open)` and `menu.inert = !open`. Call it once at the start.',
      tests: [['Closed and locked', exists('#menu[inert]:not(.open)')], ['Open', after([click('#menu-button')], exists('#menu.open:not([inert])'))], ['Closed again', after(clicks('#menu-button', 2), exists('#menu[inert]:not(.open)'))], ['Escape', after([click('#menu-button'), press('Escape')], exists('#menu[inert]:not(.open)'))]],
    }),
    task('hard', 'As high as it needs', {
      prompt: 'The answer should unfold softly. But the browser can\'t go from `0` to `auto`. So set `answer.style.height` to what it needs: `${answer.scrollHeight}px`. When closing, `0px` again. The button has `aria-expanded`, `true` or `false`.',
      ...both('<button id="ask" aria-expanded="false">Why is the sky blue?</button>\n<div id="answer">\n  <p>The air scatters blue light more than red light. So it comes to us from all sides.</p>\n</div>', `${find({ ask: '#ask', answer: '#answer' })}\n`, script(find({ ask: '#ask', answer: '#answer' }), on('ask', 'click', 'const open = ask.getAttribute("aria-expanded") === "true"\nask.setAttribute("aria-expanded", !open)\nanswer.style.height = open ? "0px" : `${answer.scrollHeight}px`')), '#answer {\n  height: 0;\n  overflow: hidden;\n  transition: height 0.3s;\n}'),
      hint: '`scrollHeight` is how high the content is, even if it can\'t be seen.',
      tests: [['Closed at first', style('#answer', 'height', '0px')], ['It has a height', after([click('#ask')], count('#answer[style*="height"]:not([style*=" 0px"])', 1))], ['The button knows it', after([click('#ask')], exists('#ask[aria-expanded="true"]'))], ['Closed again', after(clicks('#ask', 2), style('#answer', 'height', '0px'))], ['It asks for the height', codeHas('scrollHeight')]],
    }),
    task('expert', 'Delete softly', {
      prompt: 'Each `li` has a button. A click lets the line fade (class `leaving`), and 300 milliseconds later it is removed. `#many` counts the lines that aren\'t leaving, and is right **at once**. Whoever clicks twice must not count it twice. When the last one has left, `#empty` appears.',
      ...both('<ul id="list">\n  <li>Bread <button>Done</button></li>\n  <li>Milk <button>Done</button></li>\n  <li>Apples <button>Done</button></li>\n</ul>\n<p>Still <b id="many">3</b></p>\n<p id="empty" hidden>All done!</p>', `${find({ list: '#list' })}\n`, script(find({ list: '#list' }), on('list', 'click', 'if (!event.target.matches("button")) {\n  return\n}\nconst item = event.target.closest("li")\nitem.classList.add("leaving")\ndocument.querySelector("#many").textContent = list.querySelectorAll("li:not(.leaving)").length\nsetTimeout(() => {\n  item.remove()\n  document.querySelector("#empty").hidden = list.children.length > 0\n}, 300)', 'event')), 'li {\n  transition: opacity 0.3s;\n}\n\n.leaving {\n  opacity: 0;\n}'),
      hint: 'Don\'t subtract, but count anew each time: `li:not(.leaving)`.',
      tests: [['Counted at once', after([click('li:nth-child(1) button')], text('#many', '2'))], ['Still there', after([click('li:nth-child(1) button')], count('#list li', 3))], ['Then gone', after([click('li:nth-child(1) button'), wait(350)], count('#list li', 2))], ['Two clicks count once', after(clicks('li:nth-child(1) button', 2), text('#many', '2'))], ['Not empty yet', after([click('li:nth-child(1) button'), wait(350)], hidden('#empty'))], ['All done', after([click('li:nth-child(1) button'), click('li:nth-child(2) button'), click('li:nth-child(3) button'), wait(350)], shown('#empty'))]],
    }),
    task('expert', 'The card that turns', {
      prompt: 'Write the whole page: a button `#card` with two texts, `.front` and `.back`.\n\n- a click turns the card: it gets the class `turned`, and its `rotate` changes to `y 180deg`, over 0.4 seconds\n- after 200 milliseconds, in the middle, `.front` is hidden, and `.back` can be seen. `.back` has `rotate: y 180deg` itself, so that nobody reads it in a mirror\n- another click turns it back\n- during the 0.4 seconds, more clicks do nothing',
      hint: 'A variable `busy`: `true` at the click, and `false` after 400 milliseconds.',
      solution: live('<button id="card">\n  <span class="front">Question?</span>\n  <span class="back" hidden>Answer!</span>\n</button>', script(`${find({ card: '#card' })}\nlet busy = false`, on('card', 'click', 'if (busy) {\n  return\n}\nbusy = true\nconst turned = card.classList.toggle("turned")\nsetTimeout(() => {\n  card.querySelector(".front").hidden = turned\n  card.querySelector(".back").hidden = !turned\n}, 200)\nsetTimeout(() => {\n  busy = false\n}, 400)')), '#card {\n  width: 200px;\n  height: 120px;\n  transition: rotate 0.4s;\n}\n\n#card.turned {\n  rotate: y 180deg;\n}\n\n.back:not([hidden]) {\n  display: inline-block;\n  rotate: y 180deg;\n}'),
      tests: [['The front', shown('#card .front')], ['The back is hidden', hidden('#card .back')], ['It turns', after([click('#card')], exists('#card.turned'))], ['Softly', style('#card', 'transition-duration', '0.4s')], ['Not at once', after([click('#card'), wait(100)], hidden('#card .back'))], ['Then the back', after([click('#card'), wait(250)], shown('#card .back'))], ['Back again', after([click('#card'), wait(500), click('#card'), wait(500)], shown('#card .front'))], ['Not twice at once', after([click('#card'), wait(100), click('#card'), wait(500)], exists('#card.turned'))]],
    }),
  ],
  questions: [
    mc('Who makes the pictures in between, with `transition`?', ['The browser', 'Your script, with an interval', 'The server', 'Nobody, it jumps'], 0, 'You only say how it is before and after.'),
    mc('Where does `transition` belong, so that it works in both directions?', ['In the rule for the element itself', 'Only in the rule with the class', 'In the script', 'In the HTML'], 0, 'With the class alone, the way back would jump.'),
    mc('What is best to move, so that it stays smooth?', ['`translate`', '`margin`', '`width`', '`font-size`'], 0, 'It doesn\'t push the rest of the page around.'),
    mc('A note should fade away and then be gone. What is the right order?', ['Fade first, remove later', 'Remove first, then fade', 'Both at the same time', 'Only `hidden`'], 0, 'Something that is gone can\'t fade any more.'),
    mc('What does `prefers-reduced-motion: reduce` say?', ['This person wants less movement', 'The computer is slow', 'The battery is empty', 'The page has too many movements'], 0, 'Some people get dizzy from it.'),
    mc('What does `transition: opacity 0.3s 1s` do?', ['It waits a second, then fades in 0.3 seconds', 'It fades for 1.3 seconds', 'It fades three times', 'It fades in a second'], 0, 'The first time is how long, and the second one how late.', does('<p>a</p>', '', style('p', 'transition-delay', '1s'), 'p {\n  transition: opacity 0.3s 1s;\n}')),
    mc('Why can\'t `hidden` be soft?', ['There is nothing between there and not there', 'It is too fast', 'It needs a script', 'It only works for texts'], 0, '`opacity` has values in between.'),
    mc('What is `scrollHeight`?', ['How high the whole content is', 'How far somebody has scrolled', 'The height of the screen', 'The size of the letters'], 0, 'Also the part that can\'t be seen now.'),
    qShort('Which CSS property makes a change happen softly?', 'transition', 'For example `transition: opacity 0.3s`.'),
  ],
})
