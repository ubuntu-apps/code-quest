// Forms and tables: Choosing. Checkboxes, radio buttons, select, datalist and textarea.
import { attribute, count, exists, makeTopic, mc, MDN, order, page, qShort, shows, snippet, task, text } from '../_builders.mjs'
import { demo, sheet } from '../_css.mjs'
import { area, choice, form, select } from '../_html.mjs'

const LOOK = sheet('label{display:block;margin-bottom:8px}')
const PIZZA = form(choice('checkbox', 'extra', 'cheese', 'More cheese'), choice('checkbox', 'extra', 'olives', 'Olives'), '  <hr>', choice('radio', 'size', 's', 'Small'), choice('radio', 'size', 'l', 'Large'), '  <button>Order</button>')

export default makeTopic({
  id: 'choosing',
  title: 'Choosing',
  paragraphs: [
    'Often it is easier to choose than to type. For that, there are several kinds of fields.',
    `**Checkboxes** are for "as many as you like", **radio buttons** for "exactly one":\n\n${demo(LOOK, PIZZA)}`,
    'Radio buttons belong together when they have the **same `name`**. Then choosing one takes away the other. In both kinds, `value` is what is sent, for example `size=l`. With `checked`, something is already chosen.',
    'The words stand in the label, together with the field. Then you can also tap on the words, and don\'t have to hit the tiny box.',
    `**A list to open** is \`<select>\`. It saves space when there are many choices:\n\n${demo(LOOK, form(select('dip', 'Dip', [['', 'Please choose'], ['garlic', 'Garlic'], ['none', 'No dip, thank you'], ['bath', 'A bath in garlic']])))}`,
    'With up to about five choices, radio buttons are better: you see everything at once. With `<optgroup label="…">`, you can divide a long list into groups.',
    '**Several lines** of text need a `<textarea>`. It has a closing tag, and what stands in between is already filled in. `rows` is its height in lines.',
    `**Suggestions:** a \`<datalist>\` belongs to a normal field. You can choose something or write something of your own:\n\n${demo(LOOK, form('  <label for="duck">Kind of duck</label>\n  <input id="duck" name="duck" list="ducks">\n  <datalist id="ducks">\n    <option value="Mallard"></option>\n    <option value="Rubber duck"></option>\n  </datalist>'))}`,
  ],
  sandboxCode: page(LOOK, PIZZA),
  sandboxSnippets: [
    snippet('A list with groups', page(LOOK, form('  <label for="pet">Pet</label>\n  <select id="pet" name="pet">\n    <optgroup label="Soft">\n      <option>Cat</option>\n      <option>Rabbit</option>\n    </optgroup>\n    <optgroup label="Not so soft">\n      <option>Hedgehog</option>\n      <option>Stone</option>\n    </optgroup>\n  </select>'))),
    snippet('Several lines', page(sheet('label, textarea{display:block} textarea{width:100%;box-sizing:border-box}'), form(area('text', 'What happened?', 'rows="6"')))),
    snippet('Wrong names', page(LOOK, form('  <p>You can choose both, because they have different names:</p>', choice('radio', 'yes', '1', 'Yes'), choice('radio', 'no', '1', 'No')))),
  ],
  readMore: MDN('Learn_web_development/Extensions/Forms/Basic_native_form_controls', 'MDN: Basic form controls'),
  challenges: [
    task('easy', 'Exactly one', {
      prompt: 'You can choose tea **and** coffee here, although there is only one cup. Give both the same name, `drink`.',
      starter: page(LOOK, form(choice('radio', 'tea', 'tea', 'Tea'), choice('radio', 'coffee', 'coffee', 'Coffee'), '  <button>Pour</button>')),
      hint: 'Only the `name` changes, not the `value`.',
      solution: page(LOOK, form(choice('radio', 'drink', 'tea', 'Tea'), choice('radio', 'drink', 'coffee', 'Coffee'), '  <button>Pour</button>')),
      tests: [['Both have the same name', count('input[type="radio"][name="drink"]', 2)], ['One is for tea', exists('input[value="tea"]')], ['One for coffee', exists('input[value="coffee"]')]],
    }),
    task('easy', 'Already chosen', {
      prompt: 'Most people want the newsletter once a year. So choose `Once a year` in advance.',
      starter: page(LOOK, form(choice('radio', 'often', 'day', 'Every day'), choice('radio', 'often', 'year', 'Once a year'), choice('radio', 'often', 'never', 'Never'))),
      hint: 'The word `checked` is enough, without a value.',
      solution: page(LOOK, form(choice('radio', 'often', 'day', 'Every day'), choice('radio', 'often', 'year', 'Once a year', 'checked'), choice('radio', 'often', 'never', 'Never'))),
      tests: [['Once a year is chosen', exists('input[value="year"][checked]')], ['Nothing else is', count('input[checked]', 1)]],
    }),
    task('easy', 'One more in the list', {
      prompt: 'Add a fourth choice at the end of the list: `Submarine`.',
      starter: page(LOOK, form(select('ride', 'How will you come?', ['Bus', 'Bike', 'On foot']), '  <button>Done</button>')),
      hint: 'A further `<option>`.',
      solution: page(LOOK, form(select('ride', 'How will you come?', ['Bus', 'Bike', 'On foot', 'Submarine']), '  <button>Done</button>')),
      tests: [['There are four choices', count('select > option', 4)], ['The last one is the submarine', text('select > option:last-child', 'Submarine')]],
    }),
    task('medium', 'As many as you like', {
      prompt: 'Write a form with three checkboxes, each in its label: `Cat`, `Dog` and `Dust`. All have the `name` `lives`, and the `value` is `cat`, `dog` and `dust`. Dust is already chosen. The button says `Save`.',
      starter: page(LOOK, ''),
      hint: '`<label><input type="checkbox" name="lives" value="cat"> Cat</label>`',
      solution: page(LOOK, form(choice('checkbox', 'lives', 'cat', 'Cat'), choice('checkbox', 'lives', 'dog', 'Dog'), choice('checkbox', 'lives', 'dust', 'Dust', 'checked'), '  <button>Save</button>')),
      tests: [['There are three checkboxes in labels', count('form label > input[type="checkbox"][name="lives"]', 3)], ['One is for the cat', text('label:has([value="cat"])', 'Cat')], ['One for the dog', text('label:has([value="dog"])', 'Dog')], ['One for the dust', text('label:has([value="dust"])', 'Dust')], ['Dust is already chosen', exists('[value="dust"][checked]')], ['The others aren\'t', count('input[checked]', 1)], ['The button is right', text('form button', 'Save')]],
    }),
    task('medium', 'Room for a story', {
      prompt: 'One line is far too little for this question. Make it a `<textarea>` with `6` rows. The `id` and the `name` stay.',
      starter: page(sheet('label, input, textarea, button{display:block}'), form('  <label for="story">How did the goose get in?</label>\n  <input id="story" name="story" type="text">', '  <button>Report</button>')),
      hint: 'A `<textarea>` needs a closing tag, and no `type`.',
      solution: page(sheet('label, input, textarea, button{display:block}'), form(area('story', 'How did the goose get in?', 'rows="6"'), '  <button>Report</button>')),
      tests: [['There is a large field', exists('textarea#story')], ['It is 6 rows high', attribute('textarea', 'rows', '6')], ['It has its name', attribute('textarea', 'name', 'story')], ['The small one is gone', count('input', 0)], ['The label still fits', text('label[for="story"]', 'How did the goose get in?')]],
    }),
    task('medium', 'Please choose', {
      prompt: 'Write a list to open with the label `Season`, where `season` is the `id` and the `name`. The choices are, in this order:\n\n- `Please choose`, with an **empty** `value`\n- `Spring` (`spring`), `Summer` (`summer`), `Fall` (`fall`), `Winter` (`winter`)',
      starter: page(LOOK, ''),
      hint: '`<option value="">Please choose</option>` comes first.',
      solution: page(LOOK, form(select('season', 'Season', [['', 'Please choose'], ['spring', 'Spring'], ['summer', 'Summer'], ['fall', 'Fall'], ['winter', 'Winter']]))),
      tests: [['The list has its `id` and its name', exists('select#season[name="season"]')], ['Its label fits', text('label[for="season"]', 'Season')], ['There are five choices', count('select > option', 5)], ['The first one is empty', text('option[value=""]:first-child', 'Please choose')], ['Then comes the spring', text('option:nth-child(2)[value="spring"]', 'Spring')], ['The summer', text('option:nth-child(3)[value="summer"]', 'Summer')], ['The fall', text('option:nth-child(4)[value="fall"]', 'Fall')], ['And the winter', text('option:nth-child(5)[value="winter"]', 'Winter')]],
    }),
    task('hard', 'The right kind', {
      prompt: 'Everything here is a line of text. Take the right kind of field for each question:\n\n- `Which day?` has only two answers: `Saturday` and `Sunday`. Radio buttons with the name `day`, and the values `sat` and `sun`\n- `What do you bring?` can have several: checkboxes with the name `bring`, `Cake` (`cake`) and `Chairs` (`chairs`)\n- `Anything else?` can be long: a `<textarea>` with the `id` and the `name` `else`, and a label\n\nThe questions for the first two each stand in a `p` above.',
      starter: page(LOOK, form('  <label>Which day? <input name="day"></label>', '  <label>What do you bring? <input name="bring"></label>', '  <label>Anything else? <input name="else"></label>', '  <button>I will come</button>')),
      hint: 'Every choice stands in its own label, together with its words.',
      solution: page(LOOK, form('  <p>Which day?</p>', choice('radio', 'day', 'sat', 'Saturday'), choice('radio', 'day', 'sun', 'Sunday'), '  <p>What do you bring?</p>', choice('checkbox', 'bring', 'cake', 'Cake'), choice('checkbox', 'bring', 'chairs', 'Chairs'), area('else', 'Anything else?', 'rows="4"'), '  <button>I will come</button>')),
      tests: [['There are two radio buttons for the day', count('label > input[type="radio"][name="day"]', 2)], ['One is for Saturday', text('label:has([value="sat"])', 'Saturday')], ['One for Sunday', text('label:has([value="sun"])', 'Sunday')], ['There are two checkboxes', count('label > input[type="checkbox"][name="bring"]', 2)], ['One is for the cake', text('label:has([value="cake"])', 'Cake')], ['One for the chairs', text('label:has([value="chairs"])', 'Chairs')], ['There is room for more', exists('textarea#else[name="else"]')], ['It has a label', text('label[for="else"]', 'Anything else?')], ['The questions are still there', count('form > p', 2)]],
    }),
    task('hard', 'A long list in groups', {
      prompt: 'Eight cities in one list are hard to read. Divide them into two groups with `<optgroup>`: `Near` (Lyon, Bern, Ulm, Graz) and `Far` (Lima, Perth, Osaka, Accra). `Ulm` is already chosen, with the word `selected`.',
      starter: page(LOOK, form(select('city', 'Fly to', ['Lyon', 'Bern', 'Ulm', 'Graz', 'Lima', 'Perth', 'Osaka', 'Accra']))),
      hint: '`<optgroup label="Near">` goes around the four options.',
      solution: page(LOOK, `<form>\n  <label for="city">Fly to</label>\n  <select id="city" name="city">\n${[['Near', ['Lyon', 'Bern', 'Ulm', 'Graz']], ['Far', ['Lima', 'Perth', 'Osaka', 'Accra']]].map(([label, cities]) => `    <optgroup label="${label}">\n${cities.map((city) => `      <option${city === 'Ulm' ? ' selected' : ''}>${city}</option>`).join('\n')}\n    </optgroup>`).join('\n')}\n  </select>\n</form>`),
      tests: [['There are two groups', count('select > optgroup', 2)], ['First the near ones', attribute('optgroup:first-child', 'label', 'Near')], ['Then the far ones', attribute('optgroup:last-child', 'label', 'Far')], ['Four are near', count('optgroup[label="Near"] > option', 4)], ['Four are far', count('optgroup[label="Far"] > option', 4)], ['Ulm is chosen', text('option[selected]', 'Ulm')], ['Lima is far away', text('optgroup[label="Far"] > option:first-child', 'Lima')]],
    }),
    task('expert', 'Suggestions', {
      prompt: 'Write a form with a field `Instrument` (`id` and `name` are `tool`) that makes suggestions: `Violin`, `Triangle`, `Kazoo` and `Silence`. The list has the `id` `tools`.\n\nBelow it, somebody chooses how loud: radio buttons with the name `loud`, `Quiet` (`1`), `Loud` (`2`) and `Neighbors` (`3`). `Quiet` is already chosen.\n\nAt the end stand a checkbox `I have practiced` with the name `practiced` and the value `yes`, and the button `Join the band`.',
      starter: page(LOOK, ''),
      hint: 'The field gets `list="tools"`, and the `<datalist id="tools">` holds the options, each with a `value`.',
      solution: page(LOOK, form('  <label for="tool">Instrument</label>\n  <input id="tool" name="tool" list="tools">\n  <datalist id="tools">\n    <option value="Violin"></option>\n    <option value="Triangle"></option>\n    <option value="Kazoo"></option>\n    <option value="Silence"></option>\n  </datalist>', choice('radio', 'loud', '1', 'Quiet', 'checked'), choice('radio', 'loud', '2', 'Loud'), choice('radio', 'loud', '3', 'Neighbors'), choice('checkbox', 'practiced', 'yes', 'I have practiced'), '  <button>Join the band</button>')),
      tests: [['The field knows its list', attribute('input#tool', 'list', 'tools')], ['It has a label', exists('form:has(label[for="tool"]), label > #tool')], ['And a name', attribute('#tool', 'name', 'tool')], ['There are four suggestions', count('datalist#tools > option', 4)], ['There are three ways to be loud', count('label > input[type="radio"][name="loud"]', 3)], ['Quiet is chosen', exists('[name="loud"][value="1"][checked]')], ['The neighbors are there', text('label:has([value="3"])', 'Neighbors')], ['There is a checkbox', text('label:has([type="checkbox"][name="practiced"][value="yes"])', 'I have practiced')], ['The button is right', text('form button', 'Join the band')]],
    }),
    task('expert', 'Build your sandwich', {
      prompt: 'Write the form of a sandwich shop, in this order:\n\n1. a list `Bread` (`bread`) with `White`, `Dark` and `None`\n2. checkboxes with the name `on`: `Cheese` (`cheese`), `Pickles` (`pickles`), `Another sandwich` (`more`)\n3. radio buttons with the name `cut`: `Straight` (`straight`, already chosen) and `Diagonal` (`diagonal`)\n4. a large field `Special wishes` (`wishes`) with 3 rows\n5. the button `Make it`\n\nFields with a label for themselves have the same `id` as `name`.',
      starter: page(LOOK, ''),
      hint: 'Do it step by step, and look at the page after each.',
      solution: page(LOOK, form(select('bread', 'Bread', ['White', 'Dark', 'None']), choice('checkbox', 'on', 'cheese', 'Cheese'), choice('checkbox', 'on', 'pickles', 'Pickles'), choice('checkbox', 'on', 'more', 'Another sandwich'), choice('radio', 'cut', 'straight', 'Straight', 'checked'), choice('radio', 'cut', 'diagonal', 'Diagonal'), area('wishes', 'Special wishes', 'rows="3"'), '  <button>Make it</button>')),
      tests: [['There is a list for the bread', exists('select#bread[name="bread"]')], ['It has a label', text('label[for="bread"]', 'Bread')], ['There are three kinds', count('#bread > option', 3)], ['There are three things to put on', count('label > input[type="checkbox"][name="on"]', 3)], ['One is another sandwich', text('label:has([value="more"])', 'Another sandwich')], ['It can be cut in two ways', count('label > input[type="radio"][name="cut"]', 2)], ['Straight is chosen', exists('[value="straight"][checked]')], ['There is room for wishes', attribute('textarea#wishes[name="wishes"]', 'rows', '3')], ['It has a label', text('label[for="wishes"]', 'Special wishes')], ['The order is right', order('#bread', '[value="cheese"]', '[value="straight"]', '#wishes', 'button')], ['The button is right', text('form button', 'Make it')]],
    }),
  ],
  questions: [
    mc('"Which toppings would you like?" Several are possible. What do you take?', ['Checkboxes', 'Radio buttons', 'A slider', 'A password field'], 0, 'Radio buttons are for exactly one.'),
    mc('What makes radio buttons belong together?', ['The same `name`', 'The same `value`', 'The same `id`', 'They stand below each other'], 0, 'Then only one of them can be chosen.'),
    mc('What is sent when somebody chooses a radio button?', ['Its `name` and its `value`', 'The words beside it', 'Its `id`', 'Only "yes"'], 0, 'For example `size=l`.'),
    mc('How is something already chosen in a `<select>`?', ['`selected` on the `<option>`', '`checked` on the `<option>`', '`value` on the `<select>`', '`chosen` on the label'], 0, '`checked` is for checkboxes and radio buttons.', shows(page('', '<select><option>a</option><option selected>b</option></select>'), text('option:checked', 'b'))),
    mc('There are three choices. Why are radio buttons better than a `<select>`?', ['You see all of them at once', 'They are smaller', 'You can choose several', 'They load faster'], 0, 'A list to open pays off with many choices.'),
    mc('What is special about a `<datalist>`?', ['It only suggests, you may write something else', 'You may choose several', 'It sorts by itself', 'It is a table'], 0, 'It belongs to a normal `<input>`.'),
    mc('Where does the text stand that is already filled into a `<textarea>`?', ['Between its two tags', 'In its `value`', 'In its `placeholder`', 'In its label'], 0, 'Unlike with `<input>`.'),
    mc('Why should the words stand in the label together with the checkbox?', ['You can also tap on the words', 'It saves a line', 'Otherwise nothing is sent', 'So that they are bold'], 0, 'A checkbox alone is tiny.'),
    qShort('Which attribute chooses a checkbox in advance?', 'checked', 'The word alone is enough.'),
  ],
})
