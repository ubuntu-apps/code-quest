// Forms: Only if. Fields that depend on others: shown, required, disabled fieldsets, copied values.
import { after, attribute, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const OTHER = '<form id="form">\n  <label>How did you find us?\n    <select id="how">\n      <option value="friend">From a friend</option>\n      <option value="web">On the web</option>\n      <option value="other">Something else</option>\n    </select>\n  </label>\n  <div id="more" hidden>\n    <label>What was it? <input id="what" name="what"></label>\n  </div>\n  <button>Send</button>\n</form>\n<p id="info"></p>'
const PARTS = find({ how: '#how', more: '#more', what: '#what' })
const SHOW = 'more.hidden = how.value !== "other"'
const GIFT = '<form id="form">\n  <label><input type="checkbox" id="gift"> It is a present</label>\n  <fieldset id="card" disabled>\n    <legend>Card</legend>\n    <label>Text <input name="text" required></label>\n    <label>Color <input name="color" type="color"></label>\n  </fieldset>\n  <button>Order</button>\n</form>\n<p id="info"></p>'
const ORDERED = listen('#form', 'event.preventDefault()\ndocument.querySelector("#info").textContent = "Ordered"', 'submit', 'event')

export default makeTopic({
  id: 'only_if',
  title: 'Only if',
  paragraphs: [
    'Nobody likes long forms. So only ask what fits. If somebody chooses "Something else", one more field appears, and otherwise it doesn\'t:',
    code(...script(on('how', 'change', SHOW)).split('\n')),
    '**One line that is always right.** `more.hidden = …` decides in both directions. So nobody can forget to hide it again.',
    '**`required` is a trap.** If a hidden field is `required`, the form can\'t be sent, and nobody knows why: the message can\'t be shown. So switch both together: `what.required = !more.hidden`.',
    '**A whole group.** A `fieldset` has `disabled`. Then everything in it is locked at once. Disabled fields aren\'t checked, and they aren\'t in the `FormData`. That fits very well here.',
    '**Hidden fields are sent.** If somebody has typed something and then changes their mind, it is still in there. Empty it, or lock it.',
    '**Right from the start.** The browser may remember what was chosen before. So call your function once at the start, and not only at `change`.',
  ],
  sandboxCode: live(OTHER, script(PARTS, on('how', 'change', SHOW))),
  sandboxSnippets: [
    snippet('Lock a whole group', live(GIFT, script(find({ gift: '#gift', card: '#card' }), on('gift', 'change', 'card.disabled = !gift.checked'), listen('#form', 'event.preventDefault()\nconsole.log([...new FormData(document.querySelector("#form")).keys()])', 'submit', 'event')))),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/fieldset', 'MDN: fieldset'),
  challenges: [
    task('easy', 'Something else', {
      prompt: 'The part `#more` can only be seen if "Something else" is chosen.',
      ...both(OTHER, `${PARTS}\n`, script(PARTS, on('how', 'change', SHOW))),
      hint: '`more.hidden = how.value !== "other"`',
      tests: [['Hidden at first', hidden('#more')], ['Something else', after([type('#how', 'other')], shown('#more'))], ['Changed again', after([type('#how', 'other'), type('#how', 'web')], hidden('#more'))]],
    }),
    task('easy', 'It is a present', {
      prompt: 'The whole group `#card` is only free if the box is ticked.',
      ...both(GIFT, `${script(find({ gift: '#gift', card: '#card' }), ORDERED)}\n`, script(find({ gift: '#gift', card: '#card' }), ORDERED, on('gift', 'change', 'card.disabled = !gift.checked'))),
      hint: 'The `fieldset` has `disabled` for everything in it.',
      tests: [['Free', after([click('#gift')], count('#card[disabled]', 0))], ['Locked again', after(clicks('#gift', 2), exists('#card[disabled]'))], ['Without a card, it can be ordered', after([click('button')], text('#info', 'Ordered'))], ['With an empty card, it can\'t', after([click('#gift'), click('button')], text('#info', ''))]],
    }),
    task('easy', 'The same address', {
      prompt: 'If the box is ticked, `#second` gets the text of `#first`, and is locked. If not, it is free again, and keeps its text.',
      ...both('<label>Home <input id="first"></label>\n<label><input type="checkbox" id="same"> Send it there, too</label>\n<label>Send to <input id="second"></label>', `${find({ first: '#first', same: '#same', second: '#second' })}\n`, script(find({ first: '#first', same: '#same', second: '#second' }), on('same', 'change', 'second.disabled = same.checked\nif (same.checked) {\n  second.value = first.value\n}'))),
      hint: '`second.disabled = same.checked`, and copy the value only if it is ticked.',
      tests: [['The same', after([type('#first', '5 Main St'), click('#same')], exists('#second[value="5 Main St"][disabled]'))], ['Free again', after([type('#first', '5 Main St'), ...clicks('#same', 2)], count('#second[disabled]', 0))], ['Not without the box', after([type('#first', '5 Main St')], exists('#second[value=""]'))]],
    }),
    task('medium', 'A form that is stuck', {
      prompt: 'The hidden field is `required`, so nobody can send this form. Change the script: `#what` is only `required` if it can be seen.',
      ...both(OTHER.replace('name="what"', 'name="what" required'), script(PARTS, on('how', 'change', SHOW), ORDERED), script(PARTS, 'function update() {\n  more.hidden = how.value !== "other"\n  what.required = !more.hidden\n}', 'how.addEventListener("change", update)\nupdate()', ORDERED)),
      hint: '`what.required = !more.hidden`. It has to be right at the start as well, so put it into a function, and call that once.',
      tests: [['From a friend', after([click('button')], text('#info', 'Ordered'))], ['Something else, but what?', after([type('#how', 'other'), click('button')], text('#info', ''))], ['Something else', after([type('#how', 'other'), type('#what', 'A poster'), click('button')], text('#info', 'Ordered'))], ['Changed again', after([type('#how', 'other'), type('#how', 'web'), click('button')], text('#info', 'Ordered'))]],
    }),
    task('medium', 'For each its own part', {
      prompt: 'There is one part for each way to pay, and its `id` is the `value` of the radio button. Only the chosen one can be seen. At the start, none is chosen, and none can be seen.',
      ...both('<div id="ways">\n  <label><input type="radio" name="pay" value="cash"> Cash</label>\n  <label><input type="radio" name="pay" value="bill"> Bill</label>\n  <label><input type="radio" name="pay" value="points"> Points</label>\n</div>\n<p class="part" id="cash" hidden>Please have the right change.</p>\n<p class="part" id="bill" hidden>You have 14 days.</p>\n<p class="part" id="points" hidden>You have 120 points.</p>', '', listen('#ways', 'for (const part of document.querySelectorAll(".part")) {\n  part.hidden = part.id !== event.target.value\n}', 'change', 'event')),
      hint: 'Go through all the parts: `part.hidden = part.id !== event.target.value`.',
      tests: [['None at first', count('.part:not([hidden])', 0)], ['The bill', after([click('[value="bill"]')], shown('#bill'))], ['Only one', after([click('[value="bill"]'), click('[value="points"]')], count('.part:not([hidden])', 1))], ['The right one', after([click('[value="bill"]'), click('[value="points"]')], shown('#points'))]],
    }),
    task('medium', 'How many children?', {
      prompt: 'For each child, there is a field for the age. `#ages` always has as many `input`s of the type `number` as `#many` says. If the number gets smaller, the last ones go away. What was typed into the others stays.',
      ...both('<label>Children <input id="many" type="number" min="0" max="5" value="0"></label>\n<div id="ages"></div>', `${find({ many: '#many', ages: '#ages' })}\n`, script(find({ many: '#many', ages: '#ages' }), on('many', 'input', 'const wanted = Number(many.value)\nwhile (ages.children.length > wanted) {\n  ages.lastElementChild.remove()\n}\nwhile (ages.children.length < wanted) {\n  const field = document.createElement("input")\n  field.type = "number"\n  field.setAttribute("aria-label", `Age of child ${ages.children.length + 1}`)\n  ages.append(field)\n}'))),
      hint: 'Two loops with `while`: as long as there are too many, remove the last one. As long as there are too few, add one.',
      tests: [['Three', after([type('#many', '3')], count('#ages input[type="number"]', 3))], ['Then one', after([type('#many', '3'), type('#many', '1')], count('#ages input', 1))], ['The first age stays', after([type('#many', '2'), type('#ages input', '7'), type('#many', '3')], exists('#ages input:nth-child(1)[value="7"]'))]],
    }),
    task('hard', 'Not a word too much', {
      prompt: 'On sending, `#info` shows what is in the form, as `name=value`, with commas between them. But if somebody has typed something into `#what` and then chose something else, it is still sent. Lock the hidden field, so that it isn\'t in the `FormData`, also at the start.',
      ...both(OTHER.replace('id="how"', 'id="how" name="how"'), script(PARTS, on('how', 'change', SHOW), listen('#form', 'event.preventDefault()\nconst data = new FormData(document.querySelector("#form"))\ndocument.querySelector("#info").textContent = [...data].map((pair) => pair.join("=")).join(", ")', 'submit', 'event')), script(PARTS, 'function update() {\n  more.hidden = how.value !== "other"\n  what.disabled = more.hidden\n}', 'how.addEventListener("change", update)\nupdate()', listen('#form', 'event.preventDefault()\nconst data = new FormData(document.querySelector("#form"))\ndocument.querySelector("#info").textContent = [...data].map((pair) => pair.join("=")).join(", ")', 'submit', 'event'))),
      hint: '`what.disabled = more.hidden`. Disabled fields aren\'t in the `FormData`.',
      tests: [['Only the choice', after([click('button')], text('#info', 'how=friend'))], ['With the text', after([type('#how', 'other'), type('#what', 'Poster'), click('button')], text('#info', 'how=other, what=Poster'))], ['Changed again', after([type('#how', 'other'), type('#what', 'Poster'), type('#how', 'web'), click('button')], text('#info', 'how=web'))]],
    }),
    task('hard', 'Rules in the HTML', {
      prompt: 'Write it once for all: each part with `data-if="pet=cat"` can only be seen if the select with the `id` before the `=` has the value after it. There are several of them. It has to be right at the start as well.',
      ...both('<label>Pet\n  <select id="pet">\n    <option>none</option>\n    <option>cat</option>\n    <option>dog</option>\n  </select>\n</label>\n<label>Garden\n  <select id="garden">\n    <option>no</option>\n    <option>yes</option>\n  </select>\n</label>\n<p data-if="pet=cat">Does it catch mice?</p>\n<p data-if="pet=dog">Does it bark?</p>\n<p data-if="garden=yes">Are there trees?</p>', '', 'function update() {\n  for (const part of document.querySelectorAll("[data-if]")) {\n    const [id, value] = part.dataset.if.split("=")\n    part.hidden = document.querySelector(`#${id}`).value !== value\n  }\n}\n\ndocument.addEventListener("change", update)\nupdate()'),
      hint: '`part.dataset.if.split("=")` gives the `id` and the value. One function for all the parts, called at each `change`, and once at the start.',
      tests: [['Nothing at first', count('[data-if]:not([hidden])', 0)], ['The cat', after([type('#pet', 'cat')], shown('[data-if="pet=cat"]'))], ['Cat and garden', after([type('#pet', 'cat'), type('#garden', 'yes')], count('[data-if]:not([hidden])', 2))], ['The dog instead', after([type('#pet', 'cat'), type('#pet', 'dog')], hidden('[data-if="pet=cat"]'))]],
    }),
    task('expert', 'Three levels', {
      prompt: 'Country, city, street: `#city` is locked until a country is chosen, and `#street` until a city is. Each shows the right names, with `Choose …` (and an empty `value`) as its first option. If the country changes, the street is empty and locked again.',
      ...both('<select id="country" aria-label="Country"></select>\n<select id="city" aria-label="City"></select>\n<select id="street" aria-label="Street"></select>', `${find({ country: '#country', city: '#city', street: '#street' })}\nconst places = {\n  Italy: { Rome: ["Via Appia", "Corso"], Milan: ["Via Dante"] },\n  Norway: { Oslo: ["Karl Johans gate"] },\n}\n`, script(`${find({ country: '#country', city: '#city', street: '#street' })}\nconst places = {\n  Italy: { Rome: ["Via Appia", "Corso"], Milan: ["Via Dante"] },\n  Norway: { Oslo: ["Karl Johans gate"] },\n}`, 'function fill(select, names) {\n  select.replaceChildren(new Option("Choose …", ""), ...names.map((name) => new Option(name)))\n  select.disabled = names.length === 0\n}', on('country', 'change', 'fill(city, Object.keys(places[country.value] ?? {}))\nfill(street, [])'), on('city', 'change', 'fill(street, places[country.value][city.value] ?? [])'), 'fill(country, Object.keys(places))\nfill(city, [])\nfill(street, [])')),
      hint: 'A function `fill(select, names)` for all three: it puts in the options, and locks the select if there are no names. `Object.keys(places)` are the countries.',
      tests: [['Two countries', count('#country option', 3)], ['The others are locked', count('select[disabled]', 2)], ['The cities', after([type('#country', 'Italy')], text('#city option:nth-child(3)', 'Milan'))], ['The streets', after([type('#country', 'Italy'), type('#city', 'Rome')], count('#street option', 3))], ['Another country', after([type('#country', 'Italy'), type('#city', 'Rome'), type('#country', 'Norway')], exists('#street[disabled]'))], ['The new cities', after([type('#country', 'Italy'), type('#country', 'Norway')], text('#city option:nth-child(2)', 'Oslo'))], ['Back to Choose', after([type('#country', 'Italy'), type('#city', 'Rome'), type('#city', '')], exists('#street[disabled]'))]],
    }),
    task('expert', 'The party', {
      prompt: 'Write the whole page: a form `#form` with\n\n- radio buttons with the name `come`, `yes` and `no`, none chosen at first\n- a `fieldset` with the id `with`, hidden and locked at first: a number `#guests` from 0 to 4, and a text field `#food`, `required`\n- a text field `#why`, hidden and locked at first, but not `required`\n- a button and a paragraph `#info`\n\n`yes` shows and frees `#with`, and `no` does that with `#why`; the other one is hidden and locked. Sending says `See you!` or `What a pity!`',
      hint: 'One function `update()` for both parts. Hidden and locked always go together. Without a choice, sending says nothing.',
      solution: live('<form id="form">\n  <label><input type="radio" name="come" value="yes" required> I will come</label>\n  <label><input type="radio" name="come" value="no"> I can\'t</label>\n  <fieldset id="with" hidden disabled>\n    <label>How many do you bring? <input id="guests" name="guests" type="number" min="0" max="4" value="0"></label>\n    <label>What do you like to eat? <input id="food" name="food" required></label>\n  </fieldset>\n  <input id="why" name="why" aria-label="Why not?" hidden disabled>\n  <button>Answer</button>\n</form>\n<p id="info"></p>', script(find({ form: '#form' }), on('form', 'change', 'const come = new FormData(form).get("come")\nfor (const [id, answer] of [["with", "yes"], ["why", "no"]]) {\n  const part = document.querySelector(`#${id}`)\n  part.hidden = come !== answer\n  part.disabled = part.hidden\n}'), on('form', 'submit', 'event.preventDefault()\nconst come = new FormData(form).get("come")\ndocument.querySelector("#info").textContent = come === "yes" ? "See you!" : "What a pity!"', 'event'))),
      tests: [['Both hidden and locked', exists('#with[hidden][disabled]')], ['Yes', after([click('[value="yes"]')], shown('#with #food'))], ['Not the other one', after([click('[value="yes"]')], hidden('#why'))], ['No', after([click('[value="yes"]'), click('[value="no"]')], exists('#why:not([disabled]):not([hidden])'))], ['Then the first is locked again', after([click('[value="yes"]'), click('[value="no"]')], exists('#with[hidden][disabled]'))], ['What a pity', after([click('[value="no"]'), click('#form button')], text('#info', 'What a pity!'))], ['The food is needed', after([click('[value="yes"]'), click('#form button')], text('#info', ''))], ['See you', after([click('[value="yes"]'), type('#food', 'Cake'), click('#form button')], text('#info', 'See you!'))]],
    }),
  ],
  questions: [
    mc('Why is `more.hidden = how.value !== "other"` better than an `if` that only shows it?', ['It is right in both directions', 'It is faster', 'It works without an event', 'It also empties the field'], 0, 'With only an `if`, it would stay when somebody changes their mind.'),
    mc('A hidden field is `required` and empty. What happens on sending?', ['Nothing gets through, and nobody sees why', 'The field is skipped', 'The field appears', 'The browser fills it in'], 0, 'So switch `required` together with `hidden`.', does('<form><input required hidden><button>x</button></form><p>a</p>', 'document.querySelector("form").addEventListener("submit", (event) => {\n  event.preventDefault()\n  document.querySelector("p").textContent = "b"\n})', after([click('button')], text('p', 'a')))),
    mc('A field is `disabled`. Is it in the `FormData`?', ['No', 'Yes, always', 'Yes, but empty', 'Only if it is hidden'], 0, 'And it isn\'t checked either.', does('<form><input name="a" value="1" disabled></form><p></p>', 'document.querySelector("p").textContent = String(new FormData(document.querySelector("form")).get("a"))', text('p', 'null'))),
    mc('And a field that is only `hidden`?', ['It is still sent', 'It is never sent', 'It is sent without a name', 'It is deleted'], 0, 'Hidden is only for the eye.', does('<form><input name="a" value="1" hidden></form><p></p>', 'document.querySelector("p").textContent = new FormData(document.querySelector("form")).get("a")', text('p', '1'))),
    mc('How do you lock ten fields at once?', ['Put them into a `fieldset`, and set its `disabled`', 'With `disabled` on the form', 'With `hidden` on the page', 'With ten listeners'], 0, 'Everything in it is locked with it.'),
    mc('Why call the function once at the start, too?', ['Something may be chosen already', 'Listeners only work after that', 'To make the page faster', 'So that the form is sent'], 0, 'For example if somebody comes back to the page.'),
    mc('What does `"pet=cat".split("=")` give?', ['Two texts, pet and cat', 'The text petcat', '`true`', 'One text without its end'], 0, 'With `const [id, value] = …`, you get both at once.', does('<p></p>', 'document.querySelector("p").textContent = "pet=cat".split("=").length', text('p', '2'))),
    mc('A long form asks for the names of your children, but you have none. What is best?', ['These fields only come if they fit', 'Write "none" everywhere', 'Leave them there in gray', 'A second page with an explanation'], 0, 'The less there is to read, the better.'),
    qShort('Which element groups fields, and can lock all of them at once?', 'fieldset', 'Its title is the `legend`.'),
  ],
})
