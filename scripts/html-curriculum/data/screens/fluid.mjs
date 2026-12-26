// Every screen size: Nothing sticks out. Widths that give way, and what breaks a page on a phone.
import { codeHasNot, column, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'

const BOX = '<div class="box">\n  <h1>Lost umbrellas</h1>\n  <p>We have 214 of them. One is yours.</p>\n</div>'

export default makeTopic({
  id: 'fluid',
  title: 'Nothing sticks out',
  paragraphs: [
    'More than half of all visitors look at a page on a phone. It is about 360 to 430 pixels wide. A computer has 1,000 to 2,500. One page has to look good on all of them.',
    'The first rule is simple: **nothing may be wider than the screen.** If only one thing sticks out, the whole page wobbles from left to right.',
    `The usual culprit is a fixed \`width\`. A \`max-width\` is better: the box is as wide as that at most, and gets narrower when there is less room.\n\n${demo(sheet('.box{max-width:600px;margin:0 auto;background-color:lightblue;padding:16px}'), BOX)}`,
    'With `margin: 0 auto`, the box stands in the middle of a wide screen.',
    'These are the things that stick out most often, and what helps:\n\n| What | What helps |\n| --- | --- |\n| a box with `width: 600px` | `max-width: 600px` |\n| a picture | `max-width: 100%` |\n| a very long word or an address | `overflow-wrap: anywhere` |\n| a `pre` with code, or a wide table | `overflow-x: auto`, so that only this part scrolls |\n| `width: 100%` and a padding | `box-sizing: border-box` |',
    'The page itself never needs `width: 100%`. Blocks are as wide as possible by themselves.',
    `A shorter way to write "nearly the whole width, but at most 600 pixels" is \`min()\`. It takes the **smaller** of two values: \`width: min(600px, 90%)\`.`,
    'Above the page, you can switch between phone and computer. From now on, always look at both.',
  ],
  sandboxCode: page(sheet('.box{max-width:600px;margin:0 auto;background-color:lightblue;padding:16px}'), BOX),
  sandboxSnippets: [
    snippet('It wobbles', page(sheet('.box{width:600px;background-color:lightblue;padding:16px}'), BOX)),
    snippet('Only the code scrolls', page(sheet('pre{overflow-x:auto;background-color:#222;color:white;padding:12px}'), '<p>Push the dark box to the side:</p>\n<pre>umbrella.open(); umbrella.turnInsideOut(); umbrella.fly(\'away\'); umbrella.goodbye();</pre>')),
    snippet('A very long word', page(sheet('h1{overflow-wrap:anywhere}'), '<h1>Pneumonoultramicroscopicsilicovolcanoconiosis</h1>\n<p>A lung disease, and a bad heading.</p>')),
  ],
  readMore: MDN('Learn_web_development/Core/CSS_layout/Responsive_Design', 'MDN: Responsive design'),
  challenges: [
    styled('easy', 'At most, not always', {
      html: BOX, before: sheet('.box{width:600px;background-color:lightblue}'), after: sheet('.box{max-width:600px;background-color:lightblue}'),
      prompt: 'On a phone, this box sticks out. Let it be `600px` wide **at most**.',
      hint: 'One word more in front of `width`.',
      tests: [['It is 600 pixels wide at most', style('.box', 'max-width', '600px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('easy', 'The picture, too', {
      html: '<img src="mountain.svg" alt="Two mountains with snow" width="700">\n<p>The way there takes a day. The way back takes two, because of the view.</p>', before: '', after: sheet('img{max-width:100%}'),
      prompt: 'The picture is `700` pixels wide in the HTML. Write a rule so that no picture is ever wider than its place.',
      hint: '`max-width: 100%;` for `img`.',
      tests: [['Pictures are never wider than their place', has('img', 'max-width', '100%')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('easy', 'In the middle', {
      html: BOX, before: sheet('.box{background-color:lightblue;padding:16px}'), after: sheet('.box{background-color:lightblue;padding:16px;max-width:500px;margin:0 auto}'),
      prompt: 'Let the box be `500px` wide at most, and stand in the middle of a wide screen.',
      hint: '`margin: 0 auto;` shares the space on the left and on the right.',
      tests: [['It is 500 pixels wide at most', style('.box', 'max-width', '500px')], ['It stands in the middle', has('\\.box', 'margin(-inline)?', '[^;]*auto')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'A very long address', {
      html: '<div class="note">\n  <h2>Our website</h2>\n  <p>https://www.umbrella-lost-and-found-and-lost-again.example/umbrellas/black/all-of-them-are-black</p>\n</div>', before: sheet('.note{background-color:khaki;padding:16px}'), after: sheet('.note{background-color:khaki;padding:16px;overflow-wrap:anywhere}'),
      prompt: 'The address has no spaces, so the browser doesn\'t break it, and it runs out of the note. Allow a break **anywhere** if there is no other way.',
      hint: '`overflow-wrap` with the value `anywhere`.',
      tests: [['Long words may break', style('.note p', 'overflow-wrap', 'anywhere')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'Only the code scrolls', {
      html: '<h1>How it works</h1>\n<p>Copy this line, and then don\'t touch anything.</p>\n<pre>if (rain &amp;&amp; !umbrella) { buy(umbrella); } else if (umbrella &amp;&amp; !rain) { lose(umbrella); }</pre>', before: sheet('pre{background-color:#222;color:white;padding:14px}'), after: sheet('pre{background-color:#222;color:white;padding:14px;overflow-x:auto}'),
      prompt: 'Code shouldn\'t break. So let only the `pre` scroll sideways, and not the whole page.',
      hint: '`overflow-x: auto;`',
      tests: [['The code scrolls by itself', style('pre', 'overflow-x', 'auto')], ['It doesn\'t break', style('pre', 'white-space-collapse', 'preserve')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The smaller of two', {
      html: BOX, before: sheet('.box{width:90%;max-width:420px;background-color:lightblue;padding:16px;box-sizing:border-box}'), after: sheet('.box{width:min(420px, 90%);background-color:lightblue;padding:16px;box-sizing:border-box}'),
      prompt: 'The two lines `width` and `max-width` can be one: write the `width` with `min()`, and delete the `max-width`.',
      hint: '`width: min(420px, 90%);`',
      tests: [['The width takes the smaller of two', has('\\.box', 'width', 'min\\(')], ['It is 420 pixels at most', style('.box', 'width', 'min(420px, 90%)')], ['On a phone, 90 percent', style('.box', 'width', '90%', PHONE)], ['The `max-width` is gone', codeHasNot('max-width')]],
    }),
    styled('hard', 'Five culprits', {
      html: '<header>\n  <h1>UmbrellaLostAndFoundOffice</h1>\n</header>\n<main>\n  <img src="beach.svg" alt="A beach with an umbrella" width="500">\n  <p>This one is waiting for you.</p>\n  <input type="text" aria-label="Your name">\n  <pre>open 9:00 - 9:05, closed 9:05 - 17:00, or the other way round</pre>\n</main>', before: sheet('header{width:640px;background-color:teal;color:white} main{padding:16px} input{width:100%;padding:12px} pre{background-color:whitesmoke;padding:12px}'), after: sheet('header{background-color:teal;color:white} h1{overflow-wrap:anywhere} main{padding:16px} img{max-width:100%} input{width:100%;padding:12px;box-sizing:border-box} pre{background-color:whitesmoke;padding:12px;overflow-x:auto}'),
      prompt: 'Five things stick out on a phone. Find them all:\n\n- the `header` has a fixed width that it doesn\'t need\n- the name in the `h1` is one long word, so it may break anywhere\n- the picture is never wider than its place\n- the padding of the `input` counts as part of its width\n- the `pre` scrolls by itself',
      hint: 'All five answers stand in the table of the lesson.',
      tests: [['It fits on a phone', fits(PHONE)], ['The header has no fixed width', codeHasNot('640px')], ['The name may break', style('h1', 'overflow-wrap', 'anywhere')], ['Pictures are never wider than their place', has('img', 'max-width', '100%')], ['The padding counts as part of the width', style('input', 'box-sizing', 'border-box')], ['The code scrolls by itself', style('pre', 'overflow-x', 'auto')]],
    }),
    styled('hard', 'A column for reading', {
      html: '<article>\n  <h1>In praise of puddles</h1>\n  <p>A puddle is a lake that is easy to please. It needs no mountains and no boats. A little rain and a bad road are enough, and it is there.</p>\n  <p>Tomorrow it will be gone, without saying goodbye. That is the only thing one can hold against it.</p>\n</article>', after: sheet('body{margin:0} article{max-width:60ch;margin:0 auto;padding:20px;line-height:1.6} h1{overflow-wrap:anywhere}'),
      prompt: 'Make it easy to read on every screen:\n\n- the page has no margin\n- the `article` is at most `60ch` wide, that is about 60 letters, and stands in the middle\n- it has a padding of `20px`, and a `line-height` of `1.6`\n- the `h1` may break anywhere if needed',
      hint: 'All of it works without any `@media`.',
      tests: [['The page has no margin', style('body', 'margin', '0px')], ...on('article', { 'It is 60 letters wide at most': 'max-width: 60ch', 'It has a padding': 'padding: 20px', 'The lines have air': 'line-height: 1.6' }), ['It stands in the middle', has('article', 'margin(-inline)?', '[^;]*auto')], ['The heading may break', style('h1', 'overflow-wrap', 'anywhere')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'The found office', {
      prompt: 'Write a page that fits everywhere, without any `@media`:\n\n- a `header` with an `h1`\n- a `main` with two `section`. Each has an `h2`, a picture with an `alt` and `width="600"`, and a `p`\n- the page has no margin. The `header` is `midnightblue` with `white` text and a padding of `20px`\n- `main` is `min(700px, 92%)` wide and stands in the middle\n- pictures are never wider than their place, and their height follows (`height: auto`)\n- the paragraphs may break anywhere',
      starter: page('', ''),
      hint: '`margin: 0 auto;` for `main`.',
      solution: page(sheet('body{margin:0} header{background-color:midnightblue;color:white;padding:20px} main{width:min(700px, 92%);margin:0 auto} img{max-width:100%;height:auto} p{overflow-wrap:anywhere}'), '<header>\n  <h1>The found office</h1>\n</header>\n<main>\n  <section>\n    <h2>Found today</h2>\n    <img src="beach.svg" alt="A beach with an umbrella" width="600">\n    <p>One umbrella, with a beach.</p>\n  </section>\n  <section>\n    <h2>Found yesterday</h2>\n    <img src="cat.svg" alt="A gray cat" width="600">\n    <p>One cat. She says that she wasn\'t lost.</p>\n  </section>\n</main>'),
      tests: [['There is a header with a heading', exists('header > h1')], ['There are two parts', count('main > section > h2', 2)], ['Each has a picture and a text', count('main > section > img[alt]:not([alt=""])[width="600"] + p', 2)], ['The page has no margin', style('body', 'margin', '0px')], ...on('header', { 'The header is dark': 'background-color: midnightblue', 'Its text is white': 'color: white', 'It has a padding': 'padding: 20px' }), ['The middle is 700 pixels wide at most', style('main', 'width', 'min(700px, 92%)')], ['On a phone, 92 percent', style('main', 'width', '92%', PHONE)], ['It stands in the middle', has('main', 'margin(-inline)?', '[^;]*auto')], ['Pictures are never wider than their place', has('img', 'max-width', '100%')], ['Their height follows', has('img', 'height', 'auto')], ['Long words may break', style('main p', 'overflow-wrap', 'anywhere')], ['The parts stand below each other', column('main > section')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'Rescue the old page', {
      html: '<div class="page">\n  <div class="menu"><a href="a.html">Start</a> <a href="b.html">Prices</a> <a href="c.html">Way here</a></div>\n  <h1>Grandpa\'s radio repair</h1>\n  <img src="coffee.svg" alt="A cup of coffee" width="900">\n  <p class="offer">Every second radio plays only one station. That is the good one.</p>\n  <div class="phone">Call us: 0800-RADIO-RADIO-RADIO-RADIO-RADIO-RADIO</div>\n</div>', before: sheet('.page{width:960px;margin:0 auto} .menu{width:960px;background-color:sienna;padding:10px} .menu a{color:white;margin-right:40px} img{width:900px} .offer{width:800px;margin-left:80px} .phone{white-space:nowrap;background-color:wheat;padding:12px}'), after: sheet('.page{max-width:960px;margin:0 auto} .menu{background-color:sienna;padding:10px} .menu a{color:white;margin-right:40px} img{max-width:100%} .offer{max-width:800px} .phone{overflow-wrap:anywhere;background-color:wheat;padding:12px}'),
      prompt: 'This page is from 2005, when all screens were 1,000 pixels wide. Rescue it:\n\n- `.page` is at most `960px` wide\n- `.menu` needs no width\n- the picture is never wider than its place\n- `.offer` is at most `800px` wide, without the margin on the left\n- `.phone` may break anywhere, and the `nowrap` goes away',
      hint: 'A `max-width` alone isn\'t enough as long as another line keeps the text together.',
      tests: [['It fits on a phone', fits(PHONE)], ['The page is 960 pixels wide at most', style('.page', 'max-width', '960px')], ['It still stands in the middle', has('\\.page', 'margin', '0 auto')], ['Nothing has a fixed width any more', codeHasNot('[\\s;{]width\\s*:\\s*\\d+px')], ['The picture is never wider than its place', has('img', 'max-width', '100%')], ...on('.offer', { 'The offer is 800 pixels wide at most': 'max-width: 800px', 'Its margin is gone': 'margin-left: 0px' }), ...on('.phone', { 'The number may break': 'overflow-wrap: anywhere', 'Nothing keeps it together': 'white-space: normal' })],
    }),
  ],
  questions: [
    mc('What happens on a phone if one element is 600 pixels wide?', ['The whole page can be pushed to the side', 'The phone turns around', 'The element disappears', 'Only this element gets smaller'], 0, 'One thing that sticks out is enough.'),
    mc('What is the difference between `width: 600px` and `max-width: 600px`?', ['With `max-width`, the box gets narrower if there is less room', 'There is none', '`max-width` is always wider', '`width` works only for pictures'], 0, 'At most 600, and not always 600.', shows(page(sheet('div{max-width:600px}'), '<div>a</div>'), fits(PHONE))),
    mc('Which rule should stand on nearly every page?', ['`img { max-width: 100%; }`', '`img { width: 600px; }`', '`body { width: 960px; }`', '`p { white-space: nowrap; }`'], 0, 'So no picture is wider than its place.'),
    mc('A line of code must not break. What do you do on a phone?', ['Let the `pre` scroll sideways by itself', 'Let the whole page scroll sideways', 'Write shorter code', 'Hide it'], 0, 'With `overflow-x: auto`.'),
    mc('The place is 300 pixels wide. How wide is a box with `width: min(500px, 50%)`?', ['150 pixels', '500 pixels', '300 pixels', '250 pixels'], 0, 'Half of 300 is 150, and that is the smaller one.', shows(page(sheet('div{width:300px} p{width:min(500px, 50%)}'), '<div><p>a</p></div>'), style('p', 'width', '150px'))),
    mc('What does `overflow-wrap: anywhere` do?', ['It breaks a word that is too long', 'It breaks every word', 'It hides long words', 'It wraps a box around the text'], 0, 'Only if there is no better place for a break.'),
    mc('An `input` has `width: 100%` and a padding, and sticks out. What helps?', ['`box-sizing: border-box`', '`width: 110%`', '`overflow: visible`', '`display: inline`'], 0, 'Then the padding counts as part of the width.'),
    mc('Does a `div` need `width: 100%` to be as wide as the page?', ['No, blocks are that by themselves', 'Yes, always', 'Only on phones', 'Only without text'], 0, 'With a margin, `width: 100%` would even stick out.'),
    qShort('Which property lets a box be as wide as a certain size, but not wider?', 'max-width', 'The most important word for small screens.'),
  ],
})
