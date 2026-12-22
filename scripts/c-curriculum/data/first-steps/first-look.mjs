// First steps: A first look at C. A trial stage that tries each kind of challenge once.
import { avoids, isTrue, makeTopic, mc, prints, printsFor, printsWith, program, qShort, snippet, task, uses } from '../_builders.mjs'

const fence = (...lines) => `\`\`\`\n${lines.join('\n')}\n\`\`\``

export default makeTopic({
  id: 'c_first_look',
  title: 'A first look at C',
  paragraphs: [
    'C is one of the oldest languages still in everyday use. Operating systems, the Python interpreter and the small computers in cars and washing machines are written in it.',
    'C code is **compiled**: a program called a compiler first turns all of it into instructions for the computer, then those run. If the compiler finds a mistake, nothing runs, and you get a message with the line number.',
    fence('#include <stdio.h>', '', 'int main(void) {', '    printf("Hello, C!\\n");', '    return 0;', '}'),
    'Every program starts in `main`. `#include <stdio.h>` makes `printf` available, which shows text. `\\n` ends the line, and most lines of code end with a semicolon.',
    'A variable is made with its **type** first: `int` holds a whole number and `double` a decimal one. In `printf`, `%d` stands for an `int` and `%f` for a `double`; `%.2f` shows two decimals.',
    fence('#include <stdio.h>', '', 'int main(void) {', '    int apples = 4;', '    double price = 0.5;', '    printf("%d apples cost %.2f\\n", apples, apples * price);', '    return 0;', '}'),
    '`scanf` reads what the user types. It needs `&` before the name of a number: `scanf("%d", &age)`. The `&` gives `scanf` the **address** of the variable, so it can put a value there. An address kept in a variable is a **pointer**.',
    'An **array** holds several values of one type. Its indexes start at 0, so `int scores[3]` has `scores[0]`, `scores[1]` and `scores[2]`.',
    'CodeQuest stops your program and names the line if it uses an index outside an array or a bad pointer. C on its own doesn\'t check this: it carries on, often with a wrong value.',
  ],
  sandboxCode: program('printf("Hello, C!\\n");', 'printf("%d\\n", 6 * 7);'),
  sandboxSnippets: [
    snippet('Hello', program('printf("Hello, C!\\n");')),
    snippet('Read a number', program('int age = 0;', 'scanf("%d", &age);', 'printf("Next year: %d\\n", age + 1);')),
    snippet('Loop over an array', program('int scores[3] = {7, 9, 4};', 'for (int i = 0; i < 3; i++) {', '    printf("%d\\n", scores[i]);', '}')),
    snippet('Outside the array', program('// Shows an error: there is no scores[3].', 'int scores[3] = {7, 9, 4};', 'for (int i = 0; i <= 3; i++) {', '    printf("%d\\n", scores[i]);', '}')),
  ],
  readMore: { label: 'cppreference: C language', url: 'https://en.cppreference.com/w/c/language', source: 'cppreference.com' },
  challenges: [
    task('easy', 'Say hello', {
      prompt: 'Show exactly `Hello, world!`',
      starter: program('printf("");'),
      hint: 'Put the text between the quotes. End it with `\\n`.',
      solution: program('printf("Hello, world!\\n");'),
      tests: [['Shows Hello, world!', prints('Hello, world!')]],
      typedOk: true,
    }),
    task('easy', 'Minutes in a trip', {
      prompt: 'A trip takes `hours` hours and `minutes` minutes. Show the whole trip in minutes, as a number on its own.',
      starter: program('int hours = 3;', 'int minutes = 25;', ''),
      hint: 'An hour is 60 minutes. Use `printf("%d\\n", ...)` with the calculation.',
      solution: program('int hours = 3;', 'int minutes = 25;', 'printf("%d\\n", hours * 60 + minutes);'),
      tests: [
        ['Shows 205', prints('205')],
        ['Works for another trip', printsWith([['hours = 3', 'hours = 2'], ['minutes = 25', 'minutes = 10']], '130')],
      ],
    }),
    task('medium', 'Read two numbers', {
      prompt: 'The program is given two whole numbers. Read them with `scanf` and show their sum. For `4 9`, show `13`.',
      starter: program('int a = 0;', 'int b = 0;', ''),
      hint: 'Read both at once: `scanf("%d %d", &a, &b);`',
      solution: program('int a = 0;', 'int b = 0;', 'scanf("%d %d", &a, &b);', 'printf("%d\\n", a + b);'),
      input: '4 9\n',
      tests: [
        ['Shows 13 for 4 and 9', prints('13')],
        ['Works for other numbers', printsFor('20 -5\n', '15')],
        ['Uses scanf', uses('scanf')],
      ],
    }),
    task('medium', 'A function of your own', {
      prompt: 'Write a function `larger` that takes two `int` values and returns the larger one. `main` already calls it.',
      starter: ['#include <stdio.h>', '', '// Write larger here', '', 'int main(void) {', '    printf("%d\\n", larger(3, 8));', '    return 0;', '}'].join('\n'),
      hint: 'Start with `int larger(int a, int b) {` and use `if` with `return`.',
      solution: ['#include <stdio.h>', '', 'int larger(int a, int b) {', '    if (a > b) {', '        return a;', '    }', '    return b;', '}', '', 'int main(void) {', '    printf("%d\\n", larger(3, 8));', '    return 0;', '}'].join('\n'),
      tests: [
        ['Shows 8', prints('8')],
        ['larger(10, 2) is 10', isTrue('larger(10, 2) == 10')],
        ['larger(-4, -9) is -4', isTrue('larger(-4, -9) == -4')],
        ['larger(5, 5) is 5', isTrue('larger(5, 5) == 5')],
      ],
    }),
    task('hard', 'Add up an array', {
      prompt: 'Use a loop to add up the four values in `steps`, then show the total.',
      starter: program('int steps[4] = {1200, 800, 3000, 500};', 'int total = 0;', ''),
      hint: 'Loop `i` from 0 while `i < 4`, adding `steps[i]` to `total` each time.',
      solution: program('int steps[4] = {1200, 800, 3000, 500};', 'int total = 0;', 'for (int i = 0; i < 4; i++) {', '    total += steps[i];', '}', 'printf("%d\\n", total);'),
      tests: [
        ['Shows 5500', prints('5500')],
        ['Works for other values', printsWith([['1200, 800, 3000, 500', '1, 2, 3, 4']], '10')],
        ['Doesn\'t type in the total', avoids('5500')],
      ],
    }),
    task('expert', 'Swap with pointers', {
      prompt: 'Write a function `swap` that takes the addresses of two `int` variables and swaps their values. It returns nothing (`void`).',
      starter: ['#include <stdio.h>', '', '// Write swap here', '', 'int main(void) {', '    int left = 1;', '    int right = 2;', '    swap(&left, &right);', '    printf("%d %d\\n", left, right);', '    return 0;', '}'].join('\n'),
      hint: 'The parameters are pointers: `void swap(int *a, int *b)`. Keep `*a` in another variable before you change it.',
      solution: ['#include <stdio.h>', '', 'void swap(int *a, int *b) {', '    int kept = *a;', '    *a = *b;', '    *b = kept;', '}', '', 'int main(void) {', '    int left = 1;', '    int right = 2;', '    swap(&left, &right);', '    printf("%d %d\\n", left, right);', '    return 0;', '}'].join('\n'),
      tests: [
        ['Shows 2 1', prints('2 1')],
        ['Swaps other values too', isTrue('({ int x = 40, y = -7; swap(&x, &y); x == -7 && y == 40; })')],
      ],
    }),
  ],
  questions: [
    mc('Where does a C program start?', ['In `main`', 'At the first line of the file', 'In `printf`', 'In `stdio.h`'], 0, 'Every C program starts in the function called `main`.'),
    mc('What does `printf("%d\\n", 7 / 2);` show?', ['`3`', '`3.5`', '`4`', 'An error'], 0, 'Dividing two whole numbers gives a whole number in C: the part after the point is dropped.', { code: program('printf("%d\\n", 7 / 2);'), output: '3' }),
    mc('What does `&age` give?', ['The address of `age`', 'The value of `age`', 'A copy of `age`', 'The type of `age`'], 0, '`&` gives the address of a variable, which is why `scanf` needs it.'),
    qShort('An array is made with `int days[7];`. What is its last index?', '6', 'Indexes start at 0, so seven values have the indexes 0 to 6.', { code: program('int days[7] = {0};', 'printf("%d\\n", days[7]);'), error: 'index' }),
  ],
})
