// Arrays: Filling an array. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fnExample, fnProgram, gives, inMain, fnTask, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const numbers = c`#define MOST 100`
const readAll = c`int n[MOST];
int count = 0;
while (count < MOST && scanf("%d", &n[count]) == 1) {
    count++;
}`

export default makeTopic({
  id: 'filling_arrays',
  title: 'Filling an array',
  paragraphs: [
    'The values of an array don\'t have to be typed in the code. A loop can work them out:',
    example(c`int squares[10];
for (int i = 0; i < 10; i++) {
    squares[i] = i * i;
}
printf("%d\n", squares[7]);`),
    'Or read them from the input. One place of an array is like a normal variable, so `scanf` needs `&` here too:',
    example(c`// Type 3 numbers in the Input box
int n[3] = {0};
for (int i = 0; i < 3; i++) {
    scanf("%d", &n[i]);
}
printf("%d %d %d\n", n[2], n[1], n[0]);`),
    'Often you don\'t know how many numbers will come. An array can\'t grow, so you make it large enough and count how many places are in use:',
    fnExample(numbers, `${readAll}
printf("%d numbers\\n", count);`),
    'Read the condition from left to right. `count < MOST` checks that there is still room. Only then does `scanf` read the next number into place `count`. When there is no more input, it stops.',
    'After the loop, `count` is the number of values. So the other loops go up to `count`, not up to `MOST`. The places after that hold nothing useful.',
    'Why keep the numbers at all? For a total you don\'t need to. But to show them backwards, or to compare each with the average, you need them all again.',
  ],
  sandboxCode: fnProgram(numbers, `// Type some numbers in the Input box
${readAll}
printf("Backwards: ");
for (int i = count - 1; i >= 0; i--) {
    printf("%d ", n[i]);
}
printf("\\n");`),
  sandboxSnippets: [
    snippet('Work them out', program(c`int powers[11];
powers[0] = 1;
for (int i = 1; i < 11; i++) {
    powers[i] = powers[i - 1] * 2;
}
printf("%d %d\n", powers[5], powers[10]);`)),
    snippet('First the number', program(c`// Type how many, then the numbers: 3  10 20 30
int count = 0;
int n[20] = {0};
scanf("%d", &count);
for (int i = 0; i < count && i < 20; i++) {
    scanf("%d", &n[i]);
    printf("got %d\n", n[i]);
}`)),
    snippet('Only some', program(c`int all[8] = {5, 12, 7, 20, 3, 18, 9, 14};
int even[8];
int count = 0;
for (int i = 0; i < 8; i++) {
    if (all[i] % 2 == 0) {
        even[count] = all[i];
        count++;
    }
}
for (int i = 0; i < count; i++) {
    printf("%d ", even[i]);
}
printf("\n");`)),
    snippet('Copy', program(c`int a[3] = {7, 8, 9};
int b[3];
for (int i = 0; i < 3; i++) {
    b[i] = a[i];
}
a[0] = 100;
printf("%d %d\n", a[0], b[0]);`)),
  ],
  readMore: CPPREF('language/array_initialization', 'cppreference: array initialization'),
  challenges: [
    inMain('easy', 'Tens', {
      prompt: 'Fill `tens` with 0, 10, 20, 30 and 40, using a loop. The program then shows two of them.',
      starter: c`int tens[5];

printf("%d %d\n", tens[1], tens[4]);`,
      answer: c`int tens[5];
for (int i = 0; i < 5; i++) {
    tens[i] = i * 10;
}
printf("%d %d\n", tens[1], tens[4]);`,
      hint: 'Place `i` gets `i * 10`.',
      shows: '10 40',
      again: { swap: [['tens[1], tens[4]', 'tens[0], tens[3]']], shows: '0 30' },
      tests: [['Uses a loop', matches('\\b(?:for|while)\\s*\\(')]],
    }),
    inMain('easy', 'Read five', {
      prompt: 'Read 5 numbers into the array. The program then shows the first and the last. The input is `4 8 15 16 23`.',
      starter: c`int n[5] = {0};

printf("%d %d\n", n[0], n[4]);`,
      answer: c`int n[5] = {0};
for (int i = 0; i < 5; i++) {
    scanf("%d", &n[i]);
}
printf("%d %d\n", n[0], n[4]);`,
      hint: 'In the loop: `scanf("%d", &n[i]);`. Don\'t forget the `&`.',
      input: '4 8 15 16 23\n',
      shows: '4 23',
      again: { input: '1 0 0 0 -9\n', shows: '1 -9' },
    }),
    inMain('easy', 'A copy', {
      prompt: 'Copy all the values of `a` to `b`.',
      starter: c`int a[4] = {6, 2, 8, 1};
int b[4] = {0};

a[0] = 99;
printf("%d %d %d %d\n", b[0], b[1], b[2], b[3]);`,
      answer: c`int a[4] = {6, 2, 8, 1};
int b[4] = {0};
for (int i = 0; i < 4; i++) {
    b[i] = a[i];
}
a[0] = 99;
printf("%d %d %d %d\n", b[0], b[1], b[2], b[3]);`,
      hint: '`b = a` doesn\'t work. Copy `b[i] = a[i];` in a loop.',
      shows: '6 2 8 1',
      again: { swap: [['{6, 2, 8, 1}', '{5, 5, 0, 7}']], shows: '5 5 0 7' },
    }),
    fnTask('medium', 'Backwards', {
      prompt: 'Read all the numbers in the input (100 at most) and show them in the opposite order, with a space after each. The input is `3 1 4 1 5`.',
      starter: fnProgram(numbers, c`int n[MOST];
int count = 0;
// Read the numbers and show them backwards`),
      answer: fnProgram(numbers, `${readAll}
for (int i = count - 1; i >= 0; i--) {
    printf("%d ", n[i]);
}
printf("\\n");`),
      hint: 'Read with `while (count < MOST && scanf("%d", &n[count]) == 1)`. The last number is at `count - 1`.',
      input: '3 1 4 1 5\n',
      shows: '5 1 4 1 3',
      again: { input: '10 20\n', shows: '20 10' },
    }),
    fnTask('medium', 'Far from the average', {
      prompt: 'Read all the numbers and show those that are higher than their average, one per line. The input is `10 50 30 70`.',
      starter: fnProgram(numbers, `${readAll}
`),
      answer: fnProgram(numbers, `${readAll}
int total = 0;
for (int i = 0; i < count; i++) {
    total += n[i];
}
for (int i = 0; i < count; i++) {
    if (n[i] > (double)total / count) {
        printf("%d\\n", n[i]);
    }
}`),
      hint: 'First a loop for the total, then a loop that compares each `n[i]` with `(double)total / count`. Both go up to `count`.',
      input: '10 50 30 70\n',
      shows: '50\n70',
      again: { input: '1 2 2\n', shows: '2\n2' },
    }),
    inMain('medium', 'Pick the small ones', {
      prompt: 'Copy the values of `all` that are below 10 to `small`, one after the other, and count them in `count`.',
      starter: c`int all[7] = {4, 25, 9, 13, 10, 1, 60};
int small[7] = {0};
int count = 0;

for (int i = 0; i < count; i++) {
    printf("%d ", small[i]);
}
printf("(%d)\n", count);`,
      answer: c`int all[7] = {4, 25, 9, 13, 10, 1, 60};
int small[7] = {0};
int count = 0;
for (int i = 0; i < 7; i++) {
    if (all[i] < 10) {
        small[count] = all[i];
        count++;
    }
}
for (int i = 0; i < count; i++) {
    printf("%d ", small[i]);
}
printf("(%d)\n", count);`,
      hint: 'The next free place in `small` is always `count`: `small[count] = all[i];`, then `count++;`.',
      shows: '4 9 1 (3)',
      again: [{ swap: [['{4, 25, 9, 13, 10, 1, 60}', '{1, 2, 3, 4, 5, 6, 7}']], shows: '1 2 3 4 5 6 7 (7)' }, { swap: [['{4, 25, 9, 13, 10, 1, 60}', '{10, 20, 30, 40, 50, 60, 70}']], shows: '(0)' }],
    }),
    fnTask('hard', 'Fibonacci in an array', {
      prompt: 'Fill an array with the first `SIZE` Fibonacci numbers: 1, 1, and then always the sum of the two before. Show them on one line with a space after each.',
      starter: fnProgram('#define SIZE 10', c`int f[SIZE];
`),
      answer: fnProgram('#define SIZE 10', c`int f[SIZE];
f[0] = 1;
f[1] = 1;
for (int i = 2; i < SIZE; i++) {
    f[i] = f[i - 1] + f[i - 2];
}
for (int i = 0; i < SIZE; i++) {
    printf("%d ", f[i]);
}
printf("\n");`),
      hint: 'Give the first two a value yourself. Start the loop at 2: `f[i] = f[i - 1] + f[i - 2];`',
      shows: '1 1 2 3 5 8 13 21 34 55',
      again: { swap: [['SIZE 10', 'SIZE 4']], shows: '1 1 2 3' },
    }),
    fnTask('hard', 'No room', {
      prompt: 'This program must keep at most 5 numbers, but with more input it stops with "Outside the array". Fix the loop, so it stops reading when the array is full. The input is `1 2 3 4 5 6 7`.',
      starter: fnProgram('#define MOST 5', c`int n[MOST];
int count = 0;
while (scanf("%d", &n[count]) == 1) {
    count++;
}
printf("%d numbers, the last is %d\n", count, n[count - 1]);`),
      answer: fnProgram('#define MOST 5', c`int n[MOST];
int count = 0;
while (count < MOST && scanf("%d", &n[count]) == 1) {
    count++;
}
printf("%d numbers, the last is %d\n", count, n[count - 1]);`),
      hint: 'Check first whether there is room: `count < MOST && …`. The order matters.',
      input: '1 2 3 4 5 6 7\n',
      shows: '5 numbers, the last is 5',
      again: [{ input: '8 9\n', shows: '2 numbers, the last is 9' }, { input: '9 8 7 6 5\n', shows: '5 numbers, the last is 5' }],
    }),
    fnTask('expert', 'The sieve', {
      prompt: 'Find the prime numbers up to `LIMIT` the way Eratosthenes did, 2200 years ago. Start with all numbers from 2 as possible primes. For each prime, cross out its multiples. Show what is left, with a space after each.',
      starter: fnProgram('#define LIMIT 30', c`int crossed[LIMIT + 1] = {0};
`),
      answer: fnProgram('#define LIMIT 30', c`int crossed[LIMIT + 1] = {0};
for (int n = 2; n <= LIMIT; n++) {
    if (crossed[n]) {
        continue;
    }
    printf("%d ", n);
    for (int m = n * 2; m <= LIMIT; m += n) {
        crossed[m] = 1;
    }
}
printf("\n");`),
      hint: 'If `crossed[n]` is still 0, `n` is prime: show it, and set `crossed` to 1 for `n * 2`, `n * 3`, … up to `LIMIT`. The array has one place more, so index `LIMIT` exists.',
      shows: '2 3 5 7 11 13 17 19 23 29',
      again: { swap: [['LIMIT 30', 'LIMIT 11']], shows: '2 3 5 7 11' },
      tests: [['Crosses numbers out', matches('crossed\\s*\\[[^\\]]+\\]\\s*=\\s*(?:1|true)')]],
    }),
    fnTask('expert', 'The last three', {
      prompt: 'Read all the numbers, but keep only the last 3 in an array of 3 places. Show them in the order in which they came, with a space after each. There are at least 3. The input is `5 8 2 9 4`.',
      starter: fnProgram('// Only 3 places are needed', c`int last[3] = {0};
int n = 0;
`),
      answer: fnProgram('// Only 3 places are needed', c`int last[3] = {0};
int n = 0;
while (scanf("%d", &n) == 1) {
    last[0] = last[1];
    last[1] = last[2];
    last[2] = n;
}
printf("%d %d %d\n", last[0], last[1], last[2]);`),
      hint: 'For each new number, move the others one place to the left, and put the new one at the end.',
      input: '5 8 2 9 4\n',
      shows: '2 9 4',
      again: [{ input: '1 2 3\n', shows: '1 2 3' }, { input: '9 8 7 6 5 4 3 2 1 0\n', shows: '2 1 0' }],
    }),
  ],
  questions: [
    mc('How do you read a number into place `i`?', ['scanf("%d", &n[i]);', 'scanf("%d", n[i]);', 'scanf("%d", &n);', 'n[i] = scanf("%d");'], 0,
      'One place is like a normal variable, so it needs `&`.', gives('ok', c`int n[2] = {0};
int i = 1;
sscanf("5", "%d", &n[i]);
if (n[1] == 5) {
    printf("ok\n");
}`)),
    mc('You don\'t know how many numbers will come. What do you do?', ['Make the array large enough and count', 'Leave out the size', 'Make a new array for each number', 'Let the array grow'], 0,
      'An array keeps its size.'),
    mc('An array has room for 100, and `count` is 7. Up to where do your loops go?', ['i < count', 'i < 100', 'i <= count', 'i < count - 1'], 0,
      'The other places hold nothing useful.'),
    mc('Why does `count < MOST` come before `scanf(…)` in the condition?', ['So nothing is read when the array is full', 'It looks nicer', 'scanf must be last in C', 'So it counts from 0'], 0,
      'With `&&`, the right side is skipped when the left side is false.'),
    mc('What does this show?\n\n```\nint n[5];\nfor (int i = 0; i < 5; i++) {\n    n[i] = i * 3;\n}\nprintf("%d\\n", n[4]);\n```', ['12', '15', '4', '9'], 0,
      '4 * 3.', gives('12', c`int n[5];
for (int i = 0; i < 5; i++) {
    n[i] = i * 3;
}
printf("%d\n", n[4]);`)),
    mc('`count` values are in use. At which index does the next one go?', ['count', 'count + 1', 'count - 1', '0'], 0,
      'Because indexes start at 0, `count` is the first free place.'),
    mc('For which task do you need to keep all the numbers?', ['Showing them backwards', 'Their total', 'How many there are', 'The largest one'], 0,
      'The other three only need one or two variables.'),
    mc('After copying `a` to `b` in a loop, you change `a[0]`. What happens to `b[0]`?', ['Nothing', 'It changes too', 'It becomes 0', 'You get an error'], 0,
      'They are two separate arrays.', gives('1', c`int a[1] = {1};
int b[1];
b[0] = a[0];
a[0] = 9;
printf("%d\n", b[0]);`)),
    qShort('At which index is the last value when `count` is 12?', '11', 'That is `count - 1`.'),
  ],
})
