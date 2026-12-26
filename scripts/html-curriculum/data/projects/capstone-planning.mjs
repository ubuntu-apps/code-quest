// Capstone projects: Plan your own project. From an idea to a first version that can go on the web.
import { attribute, codeHas, codeHasNot, count, exists, fits, makeTopic, mc, MDN, order, page, PHONE, qShort, snippet, style, task, text } from '../_builders.mjs'
import { calm, has, on, sheet, styled, within } from '../_css.mjs'

const PLAN = '<h1>The Museum of Lost Socks</h1>\n<p>For everybody who misses one.</p>\n\n<h2>The first version</h2>\n<ul>\n  <li>Three socks with a name</li>\n  <li>When it is open</li>\n  <li>How to get there</li>\n</ul>\n\n<h2>Later</h2>\n<ul>\n  <li>A map</li>\n  <li>A shop for single socks</li>\n</ul>'
const BONES = '<header>\n  <h1>The Museum of Lost Socks</h1>\n</header>\n<main>\n  <section id="socks">\n    <h2>The collection</h2>\n  </section>\n  <section id="visit">\n    <h2>Your visit</h2>\n  </section>\n</main>\n<footer>\n  <p>Found one? Bring it.</p>\n</footer>'
const sock = (name, story) => `      <li>\n        <h3>${name}</h3>\n        <p>${story}</p>\n      </li>`
const SOCKS = `  <section id="socks">\n    <h2>The collection</h2>\n    <ul class="socks">\n${[sock('Gerald', 'Found behind the washing machine. Refuses to talk.'), sock('Number 7', 'One of twelve. The others are fine.'), sock('The hole', 'Once it was a sock around it.')].join('\n')}\n    </ul>\n  </section>`
const VISIT = '  <section id="visit">\n    <h2>Your visit</h2>\n    <p>Tuesday to Sunday, <time datetime="10:00">10 am</time> to <time datetime="17:00">5 pm</time>. Shoes off, please.</p>\n    <a class="button" href="mailto:socks@example.com">Report a sock</a>\n  </section>'
const HEAD = '<header>\n  <h1>The Museum of Lost Socks</h1>\n  <p>For everybody who misses one.</p>\n</header>'
const BODY = `${HEAD}\n<main>\n${SOCKS}\n${VISIT}\n</main>\n<footer>\n  <p>Found one? Bring it.</p>\n</footer>`
const C1 = ':root{color-scheme:light dark;--wool:light-dark(#a3324a, #ff9fb0);--back:light-dark(#fff8f1, #1d1518);--ink:light-dark(#2b1d20, #f6e9ea)} body{margin:0;background-color:var(--back);color:var(--ink);font:1.125rem/1.6 system-ui, sans-serif} header, main, footer{max-width:900px;margin:0 auto;padding:24px 20px} h1{font-size:clamp(2rem, 8vw, 4rem);line-height:1.1;margin:0;color:var(--wool)}'
const C2 = '.socks{display:grid;grid-template-columns:repeat(auto-fit, minmax(min(230px, 100%), 1fr));gap:20px;padding:0;margin:0;list-style:none} .socks li{padding:20px;border:3px dashed var(--wool);border-radius:16px} .socks h3{margin:0}'
const C3 = '.button{display:inline-block;padding:12px 24px;border-radius:999px;background-color:var(--wool);color:var(--back);font-weight:700} a:focus-visible{outline:3px solid var(--ink);outline-offset:3px}'
const C4 = '.socks li{transition:rotate 0.2s} .socks li:hover{rotate:-2deg} @media (prefers-reduced-motion:reduce){.socks li{transition:none}} @media print{.button{display:none}}'
const css = (...parts) => sheet(parts.join(' '))
const indent = (words, by) => words.replace(/^(?=.)/gm, by)
const whole = (look, body, { lang = ' lang="en"', head = '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>The Museum of Lost Socks</title>\n<meta name="description" content="Three socks, no feet. Open from Tuesday to Sunday.">' } = {}) => `<!doctype html>\n<html${lang}>\n<head>\n${indent(head, '  ')}${head ? '\n' : ''}  <style>\n${indent(look, '    ')}\n  </style>\n</head>\n<body>\n${indent(body, '  ')}\n</body>\n</html>`
const BROKEN = '<header>\n  <h1>The Museum of Lost Socks</h1>\n</header>\n<main>\n  <h4>The collection</h4>\n  <img src="cat.svg" width="150">\n  <div class="button">Report a sock</div>\n  <input type="email" placeholder="Email">\n</main>'
const FIXED = '<header>\n  <h1>The Museum of Lost Socks</h1>\n</header>\n<main>\n  <h2>The collection</h2>\n  <img src="cat.svg" width="150" alt="The guard, a gray cat">\n  <button class="button">Report a sock</button>\n  <label for="mail">Email</label>\n  <input type="email" id="mail">\n</main>'
const WIDE_BAD = '.poster{width:900px;padding:20px;background-color:mistyrose} .poster h1{font-size:90px;margin:0} .poster img{width:500px}'
const WIDE_GOOD = '.poster{max-width:900px;padding:20px;background-color:mistyrose} .poster h1{font-size:clamp(2rem, 10vw, 90px);margin:0} .poster img{max-width:100%;width:500px}'

