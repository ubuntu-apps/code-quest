// First steps side quest (easy): A boarding pass. Lesson, Try-it snippets, challenges and quiz.
import { gives, inMain, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('easy', {
  id: 'proj_boarding_pass',
  title: 'A boarding pass',
  paragraphs: [
    'Build a program that prints a boarding pass from a few variables:',
    '```\nlet name = "Ana Lima";\nlet flight = 482;\nlet row = 7;\nlet seat = \'C\';\nlet departure = 555;\n```',
    'The departure is given in minutes since midnight, as many programs do it. The finished pass looks like this:',
    '```text\n==================\nANA LIMA\nFlight:    CQ-0482\nSeat:           7C\nGate closes: 08:55\n==================\n```',
    'You already know all the parts: `to_uppercase` for the name, `{:04}` for the flight, `{:>11}` for the columns, and `/ 60` and `% 60` for the time.',
    'Do it step by step. The last challenge puts the whole pass together.',
  ],
  sandboxCode: program(rust`let row = 7;
let seat = 'C';
let place = format!("{row}{seat}");
println!("[{place:>6}]");`),
  sandboxSnippets: [
    snippet('Label and value', program(rust`println!("{:<8}{:>6}", "Seat:", "7C");
println!("{:<8}{:>6}", "Bags:", 2);`)),
    snippet('Minutes to a time', program(rust`let minutes = 555;
println!("{:02}:{:02}", minutes / 60, minutes % 60);`)),
  ],
  challenges: [
    inMain('easy', 'The seat', {
      prompt: 'Show the row and the seat together, like `7C`.',
      given: rust`let row = 7;
let seat = 'C';`,
      add: rust`println!("{row}{seat}");`,
      hint: 'The two names stand side by side, with nothing between them.',
      shows: '7C',
      again: { swap: [['row = 7', 'row = 31'], ["seat = 'C'", "seat = 'F'"]], shows: '31F' },
    }),
    inMain('easy', 'The flight number', {
      prompt: 'Flight numbers have 4 digits, and `CQ-` in front. Show `CQ-0482`.',
      given: rust`let flight = 482;`,
      add: rust`println!("CQ-{flight:04}");`,
      hint: '`:04` fills up with zeros.',
      shows: 'CQ-0482',
      again: { swap: [['flight = 482', 'flight = 9']], shows: 'CQ-0009' },
    }),
    inMain('medium', 'The departure', {
      prompt: '`departure` counts the minutes since midnight. Show it as a time with two digits each: `09:15`.',
      given: rust`let departure = 555;`,
      add: rust`println!("{:02}:{:02}", departure / 60, departure % 60);`,
      hint: 'The hours are `departure / 60`, and the minutes `departure % 60`.',
      shows: '09:15',
      again: { swap: [['departure = 555', 'departure = 1380']], shows: '23:00' },
    }),
    inMain('medium', 'The seat in its column', {
      prompt: 'Show the seat as a line of the pass: `Seat:` and then the seat, 18 characters in all.\n\n```text\nSeat:           7C\n```\n\nPut row and seat together to one text first.',
      given: rust`let row = 7;
let seat = 'C';`,
      add: rust`let place = format!("{row}{seat}");
println!("Seat:{place:>13}");`,
      hint: '`Seat:` takes 5 places, so 13 are left. `let place = format!("{row}{seat}");` joins the two.',
      shows: 'Seat:           7C',
      again: { swap: [['row = 7', 'row = 24']], shows: 'Seat:          24C' },
    }),
    inMain('hard', 'The gate closes', {
      prompt: 'The gate closes 20 minutes before the departure. Show the time: `Gate closes: 08:55`. A plane may leave just after midnight: with a departure of 5 (00:05), the gate closes at `23:45`.',
      given: rust`let departure = 555;`,
      add: rust`let closes = (departure + 24 * 60 - 20) % (24 * 60);
println!("Gate closes: {:02}:{:02}", closes / 60, closes % 60);`,
      hint: 'Add a whole day of `24 * 60` minutes before you take 20 away, so nothing gets below 0. Then `% (24 * 60)` brings you back into one day.',
      shows: 'Gate closes: 08:55',
      again: { swap: [['departure = 555', 'departure = 5']], shows: 'Gate closes: 23:45' },
    }),
    inMain('expert', 'The whole pass', {
      prompt: 'Show the whole pass, 18 characters wide:\n\n```text\n==================\nANA LIMA\nFlight:    CQ-0482\nSeat:           7C\nGate closes: 08:55\n==================\n```\n\nThe gate closes 20 minutes before the departure, which is never just after midnight here.',
      given: rust`let name = "Ana Lima";
let flight = 482;
let row = 7;
let seat = 'C';
let departure = 555;`,
      add: rust`let line = "=".repeat(18);
let number = format!("CQ-{flight:04}");
let place = format!("{row}{seat}");
let closes = departure - 20;
println!("{line}");
println!("{}", name.to_uppercase());
println!("Flight:{number:>11}");
println!("Seat:{place:>13}");
println!("Gate closes: {:02}:{:02}", closes / 60, closes % 60);
println!("{line}");`,
      hint: 'Prepare the texts with `format!` first: the flight number, the seat, and the line with `"=".repeat(18)`. Then show them one after the other.',
      shows: '==================\nANA LIMA\nFlight:    CQ-0482\nSeat:           7C\nGate closes: 08:55\n==================',
      again: { swap: [['"Ana Lima"', '"Joe van Dam"'], ['flight = 482', 'flight = 1207'], ['row = 7', 'row = 31'], ["seat = 'C'", "seat = 'A'"], ['departure = 555', 'departure = 1100']], shows: '==================\nJOE VAN DAM\nFlight:    CQ-1207\nSeat:          31A\nGate closes: 18:00\n==================' },
    }),
  ],
  questions: [
    mc('What does this show?\n```\nlet a = 5;\nlet b = \'x\';\nprintln!("{a}{b}");\n```', ['5x', '5 x', 'x5', 'An error'], 0, 'Nothing stands between the two places, so nothing is shown there.', gives('5x', rust`let a = 5;
let b = 'x';
println!("{a}{b}");`)),
    mc('How many minutes after midnight is 2:30?', ['150', '230', '32', '90'], 0, '2 times 60, plus 30.', gives('150', rust`println!("{}", 2 * 60 + 30);`)),
    mc('`Total:` takes 6 places. Which width fills a line of 20?', ['14', '20', '26', '6'], 0, '20 minus 6 leaves 14.', gives('20', rust`println!("{}", format!("Total:{:>14}", 9).len());`)),
    mc('What does `1450 % (24 * 60)` give?', ['10', '1440', '0', '1'], 0, 'A day has 1440 minutes, and 10 are left for the next one.', gives('10', rust`println!("{}", 1450 % (24 * 60));`)),
    mc('Why put the seat together with `format!` first?', ['Then both parts share one column', 'println! can\'t show characters', 'It is faster', 'Otherwise the row is lost'], 0, 'A width counts for one value, so row and seat must be one text.', gives('[    7C]', rust`println!("[{:>6}]", format!("{}{}", 7, 'C'));`)),
    mc('What does `println!("{:04}", 1207);` show?', ['1207', '01207', '0000', '120'], 0, 'The number already has four digits, so nothing is filled up.', gives('1207', rust`println!("{:04}", 1207);`)),
  ],
})
