// Events: Coming and going. focus, blur, focusin, focusout, change versus input, keyboard users.
import { after, click, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const PASS = '<label for="code">Secret word</label>\n<input id="code">\n<p id="tip" hidden>At least 8 letters.</p>\n<label for="other">Name</label>\n<input id="other">'
const PASS_JS = script(find({ code: '#code', tip: '#tip' }), on('code', 'focus', 'tip.hidden = false'), on('code', 'blur', 'tip.hidden = true'))
const FORM = '<form id="form">\n  <label for="name">Name</label>\n  <input id="name">\n  <label for="town">Town</label>\n  <input id="town">\n</form>\n<button id="out">Somewhere else</button>'
const MAIL = '<label for="mail">Email</label>\n<input id="mail">\n<p id="error" hidden>There has to be an @.</p>\n<button>Next</button>'

export default makeTopic({
  id: 'coming_going',
  title: 'Coming and going',
  paragraphs: [
    'One element of the page has the **focus**: it gets what is typed. When it comes there, the element hears `focus`, and when it goes away, `blur`:',
    code(...PASS_JS.split('\n')),
    '**By mouse or by keyboard.** It doesn\'t matter how somebody gets into the field, with a click or with the Tab key. `focus` comes either way. That\'s why it is better than `click` here.',
    '**A good moment to check.** If you complain while somebody is still writing, that\'s annoying. At `blur`, they are done with the field.',
    '**`input` and `change`.** `input` comes at every letter. `change` comes when the value is final: for a field when leaving it, if something is different now. For a checkbox or a select, right after the choice.',
    '**They don\'t rise.** `focus` and `blur` stay at their element. Their twins `focusin` and `focusout` rise, so one listener on the form hears all the fields.',
    '**Move it yourself.** `field.focus()` puts the focus there, and `field.blur()` takes it away. Use it with care: a focus that jumps by itself confuses people.',
    '**Where is it now?** `document.activeElement` is the element that has it.',
  ],
  sandboxCode: live(PASS, PASS_JS),
  sandboxSnippets: [
    snippet('Input or change?', live('<label for="word">Write, then press Tab</label>\n<input id="word">', 'const word = document.querySelector("#word")\nword.addEventListener("input", () => console.log("input:", word.value))\nword.addEventListener("change", () => console.log("change:", word.value))')),
    snippet('One listener for the form', live(FORM, listen('#form', 'console.log("now in", event.target.id)', 'focusin', 'event'))),
  ],
  readMore: MDN('Web/API/Element/focus_event', 'MDN: focus'),
  challenges: [
    task('easy', 'Help when it is needed', {
      prompt: 'The tip can be seen as long as the field `#code` has the focus, and not otherwise.',
      ...both(PASS, `${find({ code: '#code', tip: '#tip' })}\n`, PASS_JS),
      hint: '`focus` shows it, and `blur` hides it.',
      tests: [['Hidden at first', hidden('#tip')], ['In the field', after([click('#code')], shown('#tip'))], ['With the Tab key, too', after([press('Tab')], shown('#tip'))], ['In the next field, it is gone', after([click('#code'), click('#other')], hidden('#tip'))]],
    }),
    task('easy', 'Start here', {
      prompt: 'When somebody clicks on `Write`, the field appears and has the focus right away, so that they can start to type.',
      ...both('<button id="write">Write</button>\n<div id="box" hidden>\n  <label for="note">Note</label>\n  <input id="note">\n</div>', listen('#write', 'document.querySelector("#box").hidden = false'), listen('#write', 'document.querySelector("#box").hidden = false\ndocument.querySelector("#note").focus()')),
      hint: '`….focus()`, after the box can be seen. Something hidden can\'t get the focus.',
      tests: [['The field is there', after([click('#write')], shown('#note'))], ['It has the focus', after([click('#write')], exists('#note[data-cq-focus]'))]],
    }),
    task('easy', 'Tidy up afterwards', {
      prompt: 'When somebody leaves the field, the spaces at the front and at the end go away.',
      ...both('<label for="name">Name</label>\n<input id="name">\n<button>Next</button>', `${find({ field: '#name' })}\n`, script(find({ field: '#name' }), on('field', 'blur', 'field.value = field.value.trim()'))),
      hint: 'At `blur`: `field.value = field.value.trim()`.',
      tests: [['Tidy', after([type('#name', '  Ada '), click('button')], exists('#name[value="Ada"]'))], ['Not while writing', after([type('#name', 'Ada ')], exists('#name[value="Ada "]'))]],
    }),
    task('medium', 'Don\'t complain too early', {
      prompt: 'This page complains at the first letter. Change it: the message only appears when somebody **leaves** the field without an `@`. And it goes away as soon as there is one, already while they write.',
      ...both(MAIL, script(find({ mail: '#mail', error: '#error' }), on('mail', 'input', 'error.hidden = mail.value.includes("@")')), script(find({ mail: '#mail', error: '#error' }), on('mail', 'blur', 'error.hidden = mail.value.includes("@")'), on('mail', 'input', 'if (mail.value.includes("@")) {\n  error.hidden = true\n}'))),
      hint: 'Two listeners: `blur` decides whether to complain, and `input` can only take the message away.',
      tests: [['Quiet while writing', after([type('#mail', 'ad')], hidden('#error'))], ['It complains at the end', after([type('#mail', 'ad'), click('button')], shown('#error'))], ['All is well', after([type('#mail', 'ada@example.com'), click('button')], hidden('#error'))], ['It goes away while writing', after([type('#mail', 'ad'), click('button'), type('#mail', 'ada@')], hidden('#error'))]],
    }),
    task('medium', 'Where am I?', {
      prompt: 'The label of the field that has the focus is bold: it has the class `here`. One listener for coming and one for going, both on the form.',
      ...both(FORM, `${find({ form: '#form' })}\n`, script(find({ form: '#form' }), on('form', 'focusin', 'document.querySelector(`label[for="${event.target.id}"]`).classList.add("here")', 'event'), on('form', 'focusout', 'document.querySelector(`label[for="${event.target.id}"]`).classList.remove("here")', 'event')), '.here {\n  font-weight: bold;\n}'),
      hint: '`focusin` and `focusout` rise up to the form. The label is the one whose `for` is the `id` of the field.',
      tests: [['In the first field', after([click('#name')], exists('label[for="name"].here'))], ['In the second', after([click('#name'), press('Tab')], exists('label[for="town"].here'))], ['Only one', after([click('#name'), press('Tab')], count('.here', 1))], ['Outside, none', after([click('#name'), click('#out')], count('.here', 0))]],
    }),
    task('medium', 'When it is final', {
      prompt: '`#log` counts the values that are final, and not every letter: at `change`, add an `li` with the value of the field.',
      ...both('<label for="weight">Weight</label>\n<input id="weight" type="number">\n<ul id="log"></ul>', script(find({ weight: '#weight', log: '#log' }), on('weight', 'input', 'log.insertAdjacentHTML("beforeend", `<li>${weight.value} kg</li>`)')), script(find({ weight: '#weight', log: '#log' }), on('weight', 'change', 'log.insertAdjacentHTML("beforeend", `<li>${weight.value} kg</li>`)'))),
      hint: 'Only one word has to be different.',
      tests: [['One value', after([type('#weight', '72')], text('#log li', '72 kg'))], ['It waits for the end', codeHas('"change"|\'change\'')], ['Two values', after([type('#weight', '72'), type('#weight', '71')], count('#log li', 2))]],
    }),
    task('hard', 'Click to edit', {
      prompt: 'A click on the title hides it, and shows the field instead, with the same text and with the focus. When somebody leaves the field, the title comes back, with the new text. If the field is empty, the old text stays.',
      ...both('<h2 id="title">My trip</h2>\n<input id="field" aria-label="Title" hidden>\n<p>Some text</p>', `${find({ title: '#title', field: '#field' })}\n`, script(find({ title: '#title', field: '#field' }), on('title', 'click', 'field.value = title.textContent\ntitle.hidden = true\nfield.hidden = false\nfield.focus()'), on('field', 'blur', 'if (field.value.trim() !== "") {\n  title.textContent = field.value.trim()\n}\nfield.hidden = true\ntitle.hidden = false'))),
      hint: 'First show the field, and only then give it the focus.',
      tests: [['The field has the text', after([click('#title')], exists('#field[value="My trip"]:not([hidden])'))], ['It has the focus', after([click('#title')], exists('#field[data-cq-focus]'))], ['The new title', after([click('#title'), type('#field', 'To Rome'), press('Tab')], text('#title', 'To Rome'))], ['It can be seen again', after([click('#title'), type('#field', 'To Rome'), press('Tab')], shown('#title'))], ['Empty keeps the old one', after([click('#title'), type('#field', ''), press('Tab')], text('#title', 'My trip'))]],
    }),
    task('hard', 'On to the next one', {
      prompt: 'A code has four digits, one in each field. As soon as a field has a digit, the focus goes to the next one. `Backspace` in an **empty** field goes back to the one before. After the last digit, `#info` shows the whole code.',
      ...both('<p id="code">\n  <input aria-label="Digit 1" maxlength="1" size="1">\n  <input aria-label="Digit 2" maxlength="1" size="1">\n  <input aria-label="Digit 3" maxlength="1" size="1">\n  <input aria-label="Digit 4" maxlength="1" size="1">\n</p>\n<p id="info"></p>', 'const fields = [...document.querySelectorAll("#code input")]\n', script('const fields = [...document.querySelectorAll("#code input")]', 'fields.forEach((field, i) => {\n  field.addEventListener("input", () => {\n    if (field.value !== "") {\n      fields[i + 1]?.focus()\n    }\n    if (fields.every((one) => one.value !== "")) {\n      document.querySelector("#info").textContent = fields.map((one) => one.value).join("")\n    }\n  })\n  field.addEventListener("keydown", (event) => {\n    if (event.key === "Backspace" && field.value === "") {\n      fields[i - 1]?.focus()\n    }\n  })\n})')),
      hint: 'With `forEach((field, i) => …)`, you know the number. `fields[i + 1]?.focus()` does nothing if there is no next one.',
      tests: [['To the second field', after([type('#code input:nth-child(1)', '4')], exists('#code input[data-cq-focus]:nth-child(2)'))], ['Back again', after([type('#code input:nth-child(1)', '4'), press('Backspace')], exists('#code input[data-cq-focus]:nth-child(1)'))], ['The whole code', after([type('#code input:nth-child(1)', '4'), type('#code input:nth-child(2)', '0'), type('#code input:nth-child(3)', '7'), type('#code input:nth-child(4)', '2')], text('#info', '4072'))], ['Not before it is complete', after([type('#code input:nth-child(1)', '4'), type('#code input:nth-child(4)', '2')], text('#info', ''))]],
    }),
    task('expert', 'The menu that waits', {
      prompt: 'The menu `#menu` opens when the focus comes into `#nav`, and stays open as long as it is **somewhere** in it. It closes when the focus leaves `#nav` completely. `event.relatedTarget` is the element that gets the focus next (or `null`).',
      ...both('<div id="nav">\n  <button id="open">Menu</button>\n  <div id="menu" hidden>\n    <button>Home</button>\n    <button>Shop</button>\n  </div>\n</div>\n<button id="other">Something else</button>', `${find({ nav: '#nav', menu: '#menu' })}\n`, script(find({ nav: '#nav', menu: '#menu' }), on('nav', 'focusin', 'menu.hidden = false'), on('nav', 'focusout', 'if (!nav.contains(event.relatedTarget)) {\n  menu.hidden = true\n}', 'event'))),
      hint: 'At `focusout`, ask `nav.contains(event.relatedTarget)`. If the next one is also in there, leave the menu open.',
      tests: [['It opens', after([press('Tab')], shown('#menu'))], ['It stays open inside', after([press('Tab'), press('Tab'), press('Tab')], shown('#menu'))], ['It closes outside', after([press('Tab'), press('Tab'), press('Tab'), press('Tab')], hidden('#menu'))], ['With the mouse, too', after([click('#open'), click('#other')], hidden('#menu'))]],
    }),
    task('expert', 'Did you forget something?', {
      prompt: 'Write the whole page: a form with at least two text fields that are `required`, each with a `label`. Right after each field, there is a paragraph with the class `error`, hidden at first.\n\n- whoever leaves a field empty sees its message\n- whoever writes something makes it go away\n- the other messages stay as they are\n- all fields share their listeners',
      hint: '`focusout` and `input` on the form. The message is `event.target.nextElementSibling`. Not every target is a field: ask with `matches("input")`.',
      solution: live('<form id="form">\n  <label for="first">First name</label>\n  <input id="first" required>\n  <p class="error" hidden>Please write your first name.</p>\n  <label for="last">Last name</label>\n  <input id="last" required>\n  <p class="error" hidden>Please write your last name.</p>\n  <button>Send</button>\n</form>', script(find({ form: '#form' }), on('form', 'focusout', 'if (event.target.matches("input")) {\n  event.target.nextElementSibling.hidden = event.target.value.trim() !== ""\n}', 'event'), on('form', 'input', 'if (event.target.value.trim() !== "") {\n  event.target.nextElementSibling.hidden = true\n}', 'event')), '.error {\n  color: firebrick;\n}'),
      tests: [['Two fields with messages', exists('input[required] + .error ~ input[required] + .error')], ['Two labels', exists('label[for] ~ label[for]')], ['Hidden at first', hidden('.error')], ['Left empty', after([click('input[required]'), press('Tab')], shown('input[required] + .error'))], ['Only this message', after([click('input[required]'), press('Tab')], count('.error:not([hidden])', 1))], ['Then something is written', after([click('input[required]'), press('Tab'), type('input[required]', 'Ada')], exists('input[required] + .error[hidden]'))]],
    }),
  ],
  questions: [
    mc('Which event comes when somebody leaves a field?', ['`blur`', '`leave`', '`unfocus`', '`exit`'], 0, 'Its partner is `focus`.'),
    mc('Why is `focus` better than `click` to show a tip for a field?', ['It also comes with the Tab key', 'It is faster', 'It comes twice', '`click` doesn\'t work for fields'], 0, 'Not everybody uses a mouse.', does('<input><p></p>', 'document.querySelector("input").addEventListener("focus", () => {\n  document.querySelector("p").textContent = "here"\n})', after([press('Tab')], text('p', 'here')))),
    mc('Somebody types "cat" into a field and leaves it. How often does `input` come?', ['Three times, once for each letter', 'Once, at the end', 'Never', 'Four times'], 0, '`change` comes once, at the end.'),
    mc('Which event of a field rises, so that the form can hear it?', ['`focusin`', '`focus`', '`blur`', 'None of them'], 0, 'And `focusout` for leaving.', does('<form><input></form><p></p>', 'const p = document.querySelector("p")\ndocument.querySelector("form").addEventListener("focus", () => (p.textContent += "focus"))\ndocument.querySelector("form").addEventListener("focusin", () => (p.textContent += "focusin"))', after([click('input')], text('p', 'focusin')))),
    mc('When is a good moment to complain about a mistake in a field?', ['When the person leaves the field', 'At the first letter', 'Before anything is written', 'Every second'], 0, 'While they write, it can\'t be right yet.'),
    mc('What does `field.focus()` do?', ['It puts the focus into the field', 'It asks whether the field has the focus', 'It makes the field larger', 'It waits for the focus'], 0, 'After that, everything that is typed goes there.', does('<input id="a"><p></p>', 'document.querySelector("#a").focus()\ndocument.querySelector("p").textContent = document.activeElement.id', text('p', 'a'))),
    mc('A field is still hidden when you call `focus()`. What happens?', ['Nothing, it can\'t get the focus', 'It appears', 'There is an error', 'The page scrolls to it'], 0, 'Show it first, then give it the focus.'),
    mc('When does `change` come for a select?', ['Right after another choice', 'Only when the form is sent', 'While the mouse is over it', 'At every key'], 0, 'With a choice, the value is final at once.'),
    qShort('Which property of `document` is the element that has the focus? Write only its name.', ['activeElement', 'document.activeElement'], 'If nothing has it, it is the `body`.'),
  ],
})
