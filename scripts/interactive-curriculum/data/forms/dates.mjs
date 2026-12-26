// Forms: Day and time. Date fields, their value, min, days between two dates, weekday, times.
import { after, attribute, click, code, codeHas, count, exists, live, makeTopic, mc, MDN, qShort, snippet, task, text, type } from '../_builders.mjs'
import { both, does, find, gives, listen, on, script } from '../_script.mjs'

const STAY = '<form id="form">\n  <label>From <input id="from" type="date"></label>\n  <label>To <input id="to" type="date"></label>\n</form>\n<p id="info"></p>'
const PARTS = find({ form: '#form', from: '#from', to: '#to', info: '#info' })
const NIGHTS = 'const nights = (to.valueAsNumber - from.valueAsNumber) / (24 * 60 * 60 * 1000)\nif (nights > 0) {\n  info.textContent = `${nights} nights`\n} else {\n  info.textContent = ""\n}'
const DAY = '<label>Day <input id="day" type="date"></label>\n<p id="info"></p>'
const DAY_PARTS = find({ day: '#day', info: '#info' })
const NAMES = 'const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]'

export default makeTopic({
  id: 'day_time',
  title: 'Day and time',
  paragraphs: [
    '`<input type="date">` shows a calendar, and everybody sees the date the way it is written in their country. But the `value` is the same everywhere: year, month, day, with zeros:',
    code('from.value   // "2027-05-03"'),
    '**They can be compared as they are.** Because the year comes first, `"2027-05-03" < "2027-05-20"` is right, even though these are texts. An empty field is `""`.',
    '**How many days?** `valueAsNumber` gives the time in milliseconds, counted from January 1, 1970. So subtract, and divide by the length of a day:',
    code(...NIGHTS.split('\n').slice(0, 1)),
    '**Which weekday?** `day.valueAsDate` is a `Date`. `getUTCDay()` gives a number: 0 for Sunday, up to 6 for Saturday.',
    '**UTC?** That is the time that is the same all over the world. The date from a field always counts in it. So use `getUTCDay` and `getUTCDate`, otherwise it is the day before in America.',
    '**Limits** work here as well: `from.min = "2027-01-01"`. And `to.min = from.value` makes sure that nobody travels back before they have left.',
    '**Times** from `<input type="time">` are texts such as `"08:30"`. `"08:30".split(":")` gives you hours and minutes.',
  ],
  sandboxCode: live(STAY, script(PARTS, on('form', 'input', NIGHTS))),
  sandboxSnippets: [
    snippet('Which weekday?', live(DAY, script(`${DAY_PARTS}\n${NAMES}`, on('day', 'input', 'if (day.value) {\n  info.textContent = names[day.valueAsDate.getUTCDay()]\n}')))),
    snippet('Today', live(DAY, script(DAY_PARTS, 'day.valueAsDate = new Date()\ninfo.textContent = day.value'))),
  ],
  readMore: MDN('Web/HTML/Reference/Elements/input/date', 'MDN: Date fields'),
  challenges: [
    task('easy', 'What is in it?', {
      prompt: 'After each change, `#info` shows the `value` of the date field.',
      ...both(DAY, `${DAY_PARTS}\n`, script(DAY_PARTS, on('day', 'input', 'info.textContent = day.value'))),
      hint: 'It is a text, as in any other field.',
      tests: [['May 3', after([type('#day', '2027-05-03')], text('#info', '2027-05-03'))], ['Empty again', after([type('#day', '2027-05-03'), type('#day', '')], text('#info', ''))]],
    }),
    task('easy', 'Before or after?', {
      prompt: 'The shop opens on June 1, 2027. If the day is before that, `#info` says `Too early`, and otherwise `Welcome`.',
      ...both(DAY, `${DAY_PARTS}\nconst opening = "2027-06-01"\n`, script(`${DAY_PARTS}\nconst opening = "2027-06-01"`, on('day', 'input', 'info.textContent = day.value < opening ? "Too early" : "Welcome"'))),
      hint: 'Two texts in this form can be compared with `<`.',
      tests: [['In May', after([type('#day', '2027-05-31')], text('#info', 'Too early'))], ['On the day itself', after([type('#day', '2027-06-01')], text('#info', 'Welcome'))], ['The year counts first', after([type('#day', '2026-12-24')], text('#info', 'Too early'))]],
    }),
    task('easy', 'Not back before you leave', {
      prompt: 'As soon as `#from` changes, its value is also the `min` of `#to`.',
      ...both(STAY, `${PARTS}\n`, script(PARTS, on('from', 'input', 'to.min = from.value'))),
      hint: '`to.min = from.value`',
      tests: [['The limit', after([type('#from', '2027-07-10')], attribute('#to', 'min', '2027-07-10'))], ['Too early is wrong', after([type('#from', '2027-07-10'), type('#to', '2027-07-01')], exists('#to:invalid'))]],
    }),
    task('medium', 'How many nights?', {
      prompt: '`#info` says how many nights there are between the two days: `7 nights`. If a day is missing, or the second isn\'t after the first, it says nothing.',
      ...both(STAY, `${PARTS}\n`, script(PARTS, on('form', 'input', NIGHTS))),
      hint: 'Subtract the two `valueAsNumber`, and divide by `24 * 60 * 60 * 1000`. A missing day gives `NaN`, and `NaN > 0` is `false`.',
      tests: [['A week', after([type('#from', '2027-07-10'), type('#to', '2027-07-17')], text('#info', '7 nights'))], ['Over the end of a month', after([type('#from', '2027-02-27'), type('#to', '2027-03-02')], text('#info', '3 nights'))], ['Only one day', after([type('#from', '2027-07-10')], text('#info', ''))], ['The wrong way round', after([type('#from', '2027-07-17'), type('#to', '2027-07-10')], text('#info', ''))]],
    }),
    task('medium', 'What weekday?', {
      prompt: '`#info` shows the weekday of the chosen day, such as `Monday`. If the field is empty, it says nothing.',
      ...both(DAY, `${DAY_PARTS}\n${NAMES}\n`, script(`${DAY_PARTS}\n${NAMES}`, on('day', 'input', 'if (day.value === "") {\n  info.textContent = ""\n  return\n}\ninfo.textContent = names[day.valueAsDate.getUTCDay()]'))),
      hint: '`day.valueAsDate.getUTCDay()` is a number from 0 to 6, and fits the list.',
      tests: [['A Monday', after([type('#day', '2027-05-03')], text('#info', 'Monday'))], ['A Sunday', after([type('#day', '2027-05-02')], text('#info', 'Sunday'))], ['Empty', after([type('#day', '2027-05-02'), type('#day', '')], text('#info', ''))]],
    }),
    task('medium', 'How long?', {
      prompt: 'Two times on the same day: `#info` says how long it takes, such as `2 h 15 min`. The function `minutes` still has to be written: it gives the minutes since midnight, so 510 for `"08:30"`.',
      ...both('<form id="form">\n  <label>From <input id="from" type="time"></label>\n  <label>To <input id="to" type="time"></label>\n</form>\n<p id="info"></p>', script(PARTS, 'function minutes(time) {\n  \n}', on('form', 'input', 'if (from.value && to.value) {\n  const long = minutes(to.value) - minutes(from.value)\n  info.textContent = `${Math.floor(long / 60)} h ${long % 60} min`\n}')), script(PARTS, 'function minutes(time) {\n  const [hour, minute] = time.split(":")\n  return hour * 60 + Number(minute)\n}', on('form', 'input', 'if (from.value && to.value) {\n  const long = minutes(to.value) - minutes(from.value)\n  info.textContent = `${Math.floor(long / 60)} h ${long % 60} min`\n}'))),
      hint: '`time.split(":")` gives two texts. The hours times 60, plus the minutes as a number.',
      tests: [['The morning', after([type('#from', '08:30'), type('#to', '10:45')], text('#info', '2 h 15 min'))], ['Less than an hour', after([type('#from', '09:50'), type('#to', '10:05')], text('#info', '0 h 15 min'))], ['Not with one time only', after([type('#from', '09:50')], text('#info', ''))]],
    }),
    task('hard', 'Some days later', {
      prompt: '`#info` shows the day that is `#many` days after `#day`, in the form `2027-03-02`. Months and leap years should be right by themselves.',
      ...both('<form id="form">\n  <label>Day <input id="day" type="date"></label>\n  <label>Days later <input id="many" type="number" value="1"></label>\n</form>\n<p id="info"></p>', `${find({ form: '#form', day: '#day', many: '#many', info: '#info' })}\n`, script(find({ form: '#form', day: '#day', many: '#many', info: '#info' }), on('form', 'input', 'if (day.value === "") {\n  return\n}\nconst date = day.valueAsDate\ndate.setUTCDate(date.getUTCDate() + Number(many.value))\ninfo.textContent = date.toISOString().slice(0, 10)'))),
      hint: '`date.setUTCDate(date.getUTCDate() + 30)` goes on into the next month by itself. `date.toISOString()` starts with the date: the first 10 signs.',
      tests: [['Tomorrow', after([type('#day', '2027-05-03')], text('#info', '2027-05-04'))], ['Into March', after([type('#day', '2027-02-27'), type('#many', '3')], text('#info', '2027-03-02'))], ['A leap year', after([type('#day', '2028-02-27'), type('#many', '3')], text('#info', '2028-03-01'))], ['Back in time', after([type('#day', '2027-01-01'), type('#many', '-1')], text('#info', '2026-12-31'))]],
    }),
    task('hard', 'Closed on Sundays', {
      prompt: 'Nobody can reserve for a Sunday, or for a Monday. Use `setCustomValidity` with the message `We are closed on that day`, so that the browser doesn\'t let the form through. All other days work: `#info` says `Reserved`.',
      ...both('<form id="form">\n  <label>Day <input id="day" type="date" required></label>\n  <button>Reserve</button>\n</form>\n<p id="info"></p>', script(DAY_PARTS, listen('#form', 'event.preventDefault()\ninfo.textContent = "Reserved"', 'submit', 'event')) + '\n', script(DAY_PARTS, listen('#form', 'event.preventDefault()\ninfo.textContent = "Reserved"', 'submit', 'event'), on('day', 'input', 'const closed = day.value !== "" && day.valueAsDate.getUTCDay() < 2\nday.setCustomValidity(closed ? "We are closed on that day" : "")'))),
      hint: 'Sunday is 0, and Monday 1. If the day is fine, call it with an empty text.',
      tests: [['A Tuesday', after([type('#day', '2027-05-04'), click('button')], text('#info', 'Reserved'))], ['A Sunday', after([type('#day', '2027-05-02'), click('button')], text('#info', ''))], ['A Monday', after([type('#day', '2027-05-03'), click('button')], text('#info', ''))], ['Another day then', after([type('#day', '2027-05-02'), type('#day', '2027-05-08'), click('button')], text('#info', 'Reserved'))]],
    }),
    task('expert', 'How old?', {
      prompt: 'Two days: the birthday, and "on this day". `#info` says how many **whole** years old somebody is then, such as `36`. The birthday itself counts already. If the second day is before the birthday, it says `Not born yet`.',
      ...both('<form id="form">\n  <label>Birthday <input id="from" type="date"></label>\n  <label>On this day <input id="to" type="date"></label>\n</form>\n<p id="info"></p>', `${PARTS}\n`, script(PARTS, on('form', 'input', 'if (!from.value || !to.value) {\n  return\n}\nif (to.value < from.value) {\n  info.textContent = "Not born yet"\n  return\n}\nconst years = to.value.slice(0, 4) - from.value.slice(0, 4)\nconst before = to.value.slice(5) < from.value.slice(5)\ninfo.textContent = before ? years - 1 : years'))),
      hint: 'Subtract the years: `to.value.slice(0, 4) - from.value.slice(0, 4)`. If the birthday hasn\'t come yet in that year, it is one less. The rest of the text, `slice(5)`, such as `"05-03"`, can be compared.',
      tests: [['After the birthday', after([type('#from', '1990-05-03'), type('#to', '2027-08-01')], text('#info', '37'))], ['One day before', after([type('#from', '1990-05-03'), type('#to', '2027-05-02')], text('#info', '36'))], ['On the day', after([type('#from', '1990-05-03'), type('#to', '2027-05-03')], text('#info', '37'))], ['Not born yet', after([type('#from', '2030-01-01'), type('#to', '2027-05-03')], text('#info', 'Not born yet'))], ['A baby', after([type('#from', '2027-01-01'), type('#to', '2027-05-03')], text('#info', '0'))]],
    }),
    task('expert', 'The holiday house', {
      prompt: 'Write the whole page: a form `#form` with the date fields `#from` and `#to`, both `required`, a number field `#people` from 1 to 6 with the value 1, a button, and a paragraph `#info`.\n\n- one night costs $50, plus $10 for each person\n- `#to` has to be after `#from`: the browser checks that with `min` (the day after)\n- sending says for example `3 nights, $210`\n- one is called `1 night`',
      hint: 'For the day after: take `valueAsDate`, `setUTCDate(… + 1)`, and `toISOString().slice(0, 10)`.',
      solution: live('<form id="form">\n  <label>From <input id="from" type="date" required></label>\n  <label>To <input id="to" type="date" required></label>\n  <label>People <input id="people" type="number" min="1" max="6" value="1"></label>\n  <button>What does it cost?</button>\n</form>\n<p id="info"></p>', script(PARTS, on('from', 'input', 'if (from.value) {\n  const next = from.valueAsDate\n  next.setUTCDate(next.getUTCDate() + 1)\n  to.min = next.toISOString().slice(0, 10)\n}'), on('form', 'submit', 'event.preventDefault()\nconst nights = (to.valueAsNumber - from.valueAsNumber) / (24 * 60 * 60 * 1000)\nconst price = nights * (50 + 10 * document.querySelector("#people").value)\ninfo.textContent = `${nights} ${nights === 1 ? "night" : "nights"}, $${price}`', 'event'))),
      tests: [['Two dates', exists('#from[type="date"][required]')], ['Two people, three nights', after([type('#from', '2027-07-30'), type('#to', '2027-08-02'), type('#people', '2'), click('#form button')], text('#info', '3 nights, $210'))], ['One night', after([type('#from', '2027-07-30'), type('#to', '2027-07-31'), click('#form button')], text('#info', '1 night, $60'))], ['The day after', after([type('#from', '2027-07-31')], attribute('#to', 'min', '2027-08-01'))], ['The same day isn\'t possible', after([type('#from', '2027-07-30'), type('#to', '2027-07-30'), click('#form button')], text('#info', ''))], ['Seven are too many', after([type('#from', '2027-07-30'), type('#to', '2027-07-31'), type('#people', '7'), click('#form button')], text('#info', ''))]],
    }),
  ],
  questions: [
    mc('Somebody in the USA chooses May 3, 2027. What is the `value` of the field?', ['`"2027-05-03"`', '`"5/3/2027"`', '`"03.05.2027"`', '`"May 3, 2027"`'], 0, 'It is the same all over the world.', does('<input type="date" value="2027-05-03"><p></p>', 'document.querySelector("p").textContent = document.querySelector("input").value', text('p', '2027-05-03'))),
    mc('Why can you compare `"2027-05-03" < "2027-11-01"` as texts?', ['The largest part comes first, and there are zeros', 'JavaScript turns them into dates', 'You can\'t', 'Because both are in 2027'], 0, 'With `5/3/2027`, it would go wrong.'),
    mc('What is `getUTCDay()` for a Sunday?', ['0', '7', '1', '6'], 0, 'The week starts with Sunday here.', gives('new Date("2027-05-02").getUTCDay()', '0')),
    mc('What does `valueAsNumber` of a date field give?', ['Milliseconds since January 1, 1970', 'The day of the month', 'The number of the week', 'The year'], 0, 'That\'s good for subtracting.', gives('new Date("1970-01-02").getTime()', '86400000')),
    mc('How many milliseconds has a day?', ['`24 * 60 * 60 * 1000`', '`24 * 1000`', '`24 * 60`', '`365 * 1000`'], 0, 'Hours, minutes, seconds, and 1,000 for each second.', gives('24 * 60 * 60 * 1000', '86400000')),
    mc('Why `getUTCDay` and not `getDay` for a date from a field?', ['Otherwise it can be the day before in America', 'It is faster', '`getDay` doesn\'t exist', 'Because of leap years'], 0, 'The date from the field means midnight in UTC. In America, it is still the evening before then.'),
    mc('What does `to.min = from.value` do?', ['Days before `from` aren\'t allowed in `to`', 'It copies the date', 'It makes the field smaller', 'It empties `to`'], 0, 'The browser checks it on sending.'),
    mc('What does `"08:30".split(":")` give?', ['Two texts, 08 and 30', 'The number 510', 'The text 0830', 'A `Date`'], 0, 'Make numbers of them to reckon.', gives('"08:30".split(":").length', '2')),
    qShort('Which `type` does an `input` need to show a calendar?', 'date', 'There are also `time`, `month` and `week`.'),
  ],
})
