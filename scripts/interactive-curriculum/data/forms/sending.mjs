// Forms: Send and wait. Waiting, not twice, success and failure, trying again, keeping what was typed.
import { after, attribute, click, clicks, code, codeHas, count, exists, hidden, live, makeTopic, mc, MDN, press, qShort, shown, snippet, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, listen, on, script } from '../_script.mjs'

const FORM = '<form id="form">\n  <label>Message <input id="words" name="words"></label>\n  <button id="send">Send</button>\n</form>\n<p id="info" role="status"></p>'
const PARTS = find({ form: '#form', words: '#words', button: '#send', info: '#info' })
const POST = 'function post(text) {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => {\n      if (text === "") {\n        reject(new Error("There is no text"))\n      } else {\n        resolve("ok")\n      }\n    }, 2000)\n  })\n}'
const SEND = on('form', 'submit', 'event.preventDefault()\nbutton.disabled = true\ninfo.textContent = "Sending …"\ntry {\n  await post(words.value)\n  info.textContent = "Thank you!"\n  form.reset()\n} catch (error) {\n  info.textContent = `That didn\'t work: ${error.message}`\n} finally {\n  button.disabled = false\n}', 'event').replace('(event) =>', 'async (event) =>')
const sync = (js) => js.replace('(event) =>', 'async (event) =>')

