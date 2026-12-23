// Functions side quest (medium): Date tools. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const B = ['stdbool.h']
const leap = c`bool is_leap(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}`
const month = c`int days_in_month(int month, int year) {
    if (month == 2) {
        return is_leap(year) ? 29 : 28;
    }
    if (month == 4 || month == 6 || month == 9 || month == 11) {
        return 30;
    }
    return 31;
}`
const ofYear = c`int day_of_year(int day, int month, int year) {
    int total = day;
    for (int m = 1; m < month; m++) {
        total += days_in_month(m, year);
    }
    return total;
}`
const number = c`int day_number(int day, int month, int year) {
    int total = day_of_year(day, month, year);
    for (int y = 1; y < year; y++) {
        total += is_leap(y) ? 366 : 365;
    }
    return total;
}`
const weekday = c`void show_weekday(int number) {
    switch (number % 7) {
        case 1: printf("Monday\n"); break;
        case 2: printf("Tuesday\n"); break;
        case 3: printf("Wednesday\n"); break;
        case 4: printf("Thursday\n"); break;
        case 5: printf("Friday\n"); break;
        case 6: printf("Saturday\n"); break;
        default: printf("Sunday\n");
    }
}`

export default makeProject('medium', {
  id: 'proj_date_tools',
  title: 'Date tools',
  paragraphs: [
    'On which weekday were you born? How many days is it until your birthday? With a few small functions your program can answer that.',
    'The idea is to give every day a **number**: 1 January of year 1 is day 1, the next day is day 2, and so on. Then the days between two dates are a simple subtraction.',
    'The weekday follows too, because weekdays repeat every 7 days. Day 1 was a Monday (when you count back with our calendar), so the remainder after dividing by 7 is 1 for Monday, 2 for Tuesday, up to 0 for Sunday.',
    'You build it in steps: is it a leap year, how many days does a month have, which day of the year is it, and which day number. Each function uses the ones before it.',
    'Dates are always given as day, month, year.',
  ],
  sandboxCode: fnProgram([leap, month].join('\n\n'), c`printf("%d\n", days_in_month(2, 2024));
printf("%d\n", days_in_month(2, 2025));
printf("%d\n", days_in_month(9, 2025));`, B),
  sandboxSnippets: [
    snippet('Add up the months', fnProgram([leap, month].join('\n\n'), c`int total = 0;
for (int m = 1; m <= 12; m++) {
    total += days_in_month(m, 2024);
}
printf("%d days in 2024\n", total);`, B)),
    snippet('Repeats every 7', fnProgram(weekday, c`for (int number = 1; number <= 9; number++) {
    show_weekday(number);
}`)),
  ],
  challenges: [
    fnTask('easy', 'Is it a leap year?', {
      prompt: 'Write `is_leap`: a year that divides by 4 but not by 100, or that divides by 400.',
      headers: B,
      write: leap,
      main: c`printf("%s\n", is_leap(2024) ? "Leap year" : "Normal year");`,
      hint: 'Return the whole condition at once.',
      shows: 'Leap year',
      calls: [['is_leap(2025)', false], ['is_leap(2100)', false], ['is_leap(2000)', true]],
    }),
    fnTask('easy', 'Days in a month', {
      prompt: 'Write `days_in_month`, which takes a month and a year. Use `is_leap` for February.',
      headers: B,
      above: leap,
      write: month,
      main: c`printf("%d\n", days_in_month(2, 2024));`,
      hint: 'February first, then the four months with 30 days (4, 6, 9 and 11), then the rest.',
      shows: '29',
      calls: [['days_in_month(2, 2023)', 28], ['days_in_month(11, 2023)', 30], ['days_in_month(12, 2023)', 31], ['days_in_month(4, 2024)', 30], ['days_in_month(8, 2024)', 31]],
    }),
    fnTask('medium', 'Which day of the year?', {
      prompt: 'Write `day_of_year`, which takes a day, a month and a year. 1 January is 1, 1 February is 32, and 31 December is 365 or 366.',
      headers: B,
      above: `${leap}\n\n${month}`,
      write: ofYear,
      main: c`printf("%d\n", day_of_year(1, 3, 2024));`,
      hint: 'Start with the day. Then add the days of all the months **before** this month in a loop.',
      shows: '61',
      calls: [['day_of_year(1, 1, 2023)', 1], ['day_of_year(1, 2, 2023)', 32], ['day_of_year(31, 12, 2023)', 365], ['day_of_year(31, 12, 2024)', 366]],
    }),
    fnTask('medium', 'The weekday', {
      prompt: 'Write `show_weekday`, which takes a day number and shows the name of the day. The remainder after dividing by 7 is 1 for `Monday`, 2 for `Tuesday`, and so on; 0 is `Sunday`.',
      write: weekday,
      main: 'show_weekday(738886);',
      hint: 'Use `switch (number % 7)` with a `case` for each day.',
      shows: 'Monday',
      again: [{ swap: [['show_weekday(738886)', 'show_weekday(7)']], shows: 'Sunday' }, { swap: [['show_weekday(738886)', 'show_weekday(738889)']], shows: 'Thursday' }, { swap: [['show_weekday(738886)', 'show_weekday(6)']], shows: 'Saturday' }],
    }),
    fnTask('hard', 'The day number', {
      prompt: 'Write `day_number`, which counts the days from 1 January of year 1 (day 1). Take the day of the year, and add 365 or 366 for every year before it.',
      headers: B,
      above: [leap, month, ofYear].join('\n\n'),
      write: number,
      main: c`printf("%d\n", day_number(1, 1, 2024));`,
      hint: 'A loop from year 1 up to, but not including, `year`: add `is_leap(y) ? 366 : 365`.',
      shows: '738886',
      calls: [['day_number(1, 1, 1)', 1], ['day_number(31, 12, 1)', 365], ['day_number(1, 1, 2000)', 730120], ['day_number(29, 2, 2024)', 738945]],
    }),
    fnTask('expert', 'Born on a …', {
      prompt: 'Write `days_between`, which returns how many days there are between two dates (never negative). Then let `main` read a date of birth and today\'s date, and show the weekday of birth and the days since then. For the input `20 7 1969 1 1 2024`:\n\n```text\nSunday\n19888 days\n```',
      starter: fnProgram([leap, month, ofYear, number, weekday, '// Write days_between here'].join('\n\n'), c`int day = 0, month = 0, year = 0;
int today_day = 0, today_month = 0, today_year = 0;
scanf("%d %d %d", &day, &month, &year);
scanf("%d %d %d", &today_day, &today_month, &today_year);
`, B),
      answer: fnProgram([leap, month, ofYear, number, weekday, c`int days_between(int day1, int month1, int year1, int day2, int month2, int year2) {
    int days = day_number(day2, month2, year2) - day_number(day1, month1, year1);
    return days < 0 ? -days : days;
}`].join('\n\n'), c`int day = 0, month = 0, year = 0;
int today_day = 0, today_month = 0, today_year = 0;
scanf("%d %d %d", &day, &month, &year);
scanf("%d %d %d", &today_day, &today_month, &today_year);
show_weekday(day_number(day, month, year));
printf("%d days\n", days_between(day, month, year, today_day, today_month, today_year));`, B),
      hint: '`days_between` has six parameters: day, month and year, twice. Subtract the two day numbers. For the weekday, call `show_weekday(day_number(day, month, year));`.',
      input: '20 7 1969 1 1 2024\n',
      shows: 'Sunday\n19888 days',
      again: { input: '29 2 2012 29 2 2016\n', shows: 'Wednesday\n1461 days' },
      calls: [['days_between(1, 1, 2024, 1, 1, 2024)', 0], ['days_between(1, 3, 2024, 28, 2, 2024)', 2]],
    }),
  ],
  questions: [
    mc('Why give every day a number?', ['The days between two dates become a subtraction', 'Numbers take less memory', 'C has no dates', 'To find leap years'], 0,
      'And the weekday follows from the remainder after dividing by 7.'),
    mc('Today is Thursday. Which day is it in 14 days?', ['Thursday', 'Wednesday', 'Friday', 'Sunday'], 0,
      '14 divides by 7, so it is the same weekday.'),
    mc('What does 100 % 7 give?', ['2', '14', '0', '7'], 0,
      '14 times 7 is 98, so 2 is left. In 100 days the weekday moves on by 2.', fnGives('2', 'int rest(int n) { return n % 7; }', c`printf("%d\n", rest(100));`)),
    mc('Which months does `day_of_year` add up for 10 April?', ['January, February and March', 'January to April', 'Only March', 'April'], 0,
      'Only the whole months before it. The 10 days of April come from the day itself.'),
    mc('Why does `days_in_month` need the year?', ['For February', 'For December', 'For every month', 'It doesn\'t'], 0,
      'February has 29 days in a leap year.'),
    mc('What does `day_of_year(1, 3, 2023)` give?', ['60', '61', '59', '3'], 0,
      '31 + 28 + 1.', fnGives('60', [leap, month, ofYear].join('\n\n'), c`printf("%d\n", day_of_year(1, 3, 2023));`, B)),
  ],
})
