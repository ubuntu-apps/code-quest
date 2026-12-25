// Decisions and loops: while loops. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, gives, inMain, makeTopic, mc, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'while_loops',
  title: 'while loops',
  paragraphs: [
    'A `while` loop repeats its block as long as a condition is true. The condition is checked before every round.',
    example(cpp`int n = 3;
while (n > 0) {
    std::cout << n << "\n";
    n--;
}
std::cout << "Go!\n";`),
    'Something in the block must bring the end nearer. Without `n--`, this would go on for ever. CodeQuest stops such an endless loop after a while and tells you.',
    'If the condition is false right at the start, the block never runs.',
    '`do { ... } while (condition);` checks **after** the block, so it runs at least once. Notice the semicolon at its end.',
    example(cpp`int number = 5048;
int digits = 0;
do {
    digits++;
    number /= 10;
} while (number > 0);
std::cout << digits << " digits\n";`),
    '`while` is just right for reading input when you don\'t know how much there will be. `std::cin >> n` can stand in the condition: it is true as long as a number could be read.',
    example(cpp`int n = 0, sum = 0;
while (std::cin >> n) {
    sum += n;
}
std::cout << "Sum: " << sum << "\n";`),
    'In the same way, `while (std::getline(std::cin, line))` reads all lines.',
  ],
  sandboxCode: program(cpp`int savings = 100;
int years = 0;
while (savings < 200) {
    savings += savings / 10;
    years++;
}
std::cout << years << " years, " << savings << " euros\n";`),
  sandboxSnippets: [
    snippet('Count up', program(cpp`int n = 1;
while (n <= 5) {
    std::cout << n << " ";
    n++;
}
std::cout << "\n";`)),
    snippet('At least once', program(cpp`int n = 100;
do {
    std::cout << n << "\n";
    n++;
} while (n < 5);`)),
    snippet('Read every word', programWith(['string'], cpp`std::string word;
int count = 0;
while (std::cin >> word) {
    count++;
}
std::cout << count << " words\n";`)),
    snippet('Endless', program(cpp`// Shows an error: it never ends, because n doesn't change.
int n = 1;
while (n > 0) {
    std::cout << n << "\n";
}`)),
  ],
  readMore: CPPREF('language/while', 'cppreference: while loop'),
  challenges: [
    inMain('easy', 'Count to n', {
      prompt: 'Read `n` and show the numbers from 1 to `n`, each on its own line. Use `while`.',
      given: cpp`int n = 0;
std::cin >> n;`,
      add: cpp`int i = 1;
while (i <= n) {
    std::cout << i << "\n";
    i++;
}`,
      hint: 'Start with `int i = 1;`, go on while `i <= n`, and add 1 in every round.',
      input: '4\n',
      shows: '1\n2\n3\n4',
      again: [{ input: '1\n', shows: '1' }, { input: '0\n', shows: '' }],
      tests: [['Uses while', uses('while')]],
    }),
    inMain('easy', 'Lift-off', {
      prompt: 'Count down from `start` to 1 in one line, with a space after each number, and end with `Lift-off!`: `3 2 1 Lift-off!`',
      given: cpp`int start = 3;`,
      add: cpp`while (start > 0) {
    std::cout << start << " ";
    start--;
}
std::cout << "Lift-off!\n";`,
      hint: 'Show `start`, then `start--`. The text comes after the loop.',
      shows: '3 2 1 Lift-off!',
      again: { swap: [['start = 3', 'start = 6']], shows: '6 5 4 3 2 1 Lift-off!' },
    }),
    inMain('easy', 'It never ends', {
      prompt: 'This loop goes on for ever. Add the missing line, so that it shows 2, 4, 6, 8 and 10.',
      starter: cpp`int n = 2;
while (n <= 10) {
    std::cout << n << "\n";
}`,
      answer: cpp`int n = 2;
while (n <= 10) {
    std::cout << n << "\n";
    n += 2;
}`,
      hint: '`n` must grow by 2 in every round.',
      shows: '2\n4\n6\n8\n10',
      again: { swap: [['n <= 10', 'n <= 5']], shows: '2\n4' },
    }),
    inMain('medium', 'Add them all', {
      prompt: 'Read whole numbers until the input ends, and show their sum.',
      add: cpp`int n = 0, sum = 0;
while (std::cin >> n) {
    sum += n;
}
std::cout << sum << "\n";`,
      hint: '`while (std::cin >> n)` goes on as long as there is another number.',
      input: '4 8 15\n16 23 42\n',
      shows: '108',
      again: [{ input: '-5 5 7\n', shows: '7' }, { input: '', shows: '0' }],
    }),
    inMain('medium', 'Until zero', {
      prompt: 'Read numbers until a `0` comes, and show how many came before it. Numbers after the 0 don\'t count.',
      add: cpp`int n = 0, count = 0;
std::cin >> n;
while (n != 0) {
    count++;
    std::cin >> n;
}
std::cout << count << "\n";`,
      hint: 'Read the first number before the loop. In the loop, count, and read the next one at the end.',
      input: '7 3 -2 0 9 9\n',
      shows: '3',
      again: [{ input: '0\n', shows: '0' }, { input: '1 1 1 1 1 0\n', shows: '5' }],
    }),
    inMain('medium', 'Sum of the digits', {
      prompt: 'Read a number (0 or larger) and show the sum of its digits: 5048 gives `17`.',
      add: cpp`int number = 0, sum = 0;
std::cin >> number;
while (number > 0) {
    sum += number % 10;
    number /= 10;
}
std::cout << sum << "\n";`,
      hint: '`number % 10` is the last digit. `number /= 10` takes it away.',
      input: '5048\n',
      shows: '17',
      again: [{ input: '0\n', shows: '0' }, { input: '999\n', shows: '27' }],
    }),
    inMain('hard', 'Saving up', {
      prompt: 'Read the savings, what is added every month, and the price of a bike. Show after how many months there is enough money. If there already is, that is 0.',
      add: cpp`int savings = 0, monthly = 0, price = 0;
std::cin >> savings >> monthly >> price;
int months = 0;
while (savings < price) {
    savings += monthly;
    months++;
}
std::cout << months << "\n";`,
      hint: 'Repeat while `savings < price`: add the money and count the month.',
      input: '120 45 400\n',
      shows: '7',
      again: [{ input: '500 10 400\n', shows: '0' }, { input: '0 100 300\n', shows: '3' }],
    }),
    inMain('hard', 'Largest common divisor', {
      prompt: 'Read two numbers above 0 and show the largest number that divides both. Euclid\'s trick: while `b` isn\'t 0, `a` becomes `b`, and `b` becomes the remainder of the old `a` by `b`. At the end, `a` is the answer.',
      add: cpp`int a = 0, b = 0;
std::cin >> a >> b;
while (b != 0) {
    int rest = a % b;
    a = b;
    b = rest;
}
std::cout << a << "\n";`,
      hint: 'Keep `a % b` in a variable first, then change `a`, then `b`.',
      input: '48 36\n',
      shows: '12',
      again: [{ input: '17 5\n', shows: '1' }, { input: '9 27\n', shows: '9' }],
    }),
    inMain('expert', 'The 3n + 1 puzzle', {
      prompt: 'Take a number. If it is even, halve it, otherwise multiply by 3 and add 1. Go on until you reach 1. Show all numbers on the way with a space between them, and then on a new line how many steps it took.\n\n```text\n6 3 10 5 16 8 4 2 1\n8\n```',
      add: cpp`int n = 0, steps = 0;
std::cin >> n;
std::cout << n;
while (n != 1) {
    if (n % 2 == 0) {
        n /= 2;
    } else {
        n = 3 * n + 1;
    }
    std::cout << " " << n;
    steps++;
}
std::cout << "\n" << steps << "\n";`,
      hint: 'Show the first number before the loop. In the loop, change `n`, then show a space and the new number.',
      input: '6\n',
      shows: '6 3 10 5 16 8 4 2 1\n8',
      again: [{ input: '1\n', shows: '1\n0' }, { input: '5\n', shows: '5 16 8 4 2 1\n5' }],
    }),
    inMain('expert', 'In binary', {
      prompt: 'Read a number (0 or larger) and show it in binary: 13 is `1101`. Collect the digits in a string, from the last one to the first.',
      headers: ['string'],
      add: cpp`int n = 0;
std::cin >> n;
std::string digits;
do {
    digits = std::to_string(n % 2) + digits;
    n /= 2;
} while (n > 0);
std::cout << digits << "\n";`,
      hint: '`n % 2` is the last digit: put it **in front** of the text, `digits = std::to_string(n % 2) + digits;`. With `do ... while`, 0 works too.',
      input: '13\n',
      shows: '1101',
      again: [{ input: '0\n', shows: '0' }, { input: '64\n', shows: '1000000' }],
    }),
  ],
  questions: [
    mc('When does a `while` loop check its condition?', ['Before every round', 'After every round', 'Only once', 'At the end of the program'], 0, 'So it can also run no times at all.'),
    mc('How many numbers does this show?\n```\nint n = 5;\nwhile (n > 2) {\n    std::cout << n << " ";\n    n--;\n}\n```', ['3', '5', '2', '4'], 0, '5, 4 and 3.', gives('5 4 3', cpp`int n = 5;
while (n > 2) {
    std::cout << n << " ";
    n--;
}`)),
    mc('What is special about `do ... while`?', ['The block runs at least once', 'It is faster', 'It needs no condition', 'It can\'t be endless'], 0, 'The condition is checked after the block.', gives('x', cpp`int n = 9;
do {
    std::cout << "x";
} while (n < 5);`)),
    mc('Why does this never end?\n```\nint i = 0;\nwhile (i < 3) {\n    std::cout << i;\n}\n```', ['i never changes', 'The condition is wrong', 'i starts at 0', '3 is too small'], 0, 'There is no `i++` in the block.'),
    mc('What does `while (std::cin >> n)` do?', ['It goes on as long as a number can be read', 'It reads exactly one number', 'It waits until n is 0', 'It reads n numbers'], 0, 'At the end of the input, the condition becomes false.'),
    mc('What is `n` after this?\n```\nint n = 100;\nwhile (n > 10) {\n    n /= 2;\n}\n```', ['6', '10', '12', '0'], 0, '100, 50, 25, 12, 6.', gives('6', cpp`int n = 100;
while (n > 10) {
    n /= 2;
}
std::cout << n;`)),
    mc('Which one reads all lines of the input?', ['while (std::getline(std::cin, line))', 'while (line)', 'while (std::cin == line)', 'while (std::cout << line)'], 0, 'It is true as long as another line could be read.'),
    mc('What does `n % 10` with `n /= 10` in a loop give you?', ['The digits from last to first', 'The digits from first to last', 'All divisors', 'The number of rounds'], 0, 'Each round takes one digit from the end.'),
    qShort('How many rounds does `while (false) { ... }` make?', '0', 'The condition is checked before the first round.'),
  ],
})
