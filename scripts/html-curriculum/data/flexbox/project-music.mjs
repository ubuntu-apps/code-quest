// Flexbox side quest (medium): A program for music. Side menu, list of songs, and a bar at the bottom.
import { column, count, fits, makeProject, mc, page, PHONE, qShort, row, snippet, style, task, text } from '../_builders.mjs'
import { has, on, sheet, styled } from '../_css.mjs'

const SIDE = '  <nav>\n    <strong>Hum</strong>\n    <a href="new.html">New</a>\n    <a href="loved.html">Loved</a>\n    <a class="help" href="help.html">Help</a>\n  </nav>'
const song = (file, name, who, time) => `    <div class="song">\n      <img src="${file}.svg" alt="">\n      <div class="words">\n        <strong>${name}</strong>\n        <span>${who}</span>\n      </div>\n      <span class="time">${time}</span>\n    </div>`
const SONGS = [song('beach', 'Waves, Part 4', 'The Lazy Gulls', '4:12'), song('mountain', 'Echo Echo', 'Two Goats', '3:33'), song('coffee', 'A Song That Should Have Been Much Shorter Than It Is', 'Monday', '9:59')]
const BAR = '<footer>\n  <button>Back</button>\n  <button class="play" aria-label="Play">▶</button>\n  <button>Next</button>\n  <div class="line">\n    <div class="done"></div>\n  </div>\n</footer>'
const MID = `<div class="middle">\n${SIDE}\n  <main>\n    <h1>New</h1>\n${SONGS.join('\n')}\n  </main>\n</div>`
const ALL = `${MID}\n${BAR}`
const C0 = 'body{margin:0;background-color:#1b1226;color:white} a{color:plum} .song img{max-width:48px}'
const C1 = 'body{display:flex;flex-direction:column;height:100vh} .middle{flex:1;min-height:0;display:flex}'
const C2 = 'nav{flex:0 0 120px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:16px;background-color:#2a1c3d} .help{margin-top:auto}'
const C3 = 'main{flex:1;min-width:0;overflow-y:auto;padding:16px} .song{display:flex;align-items:center;gap:12px;padding:8px 0} .song img{width:48px;height:48px;flex-shrink:0;object-fit:cover;border-radius:6px}'
const C4 = '.words{flex:1;min-width:0;display:flex;flex-direction:column} .words strong{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
const C5 = 'footer{display:flex;align-items:center;gap:10px;padding:12px 16px;background-color:#3a2754} .play{display:flex;justify-content:center;align-items:center;flex-shrink:0;width:44px;height:44px;border:0;border-radius:50%;background-color:plum} .line{flex:1;display:flex;height:6px;background-color:#1b1226} .done{flex:0 0 40%;background-color:plum}'
const C6 = '@media (max-width:500px){.middle{flex-direction:column} nav{flex:none;flex-direction:row} .help{margin-top:0;margin-left:auto}}'
const upTo = (...parts) => sheet(parts.join(' '))

