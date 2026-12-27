// Finding side quest (hard): A page inspector. A script that looks for mistakes in a page, and marks them.
import { after, attribute, click, clicks, codeHas, count, exists, hidden, live, logged, makeProject, mc, qShort, shown, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, script } from '../_script.mjs'

const REPORT = '<button id="check">Check this page</button>\n<ul id="report"></ul>'
const PAGE = '<main>\n  <h1>Our farm</h1>\n  <img src="cat.svg" alt="Our cat Mia" width="80">\n  <img src="dog.svg" width="80">\n  <h3>Animals</h3>\n  <p>Read more <a href="animals.html">here</a>.</p>\n  <h2>Visit us</h2>\n  <p><a href="map.html">The way to the farm</a></p>\n  <label for="mail">Email</label>\n  <input id="mail">\n  <input id="town">\n  <button></button>\n</main>'
const MARK = '.problem {\n  outline: 3px solid red;\n}'
const IMAGES = 'for (const image of document.querySelectorAll("main img")) {\n  if (!image.hasAttribute("alt")) {\n    image.classList.add("problem")\n  }\n}'

export default makeProject('hard', {
  id: 'proj_inspector',
  title: 'The page inspector',
  paragraphs: [
    'Is a page good for everybody? Some mistakes a script can find by itself. In this side quest, you write an inspector. It goes through a page, marks what is wrong, and writes a report:',
    '- pictures without `alt`\n- links that only say "here"\n- fields without a `label`\n- buttons without a name\n- headings that skip a level',
    '**The way is always the same:** go through all elements of a kind, ask a question about each, and mark it if the answer is bad.',
    '**Attributes in selectors** save work. `img:not([alt])` finds all the pictures without `alt`, and `` `label[for="${field.id}"]` `` the label of this field.',
    '**A last thing.** An inspector only finds what can be counted. Whether an `alt` is any good, only a person can say.',
  ],
  sandboxCode: live(`${REPORT}\n${PAGE}`, listen('#check', `${IMAGES}\nconst problems = document.querySelectorAll(".problem").length\ndocument.querySelector("#report").innerHTML = \`<li>\${problems} pictures without a text</li>\``), MARK),
  sandboxSnippets: [
    snippet('A label for each field?', live('<label for="a">Name</label>\n<input id="a">\n<input id="b">', 'for (const field of document.querySelectorAll("input")) {\n  const label = document.querySelector(`label[for="${field.id}"]`)\n  console.log(field.id, label ? "is fine" : "has no label")\n}')),
  ],
  challenges: [
    task('medium', 'Pictures without a text', {
      prompt: 'After the click, each picture in `main` without `alt` has the class `problem`.',
      ...both(`${REPORT}\n${PAGE}`, listen('#check', ''), listen('#check', 'for (const image of document.querySelectorAll("main img:not([alt])")) {\n  image.classList.add("problem")\n}'), MARK),
      hint: 'Either ask each picture `hasAttribute("alt")`, or look right away for `main img:not([alt])`.',
      tests: [['The dog has a problem', after([click('#check')], count('img.problem:not([alt])', 1))], ['The cat hasn\'t', after([click('#check')], count('img[alt].problem', 0))], ['Nothing is marked before', count('.problem', 0)]],
    }),
    task('medium', 'Click here', {
      prompt: 'A link has to say where it leads. Mark all links whose text is only `here`, `more` or `click here`, whatever the capital letters and the spaces around.',
      ...both(`${REPORT}\n<main>\n  <a href="a.html">here</a>\n  <a href="b.html">Click here</a>\n  <a href="c.html">Our animals</a>\n  <a href="d.html"> More </a>\n  <a href="e.html">Where we are</a>\n</main>`, 'const empty = ["here", "more", "click here"]\n', script('const empty = ["here", "more", "click here"]', listen('#check', 'for (const link of document.querySelectorAll("main a")) {\n  if (empty.includes(link.textContent.trim().toLowerCase())) {\n    link.classList.add("problem")\n  }\n}')), MARK),
      hint: 'Tidy up the text with `trim()` and `toLowerCase()`, and ask whether the array `empty` includes it.',
      tests: [['Three are marked', after([click('#check')], count('a.problem', 3))], ['`Click here` is one', after([click('#check')], exists('a.problem[href="b.html"]'))], ['`Where we are` is fine', after([click('#check')], count('a.problem[href="e.html"]', 0))]],
    }),
    task('hard', 'Who are you?', {
      prompt: 'Mark each field that has no label. A label is fine if its `for` is the `id` of the field, or if the field stands **inside** a label.',
      ...both(`${REPORT}\n<main>\n  <label for="mail">Email</label>\n  <input id="mail">\n  <input id="town">\n  <label>Name <input id="name"></label>\n  <label for="fon">Phone</label>\n  <input id="phone">\n</main>`, listen('#check', ''), listen('#check', 'for (const field of document.querySelectorAll("main input")) {\n  const label = field.closest("label") || document.querySelector(`label[for="${field.id}"]`)\n  if (!label) {\n    field.classList.add("problem")\n  }\n}'), MARK),
      hint: 'Two places to look: `field.closest("label")`, and a selector that you build: `` `label[for="${field.id}"]` ``. With `||` you get the second one if the first is `null`.',
      tests: [['Two have no label', after([click('#check')], count('input.problem', 2))], ['The town', after([click('#check')], exists('#town.problem'))], ['The phone, because of the typo', after([click('#check')], exists('#phone.problem'))], ['A field in a label is fine', after([click('#check')], count('#name.problem', 0))]],
    }),
    task('hard', 'A step too far', {
      prompt: 'Headings are like chapters. After an `h1` comes an `h2`, and not an `h3`. Mark each heading that is **more than one** level deeper than the heading before it. Going back up is always fine.\n\n`Number(heading.localName[1])` gives the level: 3 for an `h3`.',
      ...both(`${REPORT}\n<main>\n  <h1>Our farm</h1>\n  <h3>Animals</h3>\n  <h2>Visit us</h2>\n  <h3>By car</h3>\n  <h4>From the north</h4>\n  <h2>Shop</h2>\n  <h4>Eggs</h4>\n</main>`, listen('#check', 'let last = 0\nfor (const heading of document.querySelectorAll("main h1, main h2, main h3, main h4")) {\n  \n}'), listen('#check', 'let last = 0\nfor (const heading of document.querySelectorAll("main h1, main h2, main h3, main h4")) {\n  const level = Number(heading.localName[1])\n  if (level > last + 1) {\n    heading.classList.add("problem")\n  }\n  last = level\n}'), MARK),
      hint: '`last` remembers the level of the heading before. At the end of each round, it gets the new one.',
      tests: [['Two are marked', after([click('#check')], count('.problem', 2))], ['The animals', after([click('#check')], text('h3.problem', 'Animals'))], ['The eggs', after([click('#check')], text('h4.problem', 'Eggs'))]],
    }),
    task('hard', 'The report', {
      prompt: 'The array `rules` has a selector and a sentence for each rule. After the click, `#report` has one `li` for each rule that was broken, with the number in front: `1 × picture without a text`. Rules without a problem don\'t show up. A second click doesn\'t write them twice.',
      ...both(`${REPORT}\n${PAGE}`, 'const rules = [\n  { selector: "main img:not([alt])", say: "picture without a text" },\n  { selector: "main button:empty", say: "button without a name" },\n  { selector: "main a:not([href])", say: "link that leads nowhere" },\n]\n', script('const rules = [\n  { selector: "main img:not([alt])", say: "picture without a text" },\n  { selector: "main button:empty", say: "button without a name" },\n  { selector: "main a:not([href])", say: "link that leads nowhere" },\n]', listen('#check', 'let html = ""\nfor (const rule of rules) {\n  const found = document.querySelectorAll(rule.selector).length\n  if (found > 0) {\n    html += `<li>${found} × ${rule.say}</li>`\n  }\n}\ndocument.querySelector("#report").innerHTML = html')), MARK),
      hint: 'Go through `rules`. `document.querySelectorAll(rule.selector).length` is the number. These are your own words, so `innerHTML` is fine.',
      tests: [['Two rules are broken', after([click('#check')], count('#report li', 2))], ['The picture', after([click('#check')], text('#report li:nth-child(1)', '1 × picture without a text'))], ['The button', after([click('#check')], text('#report li:nth-child(2)', '1 × button without a name'))], ['A second click changes nothing', after(clicks('#check', 2), count('#report li', 2))]],
    }),
    task('expert', 'The whole inspector', {
      prompt: 'Now everything in one script. After the click on `#check`:\n\n- these have the class `problem`: pictures without `alt`, links that only say `here`, fields without a label, and empty buttons, all inside `main`\n- `#report` has one `li` for each of them: `picture`, `link`, `field` or `button`\n- if there is nothing, it has one `li`: `Everything is fine!`\n\nAnd `#fix` takes the class `problem` from all of them, and empties the report.',
      ...both(`<button id="fix">Start again</button>\n${REPORT}\n${PAGE}`, 'const report = document.querySelector("#report")\n', script('const report = document.querySelector("#report")', 'const rules = [\n  { name: "picture", selector: "main img", bad: (image) => !image.hasAttribute("alt") },\n  { name: "link", selector: "main a", bad: (link) => link.textContent.trim().toLowerCase() === "here" },\n  { name: "field", selector: "main input", bad: (field) => !field.closest("label") && !document.querySelector(`label[for="${field.id}"]`) },\n  { name: "button", selector: "main button", bad: (button) => button.textContent.trim() === "" },\n]', 'function clear() {\n  report.innerHTML = ""\n  for (const element of document.querySelectorAll(".problem")) {\n    element.classList.remove("problem")\n  }\n}', listen('#check', 'clear()\nfor (const rule of rules) {\n  for (const element of document.querySelectorAll(rule.selector)) {\n    if (rule.bad(element)) {\n      element.classList.add("problem")\n      report.innerHTML += `<li>${rule.name}</li>`\n    }\n  }\n}\nif (report.children.length === 0) {\n  report.innerHTML = "<li>Everything is fine!</li>"\n}'), 'document.querySelector("#fix").addEventListener("click", clear)'), MARK),
      hint: 'Write a function `mark(element, name)` that does both: the class, and the line in the report. Clean up first, so that a second click doesn\'t count twice.',
      tests: [['Four problems', after([click('#check')], count('main .problem', 4))], ['Four lines', after([click('#check')], count('#report li', 4))], ['One is a field', after([click('#check')], text('#report li', 'field'))], ['The town is marked', after([click('#check')], exists('#town.problem'))], ['A second click doesn\'t count twice', after(clicks('#check', 2), count('#report li', 4))], ['Start again', after([click('#check'), click('#fix')], count('.problem, #report li', 0))], ['It knows what to say if all is fine', codeHas('Everything is fine!')]],
    }),
  ],
  questions: [
    mc('What does `img:not([alt])` find?', ['Pictures without the attribute `alt`', 'Pictures with an empty `alt`', 'Everything that isn\'t a picture', 'Pictures that can\'t be seen'], 0, 'With `alt=""`, the attribute is there.', gives('document.querySelectorAll("img:not([alt])").length', '1', '<img src="cat.svg"><img src="dog.svg" alt="">')),
    mc('`field.id` is `mail`. What is `` `label[for="${field.id}"]` ``?', ['`label[for="mail"]`', '`label[for="label"]`', '`mail`', 'An error'], 0, 'A selector is just a text, so you can build it.', does('<p></p>', 'const field = { id: "mail" }\ndocument.querySelector("p").textContent = `label[for="${field.id}"]`', text('p', 'label[for="mail"]'))),
    mc('What does `a || b` give if `a` is `null`?', ['`b`', '`null`', '`true`', 'An error'], 0, 'So you can look in a second place if the first was empty.', gives('null || "b"', 'b')),
    mc('What is `heading.localName` for an `h2`?', ['`"h2"`', '`"heading"`', '`2`', 'The text of the heading'], 0, 'The name of the element, in small letters.', gives('document.querySelector("h2").localName', 'h2', '<h2>x</h2>')),
    mc('What can an inspector **not** find out?', ['Whether the text of a picture is any good', 'Whether a picture has a text', 'Whether a field has a label', 'How many headings there are'], 0, '`alt="picture"` is there, but it doesn\'t help anybody. You have to look yourself.'),
    qShort('With which part of CSS do you say "everything but this", as in `img:…([alt])`? Write only the word.', 'not', 'Then the selector turns around.', gives('document.querySelectorAll("p:not(.a)").length', '1', '<p class="a">x</p><p>y</p>')),
  ],
})
