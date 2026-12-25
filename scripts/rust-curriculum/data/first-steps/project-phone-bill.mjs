// First steps side quest (hard): A phone bill. Lesson, Try-it snippets, challenges and quiz.
import { gives, inMain, makeProject, mc, program, programWith, rust, snippet } from '../_builders.mjs'

const IO = ['std::io']
export default makeProject('hard', {
  id: 'proj_phone_bill',
  title: 'A phone bill',
  paragraphs: [
    'Write the program that makes a phone bill. It reads three lines: the customer, how long they were on the phone, as minutes and seconds, and how much data they used, in megabytes:',
    '```text\nAna Lima\n42:10\n2350\n```',
    'The prices: 9.50 for the month, 0.08 for each **started** minute, and 0.25 for each **started** 100 MB above the first 1000 MB, which are free. The total is rounded to 5 cents.',
    '```text\nAna Lima\nMonth         9.50\nCalls         3.44\nData          3.50\nTotal        16.45\n```',
    'Two things need care. Whoever uses less than 1000 MB must not get money back: `(data - 1000).max(0)` never goes below 0. And for `max`, Rust must know the type: `let data: i32 = …`.',
    'Keep every step in a variable with a good name. That makes the last challenge easy to put together.',
  ],
  sandboxCode: program(rust`let data: i32 = 2350;
let paid = (data - 1000).max(0);
println!("{paid} MB cost something");
println!("{} started hundreds", (paid + 99) / 100);`),
  sandboxSnippets: [
    snippet('Never below zero', program(rust`let data: i32 = 300;
println!("{}", data - 1000);
println!("{}", (data - 1000).max(0));`)),
    snippet('Round to 5 cents', program(rust`let price: f64 = 16.44;
println!("{:.2}", (price * 20.0).round() / 20.0);`)),
  ],
  challenges: [
    inMain('easy', 'All in seconds', {
      prompt: 'Read a time on the phone such as `42:10` (minutes and seconds) and show it in seconds: `2530`.',
      headers: IO,
      given: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();`,
      add: rust`let (minutes, seconds) = line.trim().split_once(':').unwrap();
let minutes: i32 = minutes.parse().unwrap();
let seconds: i32 = seconds.parse().unwrap();
println!("{}", minutes * 60 + seconds);`,
      hint: 'Cut the text at the colon with `split_once(\':\')`, and parse both parts.',
      input: '42:10\n',
      shows: '2530',
      again: { input: '0:05\n', shows: '5' },
    }),
    inMain('easy', 'Data to pay for', {
      prompt: 'The first 1000 MB are free. Show how many are left to pay for: `1350`. If somebody used less, show `0`.',
      given: rust`let data: i32 = 2350;`,
      add: rust`println!("{}", (data - 1000).max(0));`,
      hint: 'Take 1000 away, and take the larger one of the result and 0.',
      shows: '1350',
      again: { swap: [['data: i32 = 2350', 'data: i32 = 640']], shows: '0' },
    }),
    inMain('medium', 'Started minutes', {
      prompt: 'Show what the calls cost, at 0.08 for each started minute, with two decimals. 2530 seconds are 43 started minutes: `3.44`.',
      given: rust`let seconds = 2530;`,
      add: rust`let started = (seconds + 59) / 60;
println!("{:.2}", started as f64 * 0.08);`,
      hint: 'Add 59 before you divide by 60. Then turn the minutes into an `f64`.',
      shows: '3.44',
      again: [
        { swap: [['seconds = 2530', 'seconds = 120']], shows: '0.16' },
        { swap: [['seconds = 2530', 'seconds = 0']], shows: '0.00' },
      ],
    }),
    inMain('medium', 'Round the total', {
      prompt: 'Show the sum of the three amounts, rounded to 5 cents, with two decimals. Here 16.44 becomes `16.45`.',
      given: rust`let month: f64 = 9.5;
let calls: f64 = 3.44;
let data: f64 = 3.5;`,
      add: rust`let total = month + calls + data;
println!("{:.2}", (total * 20.0).round() / 20.0);`,
      hint: 'Times 20, rounded, and divided by 20 again.',
      shows: '16.45',
      again: { swap: [['calls: f64 = 3.44', 'calls: f64 = 0.72'], ['data: f64 = 3.5', 'data: f64 = 0.0']], shows: '10.20' },
    }),
    inMain('hard', 'All the input', {
      prompt: 'Read all three lines: the name, the time on the phone and the megabytes. Show them like this:\n\n```text\nAna Lima: 2530 s, 2350 MB\n```',
      headers: IO,
      add: rust`let mut name = String::new();
io::stdin().read_line(&mut name).unwrap();
let mut time = String::new();
io::stdin().read_line(&mut time).unwrap();
let mut data = String::new();
io::stdin().read_line(&mut data).unwrap();
let (minutes, seconds) = time.trim().split_once(':').unwrap();
let minutes: i32 = minutes.parse().unwrap();
let seconds: i32 = seconds.parse().unwrap();
let data: i32 = data.trim().parse().unwrap();
println!("{}: {} s, {data} MB", name.trim(), minutes * 60 + seconds);`,
      hint: 'Make a new empty `String` for each line. The name needs `trim()`, or the line breaks in the middle.',
      input: 'Ana Lima\n42:10\n2350\n',
      shows: 'Ana Lima: 2530 s, 2350 MB',
      again: { input: 'Joe van Dam\n0:45\n80\n', shows: 'Joe van Dam: 45 s, 80 MB' },
    }),
    inMain('expert', 'The bill', {
      prompt: 'Now the whole bill. The input is already read. The labels take 8 places, the amounts 10, with two decimals. The total is rounded to 5 cents.\n\n```text\nAna Lima\nMonth         9.50\nCalls         3.44\nData          3.50\nTotal        16.45\n```\n\nThe prices: 9.50 for the month, 0.08 for each started minute, and 0.25 for each started 100 MB above the first 1000 MB.',
      headers: IO,
      given: rust`let mut name = String::new();
io::stdin().read_line(&mut name).unwrap();
let mut time = String::new();
io::stdin().read_line(&mut time).unwrap();
let mut data = String::new();
io::stdin().read_line(&mut data).unwrap();
let (minutes, seconds) = time.trim().split_once(':').unwrap();
let minutes: i32 = minutes.parse().unwrap();
let seconds: i32 = seconds.parse().unwrap();
let data: i32 = data.trim().parse().unwrap();`,
      add: rust`let month: f64 = 9.5;
let started_minutes = (minutes * 60 + seconds + 59) / 60;
let calls = started_minutes as f64 * 0.08;
let started_hundreds = ((data - 1000).max(0) + 99) / 100;
let extra = started_hundreds as f64 * 0.25;
let total = ((month + calls + extra) * 20.0).round() / 20.0;
println!("{}", name.trim());
println!("{:<8}{:>10.2}", "Month", month);
println!("{:<8}{:>10.2}", "Calls", calls);
println!("{:<8}{:>10.2}", "Data", extra);
println!("{:<8}{:>10.2}", "Total", total);`,
      hint: 'First the three amounts, each in a variable, then the total. After that come five lines of output, where the last four have the same pattern: `{:<8}{:>10.2}`.',
      input: 'Ana Lima\n42:10\n2350\n',
      shows: 'Ana Lima\nMonth         9.50\nCalls         3.44\nData          3.50\nTotal        16.45',
      again: [
        { input: 'Joe van Dam\n9:00\n640\n', shows: 'Joe van Dam\nMonth         9.50\nCalls         0.72\nData          0.00\nTotal        10.20' },
        { input: 'Mia Bo\n0:01\n1001\n', shows: 'Mia Bo\nMonth         9.50\nCalls         0.08\nData          0.25\nTotal         9.85' },
      ],
    }),
  ],
  questions: [
    mc('How many started minutes are 61 seconds?', ['2', '1', '61', '1.02'], 0, 'The second minute has begun.', gives('2', rust`println!("{}", (61 + 59) / 60);`)),
    mc('`data` is 640. What does `(data - 1000).max(0)` give?', ['0', '-360', '360', '640'], 0, 'The larger one of -360 and 0.', gives('0', rust`let data: i32 = 640;
println!("{}", (data - 1000).max(0));`)),
    mc('What does `(7.26_f64 * 20.0).round() / 20.0` give?', ['7.25', '7.3', '7.26', '145'], 0, '145.2 is rounded to 145, and then divided by 20.', gives('7.25', rust`println!("{}", (7.26_f64 * 20.0).round() / 20.0);`)),
    mc('Why does the name need `trim()`?', ['The line break is still at its end', 'It is too long', 'It must have small letters', 'A String can\'t be shown'], 0, 'Without it, whatever follows would begin in a new line.', gives('[Ana]', rust`println!("[{}]", "Ana\n".trim());`)),
    mc('Why is the time first turned into seconds?', ['One number is easier to calculate with than two', 'Rust can only read seconds', 'Minutes can\'t be an i32', 'It looks better on the bill'], 0, 'The same trick helps with hours and minutes.'),
    mc('What happens if somebody types `42.10` instead of `42:10`?', ['split_once finds no colon, and unwrap stops the program', 'The program takes 42 minutes', 'The time is 0', 'The program isn\'t compiled'], 0, 'You will soon learn how to deal with such input in a friendlier way.', { code: programWith([], rust`let (a, b) = "42.10".split_once(':').unwrap();
println!("{a} {b}");`), error: 'None' }),
  ],
})
