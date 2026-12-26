// Capstone projects: Mission control. A dashboard with named areas, charts from CSS, a table and a dark mode switch.
import { column, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'
import { calm, frame, has, on, sheet, styled, within } from '../_css.mjs'
import { table } from '../_html.mjs'

const panel = (name, title, ...parts) => `  <section class="panel ${name}">\n    <h2>${title}</h2>\n${parts.join('\n')}\n  </section>`
const TOP = '  <header class="panel top">\n    <h1>Mission Duck</h1>\n    <label class="switch"><input type="checkbox" role="switch"> Night shift</label>\n  </header>'
const NUMBER = (title, value, note) => `    <div class="number">\n      <dt>${title}</dt>\n      <dd>${value}</dd>\n      <dd class="note">${note}</dd>\n    </div>`
const NUMBERS = `  <dl class="numbers">\n${[NUMBER('Height', '42 km', 'Rising'), NUMBER('Speed', '3 km/h', 'It is a duck'), NUMBER('Bread', '12 slices', 'Falling fast')].join('\n')}\n  </dl>`
const bar = (day, share) => `      <li style="--share: ${share}%"><span>${day}</span> <b>${share}%</b></li>`
const BARS = panel('bars', 'Bread per day', `    <ol>\n${[bar('Mon', 40), bar('Tue', 65), bar('Wed', 90), bar('Thu', 25)].join('\n')}\n    </ol>`)
const TANK = panel('tank', 'Tank', '    <label for="fuel">Pond water</label>\n    <meter id="fuel" min="0" max="100" low="20" value="70">70%</meter>\n    <label for="way">Way to the moon</label>\n    <progress id="way" max="100" value="12">12%</progress>\n    <p class="status"><span class="light"></span> All is well</p>')
const LOG_TABLE = table({ caption: 'Last messages', head: ['Time', 'From', 'Message'], rows: [['09:00', 'Duck', 'Quack.'], ['09:05', 'Ground', 'Please repeat.'], ['09:06', 'Duck', 'Quack!']], scope: true }).replace(/^/gm, '    ')
const LOG = `  <section class="panel log">\n    <h2>Log</h2>\n    <div class="scroll" tabindex="0" role="region" aria-label="Log">\n${LOG_TABLE.replace(/^/gm, '  ')}\n    </div>\n  </section>`
const board = (...parts) => `<div class="board">\n${parts.join('\n')}\n</div>`
const D1 = ':root{--back:#e8edf2;--panel:white;--ink:#16202c;--accent:#0b63ce;--line:#c5d0dc} body{margin:0;background-color:var(--back);color:var(--ink);font-family:system-ui, sans-serif} .panel, .number{padding:16px;border:1px solid var(--line);border-radius:12px;background-color:var(--panel)} h1, h2{margin:0 0 12px;font-size:1.25rem}'
const D2 = '.board{display:grid;gap:16px;padding:16px;max-width:1200px;margin:0 auto;grid-template-columns:minmax(0, 1fr);grid-template-areas:"top" "numbers" "bars" "tank" "log"} .top{grid-area:top} .numbers{grid-area:numbers} .bars{grid-area:bars} .tank{grid-area:tank} .log{grid-area:log}'
const D3 = '@media (min-width:760px){.board{grid-template-columns:2fr 1fr;grid-template-areas:"top top" "numbers numbers" "bars tank" "log log"}}'
const D4 = '.numbers{display:grid;grid-template-columns:repeat(auto-fit, minmax(140px, 1fr));gap:16px;margin:0} .number dt{font-size:0.875rem} .number dd{margin:0;font-size:2rem;font-weight:700;font-variant-numeric:tabular-nums} .number .note{font-size:0.875rem;font-weight:400}'
const D5 = '.bars ol{display:grid;gap:10px;margin:0;padding:0;list-style:none} .bars li{display:flex;justify-content:space-between;padding:8px 12px;border-radius:6px;background-image:linear-gradient(var(--accent), var(--accent));background-repeat:no-repeat;background-size:var(--share) 4px;background-position:left bottom}'
const D6 = '.tank{display:grid;gap:8px;align-content:start} .tank meter, .tank progress{width:100%;accent-color:var(--accent)} .status{display:flex;align-items:center;gap:8px;margin:8px 0 0} .light{width:12px;height:12px;border-radius:50%;background-color:limegreen;animation:blink 2s ease-in-out infinite alternate} @keyframes blink{to{opacity:0.3}} @media (prefers-reduced-motion:reduce){.light{animation:none}}'
const D7 = '.scroll{overflow-x:auto} .log table{width:100%;min-width:480px;border-collapse:collapse} .log caption{text-align:left} .log th, .log td{padding:8px;text-align:left;border-bottom:1px solid var(--line)} .log tbody tr:nth-child(odd){background-color:var(--back)}'
const D8 = ':root:has(.switch input:checked){--back:#0d131a;--panel:#18222d;--ink:#e6edf5;--accent:#6db3ff;--line:#33414f;color-scheme:dark} body{transition:background-color 0.3s}'
const D9 = '.top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 24px} .top h1{margin:0} .switch{display:flex;align-items:center;gap:8px;padding:8px 0;cursor:pointer} .switch input{appearance:none;width:48px;height:26px;margin:0;border-radius:99px;background-color:gray;background-image:radial-gradient(circle, white 9px, transparent 10px);background-size:26px 26px;background-repeat:no-repeat;background-position:left center;transition:background-position 0.2s} .switch input:checked{background-color:var(--accent);background-position:right center} .switch input:focus-visible{outline:3px solid var(--accent);outline-offset:3px}'
const P = '@media print{.switch{display:none} .board{display:block} .panel{break-inside:avoid;margin-bottom:16px}}'
const css = (...parts) => sheet(parts.join(' '))
const ALL = board(TOP, NUMBERS, BARS, TANK, LOG)

export default makeTopic({
  id: 'capstone_dashboard',
  title: 'Mission control',
  paragraphs: [
    'A duck is flying to the moon. On the ground, somebody has to keep an eye on everything: height, speed, bread. For that, you build a **dashboard**: one page with many small parts, and every part shows something else.',
    'Pages like this exist everywhere: for the weather, for a shop, for a heating system. What they need is order. The grid with **named areas** draws the plan directly into the CSS:\n\n```css\ngrid-template-areas:\n  "top top"\n  "numbers numbers"\n  "bars tank"\n  "log log";\n```',
    '**Charts without pictures:** each bar has its value in a variable of its own, right in the HTML: `style="--share: 40%"`. The CSS is the same for all of them.',
    '**The switch** for the night is an ordinary checkbox in a costume. `:root:has(.switch input:checked)` changes five variables, and with them the whole page.',
    'The numbers here are written by hand. In a real dashboard, a program would fill them in every second. The page around it would be exactly this one.',
  ],
  sandboxCode: page(css(D1, D2, D3, D4, D5, D6, D7, D9, D8), ALL),
  sandboxSnippets: [
    snippet('Only the HTML', ALL),
    snippet('Only the plan', page(sheet('.board{display:grid;gap:8px;grid-template-columns:2fr 1fr;grid-template-areas:"top top" "bars tank" "log log"} .board > *{padding:20px;background-color:lightsteelblue} .top{grid-area:top} .bars{grid-area:bars} .tank{grid-area:tank} .log{grid-area:log}'), '<div class="board">\n  <div class="top">top</div>\n  <div class="bars">bars</div>\n  <div class="tank">tank</div>\n  <div class="log">log</div>\n</div>')),
  ],
  readMore: MDN('Web/CSS/Guides/Grid_layout/Grid_template_areas', 'MDN: Grid template areas'),
  challenges: [
    styled('easy', 'Panels', {
      html: board(TOP, BARS), after: css(D1),
      prompt: 'Five variables for `:root`: `--back: #e8edf2`, `--panel: white`, `--ink: #16202c`, `--accent: #0b63ce`, `--line: #c5d0dc`.\n\n- the page has no margin, the background `--back`, the text color `--ink`, the font `system-ui, sans-serif`\n- `.panel` and `.number` have a padding of `16px`, a border of `1px solid var(--line)`, corners of `12px`, and the background `--panel`\n- `h1` and `h2` are both `1.25rem` large, with the margin `0 0 12px`',
      hint: 'Use the variables, not the colors themselves. You need this for the night.',
      tests: [...on('body', { 'The page has no margin': 'margin: 0', 'It has its color': 'background-color: #e8edf2', 'The text, too': 'color: #16202c' }), ['The page uses the variables', has('body', 'background(-color)?', 'var\\(\\s*--back')], ['There is a color for what matters', has(':root|html', '--accent', '#0b63ce')], ...on('.panel', { 'A panel has a padding': 'padding: 16px', 'A thin border': 'border: 1px solid #c5d0dc', 'Round corners': 'border-radius: 12px', 'And is white': 'background-color: white' }), ['The panels use the variable, too', has('[^{}]*\\.panel[^{}]*', 'background(-color)?', 'var\\(\\s*--panel')], ['The numbers look the same', has('[^{}]*\\.number\\b[^{}]*', 'padding', '16px')], ...on('h1, h2', { 'The headings have one size': 'font-size: 1.25rem', 'And air below': 'margin: 0 0 12px' })],
    }),
    task('easy', 'Three numbers', {
      prompt: 'Names and values belong together: that is a description list. The CSS is ready. Write a `dl` with the class `numbers`, and in it three `div` with the class `number`. Each has a `dt`, a `dd`, and a second `dd` with the class `note`:\n\n- `Height`: `42 km`, `Rising`\n- `Speed`: `3 km/h`, `It is a duck`\n- `Bread`: `12 slices`, `Falling fast`',
      starter: page(css(D1, D4), '<!-- Three numbers -->'),
      hint: 'A `div` around each group is allowed in a `dl`.',
      solution: page(css(D1, D4), NUMBERS.replace(/^ {2}/gm, '')),
      tests: [['There are three groups', count('dl.numbers > div.number', 3)], ['The height', text('.number:nth-child(1) dt', 'Height')], ['It is 42 km', text('.number:nth-child(1) dt + dd', '42 km')], ['The speed of a duck', text('.number:nth-child(2) dt + dd', '3 km/h')], ['There is an explanation', text('.number:nth-child(2) dd.note', 'It is a duck')], ['There is still bread', text('.number:nth-child(3) dt + dd', '12 slices')], ['Each has a note', count('.number > dd.note:last-child', 3)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('easy', 'Large and calm', {
      html: NUMBERS.replace(/^ {2}/gm, ''), before: css(D1), after: css(D1, D4),
      prompt: '- `.numbers` is a grid with a gap of `16px`, without a margin. As many columns as fit, each at least `140px` wide\n- the `dt` of a `.number` is `0.875rem` large\n- its `dd` have no margin, are `2rem` large, bold (`700`), and all digits are equally wide (`tabular-nums`)\n- the `.note` is small again: `0.875rem`, with the weight `400`',
      hint: '`.number .note` weighs more than `.number dd`.',
      tests: [...on('.numbers', { 'The numbers are a grid': 'display: grid', 'With a gap': 'column-gap: 16px', 'Without a margin': 'margin: 0' }), ['As many as fit', has('\\.numbers', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*auto-fi[tl]l?\\s*,\\s*minmax\\(\\s*140px')], ['The names are small', style('.number dt', 'font-size', '0.875rem')], ...on('.number dt + dd', { 'The values are large': 'font-size: 2rem', 'And bold': 'font-weight: 700', 'Without a margin on the left': 'margin: 0', 'The digits don\'t jump': 'font-variant-numeric: tabular-nums' }), ...on('.number .note', { 'The note is small': 'font-size: 0.875rem', 'And not bold': 'font-weight: 400' }), ['On a wide screen, three in a row', row('.number')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The plan for the phone', {
      html: ALL, before: css(D1, D4), after: css(D1, D4, D2),
      prompt: 'Give every part an area of its own: `.top`, `.numbers`, `.bars`, `.tank` and `.log`, each with the name of its class.\n\nThe `.board` is a grid with a gap and a padding of `16px`, at most `1200px` wide, in the middle. On the phone, it has **one** column, `minmax(0, 1fr)`, with the areas below each other in this order.',
      hint: '`grid-template-areas: "top" "numbers" "bars" "tank" "log";`',
      tests: [...on('.board', { 'The board is a grid': 'display: grid', 'With a gap': 'row-gap: 16px', 'With a padding': 'padding: 16px', 'Not too wide': 'max-width: 1200px' }), ['It stands in the middle', has('\\.board', 'margin(-inline)?', '[^;]*auto')], ...['top', 'numbers', 'bars', 'tank', 'log'].map((name) => [`\`${name}\` has its area`, has(`\\.${name}`, 'grid-area', name)]), ['The plan has five rows', has('\\.board', 'grid-template(-areas)?', '[^;]*"\\s*top\\s*"\\s*[^;]*"\\s*numbers\\s*"\\s*[^;]*"\\s*bars\\s*"\\s*[^;]*"\\s*tank\\s*"\\s*[^;]*"\\s*log\\s*"')], ['Everything stands below each other', column('.top, .numbers, .bars, .tank, .log', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The plan for the wall', {
      html: ALL, before: css(D1, D4, D2), after: css(D1, D4, D2, D3),
      prompt: 'On the large screen in mission control, there is more room. From `760px` on, the board has two columns, `2fr` and `1fr`, and this plan:\n\n- `top` over the whole width\n- `numbers` over the whole width\n- `bars` on the left, `tank` on the right\n- `log` over the whole width',
      hint: 'Whoever stands twice in a row gets both columns: `"top top"`.',
      tests: [['There is a plan from 760 pixels on', within('760px', '\\.board', 'grid-template(-areas)?', '[^;]*"\\s*top\\s+top\\s*"[^;]*"\\s*bars\\s+tank\\s*"[^;]*"\\s*log\\s+log\\s*"')], ['It has two columns', style('.board', 'grid-template-columns', '2fr 1fr', 1000)], ['Bars and tank stand side by side', row('.bars, .tank', 1000)], ['The log stands below them', column('.bars, .log', 1000)], ['On a phone, everything stands below each other', column('.bars, .tank, .log', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'A chart from nothing', {
      html: board(BARS), before: css(D1), after: css(D1, D5),
      prompt: 'Each `li` has its value as `--share`. The bar is a background that covers just this part:\n\n- the `ol` in `.bars` is a grid with a gap of `10px`, without points, margin and padding\n- each `li` is a flex row with everything pushed to the edges, a padding of `8px 12px`, and corners of `6px`\n- its background image is `linear-gradient(var(--accent), var(--accent))`, not repeated, at `left bottom`, and `var(--share)` wide and `4px` high',
      hint: '`background-size: var(--share) 4px;`',
      tests: [...on('.bars ol', { 'The bars are a grid': 'display: grid', 'With a gap': 'row-gap: 10px', 'Without points': 'list-style-type: none', 'Without a padding': 'padding: 0' }), ...on('.bars li', { 'Day and value stand at the edges': 'justify-content: space-between', 'It is a flex row': 'display: flex', 'It has a padding': 'padding: 8px 12px', 'The bar isn\'t repeated': 'background-repeat: no-repeat', 'It stands at the bottom left': 'background-position: left bottom' }), ['The bar is made of a gradient', has('\\.bars\\s+li', 'background(-image)?', '[^;]*linear-gradient\\(\\s*var\\(\\s*--accent')], ['Its width comes from the HTML', has('\\.bars\\s+li', 'background(-size)?', '[^;]*var\\(\\s*--share\\s*\\)\\s+4px')], ['Monday had 40 percent', style('.bars li:first-child', 'background-size', '40% 4px')], ['Wednesday had 90', style('.bars li:nth-child(3)', 'background-size', '90% 4px')]],
    }),
    task('hard', 'The tank', {
      prompt: '**HTML**, below the heading of the panel:\n\n- a `label` (`Pond water`) and a `meter` with the `id` `fuel`, from 0 to 100, `low` at 20, with the value 70\n- a `label` (`Way to the moon`) and a `progress` with the `id` `way`, at most 100, with the value 12\n- a `p` with the class `status`, in it an empty `span` with the class `light`, and the text `All is well`\n\n**CSS:**\n\n- the `.light` is a circle of `12px` in `limegreen`. It plays `blink`, `2s` each time, forever, back and forth (`alternate`)\n- `blink` ends at an opacity of `0.3`\n- for people who want less movement, it just shines',
      starter: page(css(D1, D6.replace(/ \.light\{.*$/, '')), board(panel('tank', 'Tank', '    <!-- Water, way, status -->'))),
      hint: '`@keyframes blink { to { opacity: 0.3; } }`',
      solution: page(css(D1, D6), board(TANK)),
      tests: [['The water has a name', text('label[for="fuel"]', 'Pond water')], ['It is a measured value', exists('meter#fuel[min="0"][max="100"][low="20"][value="70"]')], ['The way has a name', text('label[for="way"]', 'Way to the moon')], ['It is progress', exists('progress#way[max="100"][value="12"]')], ['The status is said in words, too', text('p.status', 'All is well')], ['There is a light', exists('.status > span.light:empty')], ...on('.light', { 'It is 12 pixels wide': 'width: 12px', 'And high': 'height: 12px', 'It is round': 'border-radius: 50%', 'It is green': 'background-color: limegreen', 'It blinks': 'animation-name: blink', 'Slowly': 'animation-duration: 2s', 'Forever': 'animation-iteration-count: infinite', 'Back and forth': 'animation-direction: alternate' }), ['It gets weaker', frame('blink', 'to|100%', 'opacity', '0?\\.3|30%')], ['Who wants calm gets calm', calm('\\.light', 'animation(-name)?', 'none')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('hard', 'A wide table', {
      html: board(LOG), before: css(D1, D2), after: css(D1, D2, D7),
      prompt: 'The log needs its width. On a phone, only the table should scroll, not the whole page:\n\n- `.scroll` scrolls sideways, if there is a need to\n- the table is as wide as its panel, but at least `480px`. Its borders are one line\n- the `caption` stands on the left\n- all cells (`th` and `td`) have a padding of `8px`, text on the left, and a line of `1px solid var(--line)` below\n- in the `tbody`, every odd row has the background `--back`',
      hint: '`overflow-x: auto;` on the `div`, `min-width` on the table.',
      tests: [['Only the log scrolls', style('.scroll', 'overflow-x', 'auto')], ['The table keeps its width', style('.log table', 'min-width', '480px')], ['It is as wide as the panel', has('[^{}]*table', 'width', '100%')], ['The borders are one line', style('.log table', 'border-collapse', 'collapse')], ['The caption stands on the left', style('.log caption', 'text-align', 'left')], ...on('.log th, .log td', { 'The cells have a padding': 'padding: 8px', 'The text stands on the left': 'text-align: left', 'There is a line below': 'border-bottom: 1px solid #c5d0dc' }), ['The first row has a color', style('.log tbody tr:nth-child(1)', 'background-color', '#e8edf2')], ['The second doesn\'t', style('.log tbody tr:nth-child(2)', 'background-color', 'transparent')], ['The page fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'A real switch', {
      html: board(TOP), before: css(D1), after: css(D1, D9),
      prompt: 'The checkbox puts on a costume:\n\n- `.top` is a flex row that may wrap, pushed to the edges, everything on one height, gap `8px 24px`\n- `.switch input` loses its look (`appearance: none`). It is `48px` wide, `26px` high, without a margin, `gray`, with corners of `99px`\n- the button on it is a background: `radial-gradient(circle, white 9px, transparent 10px)`, `26px 26px` large, not repeated, at `left center`. It slides in `0.2s`\n- if it is chosen, it is `--accent`, and the button stands at `right center`\n- with the focus, it has an `outline` of `3px solid var(--accent)`',
      hint: '`transition: background-position 0.2s;` makes the button slide.',
      tests: [...on('.top', { 'The header is a flex row': 'display: flex', 'It may wrap': 'flex-wrap: wrap', 'Name and switch stand at the edges': 'justify-content: space-between', 'On one height': 'align-items: center' }), ...on('.switch input', { 'The old look is gone': 'appearance: none', 'It is 48 pixels wide': 'width: 48px', 'And 26 high': 'height: 26px', 'It is gray': 'background-color: gray', 'It is round': 'border-radius: 99px', 'There is one button': 'background-repeat: no-repeat', 'It is 26 pixels large': 'background-size: 26px 26px', 'It stands on the left': 'background-position: left center' }), ['The button is a gradient', has('\\.switch\\s+input', 'background(-image)?', '[^;]*radial-gradient\\(')], ['It slides', has('\\.switch\\s+input', 'transition', '[^;]*background-position[^;]*(0?\\.2s|200ms)')], ['When chosen, it stands on the right', has('\\.switch\\s+input:checked', 'background-position', '(right(\\s+center)?|100%(\\s+50%)?)')], ['And has a color', has('\\.switch\\s+input:checked', 'background-color', 'var\\(\\s*--accent')], ['The focus can be seen', has('\\.switch\\s+input:focus-visible', 'outline', '3px\\s+solid')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'Night shift', {
      html: ALL, before: css(D1, D4, D2, D3, D5, D6, D7, D9), after: css(D1, D4, D2, D3, D5, D6, D7, D9, D8, P),
      prompt: 'The switch turns off the light in the whole room:\n\n- if the `input` in `.switch` is chosen, `:root` gets new values: `--back: #0d131a`, `--panel: #18222d`, `--ink: #e6edf5`, `--accent: #6db3ff`, `--line: #33414f`, and `color-scheme: dark`\n- the background of the page changes in `0.3s`\n\nAnd sometimes, the boss wants it on paper. In print:\n\n- the `.switch` is hidden, and the `.board` is a normal `block`\n- a `.panel` isn\'t torn apart (`break-inside: avoid`)',
      hint: '`:root:has(.switch input:checked) { … }` and `@media print { … }`',
      tests: [...[['back', '#0d131a'], ['panel', '#18222d'], ['ink', '#e6edf5'], ['accent', '#6db3ff'], ['line', '#33414f']].map(([name, value]) => [`At night, \`--${name}\` is different`, has('(:root|html|body):has\\([^{}]*:checked\\s*\\)', `--${name}`, value)]), ['The browser knows about the night', has('(:root|html|body):has\\([^{}]*:checked\\s*\\)', 'color-scheme', 'dark')], ['By day, it is light', style('body', 'background-color', '#e8edf2')], ['The change is soft', has('body', 'transition', '[^;]*background(-color)?[^;]*(0?\\.3s|300ms)')], ['On paper, there is no switch', within('print', '\\.switch', 'display', 'none')], ['The board is simple there', within('print', '\\.board', 'display', 'block')], ['No panel is torn apart', within('print', '\\.panel', 'break-inside', 'avoid')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What does `"top top"` mean in `grid-template-areas`?', ['The area `top` covers both columns', 'There are two headers', '`top` stands at the top twice', 'The row is twice as high'], 0, 'One word per column.'),
    mc('How do you rearrange the whole page for a phone?', ['With a new plan in `grid-template-areas`', 'With new HTML', 'With `position: absolute` for each part', 'It isn\'t possible'], 0, 'The names of the areas stay the same.'),
    mc('Where does each bar get its length from?', ['From a variable in its `style` attribute', 'From its text', 'From its position', 'From the width of the page alone'], 0, 'So one rule is enough for all bars.'),
    mc('What is the difference between `meter` and `progress`?', ['`meter` shows a measured value, `progress` how far something has come', 'None', '`meter` is round', '`progress` needs JavaScript'], 0, 'A tank is measured. A way is completed.'),
    mc('Why does "All is well" stand next to the green light?', ['Not everybody can see or tell apart colors', 'It looks fuller', 'The light needs a label to blink', 'Because of the grid'], 0, 'A color should never be the only way to say something.'),
    mc('Why does the table stand in a `div` with `overflow-x: auto`?', ['Then only the table scrolls on a phone', 'Then it is sorted', 'Then it prints better', 'Then it is dark at night'], 0, 'The rest of the page stays where it is.'),
    mc('How do five variables turn the whole page dark?', ['Every color on the page comes from them', 'The browser guesses the rest', 'They are loaded last', 'They only change the text'], 0, 'That is why the first challenge asked you to use the variables everywhere.'),
    mc('What does the page look like after the next visit if the switch was on?', ['It is light again', 'It stays dark', 'It is empty', 'It asks'], 0, 'CSS can\'t remember anything. For that, you need a little JavaScript.'),
    qShort('Which element is made for a value between a lowest and a highest one, like a tank?', 'meter', '`progress` is for a way that comes to an end.', shows('<meter min="0" max="10" value="4">4</meter>', exists('meter'))),
  ],
})
