// Boxes side quest (hard): A music player. Everything from the quest in one app-like screen.
import { attribute, codeHas, count, fits, makeProject, mc, order, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const song = (name, time, cls = '') => `    <div class="song${cls}">\n      <span class="name">${name}</span>\n      <span class="time">${time}</span>\n    </div>`
const COVER = '  <div class="cover">\n    <img src="mountain.svg" alt="Mountains with snow">\n    <div class="title">\n      <strong>Thin Air</strong>\n      <span>The Goats</span>\n    </div>\n  </div>'
const BAR = '  <div class="track">\n    <div class="done"></div>\n    <div class="knob"></div>\n  </div>'
const LIST = `  <div class="list">\n${[song('Base Camp', '2:51'), song('The Long and Winding Path to the Very Top', '4:20', ' now'), song('Snow in My Boots', '3:05'), song('Echo', '1:58'), song('Down Again', '3:44')].join('\n')}\n  </div>`
const wrap = (...parts) => `<div class="player">\n${parts.join('\n')}\n</div>`
const ROOT = '* {\n  box-sizing: border-box;\n}\n\nbody {\n  background-color: hsl(220 30% 88%);\n}'
const PLAYER = '.player {\n  max-width: 320px;\n  margin: 20px auto;\n  background-color: hsl(220 30% 14%);\n  color: white;\n  border-radius: 24px;\n  overflow: hidden;\n  box-shadow: 0 20px 50px rgb(0 0 0 / 40%);\n}'
const COVER_CSS = '.cover {\n  position: relative;\n}\n\n.cover img {\n  display: block;\n  width: 100%;\n  aspect-ratio: 1 / 1;\n  object-fit: cover;\n}\n\n.title {\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  padding: 48px 20px 16px;\n  background-image: linear-gradient(transparent, hsl(220 30% 14%));\n}\n\n.title strong {\n  display: block;\n  font-size: 1.5rem;\n}'
const TRACK = '.track {\n  position: relative;\n  height: 6px;\n  margin: 16px 20px;\n  background-color: hsl(220 20% 35%);\n  border-radius: 99px;\n}\n\n.done {\n  width: 40%;\n  height: 100%;\n  background-color: gold;\n  border-radius: 99px;\n}\n\n.knob {\n  position: absolute;\n  top: -5px;\n  left: 40%;\n  width: 16px;\n  height: 16px;\n  margin-left: -8px;\n  background-color: white;\n  border-radius: 50%;\n}'
const LIST_CSS = '.list {\n  max-height: 150px;\n  overflow: auto;\n}\n\n.song {\n  display: flex;\n  gap: 12px;\n  padding: 12px 20px;\n  border-top: 1px solid hsl(220 20% 25%);\n}\n\n.name {\n  flex: 1;\n  min-width: 0;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.now {\n  color: gold;\n}'

export default makeProject('hard', {
  id: 'proj_player',
  title: 'A music player',
  paragraphs: [
    'This is what the screen of a real app looks like: a cover, a title on it, a bar that shows how far the song is, and a list to scroll. It doesn\'t play anything, that would be a job for JavaScript. But everything that you **see** is made of boxes, and you know them all.',
    'Take it apart before you start:',
    '- the **player** is one box with round corners and a deep shadow\n- the **cover** is a square photo, with the title on a gradient\n- the **bar** is a thin box, with a second one in it that is as wide as the song is far, and a round knob on top\n- the **list** has a limit for its height, and long names end with three dots',
    `The knob is the tricky part. It should stand with its **middle** at 40%. But \`left: 40%\` puts its left edge there. So you pull it back by half its width, with a negative margin:\n\n${code4('.knob {', '  left: 40%;', '  width: 16px;', '  margin-left: -8px;', '}')}`,
  ],
  sandboxCode: page([ROOT, PLAYER, COVER_CSS, TRACK, LIST_CSS].join('\n\n'), wrap(COVER, BAR, LIST)),
  sandboxSnippets: [
    snippet('Only the bar', page(`body {\n  background-color: hsl(220 30% 14%);\n}\n\n${TRACK}`, BAR.replace(/^ {2}/gm, ''))),
    snippet('Without the negative margin', page(`body {\n  background-color: hsl(220 30% 14%);\n}\n\n${TRACK.replace('\n  margin-left: -8px;', '')}`, BAR.replace(/^ {2}/gm, ''))),
  ],
  challenges: [
    task('easy', 'The player', {
      prompt: 'Build the outer box `.player`:\n\n- at most `320px` wide, with a margin of `20px auto`\n- background `hsl(220 30% 14%)`, `white` text\n- corners of `24px` that cut whatever sticks out\n- it floats high: a shadow of `0 20px 50px` in black with `40%`',
      starter: page(ROOT, wrap(COVER)),
      hint: 'Seven lines in one rule. `overflow: hidden;` is for the corners.',
      solution: page([ROOT, PLAYER].join('\n\n'), wrap(COVER)),
      tests: [['It is at most 320 pixels wide', style('.player', 'max-width', '320px')], ['20 pixels above it', style('.player', 'margin-top', '20px')], ['It is in the middle', codeHas('margin[^;}]*auto')], ['Its background is right', style('.player', 'background-color', 'hsl(220 30% 14%)')], ['Its text is white', style('.player', 'color', 'white')], ['Its corners are round', style('.player', 'border-radius', '24px')], ['They cut what sticks out', codeHas('\\.player\\s*\\{[^}]*overflow\\s*:\\s*(hidden|clip)')], ['Its shadow is right', style('.player', 'box-shadow', '0 20px 50px rgb(0 0 0 / 40%)')]],
    }),
    task('medium', 'The cover', {
      prompt: 'The photo is a square that fills the player, isn\'t stretched, and has no gap below it.\n\nThe `.title` lies on its lower edge, from the left to the right, with a padding of `48px 20px 16px`, and a gradient from `transparent` to `hsl(220 30% 14%)`. In it, the `strong` element stands on its own line and is `1.5rem` big.',
      starter: page([ROOT, PLAYER].join('\n\n'), wrap(COVER)),
      hint: 'The title counts from `.cover`. The gradient ends in the color of the player, so that you can\'t see an edge.',
      solution: page([ROOT, PLAYER, COVER_CSS].join('\n\n'), wrap(COVER)),
      tests: [['The photo fills the player', style('.cover img', 'width', '100%')], ['It is a square', style('.cover img', 'aspect-ratio', '1 / 1')], ['It isn\'t stretched', style('.cover img', 'object-fit', 'cover')], ['There is no gap below it', style('.cover img', 'display', 'block')], ['The title counts from the cover', style('.cover', 'position', 'relative')], ['It is absolute', style('.title', 'position', 'absolute')], ['It lies at the lower edge', style('.title', 'bottom', '0px')], ['From the left', style('.title', 'left', '0px')], ['To the right', style('.title', 'right', '0px')], ['Its padding is right', style('.title', 'padding', '48px 20px 16px')], ['Its gradient is right', style('.title', 'background-image', 'linear-gradient(transparent, hsl(220 30% 14%))')], ['The name of the album stands on its own line', style('.title strong', 'display', 'block')], ['It is 24 pixels big', style('.title strong', 'font-size', '24px')]],
    }),
    task('medium', 'How far is the song?', {
      prompt: 'Now the bar:\n\n- `.track`: `6px` high, with a margin of `16px 20px`, background `hsl(220 20% 35%)`\n- `.done`: `40%` wide, `100%` high, `gold`\n- both are pills (`99px`)\n\nThe knob comes in the next step.',
      starter: page([ROOT, PLAYER, COVER_CSS].join('\n\n'), wrap(COVER, BAR)),
      hint: 'Both boxes have no text, so a fixed height is fine.',
      solution: page([ROOT, PLAYER, COVER_CSS, TRACK.replace(/\n\n\.knob[\s\S]*$/, '').replace('  position: relative;\n', '')].join('\n\n'), wrap(COVER, BAR)),
      tests: [['The track is 6 pixels high', style('.track', 'height', '6px')], ['Its margin is right', style('.track', 'margin', '16px 20px')], ['Its background is right', style('.track', 'background-color', 'hsl(220 20% 35%)')], ['The gold part is 40% wide', style('.done', 'width', '40%')], ['It is as high as the track', style('.done', 'height', '6px')], ['It is gold', style('.done', 'background-color', 'gold')], ['Both are pills', style('.track, .done', 'border-radius', '99px')]],
    }),
    task('hard', 'The knob', {
      prompt: 'Put the knob on the bar: a `white` circle of `16px`.\n\n- its middle stands at `40%`: `left` puts its left edge there, so pull it back by half its width with a negative margin\n- it is 10 pixels higher than the track, so it has to start `-5px` from the top to be in the middle',
      starter: page([ROOT, PLAYER, COVER_CSS, TRACK.replace(/\n\n\.knob[\s\S]*$/, '').replace('  position: relative;\n', '')].join('\n\n'), wrap(COVER, BAR)),
      hint: 'Relative outside, absolute inside: the track needs a new line, too. Half of 16 is 8.',
      solution: page([ROOT, PLAYER, COVER_CSS, TRACK].join('\n\n'), wrap(COVER, BAR)),
      tests: [['The knob counts from the track', style('.track', 'position', 'relative')], ['It is absolute', style('.knob', 'position', 'absolute')], ['Its left edge is at 40%', style('.knob', 'left', '40%')], ['It is pulled back by half its width', style('.knob', 'margin-left', '-8px')], ['It starts 5 pixels above the track', style('.knob', 'top', '-5px')], ['It is 16 pixels wide', style('.knob', 'width', '16px')], ['And 16 high', style('.knob', 'height', '16px')], ['It is round', style('.knob', 'border-radius', '50%')], ['It is white', style('.knob', 'background-color', 'white')]],
    }),
    task('hard', 'The songs', {
      prompt: 'The list of songs:\n\n- `.list`: at most `150px` high, and it scrolls\n- `.song`: a row with a gap of `12px`, a padding of `12px 20px`, and a line on top of `1px solid hsl(220 20% 25%)`\n- `.name`: takes the free space (`flex: 1`, with `min-width: 0`), stays in one line, and ends with three dots\n- the song with the class `now` is `gold`',
      starter: page([ROOT, PLAYER, COVER_CSS, TRACK].join('\n\n'), wrap(COVER, BAR, LIST)),
      hint: 'The three lines for the dots: `white-space`, `overflow` and `text-overflow`.',
      solution: page([ROOT, PLAYER, COVER_CSS, TRACK, LIST_CSS].join('\n\n'), wrap(COVER, BAR, LIST)),
      tests: [['The list is at most 150 pixels high', style('.list', 'max-height', '150px')], ['It scrolls', style('.list', 'overflow-y', 'auto')], ['Name and time stand side by side', row('.song:first-child > span')], ['12 pixels between them', style('.song', 'column-gap', '12px')], ['The padding is right', style('.song', 'padding', '12px 20px')], ['There is a line above each song', style('.song', 'border-top', '1px solid hsl(220 20% 25%)')], ['The names take the free space', style('.name', 'flex-grow', '1')], ['They stay in one line', style('.name', 'white-space', 'nowrap')], ['They are cut off', style('.name', 'overflow-x', 'hidden')], ['They end with three dots', style('.name', 'text-overflow', 'ellipsis')], ['This song is gold', style('.now', 'color', 'gold')], ['The others are white', style('.song:not(.now)', 'color', 'white')], ['It fits on a phone', fits(PHONE)]],
    }),
    task('expert', 'A small player, too', {
      prompt: 'When you read something else, the music goes on in a small bar at the bottom of the window. Build it from nothing, below the player:\n\n- a `div` with the class `mini`, and in it `cat.svg` with an `alt`, a `span.name` with `Night Shift for Piano and One Very Patient Cat`, and a `button` with the text `Stop`\n- `.mini`: `fixed`, at the bottom from the left to the right edge, on layer `1`, a row with a gap of `12px`, a padding of `10px`, background `hsl(220 30% 14%)`, `white` text\n- its picture: `44px` wide and high, not stretched, corners of `8px`\n- the page gets a padding of `80px` at the bottom, so that nothing is covered\n\nThe rule for `.name` works here, too.',
      starter: page([ROOT, PLAYER, COVER_CSS, TRACK, LIST_CSS].join('\n\n'), wrap(COVER, BAR, LIST)),
      hint: 'A row is `display: flex;`. With `align-items: center;` everything in it is at the same height, which looks better.',
      solution: page([ROOT.replace('background-color: hsl(220 30% 88%);', 'background-color: hsl(220 30% 88%);\n  padding-bottom: 80px;'), PLAYER, COVER_CSS, TRACK, LIST_CSS, '.mini {\n  position: fixed;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  z-index: 1;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 10px;\n  background-color: hsl(220 30% 14%);\n  color: white;\n}\n\n.mini img {\n  width: 44px;\n  height: 44px;\n  object-fit: cover;\n  border-radius: 8px;\n}'].join('\n\n'), `${wrap(COVER, BAR, LIST)}\n<div class="mini">\n  <img src="cat.svg" alt="A gray cat">\n  <span class="name">Night Shift for Piano and One Very Patient Cat</span>\n  <button>Stop</button>\n</div>`),
      tests: [['The picture is in the bar', attribute('.mini > img', 'src', 'cat.svg')], ['It has an `alt`', attribute('.mini > img', 'alt')], ['The name is right', text('.mini > .name', 'Night Shift for Piano and One Very Patient Cat')], ['The button says `Stop`', text('.mini > button', 'Stop')], ['Everything is in the right order', order('.player', '.mini', '.mini > img', '.mini > .name', '.mini > button')], ['The bar doesn\'t scroll', style('.mini', 'position', 'fixed')], ['It lies at the bottom', style('.mini', 'bottom', '0px')], ['From the left', style('.mini', 'left', '0px')], ['To the right', style('.mini', 'right', '0px')], ['It is on layer 1', style('.mini', 'z-index', '1')], ['Its parts stand in a row', row('.mini > *', PHONE)], ['12 pixels between them', style('.mini', 'column-gap', '12px')], ['Its padding is 10 pixels', style('.mini', 'padding', '10px')], ['Its background is right', style('.mini', 'background-color', 'hsl(220 30% 14%)')], ['Its text is white', style('.mini', 'color', 'white')], ['The picture is 44 pixels wide', style('.mini img', 'width', '44px')], ['And 44 high', style('.mini img', 'height', '44px')], ['It isn\'t stretched', style('.mini img', 'object-fit', 'cover')], ['Its corners are round', style('.mini img', 'border-radius', '8px')], ['There is room at the end of the page', style('body', 'padding-bottom', '80px')], ['The player is still there', count('.player .song', 5)], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does the knob have `margin-left: -8px`?', ['So that its middle, and not its left edge, is at 40%', 'So that it is 8 pixels smaller', 'So that it moves by itself', 'So that it is behind the bar'], 0, '8 pixels are half of its width.'),
    mc('The song is at 75%. Which two values change?', ['The `width` of the gold part, and the `left` of the knob', 'The `height` of the track, and its color', 'The `top` of the knob, and its size', 'Only the width of the player'], 0, 'Both say how far the song is. JavaScript would change them while it plays.'),
    mc('Why does the gradient end in the color of the player?', ['You can\'t see where the photo ends', 'Gradients need two equal colors', 'The photo loads faster', 'The text gets larger'], 0, 'Cover and player flow into each other.'),
    mc('The list has a `max-height`. What happens if there are only two songs?', ['The box is just as high as the two songs', 'The box is still 150 pixels high', 'The songs are stretched', 'There is an error'], 0, '`max-height` is only a limit. With `height`, there would be an empty space.'),
    mc('What does the page need because of the small bar at the bottom?', ['A padding at the bottom, or the last lines are covered', 'A larger title', 'A second player', 'Nothing'], 0, 'A fixed bar is out of the flow.'),
    qShort('A knob is 20 pixels wide, and its middle should be at `left: 50%`. Which `margin-left` does it need? Write it with `px`.', '-10px', 'Half of 20, to the left.', shows('<style>div { width: 20px; margin-left: -10px; }</style><div></div>', style('div', 'margin-left', '-10px'))),
  ],
})

/** CSS alone, as text without a "Try it" button. */
function code4(...lines) {
  return `\`\`\`text\n${lines.join('\n')}\n\`\`\``
}
