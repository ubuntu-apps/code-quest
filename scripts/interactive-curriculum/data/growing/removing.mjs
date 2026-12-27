// Lists that grow: Away with it. remove, replaceWith, replaceChildren, live lists and loops.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const LIST = '<ul id="list">\n  <li>Bread <button class="away">×</button></li>\n  <li>Milk <button class="away">×</button></li>\n  <li>Tea <button class="away">×</button></li>\n</ul>'
const AWAY = on('list', 'click', 'const button = event.target.closest(".away")\nif (button) {\n  button.closest("li").remove()\n}', 'event')
const TICKS = '<ul id="list">\n  <li><label><input type="checkbox"> Bread</label></li>\n  <li><label><input type="checkbox"> Milk</label></li>\n  <li><label><input type="checkbox"> Tea</label></li>\n</ul>\n<button id="clean">Clear what is done</button>'

export default makeTopic({
  id: 'removing',
  title: 'Away with it',
  paragraphs: [
    'What can come can also go. Every element can take itself away from the page:',
    code(...AWAY.split('\n')),
    '**`remove()`** takes away the element with everything in it. It is gone, and not just hidden.',
    '**Hidden or removed?** With `hidden`, it is still there, and can come back. With `remove()`, it isn\'t counted any more, no form sends it, and `querySelector` doesn\'t find it.',
    '**Not quite gone.** As long as a variable knows the element, you can put it back with `append` or `before`.',
    '**Everything at once.** `list.replaceChildren()` empties the whole list. With something in the parentheses, that is what is in it afterwards.',
    '**One for another.** `old.replaceWith(newOne)` puts something else in its place.',
    '**A trap.** `list.children` always shows what is there **now**. If you delete while you go through it, the next one moves up, and is skipped. `document.querySelectorAll` gives a list that stays as it was, so there it is no problem.',
  ],
  sandboxCode: live(LIST, script(find({ list: '#list' }), AWAY)),
  sandboxSnippets: [
    snippet('The trap', live('<ul id="list">\n  <li>1</li>\n  <li>2</li>\n  <li>3</li>\n  <li>4</li>\n</ul>', 'const list = document.querySelector("#list")\nfor (const item of list.children) {\n  item.remove()\n}\nconsole.log("still there:", list.children.length)')),
    snippet('Another in its place', live('<p id="old">Click me</p>', listen('#old', 'const button = document.createElement("button")\nbutton.textContent = "Now I am a button"\ndocument.querySelector("#old").replaceWith(button)'))),
  ],
  readMore: MDN('Web/API/Element/remove', 'MDN: remove'),
  challenges: [
    task('easy', 'Close it', {
      prompt: 'A click on `#close` takes the whole element `#ad` away from the page.',
      ...both('<div id="ad">\n  <p>Buy two, pay three!</p>\n  <button id="close">Close</button>\n</div>\n<p>The weather is fine.</p>', '', listen('#close', 'document.querySelector("#ad").remove()')),
      hint: '`….remove()`, with nothing in the parentheses.',
      tests: [['It is there at first', count('#ad', 1)], ['Then it is gone', after([click('#close')], count('#ad', 0))], ['The rest stays', after([click('#close')], text('p', 'The weather is fine.'))]],
    }),
    task('easy', 'One item', {
      prompt: 'Each `×` removes its own item. Use one listener on the list.',
      ...both(LIST, `${find({ list: '#list' })}\n`, script(find({ list: '#list' }), AWAY)),
      hint: 'From the button up to the `li`, and `remove()` that.',
      tests: [['The milk is gone', after([click('#list li:nth-child(2) .away')], count('#list li', 2))], ['Tea is now the second', after([click('#list li:nth-child(2) .away')], text('#list li:nth-child(2)', 'Tea ×'))], ['All of them', after(clicks('#list li:nth-child(1) .away', 3), count('#list li', 0))]],
    }),
    task('easy', 'Everything', {
      prompt: '`#clear` empties the list. The list itself stays, because `#add` still needs it.',
      ...both('<ul id="list">\n  <li>Bread</li>\n  <li>Milk</li>\n</ul>\n<button id="add">Add tea</button>\n<button id="clear">Clear</button>', script(find({ list: '#list' }), listen('#add', 'const item = document.createElement("li")\nitem.textContent = "Tea"\nlist.append(item)')) + '\n', script(find({ list: '#list' }), listen('#add', 'const item = document.createElement("li")\nitem.textContent = "Tea"\nlist.append(item)'), listen('#clear', 'list.replaceChildren()'))),
      hint: '`list.replaceChildren()`',
      tests: [['Empty', after([click('#clear')], count('#list li', 0))], ['The list is still there', after([click('#clear')], count('#list', 1))], ['It goes on', after([click('#clear'), click('#add')], text('#list li', 'Tea'))]],
    }),
    task('medium', 'Skipped', {
      prompt: 'This loop should delete all the items, but every second one stays. Repair it with `querySelectorAll` or with a copy.',
      ...both('<ul id="list">\n  <li>1</li>\n  <li>2</li>\n  <li>3</li>\n  <li>4</li>\n  <li>5</li>\n</ul>\n<button id="clear">Clear</button>', listen('#clear', 'const list = document.querySelector("#list")\nfor (const item of list.children) {\n  item.remove()\n}'), listen('#clear', 'for (const item of document.querySelectorAll("#list li")) {\n  item.remove()\n}')),
      hint: '`list.children` gets shorter while you go through it. `document.querySelectorAll("#list li")` doesn\'t.',
      tests: [['All gone', after([click('#clear')], count('#list li', 0))], ['Five at first', count('#list li', 5)]],
    }),
    task('medium', 'What is done', {
      prompt: '`#clean` removes all the items that are ticked, and leaves the others.',
      ...both(TICKS, '', listen('#clean', 'for (const box of document.querySelectorAll("#list input:checked")) {\n  box.closest("li").remove()\n}')),
      hint: '`#list input:checked` finds the ticked boxes. From there, go up to the `li`.',
      tests: [['Two are gone', after([click('#list li:nth-child(1) input'), click('#list li:nth-child(3) input'), click('#clean')], count('#list li', 1))], ['The milk stays', after([click('#list li:nth-child(1) input'), click('#list li:nth-child(3) input'), click('#clean')], text('#list li', 'Milk'))], ['None ticked, none gone', after([click('#clean')], count('#list li', 3))]],
    }),
    task('medium', 'Sold', {
      prompt: 'A click on `Buy` replaces the **button** with a `strong` that says `Sold`. The name of the thing stays.',
      ...both('<ul>\n  <li>Chair <button class="buy">Buy</button></li>\n  <li>Table <button class="buy">Buy</button></li>\n</ul>', '', each('.buy', 'button', 'const sold = document.createElement("strong")\nsold.textContent = "Sold"\nbutton.replaceWith(sold)')),
      hint: '`button.replaceWith(sold)`',
      tests: [['The table is sold', after([click('li:nth-child(2) .buy')], text('li:nth-child(2)', 'Table Sold'))], ['Its button is gone', after([click('li:nth-child(2) .buy')], count('.buy', 1))], ['It is a strong', after([click('li:nth-child(2) .buy')], text('li:nth-child(2) strong', 'Sold'))]],
    }),
    task('hard', 'Take it back', {
      prompt: 'Whoever deletes something by mistake can click on `#undo`: then the **last** item that was deleted comes back, at the end of the list. After that, `#undo` is disabled again. It is also disabled as long as nothing was deleted.',
      ...both(`${LIST}\n<button id="undo" disabled>Undo</button>`, `${find({ list: '#list', undo: '#undo' })}\nlet last = null\n\n${AWAY}`, script(`${find({ list: '#list', undo: '#undo' })}\nlet last = null`, on('list', 'click', 'const button = event.target.closest(".away")\nif (button) {\n  last = button.closest("li")\n  last.remove()\n  undo.disabled = false\n}', 'event'), on('undo', 'click', 'list.append(last)\nundo.disabled = true'))),
      hint: 'Keep the item in `last` before you remove it. Then `list.append(last)` brings it back, with its button.',
      tests: [['Disabled at first', exists('#undo[disabled]')], ['It comes back', after([click('#list li:nth-child(1) .away'), click('#undo')], text('#list li:nth-child(3)', 'Bread ×'))], ['Only once', after([click('#list li:nth-child(1) .away'), click('#undo')], exists('#undo[disabled]'))], ['It can be deleted again', after([click('#list li:nth-child(1) .away'), click('#undo'), click('#list li:nth-child(3) .away')], count('#list li', 2))]],
    }),
    task('hard', 'No twins', {
      prompt: '`#tidy` removes every item whose text was there before. The first one of each stays.',
      ...both('<ul id="list">\n  <li>Bread</li>\n  <li>Milk</li>\n  <li>Bread</li>\n  <li>Tea</li>\n  <li>Milk</li>\n  <li>Bread</li>\n</ul>\n<button id="tidy">Tidy up</button>', '', listen('#tidy', 'const seen = []\nfor (const item of document.querySelectorAll("#list li")) {\n  if (seen.includes(item.textContent)) {\n    item.remove()\n  } else {\n    seen.push(item.textContent)\n  }\n}')),
      hint: 'Collect the texts that you have seen in a list. `seen.includes(text)` says whether it was there before.',
      tests: [['Three are left', after([click('#tidy')], count('#list li', 3))], ['The first ones stay', after([click('#tidy')], text('#list li:nth-child(1)', 'Bread'))], ['In their order', after([click('#tidy')], text('#list li:nth-child(3)', 'Tea'))]],
    }),
    task('expert', 'Really?', {
      prompt: 'The first click on `×` doesn\'t delete yet. Instead, the button is replaced by two others: `.yes` with the text `Delete`, and `.no` with the text `Keep`. `Delete` removes the item, and `Keep` brings the old `×` back. Only **one** item asks at a time: if another one is clicked, the first one gets its `×` back.',
      ...both(LIST, `${find({ list: '#list' })}\n`, script(`${find({ list: '#list' })}\nlet asking = null\nlet old = null`, 'function keep() {\n  if (asking) {\n    asking.replaceWith(old)\n    asking = null\n  }\n}', 'function ask(button) {\n  keep()\n  asking = document.createElement("span")\n  asking.innerHTML = \'<button class="yes">Delete</button> <button class="no">Keep</button>\'\n  old = button\n  button.replaceWith(asking)\n}', on('list', 'click', 'if (event.target.matches(".away")) {\n  ask(event.target)\n} else if (event.target.matches(".no")) {\n  keep()\n} else if (event.target.matches(".yes")) {\n  event.target.closest("li").remove()\n  asking = null\n}', 'event'))),
      hint: 'Put both new buttons into a `span`, and keep the span and the old button in variables. Then a function `keep()` can turn it back: `asking.replaceWith(old)`.',
      tests: [['It asks', after([click('li:nth-child(2) .away')], count('li:nth-child(2) .yes', 1))], ['Nothing is gone yet', after([click('li:nth-child(2) .away')], count('#list li', 3))], ['Delete', after([click('li:nth-child(2) .away'), click('.yes')], count('#list li', 2))], ['Keep', after([click('li:nth-child(2) .away'), click('.no')], text('li:nth-child(2)', 'Milk ×'))], ['Only one asks', after([click('li:nth-child(2) .away'), click('li:nth-child(1) .away')], count('.yes', 1))], ['The other one is as before', after([click('li:nth-child(2) .away'), click('li:nth-child(1) .away')], count('li:nth-child(2) .away', 1))], ['After deleting, the next one', after([click('li:nth-child(2) .away'), click('.yes'), click('li:nth-child(2) .away'), click('.yes')], count('#list li', 1))]],
    }),
    task('expert', 'Pop the balloons', {
      prompt: 'Write the whole page: a button `#more`, an element `#sky`, and a paragraph `#info`.\n\n- each click on `#more` puts three balloons into the sky, as buttons with the class `balloon`\n- a click on a balloon removes it\n- `#info` always says how many are left, such as `2 left`\n- when the last one is gone, it says `All gone!`\n- at the start, the sky is empty, and `#info` too',
      hint: 'One listener on `#sky`. A function `count()` that writes the text is called after adding and after removing.',
      solution: live('<button id="more">More</button>\n<p id="info"></p>\n<div id="sky"></div>', script(find({ sky: '#sky', info: '#info' }), 'function count() {\n  const left = sky.children.length\n  info.textContent = left === 0 ? "All gone!" : `${left} left`\n}', listen('#more', 'for (let i = 0; i < 3; i = i + 1) {\n  const balloon = document.createElement("button")\n  balloon.classList.add("balloon")\n  balloon.textContent = "🎈"\n  sky.append(balloon)\n}\ncount()'), on('sky', 'click', 'if (event.target.matches(".balloon")) {\n  event.target.remove()\n  count()\n}', 'event'))),
      tests: [['Nothing at first', count('.balloon', 0)], ['Three', after([click('#more')], count('#sky .balloon', 3))], ['It counts', after([click('#more')], text('#info', '3 left'))], ['One is gone', after([click('#more'), click('.balloon')], text('#info', '2 left'))], ['All gone', after([click('#more'), ...clicks('.balloon', 3)], text('#info', 'All gone!'))], ['More after that', after([click('#more'), ...clicks('.balloon', 3), click('#more')], text('#info', '3 left'))]],
    }),
  ],
  questions: [
    mc('What does `item.remove()` do?', ['It takes the item away from the page', 'It hides the item', 'It empties the item', 'It deletes the first child'], 0, 'With everything that is in it.', does('<ul><li>a</li><li>b</li></ul>', 'document.querySelector("li").remove()', count('li', 1))),
    mc('What is the difference between `hidden` and `remove()`?', ['Something hidden is still on the page', 'Something removed can still be counted', 'There is none', '`hidden` can\'t be undone'], 0, '`querySelector` still finds it, and a form still sends it.', does('<p>a</p>', 'document.querySelector("p").hidden = true', count('p', 1))),
    mc('An element was removed, but a variable still knows it. Can it come back?', ['Yes, for example with `append`', 'No, never', 'Only after the page is loaded again', 'Only as text'], 0, 'With its listeners, too.', does('<ul><li>a</li></ul>', 'const item = document.querySelector("li")\nitem.remove()\ndocument.querySelector("ul").append(item)', count('li', 1))),
    mc('What does `list.replaceChildren()` do with empty parentheses?', ['It empties the list', 'It removes the list', 'It does nothing', 'It puts the children in a new order'], 0, 'The list itself stays.', does('<ul><li>a</li><li>b</li></ul>', 'document.querySelector("ul").replaceChildren()', count('li', 0))),
    mc('A loop over `list.children` removes each item. Four items were there. What is left?', ['Two, because every second one is skipped', 'None', 'All four', 'One'], 0, 'After the first is gone, the second is suddenly the first.', does('<ul><li>1</li><li>2</li><li>3</li><li>4</li></ul>', 'for (const item of document.querySelector("ul").children) {\n  item.remove()\n}', count('li', 2))),
    mc('How do you avoid that?', ['With `document.querySelectorAll`', 'With a longer list', 'With `hidden`', 'With two loops'], 0, 'Its list stays as it was. A copy, `[...list.children]`, works as well.'),
    mc('What does `button.replaceWith(text)` do?', ['The text stands where the button was', 'The button is written into the text', 'The button gets a new label', 'Both can be seen'], 0, 'The old element is gone from the page.', does('<p>a <button>b</button></p>', 'document.querySelector("button").replaceWith("c")', text('p', 'a c'))),
    mc('Which selector finds the ticked checkboxes?', ['`input:checked`', '`input.ticked`', '`input[yes]`', '`checked input`'], 0, 'It asks for how it is right now.'),
    qShort('What do you write to take the element `item` away from the page?', ['item.remove()', 'item.remove();'], 'With parentheses, because it is a function.'),
  ],
})
