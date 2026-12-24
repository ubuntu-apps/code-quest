// Decisions and loops side quest (hard): A calendar page. Lesson, Try-it snippets, challenges and quiz.
import { cpp, gives, inMain, makeProject, mc, program, programWith, snippet } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_calendar',
  title: 'A calendar page',
  paragraphs: [
    'Your program reads a month and a year, and draws the calendar page for it. This is March 2026:',
    '```text\n Mo Tu We Th Fr Sa Su\n                    1\n  2  3  4  5  6  7  8\n  9 10 11 12 13 14 15\n 16 17 18 19 20 21 22\n 23 24 25 26 27 28 29\n 30 31\n```',
    'You need three things: how many days the month has (with leap years), on which weekday it begins, and a loop that begins a new row after every Sunday.',
    'The weekday can be worked out from any day you know: 1 January 2024 was a Monday. Count the days from there to the first of your month, and take the remainder by 7. 0 is then Monday, and 6 is Sunday.',
    'All months here are from 2024 on, so you never need to count backwards.',
  ],
  sandboxCode: program(cpp`int days = 0;
for (int year = 2024; year < 2026; year++) {
    bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    days += leap ? 366 : 365;
}
std::cout << days % 7 << "\n";`),
  sandboxSnippets: [
    snippet('Rows of 7', programWith(['iomanip'], cpp`for (int day = 1; day <= 31; day++) {
    std::cout << std::setw(3) << day;
    if (day % 7 == 0) {
        std::cout << "\n";
    }
}
std::cout << "\n";`)),
    snippet('Empty places', programWith(['string'], cpp`int first = 3;
std::cout << std::string(3 * first, ' ') << "  1\n";`)),
  ],
  challenges: [
    inMain('easy', 'A leap year?', {
      prompt: 'Read a year and show how many days it has: `366` in a leap year, otherwise `365`. A leap year can be divided by 4 but not by 100, or by 400.',
      given: cpp`int year = 0;
std::cin >> year;`,
      add: cpp`bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
std::cout << (leap ? 366 : 365) << "\n";`,
      hint: '`(year % 4 == 0 && year % 100 != 0) || year % 400 == 0`',
      input: '2028\n',
      shows: '366',
      again: [{ input: '2026\n', shows: '365' }, { input: '2100\n', shows: '365' }, { input: '2400\n', shows: '366' }],
    }),
    inMain('easy', 'Days in the month', {
      prompt: 'Read a month and a year and show how many days that month has.',
      given: cpp`int month = 0, year = 0;
std::cin >> month >> year;
bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;`,
      add: cpp`int days = 31;
switch (month) {
    case 2:
        days = leap ? 29 : 28;
        break;
    case 4:
    case 6:
    case 9:
    case 11:
        days = 30;
        break;
}
std::cout << days << "\n";`,
      hint: 'A `switch` as before, but February has `leap ? 29 : 28` days.',
      input: '2 2028\n',
      shows: '29',
      again: [{ input: '2 2026\n', shows: '28' }, { input: '11 2026\n', shows: '30' }, { input: '3 2026\n', shows: '31' }],
    }),
    inMain('medium', 'The year begins on ...', {
      prompt: 'Read a year (2024 or later) and show the weekday of 1 January as a number: 0 is Monday, 6 is Sunday. 1 January 2024 was a Monday.',
      given: cpp`int year = 0;
std::cin >> year;`,
      add: cpp`int days = 0;
for (int y = 2024; y < year; y++) {
    bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    days += leap ? 366 : 365;
}
std::cout << days % 7 << "\n";`,
      hint: 'Add the days of all years from 2024 to the one before yours. The remainder by 7 is the weekday.',
      input: '2026\n',
      shows: '3',
      again: [{ input: '2024\n', shows: '0' }, { input: '2025\n', shows: '2' }, { input: '2033\n', shows: '5' }],
    }),
    inMain('medium', 'Draw the days', {
      prompt: 'The month has `days` days and begins on weekday `first` (0 is Monday). Draw the rows, each day in 3 places. There are 3 spaces for every empty place before the 1st, and a new row begins after each Sunday.\n\n```text\n           1  2  3  4\n  5  6  7  8  9 10\n```',
      headers: ['iomanip', 'string'],
      given: cpp`int days = 10, first = 3;`,
      add: cpp`std::cout << std::string(3 * first, ' ');
for (int day = 1; day <= days; day++) {
    std::cout << std::setw(3) << day;
    if ((first + day) % 7 == 0) {
        std::cout << "\n";
    }
}
std::cout << "\n";`,
      hint: 'Begin with `std::string(3 * first, \' \')`. A day is a Sunday when `(first + day) % 7 == 0`.',
      shows: '           1  2  3  4\n  5  6  7  8  9 10',
      again: { swap: [['days = 10, first = 3', 'days = 9, first = 0']], shows: '  1  2  3  4  5  6  7\n  8  9' },
    }),
    inMain('hard', 'The first of the month', {
      prompt: 'Read a month and a year, and show the weekday of its first day as a number (0 is Monday). Add the days of the years before it, then those of the months before it.',
      given: cpp`int month = 0, year = 0;
std::cin >> month >> year;`,
      add: cpp`int days = 0;
for (int y = 2024; y < year; y++) {
    bool leap_year = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    days += leap_year ? 366 : 365;
}
bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
for (int m = 1; m < month; m++) {
    if (m == 2) {
        days += leap ? 29 : 28;
    } else if (m == 4 || m == 6 || m == 9 || m == 11) {
        days += 30;
    } else {
        days += 31;
    }
}
std::cout << days % 7 << "\n";`,
      hint: 'Two loops, one after the other: over the years from 2024 to `year - 1`, then over the months from 1 to `month - 1`.',
      input: '3 2026\n',
      shows: '6',
      again: [{ input: '1 2024\n', shows: '0' }, { input: '12 2028\n', shows: '4' }, { input: '3 2024\n', shows: '4' }],
    }),
    inMain('expert', 'The whole page', {
      prompt: 'Read a month and a year, and draw the page with its headline ` Mo Tu We Th Fr Sa Su`:\n\n```text\n Mo Tu We Th Fr Sa Su\n                    1\n  2  3  4  5  6  7  8\n  9 10 11 12 13 14 15\n 16 17 18 19 20 21 22\n 23 24 25 26 27 28 29\n 30 31\n```\n\nThere must be no empty row at the end when the month ends on a Sunday.',
      headers: ['iomanip', 'string'],
      given: cpp`int month = 0, year = 0;
std::cin >> month >> year;`,
      add: cpp`int total = 0, length = 0;
for (int y = 2024; y <= year; y++) {
    bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    int last = y == year ? month : 12;
    for (int m = 1; m <= last; m++) {
        length = 31;
        if (m == 2) {
            length = leap ? 29 : 28;
        } else if (m == 4 || m == 6 || m == 9 || m == 11) {
            length = 30;
        }
        total += length;
    }
}
int first = (total - length) % 7;
std::cout << " Mo Tu We Th Fr Sa Su\n";
std::cout << std::string(3 * first, ' ');
for (int day = 1; day <= length; day++) {
    std::cout << std::setw(3) << day;
    if ((first + day) % 7 == 0 || day == length) {
        std::cout << "\n";
    }
}`,
      hint: 'Put together the length of the month, its first weekday and the drawing. End the row after each Sunday **or** after the last day: `(first + day) % 7 == 0 || day == length`.',
      input: '3 2026\n',
      shows: ' Mo Tu We Th Fr Sa Su\n                    1\n  2  3  4  5  6  7  8\n  9 10 11 12 13 14 15\n 16 17 18 19 20 21 22\n 23 24 25 26 27 28 29\n 30 31',
      again: { input: '2 2027\n', shows: ' Mo Tu We Th Fr Sa Su\n  1  2  3  4  5  6  7\n  8  9 10 11 12 13 14\n 15 16 17 18 19 20 21\n 22 23 24 25 26 27 28' },
    }),
  ],
  questions: [
    mc('Today is Monday (0). Which weekday is it in 100 days?', ['Wednesday (2)', 'Monday (0)', 'Friday (4)', 'Sunday (6)'], 0, '100 % 7 is 2.', gives('2', cpp`std::cout << 100 % 7;`)),
    mc('Is 2100 a leap year?', ['No, it can be divided by 100 but not by 400', 'Yes, it can be divided by 4', 'Yes, all round years are', 'Nobody knows yet'], 0, '2000 was one, because 400 divides it.'),
    mc('Why is February the only month that needs the year?', ['Only its length changes in leap years', 'It is the second month', 'It is the coldest', 'All months need it'], 0, 'All the others always have the same length.'),
    mc('The month begins on a Thursday (3). How many spaces come before the 1st, at 3 per place?', ['9', '3', '12', '6'], 0, 'Monday, Tuesday and Wednesday stay empty.'),
    mc('A normal year has 365 days. By how many weekdays does New Year move on?', ['1', '0', '2', '7'], 0, '365 % 7 is 1.', gives('1', cpp`std::cout << 365 % 7;`)),
    mc('Why does the loop over the months stop before `month`?', ['Only the days before the first of the month count', 'The month could be 12', 'To save time', 'It is a mistake'], 0, 'For January, no months are added at all.'),
  ],
})
