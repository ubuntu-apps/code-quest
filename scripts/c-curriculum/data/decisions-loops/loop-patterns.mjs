// Decisions and loops: Totals, counts and the biggest. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, avoids, c, example, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const loops = ['Uses a loop', matches('\\b(?:while|for)\\s*\\(')]
const readAll = 'while (scanf("%d", &n) == 1) {'

export default makeTopic({
  id: 'loop_patterns',
  title: 'Totals, counts and the biggest',
  paragraphs: [
    'Most loops follow one of a few patterns. Once you know them, you will see them everywhere.',
    '**A total.** Make a variable with 0 before the loop, and add to it in each round.',
    example(c`int total = 0;
for (int i = 1; i <= 10; i++) {
    total += i;
}
printf("%d\n", total);`),
    '**A count.** Start at 0 and add 1, but only when something is true. This counts the numbers up to 50 that divide by 7:',
    example(c`int count = 0;
for (int i = 1; i <= 50; i++) {
    if (i % 7 == 0) {
        count++;
    }
}
printf("%d\n", count);`),
    '**A product.** Works like a total, but start at **1** and multiply. If you start at 0, the result stays 0.',
    '**The biggest.** Keep the best value so far. Start with the first value, and replace it each time a bigger one comes.',
    '**Reading all the input.** `scanf` tells you how many values it read. As long as that is 1, there was another number. At the end of the input it isn\'t 1, and the loop stops:',
    example(c`// Type a few numbers in the Input box
int n = 0, total = 0;
while (scanf("%d", &n) == 1) {
    total += n;
}
printf("%d\n", total);`),
    'For an average you need both a total and a count. Remember to divide as `double`, and check that the count isn\'t 0.',
  ],
  sandboxCode: program(c`int total = 0, count = 0;
for (int i = 1; i <= 20; i++) {
    if (i % 3 == 0) {
        total += i;
        count++;
    }
}
printf("%d numbers, total %d\n", count, total);`),
  sandboxSnippets: [
    snippet('Total', program(c`int total = 0;
for (int i = 1; i <= 100; i++) {
    total += i;
}
printf("%d\n", total);`)),
    snippet('Product', program(c`long long product = 1;
for (int i = 1; i <= 15; i++) {
    product *= i;
}
printf("%lld\n", product);`)),
    snippet('The biggest', program(c`// Type a few numbers in the Input box
int n = 0, biggest = 0;
scanf("%d", &biggest);
while (scanf("%d", &n) == 1) {
    if (n > biggest) {
        biggest = n;
    }
}
printf("%d\n", biggest);`)),
    snippet('Average', program(c`// Type a few numbers in the Input box
int n = 0, total = 0, count = 0;
while (scanf("%d", &n) == 1) {
    total += n;
    count++;
}
if (count > 0) {
    printf("%.2f\n", (double)total / count);
}`)),
  ],
  readMore: CPPREF('language/statements', 'cppreference: statements and loops'),
  challenges: [
    inMain('easy', 'Add them all', {
      prompt: 'Show the sum of all numbers from 1 to `n`. Use a loop.',
      given: c`int n = 10;`,
      add: c`int total = 0;
for (int i = 1; i <= n; i++) {
    total += i;
}
printf("%d\n", total);`,
      hint: 'Start with `int total = 0;` and add `i` in each round.',
      shows: '55',
      again: { swap: [['n = 10', 'n = 4']], shows: '10' },
      tests: [loops],
    }),
    inMain('easy', 'Count the multiples', {
      prompt: 'Show how many numbers from 1 to `n` divide by 4. Use a loop and an `if`.',
      given: c`int n = 30;`,
      add: c`int count = 0;
for (int i = 1; i <= n; i++) {
    if (i % 4 == 0) {
        count++;
    }
}
printf("%d\n", count);`,
      hint: 'Add 1 to `count` when `i % 4 == 0`.',
      shows: '7',
      again: { swap: [['n = 30', 'n = 12']], shows: '3' },
      tests: [loops],
    }),
    inMain('easy', 'Total of the input', {
      prompt: 'Add up all the numbers in the input and show the total. The input is `4 8 15`.',
      given: c`int n = 0;
int total = 0;`,
      add: c`while (scanf("%d", &n) == 1) {
    total += n;
}
printf("%d\n", total);`,
      hint: `\`${readAll}\` goes on until the input ends.`,
      input: '4 8 15\n',
      shows: '27',
      again: { input: '100 -40 5 5 5\n', shows: '75' },
    }),
    inMain('medium', 'Factorial', {
      prompt: 'Show `n` factorial: all numbers from 1 to `n` multiplied together. For 5 that is 1 x 2 x 3 x 4 x 5 = 120. The result can be too big for an `int`.',
      given: c`int n = 5;`,
      add: c`long long product = 1;
for (int i = 1; i <= n; i++) {
    product *= i;
}
printf("%lld\n", product);`,
      hint: 'Start with `long long product = 1;`, multiply in each round, and show it with `%lld`.',
      shows: '120',
      again: { swap: [['n = 5', 'n = 15']], shows: '1307674368000' },
      tests: [loops],
    }),
    inMain('medium', 'The biggest', {
      prompt: 'Show the biggest number in the input. All of them can be negative. The input is `-8 -3 -15`.',
      given: c`int n = 0;`,
      add: c`int biggest = 0;
scanf("%d", &biggest);
while (scanf("%d", &n) == 1) {
    if (n > biggest) {
        biggest = n;
    }
}
printf("%d\n", biggest);`,
      hint: 'Don\'t start `biggest` at 0: read the first number into it before the loop.',
      input: '-8 -3 -15\n',
      shows: '-3',
      again: [{ input: '3 99 12\n', shows: '99' }, { input: '7\n', shows: '7' }],
    }),
    inMain('medium', 'Average', {
      prompt: 'Show the average of the numbers in the input with 1 decimal. Show `No numbers` if there are none. The input is `7 8 8`.',
      given: c`int n = 0;`,
      add: c`int total = 0, count = 0;
while (scanf("%d", &n) == 1) {
    total += n;
    count++;
}
if (count == 0) {
    printf("No numbers\n");
} else {
    printf("%.1f\n", (double)total / count);
}`,
      hint: 'You need a total and a count. Use a cast for the division: `(double)total / count`.',
      input: '7 8 8\n',
      shows: '7.7',
      again: [{ input: '1 2\n', shows: '1.5' }, { input: '\n', shows: 'No numbers' }],
    }),
    inMain('hard', 'Total that starts wrong', {
      prompt: 'This should show 1 + 2 + 3 + 4 = 10, but it shows 4. One line is in the wrong place. Fix it.',
      starter: c`int n = 4;
int shown = 0;
for (int i = 1; i <= n; i++) {
    int total = 0;
    total += i;
    shown = total;
}
printf("%d\n", shown);`,
      answer: c`int n = 4;
int shown = 0;
int total = 0;
for (int i = 1; i <= n; i++) {
    total += i;
    shown = total;
}
printf("%d\n", shown);`,
      hint: '`int total = 0;` runs again in every round. Move it to before the loop.',
      shows: '10',
      again: { swap: [['n = 4', 'n = 6']], shows: '21' },
      tests: [['Doesn\'t type in the total', avoids('10')]],
    }),
    inMain('hard', 'Sum of the digits', {
      prompt: 'Show the sum of the digits of `n`: for 5284 that is 5 + 2 + 8 + 4 = 19.',
      given: c`int n = 5284;`,
      add: c`int sum = 0;
while (n > 0) {
    sum += n % 10;
    n /= 10;
}
printf("%d\n", sum);`,
      hint: '`n % 10` is the last digit, and `n /= 10` takes it off. Repeat while `n > 0`.',
      shows: '19',
      again: { swap: [['n = 5284', 'n = 90001']], shows: '10' },
      tests: [loops],
    }),
    inMain('expert', 'Smallest and biggest', {
      prompt: 'Show the smallest and the biggest number in the input, and the difference between them, like `2 to 14: 12`. The input is `9 2 14 5`.',
      given: c`int n = 0;`,
      add: c`scanf("%d", &n);
int smallest = n, biggest = n;
while (scanf("%d", &n) == 1) {
    if (n < smallest) {
        smallest = n;
    }
    if (n > biggest) {
        biggest = n;
    }
}
printf("%d to %d: %d\n", smallest, biggest, biggest - smallest);`,
      hint: 'Read the first number and use it to start both `smallest` and `biggest`.',
      input: '9 2 14 5\n',
      shows: '2 to 14: 12',
      again: [{ input: '-5 -20\n', shows: '-20 to -5: 15' }, { input: '6\n', shows: '6 to 6: 0' }],
    }),
    inMain('expert', 'Fibonacci', {
      prompt: 'In the Fibonacci numbers, each number is the sum of the two before it: 1 1 2 3 5 8 … Show the first `n` of them on one line, with a space after each.',
      given: c`int n = 8;`,
      add: c`int a = 1, b = 1;
for (int i = 0; i < n; i++) {
    printf("%d ", a);
    int next = a + b;
    a = b;
    b = next;
}
printf("\n");`,
      hint: 'Keep two numbers, `a` and `b`. In each round show `a`, work out `a + b`, and move both one place on.',
      shows: '1 1 2 3 5 8 13 21',
      again: { swap: [['n = 8', 'n = 3']], shows: '1 1 2' },
      tests: [loops],
    }),
  ],
  questions: [
    mc('What does a total start with?', ['0', '1', 'The last number', 'Nothing'], 0,
      'Adding to 0 changes nothing, so it is the right start for a sum.'),
    mc('What does a product start with?', ['1', '0', '10', '-1'], 0,
      'If it started at 0, it would stay 0.', gives('0', c`int product = 0;
for (int i = 1; i <= 5; i++) {
    product *= i;
}
printf("%d\n", product);`)),
    mc('Where do you write `int total = 0;`?', ['Before the loop', 'Inside the loop', 'After the loop', 'In the condition'], 0,
      'Inside the loop it would go back to 0 in every round.'),
    mc('Why not start `biggest` at 0?', ['All the numbers could be negative', '0 isn\'t a number', 'It would be too slow', 'C doesn\'t allow it'], 0,
      'Then 0 would win, although it isn\'t in the list. Start with the first number.'),
    mc('When does `while (scanf("%d", &n) == 1)` stop?', ['When there is no other number to read', 'When n is 1', 'After one number', 'When n is 0'], 0,
      '`scanf` gives back how many values it read.'),
    mc('What does this show?\n\n```\nint count = 0;\nfor (int i = 1; i <= 10; i++) {\n    if (i > 7) {\n        count++;\n    }\n}\nprintf("%d\\n", count);\n```', ['3', '7', '10', '4'], 0,
      'It counts 8, 9 and 10.', gives('3', c`int count = 0;
for (int i = 1; i <= 10; i++) {
    if (i > 7) {
        count++;
    }
}
printf("%d\n", count);`)),
    mc('Which two things do you need for an average?', ['A total and a count', 'The smallest and the biggest', 'A product and a total', 'Two loops'], 0,
      'The average is the total divided by the count.'),
    mc('What does `n % 10` give for 482?', ['2', '48', '4', '8'], 0,
      'The remainder after dividing by 10 is the last digit.', gives('2', c`int n = 482;
printf("%d\n", n % 10);`)),
    qShort('What is the sum of the numbers from 1 to 5?', '15', '1 + 2 + 3 + 4 + 5.', gives('15', c`int total = 0;
for (int i = 1; i <= 5; i++) {
    total += i;
}
printf("%d\n", total);`)),
  ],
})
