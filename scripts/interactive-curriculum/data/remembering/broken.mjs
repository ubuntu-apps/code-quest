// Remembering things: If it is broken. try/catch around parse, wrong kinds, missing fields, a full cupboard, no storage at all.
import { after, click, clicks, code, codeHas, count, exists, live, logged, makeTopic, mc, MDN, qShort, reload, saved, shown, snippet, store, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, script } from '../_script.mjs'

const LOAD = 'function load(key, otherwise) {\n  try {\n    return JSON.parse(localStorage.getItem(key)) ?? otherwise\n  } catch {\n    return otherwise\n  }\n}'
const SHOW = 'document.querySelector("#info").textContent = `${tasks.length} tasks`'

export default makeTopic({
  id: 'broken_data',
  title: 'If it is broken',
  paragraphs: [
    'What comes out of the cupboard isn\'t always what you put in. Perhaps an older version of your page has saved it, or somebody has changed it by hand, or only half of it is there. `JSON.parse` stops with an error then, and the page stays empty. **Every time.** Even loading it again doesn\'t help, because the broken text is still there.',
    'So always load with a net under it:',
    code(...LOAD.split('\n')),
    '**`try`** tries it. If something goes wrong, **`catch`** takes over, and gives back the first values. The page works again.',
    '**It can be right JSON, and still wrong:** a number instead of a list, or an object in which something is missing. Ask for the kind: `Array.isArray(list)`, `typeof age === "number"`.',
    '**Fill in what is missing:** `{ ...fresh, ...saved }`. New settings that didn\'t exist last year get their first value.',
    '**Saving can go wrong as well:** the cupboard has room for about 5 million letters, and some browsers don\'t allow it at all. Then `setItem` throws an error. The page should go on without saving, and say so.',
  ],
  sandboxCode: live('<p id="info"></p>\n<button id="break">Break it</button>', script(LOAD, 'const tasks = load("tasks", [])', SHOW, listen('#break', 'localStorage.setItem("tasks", "[oh no")\ndocument.querySelector("#info").textContent = "Broken. Now press Start again."'))),
  sandboxSnippets: [
    snippet('Too much', live('<p>Look at the console.</p>', 'try {\n  localStorage.setItem("big", "x".repeat(10_000_000))\n} catch (error) {\n  console.log(error.name)\n}\nconsole.log("The page goes on.")')),
  ],
  readMore: MDN('Web/JavaScript/Reference/Statements/try...catch', 'MDN: try...catch'),
  challenges: [
    task('easy', 'A net under it', {
      prompt: 'If the saved text is broken, this page stops. Put a `try` around loading: if it goes wrong, `tasks` is an empty list.',
      ...both('<p id="info"></p>', script('let tasks = JSON.parse(localStorage.getItem("tasks") ?? "[]")', SHOW), script('let tasks\ntry {\n  tasks = JSON.parse(localStorage.getItem("tasks") ?? "[]")\n} catch {\n  tasks = []\n}', SHOW)),
      hint: '`let tasks`, and then `try { tasks = … } catch { tasks = [] }`.',
      tests: [['The first visit', text('#info', '0 tasks')], ['Good data', after([store('tasks', '["a","b"]'), reload()], text('#info', '2 tasks'))], ['Broken data', after([store('tasks', '["a","b'), reload()], text('#info', '0 tasks'))], ['Not even JSON', after([store('tasks', 'hello'), reload()], text('#info', '0 tasks'))]],
    }),
    task('easy', 'A function for it', {
      prompt: 'Write `load(key, otherwise)`: it gives back what is saved, or `otherwise` if nothing is there **or** if it is broken.',
      ...both('<p>Look at the console.</p>', 'function load(key, otherwise) {\n  return otherwise\n}\n\nlocalStorage.setItem("good", "[1,2]")\nlocalStorage.setItem("bad", "[1,2")\nconsole.log("good:", load("good", []).length)\nconsole.log("bad:", load("bad", []).length)\nconsole.log("none:", load("none", "nothing"))', `${LOAD}\n\nlocalStorage.setItem("good", "[1,2]")\nlocalStorage.setItem("bad", "[1,2")\nconsole.log("good:", load("good", []).length)\nconsole.log("bad:", load("bad", []).length)\nconsole.log("none:", load("none", "nothing"))`),
      hint: '`return JSON.parse(localStorage.getItem(key)) ?? otherwise`, in a `try`.',
      tests: [['Good', logged('good: 2')], ['Bad', logged('bad: 0')], ['Nothing', logged('none: nothing')]],
    }),
    task('easy', 'What is missing', {
      prompt: 'Whoever was here last year has saved only `{ "size": 20 }`. The new setting `color` is missing, and `#info` says `undefined`. Fill in what is missing from `fresh`.',
      ...both('<p id="info"></p>', 'const fresh = { size: 16, color: "blue" }\nconst settings = JSON.parse(localStorage.getItem("settings")) ?? fresh\ndocument.querySelector("#info").textContent = `${settings.size}, ${settings.color}`', 'const fresh = { size: 16, color: "blue" }\nconst settings = { ...fresh, ...JSON.parse(localStorage.getItem("settings")) }\ndocument.querySelector("#info").textContent = `${settings.size}, ${settings.color}`'),
      hint: '`{ ...fresh, ...JSON.parse(…) }`: first the first values, then what is saved over them.',
      tests: [['The first visit', text('#info', '16, blue')], ['From last year', after([store('settings', '{"size":20}'), reload()], text('#info', '20, blue'))], ['From today', after([store('settings', '{"size":20,"color":"red"}'), reload()], text('#info', '20, red'))]],
    }),
    task('medium', 'Right JSON, wrong kind', {
      prompt: '`5` and `{}` are right JSON as well, but not lists. Only take over what is saved if it really is a list, otherwise an empty one.',
      ...both('<ul id="list"></ul>', script(LOAD, 'const names = load("names", [])', 'document.querySelector("#list").append(...names.map((name) => {\n  const item = document.createElement("li")\n  item.textContent = name\n  return item\n}))'), script(LOAD, 'const found = load("names", [])\nconst names = Array.isArray(found) ? found : []', 'document.querySelector("#list").append(...names.map((name) => {\n  const item = document.createElement("li")\n  item.textContent = name\n  return item\n}))')),
      hint: '`Array.isArray(found) ? found : []`',
      tests: [['A list', after([store('names', '["Ada","Bo"]'), reload()], count('#list li', 2))], ['A number', after([store('names', '5'), reload()], count('#list li', 0))], ['An object', after([store('names', '{"a":1}'), reload()], count('#list li', 0))], ['Nothing', count('#list li', 0)]],
    }),
    task('medium', 'Only the good ones', {
      prompt: 'In the list, some entries are damaged. Keep only those that have a `name` that is a text, and an `age` that is a number. `#info` says how many had to be left out: `2 left out`, or nothing if there are none.',
      ...both('<ul id="list"></ul>\n<p id="info"></p>', script(LOAD, 'const people = load("people", [])', 'document.querySelector("#list").append(...people.map((person) => {\n  const item = document.createElement("li")\n  item.textContent = `${person.name}, ${person.age}`\n  return item\n}))'), script(LOAD, 'const found = load("people", [])\nconst people = found.filter((person) => typeof person?.name === "string" && typeof person?.age === "number")', 'document.querySelector("#list").append(...people.map((person) => {\n  const item = document.createElement("li")\n  item.textContent = `${person.name}, ${person.age}`\n  return item\n}))', 'const out = found.length - people.length\ndocument.querySelector("#info").textContent = out > 0 ? `${out} left out` : ""')),
      hint: '`typeof person?.name === "string"`. The question mark helps if an entry is `null`.',
      tests: [['All good', after([store('people', '[{"name":"Ada","age":36}]'), reload()], text('#list li', 'Ada, 36'))], ['Nothing to say', after([store('people', '[{"name":"Ada","age":36}]'), reload()], text('#info', ''))], ['Two damaged', after([store('people', '[{"name":"Ada"},{"name":"Bo","age":9},{"name":7,"age":7}]'), reload()], text('#info', '2 left out'))], ['The good one', after([store('people', '[{"name":"Ada"},{"name":"Bo","age":9},{"name":7,"age":7}]'), reload()], text('#list li:only-child', 'Bo, 9'))], ['An empty entry', after([store('people', '[null,{"name":"Bo","age":9}]'), reload()], count('#list li', 1))]],
    }),
    task('medium', 'It is full', {
      prompt: 'This button wants to save much too much, and the page stops with an error. Write `save(key, value)`: it gives back `true` if it has worked, and `false` if not. Then `#info` says `Saved` or `There is no room`.',
      ...both('<button id="small">Save a little</button>\n<button id="big">Save a lot</button>\n<p id="info"></p>', script('function save(key, value) {\n  localStorage.setItem(key, value)\n  return true\n}', 'function tell(worked) {\n  document.querySelector("#info").textContent = worked ? "Saved" : "There is no room"\n}', listen('#small', 'tell(save("words", "Hello"))'), listen('#big', 'tell(save("words", "x".repeat(10_000_000)))')), script('function save(key, value) {\n  try {\n    localStorage.setItem(key, value)\n    return true\n  } catch {\n    return false\n  }\n}', 'function tell(worked) {\n  document.querySelector("#info").textContent = worked ? "Saved" : "There is no room"\n}', listen('#small', 'tell(save("words", "Hello"))'), listen('#big', 'tell(save("words", "x".repeat(10_000_000)))'))),
      hint: 'In the `try`: save, and `return true`. In the `catch`: `return false`.',
      tests: [['A little', after([click('#small')], text('#info', 'Saved'))], ['A lot', after([click('#big')], text('#info', 'There is no room'))], ['The old one is still there', after([click('#small'), click('#big')], saved('words', 'Hello'))]],
    }),
    task('hard', 'Don\'t throw it away', {
      prompt: 'Broken data is still somebody\'s work. If `notes` can\'t be read, first keep the broken text under `notes-broken`, start with an empty list, and show `#rescue`. If all is well, `#rescue` stays hidden.',
      ...both('<p id="info"></p>\n<p id="rescue" hidden>Your notes could not be read. A copy is kept.</p>', script('const notes = JSON.parse(localStorage.getItem("notes") ?? "[]")', 'document.querySelector("#info").textContent = `${notes.length} notes`'), script('function loadNotes() {\n  const words = localStorage.getItem("notes")\n  try {\n    return JSON.parse(words) ?? []\n  } catch {\n    localStorage.setItem("notes-broken", words)\n    document.querySelector("#rescue").hidden = false\n    return []\n  }\n}', 'const notes = loadNotes()', 'document.querySelector("#info").textContent = `${notes.length} notes`')),
      hint: 'Keep the text in a variable before you `parse` it. Then `catch` can save it under another key.',
      tests: [['Broken', after([store('notes', '["a", oh'), reload()], text('#info', '0 notes'))], ['The copy', after([store('notes', '["a", oh'), reload()], saved('notes-broken', '["a", oh'))], ['It is said', after([store('notes', '["a", oh'), reload()], shown('#rescue'))], ['All is well', after([store('notes', '["a"]'), reload()], text('#info', '1 notes'))], ['Without a message', after([store('notes', '["a"]'), reload()], exists('#rescue[hidden]'))], ['And without a copy', after([store('notes', '["a"]'), reload()], saved('notes-broken', null))]],
    }),
    task('hard', 'Only what is possible', {
      prompt: 'The volume is a number from 0 to 10, and the language one of three. Whatever else is in the cupboard is replaced: write `clean(found)`, which always gives back an object with a good `volume` (otherwise 5) and a good `language` (otherwise `en`).',
      ...both('<p id="info"></p>', script(LOAD, 'const languages = ["en", "fr", "it"]', 'function clean(found) {\n  return found\n}', 'const { volume, language } = clean(load("player", {}))\ndocument.querySelector("#info").textContent = `${volume} ${language}`'), script(LOAD, 'const languages = ["en", "fr", "it"]', 'function clean(found) {\n  const { volume, language } = found\n  const good = typeof volume === "number" && volume >= 0 && volume <= 10\n  return {\n    volume: good ? volume : 5,\n    language: languages.includes(language) ? language : "en",\n  }\n}', 'const { volume, language } = clean(load("player", {}))\ndocument.querySelector("#info").textContent = `${volume} ${language}`')),
      hint: 'For the language: `languages.includes(language)`. For the volume, ask for the kind first, and then for the limits.',
      tests: [['The first visit', text('#info', '5 en')], ['Good', after([store('player', '{"volume":0,"language":"it"}'), reload()], text('#info', '0 it'))], ['Too loud', after([store('player', '{"volume":99,"language":"fr"}'), reload()], text('#info', '5 fr'))], ['A text', after([store('player', '{"volume":"7","language":"fr"}'), reload()], text('#info', '5 fr'))], ['Unknown', after([store('player', '{"volume":3,"language":"xx"}'), reload()], text('#info', '3 en'))]],
    }),
    task('expert', 'Without a cupboard', {
      prompt: 'Some browsers don\'t allow saving, and then every call gives an error. Write `safeStorage(real)`: it gives back an object with `getItem` and `setItem`. They use `real`. If it throws an error, they work with a `Map` in the memory instead, and the page never notices. `broken` pretends to be such a browser.',
      ...both('<p>Look at the console.</p>', script('const broken = {\n  getItem() {\n    throw new Error("Not allowed")\n  },\n  setItem() {\n    throw new Error("Not allowed")\n  },\n}', 'function safeStorage(real) {\n  return real\n}', 'const good = safeStorage(localStorage)\ngood.setItem("a", "1")\nconsole.log("good:", good.getItem("a"), good.getItem("z"))', 'const bad = safeStorage(broken)\nbad.setItem("b", 2)\nconsole.log("bad:", bad.getItem("b"), bad.getItem("z"), typeof bad.getItem("b"))'), script('const broken = {\n  getItem() {\n    throw new Error("Not allowed")\n  },\n  setItem() {\n    throw new Error("Not allowed")\n  },\n}', 'function safeStorage(real) {\n  const memory = new Map()\n  return {\n    getItem(key) {\n      try {\n        return real.getItem(key)\n      } catch {\n        return memory.get(key) ?? null\n      }\n    },\n    setItem(key, value) {\n      try {\n        real.setItem(key, value)\n      } catch {\n        memory.set(key, String(value))\n      }\n    },\n  }\n}', 'const good = safeStorage(localStorage)\ngood.setItem("a", "1")\nconsole.log("good:", good.getItem("a"), good.getItem("z"))', 'const bad = safeStorage(broken)\nbad.setItem("b", 2)\nconsole.log("bad:", bad.getItem("b"), bad.getItem("z"), typeof bad.getItem("b"))')),
      hint: 'Both functions have a `try` of their own. The `Map` should do just what the cupboard does: keep texts, and give `null` if there is nothing.',
      tests: [['With a cupboard', logged('good: 1 null')], ['It is really saved', saved('a', '1')], ['Without one', logged('bad: 2 null string')]],
    }),
    task('expert', 'The counter that never breaks', {
      prompt: 'Write the whole page: a button `#more`, a `#number` and a `#note`. The counter is saved under `counter` as an object `{ number: 3 }`.\n\n- whatever is in the cupboard, the page works: broken text, a list, `null`, `{}`, or a `number` that is a text, less than 0, or not whole. In all these cases it starts from 0\n- in these cases, `#note` says `Started again`; on the first visit and with good data, it is empty\n- a click counts, and saves',
      hint: '`Number.isInteger(value)` asks whether it is a whole number, and is `false` for texts. With `found?.number`, `null` does no harm.',
      solution: live('<button id="more">More</button>\n<p id="number"></p>\n<p id="note"></p>', script('function load() {\n  const words = localStorage.getItem("counter")\n  if (words === null) {\n    return 0\n  }\n  try {\n    const { number } = JSON.parse(words)\n    if (Number.isInteger(number) && number >= 0) {\n      return number\n    }\n  } catch {\n    // It is told below, as for every other kind of broken data.\n  }\n  document.querySelector("#note").textContent = "Started again"\n  return 0\n}', 'let number = load()', 'function draw() {\n  document.querySelector("#number").textContent = number\n}', listen('#more', 'number = number + 1\nlocalStorage.setItem("counter", JSON.stringify({ number }))\ndraw()'), 'draw()')),
      tests: [['The first visit', text('#number', '0')], ['Without a note', text('#note', '')], ['Counted and saved', after(clicks('#more', 3), saved('counter', { number: 3 }))], ['Good data', after([store('counter', '{"number":7}'), reload(), click('#more')], text('#number', '8'))], ['No note then', after([store('counter', '{"number":7}'), reload()], text('#note', ''))], ['Broken', after([store('counter', '{"number":'), reload()], text('#note', 'Started again'))], ['Nothing in it', after([store('counter', 'null'), reload()], text('#number', '0'))], ['An empty object', after([store('counter', '{}'), reload()], text('#note', 'Started again'))], ['A text', after([store('counter', '{"number":"7"}'), reload(), click('#more')], text('#number', '1'))], ['Below zero', after([store('counter', '{"number":-2}'), reload()], text('#number', '0'))], ['Half', after([store('counter', '{"number":1.5}'), reload()], text('#number', '0'))]],
    }),
  ],
  questions: [
    mc('What does `JSON.parse("[1, 2")` do?', ['It throws an error', 'It gives `[1, 2]`', 'It gives `null`', 'It gives `[1]`'], 0, 'So it belongs into a `try`.', does('<p></p>', 'try {\n  JSON.parse("[1, 2")\n} catch (error) {\n  document.querySelector("p").textContent = error.name\n}', text('p', 'SyntaxError'))),
    mc('The saved text is broken, and there is no `try`. Does it help to load the page again?', ['No, the broken text is still there', 'Yes, always', 'Yes, the browser repairs it', 'Only once'], 0, 'The page is broken for this person until somebody deletes it.'),
    mc('How do you ask whether something is a list?', ['`Array.isArray(x)`', '`typeof x === "array"`', '`x.isList`', '`x === []`'], 0, '`typeof []` is `"object"`.', gives('typeof []', 'object')),
    mc('What does `{ ...fresh, ...saved }` do with something that is missing in `saved`?', ['It takes the value from `fresh`', 'It becomes `null`', 'It gives an error', 'It is deleted from `fresh`'], 0, 'Good for new settings.', gives('({ ...{ a: 1, b: 2 }, ...{ a: 9 } }).b', '2')),
    mc('What does `setItem` do if there is no more room?', ['It throws an error', 'It deletes the oldest entry', 'It saves half of it', 'Nothing at all'], 0, 'What was there before stays.'),
    mc('What does `catch` get to do?', ['It runs only if something went wrong in `try`', 'It always runs', 'It repeats `try`', 'It repairs the text'], 0, 'Then the page goes on after it.', does('<p></p>', 'let words = "fine"\ntry {\n  words = "still fine"\n} catch {\n  words = "broken"\n}\ndocument.querySelector("p").textContent = words', text('p', 'still fine'))),
    mc('What does `null?.name` give?', ['`undefined`, without an error', 'An error', '`null`', '`"name"`'], 0, 'The question mark stops where there is nothing.', gives('null?.name', 'undefined')),
    mc('Somebody\'s notes can\'t be read. What is best?', ['Keep a copy of the broken text, start fresh, and say so', 'Delete everything without a word', 'Show an empty page', 'Ask for the password'], 0, 'Perhaps somebody can still save something from it.'),
    qShort('Which word goes with `try`, and takes over when something goes wrong?', 'catch', '`try { … } catch { … }`'),
  ],
})
