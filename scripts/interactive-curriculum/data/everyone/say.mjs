// Pages for everyone: Say it aloud. role=status and role=alert, messages that are heard, not too many, loading, counts.
import { after, attribute, click, clicks, code, codeHas, codeHasNot, count, exists, focused, hidden, live, logged, makeTopic, mc, MDN, press, qShort, reload, saved, shown, snippet, store, style, task, text, type, wait } from '../_builders.mjs'
import { both, does, each, find, gives, listen, on, script } from '../_script.mjs'

export default makeTopic({
  id: 'say_it',
  title: 'Say what has happened',
  paragraphs: [
    'You save something, and at the bottom appears "Saved". Whoever sees the page knows. Whoever hears it doesn\'t: a screen reader reads where the focus is, and the message is somewhere else.',
    '**`role="status"` makes a message heard.** As soon as its text changes, it is read aloud, when there is a pause:',
    code('<p id="info" role="status"></p>'),
    code('info.textContent = "Saved"'),
    '**`role="alert"` interrupts at once.** That is only for what can\'t wait: "Your connection is gone". Use it seldom.',
    '**The element has to be there from the beginning,** empty. Then change its text. If you only add the finished message, many screen readers miss it.',
    '**Not too much.** Who reports every single letter, or each second of a clock, makes the page impossible to listen to. Wait until somebody stops typing, and only say the result: "12 found".',
    '**The same text twice** is no change, and isn\'t read. If it happens again, say something new, such as "Copied again", or a number.',
    '**And say it in words:** a green tick or a red frame alone can\'t be heard.',
  ],
  sandboxCode: live('<button id="save">Save</button>\n<p id="info" role="status"></p>', script('let times = 0', listen('#save', 'times = times + 1\ndocument.querySelector("#info").textContent = times === 1 ? "Saved" : `Saved ${times} times`'))),
  sandboxSnippets: [
    snippet('Only when somebody has stopped typing', live('<label>Search <input id="search"></label>\n<p id="info" role="status"></p>', 'const names = ["Ada", "Bo", "Cleo", "Dana"]\nlet timer = null\ndocument.querySelector("#search").addEventListener("input", (event) => {\n  clearTimeout(timer)\n  timer = setTimeout(() => {\n    const words = event.target.value.toLowerCase()\n    const found = names.filter((one) => one.toLowerCase().includes(words))\n    document.querySelector("#info").textContent = `${found.length} found`\n  }, 500)\n})')),
  ],
  readMore: MDN('Web/Accessibility/ARIA/Reference/Roles/status_role', 'MDN: status role'),
  challenges: [
    task('easy', 'Let it be heard', {
      prompt: 'The message `#info` appears, but nobody hears it. Give it the right `role`, so that it is read aloud when there is a pause.',
      starter: live('<button id="save">Save</button>\n<p id="info"></p>', listen('#save', 'document.querySelector("#info").textContent = "Saved"')),
      solution: live('<button id="save">Save</button>\n<p id="info" role="status"></p>', listen('#save', 'document.querySelector("#info").textContent = "Saved"')),
      hint: '`role="status"`, in the HTML, so that it is there from the beginning.',
      tests: [['Status', attribute('#info', 'role', 'status')], ['Saved', after([click('#save')], text('#info', 'Saved'))]],
    }),
    task('easy', 'It has to be there already', {
      prompt: 'This page builds a new message with each click. Many screen readers miss it. Put an empty `<p id="info" role="status"></p>` into the HTML, and only change its text. Then there is never more than one message, too.',
      starter: live('<button id="add">Into the basket</button>', listen('#add', 'const info = document.createElement("p")\ninfo.id = "info"\ninfo.textContent = "It is in the basket"\ndocument.body.append(info)')),
      solution: live('<button id="add">Into the basket</button>\n<p id="info" role="status"></p>', listen('#add', 'document.querySelector("#info").textContent = "It is in the basket"')),
      hint: 'No `createElement` any more, only `textContent`.',
      tests: [['There from the beginning', exists('#info[role="status"]')], ['Empty at first', text('#info', '')], ['The message', after([click('#add')], text('#info', 'It is in the basket'))], ['Only one', after(clicks('#add', 2), count('#info', 1))]],
    }),
    task('easy', 'Not only a color', {
      prompt: 'After the click, the frame only turns green or red. Say it in words, too: `Right!` or `Not quite. Try again.` in `#info`, which is a status.',
      starter: live('<label>7 × 8 = <input id="field"></label>\n<button id="check">Check</button>\n<p id="info"></p>', listen('#check', 'const field = document.querySelector("#field")\nfield.style.borderColor = field.value === "56" ? "green" : "red"')),
      solution: live('<label>7 × 8 = <input id="field"></label>\n<button id="check">Check</button>\n<p id="info" role="status"></p>', listen('#check', 'const field = document.querySelector("#field")\nconst right = field.value === "56"\nfield.style.borderColor = right ? "green" : "red"\ndocument.querySelector("#info").textContent = right ? "Right!" : "Not quite. Try again."')),
      hint: 'A variable `right` is good for both: the color and the words.',
      tests: [['Right', after([type('#field', '56'), click('#check')], text('#info', 'Right!'))], ['Wrong', after([type('#field', '54'), click('#check')], text('#info', 'Not quite. Try again.'))], ['It is heard', attribute('#info', 'role', 'status')]],
    }),
    task('medium', 'Once more', {
      prompt: '`#copy` says `Copied`. At the second click, the text stays the same, and nothing is heard. So from the second time on, it should say how often: `Copied 2 times`, `Copied 3 times`.',
      ...both('<button id="copy">Copy</button>\n<p id="info" role="status"></p>', listen('#copy', 'document.querySelector("#info").textContent = "Copied"'), script('let times = 0', listen('#copy', 'times = times + 1\ndocument.querySelector("#info").textContent = times === 1 ? "Copied" : `Copied ${times} times`'))),
      hint: 'Count with a variable `times`.',
      tests: [['Once', after([click('#copy')], text('#info', 'Copied'))], ['Twice', after(clicks('#copy', 2), text('#info', 'Copied 2 times'))], ['Three times', after(clicks('#copy', 3), text('#info', 'Copied 3 times'))]],
    }),
    task('medium', 'Please don\'t interrupt', {
      prompt: 'The list is filtered with each letter, that\'s fine. But the message `#info` should only come when nobody has typed for half a second (500): `2 found`, or `Nothing found`. Until then, the old text stays.',
      ...both('<label>Search <input id="search"></label>\n<p id="info" role="status"></p>\n<ul id="list"></ul>', script('const names = ["Ada", "Adam", "Bo", "Cleo"]\nconst field = document.querySelector("#search")', 'function draw() {\n  const found = names.filter((one) => one.toLowerCase().includes(field.value.toLowerCase()))\n  document.querySelector("#list").replaceChildren(...found.map((one) => {\n    const item = document.createElement("li")\n    item.textContent = one\n    return item\n  }))\n  document.querySelector("#info").textContent = `${found.length} found`\n}', 'field.addEventListener("input", draw)'), script('const names = ["Ada", "Adam", "Bo", "Cleo"]\nconst field = document.querySelector("#search")\nlet timer = null', 'function draw() {\n  const found = names.filter((one) => one.toLowerCase().includes(field.value.toLowerCase()))\n  document.querySelector("#list").replaceChildren(...found.map((one) => {\n    const item = document.createElement("li")\n    item.textContent = one\n    return item\n  }))\n  clearTimeout(timer)\n  timer = setTimeout(() => {\n    document.querySelector("#info").textContent = found.length === 0 ? "Nothing found" : `${found.length} found`\n  }, 500)\n}', 'field.addEventListener("input", draw)')),
      hint: '`clearTimeout(timer)`, then a new `setTimeout`. So each letter starts the waiting anew.',
      tests: [['The list at once', after([type('#search', 'ad')], count('#list li', 2))], ['Quiet for now', after([type('#search', 'ad'), wait(400)], text('#info', ''))], ['Then it is said', after([type('#search', 'ad'), wait(500)], text('#info', '2 found'))], ['Each letter waits anew', after([type('#search', 'a'), wait(300), type('#search', 'ad'), wait(300)], text('#info', ''))], ['Nothing', after([type('#search', 'x'), wait(500)], text('#info', 'Nothing found'))]],
    }),
    task('medium', 'Urgent or not?', {
      prompt: 'There are two places for messages: `#calm` with `role="status"`, and `#urgent` with `role="alert"`. Write `say(words, urgent)`: it puts the words into the right one, and empties the other one.',
      starter: live('<button id="save">Save</button>\n<button id="cut">Pull the plug</button>\n<p id="calm"></p>\n<p id="urgent"></p>', script('function say(words, urgent) {\n  \n}', listen('#save', 'say("Saved", false)'), listen('#cut', 'say("No connection!", true)'))),
      solution: live('<button id="save">Save</button>\n<button id="cut">Pull the plug</button>\n<p id="calm" role="status"></p>\n<p id="urgent" role="alert"></p>', script('function say(words, urgent) {\n  document.querySelector("#calm").textContent = urgent ? "" : words\n  document.querySelector("#urgent").textContent = urgent ? words : ""\n}', listen('#save', 'say("Saved", false)'), listen('#cut', 'say("No connection!", true)'))),
      hint: 'And don\'t forget the two roles in the HTML.',
      tests: [['Calm', after([click('#save')], text('#calm[role="status"]', 'Saved'))], ['Urgent', after([click('#cut')], text('#urgent[role="alert"]', 'No connection!'))], ['The other one is empty', after([click('#save'), click('#cut')], text('#calm', ''))], ['And back', after([click('#cut'), click('#save')], text('#urgent', ''))]],
    }),
    task('hard', 'It is loading …', {
      prompt: 'Loading takes 2 seconds. At once, `#info` says `Loading …`, `#list` gets `aria-busy="true"`, and `#load` can\'t be pressed twice (use `aria-disabled`, so that the focus stays). When it is there: `3 recipes loaded`, `aria-busy="false"`, and the button works again. If it takes longer than 1 second, `#info` says `Still loading …` in between.',
      ...both('<button id="load">Load</button>\n<p id="info" role="status"></p>\n<ul id="list" aria-busy="false"></ul>', script('const load = () => new Promise((resolve) => setTimeout(resolve, 2000, ["Soup", "Cake", "Bread"]))', listen('#load', 'const recipes = await load()\ndocument.querySelector("#list").innerHTML = recipes.map((one) => `<li>${one}</li>`).join("")')).replace('"click", () =>', '"click", async () =>'), script('const load = () => new Promise((resolve) => setTimeout(resolve, 2000, ["Soup", "Cake", "Bread"]))', find({ button: '#load', info: '#info', list: '#list' }), 'function setBusy(busy) {\n  list.ariaBusy = busy\n  button.ariaDisabled = busy\n}', on('button', 'click', 'if (button.ariaDisabled === "true") {\n  return\n}\nsetBusy(true)\ninfo.textContent = "Loading …"\nconst timer = setTimeout(() => {\n  info.textContent = "Still loading …"\n}, 1000)\nconst recipes = await load()\nclearTimeout(timer)\nlist.innerHTML = recipes.map((one) => `<li>${one}</li>`).join("")\ninfo.textContent = `${recipes.length} recipes loaded`\nsetBusy(false)').replace('() => {\n  if', 'async () => {\n  if'))),
      hint: 'Leave the listener at once if `aria-disabled` is `"true"`. The timer for "Still loading …" has to be stopped with `clearTimeout` when it is there.',
      tests: [['At once', after([click('#load')], text('#info', 'Loading …'))], ['Busy', after([click('#load')], attribute('#list', 'aria-busy', 'true'))], ['The focus stays', after([click('#load')], focused('#load'))], ['It takes a while', after([click('#load'), wait(1000)], text('#info', 'Still loading …'))], ['There', after([click('#load'), wait(2000)], text('#info', '3 recipes loaded'))], ['Not busy any more', after([click('#load'), wait(2000)], attribute('#list', 'aria-busy', 'false'))], ['Not twice', after([click('#load'), wait(1500), click('#load'), wait(500)], text('#info', '3 recipes loaded'))], ['Later again', after([click('#load'), wait(2000), click('#load')], text('#info', 'Loading …'))]],
    }),
    task('hard', 'The clock that talks', {
      prompt: 'The time that is left is on the page each second, in `#left`. That stays, but isn\'t read aloud. `#info` is a status, and only says something at the start (`Started: 1 minute`), at 30 and at 10 seconds (`30 seconds left`), and at the end (`Time is up`). In between, its text doesn\'t change.',
      starter: live('<button id="start">Start</button>\n<p id="left" role="status">60</p>\n<p id="info"></p>', listen('#start', 'let left = 60\nconst timer = setInterval(() => {\n  left = left - 1\n  document.querySelector("#left").textContent = left\n  if (left === 0) {\n    clearInterval(timer)\n  }\n}, 1000)')),
      solution: live('<button id="start">Start</button>\n<p id="left">60</p>\n<p id="info" role="status"></p>', script('const moments = {\n  30: "30 seconds left",\n  10: "10 seconds left",\n  0: "Time is up",\n}', listen('#start', 'const info = document.querySelector("#info")\ninfo.textContent = "Started: 1 minute"\nlet left = 60\nconst timer = setInterval(() => {\n  left = left - 1\n  document.querySelector("#left").textContent = left\n  if (moments[left]) {\n    info.textContent = moments[left]\n  }\n  if (left === 0) {\n    clearInterval(timer)\n  }\n}, 1000)'))),
      hint: 'Take the role away from `#left`, and give it to `#info`. An object `{ 30: "…", 10: "…", 0: "…" }` knows what to say when.',
      tests: [['Quiet', count('#left[role]', 0)], ['It is heard here', attribute('#info', 'role', 'status')], ['Started', after([click('#start')], text('#info', 'Started: 1 minute'))], ['In between, nothing', after([click('#start'), wait(20000)], text('#info', 'Started: 1 minute'))], ['The clock goes on', after([click('#start'), wait(20000)], text('#left', '40'))], ['Half', after([click('#start'), wait(35000)], text('#info', '30 seconds left'))], ['Nearly', after([click('#start'), wait(50000)], text('#info', '10 seconds left'))], ['Up', after([click('#start'), wait(61000)], text('#info', 'Time is up'))]],
    }),
    task('expert', 'One after the other', {
      prompt: 'If three messages come at the same moment, only the last one is heard. Write `say(words)`: the messages wait in a line, and each stays for 2 seconds in `#info` before the next one comes. After the last one, `#info` is empty again. The same message that is just waiting at the end of the line isn\'t added again.',
      ...both('<button id="three">Three at once</button>\n<button id="same">The same twice</button>\n<p id="info" role="status"></p>', script('const info = document.querySelector("#info")', 'function say(words) {\n  info.textContent = words\n}', listen('#three', 'say("Saved")\nsay("Sent")\nsay("Tidied up")'), listen('#same', 'say("Hello")\nsay("Wait")\nsay("Wait")')), script('const info = document.querySelector("#info")\nconst line = []\nlet timer = null', 'function next() {\n  const words = line.shift()\n  info.textContent = words ?? ""\n  timer = words === undefined ? null : setTimeout(next, 2000)\n}', 'function say(words) {\n  if (line.at(-1) === words) {\n    return\n  }\n  line.push(words)\n  if (timer === null) {\n    next()\n  }\n}', listen('#three', 'say("Saved")\nsay("Sent")\nsay("Tidied up")'), listen('#same', 'say("Hello")\nsay("Wait")\nsay("Wait")'))),
      hint: 'A list `line`: `push` puts a message at the end, `shift` takes the first one. `next()` shows one, and calls itself again after 2 seconds.',
      tests: [['The first at once', after([click('#three')], text('#info', 'Saved'))], ['Then the second', after([click('#three'), wait(2000)], text('#info', 'Sent'))], ['Then the third', after([click('#three'), wait(4000)], text('#info', 'Tidied up'))], ['Then quiet', after([click('#three'), wait(6000)], text('#info', ''))], ['Not twice', after([click('#same'), wait(4000)], text('#info', ''))], ['Later again', after([click('#three'), wait(7000), click('#same')], text('#info', 'Hello'))]],
    }),
    task('expert', 'The basket that tells', {
      prompt: 'Write the whole page: at least two things to buy, each an `li` in `#things` with a button; its name is `Add` and the thing. In the basket `#basket`, each thing is there once, with its number, such as `Tea × 2`, and a button to take **all** of it out: `Remove` and the thing.\n\n`#info` is a status, and says what has happened, always with the new number: `Tea added, 2 things in the basket` or `Tea removed, 1 thing in the basket`. After removing, the focus is on `#info`\'s neighbor, the heading `#title` of the basket.',
      hint: 'The basket is an object or a `Map`: name and number. One function `inWords(many)` for `1 thing` or `2 things`.',
      solution: live('<ul id="things"></ul>\n<h2 id="title" tabindex="-1">Basket</h2>\n<p id="info" role="status"></p>\n<ul id="basket"></ul>', script('const things = ["Tea", "Cake", "Soup"]\nconst basket = new Map()', 'function rowWith(words, buttonWords, onClick) {\n  const item = document.createElement("li")\n  const button = document.createElement("button")\n  button.textContent = buttonWords\n  button.addEventListener("click", onClick)\n  item.append(words, button)\n  return item\n}', 'function tell(what) {\n  const many = [...basket.values()].reduce((sum, one) => sum + one, 0)\n  document.querySelector("#info").textContent = `${what}, ${many} ${many === 1 ? "thing" : "things"} in the basket`\n}', 'function draw() {\n  document.querySelector("#basket").replaceChildren(...[...basket].map(([thing, many]) => (\n    rowWith(`${thing} × ${many} `, `Remove ${thing}`, () => {\n      basket.delete(thing)\n      draw()\n      tell(`${thing} removed`)\n      document.querySelector("#title").focus()\n    })\n  )))\n}', 'document.querySelector("#things").append(...things.map((thing) => (\n  rowWith("", `Add ${thing}`, () => {\n    basket.set(thing, (basket.get(thing) ?? 0) + 1)\n    draw()\n    tell(`${thing} added`)\n  })\n)))')),
      tests: [['Quiet at first', text('#info[role="status"]', '')], ['A row', after([click('#things li:nth-child(1) button')], count('#basket li', 1))], ['The same again', after([...clicks('#things li:nth-child(1) button', 2)], count('#basket li', 1))], ['Two kinds', after([click('#things li:nth-child(1) button'), click('#things li:nth-child(2) button')], count('#basket li', 2))], ['Removed', after([...clicks('#things li:nth-child(1) button', 2), click('#basket li button')], count('#basket li', 0))], ['The focus', after([click('#things li:nth-child(1) button'), click('#basket li button')], focused('#title'))]],
    }),
  ],
  questions: [
    mc('What does `role="status"` do?', ['Its new text is read aloud when there is a pause', 'It makes the text green', 'It saves the page', 'It interrupts at once'], 0, 'For "Saved", "12 found" and the like.'),
    mc('When do you use `role="alert"`?', ['Only for what can\'t wait', 'For every message', 'For headings', 'For decoration'], 0, 'It interrupts what is just being read.'),
    mc('Why should the empty element be there from the beginning?', ['Many screen readers only notice when its text changes', 'It looks nicer', 'It is shorter', 'Otherwise it is an error'], 0, 'A finished message that is added is often missed.'),
    mc('A clock counts down each second in a status. What is it like?', ['Impossible to listen to', 'Helpful', 'Silent', 'It stops'], 0, 'Say only the important moments.'),
    mc('The text of a status is set to the same words as before. What is heard?', ['Mostly nothing', 'It twice', 'An error', 'The whole page'], 0, 'It is no change. Say something new.'),
    mc('A search with a list: when do you say how many were found?', ['When somebody has stopped typing', 'At each letter', 'Never', 'Before typing'], 0, 'With `setTimeout` and `clearTimeout`.'),
    mc('A field gets a red frame because of a mistake. What is missing?', ['Words that say what is wrong', 'A second frame', 'A sound', 'Nothing'], 0, 'Not everybody sees red, and nobody can hear it.'),
    mc('What does `aria-busy="true"` say about a list?', ['It is just being loaded or changed', 'It is full', 'It is popular', 'It is locked for ever'], 0, 'Then a screen reader can wait until it is ready.'),
    qShort('Which value of `role` do you give to the message "Saved"? `role="___"`', 'status', 'It is read when there is a pause.'),
  ],
})
