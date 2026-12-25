// Decisions and loops: while loops. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const loops = ['Uses a loop', matches('\\b(?:while|for)\\s*\\(')]

export default makeTopic({
  id: 'while_loops',
  title: 'while loops',
  paragraphs: [
    'A **loop** repeats lines of code. `while` looks like `if`, but after the last line it goes back and checks the condition again. It repeats for as long as the condition is true.',
    example(c`int count = 3;
while (count > 0) {
    printf("%d\n", count);
    count--;
}
printf("Go!\n");`),
    'Follow it step by step. `count` is 3, so 3 is shown and `count` becomes 2. Then 2 is shown, then 1. Now `count` is 0, the condition is false, and the program goes on after the loop.',
    'Something inside the loop must change the condition, or it never ends. If you forget `count--`, this loop shows 3 forever. CodeQuest stops such a program after 10 seconds, and you can always press **Stop**.',
    'The condition is checked **before** each round. If it is false at the start, the lines don\'t run at all.',
    '`while` is a good choice when you don\'t know beforehand how many rounds you need. This one counts how many times you can halve a number:',
    example(c`int n = 40, steps = 0;
while (n > 1) {
    n = n / 2;
    steps++;
}
printf("%d\n", steps);`),
    'With `do { … } while (condition);` the check comes at the **end**, so the lines always run at least once. That is handy for asking for input until it is right. Note the semicolon after the condition.',
    example(c`int n = 0;
do {
    n = n + 7;
} while (n < 20);
printf("%d\n", n);`),
  ],
  sandboxCode: program(c`int count = 3;
while (count > 0) {
    printf("%d\n", count);
    count--;
}
printf("Go!\n");`),
  sandboxSnippets: [
    snippet('Count up', program(c`int n = 1;
while (n <= 5) {
    printf("%d\n", n);
    n++;
}`)),
    snippet('Until it is enough', program(c`int coins = 0, days = 0;
while (coins < 50) {
    coins += 8;
    days++;
}
printf("%d days, %d coins\n", days, coins);`)),
    snippet('Read until 0', program(c`// Type numbers in the Input box, with 0 at the end: 4 9 2 0
int n = 0;
scanf("%d", &n);
while (n != 0) {
    printf("%d times 2 is %d\n", n, n * 2);
    n = 0;
    scanf("%d", &n);
}
printf("Done\n");`)),
    snippet('do while', program(c`int n = 100;
do {
    printf("Runs once, even with %d\n", n);
} while (n < 10);`)),
  ],
  readMore: CPPREF('language/while', 'cppreference: while'),
  challenges: [
    inMain('easy', 'Countdown', {
      prompt: 'Count down from `start` to 1, each number on its own line.',
      given: c`int start = 4;`,
      add: c`while (start > 0) {
    printf("%d\n", start);
    start--;
}`,
      hint: 'Repeat while `start > 0`: show it, then take 1 away.',
      shows: '4\n3\n2\n1',
      again: { swap: [['start = 4', 'start = 2']], shows: '2\n1' },
      tests: [loops],
    }),
    inMain('easy', 'Count to a limit', {
      prompt: 'Show the numbers from 1 up to and including `limit`, each on its own line.',
      given: c`int limit = 3;`,
      add: c`int n = 1;
while (n <= limit) {
    printf("%d\n", n);
    n++;
}`,
      hint: 'Start with `int n = 1;` and repeat while `n <= limit`.',
      shows: '1\n2\n3',
      again: { swap: [['limit = 3', 'limit = 5']], shows: '1\n2\n3\n4\n5' },
      tests: [loops],
    }),
    inMain('easy', 'Steps of five', {
      prompt: 'Show 0, 5, 10 and so on, as long as the number is not more than `limit`.',
      given: c`int limit = 15;`,
      add: c`int n = 0;
while (n <= limit) {
    printf("%d\n", n);
    n += 5;
}`,
      hint: 'Add 5 in each round: `n += 5;`',
      shows: '0\n5\n10\n15',
      again: { swap: [['limit = 15', 'limit = 9']], shows: '0\n5' },
      tests: [loops],
    }),
    inMain('medium', 'How many days?', {
      prompt: 'You save `per_day` each day. Show how many days it takes to have at least `goal`. Use a loop.',
      given: c`int goal = 100;
int per_day = 15;`,
      add: c`int saved = 0, days = 0;
while (saved < goal) {
    saved += per_day;
    days++;
}
printf("%d\n", days);`,
      hint: 'Repeat while `saved < goal`. In each round, add the money and count one day.',
      shows: '7',
      again: { swap: [['goal = 100', 'goal = 60']], shows: '4' },
      tests: [loops],
    }),
    inMain('medium', 'Doubling', {
      prompt: 'Start with 1 and keep doubling. Show the first number that is larger than `limit`.',
      given: c`int limit = 1000;`,
      add: c`int n = 1;
while (n <= limit) {
    n *= 2;
}
printf("%d\n", n);`,
      hint: 'Repeat while `n <= limit`, and show `n` after the loop.',
      shows: '1024',
      again: { swap: [['limit = 1000', 'limit = 64']], shows: '128' },
      tests: [loops],
    }),
    inMain('medium', 'One round too few', {
      prompt: 'This should show 1 to 5, but it stops at 4. Fix it.',
      starter: c`int last = 5;
int n = 1;
while (n < last) {
    printf("%d\n", n);
    n++;
}`,
      answer: c`int last = 5;
int n = 1;
while (n <= last) {
    printf("%d\n", n);
    n++;
}`,
      hint: 'When `n` is 5, `n < last` is false. Which comparison includes 5?',
      shows: '1\n2\n3\n4\n5',
      again: { swap: [['last = 5', 'last = 2']], shows: '1\n2' },
    }),
    inMain('hard', 'How many digits?', {
      prompt: 'Show how many digits `n` has. Each time you divide by 10, one digit falls off.',
      given: c`int n = 58213;`,
      add: c`int digits = 0;
while (n > 0) {
    n = n / 10;
    digits++;
}
printf("%d\n", digits);`,
      hint: 'Repeat while `n > 0`: divide by 10 and count.',
      shows: '5',
      again: { swap: [['n = 58213', 'n = 100']], shows: '3' },
      tests: [loops],
    }),
    inMain('hard', 'Add up until 0', {
      prompt: 'Read whole numbers until a 0 comes, and show their sum. The input is `5 12 3 0`.',
      given: c`int n = 0;
int sum = 0;`,
      add: c`scanf("%d", &n);
while (n != 0) {
    sum += n;
    scanf("%d", &n);
}
printf("%d\n", sum);`,
      hint: 'Read one number before the loop, and the next one at the end of each round.',
      input: '5 12 3 0\n',
      shows: '20',
      again: [{ input: '7 -2 0 100\n', shows: '5' }, { input: '0\n', shows: '0' }],
    }),
    inMain('expert', 'Ask again', {
      prompt: 'Read a number until it lies between 1 and 10 (both included). For each wrong number show `Try again`, and for the right one show `Thanks: 7`. The input is `15 -2 7`. Use `do … while`.',
      given: c`int n = 0;`,
      add: c`do {
    scanf("%d", &n);
    if (n < 1 || n > 10) {
        printf("Try again\n");
    }
} while (n < 1 || n > 10);
printf("Thanks: %d\n", n);`,
      hint: 'Read inside `do { … }`, show `Try again` with an `if`, and repeat `while (n < 1 || n > 10);`',
      input: '15 -2 7\n',
      shows: 'Try again\nTry again\nThanks: 7',
      again: [{ input: '10\n', shows: 'Thanks: 10' }, { input: '0 1\n', shows: 'Try again\nThanks: 1' }],
      tests: [['Uses do while', matches('\\bdo\\b[\\s\\S]*\\bwhile\\b')]],
    }),
    inMain('expert', 'The 3n + 1 puzzle', {
      prompt: 'Start with `n`. If it is even, halve it. If it is odd, multiply by 3 and add 1. Repeat until it is 1, and show how many steps that takes. (Nobody has ever proved that every number gets to 1.)',
      given: c`int n = 6;`,
      add: c`int steps = 0;
while (n != 1) {
    if (n % 2 == 0) {
        n = n / 2;
    } else {
        n = 3 * n + 1;
    }
    steps++;
}
printf("%d\n", steps);`,
      hint: 'Put an `if` and `else` inside `while (n != 1)`, and count one step in each round.',
      shows: '8',
      again: [{ swap: [['n = 6', 'n = 27']], shows: '111' }, { swap: [['n = 6', 'n = 1']], shows: '0' }],
      tests: [loops],
    }),
  ],
  questions: [
    mc('When does a `while` loop stop?', ['When its condition is false', 'After 10 rounds', 'When its condition is true', 'At the first printf'], 0,
      'The condition is checked before every round.'),
    mc('How many lines does this show?\n\n```\nint n = 0;\nwhile (n < 3) {\n    printf("Hi\\n");\n    n++;\n}\n```', ['3', '2', '4', '0'], 0,
      'It runs for `n` 0, 1 and 2.', gives('Hi\nHi\nHi', c`int n = 0;
while (n < 3) {
    printf("Hi\n");
    n++;
}`)),
    mc('What happens if nothing in the loop changes the condition?', ['A true condition stays true, so it never ends', 'It runs once', 'It doesn\'t compile', 'C stops it after 100 rounds'], 0,
      'This is called an endless loop.'),
    mc('The condition of a `while` is false from the start. How often do its lines run?', ['Never', 'Once', 'Twice', 'Forever'], 0,
      'The check comes first.', gives('end', c`int n = 5;
while (n < 3) {
    printf("Hi\n");
}
printf("end\n");`)),
    mc('How is `do … while` different?', ['Its lines always run at least once', 'It has no condition', 'It runs backwards', 'It can\'t end'], 0,
      'It checks the condition at the end of each round.', gives('Hi', c`int n = 5;
do {
    printf("Hi\n");
} while (n < 3);`)),
    mc('After this, what is `n`?\n\n```\nint n = 1;\nwhile (n < 20) {\n    n = n * 3;\n}\n```', ['27', '20', '9', '18'], 0,
      '1, 3, 9, 27: the loop stops at the first value that isn\'t below 20.', gives('27', c`int n = 1;
while (n < 20) {
    n = n * 3;
}
printf("%d\n", n);`)),
    mc('What does `count--;` do in a countdown?', ['It takes 1 away, so the loop can end', 'It shows the count', 'It makes the count negative', 'It starts the loop again'], 0,
      'Without it, the condition would stay true.'),
    mc('When is a `while` loop a good choice?', ['When you don\'t know how many rounds you need', 'When lines run exactly once', 'When there is no condition', 'Only for reading input'], 0,
      'It repeats until something happens.'),
    qShort('What does this show?\n\n```\nint n = 10;\nwhile (n > 4) {\n    n -= 3;\n}\nprintf("%d\\n", n);\n```', '4', '10, 7, 4: now `n > 4` is false.', gives('4', c`int n = 10;
while (n > 4) {
    n -= 3;
}
printf("%d\n", n);`)),
  ],
})
