// Flexbox side quest (easy): The board at the harbor. Rows in a column, with everything in its place.
import { column, count, fits, gap, makeProject, mc, page, PHONE, qShort, row, snippet, style, task, text } from '../_builders.mjs'
import { on, sheet, styled } from '../_css.mjs'

const trip = (time, place, words, cls = '') => `  <div class="trip${cls}">\n    <span class="time">${time}</span>\n    <div class="words">\n      <strong>${place}</strong>\n      <span>${words}</span>\n    </div>\n    <span class="gate">${{ '9:05': 'A', '9:40': 'B', '10:15': 'A' }[time]}</span>\n  </div>`
const TRIPS = [trip('9:05', 'Gull Island', 'on time'), trip('9:40', 'North Bay', 'waits for the captain', ' late'), trip('10:15', 'Far Rock', 'on time, if it is still there')]
const HTML = `<div class="board">\n${TRIPS.join('\n')}\n</div>`
const FULL = `<header>\n  <h1>Harbor</h1>\n  <span>Tuesday</span>\n</header>\n${HTML}`
const S1 = 'body{background-color:#10243a;color:white}'
const S2 = '.board{display:flex;flex-direction:column;gap:10px}'
const S3 = '.trip{display:flex;align-items:center;gap:14px;padding:12px;background-color:#1d3a5a;border-radius:10px}'
const S4 = '.words{flex:1;display:flex;flex-direction:column;gap:2px} .time{flex:0 0 52px;font-size:20px;font-weight:700}'
const S5 = '.gate{display:flex;justify-content:center;align-items:center;flex-shrink:0;width:36px;height:36px;border-radius:8px;background-color:gold;color:black}'
const S6 = 'header{display:flex;justify-content:space-between;align-items:baseline} .late .time{color:tomato}'
const upTo = (...parts) => sheet(parts.join(' '))

