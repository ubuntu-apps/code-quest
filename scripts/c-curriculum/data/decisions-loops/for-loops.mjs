// Decisions and loops: for loops. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const usesFor = ['Uses for', matches('\\bfor\\s*\\(')]

export default makeTopic({
  id: 'for_loops',
  title: 'for loops',
  paragraphs: [
    'Counting is so common that C has a loop made for it. `for` puts everything about the counter on one line:',
    example(c`for (int i = 1; i <= 5; i++) {
    printf("%d\n", i);
}`),
    'The round brackets have three parts, with semicolons between them. `int i = 1` runs once, at the start. `i <= 5` is the condition, checked before each round. `i++` runs after each round.',
    'So it does the same as this `while` loop, but you can\'t forget a part:',
    '```\nint i = 1;\nwhile (i <= 5) {\n    printf("%d\\n", i);\n    i++;\n}\n```',
    '`i` is the usual name for a counter (from "index"). When you make it inside the `for`, it exists only in the loop.',
    'You can count any way you like: `i += 2` takes steps of 2, and `for (int i = 5; i > 0; i--)` counts down.',
    'To simply do something 10 times, C programmers usually count from 0: `for (int i = 0; i < 10; i++)`. That gives 0 to 9, which is 10 rounds. It fits arrays well, as you will see later.',
    example(c`for (int i = 0; i < 3; i++) {
    printf("Knock ");
}
printf("\n");`),
  ],
  sandboxCode: program(c`for (int i = 1; i <= 5; i++) {
    printf("%d times 7 is %d\n", i, i * 7);
}`),
  sandboxSnippets: [
    snippet('Count down', program(c`for (int i = 5; i > 0; i--) {
    printf("%d\n", i);
}
printf("Lift off!\n");`)),
    snippet('Bigger steps', program(c`for (int i = 0; i <= 100; i += 25) {
    printf("%d%%\n", i);
}`)),
    snippet('Letters', program(c`for (char letter = 'a'; letter <= 'z'; letter++) {
    printf("%c", letter);
}
printf("\n");`)),
    snippet('A line of stars', program(c`// Type a number in the Input box
int width = 0;
scanf("%d", &width);
for (int i = 0; i < width; i++) {
    printf("*");
}
printf("\n");`)),
  ],
  readMore: CPPREF('language/for', 'cppreference: for'),
  challenges: [
    inMain('easy', 'One to a limit', {
      prompt: 'Use `for` to show the numbers from 1 up to and including `limit`, each on its own line.',
      given: c`int limit = 4;`,
      add: c`for (int i = 1; i <= limit; i++) {
    printf("%d\n", i);
}`,
      hint: '`for (int i = 1; i <= limit; i++)`',
      shows: '1\n2\n3\n4',
      again: { swap: [['limit = 4', 'limit = 2']], shows: '1\n2' },
      tests: [usesFor],
    }),
    inMain('easy', 'Say it again', {
      prompt: 'Show `Hurray!` as many times as `times` says, each on its own line. Use `for`.',
      given: c`int times = 3;`,
      add: c`for (int i = 0; i < times; i++) {
    printf("Hurray!\n");
}`,
      hint: 'Count from 0 while `i < times`.',
      shows: 'Hurray!\nHurray!\nHurray!',
      again: { swap: [['times = 3', 'times = 1']], shows: 'Hurray!' },
      tests: [usesFor],
    }),
    inMain('easy', 'Even numbers', {
      prompt: 'Show the even numbers from 2 up to and including `limit`, each on its own line. Use `for`.',
      given: c`int limit = 8;`,
      add: c`for (int i = 2; i <= limit; i += 2) {
    printf("%d\n", i);
}`,
      hint: 'Start at 2 and take steps of 2: `i += 2`.',
      shows: '2\n4\n6\n8',
      again: { swap: [['limit = 8', 'limit = 5']], shows: '2\n4' },
      tests: [usesFor],
    }),
    inMain('medium', 'Times table', {
      prompt: 'Show the first 4 lines of the table for `n`, like `1 x 6 = 6`.',
      given: c`int n = 6;`,
      add: c`for (int i = 1; i <= 4; i++) {
    printf("%d x %d = %d\n", i, n, i * n);
}`,
      hint: 'Each line has three values: `i`, `n` and `i * n`.',
      shows: '1 x 6 = 6\n2 x 6 = 12\n3 x 6 = 18\n4 x 6 = 24',
      again: { swap: [['n = 6', 'n = 9']], shows: '1 x 9 = 9\n2 x 9 = 18\n3 x 9 = 27\n4 x 9 = 36' },
      tests: [usesFor],
    }),
    inMain('medium', 'A dashed line', {
      prompt: 'Show a line of `width` dashes, then start a new line. Use `for`.',
      given: c`int width = 12;`,
      add: c`for (int i = 0; i < width; i++) {
    printf("-");
}
printf("\n");`,
      hint: 'Show one `-` without `\\n` in each round. The `\\n` comes after the loop.',
      shows: '------------',
      again: { swap: [['width = 12', 'width = 5']], shows: '-----' },
      tests: [usesFor],
    }),
    inMain('medium', 'Backwards', {
      prompt: 'Read a number and count down from it to 0, on one line with a space after each number. The input is `5`.',
      given: c`int from = 0;
scanf("%d", &from);`,
      add: c`for (int i = from; i >= 0; i--) {
    printf("%d ", i);
}
printf("\n");`,
      hint: '`for (int i = from; i >= 0; i--)`',
      input: '5\n',
      shows: '5 4 3 2 1 0',
      again: { input: '2\n', shows: '2 1 0' },
      tests: [usesFor],
    }),
    inMain('hard', 'From while to for', {
      prompt: 'Rewrite this with `for`, without `while`.',
      starter: c`int last = 20;
int i = 5;
while (i <= last) {
    printf("%d\n", i);
    i += 5;
}`,
      answer: c`int last = 20;
for (int i = 5; i <= last; i += 5) {
    printf("%d\n", i);
}`,
      hint: 'The start, the condition and the step all go between the round brackets.',
      shows: '5\n10\n15\n20',
      again: { swap: [['last = 20', 'last = 11']], shows: '5\n10' },
      tests: [['Uses for and no while', matches('^(?![\\s\\S]*\\bwhile\\b)[\\s\\S]*\\bfor\\s*\\(')]],
    }),
    inMain('hard', 'Commas between', {
      prompt: 'Show the numbers from 1 to `limit` on one line, with a comma and a space between them, but none at the end: `1, 2, 3, 4`.',
      given: c`int limit = 4;`,
      add: c`for (int i = 1; i <= limit; i++) {
    printf("%d", i);
    if (i < limit) {
        printf(", ");
    }
}
printf("\n");`,
      hint: 'Show the comma only when `i < limit`.',
      shows: '1, 2, 3, 4',
      again: { swap: [['limit = 4', 'limit = 1']], shows: '1' },
      tests: [usesFor],
    }),
    inMain('expert', 'FizzBuzz', {
      prompt: 'Count from 1 to `limit`, one per line. Show `Fizz` instead of numbers that divide by 3, `Buzz` for those that divide by 5, and `FizzBuzz` for those that divide by both.',
      given: c`int limit = 15;`,
      add: c`for (int i = 1; i <= limit; i++) {
    if (i % 3 == 0 && i % 5 == 0) {
        printf("FizzBuzz\n");
    } else if (i % 3 == 0) {
        printf("Fizz\n");
    } else if (i % 5 == 0) {
        printf("Buzz\n");
    } else {
        printf("%d\n", i);
    }
}`,
      hint: 'Check for both first: `i % 3 == 0 && i % 5 == 0`.',
      shows: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
      again: { swap: [['limit = 15', 'limit = 6']], shows: '1\n2\nFizz\n4\nBuzz\nFizz' },
      tests: [usesFor],
    }),
    inMain('expert', 'A temperature table', {
      prompt: 'Show Celsius and Fahrenheit from `from` to `to` in steps of 10, both in 5 places with no decimals. Fahrenheit is Celsius times 9 / 5, plus 32:\n\n```text\n    0   32\n   10   50\n   20   68\n```',
      given: c`int from = 0, to = 20;`,
      add: c`for (int celsius = from; celsius <= to; celsius += 10) {
    printf("%5d%5d\n", celsius, celsius * 9 / 5 + 32);
}`,
      hint: 'The counter can have any name: `for (int celsius = from; celsius <= to; celsius += 10)`. Use `%5d%5d`.',
      shows: '    0   32\n   10   50\n   20   68',
      again: { swap: [['from = 0, to = 20', 'from = -10, to = 10']], shows: '  -10   14\n    0   32\n   10   50' },
      tests: [usesFor],
    }),
  ],
  questions: [
    mc('How many rounds does `for (int i = 0; i < 5; i++)` make?', ['5', '4', '6', '0'], 0,
      '`i` is 0, 1, 2, 3 and 4.', gives('5', c`int rounds = 0;
for (int i = 0; i < 5; i++) {
    rounds++;
}
printf("%d\n", rounds);`)),
    mc('Which part of `for (int i = 1; i <= 9; i += 2)` runs after each round?', ['i += 2', 'int i = 1', 'i <= 9', 'All three'], 0,
      'The first part runs once, and the second is checked before each round.'),
    mc('What is the last number shown by `for (int i = 1; i < 10; i += 3) { printf("%d\\n", i); }`?', ['7', '10', '9', '4'], 0,
      '1, 4, 7. The next would be 10, which isn\'t below 10.', gives('1\n4\n7', c`for (int i = 1; i < 10; i += 3) { printf("%d\n", i); }`)),
    mc('What separates the three parts of a `for`?', ['Semicolons', 'Commas', 'Spaces only', 'Colons'], 0,
      '`for (start; condition; step)`'),
    mc('Which loop counts 3, 2, 1?', ['for (int i = 3; i > 0; i--)', 'for (int i = 3; i < 0; i--)', 'for (int i = 1; i <= 3; i++)', 'for (int i = 3; i > 1; i--)'], 0,
      'It goes on while `i` is above 0.', gives('321', c`for (int i = 3; i > 0; i--) { printf("%d", i); }`)),
    mc('`i` is made inside the `for`. Can you use it after the loop?', ['No, it exists only in the loop', 'Yes, always', 'Only if it is 0', 'Only in printf'], 0,
      'Make it before the loop if you need it afterwards.', fails('undeclared identifier', c`for (int i = 0; i < 3; i++) {
}
printf("%d\n", i);`)),
    mc('What does `for (int i = 5; i < 5; i++)` do?', ['Nothing, the condition is false from the start', 'It makes one round', 'It never ends', 'It makes 5 rounds'], 0,
      'The condition is checked before the first round too.', gives('end', c`for (int i = 5; i < 5; i++) {
    printf("Hi\n");
}
printf("end\n");`)),
    mc('What is wrong with `for (int i = 0; i < 3; i--)`?', ['i goes down, so it stays below 3', 'It has too few parts', 'i can\'t start at 0', 'Nothing'], 0,
      'The step goes the wrong way for this condition.'),
    qShort('How many rounds does `for (int i = 1; i <= 7; i++)` make?', '7', 'From 1 up to and including 7.', gives('7', c`int rounds = 0;
for (int i = 1; i <= 7; i++) {
    rounds++;
}
printf("%d\n", rounds);`)),
  ],
})
