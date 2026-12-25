// Decisions and loops side quest (easy): A step counter. Lesson, Try-it snippets, challenges and quiz.
import { c, gives, inMain, makeProject, mc, program, snippet } from '../_builders.mjs'

const report = 'Day 1: 8200\nDay 2: 10500 goal\nDay 3: 12000 goal\nTotal: 30700\nBest: 12000\nGoals: 2 of 3'

export default makeProject('easy', {
  id: 'proj_step_counter',
  title: 'A step counter',
  paragraphs: [
    'A step counter keeps how many steps you take each day. Your program reads the steps, one number per day, and makes a short report.',
    'For the input `8200 10500 12000` the finished program shows:',
    `\`\`\`text\n${report}\n\`\`\``,
    'The goal is 10000 steps a day. A day that reaches it gets the word `goal`.',
    'You need the patterns from this quest: read until the input ends, and keep a count, a total and the best day so far.',
    'Do it step by step. The last challenge puts the report together.',
  ],
  sandboxCode: program(c`// Type steps in the Input box, such as 8200 10500 12000
int steps = 0, day = 0;
while (scanf("%d", &steps) == 1) {
    day++;
    printf("Day %d: %d\n", day, steps);
}`),
  sandboxSnippets: [
    snippet('Goal or not', program(c`int steps = 10500;
printf("%d", steps);
if (steps >= 10000) {
    printf(" goal");
}
printf("\n");`)),
    snippet('Total and count', program(c`// Type a few numbers in the Input box
int n = 0, total = 0, count = 0;
while (scanf("%d", &n) == 1) {
    total += n;
    count++;
}
printf("%d in %d days\n", total, count);`)),
  ],
  challenges: [
    inMain('easy', 'One day', {
      prompt: 'Show the steps, with ` goal` after them if there are at least 10000: `10500 goal`.',
      given: c`int steps = 10500;`,
      add: c`printf("%d", steps);
if (steps >= 10000) {
    printf(" goal");
}
printf("\n");`,
      hint: 'Show the number without `\\n`. Add ` goal` in an `if`, and end the line after it.',
      shows: '10500 goal',
      again: [{ swap: [['steps = 10500', 'steps = 9999']], shows: '9999' }, { swap: [['steps = 10500', 'steps = 10000']], shows: '10000 goal' }],
    }),
    inMain('easy', 'Number the days', {
      prompt: 'Read all the numbers and show each with its day, like `Day 1: 8200`. The input is `8200 10500`.',
      given: c`int steps = 0;`,
      add: c`int day = 0;
while (scanf("%d", &steps) == 1) {
    day++;
    printf("Day %d: %d\n", day, steps);
}`,
      hint: 'Count the days in a variable that goes up by 1 in each round.',
      input: '8200 10500\n',
      shows: 'Day 1: 8200\nDay 2: 10500',
      again: { input: '500 600 700\n', shows: 'Day 1: 500\nDay 2: 600\nDay 3: 700' },
    }),
    inMain('medium', 'The total', {
      prompt: 'Read all the numbers and show only `Total: 30700`. The input is `8200 10500 12000`.',
      given: c`int steps = 0;`,
      add: c`int total = 0;
while (scanf("%d", &steps) == 1) {
    total += steps;
}
printf("Total: %d\n", total);`,
      hint: 'Start `total` at 0 before the loop, and show it after the loop.',
      input: '8200 10500 12000\n',
      shows: 'Total: 30700',
      again: { input: '1 2 3 4\n', shows: 'Total: 10' },
    }),
    inMain('medium', 'The best day', {
      prompt: 'Show the highest number in the input, like `Best: 12000`. The input is `8200 12000 10500`.',
      given: c`int steps = 0;`,
      add: c`int best = 0;
while (scanf("%d", &steps) == 1) {
    if (steps > best) {
        best = steps;
    }
}
printf("Best: %d\n", best);`,
      hint: 'Steps are never negative, so `best` can start at 0 here.',
      input: '8200 12000 10500\n',
      shows: 'Best: 12000',
      again: { input: '300 200 100\n', shows: 'Best: 300' },
    }),
    inMain('hard', 'Goals reached', {
      prompt: 'Count the days, and the days with at least 10000 steps. Show `Goals: 2 of 3`. The input is `8200 10500 12000`.',
      given: c`int steps = 0;`,
      add: c`int days = 0, goals = 0;
while (scanf("%d", &steps) == 1) {
    days++;
    if (steps >= 10000) {
        goals++;
    }
}
printf("Goals: %d of %d\n", goals, days);`,
      hint: 'You need two counts. One goes up in every round, the other only inside the `if`.',
      input: '8200 10500 12000\n',
      shows: 'Goals: 2 of 3',
      again: { input: '100 20000 10000 9999 5\n', shows: 'Goals: 2 of 5' },
    }),
    inMain('expert', 'The whole report', {
      prompt: `Read all the numbers and show the whole report. For the input \`8200 10500 12000\`:\n\n\`\`\`text\n${report}\n\`\`\``,
      given: c`int steps = 0;`,
      add: c`int days = 0, total = 0, best = 0, goals = 0;
while (scanf("%d", &steps) == 1) {
    days++;
    total += steps;
    if (steps > best) {
        best = steps;
    }
    printf("Day %d: %d", days, steps);
    if (steps >= 10000) {
        printf(" goal");
        goals++;
    }
    printf("\n");
}
printf("Total: %d\n", total);
printf("Best: %d\n", best);
printf("Goals: %d of %d\n", goals, days);`,
      hint: 'One loop can do all the work: count, add, compare and show the line of the day. The last three lines come after it.',
      input: '8200 10500 12000\n',
      shows: report,
      again: { input: '10000 400\n', shows: 'Day 1: 10000 goal\nDay 2: 400\nTotal: 10400\nBest: 10000\nGoals: 1 of 2' },
    }),
  ],
  questions: [
    mc('Which variable goes up in every round?', ['The number of days', 'The best day', 'The number of goals', 'The goal'], 0,
      'The others change only when something is true.'),
    mc('Why may `best` start at 0 here?', ['Steps are never negative', '0 is the biggest number', 'It always starts at 0', 'It is a total'], 0,
      'Any number of steps is at least 0. If numbers can be negative, start with the first one.'),
    mc('What does `10000 >= 10000` give?', ['1', '0', '10000', 'An error'], 0,
      'At least 10000 includes 10000.', gives('1', c`int steps = 10000;
printf("%d\n", steps >= 10000);`)),
    mc('Where do the lines with `Total` and `Best` belong?', ['After the loop', 'At the start of the loop', 'Before the loop', 'Inside the if'], 0,
      'Only then have all the days been read.'),
    mc('When does `while (scanf("%d", &steps) == 1)` end?', ['At the end of the input', 'After 7 days', 'When steps is 0', 'When the goal is reached'], 0,
      'Then `scanf` can\'t read another number.'),
    mc('Why does the first `printf` of a day have no `\\n`?', ['The word goal may still follow on the same line', 'Numbers never need one', 'The loop adds it', 'It saves memory'], 0,
      'The new line comes when the whole line is ready.', gives('10500 goal', c`printf("%d", 10500);
printf(" goal");
printf("\n");`)),
  ],
})
