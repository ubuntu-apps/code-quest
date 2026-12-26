// Parts of a page: Families. Children, neighbors, attributes, :not, :is and :has.
import { code, codeHas, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task } from '../_builders.mjs'

const POST = '<article>\n  <h2>Rain</h2>\n  <p>It began at noon.</p>\n  <p>By two, the frogs had moved in.</p>\n  <blockquote>\n    <p>We are not leaving.</p>\n  </blockquote>\n  <p>So we gave them names.</p>\n</article>'
const LINKS = '<ul>\n  <li><a href="map.pdf">Map</a></li>\n  <li><a href="https://example.com">Our friends</a></li>\n  <li><a href="team.html">Team</a></li>\n  <li><a href="mailto:hi@example.com">Write to us</a></li>\n</ul>'
const TODO = '<ul>\n  <li><input type="checkbox" checked aria-label="Done"> Buy paint</li>\n  <li><input type="checkbox" aria-label="Done"> Paint the fence</li>\n  <li><input type="checkbox" aria-label="Done"> Wash the dog</li>\n</ul>'

export default makeTopic({
  id: 'families',
  title: 'Families',
  paragraphs: [
    'The elements of a page are like a family. What stands directly in an element is its **child**, and children of the same element are **siblings**. CSS can use that, and then you need far fewer classes.',
    '- `article p`: every `p` somewhere in an `article`, even a grandchild\n- `article > p`: only its children\n- `h2 + p`: the `p` right after an `h2`\n- `h2 ~ p`: every `p` that comes after an `h2`, with the same parent',
    `The plus is good for the space **between** things. \`p + p\` is a paragraph that follows another one, so the first gets nothing:\n\n${code('<style>', '  p {', '    margin: 0;', '  }', '', '  p + p {', '    margin-top: 20px;', '  }', '</style>', '', '<p>First</p>', '<p>Second</p>', '<p>Third</p>')}`,
    '**By attribute.** You know `[open]` and `[aria-current="page"]`. You can also ask for a part of the value:\n\n- `a[href^="https"]`: starts with\n- `a[href$=".pdf"]`: ends with\n- `a[href*="shop"]`: has it somewhere',
    '**Not this one.** `li:not(:last-child)` picks all but the last.',
    `**This or that.** \`:is()\` saves you from writing the same thing twice. \`article :is(h2, h3)\` is short for \`article h2, article h3\`.`,
    `**Look inside.** \`:has()\` picks an element because of what is **in** it. For many years that was impossible:\n\n${code('<style>', '  li:has(strong) {', '    background-color: lightyellow;', '  }', '</style>', '', '<ul>', '  <li>Bread</li>', '  <li>Milk <strong>today!</strong></li>', '</ul>')}`,
    'Read long selectors from right to left. What stands last gets the rule. And if you can\'t read it anymore, take a class.',
  ],
  sandboxCode: page('article > p {\n  color: teal;\n}\n\nh2 + p {\n  font-size: 20px;\n}', POST),
  sandboxSnippets: [
    snippet('Space or >', page('article p {\n  color: crimson;\n}\n\narticle > p {\n  background-color: lightyellow;\n}', POST)),
    snippet('Where does the link go?', page('a[href^="https"] {\n  color: purple;\n}\n\na[href$=".pdf"] {\n  color: firebrick;\n}\n\na[href^="mailto"] {\n  color: seagreen;\n}', LINKS)),
    snippet('Tick a box', page('li:has(:checked) {\n  color: gray;\n  text-decoration: line-through;\n}', TODO)),
  ],
  readMore: MDN('Learn_web_development/Core/Styling_basics/Combinators', 'MDN: Combinators'),
  challenges: [
    task('easy', 'Only the children', {
      prompt: 'The rule should be only for the paragraphs directly in the `article`, and not for the one in the quote. Add one sign.',
      starter: page('article p {\n  color: darkcyan;\n}', POST),
      hint: 'The sign is `>`.',
      solution: page('article > p {\n  color: darkcyan;\n}', POST),
      tests: [['The paragraphs in the article are dark cyan', style('article > p', 'color', 'darkcyan')], ['The quote is still black', style('blockquote p', 'color', 'black')], ['There are no classes', count('[class]', 0)]],
    }),
    task('easy', 'The first after the heading', {
      prompt: 'In newspapers, the first paragraph is often larger. Make the paragraph right after the `h2` `20px` big. The others stay as they are.',
      starter: page('', POST),
      hint: 'A plus means: the very next one.',
      solution: page('h2 + p {\n  font-size: 20px;\n}', POST),
      tests: [['The first paragraph is larger', style('article > p:nth-child(2)', 'font-size', '20px')], ['The others aren\'t', style('article > p:not(:nth-child(2))', 'font-size', '16px')], ['The quote isn\'t, either', style('blockquote p', 'font-size', '16px')], ['There are no classes', count('[class]', 0)]],
    }),
    task('easy', 'All but the last', {
      prompt: 'Give every item a line below it, `1px solid gray`, but not the last one. One rule is enough.',
      starter: page('ul {\n  list-style: none;\n  padding: 0;\n}\n\nli {\n  padding: 8px;\n}', '<ul>\n  <li>Tent</li>\n  <li>Lamp</li>\n  <li>Courage</li>\n</ul>'),
      hint: '`:not(…)` with `:last-child` in it.',
      solution: page('ul {\n  list-style: none;\n  padding: 0;\n}\n\nli {\n  padding: 8px;\n}\n\nli:not(:last-child) {\n  border-bottom: 1px solid gray;\n}', '<ul>\n  <li>Tent</li>\n  <li>Lamp</li>\n  <li>Courage</li>\n</ul>'),
      tests: [['The first items have a line', style('li:not(:last-child)', 'border-bottom', '1px solid gray')], ['The last has none', style('li:last-child', 'border-bottom-width', '0px')], ['The padding is the same', style('li', 'padding', '8px')]],
    }),
    task('medium', 'Where does it lead?', {
      prompt: 'Color the links by what they do, without classes:\n\n- links that start with `https` are `purple`\n- links that end with `.pdf` are `firebrick`\n- links that start with `mailto` are `seagreen`',
      starter: page('', LINKS),
      hint: '`^=` means "starts with", and `$=` means "ends with".',
      solution: page('a[href^="https"] {\n  color: purple;\n}\n\na[href$=".pdf"] {\n  color: firebrick;\n}\n\na[href^="mailto"] {\n  color: seagreen;\n}', LINKS),
      tests: [['The link to the friends is purple', style('li:nth-child(2) a', 'color', 'purple')], ['The map is brick red', style('li:nth-child(1) a', 'color', 'firebrick')], ['The email is sea green', style('li:nth-child(4) a', 'color', 'seagreen')], ['The rules look at the address', codeHas('a\\[\\s*href\\s*\\^=')], ['There are no classes', count('[class]', 0)]],
    }),
    task('medium', 'Space between', {
      prompt: 'The cards should have `24px` between them, but nothing above the first and nothing below the last. Write **one** more rule.',
      starter: page('.card {\n  background-color: thistle;\n  padding: 16px;\n}', '<div class="card">Monday</div>\n<div class="card">Tuesday</div>\n<div class="card">Wednesday</div>'),
      hint: 'A card that follows a card: `.card + .card`.',
      solution: page('.card {\n  background-color: thistle;\n  padding: 16px;\n}\n\n.card + .card {\n  margin-top: 24px;\n}', '<div class="card">Monday</div>\n<div class="card">Tuesday</div>\n<div class="card">Wednesday</div>'),
      tests: [['There is space above the second and the third', style('.card:not(:first-child)', 'margin-top', '24px')], ['There is none above the first', style('.card:first-child', 'margin-top', '0px')], ['There is none below the last', style('.card:last-child', 'margin-bottom', '0px')], ['They have no other classes', count('[class="card"]', 3)]],
    }),
    task('medium', 'Everything after it', {
      prompt: 'Below the heading `Old news`, everything is old. Make every paragraph that comes after this heading `gray`. The heading has the `id` `old`.',
      starter: page('', '<h2>News</h2>\n<p>The bridge is open.</p>\n<h2 id="old">Old news</h2>\n<p>The bridge is closed.</p>\n<p>The bridge is planned.</p>\n<p>There is a river.</p>'),
      hint: 'A plus would pick only the next one. The wave `~` picks all that follow.',
      solution: page('#old ~ p {\n  color: gray;\n}', '<h2>News</h2>\n<p>The bridge is open.</p>\n<h2 id="old">Old news</h2>\n<p>The bridge is closed.</p>\n<p>The bridge is planned.</p>\n<p>There is a river.</p>'),
      tests: [['All the old news are gray', style('#old ~ p', 'color', 'gray')], ['The new ones are black', style('h2:first-of-type + p', 'color', 'black')], ['There are no classes', count('[class]', 0)]],
    }),
    task('hard', 'What is inside?', {
      prompt: 'Without changing the HTML:\n\n- a card that has a picture in it gets the background `lightcyan`\n- a card that has **no** picture gets a border of `2px dashed gray`\n- every card has a padding of `12px`',
      starter: page('img {\n  width: 80px;\n}', '<div class="card">\n  <img src="cake.svg" alt="A pink cake">\n  <p>Cake</p>\n</div>\n<div class="card">\n  <p>Soup, no photo yet</p>\n</div>\n<div class="card">\n  <img src="pizza.svg" alt="A pizza">\n  <p>Pizza</p>\n</div>'),
      hint: '`.card:has(img)`, and the opposite is `.card:not(:has(img))`.',
      solution: page('img {\n  width: 80px;\n}\n\n.card {\n  padding: 12px;\n}\n\n.card:has(img) {\n  background-color: lightcyan;\n}\n\n.card:not(:has(img)) {\n  border: 2px dashed gray;\n}', '<div class="card">\n  <img src="cake.svg" alt="A pink cake">\n  <p>Cake</p>\n</div>\n<div class="card">\n  <p>Soup, no photo yet</p>\n</div>\n<div class="card">\n  <img src="pizza.svg" alt="A pizza">\n  <p>Pizza</p>\n</div>'),
      tests: [['Cards with a picture are light cyan', codeHas('\\.card:has\\(\\s*(>\\s*)?img\\s*\\)\\s*\\{[^}]*background(-color)?\\s*:\\s*lightcyan')], ['The cake is one of them', style('.card:first-of-type', 'background-color', 'lightcyan')], ['The soup isn\'t', style('.card:nth-of-type(2)', 'background-color', 'transparent')], ['The cake has no border', style('.card:first-of-type', 'border-top-width', '0px')], ['Cards without one have a dashed line', codeHas(':not\\(\\s*:has\\(\\s*(>\\s*)?img\\s*\\)\\s*\\)\\s*\\{[^}]*border\\s*:[^;}]*dashed')], ['Every card has a padding', style('.card', 'padding', '12px')]],
    }),
    task('hard', 'Shorter', {
      prompt: 'Write these six selectors with `:is()`, so that each rule has only **one** selector without a comma outside of the parentheses. Everything has to look the same as before.',
      starter: page('main h2, main h3, main h4 {\n  color: indigo;\n}\n\nheader a, nav a, footer a {\n  color: black;\n}', '<header><a href="index.html">Home</a></header>\n<nav><a href="shop.html">Shop</a></nav>\n<main>\n  <h2>Two</h2>\n  <h3>Three</h3>\n  <h4>Four</h4>\n  <p><a href="more.html">More</a></p>\n</main>\n<footer><a href="terms.html">Terms</a></footer>'),
      hint: 'The first becomes `main :is(h2, h3, h4)`. In the second, the `:is()` stands at the beginning.',
      solution: page('main :is(h2, h3, h4) {\n  color: indigo;\n}\n\n:is(header, nav, footer) a {\n  color: black;\n}', '<header><a href="index.html">Home</a></header>\n<nav><a href="shop.html">Shop</a></nav>\n<main>\n  <h2>Two</h2>\n  <h3>Three</h3>\n  <h4>Four</h4>\n  <p><a href="more.html">More</a></p>\n</main>\n<footer><a href="terms.html">Terms</a></footer>'),
      tests: [['The first rule uses `:is()`', codeHas('main\\s*>?\\s*:is\\([^)]*\\)\\s*\\{')], ['The second, too', codeHas(':is\\([^)]*\\)\\s*>?\\s*a\\s*\\{')], ['The headings are still indigo', style('main h2, main h3, main h4', 'color', 'indigo')], ['The links outside are still black', style('header a, nav a, footer a', 'color', 'black')], ['There are only two rules', codeHas('^[^{]*\\{[^{]*\\{[^{]*$')]],
    }),
    task('expert', 'The to-do list', {
      prompt: 'Tick the boxes on the page and watch. Without changing the HTML:\n\n- an item whose box is ticked is `gray` and crossed out. `:checked` picks a ticked box\n- an item whose box is **not** ticked is `bold`\n- between the items there is `10px` of space, but not above the first\n- the list has no dots and no padding',
      starter: page('', TODO),
      hint: '`li:has(:checked)`, `li:not(:has(:checked))` and `li + li`.',
      solution: page('ul {\n  list-style: none;\n  padding: 0;\n}\n\nli + li {\n  margin-top: 10px;\n}\n\nli:has(:checked) {\n  color: gray;\n  text-decoration: line-through;\n}\n\nli:not(:has(:checked)) {\n  font-weight: bold;\n}', TODO),
      tests: [['The ticked item is gray', style('li:first-child', 'color', 'gray')], ['It is crossed out', style('li:first-child', 'text-decoration-line', 'line-through')], ['It isn\'t bold', style('li:first-child', 'font-weight', 'normal')], ['The others are bold', style('li:not(:first-child)', 'font-weight', 'bold')], ['They are black', style('li:not(:first-child)', 'color', 'black')], ['It works for every ticked box', codeHas('li:has\\([^)]*:checked\\s*\\)\\s*\\{')], ['10 pixels between them', style('li:not(:first-child)', 'margin-top', '10px')], ['Nothing above the first', style('li:first-child', 'margin-top', '0px')], ['There are no dots', style('ul', 'list-style-type', 'none')], ['There is no padding', style('ul', 'padding', '0px')], ['There are no classes', count('[class]', 0)]],
    }),
    task('expert', 'Not a single class', {
      prompt: 'Style this page with selectors alone:\n\n- the paragraph right after the `h1` is `20px` big and `dimgray`\n- in a `section`, everything has the same distance: whatever follows a sibling there gets `8px` above, and all other margins are 0. The star `*` picks any element, so `section > *` are all children\n- a `section` with a list in it has the background `honeydew`\n- the link that leads to a `.pdf` is `bold`\n- the last `section` has a line on top of `2px solid black`',
      starter: page('', '<h1>Hiking club</h1>\n<p>Up, and then down again.</p>\n<section>\n  <h2>Bring</h2>\n  <ul>\n    <li>Water</li>\n    <li>A whistle</li>\n  </ul>\n</section>\n<section>\n  <h2>Next walk</h2>\n  <p>On Sunday, if we find the car.</p>\n  <p><a href="walk.pdf">The way</a></p>\n</section>'),
      hint: '`section > * { margin: 0; }`, and after it `section > * + * { margin-top: 8px; }`.',
      solution: page('h1 + p {\n  font-size: 20px;\n  color: dimgray;\n}\n\nsection > * {\n  margin: 0;\n}\n\nsection > * + * {\n  margin-top: 8px;\n}\n\nsection:has(ul) {\n  background-color: honeydew;\n}\n\na[href$=".pdf"] {\n  font-weight: bold;\n}\n\nsection:last-of-type {\n  border-top: 2px solid black;\n}', '<h1>Hiking club</h1>\n<p>Up, and then down again.</p>\n<section>\n  <h2>Bring</h2>\n  <ul>\n    <li>Water</li>\n    <li>A whistle</li>\n  </ul>\n</section>\n<section>\n  <h2>Next walk</h2>\n  <p>On Sunday, if we find the car.</p>\n  <p><a href="walk.pdf">The way</a></p>\n</section>'),
      tests: [['The first paragraph is 20 pixels big', style('h1 + p', 'font-size', '20px')], ['It is dim gray', style('h1 + p', 'color', 'dimgray')], ['The other paragraphs aren\'t', style('section p', 'font-size', '16px')], ['The headings have no margin', style('section > h2', 'margin', '0px')], ['What follows has 8 pixels above', style('section > h2 ~ *', 'margin-top', '8px')], ['And nothing below', style('section > h2 ~ *', 'margin-bottom', '0px')], ['The section with the list is green', style('section:first-of-type', 'background-color', 'honeydew')], ['The other isn\'t', style('section:last-of-type', 'background-color', 'transparent')], ['It is found by its list', codeHas('section:has\\(')], ['The link to the file is bold', style('a', 'font-weight', 'bold')], ['The last section has a line', style('section:last-of-type', 'border-top', '2px solid black')], ['The first has none', style('section:first-of-type', 'border-top-width', '0px')], ['There are no classes', count('[class]', 0)]],
    }),
  ],
  questions: [
    mc('What is the difference between `ul li` and `ul > li`?', ['With `>`, only direct children are meant', 'There is none', 'With `>`, only the first is meant', 'With `>`, larger lists are meant'], 0, 'A space means: somewhere inside.'),
    mc('What does `h2 + p` pick?', ['The `p` right after an `h2`', 'Every `h2` and every `p`', 'A `p` in an `h2`', 'The `p` before an `h2`'], 0, 'Only the very next element.', shows('<style>h2 + p { color: red; }</style><h2>a</h2><p>b</p>', style('p', 'color', 'red'))),
    mc('What does `h2 ~ p` pick?', ['Every `p` after the `h2` with the same parent', 'The `p` right before the `h2`', 'Every `p` on the page', 'Every `p` in the `h2`'], 0, 'The wave reaches further than the plus.', shows('<style>h2 ~ p { color: red; }</style><h2>a</h2><div>b</div><p>c</p>', style('p', 'color', 'red'))),
    mc('Which selector picks links that end with `.pdf`?', ['`a[href$=".pdf"]`', '`a[href^=".pdf"]`', '`a.pdf`', '`a:last(".pdf")`'], 0, '`$=` is the end, `^=` the start.', shows('<style>a[href$=".pdf"] { color: red; }</style><a href="b.pdf">a</a>', style('a', 'color', 'red'))),
    mc('What does `li:not(:first-child)` pick?', ['All items but the first', 'Only the first item', 'No items', 'The last item'], 0, '`:not()` turns it around.'),
    mc('What does `article:has(img)` pick?', ['Articles that have a picture in them', 'Pictures in an article', 'Articles that come after a picture', 'All articles and all pictures'], 0, 'The article gets the rule, not the picture.', shows('<style>div:has(b) { color: red; }</style><div><b>a</b></div>', style('div', 'color', 'red'))),
    mc('What is `nav :is(a, button)` short for?', ['`nav a, nav button`', '`nav a button`', '`nav, a, button`', '`nav > a + button`'], 0, 'It saves you from writing `nav` twice.', shows('<style>nav :is(a, button) { color: red; }</style><nav><button>a</button></nav><button>b</button>', style('nav button', 'color', 'red'))),
    mc('Two paragraphs stand in the same `div`. What are they called?', ['Siblings', 'Parents', 'Twins', 'Children of each other'], 0, 'The `div` is their parent.'),
    qShort('Which single sign between two selectors means "direct child"?', '>', '`ul > li`', shows('<style>ul > li { color: red; }</style><ul><li>a</li></ul>', style('li', 'color', 'red'))),
  ],
})
