// Pages for everyone, easy side quest: Questions and answers. Details, a search that says how many, links to an answer, helpful or not.
import { after, attribute, click, clicks, code, codeHas, count, exists, focused, hidden, live, logged, makeProject, mc, MDN, press, qShort, reload, saved, shown, snippet, store, style, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const DATA = 'const questions = [\n  { id: "open", ask: "When are you open?", answer: "Every day from nine to six." },\n  { id: "dogs", ask: "May I bring my dog?", answer: "Yes, on a lead." },\n  { id: "pay", ask: "How can I pay?", answer: "With cash or card. Every card works." },\n]'
const DRAW = 'document.querySelector("#all").append(...questions.map(({ id, ask, answer }) => {\n  const box = document.createElement("details")\n  const summary = document.createElement("summary")\n  const words = document.createElement("p")\n  box.id = id\n  summary.textContent = ask\n  words.textContent = answer\n  box.append(summary, words)\n  return box\n}))'
const PAGE = '<label>Search <input id="search" type="search"></label>\n<p id="info" role="status"></p>\n<div id="all"></div>'
const SEARCH = listen('#search', 'const words = event.target.value.trim().toLowerCase()\nlet many = 0\nfor (const box of document.querySelectorAll("#all details")) {\n  const fits = box.textContent.toLowerCase().includes(words)\n  box.hidden = !fits\n  many = many + (fits ? 1 : 0)\n}\ndocument.querySelector("#info").textContent = many === 0 ? "Nothing found. Please call us." : `${many} found`', 'input', 'event')

export default makeProject('easy', {
  id: 'proj_faq',
  title: 'Questions and answers',
  paragraphs: [
    'Nearly every website has a page like this: many questions, and a click opens the answer. Yours will be usable by everybody, with little work, because the browser does the hardest part.',
    '**`<details>` and `<summary>`** can be opened with the mouse and the keyboard, and tell a screen reader whether they are open. You only build them from your data:',
    code('box.append(summary, words)   // box is a details element'),
    '**`box.open = true`** opens one with JavaScript, and the event `toggle` tells when one is opened or closed.',
    '**A search** hides what doesn\'t fit, and says aloud how many are left.',
    '**A link to one answer:** each has an `id`. Whoever opens the page with `#dogs` at the end of the address finds this answer open. That is very handy for a mail: "Look here".',
  ],
  sandboxCode: live(PAGE, script(DATA, DRAW, SEARCH)),
  sandboxSnippets: [
    snippet('When it opens', live('<details id="box">\n  <summary>Open me</summary>\n  <p>Hello!</p>\n</details>\n<p id="info"></p>', 'const box = document.querySelector("#box")\nbox.addEventListener("toggle", () => {\n  document.querySelector("#info").textContent = box.open ? "Open" : "Closed"\n})')),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/details', 'MDN: details'),
  challenges: [
    task('easy', 'Built from the list', {
      prompt: 'For each question, put a `details` into `#all`, with the `id` from the data. In it are a `summary` with the question, and a `p` with the answer.',
      ...both('<div id="all"></div>', `${DATA}\n`, script(DATA, DRAW)),
      hint: 'Three times `createElement`, and `box.append(summary, words)`.',
      tests: [['Three', count('#all details', 3)], ['The question', text('#dogs summary', 'May I bring my dog?')], ['The answer', text('#dogs p', 'Yes, on a lead.')], ['Closed', hidden('#dogs p')], ['Opened', after([click('#dogs summary')], shown('#dogs p'))]],
    }),
    task('medium', 'All at once', {
      prompt: '`#toggle` opens all the answers, and its words turn into `Close all`. The next click closes all of them, and it says `Open all` again.',
      ...both('<button id="toggle">Open all</button>\n<div id="all"></div>', script(DATA, DRAW), script(DATA, DRAW, 'let allOpen = false', listen('#toggle', 'allOpen = !allOpen\nfor (const box of document.querySelectorAll("#all details")) {\n  box.open = allOpen\n}\ndocument.querySelector("#toggle").textContent = allOpen ? "Close all" : "Open all"'))),
      hint: '`box.open = allOpen` for each one.',
      tests: [['All open', after([click('#toggle')], count('details[open]', 3))], ['The words', after([click('#toggle')], text('#toggle', 'Close all'))], ['All closed', after(clicks('#toggle', 2), count('details[open]', 0))], ['One was open already', after([click('#dogs summary'), click('#toggle')], count('details[open]', 3))]],
    }),
    task('medium', 'Search', {
      prompt: 'While somebody types into `#search`, only the questions stay that have these words in the question or the answer, whatever the capital letters. `#info` says `2 found`, or `Nothing found. Please call us.`',
      ...both(PAGE, script(DATA, DRAW), script(DATA, DRAW, SEARCH)),
      hint: '`box.textContent` contains both, the question and the answer, also if it is closed.',
      tests: [['In the question', after([type('#search', 'DOG')], text('details:not([hidden]) summary', 'May I bring my dog?'))], ['In the answer', after([type('#search', 'cash')], shown('#pay'))], ['The others are gone', after([type('#search', 'cash')], hidden('#open, #dogs'))], ['How many', after([type('#search', 'how')], text('#info', '1 found'))], ['Nothing', after([type('#search', 'xyz')], text('#info', 'Nothing found. Please call us.'))], ['Empty again', after([type('#search', 'cash'), type('#search', '')], text('#info', '3 found'))]],
    }),
    task('medium', 'Straight to the answer', {
      prompt: 'Links on the page lead to one answer, such as `#dogs`. Write `openPart(id)`: it opens the `details` with this `id`, if there is one, and puts the focus on its `summary`. A click on one of the links in `#links` calls it with the part of `href` after the `#`.',
      ...both('<p id="links"><a href="#dogs">Dogs</a> <a href="#pay">Paying</a> <a href="#cats">Cats</a></p>\n<div id="all"></div>', script(DATA, DRAW, 'function openPart(id) {\n  \n}'), script(DATA, DRAW, 'function openPart(id) {\n  const box = document.getElementById(id)\n  if (!box) {\n    return\n  }\n  box.open = true\n  box.querySelector("summary").focus()\n}', listen('#links', 'const link = event.target.closest("a")\nif (link) {\n  event.preventDefault()\n  openPart(link.getAttribute("href").slice(1))\n}', 'click', 'event'))),
      hint: '`link.getAttribute("href").slice(1)` gives `dogs`.',
      tests: [['It is open', after([click('#links a:nth-child(1)')], shown('#dogs p'))], ['The focus', after([click('#links a:nth-child(2)')], focused('#pay summary'))], ['Only this one', after([click('#links a:nth-child(2)')], count('details[open]', 1))], ['There is no such answer', after([click('#links a:nth-child(3)')], count('details[open]', 0))]],
    }),
    task('hard', 'Did that help?', {
      prompt: 'Below each answer are the buttons `.yes` and `.no`. Their names contain the question: `aria-label` is `Yes, this helped: How can I pay?` or `No, this didn\'t help: How can I pay?`. A click saves the choice under `helped`, as an object such as `{ "pay": true }`, and the chosen button has `aria-pressed="true"`, the other one `"false"`. After loading, all is as before.',
      ...both('<div id="all"></div>', script(DATA, DRAW), script(DATA, DRAW, 'let helped = JSON.parse(localStorage.getItem("helped")) ?? {}', 'function draw() {\n  for (const button of document.querySelectorAll("#all button")) {\n    const isYes = button.className === "yes"\n    button.setAttribute("aria-pressed", helped[button.closest("details").id] === isYes)\n  }\n}', 'function addButton(id, isYes, words, name) {\n  const button = document.createElement("button")\n  button.className = isYes ? "yes" : "no"\n  button.textContent = words\n  button.ariaLabel = name\n  button.addEventListener("click", () => {\n    helped = { ...helped, [id]: isYes }\n    localStorage.setItem("helped", JSON.stringify(helped))\n    draw()\n  })\n  document.getElementById(id).append(button)\n}', 'for (const { id, ask } of questions) {\n  addButton(id, true, "Yes", `Yes, this helped: ${ask}`)\n  addButton(id, false, "No", `No, this didn\'t help: ${ask}`)\n}\ndraw()'), '[aria-pressed="true"] {\n  background-color: gold;\n}'),
      hint: 'If nothing is chosen, `helped[id]` is `undefined`, so it is neither `=== true` nor `=== false`.',
      tests: [['Its name', attribute('#pay .yes', 'aria-label', 'Yes, this helped: How can I pay?')], ['The other one', attribute('#pay .no', 'aria-label', 'No, this didn\'t help: How can I pay?')], ['Saved', after([click('#pay summary'), click('#pay .yes')], saved('helped', { pay: true }))], ['Pressed', after([click('#pay summary'), click('#pay .yes')], attribute('#pay .yes', 'aria-pressed', 'true'))], ['Changed my mind', after([click('#pay summary'), click('#pay .yes'), click('#pay .no')], attribute('#pay .yes', 'aria-pressed', 'false'))], ['None at first', count('[aria-pressed="true"]', 0)], ['After loading', after([click('#pay summary'), click('#pay .no'), reload()], attribute('#pay .no', 'aria-pressed', 'true'))]],
    }),
    task('expert', 'The whole page', {
      prompt: 'Write the whole page: at least four questions of your own, in at least two groups. Each group is a `section` with an `h2` and its `details` in it.\n\n- `#search` with a label filters everything; a group without any hits is hidden as well\n- `#info` is a status, and says `4 questions` at first (or how many you have), and while searching `1 of 4 found`\n- if exactly one is left while searching, it opens by itself\n- `Escape` in the search field empties it, and all are there again\n- `#toggle` opens or closes all (`Open all`, `Close all`)',
      hint: 'One function `filter()` for typing and for `Escape`. A group is hidden if none of its `details` is left: `section.querySelector("details:not([hidden])") === null`.',
      solution: live('<h1>Questions and answers</h1>\n<label>Search <input id="search" type="search"></label>\n<button id="toggle">Open all</button>\n<p id="info" role="status"></p>\n<main id="all"></main>', script('const groups = [\n  { title: "Your visit", questions: [\n    ["When are you open?", "Every day from nine to six."],\n    ["May I bring my dog?", "Yes, on a lead."],\n  ] },\n  { title: "Money", questions: [\n    ["How can I pay?", "With cash or card."],\n    ["Is there a price for children?", "They pay half."],\n  ] },\n]', 'function make(tag, words) {\n  const element = document.createElement(tag)\n  element.textContent = words\n  return element\n}', 'for (const { title, questions } of groups) {\n  const section = document.createElement("section")\n  section.append(make("h2", title), ...questions.map(([ask, answer]) => {\n    const box = document.createElement("details")\n    box.append(make("summary", ask), make("p", answer))\n    return box\n  }))\n  document.querySelector("#all").append(section)\n}', 'const search = document.querySelector("#search")\nconst boxes = [...document.querySelectorAll("details")]\nlet allOpen = false', 'function filter() {\n  const words = search.value.trim().toLowerCase()\n  const found = boxes.filter((box) => box.textContent.toLowerCase().includes(words))\n  for (const box of boxes) {\n    box.hidden = !found.includes(box)\n  }\n  for (const section of document.querySelectorAll("section")) {\n    section.hidden = section.querySelector("details:not([hidden])") === null\n  }\n  if (words !== "" && found.length === 1) {\n    found[0].open = true\n  }\n  document.querySelector("#info").textContent = words === ""\n    ? `${boxes.length} questions`\n    : `${found.length} of ${boxes.length} found`\n}', on('search', 'input', 'filter()'), on('search', 'keydown', 'if (event.key === "Escape") {\n  search.value = ""\n  filter()\n}', 'event'), listen('#toggle', 'allOpen = !allOpen\nfor (const box of boxes) {\n  box.open = allOpen\n}\ndocument.querySelector("#toggle").textContent = allOpen ? "Close all" : "Open all"'), 'filter()')),
      tests: [['Two groups', exists('section:nth-of-type(2) h2 ~ details:nth-of-type(1)')], ['Four questions', exists('#info[role="status"]')], ['Nothing found', after([type('#search', 'xqzx')], count('details:not([hidden])', 0))], ['Then the groups are gone, too', after([type('#search', 'xqzx')], hidden('section'))], ['Escape', after([type('#search', 'xqzx'), press('Escape')], shown('section:nth-of-type(2) summary'))], ['It is empty', after([type('#search', 'xqzx'), press('Escape')], attribute('#search', 'value', ''))], ['All open', after([click('#toggle')], count('details:not([open])', 0))], ['The words', after([click('#toggle')], text('#toggle', 'Close all'))], ['All closed', after(clicks('#toggle', 2), count('details[open]', 0))]],
    }),
  ],
  questions: [
    mc('What does `<details>` do without any JavaScript?', ['It opens and closes with a click or a key', 'It searches', 'It saves itself', 'It is only a frame'], 0, 'And it tells a screen reader how it is.'),
    mc('How do you open one with JavaScript?', ['`box.open = true`', '`box.show()`', '`box.hidden = false`', '`box.click = true`'], 0, 'And `false` closes it.'),
    mc('Does `box.textContent` also contain the answer while the box is closed?', ['Yes', 'No', 'Only the first word', 'Only after opening it once'], 0, 'So the search finds it as well.', gives('document.querySelector("details").textContent.includes("Yes")', 'true', '<details><summary>Ask</summary>Yes</details>')),
    mc('Why does the search say "1 found" in a status?', ['Whoever can\'t see the list hears it', 'The browser demands it', 'It makes the search faster', 'It is for the statistics'], 0, 'A shorter list alone can\'t be heard.'),
    mc('What does `"#dogs".slice(1)` give?', ['`dogs`', '`#`', '`#dog`', '`ogs`'], 0, 'It leaves out the first letter.', gives('"#dogs".slice(1)', 'dogs')),
    qShort('Which event does `<details>` get when it is opened or closed?', 'toggle', 'Then ask `box.open`.'),
  ],
})