export default makeProject('medium', {
  id: 'proj_music',
  title: 'A program for music',
  paragraphs: [
    '**Hum** is a program that plays songs. More precisely: it looks as if it did. You build everything you can see.',
    '```text\n┌──────┬──────────────────────┐\n│ Hum  │ New                  │\n│ New  │ ▪ Waves, Part 4 4:12 │\n│ Loved│ ▪ Echo Echo     3:33 │\n│      │ ▪ A Song That … 9:59 │\n│ Help │                      │\n├──────┴──────────────────────┤\n│ Back (▶) Next  ━━━━───────  │\n└─────────────────────────────┘\n```',
    'Read the drawing from the outside to the inside. First two parts below each other: the middle and the bar. Then the middle, two parts side by side. Then each song, and so on.',
    'The program is exactly as high as the window. If there are many songs, only the list scrolls, and the bar with the buttons stays where it is.',
    'There is one new line in it, `min-height: 0`. You know its brother `min-width: 0`: an item doesn\'t want to get smaller than its content. In a column, that goes for the height, and `.middle` has to be allowed to.',
  ],
  sandboxCode: page(upTo(C0, C1, C2, C3, C4, C5, C6), ALL),
  sandboxSnippets: [
    snippet('Only the HTML', ALL),
    snippet('A sunny program', page(upTo(C0, C1, C2, C3, C4, C5, C6).replaceAll('#1b1226', '#fff7e0').replaceAll('#2a1c3d', '#ffe7a0').replaceAll('#3a2754', '#ffd257').replaceAll('plum', 'orangered').replace('color: white', 'color: black'), ALL)),
  ],
  challenges: [
    styled('easy', 'The large parts', {
      html: ALL, before: upTo(C0), after: upTo(C0, C1),
      prompt: 'Two containers:\n\n- `body` is a column, exactly `100vh` high\n- `.middle` takes the free height, has `min-height: 0`, and is a row',
      hint: '`.middle` is an item and a container at the same time.',
      tests: [...on('body', { 'The program is a column': 'flex-direction: column', 'It is as high as the window': 'height: 100vh' }), ...on('.middle', { 'The middle takes the free height': 'flex-grow: 1', 'It may be lower than its content': 'min-height: 0' }), ['Menu and songs stand side by side', row('.middle > *')]],
    }),
    styled('easy', 'The menu', {
      html: ALL, before: upTo(C0, C1), after: upTo(C0, C1, C2),
      prompt: 'The `nav` is always `120px` wide with its padding of `16px`. It is a column with a gap of `12px`, on `#2a1c3d`. The link `.help` sticks to the bottom.',
      hint: '`flex: 0 0 120px;`, `box-sizing: border-box;`, and an auto margin.',
      tests: [...on('nav', { 'The menu is always 120 pixels wide': 'flex: 0 0 120px', 'With its padding': 'box-sizing: border-box', 'The padding is right': 'padding: 16px', 'The gap, too': 'row-gap: 12px', 'The background is right': 'background-color: #2a1c3d' }), ['The links stand below each other', column('nav > *')], ['The help is at the bottom', has('\\.help', 'margin(-top)?', '\\s*auto')]],
    }),
    styled('medium', 'The songs', {
      html: ALL, before: upTo(C0, C1, C2), after: upTo(C0, C1, C2, C3),
      prompt: '- `main` takes the rest, may get narrow (`min-width: 0`), scrolls by itself (`overflow-y: auto`), and has a padding of `16px`\n- each `.song` is a row, all at the same height in the middle, with a gap of `12px` and a padding of `8px 0`\n- the pictures are `48px` wide and high, never shrink, aren\'t squashed (`object-fit: cover`), and have corners of `6px`',
      hint: 'Three rules: `main`, `.song` and `.song img`.',
      tests: [...on('main', { 'The list takes the rest': 'flex-grow: 1', 'It may get narrow': 'min-width: 0', 'It scrolls by itself': 'overflow-y: auto', 'It has a padding': 'padding: 16px' }), ['The parts of a song stand side by side', row('main .song:nth-of-type(1) > *')], ...on('.song', { 'At the same height': 'align-items: center', '12 pixels apart': 'column-gap: 12px', 'With some air': 'padding: 8px 0' }), ...on('.song img', { 'The pictures are 48 pixels wide': 'width: 48px', 'And 48 high': 'height: 48px', 'They never shrink': 'flex-shrink: 0', 'They aren\'t squashed': 'object-fit: cover', 'Their corners are round': 'border-radius: 6px' })],
    }),
    styled('medium', 'Much too long', {
      html: ALL, before: upTo(C0, C1, C2, C3), after: upTo(C0, C1, C2, C3, C4),
      prompt: 'One song has a very long name. `.words` takes the rest of the row, may get narrow, and is a column. The names (`strong`) stay in one line, are cut off, and end with three dots.',
      hint: '`min-width: 0;` belongs to `.words`, the item. The three lines for the dots belong to the `strong`.',
      tests: [...on('.words', { 'The words take the rest': 'flex-grow: 1', 'They may get narrow': 'min-width: 0', 'They are a column': 'flex-direction: column' }), ...on('.words strong', { 'The name stays in one line': 'white-space: nowrap', 'It is cut off': 'overflow-x: hidden', 'It ends with three dots': 'text-overflow: ellipsis' }), ['All three songs are there', count('.song', 3)], ['It fits on a phone', fits(PHONE)]],
    }),
    task('hard', 'The bar at the bottom', {
      prompt: 'Write the `footer`, HTML and CSS. In it stand: a `button` (`Back`), a `button` with the class `play`, the `aria-label` `Play` and the text `▶`, a `button` (`Next`), and a `div` with the class `line`. In this one stands an empty `div` with the class `done`.\n\n- the footer: a row, all in the middle of the height, gap `10px`, padding `12px 16px`, on `#3a2754`\n- `.play`: a circle of `44px` in `plum`, without a border, never squeezed, its sign in the very middle\n- `.line` takes the rest, is `6px` high, on `#1b1226`, and a container. `.done` is `40%` of it (`flex: 0 0 40%`), in `plum`',
      starter: page(upTo(C0, C1, C2, C3, C4), MID),
      hint: 'A container can also be a mere line. `.done` is stretched to its height by itself.',
      solution: page(upTo(C0, C1, C2, C3, C4, C5), ALL),
      tests: [['The first button is right', text('footer > button:nth-child(1)', 'Back')], ['Then comes the play button', text('footer > button.play[aria-label="Play"]:nth-child(2)', '▶')], ['Then the third', text('footer > button:nth-child(3)', 'Next')], ['The line comes last', count('footer > .line:last-child > .done', 1)], ['All stand side by side', row('footer > *', PHONE)], ...on('footer', { 'At the same height': 'align-items: center', 'The gap is right': 'column-gap: 10px', 'The padding, too': 'padding: 12px 16px', 'And the background': 'background-color: #3a2754' }), ...on('.play', { 'The circle is 44 pixels wide': 'width: 44px', 'And 44 high': 'height: 44px', 'It is round': 'border-radius: 50%', 'It has no border': 'border-top-width: 0', 'It never shrinks': 'flex-shrink: 0', 'It is plum': 'background-color: plum', 'The sign is in the middle': 'justify-content: center', 'Also of the height': 'align-items: center' }), ...on('.line', { 'The line takes the rest': 'flex-grow: 1', 'It is 6 pixels high': 'height: 6px', 'It is dark': 'background-color: #1b1226' }), ...on('.done', { '40% are done': 'flex: 0 0 40%', 'They are plum': 'background-color: plum' })],
    }),
    styled('expert', 'On the phone', {
      html: ALL, before: upTo(C0, C1, C2, C3, C4, C5), after: upTo(C0, C1, C2, C3, C4, C5, C6),
      prompt: 'On a phone (`max-width: 500px`), the menu takes too much room. Put it on top:\n\n- `.middle` becomes a column\n- the `nav` gets `flex: none`, and is a row\n- `.help` stands on the right now. Its margin at the top is `0` again',
      hint: 'Four lines in three rules, plus the one that takes back the old margin.',
      tests: [['On a phone, the menu is on top', column('.middle > *', PHONE)], ['Its links stand side by side', row('nav > *', PHONE)], ['It isn\'t 120 pixels high', style('nav', 'flex-basis', 'auto', PHONE)], ['The old margin is gone', style('.help', 'margin-top', '0px', PHONE)], ['The help is on the right', has('\\.help', 'margin(-left)?', '[^;]*auto')], ['On a computer, the menu is still on the left', row('.middle > *')], ['The bar is still at the bottom', style('.middle', 'flex-grow', '1', PHONE)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does the program have the height `100vh`, and not the `min-height`?', ['So that the bar always stays visible, and only the list scrolls', 'So that it is higher', 'Because of the colors', 'It makes no difference'], 0, 'With `min-height`, the page would grow with every song.'),
    mc('What does `min-height: 0` on `.middle` allow?', ['That it is lower than its content', 'That it disappears', 'That it has no padding', 'That it is wider'], 0, 'Then `main` can scroll inside of it.'),
    mc('Why does the picture of a song have an empty `alt`?', ['The name stands right beside it', 'Songs have no pictures', 'It is a mistake', 'So that it loads faster'], 0, 'It is only decoration, so a screen reader can skip it.'),
    mc('How is the line that shows how much of the song is over made?', ['A container with one item of `40%`', 'A picture', 'Forty small boxes', 'A border'], 0, 'Change the percentage, and the song moves on.'),
    mc('What has to change for the link `Help` on the phone?', ['The auto margin goes from the top to the left', 'Its color', 'Its place in the HTML', 'Nothing'], 0, 'The main axis has turned.'),
    qShort('The long name of the song may get narrower than its text. Which property of `.words` do you set to `0` for that?', 'min-width', '`min-width: 0;` You will need this line again and again.'),
  ],
})