export default makeProject('easy', {
  id: 'proj_ferry',
  title: 'The board at the harbor',
  paragraphs: [
    'Three ferries leave this morning. You build the board on which people see when, where, and from which gate.',
    'It is a column of rows, and in each row there is another column. Exactly what you have learned:',
    '- the **board** is a column\n- each **trip** is a row: the time, the words, and the gate\n- the **words** are a column again\n- the letter of the **gate** stands in the very middle of a small sign',
    'Each step adds one part. Compare with the goal after every step.',
  ],
  sandboxCode: page(upTo(S1, S2, S3, S4, S5, S6), FULL),
  sandboxSnippets: [
    snippet('Only the HTML', FULL),
    snippet('A light board', page(upTo(S1, S2, S3, S4, S5, S6).replace('#10243a', 'aliceblue').replace('#1d3a5a', 'white').replace('color: white', 'color: black'), FULL)),
  ],
  challenges: [
    styled('easy', 'Below each other', {
      html: HTML, before: upTo(S1), after: upTo(S1, S2),
      prompt: 'Make `.board` a column with a gap of `10px`.',
      hint: '`display`, `flex-direction` and `gap`.',
      tests: [['The trips stand below each other', column('.trip')], ['They are 10 pixels apart', gap('.trip', 10)], ['The board is a flex column', style('.board', 'flex-direction', 'column')]],
    }),
    styled('easy', 'Each trip is a row', {
      html: HTML, before: upTo(S1, S2), after: upTo(S1, S2, S3),
      prompt: 'Each `.trip` is a row: everything at the same height in the middle, gap `14px`, padding `12px`, on `#1d3a5a`, with corners of `10px`.',
      hint: 'Two lines for the row, one for the gap, and three for the look.',
      tests: [['The parts of a trip stand side by side', row('.trip:first-child > *')], ...on('.trip', { 'At the same height': 'align-items: center', 'The gap is 14 pixels': 'column-gap: 14px', 'The padding is 12 pixels': 'padding: 12px', 'The background is right': 'background-color: #1d3a5a', 'The corners are round': 'border-radius: 10px' })],
    }),
    styled('medium', 'Time and words', {
      html: HTML, before: upTo(S1, S2, S3), after: upTo(S1, S2, S3, S4),
      prompt: 'The words don\'t stand exactly below each other yet, because `10:15` is wider than `9:05`:\n\n- `.time` is always `52px` wide (it doesn\'t grow and doesn\'t shrink), `20px` large, with the weight `700`\n- `.words` takes the rest. It is a column with a gap of `2px`',
      hint: '`flex: 0 0 52px;` for the time.',
      tests: [...on('.time', { 'The time is always 52 pixels wide': 'flex: 0 0 52px', 'It is large': 'font-size: 20px', 'It is bold': 'font-weight: 700' }), ['The words take the rest', style('.words', 'flex-grow', '1')], ['They stand below each other', column('.trip:first-child .words > *')], ['2 pixels between them', style('.words', 'row-gap', '2px')], ['It fits on a phone', fits(PHONE)]],
    }),
    styled('medium', 'The sign of the gate', {
      html: HTML, before: upTo(S1, S2, S3, S4), after: upTo(S1, S2, S3, S4, S5),
      prompt: 'The letter of the gate stands in the very middle of a sign: `36px` wide and high, `gold` with `black` text, corners of `8px`. The sign never shrinks.',
      hint: 'The three lines for the perfect middle, and `flex-shrink: 0;`.',
      tests: [...on('.gate', { 'The sign is a container': 'display: flex', 'The letter is in the middle': 'justify-content: center', 'Also of the height': 'align-items: center', 'It is 36 pixels wide': 'width: 36px', 'And 36 high': 'height: 36px', 'It never shrinks': 'flex-shrink: 0', 'It is gold': 'background-color: gold', 'Its letter is black': 'color: black', 'Its corners are round': 'border-radius: 8px' })],
    }),
    task('hard', 'One more ferry', {
      prompt: 'Write the HTML for a fourth trip, at the end of the board: time `11:00`, to `Little Reef`, with the words `sold out`, from gate `C`. Give it the class `full` as well as `trip`.\n\nIn the CSS, trips with the class `full` get the `opacity` `0.5`.',
      starter: page(upTo(S1, S2, S3, S4, S5), HTML),
      hint: 'Copy one of the trips, and change the four texts.',
      solution: page(upTo(S1, S2, S3, S4, S5, '.full{opacity:0.5}'), HTML.replace(/\n<\/div>$/, `\n${trip('9:05', 'Little Reef', 'sold out', ' full').replace('9:05', '11:00').replace('>A<', '>C<')}\n</div>`)),
      tests: [['There are four trips', count('.board > .trip', 4)], ['The last one is at 11', text('.trip:nth-child(4) > .time', '11:00')], ['It goes to Little Reef', text('.trip:nth-child(4) > .words > strong', 'Little Reef')], ['It is sold out', text('.trip:nth-child(4) > .words > strong + span', 'sold out')], ['It leaves from gate C', text('.trip:nth-child(4) > .gate', 'C')], ['It has the class `full`', count('.trip.full:nth-child(4)', 1)], ['It is pale', style('.full', 'opacity', '0.5')], ['The others aren\'t', style('.trip:not(.full)', 'opacity', '1')]],
    }),
    task('expert', 'The head of the board', {
      prompt: 'Write a `header` above the board: an `h1` with `Harbor`, and a `span` with `Tuesday`. One stands on the left, the other on the right, and both words stand on the same **baseline**.\n\nOne trip has the class `late`. Its time is `tomato`, and only its time.',
      starter: page(upTo(S1, S2, S3, S4, S5), HTML),
      hint: '`justify-content` and `align-items` for the header. For the late time: `.late .time`.',
      solution: page(upTo(S1, S2, S3, S4, S5, S6), FULL),
      tests: [['The heading stands in the header', text('body > header > h1', 'Harbor')], ['The day stands behind it', text('header > h1 + span', 'Tuesday')], ['The header is above the board', count('header + .board', 1)], ...on('header', { 'One left, one right': 'justify-content: space-between', 'On the same baseline': 'align-items: baseline' }), ['They stand side by side', row('header > *')], ['The late time is red', style('.late .time', 'color', 'tomato')], ['The other times aren\'t', style('.trip:not(.late) .time', 'color', 'white')], ['The place of the late trip isn\'t, either', style('.late strong', 'color', 'white')], ['It fits on a phone', fits(PHONE)]],
    }),
  ],
  questions: [
    mc('Why does the time get a fixed width?', ['So that the places stand exactly below each other', 'So that it is easier to read aloud', 'Because numbers need one', 'So that the gate is larger'], 0, 'Every row is a container of its own, and doesn\'t know about the others.'),
    mc('Which part of a trip has `flex: 1`?', ['The words', 'The time', 'The gate', 'All three'], 0, 'They take the rest, so the gate stands on the right.'),
    mc('How many kinds of containers are there on this board?', ['Several: the board, the trips, the words, the gates, and the header', 'One', 'Two', 'None'], 0, 'Containers in containers.'),
    mc('Why does the gate have `flex-shrink: 0`?', ['A long text would otherwise squeeze it', 'So that it can grow', 'So that it is gold', 'So that it stands on the right'], 0, 'The sign should stay a square.'),
    mc('What does `align-items: baseline` do in the header?', ['The large and the small word stand on one line', 'Both words get equally large', 'Both words stand at the top', 'It draws a line'], 0, 'As if they were written on ruled paper.'),
    qShort('Which value of `justify-content` puts `Harbor` on the left and `Tuesday` on the right?', 'space-between', 'All the space lies between the two.'),
  ],
})
