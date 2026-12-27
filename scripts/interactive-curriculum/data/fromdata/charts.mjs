// Pages from data: Charts. Bars, scales, labels, stacked, pie with conic-gradient, line with SVG, changing data.
import { after, attribute, click, code, codeHas, count, exists, live, logged, makeTopic, mc, MDN, qShort, snippet, style, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'
import { EL } from './edit.mjs'

const RAIN = 'const rain = [\n  { month: "Jan", mm: 40 },\n  { month: "Feb", mm: 80 },\n  { month: "Mar", mm: 20 },\n]'
const CHART = '<div id="chart"></div>'
const CSS = '.bar {\n  margin: 4px 0;\n  padding: 4px;\n  box-sizing: border-box;\n  background-color: skyblue;\n  white-space: nowrap;\n}'
const MOST = 'const most = Math.max(...rain.map((one) => one.mm))'
const BARS = 'document.querySelector("#chart").replaceChildren(...rain.map((one) => {\n  const bar = el("div", { className: "bar" }, one.month)\n  bar.style.width = `${one.mm / most * 100}%`\n  return bar\n}))'
const SVG = '<svg id="chart" viewBox="0 0 100 50" role="img" aria-label="Temperature">\n  <polyline id="line" fill="none" stroke="crimson" stroke-width="1" points=""></polyline>\n</svg>'

export default makeTopic({
  id: 'draw_charts',
  title: 'Charts',
  paragraphs: [
    'A picture says more than a column of numbers. For simple charts, you need no library: a bar is a `div` whose width comes from the data.',
    code(MOST, '', 'bar.style.width = `${one.mm / most * 100}%`'),
    '**The largest value is 100%.** All the others are a part of it. So the chart always fits, whatever the numbers are.',
    '**Start at 0.** If the bars started at 30, then 40 would look twice as long as 35. That is a popular trick for cheating.',
    '**Write the numbers next to it.** Colors and lengths alone don\'t help everybody. A screen reader reads the text.',
    '**Standing bars:** a box with `display: flex` and `align-items: end`, and `height` instead of `width`.',
    '**A circle** can be drawn with CSS: `conic-gradient(tomato 0% 30%, skyblue 30% 100%)`. Each part begins where the last one has ended.',
    '**A line** is drawn with SVG: `<polyline points="0,50 50,20 100,35">`. These are places, `x,y`, one after the other. `y` grows downwards, so turn it around: `50 - value`.',
  ],
  sandboxCode: live(CHART, script(RAIN, EL, MOST, BARS), CSS),
  sandboxSnippets: [
    snippet('A line', live(SVG, 'const degrees = [10, 25, 18, 40, 30]\nconst points = degrees.map((value, i) => `${i * 25},${50 - value}`)\ndocument.querySelector("#line").setAttribute("points", points.join(" "))')),
    snippet('A circle', live('<div id="pie"></div>', 'const part = 30\ndocument.querySelector("#pie").style.background = `conic-gradient(tomato 0% ${part}%, skyblue ${part}% 100%)`', '#pie {\n  width: 160px;\n  height: 160px;\n  border-radius: 50%;\n}')),
  ],
  readMore: MDN('Web/SVG/Reference/Element/polyline', 'MDN: polyline'),
  challenges: [
    task('easy', 'As wide as it rains', {
      prompt: 'The bars are there, but all are equally wide. Set the `width` of each: the value in percent of `most`.',
      ...both(CHART, script(RAIN, EL, MOST, BARS.replace('\n  bar.style.width = `${one.mm / most * 100}%`', '')), script(RAIN, EL, MOST, BARS), CSS),
      hint: '`bar.style.width = `${one.mm / most * 100}%``',
      tests: [['Half', attribute('.bar:nth-child(1)', 'style', 'width: 50%;')], ['The largest', attribute('.bar:nth-child(2)', 'style', 'width: 100%;')], ['A quarter', attribute('.bar:nth-child(3)', 'style', 'width: 25%;')]],
    }),
    task('easy', 'With numbers', {
      prompt: 'Next to the month, also write the value: `Feb: 80 mm`.',
      ...both(CHART, script(RAIN, EL, MOST, BARS), script(RAIN, EL, MOST, BARS.replace('one.month)', '`${one.month}: ${one.mm} mm`)')), CSS),
      hint: '`${one.month}: ${one.mm} mm`',
      tests: [['February', text('.bar:nth-child(2)', 'Feb: 80 mm')], ['March', text('.bar:nth-child(3)', 'Mar: 20 mm')]],
    }),
    task('easy', 'Out of the page', {
      prompt: 'This chart uses the value itself as percent. That only works by chance, up to 100. Now there is a 300, and it is wider than the page. Repair it, for any numbers.',
      ...both(CHART, script(RAIN.replace('80', '300').replace('40', '150').replace('20', '75'), EL, BARS.replace('one.mm / most * 100', 'one.mm')), script(RAIN.replace('80', '300').replace('40', '150').replace('20', '75'), EL, MOST, BARS), CSS),
      hint: 'First find the largest: `Math.max(...rain.map((one) => one.mm))`.',
      tests: [['The largest', attribute('.bar:nth-child(2)', 'style', 'width: 100%;')], ['Half of it', attribute('.bar:nth-child(1)', 'style', 'width: 50%;')], ['A quarter', attribute('.bar:nth-child(3)', 'style', 'width: 25%;')]],
    }),
    task('medium', 'Standing bars', {
      prompt: 'Now the bars stand next to each other. The chart is 100 pixels high, and the largest bar as well. Set the `height` of each in pixels. Those above the average also have the class `wet`.',
      ...both(CHART, script(RAIN, EL, MOST) + '\n', script(RAIN, EL, MOST, 'const average = rain.reduce((sum, one) => sum + one.mm, 0) / rain.length', 'document.querySelector("#chart").replaceChildren(...rain.map((one) => {\n  const bar = el("div", { className: one.mm > average ? "bar wet" : "bar", title: one.month })\n  bar.style.height = `${one.mm / most * 100}px`\n  return bar\n}))'), '#chart {\n  display: flex;\n  align-items: end;\n  gap: 6px;\n  height: 100px;\n}\n\n.bar {\n  flex: 1;\n  background-color: skyblue;\n}\n\n.wet {\n  background-color: royalblue;\n}'),
      hint: 'As with the width, only with `height` and `px`. The average is the sum divided by how many there are.',
      tests: [['The first', style('.bar:nth-child(1)', 'height', '50px')], ['The largest', style('.bar:nth-child(2)', 'height', '100px')], ['The smallest', style('.bar:nth-child(3)', 'height', '25px')], ['One is wet', count('.wet', 1)], ['The right one', exists('.bar.wet:nth-child(2)')]],
    }),
    task('medium', 'Two parts of a circle', {
      prompt: '`#yes` and `#no` have numbers of votes. The circle shows them: the part of `yes` in `seagreen`, starting at the top, and the rest in `crimson`. `#info` says `75% yes`, rounded. Also at the start, and at each `input`.',
      ...both('<label>Yes <input id="yes" type="number" value="1"></label>\n<label>No <input id="no" type="number" value="1"></label>\n<div id="pie"></div>\n<p id="info"></p>', `${find({ yes: '#yes', no: '#no', pie: '#pie', info: '#info' })}\n`, script(find({ yes: '#yes', no: '#no', pie: '#pie', info: '#info' }), 'function draw() {\n  const all = Number(yes.value) + Number(no.value)\n  const part = all === 0 ? 0 : Math.round(yes.value / all * 100)\n  pie.style.background = `conic-gradient(seagreen 0% ${part}%, crimson ${part}% 100%)`\n  info.textContent = `${part}% yes`\n}', 'yes.addEventListener("input", draw)\nno.addEventListener("input", draw)\ndraw()'), '#pie {\n  width: 140px;\n  height: 140px;\n  border-radius: 50%;\n}'),
      hint: '`conic-gradient(seagreen 0% ${part}%, crimson ${part}% 100%)`. Make numbers of the values before you add.',
      tests: [['At the start', text('#info', '50% yes')], ['Three to one', after([type('#yes', '3')], text('#info', '75% yes'))], ['The circle', after([type('#yes', '3')], exists('#pie[style*="75%"]'))], ['Rounded', after([type('#no', '2')], text('#info', '33% yes'))], ['Drawn as a circle', codeHas('conic-gradient')]],
    }),
    task('medium', 'The line', {
      prompt: 'Draw the temperatures as a line. The picture is 100 wide and 50 high. The first point is at `x` 0, and each further one 25 to the right. The warmer, the higher: `y` is 50 minus the value.',
      ...both(SVG, 'const degrees = [10, 25, 18, 40, 30]\n', 'const degrees = [10, 25, 18, 40, 30]\nconst points = degrees.map((value, i) => `${i * 25},${50 - value}`)\ndocument.querySelector("#line").setAttribute("points", points.join(" "))'),
      hint: '`degrees.map((value, i) => `${i * 25},${50 - value}`)`, and then `join(" ")`. In SVG, set it with `setAttribute`.',
      tests: [['The points', attribute('#line', 'points', '0,40 25,25 50,32 75,10 100,20')]],
    }),
    task('hard', 'For any number of points', {
      prompt: 'Write `points(values)`: it gives the text for `points`, however many values there are and whatever they are. The first is at `x` 0, the last at 100. The smallest value is at the bottom (`y` 50), and the largest at the top (0). All rounded to whole numbers.',
      ...both(SVG, script('function points(values) {\n  return ""\n}', 'console.log(points([10, 20]))\nconsole.log(points([5, 10, 0]))\nconsole.log(points([100, 400, 250, 100, 400]))\ndocument.querySelector("#line").setAttribute("points", points([3, 8, 5, 9, 4]))'), script('function points(values) {\n  const low = Math.min(...values)\n  const high = Math.max(...values)\n  return values.map((value, i) => {\n    const x = i / (values.length - 1) * 100\n    const y = 50 - (value - low) / (high - low) * 50\n    return `${Math.round(x)},${Math.round(y)}`\n  }).join(" ")\n}', 'console.log(points([10, 20]))\nconsole.log(points([5, 10, 0]))\nconsole.log(points([100, 400, 250, 100, 400]))\ndocument.querySelector("#line").setAttribute("points", points([3, 8, 5, 9, 4]))')),
      hint: '`x` is `i / (values.length - 1) * 100`. For `y`: `(value - low) / (high - low)` is 0 for the smallest, and 1 for the largest.',
      tests: [['Two points', logged('0,50 100,0')], ['Three', logged('0,25 50,0 100,50')], ['Five', logged('0,50 25,0 50,25 75,50 100,0')]],
    }),
    task('hard', 'One bar, several parts', {
      prompt: 'One single bar shows what a day is made of. For each part of `day`, `#bar` gets a `div.part` with its color, and as wide as its share in percent of **all** hours. Under it, `#key` lists each: `Sleep: 8 h (33%)`, rounded.',
      ...both('<div id="bar"></div>\n<ul id="key"></ul>', script('const day = [\n  { what: "Sleep", hours: 8, color: "midnightblue" },\n  { what: "Work", hours: 6, color: "tomato" },\n  { what: "Free", hours: 10, color: "gold" },\n]', EL) + '\n', script('const day = [\n  { what: "Sleep", hours: 8, color: "midnightblue" },\n  { what: "Work", hours: 6, color: "tomato" },\n  { what: "Free", hours: 10, color: "gold" },\n]', EL, 'const all = day.reduce((sum, one) => sum + one.hours, 0)', 'document.querySelector("#bar").append(...day.map((one) => {\n  const part = el("div", { className: "part" })\n  part.style.width = `${one.hours / all * 100}%`\n  part.style.backgroundColor = one.color\n  return part\n}))\ndocument.querySelector("#key").append(...day.map((one) =>\n  el("li", {}, `${one.what}: ${one.hours} h (${Math.round(one.hours / all * 100)}%)`),\n))'), '#bar {\n  display: flex;\n  height: 40px;\n}'),
      hint: 'Here, 100% isn\'t the largest value, but the sum of all.',
      tests: [['Three parts', count('#bar .part', 3)], ['Work', exists('.part:nth-child(2)[style*="25%"]')], ['The color', style('.part:nth-child(1)', 'background-color', 'midnightblue')], ['The list', text('#key li:nth-child(1)', 'Sleep: 8 h (33%)')], ['The last one', text('#key li:nth-child(3)', 'Free: 10 h (42%)')]],
    }),
    task('expert', 'A circle with many parts', {
      prompt: 'Write `pie(parts)`: it gives the text for a `conic-gradient` with any number of parts. Each has a `color` and a `value`. Each begins where the last one has ended, in percent, rounded to whole numbers. For two equal parts in red and blue: `conic-gradient(red 0% 50%, blue 50% 100%)`.',
      ...both('<div id="pie"></div>', 'function pie(parts) {\n  return "none"\n}\n\nconsole.log(pie([{ color: "red", value: 1 }, { color: "blue", value: 1 }]))\nconsole.log(pie([{ color: "red", value: 20 }, { color: "gold", value: 50 }, { color: "teal", value: 30 }]))\nconsole.log(pie([{ color: "red", value: 1 }, { color: "gold", value: 1 }, { color: "teal", value: 1 }]))\ndocument.querySelector("#pie").style.background = pie([{ color: "tomato", value: 3 }, { color: "skyblue", value: 5 }])', 'function pie(parts) {\n  const all = parts.reduce((sum, part) => sum + part.value, 0)\n  let end = 0\n  const colors = parts.map((part) => {\n    const start = end\n    end = end + part.value\n    return `${part.color} ${Math.round(start / all * 100)}% ${Math.round(end / all * 100)}%`\n  })\n  return `conic-gradient(${colors.join(", ")})`\n}\n\nconsole.log(pie([{ color: "red", value: 1 }, { color: "blue", value: 1 }]))\nconsole.log(pie([{ color: "red", value: 20 }, { color: "gold", value: 50 }, { color: "teal", value: 30 }]))\nconsole.log(pie([{ color: "red", value: 1 }, { color: "gold", value: 1 }, { color: "teal", value: 1 }]))\ndocument.querySelector("#pie").style.background = pie([{ color: "tomato", value: 3 }, { color: "skyblue", value: 5 }])', '#pie {\n  width: 140px;\n  height: 140px;\n  border-radius: 50%;\n}'),
      hint: 'Take the values along in a variable `end`, and only round when you write them down. Otherwise, the mistakes add up.',
      tests: [['Two halves', logged('conic-gradient(red 0% 50%, blue 50% 100%)')], ['Three parts', logged('conic-gradient(red 0% 20%, gold 20% 70%, teal 70% 100%)')], ['Three thirds', logged('conic-gradient(red 0% 33%, gold 33% 67%, teal 67% 100%)')]],
    }),
    task('expert', 'The vote', {
      prompt: 'Write the whole page: a question, and at least three answers. For each, there is a button with the class `vote`, and a bar with the class `bar`.\n\n- a click gives this answer a vote\n- each bar is as wide as its share of **all** votes, in percent (`style.width`), and has it as its text: `50%`, rounded\n- as long as there are no votes, all say `0%`\n- `#info` says `4 votes`, or `1 vote`\n- the bar with the most votes also has the class `ahead`, also if there are several',
      hint: 'A list with the votes, and one function `draw()`. Watch out for 0 votes: 0 / 0 is `NaN`.',
      solution: live('<h1>What is the best breakfast?</h1>\n<div id="answers"></div>\n<p id="info"></p>', script('let answers = [\n  { name: "Bread", votes: 0 },\n  { name: "Fruit", votes: 0 },\n  { name: "Cake", votes: 0 },\n]', EL, 'function vote(name) {\n  answers = answers.map((one) => (one.name === name ? { ...one, votes: one.votes + 1 } : one))\n  draw()\n}', 'function draw() {\n  const all = answers.reduce((sum, one) => sum + one.votes, 0)\n  const most = Math.max(...answers.map((one) => one.votes))\n  document.querySelector("#answers").replaceChildren(...answers.map((one) => {\n    const share = all === 0 ? 0 : Math.round(one.votes / all * 100)\n    const bar = el("div", { className: most > 0 && one.votes === most ? "bar ahead" : "bar" }, `${share}%`)\n    bar.style.width = `${share}%`\n    return el("div", {}, el("button", { className: "vote", onclick: () => vote(one.name) }, one.name), bar)\n  }))\n  document.querySelector("#info").textContent = all === 1 ? "1 vote" : `${all} votes`\n}', 'draw()'), '.bar {\n  background-color: skyblue;\n}\n\n.ahead {\n  background-color: gold;\n}'),
      tests: [['Three answers', exists('body:has(.vote):has(.bar)')], ['Nobody yet', text('.bar', '0%')], ['No votes', text('#info', '0 votes')], ['One vote', after([click('.vote')], text('#info', '1 vote'))], ['All of it', after([click('.vote')], text('.bar', '100%'))], ['Ahead', after([click('.vote')], count('.bar.ahead', 1))], ['Nobody is ahead at first', count('.ahead', 0)], ['Two votes', after([click('.vote'), click('.vote')], text('#info', '2 votes'))]],
    }),
  ],
  questions: [
    mc('The values are 20, 50 and 40. How wide is the bar for 20, if the largest is 100%?', ['40%', '20%', '50%', '18%'], 0, '20 of 50.', gives('20 / 50 * 100', '40')),
    mc('Why should bars start at 0?', ['Otherwise, small differences look large', 'Otherwise, CSS can\'t draw them', 'It is faster', 'Because of the colors'], 0, 'A bar shows a value by its length.'),
    mc('In an SVG, `y` is 10 for one point and 40 for another. Which one is higher up?', ['The one with 10', 'The one with 40', 'Both are equal', 'It depends on `x`'], 0, '`y` grows downwards, as everywhere on a screen.'),
    mc('How is a line with three points written in SVG?', ['`points="0,50 50,20 100,35"`', '`points="0-50-100"`', '`line="3"`', '`points="[0, 50, 100]"`'], 0, 'Places with a comma, and spaces between them.'),
    mc('A circle shows shares. What is 100% there?', ['The sum of all values', 'The largest value', 'The number of values', 'Always 100'], 0, 'With separate bars, it is mostly the largest one.'),
    mc('Why write numbers next to the bars?', ['Not everybody can see lengths and colors well', 'Otherwise the bars don\'t appear', 'So that they get wider', 'Because Math.max needs them'], 0, 'And a screen reader has something to read.'),
    mc('What does `Math.max(...[])`, of an empty list, give?', ['`-Infinity`', '0', '`undefined`', '`NaN`'], 0, 'So think of the case without data.', gives('Math.max(...[])', '-Infinity')),
    mc('What does `conic-gradient(red 0% 25%, blue 25% 100%)` draw on a round box?', ['A quarter in red, and the rest in blue', 'A red ring', 'A blue quarter', 'Red on the left, blue on the right'], 0, 'It starts at the top, and goes around like a clock.'),
    qShort('4 of 10 people said yes. How many percent is that?', ['40', '40%'], '4 / 10 * 100'),
  ],
})
