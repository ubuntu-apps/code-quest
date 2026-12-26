// Parts of a page: A page for everyone. Good alt texts, names for icons, hidden words, language, buttons and the keyboard.
import { attribute, code, codeHas, codeHasNot, count, exists, makeTopic, mc, MDN, page, qShort, shows, snippet, style, task, text } from '../_builders.mjs'

const ONLY = '.only-read {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip-path: inset(50%);\n  white-space: nowrap;\n}'

export default makeTopic({
  id: 'everyone',
  title: 'A page for everyone',
  paragraphs: [
    'Some people hear your page, because they can\'t see it. Some use only the keyboard, because their hands shake. And some just sit in the sun with a dark phone. If you use the right elements, most of the work is already done. Here is the rest.',
    '**Pictures.** The `alt` says what the picture tells. "Picture of" is not needed, because a screen reader says that anyway. If a picture is only decoration, it gets an **empty** `alt=""`, and is skipped. But leave the attribute out, and some screen readers read the file name aloud!',
    `**A sign instead of words.** A button that shows only an x has no name that makes sense. Give it one with \`aria-label\`:\n\n${code('<button aria-label="Close">x</button>')}`,
    'A sign that only decorates is hidden from the ears with `aria-hidden="true"`. You know it from the plus in the questions.',
    '**Buttons and links.** A link leads somewhere, a button does something. Both can be reached with the Tab key. A `div` that looks like a button can\'t, so never build one.',
    '**The keyboard needs a light.** The line around a chosen link or button is called the focus. Never delete it with `outline: none` without putting something better in its place: `:focus-visible { outline: 3px solid orange; }`.',
    '**Another language.** `lang` works on any element. In `<span lang="fr">Bonjour</span>`, the voice speaks French.',
    'Two more things you already know: enough contrast, and never color alone. "The red fields are wrong" helps nobody who can\'t see red.',
  ],
  sandboxCode: page('button:focus-visible, a:focus-visible {\n  outline: 3px solid orange;\n  outline-offset: 2px;\n}', '<p>Click on this text, and then press the Tab key a few times.</p>\n<p><a href="#">A link</a></p>\n<p><button>A button</button></p>\n<p><button aria-label="Like">♥</button></p>\n<div>I look bored, because the keyboard never visits me.</div>'),
  sandboxSnippets: [
    snippet('Three kinds of alt', '<img src="cake.svg" alt="A pink cake with one candle" width="100">\n<p>What it shows</p>\n<img src="mountain.svg" alt="" width="100">\n<p>Only decoration</p>\n<a href="index.html"><img src="logo.svg" alt="To the home page" width="60"></a>\n<p>Where the link goes</p>'),
    snippet('Words for the ears only', page(ONLY, '<p>★★★★☆ <span class="only-read">Four of five stars</span></p>\n<p>There are more words here than you see.</p>')),
    snippet('Color alone, and better', page('.bad {\n  color: red;\n}\n\n.good {\n  color: darkred;\n  font-weight: bold;\n}', '<p class="bad">Email</p>\n<p class="good">Email: the @ is missing</p>')),
  ],
  readMore: MDN('Learn_web_development/Core/Accessibility/HTML', 'MDN: HTML and accessibility'),
  challenges: [
    task('easy', 'What does the button do?', {
      prompt: 'People see a heart. People who listen hear only "black heart suit". Give the button the name `Add to favorites`, without changing what you see.',
      starter: '<h1>Red boots</h1>\n<button>♥</button>',
      hint: 'The attribute is `aria-label`.',
      solution: '<h1>Red boots</h1>\n<button aria-label="Add to favorites">♥</button>',
      tests: [['The button has a name', attribute('button', 'aria-label', 'Add to favorites')], ['It still shows the heart', text('button', '♥')]],
    }),
    task('easy', 'Only decoration', {
      prompt: 'The mountains here are just nice to look at, and say nothing new. Let screen readers skip the picture. The attribute has to stay, but its text goes away.',
      starter: '<h1>Contact</h1>\n<img src="mountain.svg" alt="Picture of some mountains in blue and gray, with snow, and a sky">\n<p>Write to us at any time.</p>',
      hint: 'Two quotes with nothing between them.',
      solution: '<h1>Contact</h1>\n<img src="mountain.svg" alt="">\n<p>Write to us at any time.</p>',
      tests: [['The picture is skipped', attribute('img', 'alt', '')], ['It is still on the page', count('img', 1)]],
    }),
    task('easy', 'In another language', {
      prompt: 'The voice reads the Spanish greeting as if it were English, and that sounds terrible. Put `Hola, amigos` into a `span` that says it is Spanish (`es`).',
      starter: '<p>Every morning she shouts Hola, amigos over the fence.</p>',
      hint: 'The attribute is `lang`.',
      solution: '<p>Every morning she shouts <span lang="es">Hola, amigos</span> over the fence.</p>',
      tests: [['The greeting is Spanish', text('span[lang="es"]', 'Hola, amigos')], ['The sentence is the same', text('p', 'Every morning she shouts Hola, amigos over the fence.')]],
    }),
    task('medium', 'A real button', {
      prompt: 'This `div` only looks like a button. The keyboard can\'t reach it. Turn it into a real one that looks the same. Real buttons bring a border and a font of their own, so set `border: 0` and `font: inherit` as well.',
      starter: page('.button {\n  display: inline-block;\n  background-color: darkgreen;\n  color: white;\n  padding: 12px 20px;\n  border-radius: 8px;\n}', '<h1>Join the choir</h1>\n<div class="button">I can sing</div>'),
      hint: 'The class can stay: `<button class="button">`.',
      solution: page('.button {\n  display: inline-block;\n  background-color: darkgreen;\n  color: white;\n  padding: 12px 20px;\n  border-radius: 8px;\n  border: 0;\n  font: inherit;\n}', '<h1>Join the choir</h1>\n<button class="button">I can sing</button>'),
      tests: [['It is a real button', text('button', 'I can sing')], ['There is no `div`', count('div', 0)], ['It is still green', style('button', 'background-color', 'darkgreen')], ['Its padding is the same', style('button', 'padding', '12px 20px')], ['It has no border', style('button', 'border-top-width', '0px')], ['It has the font of the page', style('button', 'font-size', '16px')]],
    }),
    task('medium', 'Who switched off the light?', {
      prompt: 'Somebody found the line around the chosen link ugly and deleted it. Now nobody with a keyboard knows where they are. Replace the rule: with `:focus-visible`, links get an outline of `3px solid orange` that is `3px` away (`outline-offset`).',
      starter: page('a:focus {\n  outline: none;\n}\n\na {\n  color: navy;\n}', '<p><a href="index.html">Home</a></p>\n<p><a href="cheese.html">Cheese</a></p>'),
      hint: 'The first rule goes away completely.',
      solution: page('a:focus-visible {\n  outline: 3px solid orange;\n  outline-offset: 3px;\n}\n\na {\n  color: navy;\n}', '<p><a href="index.html">Home</a></p>\n<p><a href="cheese.html">Cheese</a></p>'),
      tests: [['The old rule is gone', codeHasNot('outline\\s*:\\s*(none|0)\\s*[;}]')], ['The keyboard has its light', codeHas('a:focus-visible\\s*\\{[^}]*outline\\s*:[^;}]*3px[^;}]*orange')], ['There is space around it', codeHas(':focus-visible\\s*\\{[^}]*outline-offset\\s*:\\s*3px')], ['The links are still navy', style('a', 'color', 'navy')]],
    }),
    task('medium', 'Good words for pictures', {
      prompt: 'Correct the three `alt` texts:\n\n- the logo is a link, so its `alt` says where it leads: `Home page`\n- the cat is what the page is about: `Our cat Olga, gray, with green eyes`\n- the coffee is only decoration',
      starter: '<a href="index.html"><img src="logo.svg" alt="logo"></a>\n<h1>Olga is missing</h1>\n<img src="cat.svg" alt="IMG_2044">\n<p>She answers to the sound of a fridge.</p>\n<img src="coffee.svg" alt="coffee">',
      hint: 'Decoration gets `alt=""`.',
      solution: '<a href="index.html"><img src="logo.svg" alt="Home page"></a>\n<h1>Olga is missing</h1>\n<img src="cat.svg" alt="Our cat Olga, gray, with green eyes">\n<p>She answers to the sound of a fridge.</p>\n<img src="coffee.svg" alt="">',
      tests: [['The logo says where it leads', attribute('a > img', 'alt', 'Home page')], ['The cat is described', attribute('h1 + img', 'alt', 'Our cat Olga, gray, with green eyes')], ['The coffee is skipped', attribute('p + img', 'alt', '')], ['All three pictures are there', count('img', 3)]],
    }),
    task('hard', 'Words for the ears only', {
      prompt: 'Stars are easy to see, but strange to hear. Put the stars into a `span` with `aria-hidden="true"`, and after it a second `span` with the class `only-read` and the text `Three of five stars`.\n\nThen write the rule for `.only-read`. It is a well-known trick that everybody copies, so here it is: `absolute`, `1px` wide and high, `overflow` is `hidden`, `clip-path: inset(50%)`, and `white-space: nowrap`.',
      starter: page('', '<h1>Hotel Damp</h1>\n<p>★★★☆☆</p>'),
      hint: 'Both `span` elements stand in the paragraph. The rule has six lines.',
      solution: page(ONLY, '<h1>Hotel Damp</h1>\n<p><span aria-hidden="true">★★★☆☆</span> <span class="only-read">Three of five stars</span></p>'),
      tests: [['The ears skip the stars', text('p > span[aria-hidden="true"]', '★★★☆☆')], ['They get words instead', text('p > span.only-read', 'Three of five stars')], ['The words take no room', style('.only-read', 'position', 'absolute')], ['They are 1 pixel wide', style('.only-read', 'width', '1px')], ['And 1 pixel high', style('.only-read', 'height', '1px')], ['The rest is cut off', codeHas('\\.only-read\\s*\\{[^}]*overflow\\s*:\\s*(hidden|clip)')], ['Even that pixel is gone', style('.only-read', 'clip-path', 'inset(50%)')], ['The words stay in one line', style('.only-read', 'white-space', 'nowrap')], ['They aren\'t switched off', codeHasNot('display\\s*:\\s*none|visibility\\s*:\\s*hidden')]],
    }),
    task('hard', 'Not color alone', {
      prompt: 'The list says with colors only which rooms are free. Say it with words, too:\n\n- in each `li`, add a `strong` after the name: `free` for the green ones, `taken` for the red one\n- the colors are too bright to read. Make the green `darkgreen`, and the red `darkred`\n- the room that is taken is also crossed out, but only its name. For that, put the name into a `span`',
      starter: page('.free {\n  color: lime;\n}\n\n.taken {\n  color: red;\n}', '<ul>\n  <li class="free">Room 1</li>\n  <li class="taken">Room 2</li>\n  <li class="free">Room 3</li>\n</ul>'),
      hint: 'The second item becomes `<span>Room 2</span> <strong>taken</strong>`, and the rule is for `.taken span`.',
      solution: page('.free {\n  color: darkgreen;\n}\n\n.taken {\n  color: darkred;\n}\n\n.taken span {\n  text-decoration: line-through;\n}', '<ul>\n  <li class="free">Room 1 <strong>free</strong></li>\n  <li class="taken"><span>Room 2</span> <strong>taken</strong></li>\n  <li class="free">Room 3 <strong>free</strong></li>\n</ul>'),
      tests: [['Room 1 is free', text('li:nth-child(1)', 'Room 1 free')], ['Room 2 is taken', text('li:nth-child(2)', 'Room 2 taken')], ['Room 3 is free', text('li:nth-child(3)', 'Room 3 free')], ['The words are important', count('li > strong', 3)], ['The green can be read', style('.free', 'color', 'darkgreen')], ['The red, too', style('.taken', 'color', 'darkred')], ['The name is crossed out', style('.taken span', 'text-decoration-line', 'line-through')], ['Only the name is in the `span`', text('.taken > span', 'Room 2')]],
    }),
    task('expert', 'Listen to this page', {
      prompt: 'This page looks fine, but sounds awful. Repair it, so that it says what it shows:\n\n- the big text at the top is the heading of the page\n- the menu is a `nav` with a list of the two links\n- the picture of the beach is described: `Our beach with a red umbrella`\n- the magnifying glass is a real `button` with the name `Search`\n- the text about the water stands in `main`, with the heading and the picture. The `nav` and the button stay outside, in a `header`',
      starter: '<div>\n  <a href="index.html">Home</a>\n  <a href="swim.html">Swimming</a>\n</div>\n<div>🔍</div>\n<div style="font-size: 32px">Swimming</div>\n<img src="beach.svg">\n<div>The water is 17 degrees. The brave say it is warm.</div>',
      hint: 'Start with the empty parts: `<header>` with `nav` and `button`, and `<main>` with `h1`, `img` and `p`.',
      solution: '<header>\n  <nav>\n    <ul>\n      <li><a href="index.html">Home</a></li>\n      <li><a href="swim.html">Swimming</a></li>\n    </ul>\n  </nav>\n  <button aria-label="Search">🔍</button>\n</header>\n<main>\n  <h1>Swimming</h1>\n  <img src="beach.svg" alt="Our beach with a red umbrella">\n  <p>The water is 17 degrees. The brave say it is warm.</p>\n</main>',
      tests: [['The menu is a list in a `nav`', count('header > nav > ul > li > a', 2)], ['The first link is right', text('li:first-child > a[href="index.html"]', 'Home')], ['The second, too', text('li:last-child > a[href="swim.html"]', 'Swimming')], ['The search is a button', text('header > button', '🔍')], ['It has a name', attribute('button', 'aria-label', 'Search')], ['The page has a heading', text('main > h1', 'Swimming')], ['The picture is described', attribute('main > img', 'alt', 'Our beach with a red umbrella')], ['The text is a paragraph', text('main > p', 'The water is 17 degrees. The brave say it is warm.')], ['There is no `div` anymore', count('div', 0)]],
    }),
    task('expert', 'Three buttons for everyone', {
      prompt: 'Build a row of three buttons for a music app: `⏮`, `▶` and `⏭`, with the names `Back`, `Play` and `Next`:\n\n- a `div` with the class `player` as a row with a gap of `12px`\n- each button: `48px` wide and high, a circle, `midnightblue` with `white` text, no border, and `20px` big\n- you see the focus: with `:focus-visible` an outline of `3px solid orange`, `3px` away\n\n48 pixels aren\'t chosen by chance. Smaller buttons are hard to hit.',
      starter: page('', ''),
      hint: '`<button aria-label="Back">⏮</button>`. The three names differ, the rule is the same.',
      solution: page('.player {\n  display: flex;\n  gap: 12px;\n}\n\nbutton {\n  width: 48px;\n  height: 48px;\n  border-radius: 50%;\n  border: 0;\n  background-color: midnightblue;\n  color: white;\n  font-size: 20px;\n}\n\nbutton:focus-visible {\n  outline: 3px solid orange;\n  outline-offset: 3px;\n}', '<div class="player">\n  <button aria-label="Back">⏮</button>\n  <button aria-label="Play">▶</button>\n  <button aria-label="Next">⏭</button>\n</div>'),
      tests: [['There are three buttons', count('.player > button', 3)], ['The first is called `Back`', attribute('button:nth-child(1)', 'aria-label', 'Back')], ['The second `Play`', attribute('button:nth-child(2)', 'aria-label', 'Play')], ['The third `Next`', attribute('button:nth-child(3)', 'aria-label', 'Next')], ['Each shows a sign', count('button:not(:empty)', 3)], ['They are in a row', style('.player', 'display', 'flex')], ['They are 12 pixels apart', style('.player', 'column-gap', '12px')], ['They are 48 pixels wide', style('button', 'width', '48px')], ['And 48 high', style('button', 'height', '48px')], ['They are circles', style('button', 'border-radius', '50%')], ['They have no border', style('button', 'border-top-width', '0px')], ['Their color is right', style('button', 'background-color', 'midnightblue')], ['The signs are white', style('button', 'color', 'white')], ['They are 20 pixels big', style('button', 'font-size', '20px')], ['You see the focus', codeHas(':focus-visible\\s*\\{[^}]*outline\\s*:[^;}]*3px[^;}]*orange')], ['It has some space', codeHas(':focus-visible\\s*\\{[^}]*outline-offset\\s*:\\s*3px')]],
    }),
  ],
  questions: [
    mc('A picture is only decoration. What is right?', ['`alt=""`', 'No `alt` at all', '`alt="decoration"`', '`alt="picture"`'], 0, 'An empty `alt` means: skip it. Without the attribute, some screen readers read the file name.'),
    mc('What does `aria-label` do?', ['It gives an element a name that is read aloud', 'It shows a label next to the element', 'It changes the color', 'It translates the text'], 0, 'You can\'t see it on the page.'),
    mc('Why is a `div` a bad button?', ['The keyboard can\'t reach it', 'It can\'t have a color', 'It is too small', 'It can\'t have text'], 0, 'And nobody is told that it can be pressed.'),
    mc('What is wrong with `outline: none` for links?', ['People with a keyboard no longer see where they are', 'The links stop working', 'The text gets thinner', 'Nothing, it looks better'], 0, 'Replace the line by a better one, but never delete it.'),
    mc('Which text is the best `alt` for a photo on a page about a cat?', ['`Olga asleep in the sink`', '`photo`', '`Picture of a picture of a cat`', '`IMG_2044.jpg`'], 0, 'It says what the picture tells.'),
    mc('What does `aria-hidden="true"` do?', ['Screen readers skip the element', 'Nobody can see the element', 'The element is deleted', 'The element gets gray'], 0, 'It is for signs that only decorate.'),
    mc('The voice should read one sentence in German. What do you write?', ['`lang="de"` on its element', '`voice: german`', '`alt="German"`', 'Nothing can be done'], 0, '`lang` works on any element.', shows('<p lang="de">Guten Tag</p>', exists('p[lang="de"]'))),
    mc('"Fill in the red fields." What is the problem?', ['Not everybody can see red', 'Red is too expensive', 'Fields can\'t be red', 'The sentence is too long'], 0, 'Add a word or a sign.'),
    qShort('Something on the page should be clicked, and it does something instead of leading somewhere. Which element is it? Write only its name.', 'button', 'If it leads somewhere, it is a link.'),
  ],
})
