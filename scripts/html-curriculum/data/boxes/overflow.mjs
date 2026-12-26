// Boxes: Too much content. overflow, scrolling inside a box, cutting text with three dots.
import { code, codeHas, count, fits, makeTopic, mc, MDN, page, PHONE, qShort, row, shows, snippet, style, task, text } from '../_builders.mjs'

const LONG = '<div class="box">\n  <p>One: put the kettle on.</p>\n  <p>Two: wait.</p>\n  <p>Three: forget about it.</p>\n  <p>Four: put the kettle on again.</p>\n  <p>Five: stay there this time.</p>\n</div>'
const DAYS = `<div class="days">\n${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => `  <div class="day">${day}</div>`).join('\n')}\n</div>`

export default makeTopic({
  id: 'overflow',
  title: 'Too much content',
  paragraphs: [
    'Sometimes there is more in a box than fits. Normally, the content simply runs out of it and covers what comes next. `overflow` says what should happen instead.',
    `- \`visible\`: it runs out (this is the normal value)\n- \`hidden\`: whatever is too much is cut off\n- \`auto\`: the box can be scrolled, if there is too much\n- \`scroll\`: it always has a scroll bar`,
    `\`auto\` is the one you will need most. A list of messages, for example, gets a limit for its height, and scrolls inside:\n\n${code('<style>', '  .box {', '    max-height: 90px;', '    overflow: auto;', '    border: 1px solid gray;', '    padding: 8px;', '  }', '</style>', '', '<div class="box">', '  <p>One</p>', '  <p>Two</p>', '  <p>Three</p>', '  <p>Four</p>', '</div>')}`,
    'It works only with a limit. Without `height` or `max-height`, the box just grows, and there is nothing to scroll.',
    'Be careful with `hidden`: what is cut off can\'t be read by anyone. It is good for one thing above all: round corners. A picture or a colored bar in a round box sticks out at the corners, and `overflow: hidden` cuts it to shape.',
    '**Sideways** there is `overflow-x: auto`. On a phone, a wide table or a row of pictures can then be pushed to the side, while the page itself stays still.',
    `**Three dots.** If a title has only one line, you can end it with "…". That takes three lines of CSS, which always go together:\n\n${code('<style>', '  .title {', '    width: 180px;', '    white-space: nowrap;', '    overflow: hidden;', '    text-overflow: ellipsis;', '  }', '</style>', '', '<p class="title">The long way home through the snow</p>')}`,
    '`white-space: nowrap` means: no line breaks. The second line cuts, and the third one draws the dots.',
  ],
  sandboxCode: page('.box {\n  max-height: 120px;\n  overflow: auto;\n  border: 1px solid gray;\n  padding: 8px;\n}', LONG),
  sandboxSnippets: [
    snippet('Visible, hidden, auto', page('div {\n  height: 40px;\n  width: 140px;\n  background-color: pink;\n  margin-bottom: 50px;\n}\n\n.b {\n  overflow: hidden;\n}\n\n.c {\n  overflow: auto;\n}', '<div class="a">visible: this text is too long for its box</div>\n<div class="b">hidden: this text is too long for its box</div>\n<div class="c">auto: this text is too long for its box</div>')),
    snippet('Push me to the side', page('.days {\n  display: flex;\n  gap: 8px;\n  overflow-x: auto;\n}\n\n.day {\n  background-color: gold;\n  padding: 20px 30px;\n}', DAYS)),
    snippet('Round corners', page('.card {\n  width: 200px;\n  border-radius: 20px;\n  background-color: lightgray;\n  margin-bottom: 12px;\n}\n\n.good {\n  overflow: hidden;\n}\n\n.top {\n  background-color: teal;\n  height: 40px;\n}', '<div class="card">\n  <div class="top"></div>\n  <p>Sharp at the top</p>\n</div>\n<div class="card good">\n  <div class="top"></div>\n  <p>Round everywhere</p>\n</div>')),
  ],
  readMore: MDN('Learn_web_development/Core/Styling_basics/Overflow', 'MDN: Overflowing content'),
  challenges: [
    task('easy', 'Scroll inside', {
      prompt: 'The list is limited to `110px`, but its text runs out at the bottom. Let the box scroll when there is too much.',
      starter: page('.box {\n  max-height: 110px;\n  border: 1px solid gray;\n  padding: 8px;\n}', LONG),
      hint: '`overflow` with the value `auto`.',
      solution: page('.box {\n  max-height: 110px;\n  border: 1px solid gray;\n  padding: 8px;\n  overflow: auto;\n}', LONG),
      tests: [['The box can be scrolled', style('.box', 'overflow-y', 'auto')], ['It still has its limit', style('.box', 'max-height', '110px')], ['All the steps are there', count('.box > p', 5)]],
    }),
    task('easy', 'Round everywhere', {
      prompt: 'The card is round, but its colored bar has sharp corners. Cut off whatever sticks out of the card.',
      starter: page('.card {\n  width: 220px;\n  border-radius: 24px;\n  background-color: honeydew;\n}\n\n.bar {\n  height: 50px;\n  background-color: seagreen;\n}\n\n.text {\n  padding: 16px;\n}', '<div class="card">\n  <div class="bar"></div>\n  <div class="text">Botanical garden</div>\n</div>'),
      hint: 'One line in the rule for `.card`.',
      solution: page('.card {\n  width: 220px;\n  border-radius: 24px;\n  background-color: honeydew;\n  overflow: hidden;\n}\n\n.bar {\n  height: 50px;\n  background-color: seagreen;\n}\n\n.text {\n  padding: 16px;\n}', '<div class="card">\n  <div class="bar"></div>\n  <div class="text">Botanical garden</div>\n</div>'),
      tests: [['The card cuts off what sticks out', codeHas('\\.card\\s*\\{[^}]*overflow\\s*:\\s*(hidden|clip)')], ['Its corners are still round', style('.card', 'border-radius', '24px')], ['The bar has no corners of its own', style('.bar', 'border-radius', '0px')]],
    }),
    task('easy', 'There is no limit', {
      prompt: 'This box should scroll, but it just gets longer and longer. Something is missing: give it a height of at most `100px`.',
      starter: page('.box {\n  overflow: auto;\n  background-color: lightyellow;\n}', LONG),
      hint: 'A limit for the height is `max-height`.',
      solution: page('.box {\n  overflow: auto;\n  max-height: 100px;\n  background-color: lightyellow;\n}', LONG),
      tests: [['It is at most 100 pixels high', style('.box', 'max-height', '100px')], ['It can be scrolled', style('.box', 'overflow-y', 'auto')]],
    }),
    task('medium', 'A row for the thumb', {
      prompt: 'Seven days don\'t fit next to each other on a phone. Let the row be pushed to the side, while the page itself stays still.',
      starter: page('.days {\n  display: flex;\n  gap: 8px;\n}\n\n.day {\n  background-color: lightskyblue;\n  padding: 16px 24px;\n}', DAYS),
      hint: '`overflow-x: auto;` belongs to the row, not to the days.',
      solution: page('.days {\n  display: flex;\n  gap: 8px;\n  overflow-x: auto;\n}\n\n.day {\n  background-color: lightskyblue;\n  padding: 16px 24px;\n}', DAYS),
      tests: [['The row can be pushed to the side', style('.days', 'overflow-x', 'auto')], ['The page stays still on a phone', fits(PHONE)], ['The days still stand in a row', row('.day', PHONE)], ['Their padding is the same', style('.day', 'padding', '16px 24px')]],
    }),
    task('medium', 'Three dots', {
      prompt: 'The title of the song is too long for its line. Let it stay in **one** line and end with three dots.',
      starter: page('.song {\n  width: 200px;\n  background-color: lavender;\n  padding: 8px;\n}', '<div class="song">The Ballad of the Very Tired Lighthouse Keeper</div>'),
      hint: 'Three lines that go together: `white-space: nowrap;`, `overflow: hidden;` and `text-overflow: ellipsis;`.',
      solution: page('.song {\n  width: 200px;\n  background-color: lavender;\n  padding: 8px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}', '<div class="song">The Ballad of the Very Tired Lighthouse Keeper</div>'),
      tests: [['There are no line breaks', style('.song', 'white-space', 'nowrap')], ['What is too much is cut off', codeHas('overflow(-x)?\\s*:\\s*(hidden|clip)')], ['It ends with three dots', style('.song', 'text-overflow', 'ellipsis')], ['The whole title is still in the HTML', text('.song', 'The Ballad of the Very Tired Lighthouse Keeper')]],
    }),
    task('medium', 'Which one is missing?', {
      prompt: 'In all three titles the dots don\'t appear, and each time another line is missing. Add it.',
      starter: page('p {\n  width: 160px;\n  background-color: mistyrose;\n}\n\n.a {\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.b {\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n\n.c {\n  white-space: nowrap;\n  overflow: hidden;\n}', '<p class="a">How to talk to a goose in winter</p>\n<p class="b">How to talk to a goose in spring</p>\n<p class="c">How to talk to a goose in summer</p>'),
      hint: 'You need `white-space`, `overflow` and `text-overflow`. Look which of the three each rule lacks.',
      solution: page('p {\n  width: 160px;\n  background-color: mistyrose;\n}\n\n.a {\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.b {\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.c {\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}', '<p class="a">How to talk to a goose in winter</p>\n<p class="b">How to talk to a goose in spring</p>\n<p class="c">How to talk to a goose in summer</p>'),
      tests: [['Title A has no line breaks', style('.a', 'white-space', 'nowrap')], ['Title B is cut off', style('.b', 'overflow-x', 'hidden')], ['Title C ends with dots', style('.c', 'text-overflow', 'ellipsis')], ['All three have all three lines', style('p', 'text-overflow', 'ellipsis')], ['All are cut off', style('p', 'overflow-x', 'hidden')], ['None has line breaks', style('p', 'white-space', 'nowrap')]],
    }),
    task('hard', 'A chat window', {
      prompt: 'Build a window for messages:\n\n- `.chat`: `280px` wide, a border of `1px solid gray`, round corners of `12px`, and nothing sticks out at them\n- `.top`: background `rebeccapurple`, `white` text, a padding of `10px`\n- `.messages`: at most `120px` high, with a padding of `10px`, and it scrolls. The top part always stays where it is',
      starter: page('', '<div class="chat">\n  <div class="top">Grandpa</div>\n  <div class="messages">\n    <p>How do I turn the phone off?</p>\n    <p>Hello?</p>\n    <p>It is ringing.</p>\n    <p>Now it is taking photos.</p>\n  </div>\n</div>'),
      hint: 'The outer box gets `overflow: hidden;` for its corners. The inner one gets `overflow: auto;` and the limit.',
      solution: page('.chat {\n  width: 280px;\n  border: 1px solid gray;\n  border-radius: 12px;\n  overflow: hidden;\n}\n\n.top {\n  background-color: rebeccapurple;\n  color: white;\n  padding: 10px;\n}\n\n.messages {\n  max-height: 120px;\n  padding: 10px;\n  overflow: auto;\n}', '<div class="chat">\n  <div class="top">Grandpa</div>\n  <div class="messages">\n    <p>How do I turn the phone off?</p>\n    <p>Hello?</p>\n    <p>It is ringing.</p>\n    <p>Now it is taking photos.</p>\n  </div>\n</div>'),
      tests: [['The window is 280 pixels wide', style('.chat', 'width', '280px')], ['It has its border', style('.chat', 'border', '1px solid gray')], ['Its corners are round', style('.chat', 'border-radius', '12px')], ['Nothing sticks out at them', codeHas('\\.chat\\s*\\{[^}]*overflow\\s*:\\s*(hidden|clip)')], ['The top is purple', style('.top', 'background-color', 'rebeccapurple')], ['Its text is white', style('.top', 'color', 'white')], ['The messages are at most 120 pixels high', style('.messages', 'max-height', '120px')], ['They can be scrolled', style('.messages', 'overflow-y', 'auto')], ['Both have a padding of 10 pixels', style('.top, .messages', 'padding', '10px')]],
    }),
    task('hard', 'Pictures in a row', {
      prompt: 'Three pictures in a row that you can push to the side:\n\n- `.strip`: a row, a gap of `10px`, sideways scrolling, a padding of `10px`\n- each picture is `200px` wide. In a flex row, pictures get squeezed if there is no room, so give them `flex-shrink: 0` as well',
      starter: page('', '<div class="strip">\n  <img src="beach.svg" alt="A beach with an umbrella">\n  <img src="mountain.svg" alt="Mountains with snow">\n  <img src="cat.svg" alt="A gray cat">\n</div>'),
      hint: 'One rule for `.strip`, with `overflow-x`, and one for `.strip img`.',
      solution: page('.strip {\n  display: flex;\n  gap: 10px;\n  overflow-x: auto;\n  padding: 10px;\n}\n\n.strip img {\n  width: 200px;\n  flex-shrink: 0;\n}', '<div class="strip">\n  <img src="beach.svg" alt="A beach with an umbrella">\n  <img src="mountain.svg" alt="Mountains with snow">\n  <img src="cat.svg" alt="A gray cat">\n</div>'),
      tests: [['The strip can be pushed to the side', style('.strip', 'overflow-x', 'auto')], ['The pictures stand in a row on a phone', row('.strip img', PHONE)], ['Each is 200 pixels wide, on a phone as well', style('.strip img', 'width', '200px', PHONE)], ['They don\'t get squeezed', style('.strip img', 'flex-shrink', '0')], ['They are 10 pixels apart', style('.strip', 'column-gap', '10px')], ['The page stays still on a phone', fits(PHONE)]],
    }),
    task('expert', 'A playlist', {
      prompt: 'Style this playlist:\n\n- `.list`: at most `300px` wide and `130px` high, it scrolls, with a border of `1px solid silver`\n- `.song`: a row with a gap of `10px`, a padding of `10px`, and a line of `1px solid silver` below it\n- `.name`: takes the free space (`flex: 1`), stays in one line, and ends with three dots. In a flex row it needs `min-width: 0` for that, too\n- `.time`: `gray`',
      starter: page('', `<div class="list">\n${[['Rain on a Tin Roof in the Middle of the Night', '3:12'], ['Tuesday', '2:40'], ['My Neighbor Plays the Tuba and I Play Dead', '4:05'], ['Nine Lives', '3:33']].map(([name, time]) => `  <div class="song">\n    <span class="name">${name}</span>\n    <span class="time">${time}</span>\n  </div>`).join('\n')}\n</div>`),
      hint: 'The three lines for the dots go into `.name`, together with `flex: 1;` and `min-width: 0;`.',
      solution: page('.list {\n  max-width: 300px;\n  max-height: 130px;\n  overflow: auto;\n  border: 1px solid silver;\n}\n\n.song {\n  display: flex;\n  gap: 10px;\n  padding: 10px;\n  border-bottom: 1px solid silver;\n}\n\n.name {\n  flex: 1;\n  min-width: 0;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.time {\n  color: gray;\n}', `<div class="list">\n${[['Rain on a Tin Roof in the Middle of the Night', '3:12'], ['Tuesday', '2:40'], ['My Neighbor Plays the Tuba and I Play Dead', '4:05'], ['Nine Lives', '3:33']].map(([name, time]) => `  <div class="song">\n    <span class="name">${name}</span>\n    <span class="time">${time}</span>\n  </div>`).join('\n')}\n</div>`),
      tests: [['The list is at most 300 pixels wide', style('.list', 'max-width', '300px')], ['And at most 130 high', style('.list', 'max-height', '130px')], ['It can be scrolled', style('.list', 'overflow-y', 'auto')], ['Name and time stand side by side', row('.song:first-child > span')], ['The names stay in one line', style('.name', 'white-space', 'nowrap')], ['They end with three dots', style('.name', 'text-overflow', 'ellipsis')], ['They are cut off', style('.name', 'overflow-x', 'hidden')], ['They take the free space', style('.name', 'flex-grow', '1')], ['There is a line below each song', style('.song', 'border-bottom', '1px solid silver')], ['The times are gray', style('.time', 'color', 'gray')], ['There are still four songs', count('.song', 4)]],
    }),
    task('expert', 'What was cut off?', {
      prompt: 'Somebody wrote `overflow: hidden` everywhere, and now half of the page can\'t be read. Repair it:\n\n- `.rules`: no fixed height, so that you can see all the text. It needs no `overflow` at all\n- `.names`: stays `90px` high, but scrolls\n- `.photo`: keeps `hidden`, because here it cuts the round corners',
      starter: page('.rules {\n  height: 40px;\n  overflow: hidden;\n  background-color: lightyellow;\n}\n\n.names {\n  height: 90px;\n  overflow: hidden;\n  border: 1px solid gray;\n}\n\n.photo {\n  width: 200px;\n  border-radius: 30px;\n  overflow: hidden;\n}\n\n.photo img {\n  width: 200px;\n  display: block;\n}', '<div class="rules">\n  <p>No running. No diving. No sharks, except on Fridays.</p>\n  <p>Children only with an adult.</p>\n</div>\n<div class="names">\n  <p>Ann</p>\n  <p>Bilal</p>\n  <p>Chen</p>\n  <p>Dora</p>\n</div>\n<div class="photo">\n  <img src="beach.svg" alt="A beach with an umbrella">\n</div>'),
      hint: 'Delete two lines from the first rule, and change one word in the second.',
      solution: page('.rules {\n  background-color: lightyellow;\n}\n\n.names {\n  height: 90px;\n  overflow: auto;\n  border: 1px solid gray;\n}\n\n.photo {\n  width: 200px;\n  border-radius: 30px;\n  overflow: hidden;\n}\n\n.photo img {\n  width: 200px;\n  display: block;\n}', '<div class="rules">\n  <p>No running. No diving. No sharks, except on Fridays.</p>\n  <p>Children only with an adult.</p>\n</div>\n<div class="names">\n  <p>Ann</p>\n  <p>Bilal</p>\n  <p>Chen</p>\n  <p>Dora</p>\n</div>\n<div class="photo">\n  <img src="beach.svg" alt="A beach with an umbrella">\n</div>'),
      tests: [['The rules aren\'t cut off', style('.rules', 'overflow-y', 'visible')], ['They have no fixed height', codeHas('^(?![\\s\\S]*\\.rules\\s*\\{[^}]*[^-]height)')], ['The names can be scrolled', style('.names', 'overflow-y', 'auto')], ['They are still 90 pixels high', style('.names', 'height', '90px')], ['The photo still cuts its corners', style('.photo', 'overflow-y', 'hidden')], ['They are still round', style('.photo', 'border-radius', '30px')]],
    }),
  ],
  questions: [
    mc('What happens to too much text if you say nothing?', ['It runs out of the box', 'It is cut off', 'The box can be scrolled', 'It gets smaller'], 0, 'The normal value of `overflow` is `visible`.', shows('<p>a</p>', style('p', 'overflow-y', 'visible'))),
    mc('What does `overflow: auto` do?', ['The box can be scrolled if there is too much', 'The box always grows', 'The text is made shorter', 'The box scrolls by itself'], 0, 'If everything fits, there is no scroll bar.'),
    mc('A box has `overflow: auto`, but never scrolls. What is missing?', ['A limit for its height', 'A border', 'More text', 'A shadow'], 0, 'Without `height` or `max-height` it just grows.'),
    mc('When is `overflow: hidden` a good idea?', ['To cut a picture to the round corners of a card', 'For a long article', 'For the rules of a pool', 'For the whole page, always'], 0, 'Never hide something that people want to read.'),
    mc('Which three lines give a title its three dots?', ['`white-space`, `overflow`, `text-overflow`', '`width`, `height`, `margin`', '`text-align`, `color`, `overflow`', '`display`, `padding`, `border`'], 0, 'No line breaks, cut off, draw the dots.'),
    mc('What does `white-space: nowrap` mean?', ['The text gets no line breaks', 'The text has no spaces', 'The background is white', 'The box has no margin'], 0, 'All the text stays in one line.', shows('<style>p { white-space: nowrap; }</style><p>a</p>', style('p', 'white-space', 'nowrap'))),
    mc('A wide row of pictures should be pushed to the side on a phone. What does the row need?', ['`overflow-x: auto`', '`overflow-y: hidden`', '`width: 2000px`', '`display: none`'], 0, 'The page itself then stays still.'),
    mc('`overflow-y` is for which direction?', ['Up and down', 'Left and right', 'Both', 'Neither'], 0, '`x` is sideways, `y` is up and down.'),
    qShort('Which property says what happens to content that doesn\'t fit?', 'overflow', 'For example `overflow: auto;`'),
  ],
})
