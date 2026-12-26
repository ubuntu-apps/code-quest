// Parts of a page: Open and close. details and summary, without any JavaScript.
import { attribute, code, codeHas, count, exists, fits, makeTopic, mc, MDN, order, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const Q1 = '<details>\n  <summary>Can I bring my dog?</summary>\n  <p>Yes, if it can swim.</p>\n</details>'
const Q2 = '<details>\n  <summary>Is there a shower?</summary>\n  <p>There is a lake.</p>\n</details>'
const Q3 = '<details>\n  <summary>When does it open?</summary>\n  <p>When Paul is awake.</p>\n</details>'

export default makeTopic({
  id: 'open_close',
  title: 'Open and close',
  paragraphs: [
    'On many pages you click on a question, and the answer opens below it. You might think that this needs a program. HTML can do it alone:',
    code('<details>', '  <summary>Can I bring my dog?</summary>', '  <p>Yes, if it can swim.</p>', '</details>'),
    '`summary` is what you always see. It has to be the first element in `details`. Everything after it appears when you click. Try it on your page!',
    'It works with the keyboard as well, and a screen reader says whether it is open. You get all that for free. If you built it yourself, you would have to think of each of these things.',
    `With the attribute \`open\` it starts open. This attribute has no value, it is just there or not:\n\n${code('<details open>', '  <summary>What do I need?</summary>', '  <p>A towel.</p>', '</details>')}`,
    'If several `details` share the same `name`, only **one** of them is open at a time. When you open another, the first closes.',
    `In CSS, \`details[open]\` picks the ones that are open, so an open box can look different:\n\n${code('<style>', '  summary {', '    cursor: pointer;', '    font-weight: bold;', '  }', '', '  details[open] {', '    background-color: lightyellow;', '  }', '</style>', '', '<details open>', '  <summary>Open</summary>', '  <p>You can read me.</p>', '</details>')}`,
    'Hide only what people can do without. If everybody needs it, such as the price, leave it open.',
  ],
  sandboxCode: page('details {\n  border: 1px solid lightgray;\n  border-radius: 8px;\n  padding: 12px;\n  margin-bottom: 8px;\n}\n\nsummary {\n  cursor: pointer;\n}\n\ndetails[open] {\n  border-color: teal;\n}', [Q1, Q2, Q3].join('\n')),
  sandboxSnippets: [
    snippet('Only one at a time', [Q1, Q2, Q3].join('\n').replaceAll('<details>', '<details name="questions">')),
    snippet('One in the other', '<details>\n  <summary>A box</summary>\n  <details>\n    <summary>A smaller box</summary>\n    <p>A mint. Take it.</p>\n  </details>\n</details>'),
    snippet('Another color for the triangle', page('summary::marker {\n  color: crimson;\n}', Q1)),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/details', 'MDN: The details element'),
  challenges: [
    task('easy', 'Click to read on', {
      prompt: 'Turn these two lines into something you can open: the question is always there, and the answer comes when you click on it.',
      starter: '<p>What is the password?</p>\n<p>We will never tell you. It is on the wall.</p>',
      hint: '`details` goes around both, and the question becomes a `summary`. The answer stays a `p`.',
      solution: '<details>\n  <summary>What is the password?</summary>\n  <p>We will never tell you. It is on the wall.</p>\n</details>',
      tests: [['The question can be clicked', text('details > summary', 'What is the password?')], ['The answer is below it', text('details > summary + p', 'We will never tell you. It is on the wall.')], ['The question is there only once', count('p', 1)]],
    }),
    task('easy', 'Already open', {
      prompt: 'The first question is the one that everybody asks. Let it be open from the start. The second stays closed.',
      starter: `${Q3}\n${Q2}`,
      hint: 'The attribute is `open`. It needs no value.',
      solution: `${Q3.replace('<details>', '<details open>')}\n${Q2}`,
      tests: [['The first is open', exists('details:first-of-type[open]')], ['The second is closed', count('details[open]', 1)], ['Nothing else has changed', count('details > summary', 2)]],
    }),
    task('easy', 'Show that I can click', {
      prompt: 'Give the `summary` a mouse pointer that says "click me" (`cursor: pointer`), a `bold` text and a padding of `10px`.',
      starter: page('', Q1),
      hint: 'Three lines in one rule for `summary`.',
      solution: page('summary {\n  cursor: pointer;\n  font-weight: bold;\n  padding: 10px;\n}', Q1),
      tests: [['The pointer is right', style('summary', 'cursor', 'pointer')], ['The text is bold', style('summary', 'font-weight', 'bold')], ['The padding is 10 pixels', style('summary', 'padding', '10px')], ['The answer isn\'t bold', style('details p', 'font-weight', 'normal')]],
    }),
    task('medium', 'Open looks different', {
      prompt: 'Every box has a border of `1px solid silver` and a padding of `12px`. A box that is **open** has the background `aliceblue`, and its `summary` is `navy`.',
      starter: page('', `${Q1.replace('<details>', '<details open>')}\n${Q2}`),
      hint: 'The selectors are `details`, `details[open]` and `details[open] summary`.',
      solution: page('details {\n  border: 1px solid silver;\n  padding: 12px;\n}\n\ndetails[open] {\n  background-color: aliceblue;\n}\n\ndetails[open] summary {\n  color: navy;\n}', `${Q1.replace('<details>', '<details open>')}\n${Q2}`),
      tests: [['Every box has a border', style('details', 'border', '1px solid silver')], ['And a padding', style('details', 'padding', '12px')], ['The open one is alice blue', style('details[open]', 'background-color', 'aliceblue')], ['The closed one isn\'t', style('details:not([open])', 'background-color', 'transparent')], ['The open question is navy', style('details[open] summary', 'color', 'navy')], ['The closed one is black', style('details:not([open]) summary', 'color', 'black')], ['There are no classes', count('[class]', 0)]],
    }),
    task('medium', 'One after the other', {
      prompt: 'When somebody opens a question, the one before should close by itself. Give all three the same `name`: `help`.',
      starter: [Q1, Q2, Q3].join('\n'),
      hint: 'The attribute belongs to each `details`: `<details name="help">`.',
      solution: [Q1, Q2, Q3].join('\n').replaceAll('<details>', '<details name="help">'),
      tests: [['All three have the same name', attribute('details', 'name', 'help')], ['There are still three', count('details', 3)]],
    }),
    task('medium', 'It doesn\'t open right', {
      prompt: 'Click on the triangle: the browser shows its own word for "details", and the question appears only when it is open. Find out why, and correct the HTML.',
      starter: '<details>\n  <p>Is the soup hot?</p>\n  <p>Only on the first day.</p>\n</details>',
      hint: 'What you always see has to be a `summary`.',
      solution: '<details>\n  <summary>Is the soup hot?</summary>\n  <p>Only on the first day.</p>\n</details>',
      tests: [['You always see the question', text('details > summary:first-child', 'Is the soup hot?')], ['The answer comes when you click', text('details > p', 'Only on the first day.')], ['There is only one answer', count('details > p', 1)]],
    }),
    task('hard', 'Questions and answers', {
      prompt: 'Build a help page in `main`:\n\n- an `h1` with `Questions`\n- three `details` with the `name` `faq`. The questions are `Where are you?`, `Who are you?` and `Why?`. Write the answers yourself, each in a paragraph\n- the first is open\n- between the boxes there is only a line: every `details` has a border below of `1px solid lightgray`, and a padding of `14px 0`',
      starter: page('', ''),
      hint: 'Write one box, copy it twice, and then change the words.',
      solution: page('details {\n  border-bottom: 1px solid lightgray;\n  padding: 14px 0;\n}', '<main>\n  <h1>Questions</h1>\n  <details name="faq" open>\n    <summary>Where are you?</summary>\n    <p>Behind the station.</p>\n  </details>\n  <details name="faq">\n    <summary>Who are you?</summary>\n    <p>Two sisters and a parrot.</p>\n  </details>\n  <details name="faq">\n    <summary>Why?</summary>\n    <p>The parrot wanted it.</p>\n  </details>\n</main>'),
      tests: [['The heading is in `main`', text('main > h1', 'Questions')], ['There are three boxes', count('main > details', 3)], ['They all belong together', attribute('details', 'name', 'faq')], ['The first question is right', text('details:nth-of-type(1) > summary', 'Where are you?')], ['The second, too', text('details:nth-of-type(2) > summary', 'Who are you?')], ['And the third', text('details:nth-of-type(3) > summary', 'Why?')], ['Each has an answer', count('details > summary + p:not(:empty)', 3)], ['The first is open', exists('details:nth-of-type(1)[open]')], ['The others are closed', count('details[open]', 1)], ['There is a line below each', style('details', 'border-bottom', '1px solid lightgray')], ['The padding is right', style('details', 'padding', '14px 0')]],
    }),
    task('hard', 'Plus instead of a triangle', {
      prompt: 'Replace the triangle by a sign of your own:\n\n- `summary` loses its triangle with `list-style: none`. It is a row with the question on the left and the sign on the right (`justify-content: space-between`)\n- put a `span` with the class `sign` and the text `+` into each `summary`, after the question. A screen reader shouldn\'t read it, so it gets `aria-hidden="true"`\n- if the box is open, the sign is turned: `rotate: 45deg`. A plus then looks like an x',
      starter: page('summary {\n  cursor: pointer;\n  padding: 12px;\n}', `${Q1.replace('<details>', '<details open>')}\n${Q2}`),
      hint: '`display: flex;` makes the row. The last selector is `details[open] .sign`.',
      solution: page('summary {\n  cursor: pointer;\n  padding: 12px;\n  list-style: none;\n  display: flex;\n  justify-content: space-between;\n}\n\ndetails[open] .sign {\n  rotate: 45deg;\n}', `${Q1.replace('<details>', '<details open>')}\n${Q2}`.replaceAll('</summary>', ' <span class="sign" aria-hidden="true">+</span></summary>')),
      tests: [['Both questions have a sign', count('summary > .sign', 2)], ['It is a plus', text('.sign', '+')], ['It isn\'t read aloud', attribute('.sign', 'aria-hidden', 'true')], ['The triangle is gone', style('summary', 'list-style-type', 'none')], ['The question is a row', style('summary', 'display', 'flex')], ['The sign is on the right', style('summary', 'justify-content', 'space-between')], ['The open one is turned', style('details[open] .sign', 'rotate', '45deg')], ['The closed one isn\'t', style('details:not([open]) .sign', 'rotate', 'none')]],
    }),
    task('expert', 'A menu that folds', {
      prompt: 'On phones, a menu is often hidden behind a button. Build one without JavaScript, in a `header` with a `strong` that says `Ferry Lines`:\n\n- a `nav`, in it a `details` with the `summary` `Menu`, and in that a `ul` with links to `Times` (`times.html`) and `Tickets` (`tickets.html`)\n- the `header` is a row with the name on the left and the menu on the right, with a padding of `12px`, and `lightcyan`\n- the list lies on top of the page: `nav` is `relative`, and the `ul` `absolute`, at the right (`0`). It is `white`, has no dots and no margin, a padding of `12px`, and a shadow of `0 6px 16px` in black with `25%`',
      starter: page('', ''),
      hint: 'First write the HTML and look whether it opens. Relative outside, absolute inside.',
      solution: page('header {\n  display: flex;\n  justify-content: space-between;\n  padding: 12px;\n  background-color: lightcyan;\n}\n\nnav {\n  position: relative;\n}\n\nnav ul {\n  position: absolute;\n  right: 0;\n  background-color: white;\n  list-style: none;\n  margin: 0;\n  padding: 12px;\n  box-shadow: 0 6px 16px rgb(0 0 0 / 25%);\n}', '<header>\n  <strong>Ferry Lines</strong>\n  <nav>\n    <details>\n      <summary>Menu</summary>\n      <ul>\n        <li><a href="times.html">Times</a></li>\n        <li><a href="tickets.html">Tickets</a></li>\n      </ul>\n    </details>\n  </nav>\n</header>'),
      tests: [['The name is in the `header`', text('header > strong', 'Ferry Lines')], ['The menu can be opened', text('header > nav > details > summary', 'Menu')], ['The first link is right', text('details > ul > li > a[href="times.html"]', 'Times')], ['The second, too', text('details > ul > li > a[href="tickets.html"]', 'Tickets')], ['The name comes first', order('header > strong', 'header > nav')], ['The `header` is a row', style('header', 'display', 'flex')], ['The menu is on the right', style('header', 'justify-content', 'space-between')], ['Its padding is 12 pixels', style('header', 'padding', '12px')], ['It is light cyan', style('header', 'background-color', 'lightcyan')], ['The list counts from the `nav`', style('nav', 'position', 'relative')], ['It lies on top of the page', style('nav ul', 'position', 'absolute')], ['It is at the right', style('nav ul', 'right', '0px')], ['It is white', style('nav ul', 'background-color', 'white')], ['It has no dots', style('nav ul', 'list-style-type', 'none')], ['It has no margin', style('nav ul', 'margin', '0px')], ['Its padding is 12 pixels', style('nav ul', 'padding', '12px')], ['Its shadow is right', style('nav ul', 'box-shadow', '0 6px 16px rgb(0 0 0 / 25%)')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'The quiz', {
      prompt: 'Build two quiz cards where the answer opens on a click. The HTML is there:\n\n- each `details` is a card: at most `320px` wide, corners of `14px` that cut whatever sticks out, `16px` of space below, and a border of `2px solid indigo`\n- the `summary`: a padding of `20px`, centered, `20px` big, without a triangle (`list-style: none`), and with the pointer `pointer`\n- in an open card, the `summary` is `indigo` with `white` text\n- the paragraph with the answer: no margin, a padding of `20px`, centered\n- with the keyboard you have to see where you are: `summary:focus-visible` gets an outline of `4px solid orange`, moved inside with an `outline-offset` of `-4px`',
      starter: page('', '<details open>\n  <summary>Which animal never sleeps?</summary>\n  <p>The one in the apartment above.</p>\n</details>\n<details>\n  <summary>What is the largest desert?</summary>\n  <p>Antarctica. Bring a coat.</p>\n</details>'),
      hint: 'Five rules: `details`, `summary`, `details[open] summary`, `details p` and `summary:focus-visible`.',
      solution: page('details {\n  max-width: 320px;\n  border: 2px solid indigo;\n  border-radius: 14px;\n  overflow: hidden;\n  margin-bottom: 16px;\n}\n\nsummary {\n  padding: 20px;\n  text-align: center;\n  font-size: 20px;\n  list-style: none;\n  cursor: pointer;\n}\n\ndetails[open] summary {\n  background-color: indigo;\n  color: white;\n}\n\ndetails p {\n  margin: 0;\n  padding: 20px;\n  text-align: center;\n}\n\nsummary:focus-visible {\n  outline: 4px solid orange;\n  outline-offset: -4px;\n}', '<details open>\n  <summary>Which animal never sleeps?</summary>\n  <p>The one in the apartment above.</p>\n</details>\n<details>\n  <summary>What is the largest desert?</summary>\n  <p>Antarctica. Bring a coat.</p>\n</details>'),
      tests: [['The cards are at most 320 pixels wide', style('details', 'max-width', '320px')], ['They have a border', style('details', 'border', '2px solid indigo')], ['Their corners are round', style('details', 'border-radius', '14px')], ['The corners cut what sticks out', codeHas('details\\s*\\{[^}]*overflow\\s*:\\s*(hidden|clip)')], ['16 pixels below each', style('details', 'margin-bottom', '16px')], ['The question has room', style('summary', 'padding', '20px')], ['It is centered', style('summary', 'text-align', 'center')], ['It is 20 pixels big', style('summary', 'font-size', '20px')], ['There is no triangle', style('summary', 'list-style-type', 'none')], ['The pointer is right', style('summary', 'cursor', 'pointer')], ['Open, it is indigo', style('details[open] summary', 'background-color', 'indigo')], ['With white text', style('details[open] summary', 'color', 'white')], ['Closed, it isn\'t', style('details:not([open]) summary', 'background-color', 'transparent')], ['The answer has no margin', style('details p', 'margin', '0px')], ['It has room, too', style('details p', 'padding', '20px')], ['It is centered', style('details p', 'text-align', 'center')], ['You see where the keyboard is', codeHas('summary:focus-visible\\s*\\{[^}]*outline\\s*:[^;}]*4px[^;}]*orange')], ['The outline lies inside', codeHas('summary:focus-visible\\s*\\{[^}]*outline-offset\\s*:\\s*-4px')]],
    }),
  ],
  questions: [
    mc('What do you see of a closed `details`?', ['Only its `summary`', 'Nothing at all', 'All of it, in gray', 'Only the last paragraph'], 0, 'The rest appears when you click.'),
    mc('What does the attribute `open` do?', ['The box is open from the start', 'The box can\'t be closed', 'It opens a new page', 'It makes the box larger'], 0, 'People can still close it.', shows('<details open><summary>a</summary><p>b</p></details>', exists('details[open]'))),
    mc('What do you need besides HTML so that `details` works?', ['Nothing', 'JavaScript', 'A lot of CSS', 'Another website'], 0, 'The browser does it all, for the keyboard as well.'),
    mc('Three `details` have the same `name`. What happens?', ['Only one of them is open at a time', 'All of them open together', 'It is a mistake', 'They look the same'], 0, 'If you open another, the first one closes.'),
    mc('Which selector picks only the open boxes?', ['`details[open]`', '`details.open`', '`details:summary`', '`open > details`'], 0, 'Square brackets ask for an attribute.', shows('<style>details[open] { color: red; }</style><details open><summary>a</summary></details>', style('details', 'color', 'red'))),
    mc('Where does the `summary` stand?', ['First in `details`', 'Last in `details`', 'Before `details`', 'In the `head`'], 0, 'It is the part that is always there.'),
    mc('What should you **not** hide in a `details`?', ['The price, because everybody needs it', 'A rare question', 'Technical data for experts', 'The answer of a quiz'], 0, 'Many people never click on it.'),
    mc('How do you take away the triangle of a `summary`?', ['`list-style: none;`', '`triangle: none;`', '`display: none;`', '`border: 0;`'], 0, 'It is made in the same way as the dots of a list.', shows('<style>summary { list-style: none; }</style><details><summary>a</summary></details>', style('summary', 'list-style-type', 'none'))),
    qShort('Which element is the line that you always see and click on in a `details`? Write only its name.', 'summary', 'It has to come first.'),
  ],
})
