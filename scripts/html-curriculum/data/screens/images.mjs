// Every screen size: The right picture. srcset, sizes, picture, width and height, lazy loading.
import { attribute, codeHas, count, exists, fits, makeTopic, mc, MDN, page, PHONE, qShort, snippet, style, task } from '../_builders.mjs'
import { demo, has, on, sheet } from '../_css.mjs'

const SIZES3 = 'srcset="beach-400.svg 400w, beach-800.svg 800w, beach-1600.svg 1600w"'
const CSS = sheet('img{max-width:100%;height:auto}')
const img = (...lines) => `<img ${lines.join('\n     ')}>`
/** The list in `srcset`, however the learner breaks its lines. */
const list = (...names) => codeHas(`srcset\\s*=\\s*"\\s*${names.map((name) => name.replace('.', '\\.').replace(' ', '\\s+')).join('\\s*,\\s*')}\\s*"`)
const sizes = (value) => codeHas(`sizes\\s*=\\s*"\\s*${value}\\s*"`)
const media = (value) => codeHas(`media\\s*=\\s*"\\s*\\(\\s*${value}\\s*\\)\\s*"`)

export default makeTopic({
  id: 'images',
  title: 'The right picture',
  paragraphs: [
    'A photo for a large screen can have five megabytes. On a phone, you see it 360 pixels wide, but the phone still loads all of it, and somebody pays for that.',
    `So you offer the same picture in **several sizes**, and the browser takes the one that fits:\n\n${demo(CSS, img('src="beach-800.svg"', SIZES3, 'sizes="100vw"', 'alt="A beach with an umbrella"'))}`,
    'In `srcset` stand the files, and behind each its width: `400w` means "this one is 400 pixels wide". `sizes` says how wide the picture will be on the page. `100vw` is the whole window. `src` stays for very old browsers.',
    'On our pictures here you can read which one the browser has chosen. Don\'t be surprised if it takes a larger one than you expect: many screens have two or three tiny points for each pixel, and use them all.',
    'If the picture isn\'t always as wide as the window, `sizes` can hold questions, just like `@media`: `sizes="(min-width: 600px) 50vw, 100vw"`. That means: from 600 pixels on, half the window, otherwise all of it.',
    `**Another picture.** Sometimes a phone needs not a smaller picture, but a **different** one, for example upright instead of wide. For that there is \`<picture>\`. The browser takes the first \`<source>\` whose question is true, and otherwise the \`<img>\`:\n\n${demo(CSS, '<picture>\n  <source media="(min-width: 600px)" srcset="mountain.svg">\n  <img src="cat.svg" alt="What you see from the window">\n</picture>')}`,
    'Two more things that cost nothing:\n\n- **`width` and `height` in the HTML.** Then the browser knows the shape before the picture has arrived, and the text doesn\'t jump. In the CSS, you add `height: auto`.\n- **`loading="lazy"`** for pictures far down. They are only loaded when somebody scrolls there. Not for the first picture on the page!',
  ],
  sandboxCode: page(CSS, img('src="beach-800.svg"', SIZES3, 'sizes="100vw"', 'alt="A beach with an umbrella"')),
  sandboxSnippets: [
    snippet('Two different ones', page(CSS, '<picture>\n  <source media="(min-width: 600px)" srcset="mountain.svg">\n  <img src="cat.svg" alt="What you see from the window">\n</picture>')),
    snippet('Always small', page(sheet('img{width:80px}'), img('src="cat-400.svg"', 'srcset="cat-400.svg 400w, cat-800.svg 800w, cat-1600.svg 1600w"', 'sizes="80px"', 'alt="A gray cat"'))),
    snippet('Three sources', page(CSS, '<picture>\n  <source media="(min-width: 700px)" srcset="beach.svg">\n  <source media="(min-width: 400px)" srcset="mountain.svg">\n  <img src="cat.svg" alt="Something that fits your window">\n</picture>')),
  ],
  readMore: MDN('Web/HTML/Guides/Responsive_images', 'MDN: Responsive images'),
  challenges: [
    task('easy', 'Two sizes', {
      prompt: 'Offer the cat in two sizes: `cat-400.svg`, which is `400w`, and `cat-800.svg`, which is `800w`. The `src` stays as it is.',
      starter: page(CSS, '<img src="cat-400.svg" sizes="100vw" alt="A gray cat">'),
      hint: 'In `srcset`, a comma stands between the files, and the width behind each name.',
      solution: page(CSS, '<img src="cat-400.svg" srcset="cat-400.svg 400w, cat-800.svg 800w" sizes="100vw" alt="A gray cat">'),
      tests: [['Both sizes are there', list('cat-400.svg 400w', 'cat-800.svg 800w')], ['The `src` is still there', attribute('img', 'src', 'cat-400.svg')], ['The picture is described', attribute('img', 'alt')]],
    }),
    task('easy', 'Load it later', {
      prompt: 'The last picture is far down. Let it load only when somebody scrolls there.',
      starter: page(sheet('img{max-width:100%;height:auto} p{height:900px}'), '<img src="mountain.svg" alt="Two mountains with snow">\n<p>Here comes a lot of text. Really a lot.</p>\n<img class="last" src="cake.svg" alt="A pink cake">'),
      hint: '`loading="lazy"` is an attribute of the picture.',
      solution: page(sheet('img{max-width:100%;height:auto} p{height:900px}'), '<img src="mountain.svg" alt="Two mountains with snow">\n<p>Here comes a lot of text. Really a lot.</p>\n<img class="last" src="cake.svg" alt="A pink cake" loading="lazy">'),
      tests: [['The last one can wait', attribute('img.last', 'loading', 'lazy')], ['The first one can\'t', exists('img:first-of-type:not([loading="lazy"])')]],
    }),
    task('easy', 'Another one for wide windows', {
      prompt: 'On a phone, the cat is right. From `600px` on (`min-width`), show `beach.svg` instead. The `<picture>` is there already, only the `<source>` is missing.',
      starter: page(CSS, '<picture>\n  <img src="cat.svg" alt="Our office">\n</picture>'),
      hint: 'A `<source>` has two attributes here, `media` and `srcset`, and comes before the `<img>`.',
      solution: page(CSS, '<picture>\n  <source media="(min-width: 600px)" srcset="beach.svg">\n  <img src="cat.svg" alt="Our office">\n</picture>'),
      tests: [['The source stands before the picture', exists('picture > source + img')], ['It asks for the width', media('min-width:\\s*600px')], ['It shows the beach', attribute('source', 'srcset', 'beach.svg')], ['On a phone, there is still the cat', attribute('img', 'src', 'cat.svg')]],
    }),
    task('medium', 'No more jumping', {
      prompt: 'Both pictures are 400 pixels wide and 300 high. Say so in the HTML, so that the browser can keep their place free. In the CSS, no picture is wider than its place, and its height follows (`auto`).',
      starter: page('', '<h1>The view</h1>\n<img src="beach.svg" alt="A beach with an umbrella">\n<p>Text that shouldn\'t jump.</p>\n<img src="mountain.svg" alt="Two mountains with snow">'),
      hint: '`width="400" height="300"`, without a unit.',
      solution: page(CSS, '<h1>The view</h1>\n<img src="beach.svg" alt="A beach with an umbrella" width="400" height="300">\n<p>Text that shouldn\'t jump.</p>\n<img src="mountain.svg" alt="Two mountains with snow" width="400" height="300">'),
      tests: [['Both have their width', attribute('img', 'width', '400')], ['And their height', attribute('img', 'height', '300')], ['They are never wider than their place', has('img', 'max-width', '100%')], ['The height follows', has('img', 'height', 'auto')], ['There are still two', count('img', 2)], ['It fits on a phone', fits(PHONE)]],
    }),
    task('medium', 'Half the window', {
      prompt: 'From `600px` on, the picture takes only half of the window (`50vw`), before that all of it (`100vw`). Tell the browser with `sizes`, so that it doesn\'t load too much.',
      starter: page(sheet('body{margin:0} img{width:100%} @media (min-width:600px){img{width:50vw}}'), img('src="mountain-800.svg"', 'srcset="mountain-400.svg 400w, mountain-800.svg 800w, mountain-1600.svg 1600w"', 'alt="Two mountains with snow"')),
      hint: 'First the question with its answer, then a comma, then the value for all others.',
      solution: page(sheet('body{margin:0} img{width:100%} @media (min-width:600px){img{width:50vw}}'), img('src="mountain-800.svg"', 'srcset="mountain-400.svg 400w, mountain-800.svg 800w, mountain-1600.svg 1600w"', 'sizes="(min-width: 600px) 50vw, 100vw"', 'alt="Two mountains with snow"')),
      tests: [['The browser knows how wide it will be', sizes('\\(\\s*min-width:\\s*600px\\s*\\)\\s*50vw\\s*,\\s*100vw')], ['All three sizes are there', list('mountain-400.svg 400w', 'mountain-800.svg 800w', 'mountain-1600.svg 1600w')], ['The picture is described', attribute('img', 'alt')]],
    }),
    task('medium', 'The first one wins', {
      prompt: 'On a computer, you should see the beach (from `900px`), on a tablet the mountain (from `600px`), and on a phone the cat. But on a computer comes the mountain, because the browser takes the **first** source that fits. Repair the order.',
      starter: page(CSS, '<picture>\n  <source media="(min-width: 600px)" srcset="mountain.svg">\n  <source media="(min-width: 900px)" srcset="beach.svg">\n  <img src="cat.svg" alt="Our holiday">\n</picture>'),
      hint: 'Here it is the opposite of `@media` in CSS: the large number comes first.',
      solution: page(CSS, '<picture>\n  <source media="(min-width: 900px)" srcset="beach.svg">\n  <source media="(min-width: 600px)" srcset="mountain.svg">\n  <img src="cat.svg" alt="Our holiday">\n</picture>'),
      tests: [['The beach comes first', attribute('source:first-child', 'srcset', 'beach.svg')], ['Then the mountain', attribute('source:nth-child(2)', 'srcset', 'mountain.svg')], ['The beach is still for 900 pixels', codeHas('900px[^>]*beach\\.svg|beach\\.svg[^>]*900px')], ['The mountain for 600', codeHas('600px[^>]*mountain\\.svg|mountain\\.svg[^>]*600px')], ['The cat comes last', attribute('picture > img:last-child', 'src', 'cat.svg')]],
    }),
    task('hard', 'A picture on top', {
      prompt: 'Write the large picture at the top of a page:\n\n- an `img` with `beach-400.svg`, `beach-800.svg` and `beach-1600.svg` to choose from, and `beach-800.svg` as the `src`. It is always as wide as the window. It has an `alt`, and must **not** be loaded later\n- below it a `main` with an `h1`\n- the page has no margin. The picture is a block, `100%` wide, `min(60vh, 400px)` high, and isn\'t squashed. `main` has a padding of `1rem`',
      starter: page('', ''),
      hint: '`sizes="100vw"`. Without `loading`, a picture is loaded right away.',
      solution: page(sheet('body{margin:0} img{display:block;width:100%;height:min(60vh, 400px);object-fit:cover} main{padding:1rem}'), `${img('src="beach-800.svg"', SIZES3, 'sizes="100vw"', 'alt="A beach with an umbrella"')}\n<main>\n  <h1>Nobody here</h1>\n</main>`),
      tests: [['There are three sizes', list('beach-400.svg 400w', 'beach-800.svg 800w', 'beach-1600.svg 1600w')], ['It is as wide as the window', sizes('100vw')], ['There is a `src`, too', attribute('img', 'src', 'beach-800.svg')], ['It is described', attribute('img', 'alt')], ['It is loaded right away', count('img[loading="lazy"]', 0)], ['There is a heading below it', exists('img + main > h1')], ['The page has no margin', style('body', 'margin', '0px')], ...on('img', { 'The picture is a block': 'display: block', 'It is as wide as the page': 'width: 100%', 'It isn\'t too high': 'height: min(60vh, 400px)', 'It isn\'t squashed': 'object-fit: cover' }), ['The text has some air', style('main', 'padding', '1rem')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'Wide and square', {
      prompt: 'A `figure` with a `<picture>`: on a phone, it shows the square `cake.svg`, and from `700px` on the wide `mountain-1600.svg`. The `alt` has to fit both, for example "A present for the winner". Below it stands a `figcaption`.\n\n- the `figure` has no margin\n- the picture is `100%` wide. Its shape is `1 / 1` on a phone and `3 / 1` from `700px` on, and it is never squashed',
      starter: page('', ''),
      hint: 'The shape is `aspect-ratio`, and changes with `@media` in the CSS. The file changes with `<source>` in the HTML.',
      solution: page(sheet('figure{margin:0} img{width:100%;aspect-ratio:1 / 1;object-fit:cover} @media (min-width:700px){img{aspect-ratio:3 / 1}}'), '<figure>\n  <picture>\n    <source media="(min-width: 700px)" srcset="mountain-1600.svg">\n    <img src="cake.svg" alt="A present for the winner">\n  </picture>\n  <figcaption>First prize: cake, or a mountain</figcaption>\n</figure>'),
      tests: [['The parts are in the right order', exists('figure > picture > source + img[alt]:not([alt=""])')], ['There is a caption', exists('figure > picture + figcaption:not(:empty)')], ['The wide one is for wide windows', attribute('source', 'srcset', 'mountain-1600.svg')], ['From 700 pixels on', media('min-width:\\s*700px')], ['On a phone, there is the cake', attribute('img', 'src', 'cake.svg')], ['The figure has no margin', style('figure', 'margin', '0px')], ['The picture is as wide as the page', has('img', 'width', '100%')], ['On a phone, it is square', style('img', 'aspect-ratio', '1 / 1', PHONE)], ['On a computer, wide', style('img', 'aspect-ratio', '3 / 1')], ['It isn\'t squashed', style('img', 'object-fit', 'cover')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'The album', {
      prompt: 'Write a `div` with the class `album` and four pictures: `cat`, `beach`, `mountain` and `pizza`. For each, there is a file with `-400` and one with `-800` at the end of its name, and both stand in the `srcset`. The `src` is the small one.\n\n- `.album` is a grid with two columns, and from `800px` on with four. The gap is `8px`\n- so the pictures are half as wide as the window (`50vw`), and from `800px` on a quarter (`25vw`). Say this in the `sizes` of each\n- all but the first one are loaded later\n- they are `100%` wide, square, and not squashed. Each has an `alt`',
      starter: page('', ''),
      hint: '`sizes="(min-width: 800px) 25vw, 50vw"`',
      solution: page(sheet('.album{display:grid;grid-template-columns:repeat(2, 1fr);gap:8px} .album img{width:100%;aspect-ratio:1;object-fit:cover} @media (min-width:800px){.album{grid-template-columns:repeat(4, 1fr)}}'), `<div class="album">\n${[['cat', 'A gray cat'], ['beach', 'A beach with an umbrella'], ['mountain', 'Two mountains with snow'], ['pizza', 'A pizza']].map(([name, alt], i) => `  <img src="${name}-400.svg"\n       srcset="${name}-400.svg 400w, ${name}-800.svg 800w"\n       sizes="(min-width: 800px) 25vw, 50vw"\n       alt="${alt}"${i ? ' loading="lazy"' : ''}>`).join('\n')}\n</div>`),
      tests: [['There are four pictures', count('.album > img[alt]:not([alt=""])', 4)], ['The cat is there twice', list('cat-400.svg 400w', 'cat-800.svg 800w')], ['The beach', list('beach-400.svg 400w', 'beach-800.svg 800w')], ['The mountain', list('mountain-400.svg 400w', 'mountain-800.svg 800w')], ['And the pizza', list('pizza-400.svg 400w', 'pizza-800.svg 800w')], ['Each knows how wide it will be', codeHas('(sizes\\s*=\\s*"\\s*\\(\\s*min-width:\\s*800px\\s*\\)\\s*25vw\\s*,\\s*50vw\\s*"[\\s\\S]*){4}')], ['The first is loaded right away', exists('.album > img:first-child:not([loading="lazy"])')], ['The other three later', count('.album > img:not(:first-child)[loading="lazy"]', 3)], ['On a phone, two columns', style('.album', 'grid-template-columns', 'repeat(2, 1fr)', PHONE)], ['On a computer, four', style('.album', 'grid-template-columns', 'repeat(4, 1fr)')], ['The gap is 8 pixels', style('.album', 'column-gap', '8px')], ['The pictures fill their columns', has('img', 'width', '100%')], ...on('.album img', { 'They are square': 'aspect-ratio: 1', 'They aren\'t squashed': 'object-fit: cover' }), ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'Everything for one picture', {
      prompt: 'Now all of it at once, for one picture in a `<picture>`:\n\n- from `900px` on: the `beach`, in the sizes `800` and `1600`, which will be `900px` wide (`sizes`)\n- otherwise: the `cat`, in the sizes `400` and `800`, as wide as the window. The `src` is `cat-400.svg`\n- it is 400 pixels wide and 300 high, and says so in the HTML. It is loaded later, and has an `alt`\n- in the CSS, it is never wider than its place, and its height follows',
      starter: page('', ''),
      hint: 'A `<source>` can have `media`, `srcset` **and** `sizes`.',
      solution: page(CSS, '<picture>\n  <source media="(min-width: 900px)"\n          srcset="beach-800.svg 800w, beach-1600.svg 1600w"\n          sizes="900px">\n  <img src="cat-400.svg"\n       srcset="cat-400.svg 400w, cat-800.svg 800w"\n       sizes="100vw"\n       width="400" height="300"\n       loading="lazy"\n       alt="Our favorite place">\n</picture>'),
      tests: [['The source stands before the picture', exists('picture > source + img')], ['It is for wide windows', media('min-width:\\s*900px')], ['The beach has two sizes', list('beach-800.svg 800w', 'beach-1600.svg 1600w')], ['It will be 900 pixels wide', attribute('source', 'sizes', '900px')], ['The cat has two sizes', list('cat-400.svg 400w', 'cat-800.svg 800w')], ['It is as wide as the window', attribute('img', 'sizes', '100vw')], ['The `src` is the small one', attribute('img', 'src', 'cat-400.svg')], ['The width is known', attribute('img', 'width', '400')], ['The height, too', attribute('img', 'height', '300')], ['It is loaded later', attribute('img', 'loading', 'lazy')], ['It is described', attribute('img', 'alt')], ['It is never wider than its place', has('img', 'max-width', '100%')], ['Its height follows', has('img', 'height', 'auto')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('What is `srcset` for?', ['The browser can choose between several sizes of the same picture', 'It shows several pictures one after the other', 'It sets the size of the picture', 'It describes the picture'], 0, 'So a phone doesn\'t load more than it needs.'),
    mc('What does `800w` mean in a `srcset`?', ['This file is 800 pixels wide', 'The window is 800 pixels wide', 'Load it after 800 milliseconds', 'Show it 800 pixels wide'], 0, 'With it, the browser can compare the files.'),
    mc('What does `sizes` say?', ['How wide the picture will be on the page', 'How large the file is', 'How many pictures there are', 'How high the window is'], 0, 'The browser chooses before it knows your CSS.'),
    mc('On a phone, you want a different picture, not only a smaller one. What do you take?', ['`<picture>` with `<source>`', '`srcset` alone', 'Two `<img>` below each other', '`loading="lazy"`'], 0, 'For example, upright instead of wide.'),
    mc('Two `<source>` fit at the same time. Which one does the browser take?', ['The first one', 'The last one', 'The larger one', 'Both'], 0, 'So the largest width comes first, unlike in CSS.'),
    mc('Why do you write `width` and `height` into the HTML?', ['The browser keeps the place free, and the text doesn\'t jump', 'So the picture gets sharper', 'Otherwise you can\'t see it', 'For screen readers'], 0, 'With `height: auto` in the CSS, it still stays flexible.'),
    mc('Which picture shouldn\'t have `loading="lazy"`?', ['The first one at the top', 'The last one', 'Small ones', 'Those without an `alt`'], 0, 'Everybody sees it right away, so it shouldn\'t wait.'),
    mc('Where does the `alt` belong in a `<picture>`?', ['To the `<img>`', 'To every `<source>`', 'To the `<picture>`', 'It isn\'t needed there'], 0, 'The `<img>` is the picture, the rest only chooses the file.'),
    qShort('Which attribute lists the sizes of a picture that the browser can choose from?', 'srcset', 'A set of sources.'),
  ],
})
