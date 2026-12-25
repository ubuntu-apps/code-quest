// Decisions and loops: break and continue. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, gives, inMain, makeTopic, matches, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'break_continue',
  title: 'break and continue',
  paragraphs: [
    'Two words give you more control over a loop. `break` ends the loop at once, and the program goes on after it.',
    example(c`// The first number after 50 that divides by 13
for (int i = 51; i <= 100; i++) {
    if (i % 13 == 0) {
        printf("%d\n", i);
        break;
    }
}`),
    '`continue` skips the rest of this round only, and goes on with the next one.',
    example(c`for (int i = 1; i <= 6; i++) {
    if (i == 4) {
        continue;
    }
    printf("%d\n", i);
}`),
    '`break` is perfect for searching: once you have found something, there is no need to look further. Often you also want to know afterwards **whether** something was found. Keep that in a variable that starts at 0, called a **flag**:',
    example(c`int n = 91, found = 0;
for (int i = 2; i < n; i++) {
    if (n % i == 0) {
        found = 1;
        break;
    }
}
printf("%s\n", found ? "Divides" : "Prime");`),
    '`while (1)` is a loop that never ends by itself, because 1 is always true. Together with `break` it is useful when the check belongs in the middle of the round, for example right after reading input.',
    'Be careful with `continue` in a `while` loop: it also skips the line that changes the counter, if that comes later. In a `for`, the step (`i++`) still runs.',
    'Inside a `switch`, `break` ends the `switch`, not the loop around it.',
  ],
  sandboxCode: program(c`for (int i = 1; i <= 10; i++) {
    if (i == 3) {
        continue;
    }
    if (i == 7) {
        break;
    }
    printf("%d\n", i);
}`),
  sandboxSnippets: [
    snippet('Find the first', program(c`for (int i = 100; i > 0; i--) {
    if (i % 17 == 0) {
        printf("%d\n", i);
        break;
    }
}`)),
    snippet('Skip some', program(c`for (int i = 1; i <= 12; i++) {
    if (i % 3 == 0) {
        continue;
    }
    printf("%d ", i);
}
printf("\n");`)),
    snippet('Until stop', program(c`// Type numbers in the Input box, with -1 at the end: 5 8 2 -1
int n = 0, total = 0;
while (1) {
    if (scanf("%d", &n) != 1 || n == -1) {
        break;
    }
    total += n;
}
printf("%d\n", total);`)),
    snippet('A flag', program(c`int n = 97, found = 0;
for (int i = 2; i < n; i++) {
    if (n % i == 0) {
        found = 1;
        break;
    }
}
printf("%s\n", found ? "Not prime" : "Prime");`)),
  ],
  readMore: CPPREF('language/break', 'cppreference: break'),
  challenges: [
    inMain('easy', 'Stop at a number', {
      prompt: 'Count from 1 to 10, one per line, but end the loop with `break` when `i` reaches `stop`. The number `stop` itself isn\'t shown.',
      given: c`int stop = 4;`,
      add: c`for (int i = 1; i <= 10; i++) {
    if (i == stop) {
        break;
    }
    printf("%d\n", i);
}`,
      hint: 'Check `i == stop` before the `printf`.',
      shows: '1\n2\n3',
      again: { swap: [['stop = 4', 'stop = 2']], shows: '1' },
      tests: [['Uses break', uses('break')]],
    }),
    inMain('easy', 'Skip one', {
      prompt: 'Show the numbers from 1 to 5, one per line, but leave out `skip`. Use `continue`.',
      given: c`int skip = 3;`,
      add: c`for (int i = 1; i <= 5; i++) {
    if (i == skip) {
        continue;
    }
    printf("%d\n", i);
}`,
      hint: 'When `i == skip`, write `continue;` before the `printf`.',
      shows: '1\n2\n4\n5',
      again: { swap: [['skip = 3', 'skip = 1']], shows: '2\n3\n4\n5' },
      tests: [['Uses continue', uses('continue')]],
    }),
    inMain('easy', 'The first multiple', {
      prompt: 'Show the first number above `start` that divides by 9. Use a loop and `break`.',
      given: c`int start = 100;`,
      add: c`for (int i = start + 1; i <= start + 9; i++) {
    if (i % 9 == 0) {
        printf("%d\n", i);
        break;
    }
}`,
      hint: 'Start the loop at `start + 1`. Show the number and `break` when `i % 9 == 0`.',
      shows: '108',
      again: { swap: [['start = 100', 'start = 18']], shows: '27' },
      tests: [['Uses break', uses('break')]],
    }),
    inMain('medium', 'Only the positive ones', {
      prompt: 'Read all the numbers and add up only the positive ones. Use `continue` for the others. The input is `5 -3 8 -1`.',
      given: c`int n = 0, total = 0;`,
      add: c`while (scanf("%d", &n) == 1) {
    if (n <= 0) {
        continue;
    }
    total += n;
}
printf("%d\n", total);`,
      hint: 'Inside the loop: when `n <= 0`, `continue;`. Otherwise add it.',
      input: '5 -3 8 -1\n',
      shows: '13',
      again: { input: '-7 0 2 2\n', shows: '4' },
      tests: [['Uses continue', uses('continue')]],
    }),
    inMain('medium', 'Until minus one', {
      prompt: 'Count the numbers in the input until -1 comes. The -1 doesn\'t count. The input is `8 6 7 -1 5`.',
      given: c`int n = 0, count = 0;`,
      add: c`while (scanf("%d", &n) == 1) {
    if (n == -1) {
        break;
    }
    count++;
}
printf("%d\n", count);`,
      hint: 'Read in the condition, and `break` when `n == -1`, before you count.',
      input: '8 6 7 -1 5\n',
      shows: '3',
      again: [{ input: '-1\n', shows: '0' }, { input: '1 2 3 4 -1\n', shows: '4' }],
      tests: [['Uses break', uses('break')]],
    }),
    inMain('medium', 'Was it there?', {
      prompt: 'Read all the numbers and show `Found` if `wanted` is one of them, and `Not found` if not. Use a flag. The input is `3 9 12`.',
      given: c`int wanted = 9;
int n = 0;`,
      add: c`int found = 0;
while (scanf("%d", &n) == 1) {
    if (n == wanted) {
        found = 1;
        break;
    }
}
if (found) {
    printf("Found\n");
} else {
    printf("Not found\n");
}`,
      hint: 'Start with `int found = 0;`. Set it to 1 when the number comes by. Decide after the loop.',
      input: '3 9 12\n',
      shows: 'Found',
      again: [{ input: '1 2 3\n', shows: 'Not found' }, { input: '9\n', shows: 'Found' }],
    }),
    inMain('hard', 'Prime or not', {
      prompt: 'A prime number is larger than 1 and divides only by 1 and itself. Show `Prime` or `Not prime` for `n`.',
      given: c`int n = 29;`,
      add: c`int prime = n > 1;
for (int i = 2; i < n; i++) {
    if (n % i == 0) {
        prime = 0;
        break;
    }
}
printf("%s\n", prime ? "Prime" : "Not prime");`,
      hint: 'Try every `i` from 2 up to `n - 1`. If one divides `n`, it isn\'t prime and you can stop. Think of 1 as well.',
      shows: 'Prime',
      again: [
        { swap: [['n = 29', 'n = 91']], shows: 'Not prime' },
        { swap: [['n = 29', 'n = 1']], shows: 'Not prime' },
        { swap: [['n = 29', 'n = 2']], shows: 'Prime' },
      ],
    }),
    inMain('hard', 'Enough money?', {
      prompt: 'Read prices one by one and take each from `money`. Stop with `Not enough` at the first price you can\'t pay. If you can pay them all, show `Left: 5`. The input is `20 15 10`.',
      given: c`int money = 50;
int price = 0;
int enough = 1;`,
      add: c`while (scanf("%d", &price) == 1) {
    if (price > money) {
        enough = 0;
        break;
    }
    money -= price;
}
if (enough) {
    printf("Left: %d\n", money);
} else {
    printf("Not enough\n");
}`,
      hint: 'When `price > money`, set `enough` to 0 and `break`. Show the result after the loop.',
      input: '20 15 10\n',
      shows: 'Left: 5',
      again: [{ input: '30 30 1\n', shows: 'Not enough' }, { input: '50\n', shows: 'Left: 0' }],
    }),
    inMain('expert', 'Guess the number', {
      prompt: 'Read guesses until `secret` is guessed. Show `Higher` when the secret is higher, `Lower` when it is lower, and `Right in 3` with the number of guesses at the end. The input is `50 20 37`.',
      given: c`int secret = 37;
int guess = 0, tries = 0;`,
      add: c`while (scanf("%d", &guess) == 1) {
    tries++;
    if (guess == secret) {
        printf("Right in %d\n", tries);
        break;
    } else if (guess < secret) {
        printf("Higher\n");
    } else {
        printf("Lower\n");
    }
}`,
      hint: 'Count each guess first. Then use `if`, `else if` and `else`, with a `break` for the right one.',
      input: '50 20 37\n',
      shows: 'Lower\nHigher\nRight in 3',
      again: [{ input: '37 1\n', shows: 'Right in 1' }, { input: '36 38 37\n', shows: 'Higher\nLower\nRight in 3' }],
      tests: [['Uses a loop', matches('\\b(?:while|for)\\s*\\(')]],
    }),
    inMain('expert', 'The largest common divisor', {
      prompt: 'Show the largest number that divides both `a` and `b`. Start at the smaller one and count down.',
      given: c`int a = 48;
int b = 36;`,
      add: c`int i = a < b ? a : b;
while (i > 1) {
    if (a % i == 0 && b % i == 0) {
        break;
    }
    i--;
}
printf("%d\n", i);`,
      hint: 'The first number (counting down) for which `a % i == 0 && b % i == 0` is the answer. Every pair has at least 1.',
      shows: '12',
      again: [{ swap: [['a = 48', 'a = 35']], shows: '1' }, { swap: [['a = 48', 'a = 9']], shows: '9' }],
      tests: [['Uses a loop', matches('\\b(?:while|for)\\s*\\(')]],
    }),
  ],
  questions: [
    mc('What does `break` do in a loop?', ['It ends the loop', 'It skips one round', 'It ends the program', 'It starts the loop again'], 0,
      'The program goes on after the loop.'),
    mc('What does `continue` do?', ['It goes on with the next round', 'It ends the loop', 'It repeats the same round', 'It waits for input'], 0,
      'Only the rest of this round is skipped.'),
    mc('What does this show?\n\n```\nfor (int i = 1; i <= 5; i++) {\n    if (i == 3) break;\n    printf("%d", i);\n}\n```', ['12', '123', '1245', '45'], 0,
      'At 3 the loop ends, before the `printf`.', gives('12', c`for (int i = 1; i <= 5; i++) {
    if (i == 3) break;
    printf("%d", i);
}`)),
    mc('And with `continue` instead of `break`?', ['1245', '12', '12345', '3'], 0,
      'Only the round for 3 is skipped.', gives('1245', c`for (int i = 1; i <= 5; i++) {
    if (i == 3) continue;
    printf("%d", i);
}`)),
    mc('What does `while (1)` mean?', ['Repeat until something ends the loop', 'Repeat once', 'Never run', 'Repeat while n is 1'], 0,
      '1 is always true, so you need a `break`.'),
    mc('What is a flag?', ['A variable that remembers whether something happened', 'A word that ends a loop', 'An error message', 'A kind of loop'], 0,
      'It starts at 0 and becomes 1, for example when something is found.'),
    mc('Does `i++` still run after `continue` in a `for` loop?', ['Yes', 'No', 'Only in the last round', 'Only with break'], 0,
      'The step belongs to the `for` itself, so the loop goes on normally.'),
    mc('A `switch` stands inside a loop. What does `break` in one of its cases end?', ['The switch', 'The loop', 'Both', 'The program'], 0,
      '`break` ends the innermost `switch` or loop.', gives('x1x2', c`for (int i = 1; i <= 2; i++) {
    switch (i) {
        case 1:
            printf("x1");
            break;
        case 2:
            printf("x2");
            break;
    }
}`)),
    qShort('Which word skips the rest of one round? Type it.', 'continue', '`break` would end the whole loop.'),
  ],
})
