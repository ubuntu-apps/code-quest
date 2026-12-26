// Events side quest (easy): A drum kit. Buttons, keys, a record of what was played, one listener for all.
import { after, click, clicks, codeHas, count, down, exists, live, makeProject, mc, press, qShort, snippet, task, text, up } from '../_builders.mjs'
import { both, does, each, find, listen, on, script } from '../_script.mjs'

const KIT = '<div id="kit">\n  <button data-key="b">Boom</button>\n  <button data-key="t">Tschak</button>\n  <button data-key="k">Kling</button>\n</div>\n<p id="song"></p>'
const PARTS = find({ kit: '#kit', song: '#song' })
const PLAY = 'function play(button) {\n  song.textContent += `${button.textContent} `\n}'
const HIT = on('kit', 'click', 'const button = event.target.closest("button")\nif (button) {\n  play(button)\n}', 'event')
const KEYS = on('document', 'keydown', 'const button = kit.querySelector(`[data-key="${event.key}"]`)\nif (button) {\n  play(button)\n}', 'event')

export default makeProject('easy', {
  id: 'proj_drums',
  title: 'The drum kit',
  paragraphs: [
    'Build a drum kit without any noise: it writes down what somebody plays. It works with the mouse, with a finger and with the keyboard:',
    '- a click on a drum writes its sound into the song\n- each drum also has a key, as a note in the HTML\n- a drum lights up as long as it is held\n- a button that starts anew, and one that takes back the last sound',
    '**One listener for all.** The clicks rise up to `#kit`. So a new drum in the HTML works right away, without any new code.',
    '**One function for both ways.** `play(button)` doesn\'t care whether a finger or a key has called it.',
  ],
  sandboxCode: live(KIT, script(PARTS, PLAY, HIT, KEYS)),
  sandboxSnippets: [
    snippet('Only the clicks', live(KIT, script(PARTS, PLAY, HIT))),
  ],
  challenges: [
    task('easy', 'Boom', {
      prompt: 'A click on a drum adds its text and a space to `#song`: `Boom Kling`. Use one listener on `kit`. The function `play` is already there.',
      ...both(KIT, script(PARTS, PLAY) + '\n', script(PARTS, PLAY, HIT)),
      hint: '`event.target.closest("button")` is the drum. If there is one, call `play(button)`.',
      tests: [['One sound', after([click('[data-key="b"]')], text('#song', 'Boom'))], ['Two sounds', after([click('[data-key="b"]'), click('[data-key="k"]')], text('#song', 'Boom Kling'))]],
    }),
    task('easy', 'Again from the start', {
      prompt: 'The button `#clear` empties the song.',
      ...both(`${KIT}\n<button id="clear">Clear</button>`, script(PARTS, PLAY, HIT) + '\n', script(PARTS, PLAY, HIT, listen('#clear', 'song.textContent = ""'))),
      hint: 'The empty text is `""`.',
      tests: [['Empty', after([click('[data-key="b"]'), click('#clear')], text('#song', ''))], ['Then it goes on', after([click('[data-key="b"]'), click('#clear'), click('[data-key="t"]')], text('#song', 'Tschak'))]],
    }),
    task('medium', 'With keys', {
      prompt: 'Each drum has its key in `data-key`. Pressing it plays the drum, wherever the focus is. Other keys do nothing.',
      ...both(KIT, script(PARTS, PLAY, HIT) + '\n', script(PARTS, PLAY, HIT, KEYS)),
      hint: 'Look for the drum with this note: `` kit.querySelector(`[data-key="${event.key}"]`) ``. For other keys, there is none.',
      tests: [['The t', after([press('t')], text('#song', 'Tschak'))], ['Keys and clicks', after([press('b'), click('[data-key="k"]'), press('b')], text('#song', 'Boom Kling Boom'))], ['The x does nothing', after([press('x')], text('#song', ''))]],
    }),
    task('medium', 'It lights up', {
      prompt: 'As long as a drum is held with the pointer, it has the class `hit`. When it is let go, the class is gone.',
      ...both(KIT, `${PARTS}\n`, script(PARTS, on('kit', 'pointerdown', 'event.target.closest("button")?.classList.add("hit")', 'event'), on('kit', 'pointerup', 'event.target.closest("button")?.classList.remove("hit")', 'event')), '.hit {\n  background-color: gold;\n}'),
      hint: '`pointerdown` and `pointerup` rise as well, so two listeners on `kit` are enough.',
      tests: [['It lights up', after([down('[data-key="t"]')], exists('[data-key="t"].hit'))], ['Only this one', after([down('[data-key="t"]')], count('.hit', 1))], ['And off again', after([down('[data-key="t"]'), up('[data-key="t"]')], count('.hit', 0))]],
    }),
    task('hard', 'One back', {
      prompt: 'Keep the sounds in a list, `sounds`. The button `#undo` takes the last one back, and `#count` shows how many there are. On an empty song, `#undo` does nothing bad.',
      ...both(`${KIT}\n<p id="count">0</p>\n<button id="undo">Undo</button>`, `${PARTS}\nconst sounds = []\n`, script(`${PARTS}\nconst sounds = []`, 'function draw() {\n  song.textContent = sounds.join(" ")\n  document.querySelector("#count").textContent = sounds.length\n}', on('kit', 'click', 'const button = event.target.closest("button")\nif (button) {\n  sounds.push(button.textContent)\n  draw()\n}', 'event'), listen('#undo', 'sounds.pop()\ndraw()'))),
      hint: '`sounds.push(…)` adds one, `sounds.pop()` takes the last one away, and `sounds.join(" ")` makes a text of them. One function `draw()` shows everything.',
      tests: [['Two sounds', after([click('[data-key="b"]'), click('[data-key="k"]')], text('#song', 'Boom Kling'))], ['One back', after([click('[data-key="b"]'), click('[data-key="k"]'), click('#undo')], text('#song', 'Boom'))], ['The number is right', after([click('[data-key="b"]'), click('[data-key="k"]'), click('#undo')], text('#count', '1'))], ['Empty stays empty', after(clicks('#undo', 2), text('#count', '0'))]],
    }),
    task('expert', 'Play it after me', {
      prompt: 'The game says in `#task` what to play. Compare each sound, by click or by key, with the next one in `song`:\n\n- if it is right, `#info` says how many are done: `1 of 3`\n- if it is wrong, it says `Again!`, and it starts from the first one\n- after the last one, it says `Bravo!`, and nothing can be played any more',
      ...both('<p id="task">Boom, Boom, Kling</p>\n<div id="kit">\n  <button data-key="b">Boom</button>\n  <button data-key="t">Tschak</button>\n  <button data-key="k">Kling</button>\n</div>\n<p id="info"></p>', `const song = ["Boom", "Boom", "Kling"]\n${find({ kit: '#kit', info: '#info' })}\nlet at = 0\n`, script(`const song = ["Boom", "Boom", "Kling"]\n${find({ kit: '#kit', info: '#info' })}\nlet at = 0`, 'function play(button) {\n  if (!button || at === song.length) {\n    return\n  }\n  if (button.textContent !== song[at]) {\n    at = 0\n    info.textContent = "Again!"\n    return\n  }\n  at = at + 1\n  info.textContent = at === song.length ? "Bravo!" : `${at} of ${song.length}`\n}', on('kit', 'click', 'play(event.target.closest("button"))', 'event'), on('document', 'keydown', 'play(kit.querySelector(`[data-key="${event.key}"]`))', 'event'))),
      hint: 'One function `play(button)` for both ways. It leaves at once if there is no drum, or if the song is over.',
      tests: [['The first one', after([click('[data-key="b"]')], text('#info', '1 of 3'))], ['Wrong', after([click('[data-key="b"]'), click('[data-key="t"]')], text('#info', 'Again!'))], ['From the first one', after([press('b'), press('t'), press('b')], text('#info', '1 of 3'))], ['Bravo', after([press('b'), press('b'), press('k')], text('#info', 'Bravo!'))], ['Then it is over', after([press('b'), press('b'), press('k'), press('t')], text('#info', 'Bravo!'))]],
    }),
  ],
  questions: [
    mc('A fourth drum comes into the HTML. What has to change in the script?', ['Nothing, the listener is on `#kit`', 'It needs a new listener', 'It needs a new function', 'Everything'], 0, 'That\'s the good thing about one listener for all.'),
    mc('What is `` kit.querySelector(`[data-key="${event.key}"]`) `` if no drum has this key?', ['`null`', 'The first drum', 'An empty text', 'An error'], 0, 'So ask before you play it.'),
    mc('Why is the function `play(button)` a good idea?', ['Click and key need the same thing', 'Functions are faster', 'A listener can\'t change text', 'It makes a noise'], 0, 'If the sound changes, you only change it in one place.'),
    mc('`["a", "b", "c"].pop()`. What is left in the list?', ['`"a"` and `"b"`', '`"b"` and `"c"`', '`"c"`', 'Nothing'], 0, '`pop` takes the last one away, and gives it to you.', does('<p></p>', 'const list = ["a", "b", "c"]\nlist.pop()\ndocument.querySelector("p").textContent = list.join("")', text('p', 'ab'))),
    mc('What does `["Boom", "Kling"].join(" ")` give?', ['One text: both words, with a space between them', 'One text: both words, with a comma between them', 'A list with a space in the middle', 'The number 2'], 0, 'The text in the parentheses comes between them.', does('<p></p>', 'document.querySelector("p").textContent = ["Boom", "Kling"].join("-")', text('p', 'Boom-Kling'))),
    qShort('Which event tells you that a finger has touched a drum, before it lets go? Write only its name.', ['pointerdown', 'mousedown', 'touchstart'], '`click` only comes at the end.'),
  ],
})
