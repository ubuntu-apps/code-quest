// Decisions and loops side quest (hard): A calendar page. Lesson, Try-it snippets, challenges and quiz.
import { gives, inMain, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_calendar',
  title: 'A calendar page',
  paragraphs: [
    'Write a program that draws a calendar page for any month:',
    '```text\nMo Tu We Th Fr Sa Su\n          1  2  3  4\n 5  6  7  8  9 10 11\n12 13 14 15 16 17 18\n19 20 21 22 23 24 25\n26 27 28 29 30 31\n```',
    'You need two things: how many days the month has, and on which weekday it begins.',
    'For the weekday, count all days since a day you know. 1 January 2001 was a Monday. If you count the days from there, `days % 7` is the weekday: 0 for Monday, 6 for Sunday.',
    'Leap years have 366 days. A year is one if it can be divided by 4 but not by 100, or if it can be divided by 400.',
    'Lines may end with a space. That isn\'t seen, and the check doesn\'t mind.',
  ],
  sandboxCode: program(rust`let year = 2024;
let leap = year % 4 == 0 && year % 100 != 0 || year % 400 == 0;
let days = if leap { 366 } else { 365 };
println!("{year} has {days} days");`),
  sandboxSnippets: [
    snippet('Weekday', program(rust`// 1 January 2001 was a Monday. What was the 10th?
let days = 9;
println!("{}", days % 7);`)),
    snippet('A new line after Sunday', program(rust`for day in 1..=14 {
    print!("{day:2} ");
    if day % 7 == 0 {
        println!();
    }
}`)),
  ],
  challenges: [
    inMain('easy', 'Days of a year', {
      prompt: 'Show how many days the year has: `366` or `365`.',
      given: rust`let year = 2024;`,
      add: rust`if year % 4 == 0 && year % 100 != 0 || year % 400 == 0 {
    println!("366");
} else {
    println!("365");
}`,
      hint: 'Divisible by 4 but not by 100, or divisible by 400.',
      shows: '366',
      again: [{ swap: [['year = 2024', 'year = 2026']], shows: '365' }, { swap: [['year = 2024', 'year = 2100']], shows: '365' }, { swap: [['year = 2024', 'year = 2000']], shows: '366' }],
    }),
    inMain('easy', 'Days of a month', {
      prompt: 'Show how many days the month has. `leap` says whether it is a leap year.',
      given: rust`let month = 2;
let leap = true;`,
      add: rust`let days = match month {
    2 if leap => 29,
    2 => 28,
    4 | 6 | 9 | 11 => 30,
    _ => 31,
};
println!("{days}");`,
      hint: 'A `match` with a guard: `2 if leap => 29`.',
      shows: '29',
      again: [{ swap: [['leap = true', 'leap = false']], shows: '28' }, { swap: [['month = 2', 'month = 9']], shows: '30' }, { swap: [['month = 2', 'month = 12']], shows: '31' }],
    }),
    inMain('medium', 'The year begins on ...', {
      prompt: '1 January 2001 was a Monday. Add up the days of all years from 2001 up to the one before `year`, and show the weekday on which `year` begins: 0 for Monday to 6 for Sunday. For 2026, that is `3`.',
      given: rust`let year = 2026;`,
      add: rust`let mut days = 0;
for y in 2001..year {
    if y % 4 == 0 && y % 100 != 0 || y % 400 == 0 {
        days += 366;
    } else {
        days += 365;
    }
}
println!("{}", days % 7);`,
      hint: 'The range `2001..year` stops just before `year`, which is what you need.',
      shows: '3',
      again: [{ swap: [['year = 2026', 'year = 2001']], shows: '0' }, { swap: [['year = 2026', 'year = 2005']], shows: '5' }],
    }),
    inMain('medium', 'Draw the days', {
      prompt: 'Draw a month with `days` days that begins on weekday `first` (0 is Monday). Each day takes 2 places and a space, and after Sunday comes a new line. For the days before the first, show 3 spaces each.\n\n```text\n          1  2  3  4\n 5  6  7  8  9 10 11\n```',
      given: rust`let first = 3;
let days = 11;`,
      add: rust`for _ in 0..first {
    print!("   ");
}
for day in 1..=days {
    print!("{day:2} ");
    if (first + day) % 7 == 0 {
        println!();
    }
}
println!();`,
      hint: 'First a loop for the empty places. After day `day`, there have been `first + day` places. If that can be divided by 7, the week is over.',
      shows: '          1  2  3  4\n 5  6  7  8  9 10 11',
      again: { swap: [['first = 3', 'first = 0'], ['days = 11', 'days = 9']], shows: ' 1  2  3  4  5  6  7\n 8  9' },
    }),
    inMain('hard', 'The first of the month', {
      prompt: 'Show the weekday (0 is Monday) on which the month begins. `january` is the weekday of 1 January. For March 2026 that is `6`.',
      given: rust`let january = 3;
let month = 3;
let leap = false;`,
      add: rust`let mut days = january;
for m in 1..month {
    days += match m {
        2 if leap => 29,
        2 => 28,
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    };
}
println!("{}", days % 7);`,
      hint: 'Add the days of all months before this one to `january`, and take the rest by 7.',
      shows: '6',
      again: [{ swap: [['month = 3', 'month = 1']], shows: '3' }, { swap: [['leap = false', 'leap = true']], shows: '0' }, { swap: [['month = 3', 'month = 12']], shows: '1' }],
    }),
    inMain('expert', 'The whole page', {
      prompt: 'The input has the month and the year, such as `1 2026`. Draw the whole page:\n\n```text\nMo Tu We Th Fr Sa Su\n          1  2  3  4\n 5  6  7  8  9 10 11\n12 13 14 15 16 17 18\n19 20 21 22 23 24 25\n26 27 28 29 30 31\n```\n\nThe year is 2001 or later.',
      headers: ['std::io'],
      given: rust`let mut line = String::new();
io::stdin().read_line(&mut line).unwrap();
let (month, year) = line.trim().split_once(' ').unwrap();
let month: i32 = month.parse().unwrap();
let year: i32 = year.parse().unwrap();`,
      add: rust`let mut before = 0;
let mut length = 0;
for y in 2001..=year {
    let leap = y % 4 == 0 && y % 100 != 0 || y % 400 == 0;
    for m in 1..=12 {
        length = match m {
            2 if leap => 29,
            2 => 28,
            4 | 6 | 9 | 11 => 30,
            _ => 31,
        };
        if y == year && m == month {
            break;
        }
        before += length;
    }
}
let first = before % 7;
println!("Mo Tu We Th Fr Sa Su");
print!("{}", "   ".repeat(first as usize));
for day in 1..=length {
    print!("{day:2} ");
    if (first + day) % 7 == 0 {
        println!();
    }
}
println!();`,
      hint: 'Put the parts together: the days of all years before, the days of all months before, the rest by 7, and then the drawing.',
      input: '1 2026\n',
      shows: 'Mo Tu We Th Fr Sa Su\n          1  2  3  4\n 5  6  7  8  9 10 11\n12 13 14 15 16 17 18\n19 20 21 22 23 24 25\n26 27 28 29 30 31',
      again: [{ input: '2 2024\n', shows: 'Mo Tu We Th Fr Sa Su\n          1  2  3  4\n 5  6  7  8  9 10 11\n12 13 14 15 16 17 18\n19 20 21 22 23 24 25\n26 27 28 29' }, { input: '3 2001\n', shows: 'Mo Tu We Th Fr Sa Su\n          1  2  3  4\n 5  6  7  8  9 10 11\n12 13 14 15 16 17 18\n19 20 21 22 23 24 25\n26 27 28 29 30 31' }],
    }),
  ],
  questions: [
    mc('Which of these is a leap year?', ['2000', '1900', '2100', '2026'], 0, 'It can be divided by 400.', gives('true', rust`let y = 2000;
println!("{}", y % 4 == 0 && y % 100 != 0 || y % 400 == 0);`)),
    mc('Today is weekday 5. Which weekday is it in 10 days?', ['1', '15', '5', '3'], 0, '15 % 7 is 1.', gives('1', rust`println!("{}", (5 + 10) % 7);`)),
    mc('What does the guard do in `2 if leap => 29`?', ['The arm fits only in a leap year', 'It adds a day to every month', 'It makes February the default', 'It checks the year'], 0, 'Otherwise the next arm for 2 is taken.', gives('28', rust`let leap = false;
println!("{}", match 2 {
    2 if leap => 29,
    2 => 28,
    _ => 31,
});`)),
    mc('Which years does `2001..2004` go through?', ['2001, 2002 and 2003', '2001 to 2004', '2002 and 2003', '2002 to 2004'], 0, 'The end isn\'t included, which fits for "all years before".', gives('3', rust`println!("{}", (2001..2004).count());`)),
    mc('A month begins on weekday 6 (Sunday). After which day comes the first new line?', ['1', '6', '7', '2'], 0, '6 + 1 is 7, and that can be divided by 7.', gives('true', rust`println!("{}", (6 + 1) % 7 == 0);`)),
    mc('What does `print!("{day:2} ");` show for day 5?', ['A space, a 5 and a space', 'A 5 and two spaces', '05 and a space', '5.00'], 0, 'Two places for the number, which stands on the right.', gives('[ 5 ]', rust`let day = 5;
print!("[{day:2} ]");`)),
  ],
})
