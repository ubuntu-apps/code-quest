// Forms and tables: Fields with style. font: inherit, focus, accent-color, :user-invalid, :disabled, :checked.
import { codeHasNot, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task, text } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'
import { choice, field, form, group, select } from '../_html.mjs'

const FORM = form(field('name', 'Name'), field('mail', 'Email', 'email', 'required'), '  <button>Send</button>')
const BASE = 'form{display:grid;gap:6px;max-width:360px} input, select, textarea, button{font:inherit;padding:10px 12px;box-sizing:border-box;width:100%}'
const FIELDS = 'input{border:1px solid #777;border-radius:8px;margin-bottom:10px}'
const VIEWS = form(choice('radio', 'view', 'sea', 'Sea', 'checked'), choice('radio', 'view', 'hill', 'Hill'), choice('radio', 'view', 'wall', 'Wall'))

export default makeTopic({
  id: 'dressing',
  title: 'Fields with style',
  paragraphs: [
    'Fields look a bit gray by themselves, and they don\'t even use the font of your page. The most important line is therefore `font: inherit`:',
    demo(sheet(`body{font-family:Georgia, serif} ${BASE} ${FIELDS} input:focus-visible{outline:3px solid cornflowerblue;outline-offset:1px}`), FORM),
    'Letters in fields should be at least `16px` large. With smaller ones, iPhones zoom in when you tap into a field.',
    '**The states of a field** are selectors:\n\n| Selector | When it applies |\n| --- | --- |\n| `:focus-visible` | the cursor is in it |\n| `:disabled` | it is turned off |\n| `:checked` | it is chosen |\n| `:user-invalid` | somebody has been in it, and it is wrong |\n| `:placeholder-shown` | it is still empty |',
    'There is also `:invalid`, but it applies from the start: then a page greets people with red fields before they have typed anything. `:user-invalid` waits politely.',
    '**Never show a mistake only with a color.** Many people can\'t tell red from green. A thicker border, a sign or a sentence helps everyone.',
    `**accent-color** colors checkboxes, radio buttons and sliders in one line: \`accent-color: seagreen\`.`,
    `**Large choices.** With \`:has()\`, the whole label can show that it is chosen:\n\n${demo(sheet('label{display:block;padding:12px;border:2px solid silver;border-radius:8px;margin-bottom:8px} label:has(:checked){border-color:seagreen;background-color:honeydew}'), VIEWS)}`,
  ],
  sandboxCode: page(sheet(`body{font-family:Georgia, serif} ${BASE} ${FIELDS} input:focus-visible{outline:3px solid cornflowerblue;outline-offset:1px} input:user-invalid{border:2px solid crimson}`), FORM),
  sandboxSnippets: [
    snippet('In one color', page(sheet('form{accent-color:deeppink} label{display:block;margin-bottom:10px} input{width:auto} input[type="checkbox"], input[type="radio"]{width:20px;height:20px}'), form(choice('checkbox', 'a', '1', 'Checked', 'checked'), choice('radio', 'b', '1', 'Chosen', 'checked'), '  <label>Slider <input type="range" name="c"></label>'))),
    snippet('Large choices', page(sheet('label{display:block;padding:12px;border:2px solid silver;border-radius:8px;margin-bottom:8px} label:has(:checked){border-color:seagreen;background-color:honeydew}'), VIEWS)),
    snippet('Too early, too red', page(sheet(`${BASE} input:invalid{border:2px solid red}`), FORM)),
  ],
  readMore: MDN('Learn_web_development/Extensions/Forms/Styling_web_forms', 'MDN: Styling web forms'),
  challenges: [
    styled('easy', 'The font of the page', {
      html: FORM, before: sheet('body{font-family:Georgia, serif;font-size:18px} label, input, button{display:block;margin-bottom:8px}'), after: sheet('body{font-family:Georgia, serif;font-size:18px} label, input, button{display:block;margin-bottom:8px} input, button{font:inherit}'),
      prompt: 'Labels are written in Georgia, but fields and button aren\'t. Let `input` and `button` take over the whole font of the page.',
      hint: '`font: inherit;`',
      tests: on('input, button', { 'They have the font of the page': 'font-family: inherit', 'And its size': 'font-size: inherit' }),
    }),
    styled('easy', 'In your color', {
      html: form(choice('checkbox', 'a', 'jam', 'Jam', 'checked'), choice('checkbox', 'a', 'butter', 'Butter', 'checked'), '  <label>How much? <input type="range" name="much"></label>'), before: sheet('label{display:block;margin-bottom:10px}'), after: sheet('label{display:block;margin-bottom:10px} form{accent-color:darkorange}'),
      prompt: 'Color the check marks and the slider `darkorange`, with one line for the whole `form`.',
      hint: '`accent-color` is passed on to all the fields in it.',
      tests: [['The form has its color', style('form', 'accent-color', 'darkorange')], ['The check marks, too', style('input[type="checkbox"]', 'accent-color', 'darkorange')], ['And the slider', style('input[type="range"]', 'accent-color', 'darkorange')]],
    }),
    styled('easy', 'Where is the cursor?', {
      html: FORM, before: sheet(`${BASE} ${FIELDS}`), after: sheet(`${BASE} ${FIELDS} input:focus-visible{outline:3px solid mediumpurple;outline-offset:2px}`),
      prompt: 'If the cursor is in a field, it gets an `outline` of `3px solid mediumpurple`, `2px` away.',
      hint: '`input:focus-visible`',
      tests: [['There is a frame around it', has('input:focus-visible|input:focus|:focus-visible', 'outline', '3px\\s+solid\\s+mediumpurple')], ['A bit away', has('input:focus-visible|input:focus|:focus-visible', 'outline-offset', '2px')]],
    }),
    styled('medium', 'Politely wrong', {
      html: FORM, before: sheet(`${BASE} ${FIELDS} input:invalid{border-color:red}`), after: sheet(`${BASE} ${FIELDS} input:user-invalid{border:3px solid crimson;background-color:mistyrose}`),
      prompt: 'The email field is red before anybody has typed anything. Let it wait until somebody has been in it. And not only the color shows the mistake: the border is `3px solid crimson`, and the background `mistyrose`.',
      hint: '`:user-invalid` instead of `:invalid`.',
      tests: [['It waits until somebody was in it', has('input:user-invalid|:user-invalid', 'border', '3px\\s+solid\\s+crimson')], ['The background changes, too', has('input:user-invalid|:user-invalid', 'background(-color)?', 'mistyrose')], ['Nothing is red at the start', style('#mail', 'border', '1px solid #777')], ['The impatient one is gone', codeHasNot('[^-]:invalid')]],
    }),
    styled('medium', 'Turned off', {
      html: form('  <button>Buy a ticket</button>', '  <button disabled>Sold out</button>'), before: sheet('button{font:inherit;padding:12px 20px;border:0;border-radius:8px;background-color:seagreen;color:white}'), after: sheet('button{font:inherit;padding:12px 20px;border:0;border-radius:8px;background-color:seagreen;color:white} button:disabled{background-color:silver;color:#333;cursor:not-allowed}'),
      prompt: 'Both buttons look the same, although one is turned off. If a button is off, it is `silver` with the text `#333`, and the mouse shows `not-allowed` (`cursor`).',
      hint: '`button:disabled`',
      tests: [...on('button:disabled', { 'It is gray': 'background-color: silver', 'Its text is dark': 'color: #333', 'The mouse shows it, too': 'cursor: not-allowed' }), ['The other one is as before', style('button:enabled', 'background-color', 'seagreen')]],
    }),
    styled('medium', 'Easy to hit', {
      html: form(group('Send it', choice('radio', 'when', 'now', 'Now', 'checked'), choice('radio', 'when', 'later', 'Later'))), before: sheet('fieldset{border:0;padding:0}'), after: sheet('fieldset{border:0;padding:0} label{display:flex;align-items:center;gap:12px;padding:12px 0} input{width:22px;height:22px}'),
      prompt: 'Make these choices comfortable:\n\n- a label is a flex row, everything at the same height in the middle, with a gap of `12px`, and a padding of `12px 0`\n- the radio buttons are `22px` wide and high',
      hint: 'You can simply give radio buttons a `width` and a `height`.',
      tests: [...on('label', { 'A label is a flex row': 'display: flex', 'At the same height': 'align-items: center', 'With a gap': 'column-gap: 12px', 'With room for thumbs': 'padding: 12px 0' }), ...on('input', { 'The buttons are 22 pixels wide': 'width: 22px', 'And 22 high': 'height: 22px' })],
    }),
    styled('hard', 'Cards to choose', {
      html: VIEWS, before: sheet('body{font-family:sans-serif}'), after: sheet('body{font-family:sans-serif} form{display:grid;gap:10px;accent-color:teal} label{display:flex;gap:12px;padding:16px;border:2px solid lightgray;border-radius:12px;cursor:pointer} label:has(:checked){border-color:teal;background-color:azure;font-weight:bold} label:has(:focus-visible){outline:3px solid orange}'),
      prompt: 'Each choice becomes a card:\n\n- the `form` is a grid with a gap of `10px`, and colors its fields `teal`\n- a label is a flex row with a gap of `12px`, a padding of `16px`, a border of `2px solid lightgray`, corners of `12px`, and the mouse shows a `pointer`\n- the **chosen** card has a `teal` border, is `azure`, and bold\n- if somebody gets there with the keyboard, the card has an `outline` of `3px solid orange`',
      hint: '`label:has(:checked)` and `label:has(:focus-visible)`.',
      tests: [...on('form', { 'The cards have a gap': 'row-gap: 10px', 'The fields are green': 'accent-color: teal' }), ...on('label', { 'A card is a flex row': 'display: flex', 'Its parts have a gap': 'column-gap: 12px', 'It has a padding': 'padding: 16px', 'Its corners are round': 'border-radius: 12px', 'The mouse shows a hand': 'cursor: pointer' }), ['A normal card is gray', style('label:not(:has(:checked))', 'border', '2px solid lightgray')], ['The chosen one has a green border', has('label:has\\(\\s*(input)?:checked\\s*\\)', 'border(-color)?', '[^;]*teal')], ['It is light', has('label:has\\(\\s*(input)?:checked\\s*\\)', 'background(-color)?', 'azure')], ['And bold', has('label:has\\(\\s*(input)?:checked\\s*\\)', 'font-weight', '(bold|700)')], ['With the keyboard, there is a frame', has('label:has\\(\\s*(input)?:focus-visible\\s*\\)', 'outline', '3px\\s+solid\\s+orange')]],
    }),
    styled('hard', 'A switch', {
      html: '<label class="switch">\n  <input type="checkbox" name="fog" value="on" checked>\n  Fog\n</label>', before: '', after: sheet('.switch{display:flex;align-items:center;gap:12px} .switch input{appearance:none;width:52px;height:30px;margin:0;border-radius:15px;background-color:gray;display:grid;align-items:center;padding:3px;box-sizing:border-box} .switch input::before{content:"";width:24px;height:24px;border-radius:50%;background-color:white} .switch input:checked{background-color:seagreen;justify-items:end}'),
      prompt: 'Build a switch out of a checkbox. `appearance: none` takes away its look, and it still works like before.\n\n- `.switch` is a flex row with a gap of `12px`, everything in the middle of the height\n- the `input` has `appearance: none`, no margin, is `52px` wide and `30px` high, with corners of `15px`, `gray`. Its padding of `3px` counts as part of it. It is a grid with `align-items: center`\n- its `::before` is empty (`""`), `24px` wide and high, round (`50%`) and `white`\n- if it is `:checked`, it is `seagreen`, and the circle stands on the right: `justify-items: end`',
      hint: 'Four rules: `.switch`, `.switch input`, `.switch input::before`, `.switch input:checked`.',
      tests: [...on('.switch', { 'It is a flex row': 'display: flex', 'With a gap': 'column-gap: 12px', 'At the same height': 'align-items: center' }), ...on('.switch input', { 'The old look is gone': 'appearance: none', 'It is 52 pixels wide': 'width: 52px', 'And 30 high': 'height: 30px', 'It has no margin': 'margin: 0', 'Its corners are round': 'border-radius: 15px', 'The circle has some air': 'padding: 3px', 'The air counts': 'box-sizing: border-box', 'It is a grid': 'display: grid' }), ['The circle is white', has('input::?before', 'background(-color)?', 'white')], ['It is round', has('input::?before', 'border-radius', '50%')], ['It is 24 pixels wide', has('input::?before', 'width', '24px')], ['Switched on, it is green', has('input:checked', 'background(-color)?', 'seagreen')], ['And the circle is on the right', has('input:checked', 'justify-items', 'end')]],
    }),
    styled('expert', 'A list with its own arrow', {
      html: form(select('soup', 'Soup of the day', ['Tomato', 'Yesterday\'s tomato', 'Hot water'])), before: sheet('body{font-family:sans-serif}'), after: sheet('body{font-family:sans-serif} form{max-width:320px} label{display:block;font-weight:600;margin-bottom:6px} select{appearance:none;font:inherit;width:100%;box-sizing:border-box;padding:12px 44px 12px 14px;border:1px solid #777;border-radius:10px;background-color:white;background-image:linear-gradient(45deg, transparent 50%, black 50%), linear-gradient(-45deg, transparent 50%, black 50%);background-size:8px 8px;background-position:right 22px center, right 14px center;background-repeat:no-repeat}'),
      prompt: 'A `<select>` in your own style. The arrow is made of two gradients. You can copy these lines:\n\n```css\nbackground-image: linear-gradient(45deg, transparent 50%, black 50%), linear-gradient(-45deg, transparent 50%, black 50%);\nbackground-size: 8px 8px;\nbackground-position: right 22px center, right 14px center;\nbackground-repeat: no-repeat;\n```\n\nIn addition, the `select`:\n\n- has `appearance: none` and the font of the page\n- is `100%` wide, including its padding of `12px 44px 12px 14px`. On the right, there is room for the arrow\n- has a border of `1px solid #777`, corners of `10px`, and is `white`\n\nThe `form` is at most `320px` wide. The label is a block with the weight `600`, and `6px` of margin below.',
      hint: '`background-color` and `background-image` get along well.',
      tests: [...on('select', { 'The old look is gone': 'appearance: none', 'It has the font of the page': 'font-family: inherit', 'And its size': 'font-size: inherit', 'The padding counts': 'box-sizing: border-box', 'There is room for the arrow': 'padding: 12px 44px 12px 14px', 'It has a thin border': 'border: 1px solid #777', 'Its corners are round': 'border-radius: 10px', 'It is white': 'background-color: white', 'The arrow is drawn': 'background-size: 8px 8px', 'Only once': 'background-repeat: no-repeat' }), ['It is as wide as the form', has('select', 'width', '100%')], ['The form isn\'t too wide', style('form', 'max-width', '320px')], ...on('label', { 'The label stands above it': 'display: block', 'It is strong': 'font-weight: 600', 'With some air': 'margin-bottom: 6px' }), ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A form in one style', {
      prompt: 'Write a form with a field `Name` (`name`, required), a list `Day` (`day`) with `Friday` and `Saturday`, a checkbox in its label `I bring a chair` (`chair`, value `yes`), and the button `Count me in`.\n\n- in `:root` stand `--main: rebeccapurple` and `--line: #8a8a8a`\n- the form is a grid with a gap of `10px`, at most `380px` wide, with `accent-color: var(--main)`\n- field, list and button have the font of the page, a padding of `12px`, and corners of `8px`. The checkbox does **not** get that\n- field and list have a border of `1px solid var(--line)`\n- the button has no border, and is `--main` with `white` text\n- everything that has the focus gets an `outline` of `3px solid var(--main)`, `2px` away. That is a single rule: `:focus-visible`',
      starter: page('', ''),
      hint: '`#name, select, button` doesn\'t touch the checkbox.',
      solution: page(sheet(':root{--main:rebeccapurple;--line:#8a8a8a} form{display:grid;gap:10px;max-width:380px;accent-color:var(--main)} #name, select, button{font:inherit;padding:12px;border-radius:8px} #name, select{border:1px solid var(--line)} button{border:0;background-color:var(--main);color:white} :focus-visible{outline:3px solid var(--main);outline-offset:2px}'), form(field('name', 'Name', 'text', 'required'), select('day', 'Day', ['Friday', 'Saturday']), choice('checkbox', 'chair', 'yes', 'I bring a chair'), '  <button>Count me in</button>')),
      tests: [['The name is required', exists('#name[name="name"][required]')], ['There is a list of days', count('select#day[name="day"] > option', 2)], ['Both have a label', count('label[for="name"], label[for="day"]', 2)], ['There is a checkbox', text('label:has([type="checkbox"][name="chair"][value="yes"])', 'I bring a chair')], ['The button is right', text('form button', 'Count me in')], ...on('form', { 'The form is a grid': 'display: grid', 'With a gap': 'row-gap: 10px', 'It isn\'t too wide': 'max-width: 380px', 'It colors its fields': 'accent-color: rebeccapurple' }), ...on('#name, select, button', { 'All have the font of the page': 'font-size: inherit', 'A padding': 'padding: 12px', 'And round corners': 'border-radius: 8px' }), ['Field and list have a thin border', style('#name, select', 'border', '1px solid #8a8a8a')], ...on('button', { 'The button has none': 'border-width: 0', 'It has the main color': 'background-color: rebeccapurple', 'Its text is white': 'color: white' }), ['The focus can be seen everywhere', has(':focus-visible', 'outline', '3px\\s+solid\\s+var\\(\\s*--main')], ['The color stands there only once', codeHasNot('rebeccapurple[\\s\\S]*rebeccapurple')], ['The checkbox is as before', style('[type="checkbox"]', 'padding', '0px')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why do fields need `font: inherit`?', ['By themselves, they don\'t use the font of the page', 'They would be invisible', 'So that they are bold', 'Otherwise nothing is sent'], 0, 'Buttons have the same problem.'),
    mc('What is the difference between `:invalid` and `:user-invalid`?', ['`:user-invalid` waits until somebody has been in the field', '`:invalid` is newer', '`:user-invalid` is for names only', 'There is none'], 0, 'Nobody wants to be greeted by red fields.', shows(page('', '<input required>'), count('input:user-invalid', 0))),
    mc('Which line colors all the check marks and sliders?', ['`accent-color: teal;`', '`color: teal;`', '`check-color: teal;`', '`background-color: teal;`'], 0, 'It is passed on to everything in the element.'),
    mc('A mistake is only shown in red. What is the problem?', ['Some people can\'t tell red from green', 'Red is too expensive', 'Red can\'t be printed', 'There is none'], 0, 'A thicker border, a sign or a sentence helps everyone.'),
    mc('How large should letters in a field be at least?', ['16 pixels', '10 pixels', '30 pixels', 'It doesn\'t matter'], 0, 'With smaller ones, some phones zoom in.'),
    mc('What does `label:has(:checked)` pick?', ['Labels with something chosen in them', 'All labels', 'Labels that have been clicked on once', 'The first label'], 0, 'So a whole card can show that it is chosen.', shows(page(sheet('label:has(:checked){color:red}'), '<label><input type="checkbox" checked> a</label>'), style('label', 'color', 'red'))),
    mc('What does `appearance: none` do to a checkbox?', ['It loses its look, but still works', 'It disappears completely', 'It can no longer be checked', 'It becomes a text field'], 0, 'Then you can draw it yourself.'),
    mc('Which selector fits a button that is turned off?', ['`button:disabled`', '`button:off`', '`button:gray`', '`button:not(:hover)`'], 0, 'It belongs to the attribute `disabled`.'),
    qShort('Which value of `font` takes over the font of the page: `font: …;`?', 'inherit', 'To inherit is to get something from your parents.'),
  ],
})
