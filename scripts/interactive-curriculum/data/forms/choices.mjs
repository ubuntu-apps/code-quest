// Forms: One or several. Radio buttons, checkboxes, all at once, limits, a select, and what is chosen.
import { after, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const RADIOS = '<fieldset id="sizes">\n  <legend>Size</legend>\n  <label><input type="radio" name="size" value="small" checked> Small</label>\n  <label><input type="radio" name="size" value="medium"> Medium</label>\n  <label><input type="radio" name="size" value="large"> Large</label>\n</fieldset>\n<p id="info"></p>'
const BOXES = '<label><input type="checkbox" id="all"> Everything</label>\n<fieldset id="things">\n  <legend>What do you take along?</legend>\n  <label><input type="checkbox" value="tent"> Tent</label>\n  <label><input type="checkbox" value="map"> Map</label>\n  <label><input type="checkbox" value="soap"> Soap</label>\n</fieldset>\n<p id="info"></p>'
const SIZES = find({ sizes: '#sizes', info: '#info' })
const THINGS = find({ all: '#all', things: '#things', info: '#info' })
const ALL = script(`${find({ all: '#all', things: '#things' })}\nconst boxes = [...things.querySelectorAll("input")]`, on('all', 'change', 'for (const box of boxes) {\n  box.checked = all.checked\n}'), on('things', 'change', 'const many = boxes.filter((box) => box.checked).length\nall.checked = many === boxes.length\nall.indeterminate = many > 0 && many < boxes.length'))

export default makeTopic({
  id: 'one_or_several',
  title: 'One or several',
  paragraphs: [
    'With radio buttons, people choose **one**. With checkboxes, they choose **as many as they like**. For your script, there is one question for each:',
    code('sizes.querySelector(":checked").value', '[...things.querySelectorAll(":checked")].map((box) => box.value)'),
    '**One group.** Radio buttons with the same `name` belong together: if one is chosen, the others are off. Without the same `name`, all of them could be on.',
    '**`checked`, not `value`.** Whether a box is ticked is in `box.checked`. `box.value` is always the same, ticked or not.',
    '**One listener.** `change` rises. So listen on the `fieldset`. With radio buttons, only the one that was turned on tells you, and not the one that went off.',
    '**Everything.** One box that ticks all the others is handy. But it also has to follow **them**: if somebody unticks one, it isn\'t everything any more. For "some of them", there is a third state: `all.indeterminate = true` shows a small line.',
    '**Two or three choices?** Radio buttons show them all at once. From about seven on, a select needs less space.',
  ],
  sandboxCode: live(RADIOS, script(SIZES, on('sizes', 'change', 'info.textContent = sizes.querySelector(":checked").value'))),
  sandboxSnippets: [
    snippet('Everything, some, nothing', live(BOXES, ALL)),
    snippet('A list of what is chosen', live(BOXES, script(THINGS, on('things', 'change', 'const chosen = [...things.querySelectorAll(":checked")].map((box) => box.value)\ninfo.textContent = chosen.join(", ")')))),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/input/radio', 'MDN: Radio buttons'),
  challenges: [
    task('easy', 'Which size?', {
      prompt: 'After each change, `#info` says which size is chosen, with its `value`.',
      ...both(RADIOS, `${SIZES}\n`, script(SIZES, on('sizes', 'change', 'info.textContent = sizes.querySelector(":checked").value'))),
      hint: '`sizes.querySelector(":checked")` is the one that is on.',
      tests: [['Large', after([click('[value="large"]')], text('#info', 'large'))], ['Then medium', after([click('[value="large"]'), click('[value="medium"]')], text('#info', 'medium'))]],
    }),
    task('easy', 'All of them are on', {
      prompt: 'Here, somebody can be both a child and an adult. Repair the HTML, so that only one can be chosen.',
      starter: live('<label><input type="radio" value="child"> Child</label>\n<label><input type="radio" value="adult"> Adult</label>\n<p id="info"></p>', on('document', 'change', 'const chosen = [...document.querySelectorAll(":checked")].map((radio) => radio.value)\ndocument.querySelector("#info").textContent = chosen.join(" and ")')),
      solution: live('<label><input type="radio" name="who" value="child"> Child</label>\n<label><input type="radio" name="who" value="adult"> Adult</label>\n<p id="info"></p>', on('document', 'change', 'const chosen = [...document.querySelectorAll(":checked")].map((radio) => radio.value)\ndocument.querySelector("#info").textContent = chosen.join(" and ")')),
      hint: 'Both need the same `name`.',
      tests: [['Only one', after([click('[value="child"]'), click('[value="adult"]')], text('#info', 'adult'))], ['And back', after([click('[value="child"]'), click('[value="adult"]'), click('[value="child"]')], text('#info', 'child'))]],
    }),
    task('easy', 'What do you take along?', {
      prompt: 'After each change, `#info` lists the values of the ticked boxes: `tent, soap`. If none is ticked, it says `nothing`.',
      ...both(BOXES.split('\n').slice(1).join('\n'), `${find({ things: '#things', info: '#info' })}\n`, script(find({ things: '#things', info: '#info' }), on('things', 'change', 'const chosen = [...things.querySelectorAll(":checked")].map((box) => box.value)\ninfo.textContent = chosen.join(", ") || "nothing"'))),
      hint: '`[...things.querySelectorAll(":checked")].map((box) => box.value)` is a list of the values.',
      tests: [['Two', after([click('[value="tent"]'), click('[value="soap"]')], text('#info', 'tent, soap'))], ['In the order of the page', after([click('[value="soap"]'), click('[value="tent"]')], text('#info', 'tent, soap'))], ['Nothing again', after(clicks('[value="map"]', 2), text('#info', 'nothing'))]],
    }),
    task('medium', 'Everything', {
      prompt: 'If `#all` is ticked, all the others are ticked as well. If it is unticked, so are they.',
      ...both(BOXES, `${THINGS}\n`, script(THINGS, on('all', 'change', 'for (const box of things.querySelectorAll("input")) {\n  box.checked = all.checked\n}'))),
      hint: 'Go through the boxes: `box.checked = all.checked`.',
      tests: [['All three', after([click('#all')], count('#things input[checked]', 3))], ['And none', after(clicks('#all', 2), count('#things input[checked]', 0))], ['One was ticked before', after([click('[value="map"]'), click('#all')], count('#things input[checked]', 3))]],
    }),
    task('medium', 'Not everything any more', {
      prompt: 'The other direction is missing: `#all` should always show how it really is. It is ticked only if all three are, whoever did it.',
      ...both(BOXES, script(THINGS, on('all', 'change', 'for (const box of things.querySelectorAll("input")) {\n  box.checked = all.checked\n}')), script(THINGS, on('all', 'change', 'for (const box of things.querySelectorAll("input")) {\n  box.checked = all.checked\n}'), on('things', 'change', 'all.checked = things.querySelectorAll(":checked").length === 3'))),
      hint: 'At `change` in `things`, count the ticked ones. Are there as many as there are boxes?',
      tests: [['One goes', after([click('#all'), click('[value="map"]')], count('#all[checked]', 0))], ['One by one', after([click('[value="tent"]'), click('[value="map"]'), click('[value="soap"]')], exists('#all[checked]'))], ['Two aren\'t enough', after([click('[value="tent"]'), click('[value="map"]')], count('#all[checked]', 0))]],
    }),
    task('medium', 'No more than two', {
      prompt: 'Only two things fit into the backpack. When two boxes are ticked, the others are disabled. If one is unticked, all of them are free again.',
      ...both(BOXES.split('\n').slice(1).join('\n'), `${find({ things: '#things' })}\nconst boxes = [...things.querySelectorAll("input")]\n`, script(`${find({ things: '#things' })}\nconst boxes = [...things.querySelectorAll("input")]`, on('things', 'change', 'const full = boxes.filter((box) => box.checked).length >= 2\nfor (const box of boxes) {\n  box.disabled = full && !box.checked\n}'))),
      hint: 'First ask whether it is full. Then for each box: it is disabled if it is full **and** the box isn\'t ticked.',
      tests: [['With one, all are free', after([click('[value="tent"]')], count('input[disabled]', 0))], ['With two, one is locked', after([click('[value="tent"]'), click('[value="soap"]')], exists('[value="map"][disabled]'))], ['The ticked ones aren\'t', after([click('[value="tent"]'), click('[value="soap"]')], count('input[disabled]', 1))], ['Free again', after([click('[value="tent"]'), click('[value="soap"]'), click('[value="tent"]')], count('input[disabled]', 0))]],
    }),
    task('hard', 'What does it cost?', {
      prompt: 'The price is in the notes. `#info` always shows what the coffee costs: the size plus all the extras, such as `$5`. Also right at the start.',
      ...both('<form id="coffee">\n  <label><input type="radio" name="size" value="small" data-price="2" checked> Small</label>\n  <label><input type="radio" name="size" value="large" data-price="4"> Large</label>\n  <label><input type="checkbox" value="milk" data-price="1"> Milk</label>\n  <label><input type="checkbox" value="cocoa" data-price="3"> Cocoa</label>\n</form>\n<p id="info"></p>', `${find({ coffee: '#coffee', info: '#info' })}\n`, script(find({ coffee: '#coffee', info: '#info' }), 'function update() {\n  let sum = 0\n  for (const choice of coffee.querySelectorAll(":checked")) {\n    sum += Number(choice.dataset.price)\n  }\n  info.textContent = `$${sum}`\n}', 'coffee.addEventListener("change", update)\nupdate()')),
      hint: '`coffee.querySelectorAll(":checked")` finds the size **and** the extras. Add up their notes.',
      tests: [['At the start', text('#info', '$2')], ['Large with milk', after([click('[value="large"]'), click('[value="milk"]')], text('#info', '$5'))], ['Everything', after([click('[value="large"]'), click('[value="milk"]'), click('[value="cocoa"]')], text('#info', '$8'))], ['Without milk again', after(clicks('[value="milk"]', 2), text('#info', '$2'))]],
    }),
    task('hard', 'None of these', {
      prompt: 'The box `none` means "none of these". If it is ticked, all the others are unticked. If any other one is ticked, `none` is unticked.',
      ...both('<fieldset id="pets">\n  <legend>Pets</legend>\n  <label><input type="checkbox" value="cat"> Cat</label>\n  <label><input type="checkbox" value="dog"> Dog</label>\n  <label><input type="checkbox" value="none"> None of these</label>\n</fieldset>', `${find({ pets: '#pets' })}\n`, script(find({ pets: '#pets' }), on('pets', 'change', 'const box = event.target\nif (!box.checked) {\n  return\n}\nfor (const other of pets.querySelectorAll("input")) {\n  if (other !== box && (box.value === "none" || other.value === "none")) {\n    other.checked = false\n  }\n}', 'event'))),
      hint: '`event.target` is the box that was just changed. If it was unticked, there is nothing to do.',
      tests: [['Cat and dog', after([click('[value="cat"]'), click('[value="dog"]')], count('input[checked]', 2))], ['Then none', after([click('[value="cat"]'), click('[value="dog"]'), click('[value="none"]')], count('input[checked]', 1))], ['Then a cat again', after([click('[value="none"]'), click('[value="cat"]')], count('[value="none"][checked]', 0))], ['The cat is on', after([click('[value="none"]'), click('[value="cat"]')], exists('[value="cat"][checked]'))]],
    }),
    task('expert', 'Everything in groups', {
      prompt: 'Two groups, and each has a box `.all` in its legend. In each group, `.all` ticks everything, and follows the others: ticked if all are, and with the class `some` if only some are. `#info` says how many things are ticked in all, without counting the `.all`s.',
      ...both('<fieldset class="group">\n  <legend><label><input type="checkbox" class="all"> Clothes</label></legend>\n  <label><input type="checkbox" class="one"> Hat</label>\n  <label><input type="checkbox" class="one"> Socks</label>\n</fieldset>\n<fieldset class="group">\n  <legend><label><input type="checkbox" class="all"> Food</label></legend>\n  <label><input type="checkbox" class="one"> Bread</label>\n  <label><input type="checkbox" class="one"> Nuts</label>\n</fieldset>\n<p id="info">0</p>', '', 'for (const group of document.querySelectorAll(".group")) {\n  const all = group.querySelector(".all")\n  const ones = [...group.querySelectorAll(".one")]\n  group.addEventListener("change", (event) => {\n    if (event.target === all) {\n      for (const one of ones) {\n        one.checked = all.checked\n      }\n    }\n    const many = ones.filter((one) => one.checked).length\n    all.checked = many === ones.length\n    all.classList.toggle("some", many > 0 && many < ones.length)\n    document.querySelector("#info").textContent = document.querySelectorAll(".one:checked").length\n  })\n}'),
      hint: 'Write everything for **one** group, in a loop over the groups. First, if it was `.all`, tick the others. Then work out how it is now.',
      tests: [['A whole group', after([click('.group:nth-of-type(1) .all')], count('.group:nth-of-type(1) .one[checked]', 2))], ['The other one stays', after([click('.group:nth-of-type(1) .all')], count('.group:nth-of-type(2) .one[checked]', 0))], ['Some', after([click('.group:nth-of-type(2) .one')], exists('.group:nth-of-type(2) .all.some'))], ['One less than all', after([click('.group:nth-of-type(1) .all'), click('.group:nth-of-type(1) .one')], count('.all[checked]', 0))], ['The number', after([click('.group:nth-of-type(1) .all'), click('.group:nth-of-type(2) .one')], text('#info', '3'))]],
    }),
    task('expert', 'The survey', {
      prompt: 'Write the whole page: a form `#survey` with a group of radio buttons with the name `mood` (at least three, none chosen at first), a group of checkboxes with the name `why` (at least three), a button, and a paragraph `#info`.\n\n- without a mood, `#info` says `How are you?`, and nothing else happens\n- with a mood, but without a reason, it says `Why?`\n- otherwise it says for example `good: sun, cake`',
      hint: 'With `FormData`, `get("mood")` is `null` if nothing is chosen, and `getAll("why")` is a list.',
      solution: live('<form id="survey">\n  <label><input type="radio" name="mood" value="good"> Good</label>\n  <label><input type="radio" name="mood" value="fine"> Fine</label>\n  <label><input type="radio" name="mood" value="bad"> Bad</label>\n  <hr>\n  <label><input type="checkbox" name="why" value="sun"> Sun</label>\n  <label><input type="checkbox" name="why" value="cake"> Cake</label>\n  <label><input type="checkbox" name="why" value="rain"> Rain</label>\n  <button>Send</button>\n</form>\n<p id="info"></p>', script(find({ survey: '#survey', info: '#info' }), on('survey', 'submit', 'event.preventDefault()\nconst data = new FormData(survey)\nconst mood = data.get("mood")\nconst why = data.getAll("why")\nif (!mood) {\n  info.textContent = "How are you?"\n} else if (why.length === 0) {\n  info.textContent = "Why?"\n} else {\n  info.textContent = `${mood}: ${why.join(", ")}`\n}', 'event'))),
      tests: [['Radio buttons', exists('#survey [type="radio"][name="mood"]')], ['Checkboxes', exists('#survey [type="checkbox"][name="why"]')], ['Nothing chosen at first', count('[checked]', 0)], ['No mood', after([click('#survey button')], text('#info', 'How are you?'))], ['No reason', after([click('[name="mood"]'), click('#survey button')], text('#info', 'Why?'))], ['Both', after([click('[name="mood"]'), click('[name="why"]'), click('#survey button')], exists('#info:not(:empty)'))], ['It uses both values', codeHas('join\\(')]],
    }),
  ],
  questions: [
    mc('What makes radio buttons a group?', ['The same `name`', 'The same `value`', 'The same `id`', 'The same label'], 0, 'Then only one of them can be on.'),
    mc('Where can you see whether a box is ticked?', ['In `box.checked`', 'In `box.value`', 'In `box.textContent`', 'In `box.on`'], 0, 'The `value` stays the same.', does('<input type="checkbox" value="a" checked><p></p>', 'const box = document.querySelector("input")\ndocument.querySelector("p").textContent = `${box.checked} ${box.value}`', text('p', 'true a'))),
    mc('No radio button is chosen. What is `group.querySelector(":checked")`?', ['`null`', 'The first one', '`false`', 'An empty text'], 0, 'So `.value` would be an error. Ask first, or choose one in the HTML.'),
    mc('The choice changes from small to large. Which radio button sends `change`?', ['Large, which was turned on', 'Small, which went off', 'Both', 'Neither'], 0, 'With one listener on the group, you hear it anyway.', does('<div><input type="radio" name="a" value="s" checked><input type="radio" name="a" value="l"></div><p></p>', 'document.querySelector("div").addEventListener("change", (event) => {\n  document.querySelector("p").textContent += event.target.value\n})', after([click('[value="l"]')], text('p', 'l')))),
    mc('The box "Everything" is on, and somebody unticks one thing. What should happen?', ['"Everything" is no longer ticked', 'Nothing', 'All of them are unticked', 'The thing is ticked again'], 0, 'Otherwise the page says something that isn\'t true.'),
    mc('What does `box.indeterminate = true` show?', ['A box with a small line: some of them', 'A disabled box', 'A ticked box', 'A question mark'], 0, 'It is only for the eye. `checked` doesn\'t change.'),
    mc('Somebody can choose one of 50 countries. What fits best?', ['A select', '50 radio buttons', '50 checkboxes', 'A text field without help'], 0, 'It needs little space, and can only have one value.'),
    mc('Which selector finds only the ticked boxes in `things`?', ['`things.querySelectorAll(":checked")`', '`things.querySelectorAll("checked")`', '`things.querySelectorAll(".checked")`', '`things.querySelectorAll("[ticked]")`'], 0, 'With a colon, because it asks for how it is now.'),
    qShort('Which type of `input` lets people choose as many as they like?', 'checkbox', 'And `radio` is for one of several.'),
  ],
})
