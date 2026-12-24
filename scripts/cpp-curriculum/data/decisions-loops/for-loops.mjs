// Decisions and loops: for loops. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, fails, gives, inMain, makeTopic, mc, program, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'for_loops',
  title: 'for loops',
  paragraphs: [
    'Counting is so common that it has its own loop. `for` puts start, condition and step on one line.',
    example(cpp`for (int i = 1; i <= 5; i++) {
    std::cout << i << "\n";
}`),
    'First `int i = 1` runs, once. Then, before every round, `i <= 5` is checked. After every round comes `i++`. The three parts are separated by semicolons.',
    'Programmers often count from 0: `for (int i = 0; i < 5; i++)` also makes 5 rounds, with 0, 1, 2, 3 and 4. This fits the index of texts and lists.',
    'You can count down, or in larger steps:',
    example(cpp`for (int i = 10; i >= 0; i -= 5) {
    std::cout << i << " ";
}
std::cout << "\n";`),
    'The variable `i` exists only in the loop. That is good: the next loop can use the same name again.',
    'Which loop should you take? `for` when you know how many rounds there are, `while` when it depends on something that happens on the way.',
  ],
  sandboxCode: program(cpp`for (int i = 1; i <= 10; i++) {
    std::cout << i << " x 7 = " << i * 7 << "\n";
}`),
  sandboxSnippets: [
    snippet('From 0', program(cpp`for (int i = 0; i < 4; i++) {
    std::cout << "round " << i << "\n";
}`)),
    snippet('Count down', program(cpp`for (int i = 3; i > 0; i--) {
    std::cout << i << "...\n";
}`)),
    snippet('Large steps', program(cpp`for (int year = 2000; year <= 2028; year += 4) {
    std::cout << year << " ";
}
std::cout << "\n";`)),
    snippet('i after the loop', program(cpp`// Shows an error: i exists only in the loop.
for (int i = 0; i < 3; i++) {
    std::cout << i << "\n";
}
std::cout << i << "\n";`)),
  ],
  readMore: CPPREF('language/for', 'cppreference: for loop'),
  challenges: [
    inMain('easy', 'Three cheers', {
      prompt: 'Show `Hooray!` `times` times, each on its own line. Use `for`.',
      given: cpp`int times = 3;`,
      add: cpp`for (int i = 0; i < times; i++) {
    std::cout << "Hooray!\n";
}`,
      hint: '`for (int i = 0; i < times; i++) { ... }`',
      shows: 'Hooray!\nHooray!\nHooray!',
      again: [{ swap: [['times = 3', 'times = 1']], shows: 'Hooray!' }, { swap: [['times = 3', 'times = 0']], shows: '' }],
      tests: [['Uses for', uses('for')]],
    }),
    inMain('easy', 'From a to b', {
      prompt: 'Read two numbers and show all whole numbers from the first to the second, each on its own line.',
      given: cpp`int a = 0, b = 0;
std::cin >> a >> b;`,
      add: cpp`for (int i = a; i <= b; i++) {
    std::cout << i << "\n";
}`,
      hint: 'Start at `a`, and go on while `i <= b`.',
      input: '3 6\n',
      shows: '3\n4\n5\n6',
      again: { input: '-1 1\n', shows: '-1\n0\n1' },
    }),
    inMain('easy', 'One round too few', {
      prompt: 'This should show 1 to 5, but the 5 is missing. Repair the condition.',
      starter: cpp`int last = 5;
for (int i = 1; i < last; i++) {
    std::cout << i << " ";
}
std::cout << "\n";`,
      answer: cpp`int last = 5;
for (int i = 1; i <= last; i++) {
    std::cout << i << " ";
}
std::cout << "\n";`,
      hint: '`<` leaves the last number out. Use `<=`.',
      shows: '1 2 3 4 5',
      again: { swap: [['last = 5', 'last = 2']], shows: '1 2' },
    }),
    inMain('medium', 'The times table', {
      prompt: 'Read a number and show its table from 1 to 5, like `1 x 7 = 7`.',
      given: cpp`int n = 0;
std::cin >> n;`,
      add: cpp`for (int i = 1; i <= 5; i++) {
    std::cout << i << " x " << n << " = " << i * n << "\n";
}`,
      hint: 'In each round, chain `i`, `" x "`, `n`, `" = "` and `i * n`.',
      input: '7\n',
      shows: '1 x 7 = 7\n2 x 7 = 14\n3 x 7 = 21\n4 x 7 = 28\n5 x 7 = 35',
      again: { input: '12\n', shows: '1 x 12 = 12\n2 x 12 = 24\n3 x 12 = 36\n4 x 12 = 48\n5 x 12 = 60' },
    }),
    inMain('medium', 'Backwards in steps', {
      prompt: 'Show every third number from `start` down to 0 or just above, separated by spaces: for 10, `10 7 4 1`.',
      given: cpp`int start = 10;`,
      add: cpp`for (int i = start; i >= 0; i -= 3) {
    std::cout << i << " ";
}
std::cout << "\n";`,
      hint: 'The step is `i -= 3`, and the condition `i >= 0`.',
      shows: '10 7 4 1',
      again: { swap: [['start = 10', 'start = 12']], shows: '12 9 6 3 0' },
    }),
    inMain('medium', 'Gauss as a child', {
      prompt: 'Read `n` and show the sum of all numbers from 1 to `n`. For 100, that is `5050`.',
      add: cpp`int n = 0, sum = 0;
std::cin >> n;
for (int i = 1; i <= n; i++) {
    sum += i;
}
std::cout << sum << "\n";`,
      hint: 'Start `sum` at 0 and add `i` in every round. (Gauss found a way without a loop: `n * (n + 1) / 2`.)',
      input: '100\n',
      shows: '5050',
      again: [{ input: '1\n', shows: '1' }, { input: '10\n', shows: '55' }],
    }),
    inMain('hard', 'With commas', {
      prompt: 'Show the numbers 1 to `n` with a comma and a space between them, but none after the last: `1, 2, 3, 4`.',
      given: cpp`int n = 4;`,
      add: cpp`for (int i = 1; i <= n; i++) {
    if (i > 1) {
        std::cout << ", ";
    }
    std::cout << i;
}
std::cout << "\n";`,
      hint: 'Show the comma **before** the number, except in the first round.',
      shows: '1, 2, 3, 4',
      again: [{ swap: [['n = 4', 'n = 1']], shows: '1' }, { swap: [['n = 4', 'n = 7']], shows: '1, 2, 3, 4, 5, 6, 7' }],
    }),
    inMain('hard', 'FizzBuzz', {
      prompt: 'Show the numbers from 1 to `n`, one per line. For those that 3 divides, show `Fizz` instead, for 5 `Buzz`, and for both `FizzBuzz`.',
      given: cpp`int n = 15;`,
      add: cpp`for (int i = 1; i <= n; i++) {
    if (i % 15 == 0) {
        std::cout << "FizzBuzz\n";
    } else if (i % 3 == 0) {
        std::cout << "Fizz\n";
    } else if (i % 5 == 0) {
        std::cout << "Buzz\n";
    } else {
        std::cout << i << "\n";
    }
}`,
      hint: 'Check "both" first: `i % 15 == 0`. Otherwise `Fizz` would win.',
      shows: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
      again: { swap: [['n = 15', 'n = 5']], shows: '1\n2\nFizz\n4\nBuzz' },
    }),
    inMain('expert', 'Fibonacci', {
      prompt: 'Every number is the sum of the two before it: `0 1 1 2 3 5 8`. Read how many to show (at least 1), and show them with spaces between.',
      add: cpp`int count = 0;
std::cin >> count;
int a = 0, b = 1;
for (int i = 0; i < count; i++) {
    std::cout << a << " ";
    int next = a + b;
    a = b;
    b = next;
}
std::cout << "\n";`,
      hint: 'Keep two neighbours, `a` and `b`. Show `a`, work out `a + b`, then move both one place on.',
      input: '7\n',
      shows: '0 1 1 2 3 5 8',
      again: [{ input: '1\n', shows: '0' }, { input: '10\n', shows: '0 1 1 2 3 5 8 13 21 34' }],
    }),
    inMain('expert', 'Money in the bank', {
      prompt: 'Read an amount, the interest in percent and a number of years. Show the balance after each year with 2 decimals:\n\n```text\nYear 1: 2080.00\nYear 2: 2163.20\nYear 3: 2249.73\n```',
      headers: ['iomanip'],
      add: cpp`double money = 0, percent = 0;
int years = 0;
std::cin >> money >> percent >> years;
std::cout << std::fixed << std::setprecision(2);
for (int year = 1; year <= years; year++) {
    money += money * percent / 100;
    std::cout << "Year " << year << ": " << money << "\n";
}`,
      hint: 'In every round, `money` grows by `money * percent / 100`. Set the decimals once, before the loop.',
      input: '2000 4 3\n',
      shows: 'Year 1: 2080.00\nYear 2: 2163.20\nYear 3: 2249.73',
      again: { input: '200 1.5 1\n', shows: 'Year 1: 203.00' },
    }),
  ],
  questions: [
    mc('How many rounds does `for (int i = 0; i < 6; i++)` make?', ['6', '5', '7', 'It never ends'], 0, 'i goes through 0, 1, 2, 3, 4 and 5.', gives('6', cpp`int rounds = 0;
for (int i = 0; i < 6; i++) {
    rounds++;
}
std::cout << rounds;`)),
    mc('When does the first part, `int i = 0`, run?', ['Once, before the first round', 'Before every round', 'After every round', 'Never'], 0, 'Then the condition is checked for the first time.'),
    mc('When does `i++` run?', ['After every round', 'Before the first round', 'Only at the end', 'Before the condition is checked the first time'], 0, 'Then the condition is checked again.'),
    mc('What does this show?\n```\nfor (int i = 6; i > 0; i -= 2) {\n    std::cout << i;\n}\n```', ['642', '6420', '654321', '246'], 0, 'At 0 the condition is false.', gives('642', cpp`for (int i = 6; i > 0; i -= 2) {
    std::cout << i;
}`)),
    mc('Where can `i` from `for (int i = 0; ...)` be used?', ['Only in the loop', 'Everywhere after the loop', 'In the whole program', 'Only in the condition'], 0, 'So every loop can have its own `i`.', fails('undeclared', cpp`for (int i = 0; i < 2; i++) {
}
std::cout << i;`)),
    mc('Which loop fits "read numbers until a 0 comes"?', ['while', 'for with a fixed number of rounds', 'switch', 'None'], 0, 'You can\'t know the number of rounds in advance.'),
    mc('What is wrong with `for (int i = 0, i < 5, i++)`?', ['The parts need semicolons between them', 'i must start at 1', 'It needs four parts', 'Nothing'], 0, 'Commas are the wrong sign here.', fails('redefinition', cpp`for (int i = 0, i < 5, i++) {
}`)),
    mc('How many rounds does `for (int i = 1; i <= 10; i += 3)` make?', ['4', '3', '10', '5'], 0, '1, 4, 7 and 10.', gives('4', cpp`int rounds = 0;
for (int i = 1; i <= 10; i += 3) {
    rounds++;
}
std::cout << rounds;`)),
    qShort('What is the last number that `for (int i = 0; i < 100; i++)` shows, if it shows `i`?', '99', 'At 100 the condition is false.'),
  ],
})