export default makeTopic({
  id: 'capstone_planning',
  title: 'Plan your own project',
  paragraphs: [
    'Now it is your turn. A page for your club, a birthday, your cat, your work. What you need for it you already know. What is missing is a plan.',
    '**1. For whom?** Write one sentence: who comes to this page, and what do they want to find? Everything that doesn\'t help with this can wait.',
    '**2. The first version.** Make two lists: "now" and "later". If "now" has more than three points, move some of them. A small page that is finished is better than a large one that isn\'t.',
    '**3. In this order:**\n\n1. HTML without any CSS. Does it already make sense?\n2. Colors, font, distances\n3. The layout, first for the phone\n4. Movement and other sweets, last',
    '**4. Check it:** with the keyboard, on a phone, with large text, in the dark. And let somebody use it who has never seen it. Say nothing, and watch.',
    '**5. Put it on the web.** Save the page as `index.html`. Many services show such pages for free, for example GitHub Pages. Before that, ask yourself whether everything in it may be public: addresses, phone numbers, photos of other people.',
    'In the challenges, we do all of this once together, with a small museum. After that, exchange the socks for whatever you love.',
  ],
  sandboxCode: page(css(C1, C2, C3, C4), BODY),
  sandboxSnippets: [
    snippet('An empty start', whole('body {\n  max-width: 60ch;\n  margin: 0 auto;\n  padding: 20px;\n  font: 1.125rem/1.6 system-ui, sans-serif;\n}', '<h1>My project</h1>\n<p>For whom? For what?</p>', { head: '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>My project</title>' })),
    snippet('A plan', PLAN),
    snippet('The finished museum', whole(css(C1, C2, C3, C4), BODY)),
  ],
  readMore: MDN('Learn_web_development/Getting_started/Your_first_website/Publishing_your_website', 'MDN: Publishing your website'),
  challenges: [
    task('easy', 'Now and later', {
      prompt: 'The plan is itself a small page. Below the heading and the sentence, there are two parts:\n\n- an `h2` `The first version`, and a `ul` with **three** points: `Three socks with a name`, `When it is open`, `How to get there`\n- an `h2` `Later`, and a `ul` with **two** points: `A map`, `A shop for single socks`',
      starter: '<h1>The Museum of Lost Socks</h1>\n<p>For everybody who misses one.</p>\n',
      hint: 'Each list stands directly below its `h2`.',
      solution: PLAN,
      tests: [['There are two parts', count('h2', 2)], ['First comes the first version', text('h2:first-of-type', 'The first version')], ['It has three points', count('h2:first-of-type + ul > li', 3)], ['The first is about socks', text('h2:first-of-type + ul > li:first-child', 'Three socks with a name')], ['The rest comes later', text('h2:last-of-type', 'Later')], ['There are two points', count('h2:last-of-type + ul > li', 2)], ['The map can wait', text('h2:last-of-type + ul > li:first-child', 'A map')]],
    }),
    task('easy', 'The bones', {
      prompt: 'Only the large parts, still without content:\n\n- a `header` with the `h1` `The Museum of Lost Socks`\n- a `main` with two `section`. The first has the `id` `socks` and the `h2` `The collection`, the second the `id` `visit` and the `h2` `Your visit`\n- a `footer` with a `p`: `Found one? Bring it.`',
      starter: '<!-- header, main, footer -->',
      hint: 'The three large parts stand one after the other, not in one another.',
      solution: BONES,
      tests: [['The museum has a name', text('header > h1', 'The Museum of Lost Socks')], ['There are two parts', count('main > section', 2)], ['One for the collection', text('section#socks > h2', 'The collection')], ['One for the visit', text('section#visit > h2', 'Your visit')], ['At the bottom, there is a request', text('footer > p', 'Found one? Bring it.')], ['The order is right', order('header', 'main', 'footer')]],
    }),
    task('easy', 'Real words', {
      prompt: 'Now the visit gets its content. Below the `h2`:\n\n- a `p`: `Tuesday to Sunday, 10 am to 5 pm. Shoes off, please.` Each of the two times stands in a `time`, with the `datetime` `10:00` and `17:00`\n- a link with the class `button`: `Report a sock`, to `mailto:socks@example.com`\n\nWrite real words from the start. With "bla bla", you notice too late that something doesn\'t fit.',
      starter: BONES,
      hint: '`<time datetime="17:00">5 pm</time>`',
      solution: BONES.replace('    <h2>Your visit</h2>\n  </section>', VISIT.split('\n').slice(1).join('\n')),
      tests: [['You know when it is open', text('#visit > p', 'Tuesday to Sunday, 10 am to 5 pm. Shoes off, please.')], ['Ten o\'clock', text('time[datetime="10:00"]', '10 am')], ['Five o\'clock', text('time[datetime="17:00"]', '5 pm')], ['You can report a sock', text('#visit > a.button[href="mailto:socks@example.com"]', 'Report a sock')], ['The collection is still there', exists('section#socks > h2')]],
    }),
    styled('medium', 'One look', {
      html: BODY, after: css(C1),
      prompt: 'Decide on the colors once, and not again in every rule. In `:root`:\n\n- `color-scheme: light dark`\n- `--wool: light-dark(#a3324a, #ff9fb0)`\n- `--back: light-dark(#fff8f1, #1d1518)`\n- `--ink: light-dark(#2b1d20, #f6e9ea)`\n\nThen:\n\n- `body`: no margin, the background `--back`, the text `--ink`, the font `1.125rem/1.6 system-ui, sans-serif`\n- `header`, `main` and `footer`: at most `900px` wide, in the middle, padding `24px 20px`\n- `h1`: `8vw` large, at least `2rem`, at most `4rem`, `line-height` `1.1`, no margin, in `--wool`',
      hint: '`font: 1.125rem/1.6 system-ui, sans-serif;` sets the size, the line height and the font.',
      tests: [['Day and night', has(':root|html', 'color-scheme', 'light\\s+dark')], ['The wool has two colors', has(':root|html', '--wool', 'light-dark\\(\\s*#a3324a\\s*,\\s*#ff9fb0\\s*\\)')], ['The background, too', has(':root|html', '--back', 'light-dark\\(\\s*#fff8f1\\s*,\\s*#1d1518\\s*\\)')], ['The text, too', has(':root|html', '--ink', 'light-dark\\(\\s*#2b1d20\\s*,\\s*#f6e9ea\\s*\\)')], ...on('body', { 'The page has no margin': 'margin: 0', 'It has its color': 'background-color: var(--back)', 'The text, too, is right': 'color: var(--ink)', 'It is easy to read': 'font-size: 1.125rem', 'With air between the lines': 'line-height: 1.6' }), ...on('header, main, footer', { 'The parts aren\'t too wide': 'max-width: 900px', 'They have a padding': 'padding: 24px 20px' }), ['They stand in the middle', has('[^{}]*main[^{}]*', 'margin(-inline)?', '[^;]*auto')], ['The heading grows', style('h1', 'font-size', '8vw', 600)], ['It has a floor', style('h1', 'font-size', '2rem', PHONE)], ['And a ceiling', style('h1', 'font-size', '4rem', 1000)], ['It has the color of wool', style('h1', 'color', 'var(--wool)')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The collection', {
      html: BODY, before: css(C1), after: css(C1, C2),
      prompt: '- `.socks` is a grid without points, padding and margin, with a gap of `20px`. As many columns as fit, each `minmax(min(230px, 100%), 1fr)`\n- each `li` has a padding of `20px`, a border of `3px dashed var(--wool)` (a seam!), and corners of `16px`\n- its `h3` has no margin',
      hint: '`repeat(auto-fit, …)`',
      tests: [...on('.socks', { 'The collection is a grid': 'display: grid', 'With a gap': 'column-gap: 20px', 'Without points': 'list-style-type: none', 'Without a padding': 'padding: 0' }), ['As many as fit', has('\\.socks', 'grid-template(-columns)?', '[^;]*repeat\\(\\s*auto-fi[tl]l?')], ...on('.socks li', { 'A sock has room': 'padding: 20px', 'And a seam': 'border: 3px dashed var(--wool)', 'Its corners are round': 'border-radius: 16px' }), ['Its name has no margin', style('.socks h3', 'margin', '0')], ['It fits on a phone', fits(PHONE)], ['And on a very small one', fits(260)]],
    }),
    task('medium', 'With other eyes', {
      prompt: 'Before you show it to anybody, look for the mistakes that you can\'t see yourself. There are four in this page:\n\n- after the `h1` comes an `h4`\n- the picture has no text for people who can\'t see it: `The guard, a gray cat`\n- the "button" is a `div`, so the keyboard doesn\'t find it. Make a real `button` of it, with the same class\n- the field has only a `placeholder`. Give it a `label` (`Email`) and the `id` `mail`, and remove the `placeholder`',
      starter: BROKEN,
      hint: 'The `label` needs `for="mail"`.',
      solution: FIXED,
      tests: [['The headings are in order', text('main > h2', 'The collection')], ['There is no `h4` anymore', codeHasNot('<h4')], ['The cat is described', attribute('img', 'alt', 'The guard, a gray cat')], ['The button is real', text('button.button', 'Report a sock')], ['The `div` is gone', codeHasNot('<div')], ['The field has a name', text('label[for="mail"]', 'Email')], ['Both belong together', exists('input#mail[type="email"]')], ['The name doesn\'t disappear while typing', codeHasNot('placeholder')]],
    }),
    styled('hard', 'It sticks out', {
      html: '<div class="poster">\n  <h1>Lost socks</h1>\n  <img src="beach.svg" alt="The place where Gerald was seen last">\n</div>', before: '', after: css(WIDE_GOOD),
      starter: page(css(WIDE_BAD), '<div class="poster">\n  <h1>Lost socks</h1>\n  <img src="beach.svg" alt="The place where Gerald was seen last">\n</div>'),
      prompt: 'On your computer, the poster was perfect. On a phone, it is three pages wide. Repair it without a breakpoint:\n\n- `.poster` is **at most** `900px` wide\n- its `h1` is `10vw` large, at least `2rem`, at most `90px`\n- its `img` may still be `500px` wide, but never wider than the poster',
      hint: '`max-width: 100%;` for the picture, `clamp()` for the heading.',
      tests: [['The poster may be narrower', style('.poster', 'max-width', '900px')], ['The heading grows with the page', style('.poster h1', 'font-size', '10vw', 600)], ['It has a floor', style('.poster h1', 'font-size', '2rem', 300)], ['And a ceiling', style('.poster h1', 'font-size', '90px', 1000)], ['The picture has a limit', has('[^{}]*img', 'max-width', '100%')], ['It fits on a phone', fits(PHONE)], ['And on a very small one', fits(280)], ['You didn\'t need a breakpoint', codeHasNot('@media')]],
    }),
    styled('hard', 'Sweets at the end', {
      html: BODY, before: css(C1, C2), after: css(C1, C2, C3, C4),
      prompt: 'The page is finished, so now there may be dessert:\n\n- `.button` is an `inline-block`, padding `12px 24px`, corners `999px`, background `--wool`, text `--back`, weight `700`\n- a link with the focus of the keyboard has an `outline` of `3px solid var(--ink)`, `3px` away\n- with the mouse on it, a sock (`.socks li`) turns by `-2deg`, softly in `0.2s`\n- without the `transition` for people who want less movement\n- on paper, the button is hidden',
      hint: 'You need two `@media`: `(prefers-reduced-motion: reduce)` and `print`.',
      tests: [...on('.button', { 'The link can have a padding': 'display: inline-block', 'It is right': 'padding: 12px 24px', 'It is round': 'border-radius: 999px', 'It is made of wool': 'background-color: var(--wool)', 'Its text can be read': 'color: var(--back)', 'It is bold': 'font-weight: 700' }), ['The focus can be seen', has('[^{}]*:focus-visible', 'outline', '3px\\s+solid\\s+var\\(\\s*--ink')], ['A sock turns', has('\\.socks\\s+li:hover', 'rotate', '-2deg')], ['Softly', style('.socks li', 'transition', 'rotate 0.2s')], ['Who wants calm gets calm', calm('\\.socks\\s+li', 'transition', 'none')], ['Nobody can click on paper', within('print', '\\.button', 'display', 'none')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Ready for the web', {
      prompt: 'So far, your page is only a part. For the web, it needs its frame. Everything you have written goes into the `body`, and the `style` into the `head`:\n\n- `<!doctype html>` in the first line, and the language `en`\n- `charset` `utf-8`\n- the `viewport` for phones: `width=device-width, initial-scale=1`\n- the `title` `The Museum of Lost Socks`\n- a `meta` with the name `description`: `Three socks, no feet. Open from Tuesday to Sunday.`',
      starter: page(css(C1, C2, C3, C4), BODY),
      hint: 'The description stands in the search results: `<meta name="description" content="…">`.',
      solution: whole(css(C1, C2, C3, C4), BODY),
      tests: [['The first line is `<!doctype html>`', codeHas('^\\s*<!doctype html>')], ['The language is `en`', attribute('html', 'lang', 'en')], ['The letters are right', exists('head > meta[charset="utf-8" i]')], ['Phones get their width', codeHas('<meta\\s[^>]*name="viewport"[^>]*width=device-width')], ['The tab has a name', text('head > title', 'The Museum of Lost Socks')], ['A search finds a description', exists('head > meta[name="description"][content="Three socks, no feet. Open from Tuesday to Sunday."]')], ['The styles stand in the head', exists('head > style')], ['The page stands in the body', count('body > header, body > main, body > footer', 3)], ['The socks are still there', count('.socks > li', 3)], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Your own first version', {
      prompt: 'And now without a museum. Write a page about something that you love. What it says and how it looks is up to you. Only the craft is checked:\n\n- a whole page, from `<!doctype html>` with a language to a `title` that you have changed\n- a `header` with exactly one `h1`, a `main` with at least two `section`, each with an `h2`, and a `footer`\n- at least one picture with a text for people who can\'t see it, and one link\n- at least one variable, a `max-width`, and a grid or a flexbox\n- a visible focus (`:focus-visible`)\n- it fits on a phone\n\nTake your time. This is the page you have learned all of it for.',
      starter: whole('body {\n  font: 1.125rem/1.6 system-ui, sans-serif;\n}', '<!-- Your page -->', { head: '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>My project</title>' }),
      hint: 'Pictures you can use: `cat.svg`, `beach.svg`, `mountain.svg`, `cake.svg`, `pizza.svg`, `coffee.svg`, `logo.svg`.',
      solution: whole(sheet(':root{--sea:#0b5c7a} body{margin:0 auto;max-width:800px;padding:20px;font:1.125rem/1.6 system-ui, sans-serif} h1, h2{color:var(--sea)} .days{display:grid;grid-template-columns:repeat(auto-fit, minmax(min(200px, 100%), 1fr));gap:16px} img{max-width:100%} a:focus-visible{outline:3px solid var(--sea)}'), '<header>\n  <h1>A week at the sea</h1>\n</header>\n<main>\n  <section>\n    <h2>Where we were</h2>\n    <img src="beach.svg" alt="A beach with a red umbrella" width="320">\n  </section>\n  <section>\n    <h2>What we did</h2>\n    <div class="days">\n      <p>Monday: nothing.</p>\n      <p>Tuesday: the same, but in the shade.</p>\n    </div>\n  </section>\n</main>\n<footer>\n  <a href="mailto:sea@example.com">Come along next time</a>\n</footer>', { head: '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>A week at the sea</title>' }),
      tests: [['It is a whole page', codeHas('^\\s*<!doctype html>')], ['It has a language', exists('html[lang]:not([lang=""])')], ['The title is yours', codeHasNot('<title>\\s*(My project)?\\s*</title>')], ['There is exactly one `h1`', count('h1', 1)], ['It stands in the header', exists('body header h1:not(:empty)')], ['The main part has at least two sections', exists('main section ~ section')], ['No section is without an `h2`', count('main section:not(:has(h2:not(:empty)))', 0)], ['There is a footer', exists('footer:not(:empty)')], ['There is a picture', exists('img[src][alt]:not([alt=""])')], ['Every picture has an `alt`', count('img:not([alt])', 0)], ['There is a link', exists('a[href]:not([href=""])')], ['There is a variable', codeHas('--[\\w-]+\\s*:[^;]+;[\\s\\S]*var\\(\\s*--')], ['The lines aren\'t endless', codeHas('max-width\\s*:')], ['There is a grid or a flexbox', codeHas('display\\s*:\\s*(inline-)?(grid|flex)')], ['The focus can be seen', codeHas(':focus-visible[^{}]*\\{[^}]*(outline|box-shadow|border|background)')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What comes first?', ['One sentence: for whom is the page, and what do they want?', 'The color of the buttons', 'The animation at the start', 'The name of the file'], 0, 'Everything else follows from it.'),
    mc('Your list for the first version has eleven points. What now?', ['Move most of them to "later"', 'Work at night', 'Start with the hardest', 'Give up'], 0, 'Finished and small beats large and never.'),
    mc('Why should the HTML make sense without CSS?', ['Search engines and screen readers get exactly that', 'CSS is often switched off', 'Then it is shorter', 'CSS can\'t change the order'], 0, 'If it makes sense like this, it makes sense everywhere.'),
    mc('Somebody tries out your page and can\'t find the menu. What do you do?', ['Say nothing, watch, and change the page later', 'Point at it', 'Explain that it is easy', 'Look for somebody else'], 0, 'You can\'t stand next to every visitor.'),
    mc('What is the page called that a server shows first?', ['`index.html`', '`start.html`', '`first.html`', '`page1.html`'], 0, 'If somebody only types in the address, this is the file they get.'),
    mc('What do you check before you put it on the web?', ['Whether everything in it may be public', 'Whether it has more than ten pages', 'Whether it is the most beautiful one', 'Whether all the ideas are in it'], 0, 'Phone numbers, addresses, photos of others: what is once on the web can be copied.'),
    mc('What does this test: use the page only with Tab and Enter?', ['Whether it works without a mouse', 'The speed', 'The colors', 'The spelling'], 0, 'If you get lost, the focus can\'t be seen, or a button isn\'t a real one.'),
    mc('Your page should count its visitors and answer them. What do you learn next?', ['JavaScript', 'More HTML', 'A second font', 'Nothing, CSS can do that'], 0, 'HTML says what it is, CSS how it looks, and JavaScript what it does. The course is here, too.'),
    qShort('Which word follows `<!doctype` in the first line of every page?', 'html', 'It tells the browser that this is a modern page.'),
  ],
})
