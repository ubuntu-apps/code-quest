// Capstone projects: An adventure in which you decide. Radio buttons and :has() instead of a program.
import { count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { calm, frame, has, on, sheet, styled } from '../_css.mjs'

const scene = (id, title, words, choices, first = '') => `  <section id="${id}" class="scene${first}">\n    <h2>${title}</h2>\n    <p>${words}</p>\n${choices.map(([to, label]) => `    <a href="#${to}">${label}</a>`).join('\n')}\n  </section>`
const START = scene('start', 'The door', 'You stand in front of an old house. It is raining. Inside, somebody is playing the tuba.', [['hall', 'Go in'], ['garden', 'Walk around the house']], ' first')
const HALL = scene('hall', 'The hall', 'The tuba falls silent. On the table stands a warm cake.', [['cake', 'Eat the cake'], ['garden', 'Go out at the back']])
const GARDEN = scene('garden', 'The garden', 'A goose looks at you. It has a key around its neck.', [['key', 'Ask politely'], ['start', 'Run away']])
const CAKE = scene('cake', 'The end: Cake', 'It was somebody\'s birthday cake. Now it is yours. You are invited to stay.', [['start', 'Play again']]).replace('class="scene"', 'class="scene end"')
const KEY = scene('key', 'The end: The key', 'The goose nods. The key opens the cellar. There are eleven more geese, and one tuba.', [['start', 'Play again']]).replace('class="scene"', 'class="scene end"')
const BAG = '  <fieldset class="bag">\n    <legend>What do you take along?</legend>\n    <label><input type="radio" name="bag" value="lamp" checked> A lamp</label>\n    <label><input type="radio" name="bag" value="umbrella"> An umbrella</label>\n    <label><input type="radio" name="bag" value="bread"> Bread</label>\n  </fieldset>'
const EXTRA = '    <p class="only umbrella">You stay dry. The goose is impressed.</p>\n    <p class="only bread">The goose eats the bread. Now you are friends.</p>'
const book = (...parts) => `<main class="book">\n  <h1>The house with the tuba</h1>\n${parts.join('\n')}\n</main>`
const GARDEN2 = GARDEN.replace('neck.</p>', `neck.</p>\n${EXTRA}`)
const S1 = ':root{--night:#171a2b;--page:#232842;--text:#f3ead8;--light:#ffc857} body{margin:0;background-color:var(--night);color:var(--text);font-family:Georgia, serif;line-height:1.6} .book{max-width:34rem;margin:0 auto;padding:24px 16px} .scene{padding:24px;border-radius:16px;background-color:var(--page)} .scene a{color:var(--light)}'
const S2 = '.scene a{display:block;margin-top:12px;padding:14px 18px;border:2px solid var(--light);border-radius:10px;color:var(--light);text-decoration:none;transition:translate 0.15s} .scene a::before{content:"→ "} .scene a:hover, .scene a:focus-visible{background-color:var(--light);color:var(--night);translate:6px 0}'
const S3 = '.scene{display:none} .scene:target{display:block} .book:not(:has(:target)) .first{display:block}'
const S4 = '.scene{animation:turn-page 0.5s ease-out} @keyframes turn-page{from{opacity:0;translate:0 14px}} @media (prefers-reduced-motion:reduce){.scene{animation:none} .scene a{transition:none}}'
const S5 = '.end{border:4px double var(--light);text-align:center} .end h2::after{content:" ★"}'
const S6 = '.bag{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 20px;padding:0;border:0} .bag label{padding:10px 16px;border:2px solid gray;border-radius:999px;cursor:pointer} .bag input{accent-color:var(--light)} .bag label:has(:checked){border-color:var(--light)}'
const S7 = '.only{display:none} .book:has([value="umbrella"]:checked) .umbrella, .book:has([value="bread"]:checked) .bread{display:block}'
const S8 = '.book:has(.end:target) .bag{display:none} .book:has(#garden:target){--page:#1f4030} .book:has(#cake:target){--page:#5a2745}'
const css = (...parts) => sheet(parts.join(' '))
const ALL = book(BAG, START, HALL, GARDEN2, CAKE, KEY)

export default makeTopic({
  id: 'capstone_adventure',
  title: 'An adventure in which you decide',
  paragraphs: [
    'A story in which the reader decides how it goes on. "Go in" or "Walk around the house"? For something like this, you need a program. Or do you?',
    '**Trick 1: `:target`.** If you click on a link to `#garden`, the element with this `id` is the target, and `:target` picks it. So every scene is hidden, and only the target is visible:\n\n```css\n.scene { display: none; }\n.scene:target { display: block; }\n```',
    '**Trick 2: `:has()`.** At the start, there is no target. Then the first scene should be visible: `.book:not(:has(:target)) .first`.',
    '**Trick 3: `:checked`.** A radio button remembers what somebody has chosen. With `:has()`, the whole book knows about it, and shows other sentences.',
    'That is really everything. The rest is a good story. Play it first, then build it.',
    'In a real project, you would soon write something like this in JavaScript. With CSS alone, the browser can\'t count, and it can\'t save anything. But it is a wonderful way to find out how far you can get.',
  ],
  sandboxCode: page(css(S1, S2, S3, S4, S5, S6, S7, S8), ALL),
  sandboxSnippets: [
    snippet('Only the HTML', ALL),
    snippet('The smallest adventure', page(sheet('.scene{display:none} .scene:target{display:block} main:not(:has(:target)) .first{display:block}'), '<main>\n  <section class="scene first" id="a">\n    <p>A door. <a href="#b">Open it</a></p>\n  </section>\n  <section class="scene" id="b">\n    <p>Another door. <a href="#a">Go back</a></p>\n  </section>\n</main>')),
  ],
  readMore: MDN('Web/CSS/Guides/Transitions/Using', 'MDN: Using CSS transitions'),
  challenges: [
    task('easy', 'The first scene', {
      prompt: 'The CSS for the book is ready. Write the first scene into the `main`, below the heading:\n\n- a `section` with the `id` `start` and the classes `scene first`\n- in it an `h2` (`The door`), and a `p` (`You stand in front of an old house. It is raining.`)\n- then two links: `Go in` to `#hall`, and `Walk around the house` to `#garden`',
      starter: page(css(S1), '<main class="book">\n  <h1>The house with the tuba</h1>\n</main>'),
      hint: '`<section id="start" class="scene first">`',
      solution: page(css(S1), book(START.replace(' Inside, somebody is playing the tuba.', ''))),
      tests: [['The first scene is there', exists('main.book > section#start.scene.first')], ['It has a heading', text('#start > h2', 'The door')], ['The story begins', text('#start > p', 'You stand in front of an old house. It is raining.')], ['You can go in', text('#start > a[href="#hall"]', 'Go in')], ['Or around the house', text('#start > a[href="#garden"]', 'Walk around the house')]],
    }),
    styled('easy', 'Night falls', {
      html: book(START), after: css(S1),
      prompt: 'Four variables for `:root`: `--night: #171a2b`, `--page: #232842`, `--text: #f3ead8`, `--light: #ffc857`.\n\n- the page has no margin, the background `--night`, the text color `--text`, the font Georgia (then `serif`), and the `line-height` `1.6`\n- `.book` is at most `34rem` wide, in the middle, with a padding of `24px 16px`\n- a `.scene` has a padding of `24px`, corners of `16px`, and the background `--page`. Its links are `--light`, because blue is hard to read on dark blue',
      hint: '`margin: 0 auto;` for the book.',
      tests: [...on('body', { 'The page has no margin': 'margin: 0', 'It is dark': 'background-color: #171a2b', 'The text is light': 'color: #f3ead8', 'The lines have air': 'line-height: 1.6' }), ['The light is a variable', has(':root|html', '--light', '#ffc857')], ['The page uses the variables', has('body', 'background(-color)?', 'var\\(\\s*--night')], ...on('.book', { 'The lines aren\'t too long': 'max-width: 34rem', 'The book has a padding': 'padding: 24px 16px' }), ['It lies in the middle', has('\\.book', 'margin(-inline)?', '[^;]*auto')], ...on('.scene', { 'A scene has a padding': 'padding: 24px', 'Its corners are round': 'border-radius: 16px', 'It has its color': 'background-color: var(--page)' }), ['The links can be read', style('.scene a', 'color', '#ffc857')]],
    }),
    styled('easy', 'Choices', {
      html: book(START), before: css(S1), after: css(S1, S2),
      prompt: 'The links become large choices:\n\n- a `.scene a` is a block with `12px` of margin on top, a padding of `14px 18px`, a border of `2px solid var(--light)`, corners of `10px`, text in `--light`, and without a line below\n- in front of it stands an arrow: `content: "→ "`\n- with the mouse **and** the keyboard, it is filled with `--light`, its text is `--night`, and it moves by `6px 0`. The movement takes `0.15s`',
      hint: '`.scene a:hover, .scene a:focus-visible { … }`',
      tests: [...on('.scene a', { 'Each choice has its own line': 'display: block', 'With air above': 'margin-top: 12px', 'It is easy to hit': 'padding: 14px 18px', 'It has a border': 'border: 2px solid #ffc857', 'Its corners are round': 'border-radius: 10px', 'Its text is light': 'color: #ffc857', 'There is no line below': 'text-decoration-line: none', 'It moves softly': 'transition: translate 0.15s' }), ['There is an arrow in front', has('[^{}]*a::?before', 'content', '["\'](→|\\\\2192)')], ['With the mouse, it is filled', has('[^{}]*a:hover[^{}]*', 'background(-color)?', 'var\\(\\s*--light')], ['With the keyboard, too', has('[^{}]*a:focus-visible[^{}]*', 'background(-color)?', 'var\\(\\s*--light')], ['It moves', has('[^{}]*a:hover[^{}]*', 'translate', '6px')]],
    }),
    styled('medium', 'One scene at a time', {
      html: book(START, HALL, GARDEN), before: css(S1, S2), after: css(S1, S2, S3),
      prompt: 'All the scenes stand below each other, and give everything away. Now comes the trick:\n\n- a `.scene` is hidden\n- the one that is the target (`:target`) is a `block`\n- as long as there is **no** target in the `.book`, `.first` is a `block`\n\nThen click through your story.',
      hint: '`.book:not(:has(:target)) .first`',
      tests: [['The other scenes are hidden', style('#hall, #garden', 'display', 'none')], ['The target is visible', has('(\\.scene)?:target', 'display', 'block')], ['At the start, you see the first scene', style('.first', 'display', 'block')], ['But only without a target', has('[^{}]*:not\\(\\s*:has\\([^{}]*:target\\s*\\)\\s*\\)[^{}]*', 'display', 'block')]],
    }),
    task('medium', 'Two endings', {
      prompt: 'The links in the hall and in the garden lead nowhere yet. Write two more scenes at the end of the book, both with the classes `scene end`:\n\n- `id="cake"`: the `h2` `The end: Cake`, the `p` `It was somebody\'s birthday cake.`, and a link `Play again` to `#start`\n- `id="key"`: the `h2` `The end: The key`, the `p` `The goose nods.`, and also a link `Play again` to `#start`',
      starter: page(css(S1, S2, S3), book(START, HALL, GARDEN)),
      hint: 'Copy a scene, and change it. Every `id` may exist only once.',
      solution: page(css(S1, S2, S3), book(START, HALL, GARDEN, CAKE.replace(' Now it is yours. You are invited to stay.', ''), KEY.replace(' The key opens the cellar. There are eleven more geese, and one tuba.', ''))),
      tests: [['There are five scenes', count('.book > section.scene[id]', 5)], ['One ends with cake', text('section#cake.scene.end > h2', 'The end: Cake')], ['It was a birthday cake', text('#cake > p', 'It was somebody\'s birthday cake.')], ['One ends with the key', text('section#key.scene.end > h2', 'The end: The key')], ['The goose nods', text('#key > p', 'The goose nods.')], ['Both lead back to the start', count('.end > a[href="#start"]', 2)], ['The links from before still lead there', count('a[href="#cake"], a[href="#key"]', 2)]],
    }),
    styled('medium', 'Turn the page', {
      html: book(START, HALL, GARDEN, CAKE, KEY), before: css(S1, S2, S3), after: css(S1, S2, S3, S4, S5),
      prompt: 'Whenever a scene becomes visible, its animation starts by itself:\n\n- the keyframes `turn-page` start transparent, and `14px` lower\n- each `.scene` plays them in `0.5s` with `ease-out`\n- for people who want less movement, it has no animation, and its links no `transition`\n\nThe endings look special: `.end` has a border of `4px double var(--light)`, and is centered. Behind its `h2` stands a star: `" ★"`.',
      hint: '`.end h2::after { content: " ★"; }`',
      tests: [['The page starts transparent', frame('turn-page', 'from|0%', 'opacity', '0\\s*[;}]')], ['And lower', frame('turn-page', 'from|0%', 'translate', '0(px)?\\s+14px')], ...on('.first', { 'A scene is turned over': 'animation-name: turn-page', 'In half a second': 'animation-duration: 0.5s', 'It brakes': 'animation-timing-function: ease-out' }), ['Who wants calm gets calm', calm('\\.scene', 'animation(-name)?', 'none')], ['The links, too', calm('\\.scene\\s+a', 'transition', 'none')], ...on('.end', { 'An end has a double border': 'border: 4px double var(--light)', 'It is centered': 'text-align: center' }), ['There is a star', has('\\.end\\s+h2::?after', 'content', '["\']\\s?(★|\\\\2605)')]],
    }),
    task('hard', 'Pack your bag', {
      prompt: 'Before the first scene, the reader chooses **one** thing.\n\n**HTML**, directly below the `h1`: a `fieldset` with the class `bag` and the `legend` `What do you take along?`. In it are three radio buttons with the name `bag`, each in its label: `A lamp` (`lamp`, chosen), `An umbrella` (`umbrella`), and `Bread` (`bread`).\n\n**CSS:**\n\n- `.bag` is a flex row that may wrap, with a gap of `8px`, no border, no padding, and the margin `0 0 20px`\n- its labels have a padding of `10px 16px`, a border of `2px solid gray`, and corners of `999px`\n- the chosen one has the border color `--light`',
      starter: page(css(S1, S2, S3, S4, S5), book(START, HALL, GARDEN, CAKE, KEY)),
      hint: '`.bag label:has(:checked) { border-color: var(--light); }`',
      solution: page(css(S1, S2, S3, S4, S5, S6), book(BAG, START, HALL, GARDEN, CAKE, KEY)),
      tests: [['The bag comes right after the title', exists('h1 + fieldset.bag + .first')], ['It asks a question', text('.bag > legend', 'What do you take along?')], ['There are three things', count('.bag label > input[type="radio"][name="bag"]', 3)], ['The lamp is chosen', exists('[value="lamp"][checked]')], ['One is an umbrella', text('.bag label:has([value="umbrella"])', 'An umbrella')], ['One is bread', text('.bag label:has([value="bread"])', 'Bread')], ...on('.bag', { 'They stand in a row': 'display: flex', 'It may wrap': 'flex-wrap: wrap', 'With a gap': 'column-gap: 8px', 'There is no frame': 'border-width: 0', 'And air below': 'margin: 0 0 20px' }), ...on('.bag label', { 'They are easy to hit': 'padding: 10px 16px', 'They are round': 'border-radius: 999px' }), ['The chosen one shines', style('.bag label:has(:checked)', 'border-color', '#ffc857')], ['The others are gray', style('.bag label:not(:has(:checked))', 'border-color', 'gray')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'The goose remembers', {
      html: ALL, before: css(S1, S2, S3, S4, S5, S6), after: css(S1, S2, S3, S4, S5, S6, S7),
      prompt: 'In the garden, there are two new sentences with the class `only`, one with `umbrella` and one with `bread`. Each should only be there if you have packed that thing:\n\n- `.only` is hidden\n- if the umbrella is chosen anywhere in the `.book`, `.umbrella` is a `block`. In the same way, `.bread` appears with the bread\n\nThen play it: pack the bread, and go to the goose.',
      hint: '`.book:has([value="umbrella"]:checked) .umbrella`',
      tests: [['Without packing, you see neither', style('.only', 'display', 'none')], ['With the umbrella, its sentence appears', has('[^{}]*:has\\([^{}]*umbrella[^{}]*:checked\\s*\\)\\s+(\\.only)?\\.umbrella[^{}]*', 'display', 'block')], ['With the bread, too', has('[^{}]*:has\\([^{}]*bread[^{}]*:checked\\s*\\)\\s+(\\.only)?\\.bread[^{}]*', 'display', 'block')], ['Both sentences are in the garden', count('#garden > .only', 2)]],
    }),
    styled('expert', 'The mood changes', {
      html: ALL, before: css(S1, S2, S3, S4, S5, S6, S7), after: css(S1, S2, S3, S4, S5, S6, S7, S8),
      prompt: 'The whole book reacts to where you are:\n\n- if the garden is the target, `--page` in the `.book` becomes `#1f4030`\n- if the cake is the target, it becomes `#5a2745`\n- if an **end** is the target, the `.bag` is hidden: there is nothing left to pack\n\nWith the variable, everything that uses it changes at once.',
      hint: '`.book:has(#garden:target) { --page: #1f4030; }`',
      tests: [['The garden is green', has('\\.book:has\\([^{}]*#garden:target\\s*\\)', '--page', '#1f4030')], ['With cake, it is festive', has('\\.book:has\\([^{}]*#cake:target\\s*\\)', '--page', '#5a2745')], ['At the end, the bag is gone', has('\\.book:has\\([^{}]*\\.end:target\\s*\\)\\s+\\.bag', 'display', 'none')], ['At the start, it is there', style('.bag', 'display', 'flex')], ['At the start, the page is blue', style('.first', 'background-color', '#232842')]],
    }),
    task('expert', 'Your own chapter', {
      prompt: 'The hall gets a third door. Build a whole branch by yourself:\n\n- in the hall, a third link `Look under the table` leads to `#table`\n- the new scene has the `id` `table`, the class `scene`, the `h2` `Under the table`, and a `p` with whatever you like. In it stands a second `p` with the classes `only lamp`: `In the light of your lamp, you see the tuba player.`\n- this sentence appears only if the lamp has been chosen\n- from there, two links lead on: one to `#garden`, one to `#cake`. You choose the words\n- if `#table` is the target, `--page` is `#3a3020`',
      starter: page(css(S1, S2, S3, S4, S5, S6, S7, S8), ALL),
      hint: 'You need one link, one scene, and two rules. All the rules are similar to one that is already there.',
      solution: page(`${css(S1, S2, S3, S4, S5, S6, S7, S8)}\n\n${sheet('.book:has([value="lamp"]:checked) .lamp{display:block} .book:has(#table:target){--page:#3a3020}')}`, ALL.replace('    <a href="#garden">Go out at the back</a>', '    <a href="#garden">Go out at the back</a>\n    <a href="#table">Look under the table</a>').replace(CAKE, `${scene('table', 'Under the table', 'It is dark, and somebody is breathing.', [['garden', 'Crawl out into the garden'], ['cake', 'Share the cake']]).replace('breathing.</p>', 'breathing.</p>\n    <p class="only lamp">In the light of your lamp, you see the tuba player.</p>')}\n${CAKE}`)),
      tests: [['A link leads there', text('#hall > a[href="#table"]', 'Look under the table')], ['The scene exists', exists('.book > section#table.scene')], ['It has a heading', text('#table > h2', 'Under the table')], ['It tells something', exists('#table > p:not(.only):not(:empty)')], ['There is a sentence for the lamp', text('#table > p.only.lamp', 'In the light of your lamp, you see the tuba player.')], ['You see it, because the lamp is chosen', style('.lamp', 'display', 'block')], ['But only then', has('[^{}]*:has\\([^{}]*lamp[^{}]*:checked\\s*\\)\\s+(\\.only)?\\.lamp[^{}]*', 'display', 'block')], ['One way leads into the garden', exists('#table > a[href="#garden"]')], ['One to the cake', exists('#table > a[href="#cake"]')], ['The color changes', has('\\.book:has\\([^{}]*#table:target\\s*\\)', '--page', '#3a3020')], ['The other scenes are still there', count('.scene', 6)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('When does `:target` pick an element?', ['When its `id` stands behind the # in the address', 'When the mouse is on it', 'When it is in the middle', 'Always'], 0, 'For example after a click on a link to it.'),
    mc('Why does the first scene need a rule of its own?', ['At the start, there is no target yet', 'It is the longest', 'It has two links', 'It is always visible'], 0, 'Without the rule, the book would be empty.', shows(page(sheet('p{color:blue} main:not(:has(:target)) p{color:red}'), '<main>\n  <p id="a">a</p>\n</main>'), style('p', 'color', 'red'))),
    mc('What does `.book:has([value="bread"]:checked) .bread` pick?', ['`.bread`, but only if the bread has been chosen', 'The radio button for the bread', 'The whole book', 'All breads'], 0, 'The book knows what happens in it.'),
    mc('Why does the animation start anew in every scene?', ['An element that becomes visible plays its animation from the start', 'Because it runs forever', 'Because of the link', 'It doesn\'t'], 0, 'From `display: none` to `block`, everything begins again.'),
    mc('Why does it help that the color is a variable?', ['The book changes one value, and everything in it follows', 'Variables are more colorful', 'It is shorter', 'Only variables can be dark'], 0, 'A variable is passed on to everything inside.'),
    mc('What can\'t this adventure do?', ['Count how many cakes you have eaten', 'Show different endings', 'Remember what is in the bag', 'Change its colors'], 0, 'For counting and saving, you need JavaScript.'),
    mc('What happens if you press "Back" in the browser?', ['You are in the scene before', 'The bag is empty', 'The story ends', 'Nothing'], 0, 'Every link is a step in the history. That is a present of `:target`.'),
    mc('Two scenes have the same `id`. What happens?', ['A link only ever finds the first one', 'Both are shown', 'The page shows an error', 'The second one is deleted'], 0, 'An `id` may exist only once.'),
    qShort('Which pseudo-class picks the element whose `id` stands in the address?', 'target', 'It means "goal".'),
  ],
})
