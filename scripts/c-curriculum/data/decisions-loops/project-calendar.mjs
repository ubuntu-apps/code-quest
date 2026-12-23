// Decisions and loops side quest (hard): A month calendar. Lesson, Try-it snippets, challenges and quiz.
import { c, gives, inMain, makeProject, matches, mc, program, snippet } from '../_builders.mjs'

const feb = 'Mo Tu We Th Fr Sa Su\n          1  2  3  4\n 5  6  7  8  9 10 11\n12 13 14 15 16 17 18\n19 20 21 22 23 24 25\n26 27 28 29'
const april = 'Mo Tu We Th Fr Sa Su\n    1  2  3  4  5  6\n 7  8  9 10 11 12 13\n14 15 16 17 18 19 20\n21 22 23 24 25 26 27\n28 29 30'
const month = c`int leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
int days = 31;
if (month == 2) {
    days = leap ? 29 : 28;
} else if (month == 4 || month == 6 || month == 9 || month == 11) {
    days = 30;
}`

export default makeProject('hard', {
  id: 'proj_calendar',
  title: 'A month calendar',
  paragraphs: [
    'Your program reads a year, a month and the weekday of the first day (1 is Monday, 7 is Sunday). It then shows the calendar of that month.',
    'For the input `2024 2 4` (February 2024 starts on a Thursday) it shows:',
    `\`\`\`text\n${feb}\n\`\`\``,
    'Each day takes 2 places, with a space between the days. The days before the 1st are left empty: 3 spaces for each.',
    'A new line starts after every Sunday. If the month starts on weekday `first`, then day `d` is a Sunday when `(first + d - 1) % 7` is 0. Try it with the calendar above: `first` is 4 and day 4 is a Sunday, because (4 + 4 - 1) % 7 is 0.',
    'You also need to know how many days the month has, and whether it is a leap year. Do it step by step; the last challenge puts the calendar together.',
  ],
  sandboxCode: program(c`int first = 4;
for (int i = 1; i < first; i++) {
    printf("   ");
}
for (int d = 1; d <= 11; d++) {
    printf("%2d", d);
    if ((first + d - 1) % 7 == 0) {
        printf("\n");
    } else {
        printf(" ");
    }
}`),
  sandboxSnippets: [
    snippet('Which day is Sunday?', program(c`int first = 4;
for (int d = 1; d <= 31; d++) {
    if ((first + d - 1) % 7 == 0) {
        printf("%d is a Sunday\n", d);
    }
}`)),
    snippet('Leap year', program(c`// Type a year in the Input box
int year = 0;
scanf("%d", &year);
int leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
printf("%d days in February\n", leap ? 29 : 28);`)),
  ],
  challenges: [
    inMain('easy', 'Numbers in two places', {
      prompt: 'Show the days from 1 to `days` on one line, each in 2 places with a space after it. Use a loop.',
      given: c`int days = 12;`,
      add: c`for (int d = 1; d <= days; d++) {
    printf("%2d ", d);
}
printf("\n");`,
      hint: 'The format is `"%2d "`.',
      shows: ' 1  2  3  4  5  6  7  8  9 10 11 12',
      again: { swap: [['days = 12', 'days = 3']], shows: ' 1  2  3' },
      tests: [['Uses a loop', matches('\\b(?:for|while)\\s*\\(')]],
    }),
    inMain('easy', 'February', {
      prompt: 'Show how many days February has in `year`: 29 in a leap year, and 28 if not. A leap year divides by 4 but not by 100, or it divides by 400.',
      given: c`int year = 2024;`,
      add: c`int leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
printf("%d\n", leap ? 29 : 28);`,
      hint: 'Keep the condition in `int leap = …;` and then choose with `? :`.',
      shows: '29',
      again: [{ swap: [['year = 2024', 'year = 2100']], shows: '28' }, { swap: [['year = 2024', 'year = 2000']], shows: '29' }, { swap: [['year = 2024', 'year = 2025']], shows: '28' }],
    }),
    inMain('medium', 'Days in any month', {
      prompt: 'Read a year and a month and show the number of days. The input is `2024 2`.',
      given: c`int year = 0, month = 0;
scanf("%d %d", &year, &month);`,
      add: `${month}\n${c`printf("%d\n", days);`}`,
      hint: 'Start with `int days = 31;`. Change it for month 2, and for months 4, 6, 9 and 11.',
      input: '2024 2\n',
      shows: '29',
      again: [{ input: '2023 2\n', shows: '28' }, { input: '2023 11\n', shows: '30' }, { input: '2023 12\n', shows: '31' }],
    }),
    inMain('medium', 'All the Sundays', {
      prompt: 'The month starts on weekday `first`. Show every Sunday of the month, one per line. Day `d` is a Sunday when `(first + d - 1) % 7` is 0.',
      given: c`int first = 4;
int days = 29;`,
      add: c`for (int d = 1; d <= days; d++) {
    if ((first + d - 1) % 7 == 0) {
        printf("%d\n", d);
    }
}`,
      hint: 'Go through all the days and show the ones for which the condition is true.',
      shows: '4\n11\n18\n25',
      again: { swap: [['first = 4', 'first = 7'], ['days = 29', 'days = 31']], shows: '1\n8\n15\n22\n29' },
    }),
    inMain('hard', 'The first week', {
      prompt: 'Show the first line of the calendar: 3 spaces for each day before the 1st, then the days up to and including the first Sunday, each in 2 places with a space after it.',
      given: c`int first = 4;`,
      add: c`for (int i = 1; i < first; i++) {
    printf("   ");
}
for (int d = 1; d <= 8 - first; d++) {
    printf("%2d ", d);
}
printf("\n");`,
      hint: 'Use two loops, one after the other. There are `first - 1` empty places, and `8 - first` days.',
      shows: '          1  2  3  4',
      again: [{ swap: [['first = 4', 'first = 1']], shows: ' 1  2  3  4  5  6  7' }, { swap: [['first = 4', 'first = 7']], shows: '                   1' }],
    }),
    inMain('expert', 'The whole calendar', {
      prompt: `Read the year, the month and the weekday of the first day, and show the calendar. For the input \`2024 2 4\`:\n\n\`\`\`text\n${feb}\n\`\`\``,
      given: c`int year = 0, month = 0, first = 0;
scanf("%d %d %d", &year, &month, &first);`,
      add: `${month}\n${c`printf("Mo Tu We Th Fr Sa Su\n");
for (int i = 1; i < first; i++) {
    printf("   ");
}
for (int d = 1; d <= days; d++) {
    printf("%2d", d);
    if ((first + d - 1) % 7 == 0) {
        printf("\n");
    } else {
        printf(" ");
    }
}
printf("\n");`}`,
      hint: 'First the number of days, then the line with the names, then the empty places. In the loop, show `\\n` after a Sunday and a space after any other day.',
      input: '2024 2 4\n',
      shows: feb,
      again: { input: '2025 4 2\n', shows: april },
    }),
  ],
  questions: [
    mc('Which year is a leap year?', ['2000', '1900', '2023', '2100'], 0,
      '2000 divides by 400. 1900 and 2100 divide by 100, but not by 400.', gives('1 0 0 0', c`int a = 2000, b = 1900, d = 2023, e = 2100;
printf("%d ", (a % 4 == 0 && a % 100 != 0) || a % 400 == 0);
printf("%d ", (b % 4 == 0 && b % 100 != 0) || b % 400 == 0);
printf("%d ", (d % 4 == 0 && d % 100 != 0) || d % 400 == 0);
printf("%d\n", (e % 4 == 0 && e % 100 != 0) || e % 400 == 0);`)),
    mc('The month starts on a Wednesday (3). How many empty places come before the 1st?', ['2', '3', '4', '1'], 0,
      'Monday and Tuesday.'),
    mc('What does `n % 7` do in a calendar?', ['It repeats every 7 days', 'It counts the weeks', 'It rounds to 7', 'It gives the month'], 0,
      'The remainders go 0, 1, … 6 and then start again, just like weekdays.'),
    mc('Why are 3 spaces shown for an empty place?', ['A day takes 2 places and a space', 'A week has 3 parts', 'To make it wider', 'printf needs 3'], 0,
      'So the columns line up.'),
    mc('Which months have 30 days?', ['4, 6, 9 and 11', '1, 3, 5 and 7', '2, 4, 6 and 8', '10, 11 and 12'], 0,
      'April, June, September and November.'),
    mc('What does `(4 + 11 - 1) % 7` give?', ['0', '2', '14', '4'], 0,
      '14 divides by 7, so day 11 is a Sunday when the month starts on a Thursday.', gives('0', c`printf("%d\n", (4 + 11 - 1) % 7);`)),
  ],
})
