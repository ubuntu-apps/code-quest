// First steps: The whole page. doctype, html, head, title, meta and body.
import { attribute, code, codeHas, codeHasNot, count, makeTopic, mc, MDN, qShort, shows, snippet, task, text } from '../_builders.mjs'

const whole = ({ lang = ' lang="en"', head = '', body = '' }) => {
  const lines = (part) => part.split('\n').filter(Boolean).map((line) => `  ${line}`).join('\n')
  return `<!doctype html>\n<html${lang}>\n<head>\n${head ? `${lines(head)}\n` : ''}</head>\n<body>\n${body ? `${lines(body)}\n` : ''}</body>\n</html>`
}
const CHARSET = '<meta charset="utf-8">'
const VIEWPORT = '<meta name="viewport" content="width=device-width, initial-scale=1">'

export default makeTopic({
  id: 'whole_page',
  title: 'The whole page',
  paragraphs: [
    'So far you have written only what people see. A real page on the web has a frame around that, and it is almost the same on every website:',
    code(...whole({ head: `${CHARSET}\n${VIEWPORT}\n<title>Corner Bakery</title>`, body: '<h1>Welcome!</h1>\n<p>We open at 6.</p>' }).split('\n')),
    '`<!doctype html>` stands in the first line. It tells the browser that this is a modern page. It isn\'t an element, so nothing closes it.',
    '`html` holds everything. `lang="en"` says that the text is in English. A screen reader needs this to pronounce it well, and a browser to offer a translation.',
    '`head` is for the browser. Nothing in it is shown on the page itself:',
    '- `title` is the name in the browser\'s tab, in bookmarks and in search results\n- `<meta charset="utf-8">` makes sure that signs such as é, ß and 🙂 look right\n- the line with `viewport` tells a phone to use its real width. Without it, the page looks tiny',
    '`body` is for people. Everything that you have learned so far belongs here.',
    'Nobody knows the `viewport` line by heart. Copy it from your last page, as everyone does. In this app you can leave the frame out: the browser fills in what is missing. For a page of your own, write it.',
  ],
  sandboxCode: whole({ head: `${CHARSET}\n${VIEWPORT}\n<title>My page</title>`, body: '<h1>Hello!</h1>\n<p>Everything in the body is shown.</p>' }),
  sandboxSnippets: [
    snippet('The shortest frame', '<!doctype html>\n<html lang="en">\n<head>\n  <title>Short</title>\n</head>\n<body>\n  <p>Enough for a start.</p>\n</body>\n</html>'),
    snippet('In Spanish', '<!doctype html>\n<html lang="es">\n<head>\n  <meta charset="utf-8">\n  <title>Panadería</title>\n</head>\n<body>\n  <h1>¡Buenos días!</h1>\n</body>\n</html>'),
  ],
  readMore: MDN('Learn_web_development/Core/Structuring_content/Webpage_metadata', 'MDN: What is in the head?'),
  challenges: [
    task('easy', 'A name for the tab', {
      prompt: 'Give this page the title `Bike shop`.',
      starter: whole({ body: '<h1>We repair bikes</h1>' }),
      hint: 'Write `<title>…</title>` between `<head>` and `</head>`.',
      solution: whole({ head: '<title>Bike shop</title>', body: '<h1>We repair bikes</h1>' }),
      tests: [['The title is `Bike shop`', text('title', 'Bike shop')], ['It is in the head', codeHas('<head>[\\s\\S]*<title>[\\s\\S]*</head>')], ['The heading is still there', text('body h1', 'We repair bikes')]],
    }),
    task('easy', 'Which language?', {
      prompt: 'This page is in French, and its code is `fr`. Tell the browser.',
      starter: whole({ lang: '', head: '<title>Le chat</title>', body: '<h1>Le chat</h1>\n<p>Il dort.</p>' }),
      hint: 'The attribute `lang` belongs in the opening tag of `html`.',
      solution: whole({ lang: ' lang="fr"', head: '<title>Le chat</title>', body: '<h1>Le chat</h1>\n<p>Il dort.</p>' }),
      tests: [['The language is `fr`', attribute('html', 'lang', 'fr')], ['The text is still there', text('p', 'Il dort.')]],
    }),
    task('easy', 'For people', {
      prompt: 'The head is ready, but the page is empty. Add the main heading `Lost and found` and the paragraph `Ask at the front desk.` in the right place.',
      starter: whole({ head: '<title>Lost and found</title>' }),
      hint: 'What people see stands between `<body>` and `</body>`.',
      solution: whole({ head: '<title>Lost and found</title>', body: '<h1>Lost and found</h1>\n<p>Ask at the front desk.</p>' }),
      tests: [['The heading is `Lost and found`', text('h1', 'Lost and found')], ['The paragraph is right', text('p', 'Ask at the front desk.')], ['Both are written in the body', codeHas('<body>[\\s\\S]*<h1>[\\s\\S]*<p>[\\s\\S]*</body>')]],
    }),
    task('medium', 'Every sign', {
      prompt: 'Add the line that makes sure that é and ß look right on every computer. It should be the **first** line in the head.',
      starter: whole({ head: '<title>Café Groß</title>', body: '<h1>Café Groß</h1>' }),
      hint: 'It is a `meta` element with the attribute `charset="utf-8"`, and it stands alone.',
      solution: whole({ head: `${CHARSET}\n<title>Café Groß</title>`, body: '<h1>Café Groß</h1>' }),
      tests: [['The line is there', attribute('meta', 'charset', 'utf-8')], ['It is the first line in the head', codeHas('<head>\\s*<meta\\s+charset')], ['The title is still there', text('title', 'Café Groß')]],
    }),
    task('medium', 'Tiny on a phone', {
      prompt: 'On a phone, all the letters of this page are tiny. Add the line that is missing.',
      starter: whole({ head: `${CHARSET}\n<title>Bus times</title>`, body: '<h1>Bus times</h1>\n<p>Every ten minutes.</p>' }),
      hint: 'Look for the word `viewport` in the lesson, and copy the whole line into the head.',
      solution: whole({ head: `${CHARSET}\n${VIEWPORT}\n<title>Bus times</title>`, body: '<h1>Bus times</h1>\n<p>Every ten minutes.</p>' }),
      tests: [['There is a `viewport` line', count('meta[name="viewport"]', 1)], ['It uses the real width of the phone', attribute('meta[name="viewport"]', 'content', 'width=device-width, initial-scale=1')], ['It is in the head', codeHas('<head>[\\s\\S]*viewport[\\s\\S]*</head>')]],
    }),
    task('medium', 'Title and heading', {
      prompt: 'The title and the main heading can be different. In the tab, the page is called `Menu | Corner Bakery`, but its heading is `What we bake`. Write both.',
      starter: whole({ head: CHARSET, body: '<p>Bread, rolls and plum cake.</p>' }),
      hint: 'The `title` goes into the head, and the `h1` into the body, above the paragraph.',
      solution: whole({ head: `${CHARSET}\n<title>Menu | Corner Bakery</title>`, body: '<h1>What we bake</h1>\n<p>Bread, rolls and plum cake.</p>' }),
      tests: [['The title is `Menu | Corner Bakery`', text('title', 'Menu | Corner Bakery')], ['The heading is `What we bake`', text('h1', 'What we bake')], ['The title is in the head', codeHas('<head>[\\s\\S]*<title>[\\s\\S]*</head>')], ['The heading is in the body', codeHas('<body>\\s*<h1>')]],
    }),
    task('hard', 'In the wrong room', {
      prompt: 'Two elements ended up in the wrong part of the page. Move each to where it belongs.',
      starter: whole({ head: `${CHARSET}\n<h1>The old mill</h1>`, body: '<title>The old mill</title>\n<p>Built in 1786.</p>' }),
      hint: 'What is shown in the tab belongs in the head. What people read on the page belongs in the body.',
      solution: whole({ head: `${CHARSET}\n<title>The old mill</title>`, body: '<h1>The old mill</h1>\n<p>Built in 1786.</p>' }),
      tests: [['The title is in the head', codeHas('<head>[\\s\\S]*<title>[\\s\\S]*</title>[\\s\\S]*</head>')], ['The heading is in the body', codeHas('<body>[\\s\\S]*<h1>[\\s\\S]*</body>')], ['There is only one title', count('title', 1)], ['There is only one heading', count('h1', 1)], ['The paragraph is still there', text('p', 'Built in 1786.')]],
    }),
    task('hard', 'For the search', {
      prompt: 'Search engines often show one or two sentences below the title of a page. They can come from this line in the head:\n\n`<meta name="description" content="…">`\n\nAdd it, with the text `Fresh bread in Green Hill, every day from 6.`',
      starter: whole({ head: `${CHARSET}\n<title>Corner Bakery</title>`, body: '<h1>Corner Bakery</h1>' }),
      hint: 'Only the three dots change: the sentence stands between the quotes of `content`.',
      solution: whole({ head: `${CHARSET}\n<title>Corner Bakery</title>\n<meta name="description" content="Fresh bread in Green Hill, every day from 6.">`, body: '<h1>Corner Bakery</h1>' }),
      tests: [['There is a description', count('meta[name="description"]', 1)], ['Its text is right', attribute('meta[name="description"]', 'content', 'Fresh bread in Green Hill, every day from 6.')], ['It is in the head', codeHas('<head>[\\s\\S]*description[\\s\\S]*</head>')], ['The title is still there', text('title', 'Corner Bakery')]],
    }),
    task('expert', 'Put the frame together', {
      prompt: 'These lines are all correct, but they are in the wrong order. Sort them, so that they make a whole page.',
      starter: '</html>\n<body>\n<title>Piano lessons</title>\n<html lang="en">\n</head>\n<h1>Learn the piano</h1>\n<head>\n<!doctype html>\n</body>',
      hint: 'The first line is `<!doctype html>`. Then `html` opens, and it closes in the very last line. The head comes before the body.',
      solution: '<!doctype html>\n<html lang="en">\n<head>\n<title>Piano lessons</title>\n</head>\n<body>\n<h1>Learn the piano</h1>\n</body>\n</html>',
      tests: [['The first line is `<!doctype html>`', codeHas('^\\s*<!doctype html>')], ['`html` holds everything', codeHas('<html[^>]*>\\s*<head>[\\s\\S]*</body>\\s*</html>\\s*$')], ['The title is in the head', codeHas('<head>\\s*<title>Piano lessons</title>\\s*</head>')], ['The heading is in the body', codeHas('<body>\\s*<h1>Learn the piano</h1>\\s*</body>')], ['The language is still `en`', attribute('html', 'lang', 'en')]],
    }),
    task('expert', 'From the first line', {
      prompt: 'Write a whole page, from the first line to the last:\n\n- the language is English\n- the head has the `charset` line, the `viewport` line and the title `Swim club`\n- the body has the main heading `Jump in!` and the paragraph `We meet on Thursdays.`',
      hint: 'Start with the frame: doctype, `html`, `head` and `body`, each with its closing tag. Fill it in after that.',
      solution: whole({ head: `${CHARSET}\n${VIEWPORT}\n<title>Swim club</title>`, body: '<h1>Jump in!</h1>\n<p>We meet on Thursdays.</p>' }),
      tests: [['The first line is `<!doctype html>`', codeHas('^\\s*<!doctype html>')], ['The language is `en`', attribute('html', 'lang', 'en')], ['The `charset` line is there', attribute('meta[charset]', 'charset', 'utf-8')], ['The `viewport` line is right', attribute('meta[name="viewport"]', 'content', 'width=device-width, initial-scale=1')], ['The title is `Swim club`', text('title', 'Swim club')], ['All of this is in the head', codeHas('<head>[\\s\\S]*<title>[\\s\\S]*</head>\\s*<body>')], ['No `meta` is in the body', codeHasNot('<body>[\\s\\S]*<meta')], ['The heading is `Jump in!`', text('h1', 'Jump in!')], ['The paragraph is right', text('p', 'We meet on Thursdays.')], ['The page ends with `</html>`', codeHas('</body>\\s*</html>\\s*$')]],
    }),
  ],
  questions: [
    mc('Where do you see the `title` of a page?', ['In the browser\'s tab', 'Above the first paragraph', 'At the bottom of the page', 'Nowhere'], 0, 'Bookmarks and search results show it, too.'),
    mc('What belongs in the `body`?', ['Everything people see on the page', 'Only the title', 'Only the `meta` lines', 'The first line of the file'], 0, 'The head is for the browser, the body for people.'),
    mc('What does `lang="en"` tell the browser?', ['The text is in English', 'The page is from England', 'The page has ended', 'The letters are large'], 0, 'A screen reader then uses the right pronunciation.', shows('<html lang="en"><p>a</p></html>', attribute('html', 'lang', 'en'))),
    mc('What is missing if a page looks tiny on a phone?', ['The `viewport` line', 'The `title`', 'The `lang` attribute', 'A second heading'], 0, 'Without it, the phone pretends to have a wide screen and then shrinks everything.'),
    mc('What is `<!doctype html>`?', ['A note that this is a modern page', 'An element that has to be closed', 'A comment for people', 'The title of the page'], 0, 'It stands in the first line, and nothing closes it.'),
    mc('Which element holds both `head` and `body`?', ['`html`', '`title`', '`meta`', '`main`'], 0, 'It opens after the doctype and closes in the last line.', shows('<html><head></head><body></body></html>', count('html > head, html > body', 2))),
    mc('Is a `<meta>` line shown on the page?', ['No, it is only for the browser', 'Yes, at the top', 'Yes, but only on a phone', 'Yes, in small letters'], 0, 'Nothing in the head is shown on the page itself.'),
    mc('`<meta charset="utf-8">` is missing. What can go wrong?', ['Signs such as é can look wrong', 'The links stop working', 'The page loses its title', 'The pictures get smaller'], 0, 'The browser would have to guess how the letters are stored.'),
    qShort('In which part of the page does the `title` belong? Write only the element\'s name.', 'head', 'Between `<head>` and `</head>`.'),
  ],
})
