// Finding: Pictures and links. Attributes as properties, getAttribute, setAttribute, removeAttribute, hasAttribute.
import { after, attribute, click, clicks, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const PHOTO = '<img id="photo" src="cat.svg" alt="A sleeping cat" width="120">\n<p>\n  <button id="cat">Cat</button>\n  <button id="dog">Dog</button>\n</p>'
const show = (file, alt) => `photo.src = "${file}"\nphoto.alt = "${alt}"`
const PET = script(find({ photo: '#photo' }), listen('#cat', show('cat.svg', 'A sleeping cat')), listen('#dog', show('dog.svg', 'A happy dog')))
const LINKS = '<a href="https://www.example.com/tea">Tea</a>\n<a href="recipes.html">Recipes</a>\n<a href="https://www.example.com/cake">Cake</a>'
const THUMBS = '<img id="big" src="beach.svg" alt="The beach" width="200">\n<p>\n  <img class="small" src="beach.svg" alt="The beach" width="60">\n  <img class="small" src="mountain.svg" alt="A mountain" width="60">\n  <img class="small" src="cake.svg" alt="A cake" width="60">\n</p>'

export default makeTopic({
  id: 'attributes',
  title: 'Pictures and links',
  paragraphs: [
    'What a picture shows stands in its `src`, and where a link leads in its `href`. These are **attributes**, and JavaScript can change them:',
    code(...PET.split('\n')),
    '**Most attributes are properties, too.** `photo.src`, `photo.alt`, `link.href`, `input.placeholder`: read them, and give them something new with `=`.',
    '**Don\'t forget the text of a picture.** If the picture changes, its `alt` has to change with it. Otherwise somebody who can\'t see it hears about a cat, and it\'s a dog.',
    '**The longer way** works for every attribute, whatever its name:',
    '- `getAttribute("href")` reads it, exactly as it stands in the HTML\n- `setAttribute("href", "tea.html")` sets it\n- `removeAttribute("title")` takes it away\n- `hasAttribute("title")` asks whether it is there',
    '**A small difference.** For `<a href="tea.html">`, `link.href` gives the whole address, starting with `https://`. `getAttribute("href")` gives just `tea.html`.',
    '**Names of their own.** Some attributes have another name in JavaScript: `class` is `className`, and `for` is `htmlFor`. Those words already mean something else there.',
  ],
  sandboxCode: live(PHOTO, PET),
  sandboxSnippets: [
    snippet('A gallery', live(THUMBS, script(find({ big: '#big' }), 'for (const small of document.querySelectorAll(".small")) {\n  small.addEventListener("click", () => {\n    big.src = small.src\n    big.alt = small.alt\n  })\n}'))),
    snippet('Two ways to read', live('<a href="tea.html" title="All about tea">Tea</a>', 'const link = document.querySelector("a")\nconsole.log(link.getAttribute("href"))\nconsole.log(link.title)\nconsole.log(link.hasAttribute("target"))')),
  ],
  readMore: MDN('Web/API/Element/setAttribute', 'MDN: setAttribute'),
  challenges: [
    task('easy', 'Cat or dog', {
      prompt: 'The button `#dog` shows the picture `dog.svg` with the text `A happy dog`.',
      ...both(PHOTO.replace('  <button id="cat">Cat</button>\n', ''), script(find({ photo: '#photo' }), listen('#dog', '')), script(find({ photo: '#photo' }), listen('#dog', show('dog.svg', 'A happy dog')))),
      hint: 'Two lines: one for `photo.src`, and one for `photo.alt`.',
      tests: [['It is a cat at first', attribute('#photo', 'src', 'cat.svg')], ['Then it is a dog', after([click('#dog')], attribute('#photo', 'src', 'dog.svg'))], ['The text fits', after([click('#dog')], attribute('#photo', 'alt', 'A happy dog'))]],
    }),
    task('easy', 'The wrong way', {
      prompt: 'This link should lead to `cake.html`, but the page only changed what it **says**. Let the script change where it leads. The text stays `Cake`.',
      ...both('<a id="link" href="soup.html">Cake</a>', 'const link = document.querySelector("#link")\nlink.textContent = "cake.html"', 'const link = document.querySelector("#link")\nlink.href = "cake.html"'),
      hint: 'Where a link leads is its `href`.',
      tests: [['It leads to the cake', attribute('#link', 'href', 'cake.html')], ['It still says Cake', text('#link', 'Cake')], ['The script does it', codeHas('link\\.(href|setAttribute)')]],
    }),
    task('easy', 'A better question', {
      prompt: 'The two buttons change the example in the empty field, its `placeholder`: `#name` shows `Ada Lovelace`, and `#mail` shows `ada@example.com`.',
      ...both('<label for="field">Contact</label>\n<input id="field" placeholder="…">\n<button id="name">Name</button>\n<button id="mail">Email</button>', `${find({ field: '#field' })}\n`, script(find({ field: '#field' }), listen('#name', 'field.placeholder = "Ada Lovelace"'), listen('#mail', 'field.placeholder = "ada@example.com"'))),
      hint: '`field.placeholder = "…"` in each listener.',
      tests: [['An example for the name', after([click('#name')], attribute('#field', 'placeholder', 'Ada Lovelace'))], ['And one for the email', after([click('#mail')], attribute('#field', 'placeholder', 'ada@example.com'))], ['The field stays empty', after([click('#name')], exists('#field[value=""]'))]],
    }),
    task('medium', 'The gallery', {
      prompt: 'A click on a small picture shows it in `#big`, with its text. Take both from the picture that was clicked.',
      ...both(THUMBS, `${find({ big: '#big' })}\n`, script(find({ big: '#big' }), 'for (const small of document.querySelectorAll(".small")) {\n  small.addEventListener("click", () => {\n    big.src = small.getAttribute("src")\n    big.alt = small.alt\n  })\n}')),
      hint: 'In a loop, each `small` gets a listener. `big.src = small.src`, and the same for `alt`.',
      tests: [['The mountain', after([click('.small:nth-of-type(2)')], attribute('#big', 'alt', 'A mountain'))], ['The cake', after([click('.small:nth-of-type(3)')], attribute('#big', 'alt', 'A cake'))], ['Its picture is there, too', after([click('.small:nth-of-type(3)')], attribute('#big', 'src', 'cake.svg'))], ['The big one keeps its size', after([click('.small:nth-of-type(3)')], attribute('#big', 'width', '200'))]],
    }),
    task('medium', 'Away from here', {
      prompt: 'Links to other sites should open in a new tab. Give `target="_blank"` to each link whose `href` starts with `https://`. The others stay as they are.',
      ...both(LINKS, '', 'for (const link of document.querySelectorAll("a")) {\n  if (link.getAttribute("href").startsWith("https://")) {\n    link.target = "_blank"\n  }\n}'),
      hint: '`link.getAttribute("href")` is what stands in the HTML. `link.href` always starts with `https://`, or something like it.',
      tests: [['Tea opens in a new tab', attribute('a:nth-of-type(1)', 'target', '_blank')], ['Cake, too', attribute('a:nth-of-type(3)', 'target', '_blank')], ['The recipes don\'t', count('a[href="recipes.html"][target]', 0)], ['The script does it', codeHas('target')]],
    }),
    task('medium', 'Show my password', {
      prompt: 'A click on the button shows what is in the field: the `type` changes from `password` to `text`, and the button says `Hide`. The next click changes both back, and the button says `Show`.',
      ...both('<label for="secret">Password</label>\n<input id="secret" type="password">\n<button id="eye">Show</button>', `${find({ secret: '#secret', eye: '#eye' })}\n`, script(find({ secret: '#secret', eye: '#eye' }), on('eye', 'click', 'if (secret.type === "password") {\n  secret.type = "text"\n  eye.textContent = "Hide"\n} else {\n  secret.type = "password"\n  eye.textContent = "Show"\n}'))),
      hint: '`secret.type` can be read and written. Ask with `if` which one it is now.',
      tests: [['Hidden at first', attribute('#secret', 'type', 'password')], ['One click shows it', after([click('#eye')], attribute('#secret', 'type', 'text'))], ['The button says Hide', after([click('#eye')], text('#eye', 'Hide'))], ['The next hides it', after(clicks('#eye', 2), attribute('#secret', 'type', 'password'))], ['The button says Show', after(clicks('#eye', 2), text('#eye', 'Show'))]],
    }),
    task('hard', 'Who has no text?', {
      prompt: 'A small helper for better pages: count the pictures **without** an `alt`, and show `2 pictures have no text`. Give those pictures the class `missing`. An empty `alt=""` is fine, it means "just decoration".',
      ...both('<img src="cat.svg" alt="A cat" width="60">\n<img src="dog.svg" width="60">\n<img src="logo.svg" alt="" width="60">\n<img src="cake.svg" width="60">\n<p id="report"></p>', '', 'let missing = 0\nfor (const image of document.querySelectorAll("img")) {\n  if (!image.hasAttribute("alt")) {\n    missing = missing + 1\n    image.classList.add("missing")\n  }\n}\ndocument.querySelector("#report").textContent = `${missing} pictures have no text`', '.missing {\n  outline: 3px solid red;\n}'),
      hint: '`image.alt` is `""` both for an empty `alt` and for none. `image.hasAttribute("alt")` tells them apart.',
      tests: [['There are two', text('#report', '2 pictures have no text')], ['Both have the class', count('img.missing', 2)], ['The logo is fine', count('img[src="logo.svg"].missing', 0)], ['Nobody added a text', count('img[alt]', 2)]],
    }),
    task('hard', 'The language of the page', {
      prompt: 'The two buttons change the greeting **and** the language of the whole page, `document.documentElement.lang`. Screen readers need it to speak with the right voice.\n\n- `#es`: `¡Hola!` and `es`\n- `#en`: `Hello!` and `en`',
      ...both('<h1>Hello!</h1>\n<button id="en">English</button>\n<button id="es">Español</button>', '', script('const heading = document.querySelector("h1")', 'function speak(language, greeting) {\n  document.documentElement.lang = language\n  heading.textContent = greeting\n}', listen('#en', 'speak("en", "Hello!")'), listen('#es', 'speak("es", "¡Hola!")'))),
      hint: '`document.documentElement` is the `html` element. One function with two parameters does it for both buttons.',
      tests: [['¡Hola!', after([click('#es')], text('h1', '¡Hola!'))], ['The page is Spanish', after([click('#es')], attribute('html', 'lang', 'es'))], ['And back again', after([click('#es'), click('#en')], attribute('html', 'lang', 'en'))], ['Hello!', after([click('#es'), click('#en')], text('h1', 'Hello!'))]],
    }),
    task('expert', 'The search link', {
      prompt: 'While somebody types, the link changes. For `green tea` it leads to `search.html?q=green%20tea`, and says `Search for green tea`.\n\nWhile the field is empty (or has only spaces), the link has no `href` at all, and says `Type something`.',
      ...both('<label for="word">Search for</label>\n<input id="word">\n<p><a id="link">Type something</a></p>', `${find({ word: '#word', link: '#link' })}\n`, script(find({ word: '#word', link: '#link' }), on('word', 'input', 'const what = word.value.trim()\nif (what === "") {\n  link.removeAttribute("href")\n  link.textContent = "Type something"\n} else {\n  link.href = `search.html?q=${encodeURIComponent(what)}`\n  link.textContent = `Search for ${what}`\n}'))),
      hint: '`encodeURIComponent("green tea")` makes `green%20tea`, so that nothing in an address can go wrong. `removeAttribute("href")` takes the address away.',
      tests: [['It leads to the search', after([type('#word', 'tea')], attribute('#link', 'href', 'search.html?q=tea'))], ['It says what for', after([type('#word', 'green tea')], text('#link', 'Search for green tea'))], ['Spaces are written as %20', after([type('#word', 'green tea')], attribute('#link', 'href', 'search.html?q=green%20tea'))], ['So is the & as %26', after([type('#word', 'salt & tea')], attribute('#link', 'href', 'search.html?q=salt%20%26%20tea'))], ['Empty again', after([type('#word', 'tea'), type('#word', ' ')], count('#link[href]', 0))], ['It says so', after([type('#word', 'tea'), type('#word', '')], text('#link', 'Type something'))]],
    }),
    task('expert', 'A postcard', {
      prompt: 'Write the whole page: a picture `#card` that shows `beach.svg`, with a text, and a `select` `#place` with the options `beach` and `mountain`.\n\nWhoever picks another place sees the picture with this name (`mountain.svg`), and the text `A postcard from the mountain`. It would also work for a third option, so build both from the value.',
      hint: 'The event is `change`. Then `card.src = `` `${place.value}.svg` ``.',
      solution: live('<label for="place">Where are you?</label>\n<select id="place">\n  <option>beach</option>\n  <option>mountain</option>\n</select>\n<img id="card" src="beach.svg" alt="A postcard from the beach" width="200">', script(find({ place: '#place', card: '#card' }), on('place', 'change', 'card.src = `${place.value}.svg`\ncard.alt = `A postcard from the ${place.value}`'))),
      tests: [['It starts at the beach', attribute('#card', 'src', 'beach.svg')], ['It has a text', attribute('#card', 'alt')], ['The mountain', after([type('#place', 'mountain')], attribute('#card', 'src', 'mountain.svg'))], ['Its text', after([type('#place', 'mountain')], attribute('#card', 'alt', 'A postcard from the mountain'))], ['And back', after([type('#place', 'mountain'), type('#place', 'beach')], attribute('#card', 'src', 'beach.svg'))]],
    }),
  ],
  questions: [
    mc('How does a picture show another file?', ['`photo.src = "dog.svg"`', '`photo.textContent = "dog.svg"`', '`photo.file = "dog.svg"`', '`photo = "dog.svg"`'], 0, 'The file stands in the attribute `src`.', does('<img src="cat.svg" alt="">', 'document.querySelector("img").src = "dog.svg"', attribute('img', 'src', 'dog.svg'))),
    mc('A script changes the `src` of a picture. What should it change, too?', ['The `alt`', 'The `id`', 'The `width`', 'The title of the page'], 0, 'Otherwise the old text describes a picture that isn\'t there any more.'),
    mc('`<a href="tea.html">`. What does `link.getAttribute("href")` give?', ['`tea.html`', 'The whole address with `https://`', 'The text of the link', '`href`'], 0, 'It gives what stands in the HTML. `link.href` would be the whole address.', gives('document.querySelector("a").getAttribute("href")', 'tea.html', '<a href="tea.html">x</a>')),
    mc('How do you take an attribute away?', ['`removeAttribute("title")`', '`setAttribute("title")`', '`deleteAttribute("title")`', '`getAttribute("title", null)`'], 0, 'After that, `hasAttribute("title")` is `false`.', does('<p title="x">a</p>', 'document.querySelector("p").removeAttribute("title")', count('[title]', 0))),
    mc('What is the attribute `class` called as a property?', ['`className`', '`class`', '`classes`', '`cssClass`'], 0, 'In JavaScript, `class` already means something else.', gives('document.querySelector("p").className', 'big', '<p class="big">x</p>')),
    mc('What does `img.hasAttribute("alt")` say for `<img src="a.svg" alt="">`?', ['`true`', '`false`', '`""`', '`null`'], 0, 'The attribute is there. It is only empty.', gives('document.querySelector("img").hasAttribute("alt")', 'true', '<img src="logo.svg" alt="">')),
    mc('What is `document.documentElement`?', ['The `html` element', 'The first `div`', 'The script', 'The title'], 0, 'It is around everything, even around `body`.', gives('document.documentElement.localName', 'html')),
    mc('Why `encodeURIComponent(word)` in an address?', ['Characters such as `&` and spaces would mix it up', 'It makes the address secret', 'It makes the address shorter', 'It checks the spelling'], 0, 'A space becomes `%20`, and an `&` becomes `%26`.', gives('encodeURIComponent("a b")', 'a%20b')),
    qShort('Which function sets any attribute, with its name and its value? Write only the name of the function.', 'setAttribute', 'As in `link.setAttribute("href", "tea.html")`.', does('<p>x</p>', 'document.querySelector("p").setAttribute("title", "y")', attribute('p', 'title', 'y'))),
  ],
})
