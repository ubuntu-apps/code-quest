// Text and color: Colors with a name. Custom properties, var(), fallbacks and themes.
import { code, codeHas, codeHasNot, count, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task } from '../_builders.mjs'

const SHOP = '<h1>Lena\'s Bikes</h1>\n<p>New, old and very old.</p>\n<a class="button" href="#">See them</a>'

export default makeTopic({
  id: 'variables',
  title: 'Colors with a name',
  paragraphs: [
    'On a real website, the same color stands in fifty places. One day somebody wants another one, and you have to find them all. **Variables** solve this: you give a value a name and use the name.',
    code('<style>', '  :root {', '    --main: seagreen;', '  }', '', '  h1 {', '    color: var(--main);', '  }', '', '  .button {', '    background-color: var(--main);', '  }', '</style>', '', '<h1>Green</h1>', '<p><a class="button" href="#">Also green</a></p>'),
    'The name starts with two dashes, and you make it up. `:root` is the outermost element of the page, `html`, so everything on the page knows the variable. With `var(…)` you get the value back.',
    'Any value can be a variable, not only colors: `--gap: 16px;` or `--title-font: Georgia, serif;`.',
    'Choose names that say what something is **for**: `--main`, `--text`, `--line`. A name like `--green` is a lie as soon as the color changes.',
    'A variable can be missing. After a comma you can say what to use then: `var(--main, teal)`.',
    `And now the best part: an element can set the variable **again**. Everything inside it then uses the new value. So a whole part of the page gets another look with a single rule:\n\n${code('<style>', '  :root {', '    --paper: white;', '    --ink: black;', '  }', '', '  .night {', '    --paper: midnightblue;', '    --ink: white;', '  }', '', '  .card {', '    background-color: var(--paper);', '    color: var(--ink);', '    padding: 16px;', '  }', '</style>', '', '<div class="card">Day</div>', '<div class="card night">Night</div>')}`,
    'That is how a dark mode is made: the same page, with other values.',
  ],
  sandboxCode: page(':root {\n  --main: seagreen;\n  --gap: 16px;\n}\n\nh1 {\n  color: var(--main);\n}\n\n.button {\n  display: inline-block;\n  background-color: var(--main);\n  color: white;\n  padding: var(--gap);\n}', SHOP),
  sandboxSnippets: [
    snippet('Three themes', page('.card {\n  background-color: hsl(var(--hue) 70% 90%);\n  color: hsl(var(--hue) 70% 20%);\n  padding: 16px;\n  margin-bottom: 8px;\n}', '<div class="card" style="--hue: 20">Hue 20</div>\n<div class="card" style="--hue: 140">Hue 140</div>\n<div class="card" style="--hue: 260">Hue 260</div>')),
    snippet('If it is missing', page('h1 {\n  color: var(--brand, tomato);\n}', '<h1>Nobody has set --brand</h1>')),
    snippet('Work with it', page(':root {\n  --gap: 10px;\n}\n\n.a {\n  padding: var(--gap);\n  background-color: gold;\n}\n\n.b {\n  padding: calc(var(--gap) * 3);\n  background-color: orange;\n}', '<div class="a">One gap</div>\n<div class="b">Three gaps</div>')),
  ],
  readMore: MDN('Web/CSS/Guides/Cascading_variables/Using_custom_properties', 'MDN: Using custom properties'),
  challenges: [
    task('easy', 'Use it', {
      prompt: 'The variable `--main` is ready. Use it for the color of the heading.',
      starter: page(':root {\n  --main: darkcyan;\n}\n\nh1 {\n  \n}', SHOP),
      hint: '`color: var(--main);`, with both dashes.',
      solution: page(':root {\n  --main: darkcyan;\n}\n\nh1 {\n  color: var(--main);\n}', SHOP),
      tests: [['The heading is dark cyan', style('h1', 'color', 'darkcyan')], ['It uses the variable', codeHas('h1\\s*\\{[^}]*var\\(\\s*--main')]],
    }),
    task('easy', 'Change it once', {
      prompt: 'The shop gets a new color: `rebeccapurple`. Change **one** word.',
      starter: page(':root {\n  --main: tomato;\n}\n\nh1 {\n  color: var(--main);\n}\n\n.button {\n  display: inline-block;\n  background-color: var(--main);\n  color: white;\n  padding: 12px;\n}', SHOP),
      hint: 'Where does the variable get its value?',
      solution: page(':root {\n  --main: rebeccapurple;\n}\n\nh1 {\n  color: var(--main);\n}\n\n.button {\n  display: inline-block;\n  background-color: var(--main);\n  color: white;\n  padding: 12px;\n}', SHOP),
      tests: [['The heading has the new color', style('h1', 'color', 'rebeccapurple')], ['The button, too', style('.button', 'background-color', 'rebeccapurple')], ['The name of the color stands there only once', codeHasNot('rebeccapurple[\\s\\S]*rebeccapurple')]],
    }),
    task('easy', 'Give it a name', {
      prompt: 'Make a variable `--line` with the value `2px solid silver` for the whole page. The rule that uses it is ready.',
      starter: page('.card {\n  border: var(--line);\n  padding: 16px;\n}', '<div class="card">Table for two</div>'),
      hint: 'Write a rule for `:root`, and in it `--line:` and the value.',
      solution: page(':root {\n  --line: 2px solid silver;\n}\n\n.card {\n  border: var(--line);\n  padding: 16px;\n}', '<div class="card">Table for two</div>'),
      tests: [['The card has the border', style('.card', 'border', '2px solid silver')], ['It uses the variable', codeHas('border\\s*:\\s*var\\(\\s*--line')], ['The variable is set in `:root`', codeHas('(:root|html)\\s*\\{[^}]*--line\\s*:')]],
    }),
    task('medium', 'Four times the same', {
      prompt: 'The color `#0f766e` stands in four places. Put it into a variable `--main`, and use the variable everywhere.',
      starter: page('h1 {\n  color: #0f766e;\n}\n\n.card {\n  border: 2px solid #0f766e;\n  padding: 16px;\n}\n\n.card a {\n  color: #0f766e;\n}\n\n.price {\n  background-color: #0f766e;\n  color: white;\n}', '<h1>Lake cabins</h1>\n<div class="card">\n  <a href="#">Cabin 4</a>\n  <span class="price">$60</span>\n</div>'),
      hint: 'First the rule for `:root`. Then put `var(--main)` in the place of each code, also in the border.',
      solution: page(':root {\n  --main: #0f766e;\n}\n\nh1 {\n  color: var(--main);\n}\n\n.card {\n  border: 2px solid var(--main);\n  padding: 16px;\n}\n\n.card a {\n  color: var(--main);\n}\n\n.price {\n  background-color: var(--main);\n  color: white;\n}', '<h1>Lake cabins</h1>\n<div class="card">\n  <a href="#">Cabin 4</a>\n  <span class="price">$60</span>\n</div>'),
      tests: [['The code stands there only once', codeHasNot('0f766e[\\s\\S]*0f766e')], ['The variable is used four times', codeHas('(var\\(\\s*--main[\\s\\S]*){4}')], ['The heading looks the same', style('h1', 'color', '#0f766e')], ['The border, too', style('.card', 'border', '2px solid #0f766e')], ['The link, too', style('.card a', 'color', '#0f766e')], ['The price, too', style('.price', 'background-color', '#0f766e')]],
    }),
    task('medium', 'Names that say why', {
      prompt: 'The colors have changed, and now the names are lies: `--blue` is orange. Rename the variables, wherever they stand: `--blue` becomes `--accent`, and `--white` becomes `--paper`.',
      starter: page(':root {\n  --blue: darkorange;\n  --white: seashell;\n}\n\nbody {\n  background-color: var(--white);\n}\n\nh1 {\n  color: var(--blue);\n  border-bottom: 4px solid var(--blue);\n}', '<h1>Autumn walks</h1>\n<p>Every Sunday at ten.</p>'),
      hint: 'Each name stands once where it is set, and wherever it is used. There are five places in all.',
      solution: page(':root {\n  --accent: darkorange;\n  --paper: seashell;\n}\n\nbody {\n  background-color: var(--paper);\n}\n\nh1 {\n  color: var(--accent);\n  border-bottom: 4px solid var(--accent);\n}', '<h1>Autumn walks</h1>\n<p>Every Sunday at ten.</p>'),
      tests: [['The old names are gone', codeHasNot('--(blue|white)')], ['The page is still seashell', style('body', 'background-color', 'seashell')], ['The heading is still dark orange', style('h1', 'color', 'darkorange')], ['The line, too', style('h1', 'border-bottom', '4px solid darkorange')], ['The new names are used', codeHas('var\\(\\s*--paper[\\s\\S]*var\\(\\s*--accent')]],
    }),
    task('medium', 'Just in case', {
      prompt: 'The color of the badge comes from the variable `--badge`, but not every page sets it. If it is missing, the badge should be `slategray`. Don\'t set the variable yourself.',
      starter: page('.badge {\n  background-color: var(--badge);\n  color: white;\n  padding: 4px 10px;\n}', '<p>Guided tour <span class="badge">free</span></p>'),
      hint: 'After the name comes a comma and the second choice.',
      solution: page('.badge {\n  background-color: var(--badge, slategray);\n  color: white;\n  padding: 4px 10px;\n}', '<p>Guided tour <span class="badge">free</span></p>'),
      tests: [['The badge is slate gray', style('.badge', 'background-color', 'slategray')], ['It asks for the variable first', codeHas('var\\(\\s*--badge\\s*,\\s*slategray\\s*\\)')], ['The variable isn\'t set', codeHasNot('--badge\\s*:')]],
    }),
    task('hard', 'Day and night', {
      prompt: 'Both cards use the variables. Give the class `night` its own values: `--paper` is `#1e293b` and `--ink` is `#f1f5f9`. The rule for `.card` stays as it is.',
      starter: page(':root {\n  --paper: #fff7ed;\n  --ink: #431407;\n}\n\n.card {\n  background-color: var(--paper);\n  color: var(--ink);\n  padding: 20px;\n}', '<div class="card">Good morning</div>\n<div class="card night">Good night</div>'),
      hint: 'A rule for `.night` that only sets the two variables again.',
      solution: page(':root {\n  --paper: #fff7ed;\n  --ink: #431407;\n}\n\n.night {\n  --paper: #1e293b;\n  --ink: #f1f5f9;\n}\n\n.card {\n  background-color: var(--paper);\n  color: var(--ink);\n  padding: 20px;\n}', '<div class="card">Good morning</div>\n<div class="card night">Good night</div>'),
      tests: [['The second card has a dark background', style('.night', 'background-color', '#1e293b')], ['And light text', style('.night', 'color', '#f1f5f9')], ['The first one is as before', style('.card:not(.night)', 'background-color', '#fff7ed')], ['`.night` only sets variables', codeHasNot('\\.night\\s*\\{[^}]*[;{]\\s*(background|color)')]],
    }),
    task('hard', 'One hue for all', {
      prompt: 'A variable can also be a **part** of a value. Set `--hue` to `190` for the page, and build all the colors from it:\n\n- the page: `hsl(… 50% 95%)`\n- the heading: `hsl(… 80% 25%)`\n- the button: background `hsl(… 80% 35%)`, text `white`',
      starter: page('.button {\n  display: inline-block;\n  padding: 10px 20px;\n}', SHOP),
      hint: 'Inside the parentheses it is `hsl(var(--hue) 50% 95%)`.',
      solution: page(':root {\n  --hue: 190;\n}\n\nbody {\n  background-color: hsl(var(--hue) 50% 95%);\n}\n\nh1 {\n  color: hsl(var(--hue) 80% 25%);\n}\n\n.button {\n  display: inline-block;\n  padding: 10px 20px;\n  background-color: hsl(var(--hue) 80% 35%);\n  color: white;\n}', SHOP),
      tests: [['The page is right', style('body', 'background-color', 'hsl(190 50% 95%)')], ['The heading is right', style('h1', 'color', 'hsl(190 80% 25%)')], ['The button is right', style('.button', 'background-color', 'hsl(190 80% 35%)')], ['Its text is white', style('.button', 'color', 'white')], ['`190` stands there only once', codeHasNot('190[\\s\\S]*190')], ['The variable is used three times', codeHas('(var\\(\\s*--hue[\\s\\S]*){3}')]],
    }),
    task('expert', 'Three rooms', {
      prompt: 'Every room has its own color, but there is only **one** rule for the cards.\n\n- `.card` uses `--room` for a `border-left` of `8px solid`, and for the color of its heading. If the variable is missing, it is `gray`\n- `.kitchen` sets `--room` to `orangered`, and `.garden` to `forestgreen`\n- the third card has no room of its own and stays gray',
      starter: page('.card {\n  background-color: whitesmoke;\n  padding: 8px 16px;\n  margin-bottom: 8px;\n}', '<div class="card kitchen">\n  <h2>Kitchen</h2>\n</div>\n<div class="card garden">\n  <h2>Garden</h2>\n</div>\n<div class="card">\n  <h2>Attic</h2>\n</div>'),
      hint: 'In both places it is `var(--room, gray)`. The two room classes only set the variable.',
      solution: page('.card {\n  background-color: whitesmoke;\n  padding: 8px 16px;\n  margin-bottom: 8px;\n  border-left: 8px solid var(--room, gray);\n}\n\n.card h2 {\n  color: var(--room, gray);\n}\n\n.kitchen {\n  --room: orangered;\n}\n\n.garden {\n  --room: forestgreen;\n}', '<div class="card kitchen">\n  <h2>Kitchen</h2>\n</div>\n<div class="card garden">\n  <h2>Garden</h2>\n</div>\n<div class="card">\n  <h2>Attic</h2>\n</div>'),
      tests: [['The kitchen has its line', style('.kitchen', 'border-left', '8px solid orangered')], ['And its heading', style('.kitchen h2', 'color', 'orangered')], ['The garden has its line', style('.garden', 'border-left', '8px solid forestgreen')], ['And its heading', style('.garden h2', 'color', 'forestgreen')], ['The attic has a gray line', style('.card:last-child', 'border-left', '8px solid gray')], ['And a gray heading', style('.card:last-child h2', 'color', 'gray')], ['The colors of the rooms stand there only once', codeHasNot('orangered[\\s\\S]*orangered|forestgreen[\\s\\S]*forestgreen')], ['There are still three cards', count('.card', 3)]],
    }),
    task('expert', 'A page with a system', {
      prompt: 'Set these variables for the page, and build everything from them:\n\n- `--main`: `#be185d`, `--paper`: `#fdf2f8`, `--ink`: `#500724`, `--gap`: `12px`\n- the page: background `--paper`, text `--ink`\n- the heading: `--main`, with a `margin-bottom` of `--gap`\n- the button: background `--main`, text `--paper`, a padding of `--gap` above and below, and **twice** that at the sides. `calc(var(--gap) * 2)` does the math',
      starter: page('.button {\n  display: inline-block;\n  text-decoration: none;\n}', SHOP),
      hint: 'The padding is `var(--gap) calc(var(--gap) * 2)`. No code and no `12px` may stand outside of `:root`.',
      solution: page(':root {\n  --main: #be185d;\n  --paper: #fdf2f8;\n  --ink: #500724;\n  --gap: 12px;\n}\n\nbody {\n  background-color: var(--paper);\n  color: var(--ink);\n}\n\nh1 {\n  color: var(--main);\n  margin-bottom: var(--gap);\n}\n\n.button {\n  display: inline-block;\n  text-decoration: none;\n  background-color: var(--main);\n  color: var(--paper);\n  padding: var(--gap) calc(var(--gap) * 2);\n}', SHOP),
      tests: [['The background of the page', style('body', 'background-color', '#fdf2f8')], ['The text', style('p', 'color', '#500724')], ['The heading', style('h1', 'color', '#be185d')], ['12 pixels below it', style('h1', 'margin-bottom', '12px')], ['The background of the button', style('.button', 'background-color', '#be185d')], ['The text of the button', style('.button', 'color', '#fdf2f8')], ['Its padding is `12px 24px`', style('.button', 'padding', '12px 24px')], ['The variables do the work', codeHas('(var\\(\\s*--[\\s\\S]*){7}')], ['Each code stands there only once', codeHasNot('(be185d|fdf2f8|500724)[\\s\\S]*\\1')], ['There is no `24px`', codeHasNot('24px')]],
    }),
  ],
  questions: [
    mc('What does the name of a variable start with?', ['Two dashes', 'A dot', 'A dollar sign', 'A capital letter'], 0, 'For example `--main`.'),
    mc('How do you use the variable `--ink`?', ['`color: var(--ink);`', '`color: --ink;`', '`color: ink;`', '`--ink: color;`'], 0, '`var(…)` gets the value back.', shows('<style>:root { --ink: red; } p { color: var(--ink); }</style><p>a</p>', style('p', 'color', 'red'))),
    mc('What is `:root`?', ['The outermost element of the page', 'The first paragraph', 'The folder of the website', 'The main heading'], 0, 'It is the `html` element. What is set there is known everywhere.', shows('<style>:root { color: red; }</style><p>a</p>', style('body', 'color', 'red'))),
    mc('Which is the best name for the color of all the buttons?', ['`--button`', '`--green`', '`--color7`', '`--x`'], 0, 'It says what the color is for, and it is still true when the color changes.'),
    mc('What does `var(--gap, 8px)` mean?', ['Use `--gap`, and if it is missing, 8 pixels', 'Use the larger of the two', 'Add 8 pixels to `--gap`', 'Set `--gap` to 8 pixels'], 0, 'The second value is for the case that nobody has set the variable.', shows('<style>p { padding: var(--gap, 8px); }</style><p>a</p>', style('p', 'padding', '8px'))),
    mc('`:root` sets `--ink` to black, and `.night` to white. Which `--ink` does a paragraph inside `.night` get?', ['White', 'Black', 'Gray', 'None'], 0, 'The value comes from the nearest element around it that sets the variable.', shows('<style>:root { --ink: black; } .night { --ink: white; } p { color: var(--ink); }</style><div class="night"><p>a</p></div>', style('p', 'color', 'white'))),
    mc('Can a variable hold something other than a color?', ['Yes, any value', 'No, only colors', 'Only numbers', 'Only fonts'], 0, 'Sizes, fonts, borders, even a part of a value.', shows('<style>:root { --b: 2px solid red; } p { border: var(--b); }</style><p>a</p>', style('p', 'border-top-width', '2px'))),
    mc('What does `calc(var(--gap) * 2)` do?', ['It gives twice the gap', 'It counts the gaps', 'It sets the gap to 2', 'It squares the gap'], 0, '`calc` can add, subtract, multiply and divide.', shows('<style>p { --gap: 5px; padding: calc(var(--gap) * 2); }</style><p>a</p>', style('p', 'padding', '10px'))),
    qShort('Which word gets the value of a variable? Write only the word, without the parentheses.', 'var', '`var(--main)`'),
  ],
})
