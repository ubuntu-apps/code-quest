// Forms side quest (medium): The boat trip. Price, seats, dependent fields, own messages, sending, a ticket.
import { after, click, clicks, count, exists, hidden, live, makeProject, mc, press, qShort, shown, snippet, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const FORM = '<form id="form" novalidate>\n  <label>Name <input id="name" name="name"></label>\n  <p class="error" id="name-error"></p>\n  <label>Boat\n    <select id="boat" name="boat">\n      <option value="">Choose …</option>\n      <option value="sun" data-price="20" data-seats="6">Sunset ($20)</option>\n      <option value="whale" data-price="45" data-seats="2">Whales ($45)</option>\n    </select>\n  </label>\n  <p class="error" id="boat-error"></p>\n  <label>People <input id="people" name="people" type="number" min="1" value="1"></label>\n  <p class="error" id="people-error"></p>\n  <p>Price: <b id="price">$0</b></p>\n  <button id="send">Book</button>\n</form>\n<p id="info" role="status"></p>'
const PARTS = find({ form: '#form', nameField: '#name', boat: '#boat', people: '#people', price: '#price', button: '#send', info: '#info' })
const CSS = '.error {\n  margin: 0;\n  color: firebrick;\n}'
const PRICE = 'function update() {\n  const chosen = boat.selectedOptions[0]\n  price.textContent = `$${(chosen.dataset.price ?? 0) * people.value}`\n}'
const HEAR = 'form.addEventListener("input", update)'
const CHECK = 'function check() {\n  const seats = Number(boat.selectedOptions[0].dataset.seats ?? 0)\n  const many = Number(people.value)\n  const messages = {\n    name: nameField.value.trim() === "" ? "What is your name?" : "",\n    boat: boat.value === "" ? "Which boat?" : "",\n    people: many < 1 ? "At least one" : boat.value && many > seats ? `Only ${seats} seats` : "",\n  }\n  for (const [id, message] of Object.entries(messages)) {\n    document.querySelector(`#${id}-error`).textContent = message\n  }\n  return Object.values(messages).every((message) => message === "")\n}'
const good = [type('#name', 'Ada'), type('#boat', 'sun'), type('#people', '3')]

export default makeProject('medium', {
  id: 'proj_boat',
  title: 'The boat trip',
  paragraphs: [
    'Captain Nora takes people out to sea, and needs a form for the bookings. It should be friendly, and never lose what somebody has typed:',
    '- the price, while people choose\n- messages in plain words, next to the fields\n- no more people than there are seats\n- a moment of waiting, and then a ticket',
    '**The chosen option.** `boat.selectedOptions[0]` is the `option` that is chosen now. Its notes know the price and the seats.',
    '**One object for all the messages.** Each field has its message, or an empty text. `every` then asks whether all are empty.',
  ],
  sandboxCode: live(FORM, script(PARTS, PRICE, HEAR), CSS),
  sandboxSnippets: [
    snippet('The chosen option', live('<select id="boat" aria-label="Boat">\n  <option data-price="20">Sunset</option>\n  <option data-price="45">Whales</option>\n</select>', script(find({ boat: '#boat' }), on('boat', 'change', 'console.log(boat.value, boat.selectedOptions[0].dataset.price)')))),
  ],
  challenges: [
    task('easy', 'What does it cost?', {
      prompt: '`#price` always shows the price of the boat times the people: `$60`. As long as no boat is chosen, it says `$0`.',
      ...both(FORM, `${PARTS}\n`, script(PARTS, PRICE, HEAR), CSS),
      hint: '`boat.selectedOptions[0].dataset.price`. The first option has no such note, so take 0 with `?? 0`.',
      tests: [['Three to the sunset', after([type('#boat', 'sun'), type('#people', '3')], text('#price', '$60'))], ['Two to the whales', after([type('#people', '2'), type('#boat', 'whale')], text('#price', '$90'))], ['No boat again', after([type('#boat', 'sun'), type('#boat', '')], text('#price', '$0'))]],
    }),
    task('medium', 'In plain words', {
      prompt: 'On sending, the messages appear next to their fields: `What is your name?`, `Which boat?`, and `At least one` if there are fewer than one person. If everything is right, they are empty, and `#info` says `Booked!`.',
      ...both(FORM, script(PARTS, PRICE, HEAR, on('form', 'submit', 'event.preventDefault()\n', 'event')), script(PARTS, PRICE, HEAR, CHECK, on('form', 'submit', 'event.preventDefault()\ninfo.textContent = check() ? "Booked!" : ""', 'event')), CSS),
      hint: 'Work out three messages, and write them down. Decide only at the end.',
      tests: [['The name', after([click('#send')], text('#name-error', 'What is your name?'))], ['The boat, at the same time', after([click('#send')], text('#boat-error', 'Which boat?'))], ['Nobody', after([type('#people', '0'), click('#send')], text('#people-error', 'At least one'))], ['Booked', after([...good, click('#send')], text('#info', 'Booked!'))], ['The messages are gone', after([click('#send'), ...good, click('#send')], text('#name-error', ''))]],
    }),
    task('medium', 'Not enough seats', {
      prompt: 'Each boat has a number of seats, in `data-seats`. The field `#people` gets it as its `max`, as soon as a boat is chosen. If the number is too large then, it is made smaller at once, and the price fits.',
      ...both(FORM, script(PARTS, PRICE, HEAR), script(PARTS, PRICE, on('boat', 'change', 'const seats = boat.selectedOptions[0].dataset.seats\npeople.max = seats ?? ""\nif (seats && Number(people.value) > Number(seats)) {\n  people.value = seats\n}\nupdate()'), HEAR), CSS),
      hint: 'At `change` of the boat. Compare **numbers**: as texts, `"10" > "6"` is `false`. At the end, call `update()`.',
      tests: [['The most', after([type('#boat', 'whale')], exists('#people[max="2"]'))], ['Made smaller', after([type('#people', '5'), type('#boat', 'whale')], exists('#people[value="2"]'))], ['The price fits', after([type('#people', '5'), type('#boat', 'whale')], text('#price', '$90'))], ['Ten are more than six', after([type('#people', '10'), type('#boat', 'sun')], exists('#people[value="6"]'))], ['Few are fine', after([type('#people', '2'), type('#boat', 'sun')], exists('#people[value="2"]'))]],
    }),
    task('hard', 'Who comes along?', {
      prompt: 'If more than one person comes, Nora needs the other names. `#others` always has one text field for each **further** person: none for 1, two for 3. What was typed already stays when more come.',
      ...both(FORM.replace('  <p>Price:', '  <div id="others"></div>\n  <p>Price:'), script(PARTS, PRICE, HEAR) + '\n', script(PARTS, PRICE, HEAR, 'const others = document.querySelector("#others")', on('people', 'input', 'const wanted = Math.max(0, Number(people.value) - 1)\nwhile (others.children.length > wanted) {\n  others.lastElementChild.remove()\n}\nwhile (others.children.length < wanted) {\n  const field = document.createElement("input")\n  field.name = "other"\n  field.setAttribute("aria-label", `Person ${others.children.length + 2}`)\n  others.append(field)\n}')), CSS),
      hint: 'Two `while` loops: take away what is too much, and add what is missing. Don\'t build everything anew, or the names are gone.',
      tests: [['None for one', after([type('#people', '1')], count('#others input', 0))], ['Two for three', after([type('#people', '3')], count('#others input', 2))], ['Fewer again', after([type('#people', '3'), type('#people', '2')], count('#others input', 1))], ['The name stays', after([type('#people', '2'), type('#others input', 'Bo'), type('#people', '4')], exists('#others input:nth-child(1)[value="Bo"]'))], ['An empty field', after([type('#people', '')], count('#others input', 0))]],
    }),
    task('hard', 'Please wait', {
      prompt: 'Now it is sent. `book()` takes two seconds, and goes wrong if somebody chooses the whales: they are sold out. While it is sending, the button is locked. After that, `#info` says `Booked!` and the form is empty, or it says why it went wrong (`error.message`), and nothing is lost.',
      ...both(FORM, script(PARTS, 'function book() {\n  const soldOut = boat.value === "whale"\n  return new Promise((resolve, reject) => {\n    setTimeout(() => (soldOut ? reject(new Error("The whales are sold out")) : resolve()), 2000)\n  })\n}', on('form', 'submit', 'event.preventDefault()\n', 'event')), script(PARTS, 'function book() {\n  const soldOut = boat.value === "whale"\n  return new Promise((resolve, reject) => {\n    setTimeout(() => (soldOut ? reject(new Error("The whales are sold out")) : resolve()), 2000)\n  })\n}', on('form', 'submit', 'event.preventDefault()\nbutton.disabled = true\ninfo.textContent = "One moment …"\ntry {\n  await book()\n  info.textContent = "Booked!"\n  form.reset()\n} catch (error) {\n  info.textContent = error.message\n} finally {\n  button.disabled = false\n}', 'event').replace('(event) =>', 'async (event) =>')), CSS),
      hint: '`async (event) => { … }`, and in it `try`, `catch (error)` and `finally`.',
      tests: [['Locked', after([...good, click('#send'), wait(1000)], exists('#send[disabled]'))], ['Booked', after([...good, click('#send'), wait(2100)], text('#info', 'Booked!'))], ['The form is empty', after([...good, click('#send'), wait(2100)], exists('#name[value=""]'))], ['Sold out', after([type('#name', 'Ada'), type('#boat', 'whale'), click('#send'), wait(2100)], text('#info', 'The whales are sold out'))], ['Nothing is lost', after([type('#name', 'Ada'), type('#boat', 'whale'), click('#send'), wait(2100)], exists('#name[value="Ada"]'))], ['Free again', after([type('#boat', 'whale'), click('#send'), wait(2100)], count('#send[disabled]', 0))]],
    }),
    task('expert', 'The ticket', {
      prompt: 'Everything together: on sending, check the name and the boat (messages as before). If something is wrong, the focus goes to the first wrong field. If all is right, the form is hidden, and `#ticket` appears with an `h2` (the name) and a `p`: `3 people, sun, $60`. For one, it says `1 person`. `#again` in the ticket hides it, and shows the empty form again.',
      ...both(`${FORM}\n<section id="ticket" hidden>\n  <h2></h2>\n  <p></p>\n  <button id="again">Another one</button>\n</section>`, `${script(PARTS, PRICE, HEAR, CHECK)}\nconst ticket = document.querySelector("#ticket")\n`, script(PARTS, PRICE, HEAR, CHECK, 'const ticket = document.querySelector("#ticket")', 'function swap(done) {\n  form.hidden = done\n  ticket.hidden = !done\n}', on('form', 'submit', 'event.preventDefault()\nif (!check()) {\n  const wrong = [...form.querySelectorAll(".error")].find((error) => error.textContent !== "")\n  wrong.previousElementSibling.querySelector("input, select").focus()\n  return\n}\nconst many = Number(people.value)\nticket.querySelector("h2").textContent = nameField.value\nticket.querySelector("p").textContent = `${many} ${many === 1 ? "person" : "people"}, ${boat.value}, ${price.textContent}`\nswap(true)', 'event'), listen('#again', 'form.reset()\nupdate()\nswap(false)\nnameField.focus()')), CSS),
      hint: 'The first message that isn\'t empty stands right after the label of its field: `error.previousElementSibling.querySelector("input, select")`.',
      tests: [['The focus on the name', after([click('#send')], exists('#name[data-cq-focus]'))], ['Then on the boat', after([type('#name', 'Ada'), click('#send')], exists('#boat[data-cq-focus]'))], ['The ticket', after([...good, click('#send')], text('#ticket h2', 'Ada'))], ['What is on it', after([...good, click('#send')], text('#ticket p', '3 people, sun, $60'))], ['One person', after([type('#name', 'Bo'), type('#boat', 'whale'), click('#send')], text('#ticket p', '1 person, whale, $45'))], ['The form is hidden', after([...good, click('#send')], hidden('#form'))], ['Another one', after([...good, click('#send'), click('#again')], exists('#form:not([hidden]) #name[value=""]'))], ['The price is new, too', after([...good, click('#send'), click('#again')], text('#price', '$0'))]],
    }),
  ],
  questions: [
    mc('What is `boat.selectedOptions[0]`?', ['The option that is chosen now', 'The first option in the list', 'The price', 'The text of the select'], 0, 'With its notes, which the `value` doesn\'t have.', does('<select><option>a</option><option data-x="7" selected>b</option></select><p></p>', 'document.querySelector("p").textContent = document.querySelector("select").selectedOptions[0].dataset.x', text('p', '7'))),
    mc('What is `"10" > "6"`, as two texts?', ['`false`', '`true`', 'An error', '`4`'], 0, 'Texts are compared sign by sign, and 1 comes before 6.', does('<p></p>', 'document.querySelector("p").textContent = "10" > "6"', text('p', 'false'))),
    mc('The number of people changes from 2 to 4. Why not build all the fields for the names anew?', ['The names that were typed would be gone', 'It isn\'t possible', 'There would be too many', 'It is forbidden for forms'], 0, 'Only add what is missing.'),
    mc('What does `messages.every((message) => message === "")` ask?', ['Whether all the messages are empty', 'Whether one message is empty', 'How many messages there are', 'Which message is first'], 0, 'Only then the form is right.'),
    mc('After a mistake, where should the focus go?', ['To the first field that is wrong', 'To the last field', 'To the top of the page', 'To the button'], 0, 'Then people can repair it right away.'),
    qShort('Which function empties the whole form? Write only its name.', 'reset', 'Prices and messages that your script wrote stay. Repair those yourself.'),
  ],
})
