// Remembering things: Nothing gets lost. Drafts while typing, saving later, telling so, sending and clearing, warnings.
import { after, attribute, click, clicks, code, codeHas, count, exists, focused, hidden, live, makeTopic, mc, MDN, qShort, reload, reopen, saved, shown, snippet, store, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const PAGE = '<form id="form">\n  <label for="words">Your letter</label>\n  <textarea id="words" rows="4"></textarea>\n  <button>Send</button>\n</form>\n<p id="info" role="status"></p>'
const FIND = find({ words: '#words', info: '#info' })
const LOAD = 'words.value = localStorage.getItem("draft") ?? ""'
const HEAR = on('words', 'input', 'localStorage.setItem("draft", words.value)')
const SEND = listen('#form', 'event.preventDefault()\nlocalStorage.removeItem("draft")\nwords.value = ""\ninfo.textContent = "Sent!"', 'submit', 'event')
const LATER = 'let timer = 0\n\nwords.addEventListener("input", () => {\n  info.textContent = "Typing …"\n  clearTimeout(timer)\n  timer = setTimeout(() => {\n    localStorage.setItem("draft", words.value)\n    info.textContent = "Saved"\n  }, 1000)\n})'

export default makeTopic({
  id: 'drafts',
  title: 'Nothing gets lost',
  paragraphs: [
    'Somebody has been writing for half an hour, and then the browser closes. Whoever has experienced that never forgets it. Three lines of yours can prevent it: keep a **draft**.',
    code(LOAD, '', ...HEAR.split('\n')),
    '**After sending, throw the draft away.** Otherwise, the old text is there again next time.',
    code('localStorage.removeItem("draft")'),
    '**Not at every letter.** For a long text, wait until somebody has stopped typing for a second:',
    code('clearTimeout(timer)', 'timer = setTimeout(save, 1000)'),
    '**But don\'t wait too long.** Whoever leaves the page within this second would lose the last words. When the field loses the focus (`change`), save at once.',
    '**Say so.** A small "Saved" takes away the worry. With `role="status"`, screen readers read it out as well.',
    '**Several texts?** Then each needs a key of its own, such as `draft-7` for the answer to message 7.',
    '**No passwords, no card numbers.** Drafts are for texts, and not for secrets.',
  ],
  sandboxCode: live(PAGE, script(FIND, LOAD, LATER, SEND)),
  sandboxSnippets: [
    snippet('At every letter', live(PAGE, script(FIND, LOAD, HEAR, SEND))),
  ],
  readMore: MDN('Web/API/HTMLElement/input_event', 'MDN: The input event'),
  challenges: [
    task('easy', 'Keep it', {
      prompt: 'Save the text at every `input` under `draft`, and put it back into the field at the start.',
      ...both(PAGE, FIND + '\n', script(FIND, LOAD, HEAR)),
      hint: 'Two parts: one line for loading, and a listener that saves.',
      tests: [['Saved', after([type('#words', 'Dear Ada')], saved('draft', 'Dear Ada'))], ['It is back', after([type('#words', 'Dear Ada'), reload()], text('#words', 'Dear Ada'))], ['Empty at first', text('#words', '')]],
    }),
    task('easy', 'Sent and still there', {
      prompt: 'The letter has been sent, but after loading, it is in the field again. Throw the draft away when it is sent.',
      ...both(PAGE, script(FIND, LOAD, HEAR, SEND.replace('  localStorage.removeItem("draft")\n', '')), script(FIND, LOAD, HEAR, SEND)),
      hint: '`localStorage.removeItem("draft")`, in the listener for `submit`.',
      tests: [['Sent', after([type('#words', 'Hi'), click('#form button')], text('#info', 'Sent!'))], ['Thrown away', after([type('#words', 'Hi'), click('#form button')], saved('draft', null))], ['Empty after loading', after([type('#words', 'Hi'), click('#form button'), reload()], text('#words', ''))], ['Not sent: still there', after([type('#words', 'Hi'), reload()], text('#words', 'Hi'))]],
    }),
    task('easy', 'You have a draft', {
      prompt: 'If a draft is loaded, `#info` says `Your draft is back`. On the first visit, and with an empty draft, it says nothing.',
      ...both(PAGE, script(FIND, LOAD, HEAR), script(FIND, LOAD, 'if (words.value !== "") {\n  info.textContent = "Your draft is back"\n}', HEAR)),
      hint: 'After loading, look at `words.value`.',
      tests: [['The first visit', text('#info', '')], ['With a draft', after([type('#words', 'Hi'), reload()], text('#info', 'Your draft is back'))], ['An empty one', after([type('#words', 'Hi'), type('#words', ''), reload()], text('#info', ''))]],
    }),
    task('medium', 'One second later', {
      prompt: 'Only save when nobody has typed for a second. As long as somebody types, `#info` says `Typing …`, and then `Saved`.',
      ...both(PAGE, script(FIND, LOAD, HEAR), script(FIND, LOAD, LATER)),
      hint: 'Each `input` stops the old timer, and starts a new one.',
      tests: [['Typing', after([type('#words', 'Hi')], text('#info', 'Typing …'))], ['Not saved yet', after([type('#words', 'Hi'), wait(900)], saved('draft', null))], ['Saved', after([type('#words', 'Hi'), wait(1000)], text('#info', 'Saved'))], ['Typing again', after([type('#words', 'Hi'), wait(900), type('#words', 'Hi A'), wait(900)], saved('draft', null))], ['The whole text', after([type('#words', 'Hi'), wait(900), type('#words', 'Hi Ada'), wait(1000), reload()], text('#words', 'Hi Ada'))]],
    }),
    task('medium', 'All the fields', {
      prompt: 'The form has three fields. Save them together as one object under `draft`, with their names, and fill them again after loading. Only one listener, on the form.',
      ...both('<form id="form">\n  <label>To <input name="to"></label>\n  <label>About <input name="about"></label>\n  <label>Text <textarea name="text"></textarea></label>\n</form>', 'const form = document.querySelector("#form")\n', script('const form = document.querySelector("#form")', 'const draft = JSON.parse(localStorage.getItem("draft")) ?? {}\nfor (const [name, value] of Object.entries(draft)) {\n  form.elements[name].value = value\n}', on('form', 'input', 'localStorage.setItem("draft", JSON.stringify(Object.fromEntries(new FormData(form))))')), 'label {\n  display: block;\n}'),
      hint: '`Object.fromEntries(new FormData(form))` has all the fields. Go through it with `Object.entries` when loading.',
      tests: [['Saved', after([type('[name="to"]', 'Ada'), type('[name="text"]', 'Hi')], saved('draft', { to: 'Ada', about: '', text: 'Hi' }))], ['Back again', after([type('[name="to"]', 'Ada'), reload()], exists('[name="to"][value="Ada"]'))], ['The big one', after([type('[name="text"]', 'Hi'), reload()], text('[name="text"]', 'Hi'))]],
    }),
    task('medium', 'Really everything?', {
      prompt: '`#clear` throws the text away. But a click is quickly done: so keep the old text under `draft-old`, and show `#undo`, which brings it back into the field and the draft. `#undo` is hidden if there is nothing to bring back.',
      ...both('<label for="words">Your story</label>\n<textarea id="words"></textarea>\n<button id="clear">Clear</button>\n<button id="undo">Bring it back</button>', script('const words = document.querySelector("#words")', LOAD, HEAR), script('const words = document.querySelector("#words")\nconst undo = document.querySelector("#undo")', LOAD + '\nundo.hidden = localStorage.getItem("draft-old") === null', HEAR, 'function put(text) {\n  words.value = text\n  localStorage.setItem("draft", text)\n}', listen('#clear', 'if (words.value === "") {\n  return\n}\nlocalStorage.setItem("draft-old", words.value)\nput("")\nundo.hidden = false'), on('undo', 'click', 'put(localStorage.getItem("draft-old"))\nlocalStorage.removeItem("draft-old")\nundo.hidden = true'))),
      hint: 'If the field is empty already, `#clear` shouldn\'t do anything. Otherwise, a second click would overwrite the old text with nothing.',
      tests: [['Nothing to bring back', hidden('#undo')], ['Cleared', after([type('#words', 'Once'), click('#clear')], saved('draft', ''))], ['Back', after([type('#words', 'Once'), click('#clear'), click('#undo')], text('#words', 'Once'))], ['Even after loading', after([type('#words', 'Once'), click('#clear'), reload(), click('#undo')], text('#words', 'Once'))], ['Clicked twice', after([type('#words', 'Once'), ...clicks('#clear', 2), click('#undo')], text('#words', 'Once'))], ['Hidden again', after([type('#words', 'Once'), click('#clear'), click('#undo')], hidden('#undo'))], ['And saved', after([type('#words', 'Once'), click('#clear'), click('#undo')], saved('draft', 'Once'))]],
    }),
    task('hard', 'Each its own', {
      prompt: 'Three messages, one field for the answer. `#who` chooses the message. Each has a draft of its own, under `draft-1`, `draft-2` and `draft-3`. When somebody changes to another message, its draft is in the field. An empty draft isn\'t kept.',
      ...both('<label>Answer to\n  <select id="who">\n    <option value="1">Ada</option>\n    <option value="2">Bo</option>\n    <option value="3">Cid</option>\n  </select>\n</label>\n<textarea id="words" aria-label="Answer"></textarea>', find({ who: '#who', words: '#words' }) + '\n', script(find({ who: '#who', words: '#words' }), 'const key = () => `draft-${who.value}`', 'function load() {\n  words.value = localStorage.getItem(key()) ?? ""\n}', on('words', 'input', 'if (words.value === "") {\n  localStorage.removeItem(key())\n} else {\n  localStorage.setItem(key(), words.value)\n}'), 'who.addEventListener("change", load)\nload()')),
      hint: 'A function for the key: `` const key = () => `draft-${who.value}` ``. It always gives the one that is right at the moment.',
      tests: [['For Ada', after([type('#words', 'Hi Ada')], saved('draft-1', 'Hi Ada'))], ['For Bo', after([type('#words', 'Hi Ada'), type('#who', '2'), type('#words', 'Hi Bo')], saved('draft-2', 'Hi Bo'))], ['Empty for Bo', after([type('#words', 'Hi Ada'), type('#who', '2')], text('#words', ''))], ['Back to Ada', after([type('#words', 'Hi Ada'), type('#who', '2'), type('#who', '1')], text('#words', 'Hi Ada'))], ['After loading', after([type('#who', '3'), type('#words', 'Hi Cid'), reload(), type('#who', '3')], text('#words', 'Hi Cid'))], ['Not kept', after([type('#words', 'Hi'), type('#words', '')], saved('draft-1', null))]],
    }),
    task('hard', 'It didn\'t go out', {
      prompt: 'Here, sending takes a second, and `#broken` decides whether it goes wrong. The draft may only be thrown away when the letter has **really** arrived. While it is being sent, the button is disabled, and `#info` says `Sending …`. Then `Sent!` with an empty field, or `Not sent. Your text is safe.` with the text still there.',
      ...both('<label><input id="broken" type="checkbox"> No internet</label>\n' + PAGE, script(FIND, 'function send(text) {\n  const works = !document.querySelector("#broken").checked\n  return new Promise((resolve, reject) => {\n    setTimeout(() => (works ? resolve(text) : reject(new Error("offline"))), 1000)\n  })\n}', LOAD, HEAR, SEND), script(FIND + '\nconst button = document.querySelector("#form button")', 'function send(text) {\n  const works = !document.querySelector("#broken").checked\n  return new Promise((resolve, reject) => {\n    setTimeout(() => (works ? resolve(text) : reject(new Error("offline"))), 1000)\n  })\n}', LOAD, HEAR, 'document.querySelector("#form").addEventListener("submit", async (event) => {\n  event.preventDefault()\n  button.disabled = true\n  info.textContent = "Sending …"\n  try {\n    await send(words.value)\n    localStorage.removeItem("draft")\n    words.value = ""\n    info.textContent = "Sent!"\n  } catch {\n    info.textContent = "Not sent. Your text is safe."\n  }\n  button.disabled = false\n})')),
      hint: '`removeItem` belongs after the `await`, in the `try`. If it goes wrong, this line is never reached.',
      tests: [['Sending', after([type('#words', 'Hi'), click('#form button')], text('#info', 'Sending …'))], ['Not twice', after([type('#words', 'Hi'), click('#form button')], exists('#form button[disabled]'))], ['Still safe', after([type('#words', 'Hi'), click('#form button')], saved('draft', 'Hi'))], ['Sent', after([type('#words', 'Hi'), click('#form button'), wait(1000)], text('#info', 'Sent!'))], ['Thrown away', after([type('#words', 'Hi'), click('#form button'), wait(1000)], saved('draft', null))], ['It went wrong', after([click('#broken'), type('#words', 'Hi'), click('#form button'), wait(1000)], text('#info', 'Not sent. Your text is safe.'))], ['The text is there', after([click('#broken'), type('#words', 'Hi'), click('#form button'), wait(1000), reload()], text('#words', 'Hi'))], ['Try again', after([click('#broken'), type('#words', 'Hi'), click('#form button'), wait(1000), click('#broken'), click('#form button'), wait(1000)], text('#info', 'Sent!'))]],
    }),
    task('expert', 'Once for every field', {
      prompt: 'Write `keepDraft(field, key)`: it loads the draft into the field, saves it a second after the last letter, and **at once** on `change`. An empty field takes the key out. It gives back a function that forgets the draft, and stops a waiting timer. The page uses it for two fields.',
      ...both('<label>Title <input id="title"></label>\n<label>Text <textarea id="body"></textarea></label>\n<button id="done">Done</button>', script(find({ title: '#title', body: '#body' }), 'function keepDraft(field, key) {\n  return () => {}\n}', 'const forgetTitle = keepDraft(title, "draft-title")\nconst forgetBody = keepDraft(body, "draft-body")', listen('#done', 'forgetTitle()\nforgetBody()\ntitle.value = ""\nbody.value = ""')), script(find({ title: '#title', body: '#body' }), 'function keepDraft(field, key) {\n  let timer = 0\n  field.value = localStorage.getItem(key) ?? ""\n\n  function save() {\n    clearTimeout(timer)\n    if (field.value === "") {\n      localStorage.removeItem(key)\n    } else {\n      localStorage.setItem(key, field.value)\n    }\n  }\n\n  field.addEventListener("input", () => {\n    clearTimeout(timer)\n    timer = setTimeout(save, 1000)\n  })\n  field.addEventListener("change", save)\n\n  return () => {\n    clearTimeout(timer)\n    localStorage.removeItem(key)\n  }\n}', 'const forgetTitle = keepDraft(title, "draft-title")\nconst forgetBody = keepDraft(body, "draft-body")', listen('#done', 'forgetTitle()\nforgetBody()\ntitle.value = ""\nbody.value = ""')), 'label {\n  display: block;\n}'),
      hint: 'The timer is a variable in `keepDraft`, so each field has its own. `save` is used by both listeners.',
      tests: [['Saved', after([type('#title', 'Cats')], saved('draft-title', 'Cats'))], ['The other one', after([type('#body', 'Once')], saved('draft-body', 'Once'))], ['Both are back', after([type('#title', 'Cats'), type('#body', 'Once'), reload()], exists('#title[value="Cats"]'))], ['The text, too', after([type('#title', 'Cats'), type('#body', 'Once'), reload()], text('#body', 'Once'))], ['Done', after([type('#title', 'Cats'), click('#done'), wait(2000)], saved('draft-title', null))], ['Empty', after([type('#title', 'Cats'), type('#title', '')], saved('draft-title', null))], ['A timer', codeHas('setTimeout')], ['It is stopped', codeHas('clearTimeout')]],
    }),
    task('expert', 'The comment box', {
      prompt: 'Write the whole page: a form `#form` with a `textarea` `#words`, a `button`, a paragraph `#left` and a paragraph `#info`, and a list `#comments`.\n\n- the draft is saved under `draft`, half a second (500 ms) after the last letter, and then `#info` says `Saved`\n- `#left` says how many of 200 letters are left: `200 left`, also right after loading. With too many, the button is disabled\n- sending adds an `li` to `#comments`, empties the field, throws the draft away, and `#left` is right again. An empty text (or only spaces) isn\'t sent\n- the comments themselves are saved under `comments`, as a list, and are there again after loading',
      hint: 'When sending, also stop the timer: otherwise it saves the draft again, half a second later.',
      solution: live('<form id="form">\n  <label for="words">Your comment</label>\n  <textarea id="words" rows="3"></textarea>\n  <p id="left"></p>\n  <button>Send</button>\n</form>\n<p id="info" role="status"></p>\n<ul id="comments"></ul>', script(FIND + '\nconst comments = JSON.parse(localStorage.getItem("comments")) ?? []\nlet timer = 0', 'function draw() {\n  const left = 200 - words.value.length\n  document.querySelector("#left").textContent = `${left} left`\n  document.querySelector("#form button").disabled = left < 0\n  document.querySelector("#comments").replaceChildren(...comments.map((comment) => {\n    const item = document.createElement("li")\n    item.textContent = comment\n    return item\n  }))\n}', on('words', 'input', 'info.textContent = ""\nclearTimeout(timer)\ntimer = setTimeout(() => {\n  localStorage.setItem("draft", words.value)\n  info.textContent = "Saved"\n}, 500)\ndraw()'), listen('#form', 'event.preventDefault()\nif (words.value.trim() === "") {\n  return\n}\nclearTimeout(timer)\ncomments.push(words.value.trim())\nlocalStorage.setItem("comments", JSON.stringify(comments))\nlocalStorage.removeItem("draft")\nwords.value = ""\ndraw()', 'submit', 'event'), LOAD + '\ndraw()'), '#comments {\n  overflow-wrap: anywhere;\n}'),
      tests: [['200', text('#left', '200 left')], ['Counted', after([type('#words', 'Hello')], text('#left', '195 left'))], ['Saved', after([type('#words', 'Hello'), wait(500)], text('#info', 'Saved'))], ['The draft is back', after([type('#words', 'Hello'), wait(500), reload()], text('#words', 'Hello'))], ['With the number', after([type('#words', 'Hello'), wait(500), reload()], text('#left', '195 left'))], ['Too long', after([type('#words', 'x'.repeat(201))], exists('#form button[disabled]'))], ['Sent', after([type('#words', 'Hello'), click('#form button')], text('#comments li', 'Hello'))], ['No draft any more', after([type('#words', 'Hello'), wait(500), click('#form button'), wait(1000)], saved('draft', null))], ['Not even later', after([type('#words', 'Hello'), click('#form button'), wait(1000), reload()], text('#words', ''))], ['The number again', after([type('#words', 'Hello'), click('#form button')], text('#left', '200 left'))], ['Only spaces', after([type('#words', '   '), click('#form button')], count('#comments li', 0))], ['The comments stay', after([type('#words', 'Hello'), click('#form button'), reload()], text('#comments li', 'Hello'))]],
    }),
  ],
  questions: [
    mc('When do you throw a draft away?', ['When the text has really been sent', 'When the page starts', 'After a minute', 'At every letter'], 0, 'If sending goes wrong, somebody still needs it.'),
    mc('Why wait a second before saving?', ['So that it isn\'t saved at every single letter', 'So that people can think', 'Because the cupboard is slow to open', 'It looks nicer'], 0, 'One time is enough, when somebody stops typing.'),
    mc('What does `clearTimeout(timer)` do at each `input`?', ['It stops the old waiting, so that it starts anew', 'It empties the field', 'It saves at once', 'It deletes the draft'], 0, 'Only the last timer gets to the end.'),
    mc('Why also save on `change`?', ['Somebody may leave within that second', '`input` doesn\'t work with texts', '`change` is faster', 'Only `change` knows the text'], 0, 'It happens when the field loses the focus.'),
    mc('There are ten messages, each with an answer. How do you keep the drafts?', ['With a key of its own for each, such as `draft-7`', 'All under `draft`', 'Only the first one', 'In ten browsers'], 0, 'Otherwise, one overwrites the other.'),
    mc('Which field should never have a draft?', ['The password', 'The letter', 'The title', 'The comment'], 0, 'Everybody at this computer could read it.'),
    mc('A form is sent, but the draft comes back a second later. Why?', ['A timer was still waiting, and saved it again', 'The browser has a copy', '`removeItem` is slow', 'It was sent twice'], 0, 'So stop the timer as well.'),
    mc('What is `role="status"` for, on the small "Saved"?', ['Screen readers read it out when it appears', 'It makes it green', 'It saves the text', 'It hides it'], 0, 'Without moving the focus away.'),
    qShort('Which event tells you about every letter that is typed into a field?', 'input', 'And `change` comes when the field is left.'),
  ],
})
