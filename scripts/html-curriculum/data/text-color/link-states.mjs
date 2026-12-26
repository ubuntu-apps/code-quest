// Text and color: Links that answer. :link, :visited, :hover, :focus-visible, :active and transition.
import { code, codeHas, codeHasNot, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task } from '../_builders.mjs'

const NAV = '<p>\n  <a href="tours.html">Tours</a>\n  <a href="prices.html">Prices</a>\n</p>'
/** A rule for this selector with this line in it, wherever the selector stands in a list of selectors. */
const rule = (selector, line) => codeHas(`${selector}(\\s*,[^{]*)?\\s*\\{[^}]*${line}`)

export default makeTopic({
  id: 'link_states',
  title: 'Links that answer',
  paragraphs: [
    `A good page reacts. When the mouse is over a link, something should change, so that people know: here I can click. A colon after the selector asks for this moment:\n\n${code('<style>', '  a {', '    color: teal;', '  }', '', '  a:hover {', '    color: tomato;', '  }', '</style>', '', '<p><a href="#">Put the mouse on me</a></p>')}`,
    'A link has several states:',
    '- `a:hover`: the mouse is over it\n- `a:focus-visible`: somebody reached it with the keyboard\n- `a:active`: it is being pressed right now\n- `a:visited`: you have been to that page before',
    `**The keyboard** matters more than most people think. Many can't use a mouse, and go from link to link with the Tab key. They need to **see** where they are. The browser draws a line around the link, the \`outline\`. Never take it away without giving something better:\n\n${code('<style>', '  a:focus-visible {', '    outline: 3px solid orange;', '    outline-offset: 2px;', '  }', '</style>', '', '<p><a href="#">Press Tab to get here</a></p>')}`,
    'An `outline` looks like a border, but it takes no room, so nothing on the page jumps.',
    'Phones have no mouse, so there is no `:hover`. Never hide anything important behind it.',
    `**Softly.** \`transition\` lets a change take a moment. It belongs in the normal rule, not in the one for \`:hover\`, so that it works in both directions:\n\n${code('<style>', '  .button {', '    background-color: teal;', '    color: white;', '    padding: 10px 20px;', '    transition: background-color 0.3s;', '  }', '', '  .button:hover {', '    background-color: darkslategray;', '  }', '</style>', '', '<p><a class="button" href="#">Book a tour</a></p>')}`,
    'If you write several states, keep this order: `:visited`, `:hover`, `:focus-visible`, `:active`. All of them are equally exact, so the later one wins.',
  ],
  sandboxCode: page('a {\n  color: teal;\n}\n\na:hover {\n  color: tomato;\n}\n\na:focus-visible {\n  outline: 3px solid orange;\n}', NAV),
  sandboxSnippets: [
    snippet('A soft button', page('.button {\n  display: inline-block;\n  background-color: teal;\n  color: white;\n  padding: 10px 20px;\n  transition: background-color 0.5s;\n}\n\n.button:hover {\n  background-color: crimson;\n}', '<a class="button" href="#">Slowly red</a>')),
    snippet('The line appears', page('a {\n  text-decoration: none;\n}\n\na:hover, a:focus-visible {\n  text-decoration: underline;\n}', NAV)),
    snippet('A whole card', page('.card {\n  border: 2px solid lightgray;\n  padding: 16px;\n}\n\n.card:hover {\n  border-color: teal;\n}', '<div class="card">Not only links can react.</div>')),
  ],
  readMore: MDN('Learn_web_development/Core/Text_styling/Styling_links', 'MDN: Styling links'),
  challenges: [
    task('easy', 'Under the mouse', {
      prompt: 'Links should turn `red` when the mouse is over them.',
      starter: page('a {\n  color: navy;\n}', NAV),
      hint: 'A second rule with the selector `a:hover`.',
      solution: page('a {\n  color: navy;\n}\n\na:hover {\n  color: red;\n}', NAV),
      tests: [['There is a rule for `a:hover` with red', rule('a:hover', 'color\\s*:\\s*(red|#f00|#ff0000)')], ['The links are normally navy', style('a', 'color', 'navy')]],
    }),
    task('easy', 'Where am I?', {
      prompt: 'Whoever uses the keyboard should see a line around the link: `3px solid darkorange`.',
      starter: page('a:focus-visible {\n  \n}', NAV),
      hint: 'The line around it is `outline`, with the same three values as a border.',
      solution: page('a:focus-visible {\n  outline: 3px solid darkorange;\n}', NAV),
      tests: [['The rule draws an outline', rule('a:focus-visible', 'outline\\s*:[^;}]*3px')], ['It is solid and dark orange', rule('a:focus-visible', 'outline\\s*:(?=[^;}]*solid)(?=[^;}]*(darkorange|#ff8c00))')]],
    }),
    task('easy', 'A button that reacts', {
      prompt: 'The button is `seagreen`. When the mouse is over it, its background becomes `darkgreen`.',
      starter: page('.button {\n  display: inline-block;\n  background-color: seagreen;\n  color: white;\n  padding: 10px 20px;\n}', '<a class="button" href="#">Plant a tree</a>'),
      hint: 'The selector is `.button:hover`, without a space before the colon.',
      solution: page('.button {\n  display: inline-block;\n  background-color: seagreen;\n  color: white;\n  padding: 10px 20px;\n}\n\n.button:hover {\n  background-color: darkgreen;\n}', '<a class="button" href="#">Plant a tree</a>'),
      tests: [['There is a rule for `.button:hover` with dark green', rule('\\.button:hover', 'background(-color)?\\s*:\\s*(darkgreen|#006400)')], ['The button is normally sea green', style('.button', 'background-color', 'seagreen')]],
    }),
    task('medium', 'Mouse and keyboard', {
      prompt: 'The links have no line. It should appear under the mouse **and** with the keyboard. Write one rule for both.',
      starter: page('a {\n  color: indigo;\n  text-decoration: none;\n}', NAV),
      hint: 'Two selectors with a comma: `a:hover, a:focus-visible`. The value is `underline`.',
      solution: page('a {\n  color: indigo;\n  text-decoration: none;\n}\n\na:hover, a:focus-visible {\n  text-decoration: underline;\n}', NAV),
      tests: [['Under the mouse the line appears', rule('a:hover', 'text-decoration(-line)?\\s*:\\s*underline')], ['With the keyboard, too', rule('a:focus-visible', 'text-decoration(-line)?\\s*:\\s*underline')], ['Normally there is no line', style('a', 'text-decoration-line', 'none')], ['It is one rule for both', codeHasNot('underline[\\s\\S]*underline')]],
    }),
    task('medium', 'Softly, please', {
      prompt: 'The color jumps. Let the change of the background take `0.3s`, in both directions.',
      starter: page('.button {\n  display: inline-block;\n  background-color: royalblue;\n  color: white;\n  padding: 12px 24px;\n}\n\n.button:hover {\n  background-color: navy;\n}', '<a class="button" href="#">Sail away</a>'),
      hint: '`transition: background-color 0.3s;` in the **first** rule. In the second, it would only work on the way there.',
      solution: page('.button {\n  display: inline-block;\n  background-color: royalblue;\n  color: white;\n  padding: 12px 24px;\n  transition: background-color 0.3s;\n}\n\n.button:hover {\n  background-color: navy;\n}', '<a class="button" href="#">Sail away</a>'),
      tests: [['The change takes 0.3 seconds', style('.button', 'transition-duration', '0.3s')], ['It still turns navy', rule('\\.button:hover', 'background(-color)?\\s*:\\s*navy')]],
    }),
    task('medium', 'Give it back', {
      prompt: 'Somebody found the line around the links ugly and took it away. Now nobody with a keyboard knows where they are. Replace `none` with a line that fits the page: `2px solid deeppink`, with an `outline-offset` of `3px`. Only the keyboard should bring it up.',
      starter: page('a {\n  color: deeppink;\n  outline: none;\n}', NAV),
      hint: 'Delete the line with `outline: none;`, and write a rule for `a:focus-visible`.',
      solution: page('a {\n  color: deeppink;\n}\n\na:focus-visible {\n  outline: 2px solid deeppink;\n  outline-offset: 3px;\n}', NAV),
      tests: [['`outline: none` is gone', codeHasNot('outline\\s*:\\s*(none|0)')], ['The keyboard brings up a line', rule('a:focus-visible', 'outline\\s*:(?=[^;}]*2px)(?=[^;}]*solid)(?=[^;}]*deeppink)')], ['It is 3 pixels away', rule('a:focus-visible', 'outline-offset\\s*:\\s*3px')], ['The links are still pink', style('a', 'color', 'deeppink')]],
    }),
    task('hard', 'Nothing may jump', {
      prompt: 'When the mouse is over the card, it gets a border. But the border needs room, so everything below jumps down. Give the card a border from the start, just as thick but `transparent`, and change only its color on `:hover`.',
      starter: page('.card {\n  background-color: lightyellow;\n  padding: 16px;\n}\n\n.card:hover {\n  border: 3px solid goldenrod;\n}', '<div class="card">Room 12, with a balcony</div>\n<p>Breakfast from 7 to 10.</p>'),
      hint: 'The first rule gets `border: 3px solid transparent;`, and the second one only `border-color`.',
      solution: page('.card {\n  background-color: lightyellow;\n  padding: 16px;\n  border: 3px solid transparent;\n}\n\n.card:hover {\n  border-color: goldenrod;\n}', '<div class="card">Room 12, with a balcony</div>\n<p>Breakfast from 7 to 10.</p>'),
      tests: [['The card has a border from the start', style('.card', 'border-top-width', '3px')], ['You can\'t see it', style('.card', 'border-top-color', 'transparent')], ['Under the mouse it turns goldenrod', rule('\\.card:hover', 'border-color\\s*:\\s*goldenrod')], ['The second rule doesn\'t change its thickness', codeHasNot(':hover\\s*\\{[^}]*3px')]],
    }),
    task('hard', 'The right order', {
      prompt: 'These links should be `purple` after a visit, `orangered` under the mouse, and `black` while they are pressed. But a visited link never turns orange. All the rules are correct. Put them into the right order.',
      starter: page('a {\n  color: blue;\n}\n\na:active {\n  color: black;\n}\n\na:hover {\n  color: orangered;\n}\n\na:visited {\n  color: purple;\n}', NAV),
      hint: 'The later rule wins, so it goes `:visited`, `:hover`, `:active`.',
      solution: page('a {\n  color: blue;\n}\n\na:visited {\n  color: purple;\n}\n\na:hover {\n  color: orangered;\n}\n\na:active {\n  color: black;\n}', NAV),
      tests: [['`:visited` comes before `:hover`', codeHas(':visited[\\s\\S]*purple[\\s\\S]*:hover[\\s\\S]*orangered')], ['`:hover` comes before `:active`', codeHas(':hover[\\s\\S]*orangered[\\s\\S]*:active[\\s\\S]*black')], ['The rule for `a` is still there', codeHas('a\\s*\\{\\s*color\\s*:\\s*blue')], ['There are still four rules', codeHas('^([^{]*\\{){4}[^{]*$')]],
    }),
    task('expert', 'A complete button', {
      prompt: 'Build a button for the class `button` with all its states:\n\n- normal: background `hsl(210 80% 40%)`, `white` text, a padding of `12px 24px`, corners of `8px`, no line, and a change of the background that takes `0.2s`\n- under the mouse: `hsl(210 80% 30%)`\n- pressed: `hsl(210 80% 20%)`\n- with the keyboard: an outline of `3px solid gold`',
      starter: page('.button {\n  display: inline-block;\n}', '<a class="button" href="#">Send</a>'),
      hint: 'Four rules in this order: `.button`, `.button:hover`, `.button:focus-visible`, `.button:active`.',
      solution: page('.button {\n  display: inline-block;\n  background-color: hsl(210 80% 40%);\n  color: white;\n  padding: 12px 24px;\n  border-radius: 8px;\n  text-decoration: none;\n  transition: background-color 0.2s;\n}\n\n.button:hover {\n  background-color: hsl(210 80% 30%);\n}\n\n.button:focus-visible {\n  outline: 3px solid gold;\n}\n\n.button:active {\n  background-color: hsl(210 80% 20%);\n}', '<a class="button" href="#">Send</a>'),
      tests: [['The background is right', style('.button', 'background-color', 'hsl(210 80% 40%)')], ['The text is white', style('.button', 'color', 'white')], ['The padding is right', style('.button', 'padding', '12px 24px')], ['The corners are round', style('.button', 'border-radius', '8px')], ['There is no line', style('.button', 'text-decoration-line', 'none')], ['The change takes 0.2 seconds', style('.button', 'transition-duration', '0.2s')], ['It gets darker under the mouse', rule('\\.button:hover', 'hsl\\(\\s*210[\\s,]+80%[\\s,]+30%')], ['And darker still when pressed', rule('\\.button:active', 'hsl\\(\\s*210[\\s,]+80%[\\s,]+20%')], ['The keyboard brings up an outline', rule('\\.button:focus-visible', 'outline\\s*:(?=[^;}]*3px)(?=[^;}]*gold)')], ['`:active` comes after `:hover`', codeHas(':hover[\\s\\S]*:active')]],
    }),
    task('expert', 'Links in three places', {
      prompt: 'On this page, links look different in each place:\n\n- in the `.menu`: `white` and without a line. Under the mouse, the line appears\n- in the text (`.text a`): `darkblue`, with the line. Under the mouse, the background turns `lightyellow`\n- everywhere: an outline of `3px solid orange` for the keyboard, written only once',
      starter: page('.menu {\n  background-color: darkblue;\n  padding: 12px;\n}', '<div class="menu">\n  <a href="#">Home</a>\n  <a href="#">Rooms</a>\n</div>\n<div class="text">\n  <p>We have <a href="#">nine rooms</a> and <a href="#">one ghost</a>.</p>\n</div>'),
      hint: 'Five rules: `.menu a`, `.menu a:hover`, `.text a`, `.text a:hover` and `a:focus-visible`.',
      solution: page('.menu {\n  background-color: darkblue;\n  padding: 12px;\n}\n\n.menu a {\n  color: white;\n  text-decoration: none;\n}\n\n.menu a:hover {\n  text-decoration: underline;\n}\n\n.text a {\n  color: darkblue;\n}\n\n.text a:hover {\n  background-color: lightyellow;\n}\n\na:focus-visible {\n  outline: 3px solid orange;\n}', '<div class="menu">\n  <a href="#">Home</a>\n  <a href="#">Rooms</a>\n</div>\n<div class="text">\n  <p>We have <a href="#">nine rooms</a> and <a href="#">one ghost</a>.</p>\n</div>'),
      tests: [['The menu has white links', style('.menu a', 'color', 'white')], ['They have no line', style('.menu a', 'text-decoration-line', 'none')], ['The line appears under the mouse', rule('\\.menu a:hover', 'text-decoration(-line)?\\s*:\\s*underline')], ['The links in the text are dark blue', style('.text a', 'color', 'darkblue')], ['They have a line', style('.text a', 'text-decoration-line', 'underline')], ['They turn light yellow under the mouse', rule('\\.text a:hover', 'background(-color)?\\s*:\\s*lightyellow')], ['The outline is there for the keyboard', rule(':focus-visible', 'outline\\s*:(?=[^;}]*3px)(?=[^;}]*orange)')], ['It is written only once', codeHasNot('outline\\s*:[\\s\\S]*outline\\s*:')], ['There are still four links', count('a', 4)]],
    }),
  ],
  questions: [
    mc('When does a rule for `a:hover` count?', ['While the mouse is over the link', 'After the link was clicked', 'Always', 'When the page opens'], 0, 'As soon as the mouse leaves, the normal rule is back.'),
    mc('Who needs `:focus-visible`?', ['People who use the keyboard', 'People with a large screen', 'Only programmers', 'People who print the page'], 0, 'They have to see which link they are on.'),
    mc('Why should you not write `outline: none`?', ['Keyboard users then don\'t see where they are', 'The link stops working', 'The page gets slower', 'The text disappears'], 0, 'If you don\'t like the line, replace it with a better one.'),
    mc('Where does `transition` belong?', ['In the normal rule', 'Only in the rule for `:hover`', 'In the HTML', 'In a comment'], 0, 'Then the change is soft on the way there and on the way back.', shows('<style>a { transition: color 0.3s; }</style><a href="b">c</a>', style('a', 'transition-duration', '0.3s'))),
    mc('Is `a :hover` the same as `a:hover`?', ['No, with the space it means "something inside the link"', 'Yes, spaces don\'t matter', 'No, with the space it is for phones', 'Yes, but it is slower'], 0, 'A space in a selector always means "inside".'),
    mc('How does an `outline` differ from a `border`?', ['It takes no room, so nothing jumps', 'It is always blue', 'It has round corners only', 'It stands inside the text'], 0, 'It is drawn over whatever is around the element.', shows('<style>p { outline: 5px solid red; margin: 0; } div { margin: 0; }</style><p>a</p>', style('p', 'border-top-width', '0px'))),
    mc('Important information is shown only on `:hover`. Who will never see it?', ['People with a phone', 'People with a mouse', 'People with a big screen', 'Nobody, everyone sees it'], 0, 'A finger can\'t be "over" something without touching it.'),
    mc('What is `a:visited` for?', ['Links to pages that you have already opened', 'Links that many people like', 'Links to your own website', 'Broken links'], 0, 'The browser remembers where you have been.'),
    qShort('Which state is it when the mouse is over an element? Write it without the colon.', 'hover', '`a:hover`'),
  ],
})
