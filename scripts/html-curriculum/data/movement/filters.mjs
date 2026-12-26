// Movement and effects: Filters. filter, drop-shadow, backdrop-filter and mix-blend-mode.
import { attribute, count, fits, makeTopic, mc, MDN, page, PHONE, qShort, shows, snippet, style, task } from '../_builders.mjs'
import { demo, has, on, sheet, styled } from '../_css.mjs'

const ROW = '<div class="row">\n  <img src="beach.svg" alt="A beach">\n  <img class="gray" src="beach.svg" alt="The same beach in gray">\n  <img class="blurred" src="beach.svg" alt="The same beach, blurred">\n</div>'
const LOOK = '.row{display:flex;flex-wrap:wrap;gap:10px} img{width:140px} .gray{filter:grayscale(1)} .blurred{filter:blur(4px)}'
const GLASS = '<div class="scene">\n  <div class="glass">\n    <h2>Tomorrow</h2>\n    <p>Sun, then more sun.</p>\n  </div>\n</div>'
const SCENE = '.scene{padding:40px;background-image:repeating-linear-gradient(45deg, tomato 0 24px, gold 24px 48px)} .glass{padding:20px;border-radius:16px} .glass h2, .glass p{margin:0}'

export default makeTopic({
  id: 'filters',
  title: 'Filters',
  paragraphs: [
    'With `filter`, you change a picture without touching the file. As on a phone, only with CSS:',
    demo(sheet(LOOK), ROW),
    '| Filter | Normal | What it does |\n| --- | --- | --- |\n| `grayscale(1)` | `0` | takes away the color |\n| `sepia(1)` | `0` | looks like an old photo |\n| `blur(4px)` | `0` | makes it blurry |\n| `brightness(1.3)` | `1` | lighter, or darker below 1 |\n| `contrast(1.5)` | `1` | stronger differences |\n| `saturate(2)` | `1` | more color |\n| `hue-rotate(90deg)` | `0deg` | turns all the colors |',
    'You can write several one after the other, separated by a **space**: `filter: grayscale(1) contrast(1.3)`. `none` takes them all away.',
    'It works for everything, not only for pictures, and always for the element **with all its content**.',
    '**drop-shadow.** `box-shadow` always draws a shadow of the box. `filter: drop-shadow(0 6px 6px gray)` follows the shape, even for pictures with holes.',
    `**Glass.** \`backdrop-filter\` changes what lies **behind** an element. Together with a half-transparent color, it looks like frosted glass:\n\n${demo(sheet(`${SCENE} .glass{background-color:rgb(255 255 255 / 0.5);backdrop-filter:blur(8px)}`), GLASS)}`,
    '**Mixing.** `mix-blend-mode: multiply` mixes an element with what lies below, like felt pens on top of each other. `screen` is like two lamps.',
    'Filters change softly, too. But a large `blur` that moves is hard work for a phone. And text must stay readable.',
  ],
  sandboxCode: page(sheet(LOOK), ROW),
  sandboxSnippets: [
    snippet('Color on hover', page(sheet('img{width:220px;filter:grayscale(1);transition:filter 0.4s} img:hover{filter:grayscale(0)}'), '<img src="cat.svg" alt="A cat">')),
    snippet('Felt pens', page(sheet('.pens{position:relative;height:200px} .pens div{position:absolute;width:120px;height:120px;border-radius:50%;mix-blend-mode:multiply} .a{background-color:cyan} .b{left:70px;background-color:magenta} .c{left:35px;top:60px;background-color:yellow}'), '<div class="pens">\n  <div class="a"></div>\n  <div class="b"></div>\n  <div class="c"></div>\n</div>')),
    snippet('Two kinds of shadow', page(sheet('p{font-size:70px;margin:20px} .box{box-shadow:0 8px 6px gray} .drop{filter:drop-shadow(0 8px 6px gray)}'), '<p class="box">★ box</p>\n<p class="drop">★ drop</p>')),
  ],
  readMore: MDN('Web/CSS/Reference/Properties/filter', 'MDN: filter'),
  challenges: [
    styled('easy', 'Black and white', {
      html: '<img src="mountain.svg" alt="A mountain">', before: sheet('img{width:260px}'), after: sheet('img{width:260px;filter:grayscale(1)}'),
      prompt: 'Take away all the color of the mountain. That way, it looks more important.',
      hint: '`filter: grayscale(1);`',
      tests: [['The picture has no color', has('img', 'filter', 'grayscale\\(\\s*(1|100%)?\\s*\\)')]],
    }),
    styled('easy', 'Forgot the glasses', {
      html: '<img src="cake.svg" alt="A cake">', before: sheet('img{width:200px;filter:blur(12px)}'), after: sheet('img{width:200px;filter:blur(3px)}'),
      prompt: 'You can\'t see at all what this is. Let it be only a little blurry: `3px`.',
      hint: 'Only the number changes.',
      tests: [['It is only a little blurry', style('img', 'filter', 'blur(3px)')]],
    }),
    styled('easy', 'It gets dark', {
      html: '<img src="beach.svg" alt="A beach">', before: sheet('img{width:260px}'), after: sheet('img{width:260px;filter:brightness(0.5)}'),
      prompt: 'Evening at the beach: let the picture be only half as bright.',
      hint: '`1` is normal, so half is `0.5`.',
      tests: [['It is half as bright', has('img', 'filter', 'brightness\\(\\s*(0?\\.5|50%)\\s*\\)')]],
    }),
    styled('medium', 'An old photo', {
      html: '<img src="coffee.svg" alt="A cup of coffee">', before: sheet('img{width:200px;border:12px solid ivory}'), after: sheet('img{width:200px;border:12px solid ivory;filter:sepia(0.8) contrast(1.2)}'),
      prompt: 'This cup is from 1911. Give the picture two filters, in this order: `sepia(0.8)` and `contrast(1.2)`.',
      hint: 'Between them stands a space, no comma.',
      tests: [['It looks old', style('img', 'filter', 'sepia(0.8) contrast(1.2)')]],
    }),
    styled('medium', 'The color comes back', {
      html: '<div class="team">\n  <img src="cat.svg" alt="The boss">\n  <img src="pizza.svg" alt="Lunch">\n</div>', before: sheet('.team{display:flex;gap:12px} img{width:140px}'), after: sheet('.team{display:flex;gap:12px} img{width:140px;filter:grayscale(1);transition:filter 0.4s} img:hover{filter:none}'),
      prompt: 'All pictures are gray. When the mouse is on one, its color comes back softly, in `0.4s`.',
      hint: 'With the mouse: `filter: grayscale(0)` or `none`.',
      tests: [['The pictures are gray', has('img|\\.team\\s+img', 'filter', 'grayscale\\(\\s*(1|100%)?\\s*\\)')], ['The change is soft', style('img', 'transition', 'filter 0.4s')], ['With the mouse, the color comes', has('(\\.team\\s+)?img:hover', 'filter', '(none|grayscale\\(\\s*0%?\\s*\\))')]],
    }),
    styled('medium', 'The shadow of a star', {
      html: '<p class="star">★</p>', before: sheet('.star{font-size:120px;margin:20px;color:gold;box-shadow:0 8px 6px gray}'), after: sheet('.star{font-size:120px;margin:20px;color:gold;filter:drop-shadow(0 8px 6px gray)}'),
      prompt: 'The shadow belongs to the box and not to the star. Replace it by one that follows the shape, with the same values.',
      hint: '`filter: drop-shadow(…);`',
      tests: [['The shadow follows the shape', style('.star', 'filter', 'drop-shadow(0 8px 6px gray)')], ['The box has none any more', style('.star', 'box-shadow', 'none')]],
    }),
    styled('hard', 'Frosted glass', {
      html: GLASS, before: sheet(SCENE), after: sheet(`${SCENE} .glass{background-color:rgb(255 255 255 / 0.55);backdrop-filter:blur(10px);border:1px solid rgb(255 255 255 / 0.8);box-shadow:0 8px 24px rgb(0 0 0 / 0.2)}`),
      prompt: 'Turn `.glass` into frosted glass:\n\n- white, but only `0.55` opaque: `rgb(255 255 255 / 0.55)`\n- what lies behind it is blurred by `10px`\n- a border of `1px solid`, white, `0.8` opaque\n- a shadow of `0 8px 24px`, black, `0.2` opaque',
      hint: 'Behind it: `backdrop-filter`. If you took `filter`, the text would be blurry.',
      tests: on('.glass', { 'The glass lets light through': 'background-color: rgb(255 255 255 / 0.55)', 'It is frosted': 'backdrop-filter: blur(10px)', 'It has a light edge': 'border: 1px solid rgb(255 255 255 / 0.8)', 'It casts a soft shadow': 'box-shadow: 0 8px 24px rgb(0 0 0 / 0.2)', 'The text is sharp': 'filter: none' }),
    }),
    styled('hard', 'Three felt pens', {
      html: '<div class="pens">\n  <div class="cyan"></div>\n  <div class="magenta"></div>\n  <div class="yellow"></div>\n</div>', before: sheet('.pens{position:relative;height:240px;background-color:white} .pens div{position:absolute;width:140px;height:140px;border-radius:50%}'), after: sheet('.pens{position:relative;height:240px;background-color:white} .pens div{position:absolute;width:140px;height:140px;border-radius:50%;mix-blend-mode:multiply} .cyan{background-color:cyan;left:0;top:0} .magenta{background-color:magenta;left:80px;top:0} .yellow{background-color:yellow;left:40px;top:70px}'),
      prompt: 'Every printer makes all its colors out of these three. Draw them:\n\n- `.cyan` is `cyan`, and stands at `left: 0` and `top: 0`\n- `.magenta` is `magenta`, at `left: 80px` and `top: 0`\n- `.yellow` is `yellow`, at `left: 40px` and `top: 70px`\n- all three mix like felt pens',
      hint: '`mix-blend-mode: multiply;`',
      tests: [['They mix like felt pens', style('.pens div', 'mix-blend-mode', 'multiply')], ...on('.cyan', { 'The first is cyan': 'background-color: cyan', 'It stands on the left': 'left: 0' }), ...on('.magenta', { 'The second is magenta': 'background-color: magenta', 'It stands further right': 'left: 80px' }), ...on('.yellow', { 'The third is yellow': 'background-color: yellow', 'In the middle': 'left: 40px', 'And lower': 'top: 70px' })],
    }),
    task('expert', 'Four pictures from one', {
      prompt: 'Write a `div` with the class `pop`, and in it **four** times the picture `cat.svg`, with the `alt` `A cat`. The last three have an empty `alt`, because they show nothing new.\n\n- `.pop` is a grid with two equal columns, without a gap, at most `400px` wide\n- the pictures are blocks, and `100%` wide\n- the 2nd has the colors turned by `90deg`, the 3rd by `180deg`, the 4th by `270deg`\n- all four also have `saturate(2)`. In the filter, it stands behind the `hue-rotate`. The first one has only `saturate(2)`',
      starter: page('', ''),
      hint: '`filter: hue-rotate(90deg) saturate(2);` replaces the whole filter, so `saturate` has to be written again.',
      solution: page(sheet('.pop{display:grid;grid-template-columns:1fr 1fr;max-width:400px} img{display:block;width:100%;filter:saturate(2)} img:nth-child(2){filter:hue-rotate(90deg) saturate(2)} img:nth-child(3){filter:hue-rotate(180deg) saturate(2)} img:nth-child(4){filter:hue-rotate(270deg) saturate(2)}'), '<div class="pop">\n  <img src="cat.svg" alt="A cat">\n  <img src="cat.svg" alt="">\n  <img src="cat.svg" alt="">\n  <img src="cat.svg" alt="">\n</div>'),
      tests: [['There are four cats', count('.pop > img', 4)], ['All show the same picture', attribute('.pop > img', 'src', 'cat.svg')], ['The first has a text', attribute('img:first-child', 'alt', 'A cat')], ['The others have an empty one', count('img:not(:first-child)[alt=""]', 3)], ...on('.pop', { 'There are two equal columns': 'grid-template-columns: 1fr 1fr', 'It isn\'t too wide': 'max-width: 400px' }), ['The pictures are blocks', style('.pop img', 'display', 'block')], ['The first is strong', style('img:nth-child(1)', 'filter', 'saturate(2)')], ['The second is turned a quarter', style('img:nth-child(2)', 'filter', 'hue-rotate(90deg) saturate(2)')], ['The third halfway', style('img:nth-child(3)', 'filter', 'hue-rotate(180deg) saturate(2)')], ['The fourth three quarters', style('img:nth-child(4)', 'filter', 'hue-rotate(270deg) saturate(2)')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('expert', 'Look here', {
      html: '<div class="gallery">\n  <img src="beach.svg" alt="A beach">\n  <img src="mountain.svg" alt="A mountain">\n  <img src="cat.svg" alt="A cat">\n  <img src="cake.svg" alt="A cake">\n</div>', before: sheet('.gallery{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:420px} img{display:block;width:100%}'), after: sheet('.gallery{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:420px} img{display:block;width:100%;transition:filter 0.3s, scale 0.3s} .gallery:hover img{filter:brightness(0.5) blur(2px)} .gallery:hover img:hover{filter:none;scale:1.05}'),
      prompt: 'If the mouse is on one picture, the **others** step back:\n\n- `filter` and `scale` of the pictures take `0.3s`\n- when the mouse is on the gallery, all pictures get `brightness(0.5) blur(2px)`\n- only the one under the mouse has no filter, and the scale `1.05`',
      hint: '`.gallery:hover img` for all, and below it `.gallery:hover img:hover` for the one.',
      tests: [['The filter is soft', has('img|\\.gallery\\s+img', 'transition', '[^;]*filter\\s+(0?\\.3s|300ms)')], ['The size, too', has('img|\\.gallery\\s+img', 'transition', '[^;]*scale\\s+(0?\\.3s|300ms)')], ['All step back', has('\\.gallery:hover\\s+img', 'filter', 'brightness\\(\\s*(0?\\.5|50%)\\s*\\)\\s+blur\\(\\s*2px\\s*\\)')], ['Except for one', has('\\.gallery:hover\\s+img:hover', 'filter', 'none')], ['It steps forward', has('(\\.gallery:hover\\s+)?img:hover', 'scale', '1\\.05')], ['At the start, all are sharp', style('img', 'filter', 'none')]],
    }),
  ],
  questions: [
    mc('What does `grayscale(1)` do?', ['It takes away all the color', 'It makes everything gray and empty', 'It makes the picture smaller', 'It lets the picture fade'], 0, 'With `0.5`, half of the color stays.'),
    mc('How do you write two filters?', ['With a space in between', 'With a comma in between', 'In two lines with `filter`', 'That isn\'t possible'], 0, 'With a second line, only the last one would count.', shows(page(sheet('p{filter:blur(1px) sepia(1)}'), '<p>a</p>'), style('p', 'filter', 'blur(1px) sepia(1)'))),
    mc('What is the difference between `filter: blur()` and `backdrop-filter: blur()`?', ['The second one blurs what lies behind the element', 'The second one is stronger', 'The first one is only for pictures', 'There is none'], 0, 'With the first one, the text itself would be blurry.'),
    mc('What does frosted glass need besides `backdrop-filter`?', ['A half-transparent background', 'A picture in it', 'A thick border', 'An animation'], 0, 'Through a solid color, you would see nothing.'),
    mc('Which shadow follows the shape of a star?', ['`filter: drop-shadow(…)`', '`box-shadow`', '`text-align`', '`shadow: star`'], 0, '`box-shadow` always belongs to the box.'),
    mc('What does `brightness(1)` do?', ['Nothing, that is normal', 'It makes everything white', 'It makes everything black', 'It doubles the light'], 0, 'Below 1 it gets darker, above 1 lighter.'),
    mc('What does `mix-blend-mode: multiply` look like?', ['Like felt pens on top of each other', 'Like two lamps', 'Like glass', 'Like a mirror'], 0, 'It gets darker where they overlap.'),
    mc('What is hard work for a phone?', ['A large blur that moves', 'A gray picture', 'A small shadow', 'A bright color'], 0, 'It has to be calculated anew for each picture.'),
    qShort('Which value of `filter` takes all filters away?', 'none', 'As with many properties.'),
  ],
})
