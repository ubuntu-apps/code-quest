// First steps: Sizes and limits. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, avoids, c, example, exampleWith, fails, gives, inMain, makeTopic, matches, mc, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

const L = ['limits.h']

export default makeTopic({
  id: 'sizes_limits',
  title: 'Sizes and limits',
  paragraphs: [
    'Every variable takes up a fixed amount of memory, counted in **bytes**. That sets how big a number it can hold. `sizeof` tells you the size of a type or a variable, and goes with `%zu`.',
    example(c`printf("char %zu, int %zu, double %zu\n", sizeof(char), sizeof(int), sizeof(double));`),
    'On nearly every computer an `int` has 4 bytes. Its largest value is 2147483647, a bit over 2 billion, and its smallest is -2147483648. With `#include <limits.h>` you can write these as `INT_MAX` and `INT_MIN`.',
    exampleWith(L, c`printf("%d\n%d\n", INT_MAX, INT_MIN);`),
    'Going over the limit is called **overflow**. In C the result can then be anything, and most computers say nothing about it. CodeQuest stops the program and names the line, so you find out.',
    'For bigger numbers there is `long long`, with 8 bytes: up to about 9 quintillion (a 9 with 18 zeros). Show and read it with `%lld`.',
    example(c`long long people = 8000000000;
printf("%lld\n", people);`),
    'Watch out: `int` times `int` is worked out as an `int`, even if the result goes into a `long long`. Cast one of them first: `(long long)a * b`.',
    '`unsigned int` can\'t be negative, and holds up to about 4 billion. It goes with `%u`. Below 0 it jumps to its largest value, so use a plain `int` unless you have a reason not to.',
  ],
  sandboxCode: programWith(L, c`printf("An int has %zu bytes\n", sizeof(int));
printf("The largest is %d\n", INT_MAX);
long long big = 3000000000;
printf("%lld\n", big);`),
  sandboxSnippets: [
    snippet('Sizes', program(c`printf("%zu\n", sizeof(char));
printf("%zu\n", sizeof(short));
printf("%zu\n", sizeof(int));
printf("%zu\n", sizeof(long long));
printf("%zu\n", sizeof(double));`)),
    snippet('Overflow', programWith(L, c`// Shows an error: the result doesn't fit in an int.
int big = INT_MAX;
big = big + 1;
printf("%d\n", big);`)),
    snippet('Cast before multiplying', program(c`int a = 100000, b = 50000;
long long product = (long long)a * b;
printf("%lld\n", product);`)),
    snippet('Below zero', program(c`unsigned int n = 0;
n = n - 1;
printf("%u\n", n);`)),
  ],
  readMore: CPPREF('types/limits', 'cppreference: limits of the number types'),
  challenges: [
    inMain('easy', 'The largest int', {
      prompt: 'Show the largest value an `int` can hold, using its name from `limits.h`.',
      headers: L,
      hint: 'The name is `INT_MAX`.',
      add: c`printf("%d\n", INT_MAX);`,
      shows: '2147483647',
      tests: [['Uses INT_MAX', uses('INT_MAX')]],
      typedOk: true,
    }),
    inMain('easy', 'How many bytes', {
      prompt: 'Show the size of a `double` in bytes, using `sizeof`.',
      hint: '`sizeof(double)` goes with `%zu`.',
      add: c`printf("%zu\n", sizeof(double));`,
      shows: '8',
      tests: [['Uses sizeof', uses('sizeof')]],
      typedOk: true,
    }),
    inMain('easy', 'A long number', {
      prompt: 'Make a `long long` called `stars` with the value `100000000000` (a hundred billion) and show it.',
      hint: '`long long stars = 100000000000;` and `%lld`.',
      add: c`long long stars = 100000000000;
printf("%lld\n", stars);`,
      shows: '100000000000',
      tests: [['Makes the long long stars', matches('\\blong\\s+long\\s+(?:int\\s+)?stars\\b')]],
      typedOk: true,
    }),
    inMain('medium', 'Fix the format', {
      prompt: 'The format doesn\'t fit the type. Fix it, so the program shows the number.',
      starter: c`long long views = 5300000000;
printf("%d\n", views);`,
      answer: c`long long views = 5300000000;
printf("%lld\n", views);`,
      hint: 'A `long long` goes with `%lld`.',
      shows: '5300000000',
      again: { swap: [['views = 5300000000', 'views = 7100000001']], shows: '7100000001' },
    }),
    inMain('medium', 'It doesn\'t fit', {
      prompt: 'This program stops with an overflow. Change the type of `total` so the result fits, and show it.',
      starter: c`int total = 2000000000;
total = total + 1500000000;
printf("%d\n", total);`,
      answer: c`long long total = 2000000000;
total = total + 1500000000;
printf("%lld\n", total);`,
      hint: 'Make `total` a `long long`. The format has to change too.',
      shows: '3500000000',
      again: { swap: [['total = 2000000000', 'total = 1900000000']], shows: '3400000000' },
    }),
    inMain('medium', 'Room for an array of ints', {
      prompt: 'Show how many bytes `count` values of type `int` take up together. Use `sizeof`.',
      given: c`int count = 250;`,
      add: c`printf("%zu\n", count * sizeof(int));`,
      hint: 'Multiply: `count * sizeof(int)`, shown with `%zu`.',
      shows: '1000',
      again: { swap: [['count = 250', 'count = 12']], shows: '48' },
      tests: [['Uses sizeof', uses('sizeof')]],
    }),
    inMain('hard', 'Cast in time', {
      prompt: 'Show how many heartbeats there are in `days` days, at `per_day` beats a day. Keep both variables `int`.',
      given: c`int per_day = 100000;
int days = 30000;`,
      add: c`long long beats = (long long)per_day * days;
printf("%lld\n", beats);`,
      hint: 'The result is too big for an `int`. Cast one side before multiplying: `(long long)per_day * days`.',
      shows: '3000000000',
      again: { swap: [['days = 30000', 'days = 40000']], shows: '4000000000' },
      tests: [['Keeps per_day an int', matches('\\bint\\s+per_day\\b')], ['Keeps days an int', matches('\\bint\\s+days\\b')]],
    }),
    inMain('hard', 'Room left', {
      prompt: 'Show how much can still be added to `used` before an `int` is full.',
      headers: L,
      given: c`int used = 2000000000;`,
      add: c`printf("%d\n", INT_MAX - used);`,
      hint: 'Take `used` away from `INT_MAX`.',
      shows: '147483647',
      again: { swap: [['used = 2000000000', 'used = 47']], shows: '2147483600' },
    }),
    inMain('expert', 'A safe average', {
      prompt: 'Both numbers fit in an `int`, but their sum doesn\'t. Show their average without an overflow. Keep both variables `int`.',
      starter: c`int a = 2000000000;
int b = 1800000000;
printf("%d\n", (a + b) / 2);`,
      answer: c`int a = 2000000000;
int b = 1800000000;
long long sum = (long long)a + b;
printf("%lld\n", sum / 2);`,
      hint: 'Add them as `long long`: `(long long)a + b`. The format then needs to be `%lld`.',
      shows: '1900000000',
      again: { swap: [['b = 1800000000', 'b = 1900000000']], shows: '1950000000' },
      tests: [['Keeps a an int', matches('\\bint\\s+a\\b')]],
    }),
    inMain('expert', 'Seconds since the start', {
      prompt: 'Read a number of years and show how many seconds they last, with 365 days in a year. The input is `100`. Make sure 100 years fit.',
      hint: 'Read the years into a `long long` with `%lld`, then multiply by 365, 24, 60 and 60.',
      add: c`long long years = 0;
scanf("%lld", &years);
printf("%lld\n", years * 365 * 24 * 60 * 60);`,
      input: '100\n',
      shows: '3153600000',
      again: { input: '1000\n', shows: '31536000000' },
      tests: [['Doesn\'t type in the result', avoids('3153600000')]],
    }),
  ],
  questions: [
    mc('How many bytes does an `int` have on nearly every computer?', ['4', '1', '8', '32'], 0,
      '4 bytes, which is 32 bits.', gives('4', c`printf("%zu\n", sizeof(int));`)),
    mc('What is about the largest value of an `int`?', ['2 billion', '32 thousand', '1 million', '9 quintillion'], 0,
      'Exactly 2147483647.', gives('2147483647', c`printf("%d\n", INT_MAX);`, L)),
    mc('What is overflow?', ['A result that doesn\'t fit in its type', 'A text that is too long to show', 'Dividing by zero', 'A program that never ends'], 0,
      'In C the result can then be anything. CodeQuest stops the program instead.', fails('overflow', c`int n = 2147483647;
n++;`)),
    mc('Which type holds 5 billion?', ['long long', 'int', 'char', 'short'], 0,
      'An `int` stops at about 2 billion.', gives('5000000000', c`long long n = 5000000000;
printf("%lld\n", n);`)),
    mc('Which format goes with `long long`?', ['%lld', '%d', '%lf', '%ll'], 0,
      '`%lld` works in both `printf` and `scanf`.', gives('1', c`long long n = 1;
printf("%lld\n", n);`)),
    mc('With `int a = 100000;`, why does `long long r = a * a;` go wrong?', ['a * a is worked out as an int first', 'long long is too small', 'a must be const', 'r has no value'], 0,
      'Cast one side first: `(long long)a * a`.', fails('overflow', c`int a = 100000;
long long r = a * a;
printf("%lld\n", r);`)),
    mc('What is special about `unsigned int`?', ['It can\'t hold negative numbers', 'It has no limit', 'It holds decimals', 'It can\'t change'], 0,
      'In return, it reaches about 4 billion.'),
    mc('What does `sizeof(char)` give?', ['1', '4', '8', '0'], 0,
      'A `char` always has a size of 1.', gives('1', c`printf("%zu\n", sizeof(char));`)),
    qShort('Which name from `limits.h` is the largest `int`?', 'INT_MAX', 'And `INT_MIN` is the smallest.'),
  ],
})
