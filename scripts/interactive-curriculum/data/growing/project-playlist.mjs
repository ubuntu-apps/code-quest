// Lists side quest (hard): A playlist. Library and queue, moving, playing with a clock, shuffle, total time.
import { after, click, clicks, codeHas, count, exists, live, makeProject, mc, qShort, snippet, task, text, type, wait } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const song = (name, seconds) => `  <li data-seconds="${seconds}">${name}</li>`
const LIBRARY = `<h2>Songs</h2>\n<ul id="library">\n${song('Rain', 65)}\n${song('Sun', 120)}\n${song('Moon', 5)}\n</ul>`
const QUEUE = '<h2>Playlist</h2>\n<ol id="queue"></ol>'
const PAGE = `${LIBRARY}\n${QUEUE}`
const FIND = find({ library: '#library', queue: '#queue' })
const ADD = on('library', 'click', 'const song = event.target.closest("li")\nif (song) {\n  queue.append(song.cloneNode(true))\n}', 'event')
const CLOCK = 'function clock(seconds) {\n  const rest = String(seconds % 60).padStart(2, "0")\n  return `${Math.floor(seconds / 60)}:${rest}`\n}'
const lib = (n) => click(`#library li:nth-child(${n})`)

export default makeProject('hard', {
  id: 'proj_playlist',
  title: 'The playlist',
  paragraphs: [
    'On the left are all the songs, on the right is what comes next. A click puts a song into the playlist, as often as you like:',
    '- the same song can be in the list several times\n- it says how long everything takes: `3:05`\n- the songs play one after the other (without any sound, but with the right time)\n- mix them up',
    '**A copy, this time.** The song should stay in the library. So don\'t append the song itself, but `song.cloneNode(true)`. The notes come along.',
    '**Minutes and seconds.** `Math.floor(125 / 60)` is 2, and `125 % 60` is 5. `padStart(2, "0")` makes `05` of `5`.',
  ],
  sandboxCode: live(PAGE, script(FIND, ADD)),
  sandboxSnippets: [
    snippet('Minutes and seconds', live('<p>Look at the console.</p>', `${CLOCK}\n\nconsole.log(clock(5), clock(65), clock(600))`)),
  ],
  challenges: [
    task('easy', 'Into the playlist', {
      prompt: 'A click on a song puts it at the end of the playlist. But at the moment, it disappears from the library. Repair it.',
      ...both(PAGE, script(FIND, on('library', 'click', 'const song = event.target.closest("li")\nif (song) {\n  queue.append(song)\n}', 'event')), script(FIND, ADD)),
      hint: 'Append a copy: `song.cloneNode(true)`.',
      tests: [['In the playlist', after([lib(2)], text('#queue li', 'Sun'))], ['Still in the library', after([lib(2)], count('#library li', 3))], ['As often as you like', after([lib(2), lib(2), lib(1)], count('#queue li', 3))], ['With its note', after([lib(2)], exists('#queue li[data-seconds="120"]'))]],
    }),
    task('medium', 'How long is it?', {
      prompt: '`#total` shows how long the playlist takes, as minutes and seconds: `3:05`. At the start, it says `0:00`. Write a function `clock(seconds)` for that.',
      ...both(`${PAGE}\n<p>Together: <b id="total"></b></p>`, script(FIND, ADD), script(FIND, CLOCK, 'function update() {\n  let sum = 0\n  for (const song of queue.children) {\n    sum += Number(song.dataset.seconds)\n  }\n  document.querySelector("#total").textContent = clock(sum)\n}', ADD.replace('cloneNode(true))', 'cloneNode(true))\n    update()'), 'update()')),
      hint: '`Math.floor(seconds / 60)` are the minutes, and `String(seconds % 60).padStart(2, "0")` the seconds, always with two digits.',
      tests: [['Nothing yet', text('#total', '0:00')], ['Rain and sun', after([lib(1), lib(2)], text('#total', '3:05'))], ['Two digits', after([lib(3)], text('#total', '0:05'))], ['Twelve times the moon', after(Array(12).fill(lib(3)), text('#total', '1:00'))]],
    }),
    task('medium', 'Out again', {
      prompt: 'A click on a song in the playlist takes out **this** one. If the same song is in it twice, the other one stays.',
      ...both(PAGE, script(FIND, ADD) + '\n', script(FIND, ADD, on('queue', 'click', 'event.target.closest("li")?.remove()', 'event'))),
      hint: 'Each copy is an element of its own. So `remove()` only takes away the one that was clicked.',
      tests: [['Out', after([lib(1), lib(2), click('#queue li:nth-child(1)')], text('#queue li', 'Sun'))], ['The twin stays', after([lib(1), lib(1), click('#queue li:nth-child(1)')], count('#queue li', 1))], ['The library stays', after([lib(1), click('#queue li')], count('#library li', 3))]],
    }),
    task('hard', 'Play', {
      prompt: '`#play` plays the playlist: the first song has the class `now` for as many seconds as its note says. Then it is taken out, and the next one plays. When nothing is left, it stops. `#play` is disabled while something is playing.',
      ...both(`${PAGE}\n<button id="play">Play</button>`, script(`${FIND}\nconst play = document.querySelector("#play")`, ADD) + '\n', script(`${FIND}\nconst play = document.querySelector("#play")`, ADD, 'function next() {\n  const song = queue.firstElementChild\n  play.disabled = Boolean(song)\n  if (!song) {\n    return\n  }\n  song.classList.add("now")\n  setTimeout(() => {\n    song.remove()\n    next()\n  }, song.dataset.seconds * 1000)\n}', 'play.addEventListener("click", next)'), '.now {\n  font-weight: bold;\n  color: seagreen;\n}'),
      hint: 'A function `next()` starts the first song, and a `setTimeout` at its end takes it out and calls `next()` again.',
      tests: [['The first one plays', after([lib(3), lib(1), click('#play')], text('.now', 'Moon'))], ['Then the second', after([lib(3), lib(1), click('#play'), wait(5100)], text('.now', 'Rain'))], ['The first one is out', after([lib(3), lib(1), click('#play'), wait(5100)], count('#queue li', 1))], ['Not twice', after([lib(3), click('#play')], exists('#play[disabled]'))], ['The end', after([lib(3), lib(1), click('#play'), wait(71000)], count('#queue li', 0))], ['Play again', after([lib(3), click('#play'), wait(5100)], count('#play[disabled]', 0))]],
    }),
    task('hard', 'Mix them up', {
      prompt: '`#mix` puts the playlist in a random order. No song may get lost, and none may be there twice. Go through the list from the end: swap each song with a random one before it, or with itself.',
      ...both(`${PAGE}\n<button id="mix">Mix</button>`, script(FIND, ADD) + '\n', script(FIND, ADD, listen('#mix', 'const songs = [...queue.children]\nfor (let i = songs.length - 1; i > 0; i -= 1) {\n  const other = Math.floor(Math.random() * (i + 1))\n  const kept = songs[i]\n  songs[i] = songs[other]\n  songs[other] = kept\n}\nqueue.append(...songs)'))),
      hint: '`Math.floor(Math.random() * (i + 1))` is a random place from 0 to `i`. For swapping, keep one of the two in a variable first.',
      tests: [['Nobody got lost', after([lib(1), lib(2), lib(3), click('#mix')], count('#queue li', 3))], ['Everybody is there once', after([lib(1), lib(2), lib(3), click('#mix')], exists('#queue:has([data-seconds="65"]):has([data-seconds="120"]):has([data-seconds="5"])'))], ['It is random', codeHas('Math\\.random\\(')], ['An empty list is no problem', after([click('#mix')], count('#queue li', 0))]],
    }),
    task('expert', 'Pause and skip', {
      prompt: 'Now a player that can stop. `#left` always shows how many seconds the current song still has, and counts down once a second.\n\n- `#play` starts, or goes on after a pause; its text is `Pause` while something plays, and then it stops the clock\n- `#skip` goes to the next song at once\n- when a song is over, it is taken out, and the next one begins\n- if the playlist is empty, `#left` is empty, and the button says `Play`',
      ...both(`${PAGE}\n<button id="play">Play</button>\n<button id="skip">Skip</button>\n<p id="left"></p>`, script(find({ library: '#library', queue: '#queue', play: '#play', left: '#left' }), ADD) + '\n', script(`${find({ library: '#library', queue: '#queue', play: '#play', left: '#left' })}\nlet clock = null\nlet seconds = 0`, ADD, 'function stop() {\n  clearInterval(clock)\n  clock = null\n  play.textContent = "Play"\n}', 'function begin() {\n  const song = queue.firstElementChild\n  if (!song) {\n    stop()\n    left.textContent = ""\n    return\n  }\n  seconds = Number(song.dataset.seconds)\n  song.classList.add("now")\n  left.textContent = seconds\n}', 'function next() {\n  queue.querySelector(".now")?.remove()\n  begin()\n}', on('play', 'click', 'if (clock) {\n  stop()\n  return\n}\nif (!queue.firstElementChild) {\n  return\n}\nif (!queue.querySelector(".now")) {\n  begin()\n}\nplay.textContent = "Pause"\nclock = setInterval(() => {\n  seconds = seconds - 1\n  left.textContent = seconds\n  if (seconds === 0) {\n    next()\n  }\n}, 1000)'), listen('#skip', 'next()')), '.now {\n  font-weight: bold;\n}'),
      hint: 'One clock with `setInterval` for everything. `begin()` prepares the first song, `next()` takes the current one out and calls `begin()`. A pause only stops the clock.',
      tests: [['It counts down', after([lib(3), click('#play'), wait(2100)], text('#left', '3'))], ['Pause', after([lib(3), click('#play'), wait(2100), click('#play'), wait(9000)], text('#left', '3'))], ['The button says so', after([lib(3), click('#play')], text('#play', 'Pause'))], ['It goes on', after([lib(3), click('#play'), wait(2100), click('#play'), wait(9000), click('#play'), wait(1100)], text('#left', '2'))], ['The next song', after([lib(3), lib(1), click('#play'), wait(5100)], text('#left', '65'))], ['Skip', after([lib(1), lib(2), click('#play'), wait(1100), click('#skip')], text('.now', 'Sun'))], ['The end', after([lib(3), click('#play'), wait(9000)], text('#play', 'Play'))], ['Nothing left', after([lib(3), click('#play'), wait(9000)], text('#left', ''))]],
    }),
  ],
  questions: [
    mc('Why does the playlist need copies of the songs?', ['The songs should stay in the library', 'Copies are smaller', 'A list can only have copies', 'So that they sound better'], 0, 'Without a copy, the song itself would move.'),
    mc('What is `200 % 60`?', ['20', '3', '140', '3.33'], 0, 'What is left after taking out three whole minutes.', gives('200 % 60', '20')),
    mc('What does `"7".padStart(2, "0")` give?', ['`07`', '`70`', '`7`', '`007`'], 0, 'It fills up at the front until there are two signs.', gives('"7".padStart(2, "0")', '07')),
    mc('What does a pause have to stop?', ['Only the clock', 'The whole page', 'The playlist', 'The library'], 0, 'How many seconds are left stays in the variable.'),
    mc('Which place can `Math.floor(Math.random() * 4)` give?', ['0, 1, 2 or 3', '1, 2, 3 or 4', '0 to 4, with fractions', 'Only 4'], 0, '`Math.random()` is always less than 1.'),
    qShort('Which function stops a clock that was started with `setInterval`? Write only its name.', 'clearInterval', 'It needs the value that `setInterval` gave you.'),
  ],
})
