// Parts of a page side quest (medium): A guide to an island. Table of contents, chapters, sticky menu, questions.
import { attribute, codeHas, count, exists, fits, makeProject, mc, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const chapters = ({ ids = true, faq = false, kbd = false } = {}) => `<main>
  <h1>Gull Island</h1>
  <section${ids ? ' id="arrive"' : ''}>
    <h2>Arrive</h2>
    <p>The ferry takes two hours. Sit inside.</p>
  </section>
  <section${ids ? ' id="sleep"' : ''}>
    <h2>Sleep</h2>
    <h3>In a bed</h3>
    <p>There is one hotel, and one room.</p>
    <h3>In a tent</h3>
    <p>The wind is free.</p>
  </section>
  <section${ids ? ' id="eat"' : ''}>
    <h2>Eat</h2>
    <p>${kbd ? '<strong class="warn">Hold on to your sandwich.</strong>' : 'Hold on to your sandwich.'}</p>
  </section>${faq ? `
  <section id="questions">
    <h2>Questions</h2>
    <details name="faq">
      <summary>Is there internet?</summary>
      <p>On the hill, on Tuesdays.</p>
    </details>
    <details name="faq">
      <summary>Are the gulls dangerous?</summary>
      <p>Only to sandwiches.</p>
    </details>
  </section>` : ''}
</main>`
const nav = (faq = false) => `<nav aria-label="On this page">
  <ul>
    <li><a href="#arrive">Arrive</a></li>
    <li><a href="#sleep">Sleep</a></li>
    <li><a href="#eat">Eat</a></li>${faq ? '\n    <li><a href="#questions">Questions</a></li>' : ''}
  </ul>
</nav>`
const BASE = 'html {\n  scroll-behavior: smooth;\n}\n\nbody {\n  margin: 0;\n  line-height: 1.6;\n}\n\nmain {\n  max-width: 640px;\n  margin: 0 auto;\n  padding: 16px;\n}'
const BAR = 'nav {\n  position: sticky;\n  top: 0;\n  background-color: steelblue;\n}\n\nnav ul {\n  display: flex;\n  list-style: none;\n  margin: 0;\n  padding: 0;\n}\n\nnav a {\n  display: block;\n  padding: 14px;\n  color: white;\n  text-decoration: none;\n}'
const SECTION = 'section {\n  scroll-margin-top: 64px;\n}\n\nh2 {\n  border-bottom: 3px solid steelblue;\n}\n\nh3 {\n  margin-bottom: 0;\n}\n\nh3 + p {\n  margin-top: 4px;\n}'
const FAQ = 'details {\n  border: 1px solid steelblue;\n  border-radius: 8px;\n  padding: 12px;\n}\n\ndetails + details {\n  margin-top: 8px;\n}\n\nsummary {\n  cursor: pointer;\n}\n\ndetails[open] {\n  background-color: aliceblue;\n}'
const css = (...parts) => parts.join('\n\n')

export default makeProject('medium', {
  id: 'proj_guide',
  title: 'A guide to an island',
  paragraphs: [
    'A long page can be as comfortable as a short one, if people find their way. In this side quest you write a travel guide for an island that belongs to its gulls.',
    'What makes it comfortable:',
    '- headings in the right order\n- a menu that jumps to each chapter, and stays at the top\n- chapters that stop below the menu, and not under it\n- questions that open only when somebody wants the answer',
    'On your page below, the links to a chapter work. Try them after every step.',
  ],
  sandboxCode: page(css(BASE, BAR, SECTION, FAQ), `${nav(true)}\n${chapters({ faq: true })}`),
  sandboxSnippets: [
    snippet('Only the outline', page('p, nav, details {\n  display: none;\n}\n\nh2 {\n  margin-left: 20px;\n}\n\nh3 {\n  margin-left: 40px;\n}', chapters({ faq: true }))),
    snippet('Without the bar', page(BASE, `${nav()}\n${chapters()}`)),
  ],
  challenges: [
    task('easy', 'Order in the headings', {
      prompt: 'All the headings of this guide are `h2`. Correct them: `Gull Island` is the topic of the page, and `In a bed` and `In a tent` are parts of `Sleep`.',
      starter: chapters({ ids: false }).replace(/h[13]>/g, 'h2>'),
      hint: 'One becomes an `h1`, two become an `h3`.',
      solution: chapters({ ids: false }),
      tests: [['The topic is the island', text('h1', 'Gull Island')], ['There is only one `h1`', count('h1', 1)], ['There are three chapters', count('section > h2', 3)], ['The bed is a part', text('h3:first-of-type', 'In a bed')], ['The tent, too', text('h3:last-of-type', 'In a tent')], ['There are two parts', count('h3', 2)]],
    }),
    task('medium', 'Jump to a chapter', {
      prompt: 'Give the sections the ids `arrive`, `sleep` and `eat`. Then write the menu above `main`: a `nav` with the `aria-label` `On this page`, and a list of three links with the names of the chapters.\n\nThe page glides when it jumps.',
      starter: page('', chapters({ ids: false })),
      hint: 'The rule for gliding belongs to `html`.',
      solution: page('html {\n  scroll-behavior: smooth;\n}', `${nav()}\n${chapters()}`),
      tests: [['The first chapter has its name', text('section#arrive > h2', 'Arrive')], ['The second, too', text('section#sleep > h2', 'Sleep')], ['And the third', text('section#eat > h2', 'Eat')], ['The menu has its name', attribute('nav', 'aria-label', 'On this page')], ['The first link is right', text('nav > ul > li > a[href="#arrive"]', 'Arrive')], ['The second, too', text('nav > ul > li > a[href="#sleep"]', 'Sleep')], ['And the third', text('nav > ul > li > a[href="#eat"]', 'Eat')], ['The menu comes first', order('nav', 'main')], ['The page glides', codeHas('html\\s*\\{[^}]*scroll-behavior\\s*:\\s*smooth')]],
    }),
    task('medium', 'The bar', {
      prompt: 'The menu becomes a bar that stays:\n\n- `nav`: sticks at the top (`0`), `steelblue`\n- the list: a row without dots, margin and padding\n- the links: blocks with a padding of `14px`, `white`, without a line\n\nThe page has no margin. `main` is at most `640px` wide, in the middle, with a padding of `16px`.',
      starter: page('html {\n  scroll-behavior: smooth;\n}', `${nav()}\n${chapters()}`),
      hint: 'From the outside to the inside: `body`, `main`, `nav`, `nav ul`, `nav a`.',
      solution: page(css(BASE.replace('\n  line-height: 1.6;', ''), BAR), `${nav()}\n${chapters()}`),
      tests: [['The bar sticks', style('nav', 'position', 'sticky')], ['At the top', style('nav', 'top', '0px')], ['It is steel blue', style('nav', 'background-color', 'steelblue')], ['The links stand side by side', row('nav li', PHONE)], ['There are no dots', style('nav ul', 'list-style-type', 'none')], ['The list has no margin', style('nav ul', 'margin', '0px')], ['And no padding', style('nav ul', 'padding', '0px')], ['The links are blocks', style('nav a', 'display', 'block')], ['They are easy to hit', style('nav a', 'padding', '14px')], ['They are white', style('nav a', 'color', 'white')], ['They have no line', style('nav a', 'text-decoration-line', 'none')], ['The page has no margin', style('body', 'margin', '0px')], ['The text is at most 640 pixels wide', style('main', 'max-width', '640px')], ['It is in the middle', codeHas('main\\s*\\{[^}]*margin[^;}]*auto')], ['It has room', style('main', 'padding', '16px')]],
    }),
    task('hard', 'Not under the bar', {
      prompt: 'Jump to `Eat`: the bar covers the heading. Let every `section` stop `64px` earlier.\n\nAnd the headings get some style:\n\n- `h2`: a line below of `3px solid steelblue`\n- `h3`: no margin below\n- a paragraph right after an `h3`: only `4px` above\n- on the whole page, the line height is `1.6`',
      starter: page(css(BASE.replace('\n  line-height: 1.6;', ''), BAR), `${nav()}\n${chapters()}`),
      hint: '`scroll-margin-top` for the sections. The paragraph is `h3 + p`.',
      solution: page(css(BASE, BAR, SECTION), `${nav()}\n${chapters()}`),
      tests: [['The chapters stop earlier', style('section', 'scroll-margin-top', '64px')], ['The chapters have a line', style('h2', 'border-bottom', '3px solid steelblue')], ['The parts have no space below', style('h3', 'margin-bottom', '0px')], ['Their paragraphs are close', style('h3 + p', 'margin-top', '4px')], ['The others aren\'t', style('h2 + p', 'margin-top', '16px')], ['The lines have room', style('body', 'line-height', '1.6')]],
    }),
    task('hard', 'Questions', {
      prompt: 'Add a fourth chapter at the end of `main`: a `section` with the id `questions` and an `h2` with `Questions`. The menu gets a link to it.\n\nIn it stand two `details` with the `name` `faq`:\n\n- `Is there internet?`: `On the hill, on Tuesdays.`\n- `Are the gulls dangerous?`: `Only to sandwiches.`\n\nEvery box has a border of `1px solid steelblue`, corners of `8px`, and a padding of `12px`. If it follows another box, there are `8px` above it. If it is open, it is `aliceblue`.',
      starter: page(css(BASE, BAR, SECTION), `${nav()}\n${chapters()}`),
      hint: 'The questions are a `summary`, the answers a `p`. The space is `details + details`.',
      solution: page(css(BASE, BAR, SECTION, FAQ), `${nav(true)}\n${chapters({ faq: true })}`),
      tests: [['The chapter is the last one', text('main > section#questions:last-child > h2', 'Questions')], ['The menu leads to it', text('nav li:last-child > a[href="#questions"]', 'Questions')], ['There are two boxes', count('#questions > details', 2)], ['Only one is open at a time', attribute('details', 'name', 'faq')], ['The first question is right', text('details:first-of-type > summary', 'Is there internet?')], ['Its answer, too', text('details:first-of-type > p', 'On the hill, on Tuesdays.')], ['The second question is right', text('details:last-of-type > summary', 'Are the gulls dangerous?')], ['Its answer, too', text('details:last-of-type > p', 'Only to sandwiches.')], ['The boxes have a border', style('details', 'border', '1px solid steelblue')], ['Their corners are round', style('details', 'border-radius', '8px')], ['Their padding is 12 pixels', style('details', 'padding', '12px')], ['8 pixels above the second', style('details:last-of-type', 'margin-top', '8px')], ['Nothing above the first', style('details:first-of-type', 'margin-top', '0px')], ['Open ones are alice blue', codeHas('details\\[open\\]\\s*\\{[^}]*background(-color)?\\s*:\\s*aliceblue')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'The last touch', {
      prompt: 'Four small things make the guide complete:\n\n- the chapters are numbered by CSS: `main` starts the counter `chapter`, each `h2` adds one, and before it stands the number with a dot and a space\n- in `Eat`, the sentence is a warning: put it into a `strong` with the class `warn`. CSS writes `⚠ ` before it, and it is `darkred`\n- the first element of the page is a link with the class `skip` and the text `Skip to the guide`, to `main`, which gets the id `guide`. It is `absolute`, `-100px` from the top, and with `:focus` it comes down to `0`\n- it has to lie above the bar, so it gets the `z-index` `1`',
      starter: page(css(BASE, BAR, SECTION, FAQ), `${nav(true)}\n${chapters({ faq: true })}`),
      hint: 'Two rules with `::before`, two for `.skip`, and two for the counter.',
      solution: page(css(BASE, BAR, SECTION, FAQ, 'main {\n  counter-reset: chapter;\n}\n\nh2 {\n  counter-increment: chapter;\n}\n\nh2::before {\n  content: counter(chapter) ". ";\n}\n\n.warn {\n  color: darkred;\n}\n\n.warn::before {\n  content: "⚠ ";\n}\n\n.skip {\n  position: absolute;\n  top: -100px;\n  z-index: 1;\n  background-color: gold;\n  padding: 12px;\n}\n\n.skip:focus {\n  top: 0;\n}'), `<a class="skip" href="#guide">Skip to the guide</a>\n${nav(true)}\n${chapters({ faq: true, kbd: true }).replace('<main>', '<main id="guide">')}`),
      tests: [['The counter starts', style('main', 'counter-reset', 'chapter 0')], ['Each chapter adds one', style('h2', 'counter-increment', 'chapter 1')], ['The number stands before it', codeHas('h2::?before\\s*\\{[^}]*content\\s*:\\s*counter\\(\\s*chapter\\s*\\)\\s*["\']\\. ["\']')], ['The warning is important', text('#eat strong.warn', 'Hold on to your sandwich.')], ['It is dark red', style('.warn', 'color', 'darkred')], ['CSS adds the sign', codeHas('\\.warn::?before\\s*\\{[^}]*content\\s*:\\s*["\']⚠')], ['The skip link comes first', text('body > a.skip:first-child', 'Skip to the guide')], ['It leads to `main`', attribute('.skip', 'href', '#guide')], ['`main` has its name', exists('main#guide')], ['The link is absolute', style('.skip', 'position', 'absolute')], ['It is hidden above the page', style('.skip', 'top', '-100px')], ['The keyboard brings it down', codeHas('\\.skip:focus(-visible)?\\s*\\{[^}]*top\\s*:\\s*0')], ['It lies above the bar', style('.skip', 'z-index', '1')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does each `section` have an `id`, and not a class?', ['A link can jump only to an `id`', 'Classes are slower', 'A `section` can\'t have a class', 'An `id` looks better'], 0, 'And each `id` is there only once, so the target is clear.'),
    mc('The bar is 56 pixels high. Which `scroll-margin-top` is fine for the chapters?', ['64 pixels', '0 pixels', '10 pixels', '-56 pixels'], 0, 'A little more than the height of the bar.'),
    mc('What happens if you add a chapter in the middle?', ['The numbers are right by themselves', 'All the numbers have to be changed by hand', 'The last chapter disappears', 'The counter starts again'], 0, 'CSS counts them each time.'),
    mc('Why is `Hold on to your sandwich.` in the HTML, but the sign before it isn\'t?', ['The words are needed, the sign only decorates', 'Signs aren\'t allowed in HTML', 'The words are too long for CSS', 'It is a mistake'], 0, 'What people need belongs in the HTML.'),
    mc('Why shouldn\'t the ferry times be hidden in a `details`?', ['Everybody needs them', 'Times can\'t stand in a `details`', 'They are too short', 'The box would be too large'], 0, 'Hide only what most people can do without.'),
    qShort('Which attribute gives the second `nav` or a table of contents a name that is read aloud?', 'aria-label', 'For example `aria-label="On this page"`.'),
  ],
})