export default makeTopic({
  id: 'send_wait',
  title: 'Send and wait',
  paragraphs: [
    'On a real site, the data goes to a server. That takes a moment, and sometimes it goes wrong. Here, a function `post` pretends to be the server: it takes two seconds, and gives you a promise. With a real one, `fetch` would be there instead:',
    code(...SEND.split('\n')),
    '**`async` and `await`.** `await post(…)` waits for the answer. For that, the function has to be `async`. The page isn\'t blocked meanwhile.',
    '**Say that something is happening.** Without `Sending …`, people click again.',
    '**Not twice.** Lock the button while you wait. Otherwise, an order may be sent two or three times.',
    '**It can go wrong.** `try` tries it. If the promise is rejected, `catch` gets the error. And `finally` comes in **both** cases. So that\'s the right place to unlock the button.',
    '**Keep what was typed!** Only empty the form if it worked. Nothing is more annoying than writing everything again.',
    '**`role="status"`** on the message makes a screen reader read it out when it changes.',
  ],
  sandboxCode: live(FORM, script(PARTS, POST, SEND)),
  sandboxSnippets: [
    snippet('Three states of a button', live('<button id="save">Save</button>', 'const button = document.querySelector("#save")\n\nbutton.addEventListener("click", () => {\n  button.disabled = true\n  button.textContent = "Saving …"\n  setTimeout(() => {\n    button.textContent = "Saved ✓"\n  }, 1500)\n  setTimeout(() => {\n    button.textContent = "Save"\n    button.disabled = false\n  }, 3000)\n})')),
  ],
  readMore: MDN('Learn_web_development/Extensions/Async_JS/Promises', 'MDN: Promises'),
  challenges: [
    task('easy', 'Something is happening', {
      prompt: 'Right after the click, `#info` should say `Sending …`, before the wait. When it is done, it says `Thank you!`.',
      ...both(FORM, script(PARTS, POST, sync(on('form', 'submit', 'event.preventDefault()\nawait post(words.value)\ninfo.textContent = "Thank you!"', 'event'))), script(PARTS, POST, sync(on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Sending …"\nawait post(words.value)\ninfo.textContent = "Thank you!"', 'event')))),
      hint: 'One line before the `await`.',
      tests: [['Sending', after([type('#words', 'Hi'), click('#send')], text('#info', 'Sending …'))], ['Still sending', after([type('#words', 'Hi'), click('#send'), wait(1500)], text('#info', 'Sending …'))], ['Thank you', after([type('#words', 'Hi'), click('#send'), wait(2100)], text('#info', 'Thank you!'))]],
    }),
    task('easy', 'Too fast', {
      prompt: 'This page says `Thank you!` right away, although nothing has arrived yet. One word is missing before `post`, and one before the function.',
      ...both(FORM, script(PARTS, POST, on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Sending …"\npost(words.value)\ninfo.textContent = "Thank you!"', 'event')), script(PARTS, POST, sync(on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Sending …"\nawait post(words.value)\ninfo.textContent = "Thank you!"', 'event')))),
      hint: '`await` before `post(…)`, and `async` before `(event) =>`.',
      tests: [['It waits', after([type('#words', 'Hi'), click('#send'), wait(1000)], text('#info', 'Sending …'))], ['Then thank you', after([type('#words', 'Hi'), click('#send'), wait(2100)], text('#info', 'Thank you!'))]],
    }),
    task('easy', 'Empty again', {
      prompt: 'When the message has arrived, and only then, the form is empty again.',
      ...both(FORM, script(PARTS, POST, sync(on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Sending …"\nawait post(words.value)\ninfo.textContent = "Thank you!"', 'event'))), script(PARTS, POST, sync(on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Sending …"\nawait post(words.value)\ninfo.textContent = "Thank you!"\nform.reset()', 'event')))),
      hint: '`form.reset()`, after the `await`.',
      tests: [['Still there while sending', after([type('#words', 'Hi'), click('#send'), wait(500)], exists('#words[value="Hi"]'))], ['Then empty', after([type('#words', 'Hi'), click('#send'), wait(2100)], exists('#words[value=""]'))]],
    }),
    task('medium', 'Not twice', {
      prompt: '`#count` shows how many messages have arrived. Whoever clicks three times sends three. Lock the button while it is sending, and unlock it after that.',
      ...both(`${FORM}\n<p>Arrived: <span id="count">0</span></p>`, script(`${PARTS}\nlet arrived = 0`, POST, sync(on('form', 'submit', 'event.preventDefault()\nawait post(words.value)\narrived = arrived + 1\ndocument.querySelector("#count").textContent = arrived', 'event'))), script(`${PARTS}\nlet arrived = 0`, POST, sync(on('form', 'submit', 'event.preventDefault()\nbutton.disabled = true\nawait post(words.value)\narrived = arrived + 1\ndocument.querySelector("#count").textContent = arrived\nbutton.disabled = false', 'event')))),
      hint: '`button.disabled = true` before the `await`, and `false` after it.',
      tests: [['Three clicks, one message', after([type('#words', 'Hi'), ...clicks('#send', 3), wait(2100)], text('#count', '1'))], ['Locked', after([type('#words', 'Hi'), click('#send')], exists('#send[disabled]'))], ['Then free again', after([type('#words', 'Hi'), click('#send'), wait(2100)], count('#send[disabled]', 0))], ['And another one', after([type('#words', 'Hi'), click('#send'), wait(2100), click('#send'), wait(2100)], text('#count', '2'))]],
    }),
    task('medium', 'If it goes wrong', {
      prompt: 'Without a text, `post` goes wrong after two seconds. Then `#info` should say `Please try again`. With a text, it says `Thank you!`.',
      ...both(FORM, script(PARTS, POST, sync(on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Sending …"\nawait post(words.value)\ninfo.textContent = "Thank you!"', 'event'))), script(PARTS, POST, sync(on('form', 'submit', 'event.preventDefault()\ninfo.textContent = "Sending …"\ntry {\n  await post(words.value)\n  info.textContent = "Thank you!"\n} catch {\n  info.textContent = "Please try again"\n}', 'event')))),
      hint: 'Put what can go wrong into `try { … }`, and the message into `catch { … }`.',
      tests: [['Wrong', after([click('#send'), wait(2100)], text('#info', 'Please try again'))], ['Right', after([type('#words', 'Hi'), click('#send'), wait(2100)], text('#info', 'Thank you!'))], ['The second time', after([click('#send'), wait(2100), type('#words', 'Hi'), click('#send'), wait(2100)], text('#info', 'Thank you!'))]],
    }),
    task('medium', 'Locked forever', {
      prompt: 'After something goes wrong, the button here stays locked, and nobody can try again. Move one line, so that it runs in both cases.',
      ...both(FORM, script(PARTS, POST, sync(on('form', 'submit', 'event.preventDefault()\nbutton.disabled = true\ntry {\n  await post(words.value)\n  info.textContent = "Thank you!"\n  button.disabled = false\n} catch {\n  info.textContent = "Please try again"\n}', 'event'))), script(PARTS, POST, sync(on('form', 'submit', 'event.preventDefault()\nbutton.disabled = true\ntry {\n  await post(words.value)\n  info.textContent = "Thank you!"\n} catch {\n  info.textContent = "Please try again"\n} finally {\n  button.disabled = false\n}', 'event')))),
      hint: '`finally { … }` comes after `catch`, and runs whatever happens.',
      tests: [['Free after a mistake', after([click('#send'), wait(2100)], count('#send[disabled]', 0))], ['Free after it worked', after([type('#words', 'Hi'), click('#send'), wait(2100)], count('#send[disabled]', 0))], ['Locked meanwhile', after([click('#send'), wait(500)], exists('#send[disabled]'))]],
    }),
    task('hard', 'Try it three times', {
      prompt: 'This server is moody: it only works the third time. If it goes wrong, the page tries again by itself, but at most three times in all. `#info` says `Try 1`, `Try 2`, `Try 3`, and at the end `Thank you!` or `No luck`.',
      ...both('<button id="send">Send</button>\n<label><input type="checkbox" id="broken"> Broken for good</label>\n<p id="info"></p>', 'const info = document.querySelector("#info")\nlet calls = 0\n\nfunction post() {\n  calls = calls + 1\n  const works = calls % 3 === 0 && !document.querySelector("#broken").checked\n  return new Promise((resolve, reject) => {\n    setTimeout(() => (works ? resolve() : reject(new Error("moody"))), 1000)\n  })\n}\n', script('const info = document.querySelector("#info")\nlet calls = 0', 'function post() {\n  calls = calls + 1\n  const works = calls % 3 === 0 && !document.querySelector("#broken").checked\n  return new Promise((resolve, reject) => {\n    setTimeout(() => (works ? resolve() : reject(new Error("moody"))), 1000)\n  })\n}', 'document.querySelector("#send").addEventListener("click", async () => {\n  for (let i = 1; i <= 3; i += 1) {\n    info.textContent = `Try ${i}`\n    try {\n      await post()\n      info.textContent = "Thank you!"\n      return\n    } catch {\n      info.textContent = "No luck"\n    }\n  }\n})')),
      hint: 'A loop from 1 to 3 with `try` and `catch` in it. If it worked, leave with `return`.',
      tests: [['The first try', after([click('#send')], text('#info', 'Try 1'))], ['The second', after([click('#send'), wait(1100)], text('#info', 'Try 2'))], ['It worked', after([click('#send'), wait(3100)], text('#info', 'Thank you!'))], ['No luck', after([click('#broken'), click('#send'), wait(3100)], text('#info', 'No luck'))]],
    }),
    task('hard', 'Never mind', {
      prompt: 'While it is sending, the button `#stop` can be seen. A click on it means: I don\'t want to any more. Then `#info` says `Stopped`, the button `Send` is free again, and when the answer comes later, nothing changes any more. The text stays in the field.',
      ...both(`${FORM}\n<button id="stop" hidden>Stop</button>`, script(`${PARTS}\nconst stop = document.querySelector("#stop")`, POST) + '\n', script(`${PARTS}\nconst stop = document.querySelector("#stop")\nlet current = 0`, POST, 'function waiting(yes) {\n  button.disabled = yes\n  stop.hidden = !yes\n}', sync(on('form', 'submit', 'event.preventDefault()\ncurrent = current + 1\nconst mine = current\nwaiting(true)\ninfo.textContent = "Sending …"\nawait post(words.value)\nif (mine !== current) {\n  return\n}\nwaiting(false)\ninfo.textContent = "Thank you!"\nform.reset()', 'event')), on('stop', 'click', 'current = current + 1\nwaiting(false)\ninfo.textContent = "Stopped"'))),
      hint: 'Give each sending a number. After the `await`, compare it with the current one: if somebody has stopped it, the number is another one.',
      tests: [['Stop can be seen', after([type('#words', 'Hi'), click('#send')], shown('#stop'))], ['Stopped', after([type('#words', 'Hi'), click('#send'), wait(500), click('#stop')], text('#info', 'Stopped'))], ['And it stays so', after([type('#words', 'Hi'), click('#send'), wait(500), click('#stop'), wait(3000)], text('#info', 'Stopped'))], ['The text, too', after([type('#words', 'Hi'), click('#send'), wait(500), click('#stop'), wait(3000)], exists('#words[value="Hi"]'))], ['Without stopping', after([type('#words', 'Hi'), click('#send'), wait(2100)], text('#info', 'Thank you!'))], ['Again after stopping', after([type('#words', 'Hi'), click('#send'), click('#stop'), click('#send'), wait(2100)], text('#info', 'Thank you!'))], ['Stop is hidden at the end', after([type('#words', 'Hi'), click('#send'), wait(2100)], hidden('#stop'))]],
    }),
    task('expert', 'One after the other', {
      prompt: 'Each message goes to the list `#list` right away, with the class `waiting`, and the field is free for the next one. The server only takes **one** message at a time, each for two seconds, in their order. When a message has arrived, its class `waiting` goes away.',
      ...both('<form id="form">\n  <label>Message <input id="words"></label>\n  <button id="send">Send</button>\n</form>\n<ul id="list"></ul>', 'const list = document.querySelector("#list")\n\nfunction post(text) {\n  return new Promise((resolve) => setTimeout(resolve, 2000))\n}\n', script('const list = document.querySelector("#list")\nlet busy = false', 'function post(text) {\n  return new Promise((resolve) => setTimeout(resolve, 2000))\n}', 'async function work() {\n  if (busy) {\n    return\n  }\n  busy = true\n  let item = list.querySelector(".waiting")\n  while (item) {\n    await post(item.textContent)\n    item.classList.remove("waiting")\n    item = list.querySelector(".waiting")\n  }\n  busy = false\n}', listen('#form', 'event.preventDefault()\nconst field = document.querySelector("#words")\nif (field.value.trim() === "") {\n  return\n}\nconst item = document.createElement("li")\nitem.textContent = field.value\nitem.classList.add("waiting")\nlist.append(item)\nfield.value = ""\nwork()', 'submit', 'event')), '.waiting {\n  opacity: 0.5;\n}'),
      hint: 'An `async` function `work()` goes on as long as there is something with the class `waiting`. A variable `busy` makes sure that it only runs once at a time.',
      tests: [['On the list at once', after([type('#words', 'A'), press('Enter')], exists('#list li.waiting'))], ['The field is free', after([type('#words', 'A'), press('Enter')], exists('#words[value=""]'))], ['Arrived', after([type('#words', 'A'), press('Enter'), wait(2100)], count('.waiting', 0))], ['The second one still waits', after([type('#words', 'A'), press('Enter'), type('#words', 'B'), press('Enter'), wait(2100)], text('.waiting', 'B'))], ['Then both', after([type('#words', 'A'), press('Enter'), type('#words', 'B'), press('Enter'), wait(4100)], count('.waiting', 0))], ['A later one, too', after([type('#words', 'A'), press('Enter'), wait(3000), type('#words', 'B'), press('Enter'), wait(2100)], count('.waiting', 0))]],
    }),
    task('expert', 'Write to us', {
      prompt: 'Write the whole page: a form `#form` with a field `#mail` (an email, `required`), a `textarea` `#words` (`required`), a button `#send`, and a paragraph `#info` with the role `status`. The function `post(text)` takes one second, and goes wrong if the text contains `spam`.\n\n- while it is sending, the button is locked and says `Sending …`\n- after that, it says `Send` again, and is free, whatever happened\n- if it worked, `#info` says `Thank you!`, and the form is empty\n- if not, it says `Please try again`, and everything that was typed is still there',
      hint: 'Write `post` with `new Promise((resolve, reject) => setTimeout(…, 1000))`. `text.includes("spam")` decides. Then `try`, `catch` and `finally`.',
      solution: live('<form id="form">\n  <label>Email <input id="mail" type="email" required></label>\n  <label>Message <textarea id="words" required></textarea></label>\n  <button id="send">Send</button>\n</form>\n<p id="info" role="status"></p>', script(PARTS, 'function post(text) {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => (text.includes("spam") ? reject(new Error("No spam")) : resolve()), 1000)\n  })\n}', sync(on('form', 'submit', 'event.preventDefault()\nbutton.disabled = true\nbutton.textContent = "Sending …"\ntry {\n  await post(words.value)\n  info.textContent = "Thank you!"\n  form.reset()\n} catch {\n  info.textContent = "Please try again"\n} finally {\n  button.disabled = false\n  button.textContent = "Send"\n}', 'event')))),
      tests: [['Labels', exists('label')], ['The message is read out', exists('#info[role="status"]')], ['While sending', after([type('#mail', 'a@b.c'), type('#words', 'Hi'), click('#send')], text('#send', 'Sending …'))], ['Thank you', after([type('#mail', 'a@b.c'), type('#words', 'Hi'), click('#send'), wait(1100)], text('#info', 'Thank you!'))], ['The form is empty', after([type('#mail', 'a@b.c'), type('#words', 'Hi'), click('#send'), wait(1100)], exists('#mail[value=""]'))], ['Wrong', after([type('#mail', 'a@b.c'), type('#words', 'spam!'), click('#send'), wait(1100)], text('#info', 'Please try again'))], ['Nothing is lost', after([type('#mail', 'a@b.c'), type('#words', 'spam!'), click('#send'), wait(1100)], exists('#mail[value="a@b.c"]'))], ['Free again', after([type('#mail', 'a@b.c'), type('#words', 'spam!'), click('#send'), wait(1100)], exists('#send:not([disabled])'))]],
    }),
  ],
  questions: [
    mc('What does `await post(text)` do?', ['It waits until the promise is done', 'It stops the whole browser', 'It sends the text twice', 'It waits for a click'], 0, 'The rest of the page still works meanwhile.'),
    mc('What does a function need, so that `await` works in it?', ['The word `async`', 'A name', 'A parameter', 'A `return`'], 0, '`async (event) => { … }`'),
    mc('Why do you lock the button while sending?', ['So that nothing is sent twice', 'So that it is faster', 'So that nobody reads the text', 'The browser asks for it'], 0, 'Impatient people click again.'),
    mc('When does `finally` run?', ['Always, whether it worked or not', 'Only if it worked', 'Only if it went wrong', 'Before `try`'], 0, 'That\'s the right place to clean up.', does('<p></p>', 'const p = document.querySelector("p")\ntry {\n  throw new Error("x")\n} catch {\n  p.textContent += "a"\n} finally {\n  p.textContent += "b"\n}', text('p', 'ab'))),
    mc('Sending went wrong. What about the text in the form?', ['It has to stay there', 'It should be deleted', 'It should be sent again and again', 'It moves to the console'], 0, 'Nobody wants to write it a second time.'),
    mc('What does `role="status"` do on a message?', ['A screen reader reads it out when it changes', 'It makes the text green', 'It hides the message', 'It sends the message'], 0, 'Not everybody sees that something has changed.'),
    mc('What does `reject(new Error("moody"))` cause at the `await`?', ['The code goes on in `catch`', 'The code goes on in the next line', 'Nothing at all', 'The page is closed'], 0, '`error.message` is then "moody".'),
    mc('On a real site, which function sends data to a server?', ['`fetch`', '`post`', '`send`', '`submit`'], 0, 'It also gives you a promise. In these lessons, nothing leaves the page.'),
    qShort('Which word catches the error if something in `try` goes wrong?', 'catch', 'After it, there can be a `finally`.'),
  ],
})
