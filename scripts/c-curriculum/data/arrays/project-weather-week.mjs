// Arrays side quest (easy): A week of weather. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, gives, leaves, makeProject, mc, snippet } from '../_builders.mjs'

const average = c`double average(const int n[], int size) {
    int total = 0;
    for (int i = 0; i < size; i++) {
        total += n[i];
    }
    return (double)total / size;
}`
const warmest = c`int warmest(const int n[], int size) {
    int best = 0;
    for (int i = 1; i < size; i++) {
        if (n[i] > n[best]) {
            best = i;
        }
    }
    return best;
}`
const above = c`int days_above(const int n[], int size, double limit) {
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (n[i] > limit) {
            count++;
        }
    }
    return count;
}`
const chart = c`void show_chart(const int n[], int size) {
    for (int i = 0; i < size; i++) {
        printf("%d %2d ", i + 1, n[i]);
        for (int j = 0; j < n[i]; j++) {
            printf("#");
        }
        printf("\n");
    }
}`
const report = '1 12 ############\n2 15 ###############\n3  9 #########\n4 14 ##############\n5 18 ##################\n6 17 #################\n7 13 #############\nAverage: 14.0\nWarmest: day 5\nAbove average: 3 days'

export default makeProject('easy', {
  id: 'proj_weather_week',
  title: 'A week of weather',
  paragraphs: [
    'You measure the temperature at noon for a week. Your program shows a chart and a few facts:',
    `\`\`\`text\n${report}\n\`\`\``,
    'The temperatures are in an array. Each fact becomes a small function that takes the array and its size: the average, the warmest day, and the number of days above a limit.',
    'Remember the difference between an **index** and a day. The first day is day 1, but it is at index 0.',
    'All temperatures here are 0 or higher, so the chart can show one `#` for each degree.',
  ],
  sandboxCode: fnProgram(average, c`int week[7] = {12, 15, 9, 14, 18, 17, 13};
for (int i = 0; i < 7; i++) {
    printf("Day %d: %d degrees\n", i + 1, week[i]);
}
printf("Average: %.1f\n", average(week, 7));`),
  sandboxSnippets: [
    snippet('One bar', fnProgram('// One # for each degree', c`int degrees = 9;
for (int j = 0; j < degrees; j++) {
    printf("#");
}
printf("\n");`)),
    snippet('Index and day', fnProgram(warmest, c`int week[7] = {12, 15, 9, 14, 18, 17, 13};
int i = warmest(week, 7);
printf("index %d, day %d, %d degrees\n", i, i + 1, week[i]);`)),
  ],
  challenges: [
    fnTask('easy', 'The average', {
      prompt: 'Write a function `average` that takes the array and its size and returns the average, with decimals.',
      write: average,
      main: c`int week[7] = {12, 15, 9, 14, 18, 17, 13};
printf("%.1f\n", average(week, 7));`,
      hint: 'Add them up and divide with a cast: `(double)total / size`.',
      shows: '14.0',
      calls: [['average([1, 2], 2)', 1.5], ['average([7], 1)', 7]],
    }),
    fnTask('easy', 'The warmest day', {
      prompt: 'Write a function `warmest` that returns the **index** of the highest temperature. When two are equal, the first one counts.',
      write: warmest,
      main: c`int week[7] = {12, 15, 9, 14, 18, 17, 13};
printf("Day %d\n", warmest(week, 7) + 1);`,
      hint: 'Remember the index of the best so far, starting with 0.',
      shows: 'Day 5',
      calls: [['warmest([9, 9, 1], 3)', 0], ['warmest([1, 2, 3], 3)', 2]],
    }),
    fnTask('medium', 'Days above', {
      prompt: 'Write a function `days_above` that takes the array, its size and a limit (`double`). It returns how many days are warmer than the limit.',
      write: above,
      main: c`int week[7] = {12, 15, 9, 14, 18, 17, 13};
printf("%d\n", days_above(week, 7, 14.0));`,
      hint: 'Count when `n[i] > limit`. A day of exactly the limit doesn\'t count.',
      shows: '3',
      calls: [['days_above([10, 11, 12], 3, 10.5)', 2], ['days_above([10, 11], 2, 50)', 0], ['days_above([10, 11], 2, 10)', 1]],
    }),
    fnTask('medium', 'The chart', {
      prompt: 'Write a function `show_chart`. For each day it shows the day number, a space, the temperature in 2 places, a space, and one `#` for each degree: `3  9 #########`.',
      write: chart,
      main: c`int days[3] = {3, 12, 0};
show_chart(days, 3);`,
      hint: 'Start each line with `printf("%d %2d ", i + 1, n[i]);`. Then an inner loop shows `n[i]` signs.',
      shows: '1  3 ###\n2 12 ############\n3  0',
      again: { swap: [['{3, 12, 0}', '{1, 1, 5}']], shows: '1  1 #\n2  1 #\n3  5 #####' },
    }),
    fnTask('hard', 'Fill in the missing days', {
      prompt: 'Sometimes a day wasn\'t measured. Then it is -1. Write a function `fill_gaps` that gives each such day the temperature of the day before. The first day is always measured.',
      write: c`void fill_gaps(int n[], int size) {
    for (int i = 1; i < size; i++) {
        if (n[i] == -1) {
            n[i] = n[i - 1];
        }
    }
}`,
      main: c`int week[7] = {12, -1, 9, -1, -1, 17, 13};
fill_gaps(week, 7);
for (int i = 0; i < 7; i++) {
    printf("%d ", week[i]);
}
printf("\n");`,
      hint: 'Go from left to right, starting at index 1. Because the day before has already been filled in, two gaps in a row work too.',
      shows: '12 12 9 9 9 17 13',
      tests: [leaves([5, -1, -1, -1], 'fill_gaps(a, 4)', [5, 5, 5, 5]), leaves([5, 6], 'fill_gaps(a, 2)', [5, 6])],
    }),
    fnTask('expert', 'The whole report', {
      prompt: `Read 7 temperatures into an array and show the report. The functions are ready. For the input \`12 15 9 14 18 17 13\`:\n\n\`\`\`text\n${report}\n\`\`\``,
      starter: fnProgram([average, warmest, above, chart].join('\n\n'), c`int week[7] = {0};
// Read the temperatures and show the report`),
      answer: fnProgram([average, warmest, above, chart].join('\n\n'), c`int week[7] = {0};
for (int i = 0; i < 7; i++) {
    scanf("%d", &week[i]);
}
show_chart(week, 7);
printf("Average: %.1f\n", average(week, 7));
printf("Warmest: day %d\n", warmest(week, 7) + 1);
printf("Above average: %d days\n", days_above(week, 7, average(week, 7)));`),
      hint: 'Read with a loop and `&week[i]`. A call can be an argument: `days_above(week, 7, average(week, 7))`.',
      input: '12 15 9 14 18 17 13\n',
      shows: report,
      again: { input: '1 2 3 4 5 6 7\n', shows: '1  1 #\n2  2 ##\n3  3 ###\n4  4 ####\n5  5 #####\n6  6 ######\n7  7 #######\nAverage: 4.0\nWarmest: day 7\nAbove average: 3 days' },
    }),
  ],
  questions: [
    mc('The warmest day is at index 4. Which day of the week is that, if the first is day 1?', ['Day 5', 'Day 4', 'Day 3', 'Day 6'], 0,
      'The day is the index plus 1.'),
    mc('Why does `average` use a cast to `double`?', ['Otherwise the decimals are cut off', 'An array needs it', 'To make it faster', 'To round up'], 0,
      'Dividing two whole numbers gives a whole number.', gives('2 2.5', c`int total = 5, size = 2;
printf("%d %.1f\n", total / size, (double)total / size);`)),
    mc('Which function needs to change the array?', ['fill_gaps', 'average', 'warmest', 'show_chart'], 0,
      'The others only read, so their parameter is `const`.'),
    mc('Two days have the same highest temperature. Which one does `warmest` give, with `>`?', ['The first', 'The last', 'Both', 'Neither'], 0,
      'A later day must be higher, not just equal.', fnGives('0', warmest, c`int n[3] = {9, 9, 1};
printf("%d\n", warmest(n, 3));`)),
    mc('Why does `fill_gaps` start at index 1?', ['Index 0 has no day before it', 'Index 0 is always -1', 'To save time', 'Arrays start at 1'], 0,
      '`n[i - 1]` would be outside the array.'),
    mc('What does `%2d` do in the chart?', ['It gives the number 2 places, so the bars line up', 'It shows the number twice', 'It shows 2 decimals', 'It divides by 2'], 0,
      'A 9 gets a space in front.', gives('| 9|', c`printf("|%2d|\n", 9);`)),
  ],
})
