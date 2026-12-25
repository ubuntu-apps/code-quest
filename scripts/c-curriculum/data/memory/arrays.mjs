// Memory: Arrays of any size. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, exampleWith, fnTask, inMain, makeTopic, matches, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const M = ['stdlib.h']
const run = (code, output) => ({ code: programWith(M, code), output })
const stops = (code, error) => ({ code: programWith(M, code), error })
const makeN = c`int *numbers = malloc(n * sizeof(int));
if (numbers == NULL) {
    return 1;
}`

export default makeTopic({
  id: 'memory_arrays',
  title: 'Arrays of any size',
  paragraphs: [
    'With `int a[100];` you must decide on the size when you write the program. If the user has 101 numbers, there is no room. If they have 3, most of it is wasted. With `malloc`, the array gets exactly the size that you need:',
    exampleWith(M, c`int n = 5;
int *numbers = malloc(n * sizeof(int));
if (numbers == NULL) {
    return 1;
}
for (int i = 0; i < n; i++) {
    numbers[i] = i * i;
}
printf("%d\n", numbers[4]);
free(numbers);`),
    'Read `n * sizeof(int)` as "n times the size of an int". After that, you use `numbers[i]` like any other array. One `free` gives back all of it.',
    'What `malloc` doesn\'t remember for you is the size. `sizeof(numbers)` is only the size of the address. So keep `n`.',
    'The last index is `n - 1`. In plain C, writing to `numbers[n]` often seems to work, but destroys something that belongs to others. That is one of the most common security holes in the world. Here, the program is stopped at once: *Outside your memory*.',
    'And if `n` comes from the user, check it first. A negative number makes no sense, and with 0 there is nothing to do.',
  ],
  sandboxCode: programWith(M, c`// Type for example: 3 10 20 30
int n = 0;
if (scanf("%d", &n) != 1 || n <= 0) {
    printf("How many?\n");
    return 1;
}
int *numbers = malloc(n * sizeof(int));
if (numbers == NULL) {
    return 1;
}
int sum = 0;
for (int i = 0; i < n; i++) {
    numbers[i] = 0;
    scanf("%d", &numbers[i]);
    sum += numbers[i];
}
printf("Sum: %d\n", sum);
free(numbers);`),
  sandboxSnippets: [
    snippet('Backwards', programWith(M, c`int n = 4;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}
for (int i = 0; i < n; i++) {
    a[i] = 10 * i;
}
for (int i = n - 1; i >= 0; i--) {
    printf("%d ", a[i]);
}
printf("\n");
free(a);`)),
    snippet('One too far', programWith(M, c`// Shows an error: the last index is 4.
int n = 5;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}
for (int i = 0; i <= n; i++) {
    a[i] = i;
}
free(a);`)),
    snippet('Bytes, not values', programWith(M, c`// Shows an error: 5 bytes are too few for 5 numbers.
int *a = malloc(5);
if (a == NULL) {
    return 1;
}
a[1] = 7;
free(a);`)),
  ],
  readMore: CPPREF('memory/malloc', 'cppreference: malloc'),
  challenges: [
    inMain('easy', 'Room for n numbers', {
      prompt: 'Get memory for `n` numbers of the type `int`. Everything else is ready.',
      headers: M,
      starter: c`int n = 6;
int *numbers = malloc(1);
if (numbers == NULL) {
    return 1;
}
for (int i = 0; i < n; i++) {
    numbers[i] = i + 1;
}
printf("%d\n", numbers[n - 1]);
free(numbers);`,
      answer: c`int n = 6;
int *numbers = malloc(n * sizeof(int));
if (numbers == NULL) {
    return 1;
}
for (int i = 0; i < n; i++) {
    numbers[i] = i + 1;
}
printf("%d\n", numbers[n - 1]);
free(numbers);`,
      hint: 'n times the size of one: `n * sizeof(int)`.',
      shows: '6',
      again: { swap: [['n = 6', 'n = 5000']], shows: '5000' },
    }),
    inMain('easy', 'One step too far', {
      prompt: 'The program is stopped, because a loop leaves the memory. Repair it.',
      headers: M,
      starter: c`int n = 3;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}
for (int i = 1; i <= n; i++) {
    a[i] = i * 10;
}
for (int i = 0; i < n; i++) {
    printf("%d\n", a[i]);
}
free(a);`,
      answer: c`int n = 3;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}
for (int i = 0; i < n; i++) {
    a[i] = (i + 1) * 10;
}
for (int i = 0; i < n; i++) {
    printf("%d\n", a[i]);
}
free(a);`,
      hint: 'The indexes go from 0 to `n - 1`. The first value should still be 10. More memory isn\'t the answer.',
      shows: '10\n20\n30',
      again: { swap: [['n = 3', 'n = 2']], shows: '10\n20' },
      tests: [['Doesn\'t ask for more memory', matches('malloc\\s*\\(\\s*(?:n\\s*\\*\\s*sizeof|sizeof[^;]*\\*\\s*n\\s*\\))')]],
    }),
    inMain('easy', 'Fill it', {
      prompt: 'The array `a` has room for `n` numbers. Fill it with the number 7, and show all of them in one line, each followed by a space.',
      headers: M,
      starter: c`int n = 4;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}

free(a);`,
      answer: c`int n = 4;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}
for (int i = 0; i < n; i++) {
    a[i] = 7;
    printf("%d ", a[i]);
}
printf("\n");
free(a);`,
      hint: 'A loop with `a[i] = 7;`, and then `printf("%d ", a[i]);`.',
      shows: '7 7 7 7',
      again: { swap: [['n = 4', 'n = 2']], shows: '7 7' },
      tests: [['Uses the array', matches('a\\s*\\[|\\*\\s*\\(?\\s*a')]],
    }),
    inMain('medium', 'As many as they want', {
      prompt: 'First comes the number of values, then the values. Read them into an array of exactly that size, and show them backwards, each on its own line. The input is `3 5 8 2`.',
      headers: M,
      starter: c`int n = 0;
if (scanf("%d", &n) != 1 || n <= 0) {
    return 1;
}`,
      answer: c`int n = 0;
if (scanf("%d", &n) != 1 || n <= 0) {
    return 1;
}
${makeN}
for (int i = 0; i < n; i++) {
    scanf("%d", &numbers[i]);
}
for (int i = n - 1; i >= 0; i--) {
    printf("%d\n", numbers[i]);
}
free(numbers);`,
      hint: 'After `malloc(n * sizeof(int))` and the check, read with `scanf("%d", &numbers[i])`. The second loop goes from `n - 1` down to 0.',
      input: '3 5 8 2\n',
      shows: '2\n8\n5',
      again: { input: '5 1 2 3 4 5\n', shows: '5\n4\n3\n2\n1' },
      tests: [['Uses malloc', uses('malloc')]],
    }),
    inMain('medium', 'Above the average', {
      prompt: 'First comes the number of temperatures, then the temperatures. Show how many of them are above the average. The input is `4 10.0 20.0 12.0 14.0`.',
      headers: M,
      starter: c`int n = 0;
if (scanf("%d", &n) != 1 || n <= 0) {
    return 1;
}`,
      answer: c`int n = 0;
if (scanf("%d", &n) != 1 || n <= 0) {
    return 1;
}
double *t = malloc(n * sizeof(double));
if (t == NULL) {
    return 1;
}
double sum = 0;
for (int i = 0; i < n; i++) {
    scanf("%lf", &t[i]);
    sum += t[i];
}
int above = 0;
for (int i = 0; i < n; i++) {
    if (t[i] > sum / n) {
        above++;
    }
}
printf("%d\n", above);
free(t);`,
      hint: 'You need all of the values twice: once for the average, and once for comparing. So keep them in an array of `double`, and read with `%lf`.',
      input: '4 10.0 20.0 12.0 14.0\n',
      shows: '1',
      again: { input: '3 5 5 5\n', shows: '0' },
      tests: [['Uses malloc', uses('malloc')]],
    }),
    inMain('medium', 'A copy', {
      prompt: 'Make a copy of the array `a` in new memory, called `copy`, and double every number in the copy. `a` stays as it is.',
      headers: M,
      starter: c`int a[] = {4, 7, 1};
int size = sizeof(a) / sizeof(a[0]);
// Make the copy here

for (int i = 0; i < size; i++) {
    printf("%d %d\n", a[i], copy[i]);
}`,
      answer: c`int a[] = {4, 7, 1};
int size = sizeof(a) / sizeof(a[0]);
int *copy = malloc(size * sizeof(int));
if (copy == NULL) {
    return 1;
}
for (int i = 0; i < size; i++) {
    copy[i] = a[i] * 2;
}
for (int i = 0; i < size; i++) {
    printf("%d %d\n", a[i], copy[i]);
}
free(copy);`,
      hint: '`int *copy = malloc(size * sizeof(int));`. Only the memory from `malloc` is given back, never `a`.',
      shows: '4 8\n7 14\n1 2',
      again: { swap: [['{4, 7, 1}', '{5, 0, 6, 9}']], shows: '5 10\n0 0\n6 12\n9 18' },
    }),
    inMain('hard', 'Only the even ones', {
      prompt: 'Get an array `even` that has exactly the size it needs for the even numbers in `a`: count them first. Copy them, and show the size and then the numbers in one line, each followed by a space. If there are none, show `0`, without any `malloc`.',
      headers: M,
      starter: c`int a[] = {3, 8, 5, 2, 6};
int size = sizeof(a) / sizeof(a[0]);`,
      answer: c`int a[] = {3, 8, 5, 2, 6};
int size = sizeof(a) / sizeof(a[0]);
int count = 0;
for (int i = 0; i < size; i++) {
    if (a[i] % 2 == 0) {
        count++;
    }
}
if (count == 0) {
    printf("0\n");
    return 0;
}
int *even = malloc(count * sizeof(int));
if (even == NULL) {
    return 1;
}
int next = 0;
for (int i = 0; i < size; i++) {
    if (a[i] % 2 == 0) {
        even[next] = a[i];
        next++;
    }
}
printf("%d\n", count);
for (int i = 0; i < count; i++) {
    printf("%d ", even[i]);
}
printf("\n");
free(even);`,
      hint: 'Go through `a` twice: first to count, and then to copy. For the second time, you need an index of its own for `even`.',
      shows: '3\n8 2 6',
      again: [{ swap: [['{3, 8, 5, 2, 6}', '{1, 3}']], shows: '0' }, { swap: [['{3, 8, 5, 2, 6}', '{4, 4, 4, 4}']], shows: '4\n4 4 4 4' }],
      tests: [['Uses malloc', uses('malloc')]],
    }),
    inMain('hard', 'Every number up to n', {
      prompt: 'Show all prime numbers up to `n` in one line, each followed by a space. Use the sieve: an array `crossed` with the indexes 0 to `n`, all 0 at first. For each number from 2 that isn\'t crossed out: show it, and cross out all its multiples.',
      headers: M,
      given: 'int n = 20;',
      add: c`char *crossed = malloc(n + 1);
if (crossed == NULL) {
    return 1;
}
for (int i = 0; i <= n; i++) {
    crossed[i] = 0;
}
for (int i = 2; i <= n; i++) {
    if (!crossed[i]) {
        printf("%d ", i);
        for (int m = 2 * i; m <= n; m += i) {
            crossed[m] = 1;
        }
    }
}
printf("\n");
free(crossed);`,
      hint: 'For the index `n` to exist, you need `n + 1` places. A `char` is enough for each, and has 1 byte.',
      shows: '2 3 5 7 11 13 17 19',
      again: [{ swap: [['n = 20', 'n = 7']], shows: '2 3 5 7' }, { swap: [['n = 20', 'n = 3']], shows: '2 3' }],
      tests: [['Uses malloc', uses('malloc')]],
    }),
    inMain('expert', 'Rows and columns', {
      prompt: 'A grid with `rows` and `columns` fits into **one** array: the place in row `r` and column `c` has the index `r * columns + c`. Get the memory, store `r * c` in every place, and show the grid with `%4d`, one row on each line.',
      headers: M,
      given: 'int rows = 3, columns = 4;',
      add: c`int *grid = malloc(rows * columns * sizeof(int));
if (grid == NULL) {
    return 1;
}
for (int r = 0; r < rows; r++) {
    for (int c = 0; c < columns; c++) {
        grid[r * columns + c] = r * c;
    }
}
for (int r = 0; r < rows; r++) {
    for (int c = 0; c < columns; c++) {
        printf("%4d", grid[r * columns + c]);
    }
    printf("\n");
}
free(grid);`,
      hint: 'You need `rows * columns * sizeof(int)` bytes. Fill it with two loops, and show it with two more.',
      shows: '   0   0   0   0\n   0   1   2   3\n   0   2   4   6',
      again: { swap: [['rows = 3, columns = 4', 'rows = 2, columns = 2']], shows: '   0   0\n   0   1' },
      tests: [['Uses malloc', uses('malloc')]],
    }),
    fnTask('expert', 'The middle one', {
      prompt: 'Write a function `median` that returns the middle value of the sorted numbers. With an even size, it is the average of the two in the middle. The array `a` must stay as it is, so sort a **copy**. The size is always at least 1. If there is no memory, return 0.',
      headers: M,
      above: c`int up(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}`,
      write: c`double median(const int a[], int size) {
    int *copy = malloc(size * sizeof(int));
    if (copy == NULL) {
        return 0;
    }
    for (int i = 0; i < size; i++) {
        copy[i] = a[i];
    }
    qsort(copy, size, sizeof(int), up);
    double result = copy[size / 2];
    if (size % 2 == 0) {
        result = (copy[size / 2 - 1] + copy[size / 2]) / 2.0;
    }
    free(copy);
    return result;
}`,
      main: c`int a[] = {9, 1, 5, 4};
printf("%.1f\n", median(a, 4));
printf("%d %d\n", a[0], a[1]);`,
      hint: 'Work out the result **before** `free`, keep it in a variable, and return it after `free`.',
      shows: '4.5\n9 1',
      calls: [['median([3, 1, 2], 3)', 2], ['median([7], 1)', 7], ['median([10, 0], 2)', 5]],
    }),
  ],
  questions: [
    mc('Which one has room for 10 numbers of the type `int`?', ['malloc(10 * sizeof(int))', 'malloc(10)', 'malloc(sizeof(10))', 'malloc(int[10])'], 0,
      '`malloc` counts bytes.'),
    mc('What is the last index of `int *a = malloc(n * sizeof(int));`?', ['n - 1', 'n', 'n + 1', 'n * 4'], 0,
      'As with every array.', stops(c`int n = 3;
int *a = malloc(n * sizeof(int));
if (a == NULL) return 1;
a[n] = 1;
free(a);`, 'heap')),
    mc('How often do you call `free` for an array with 100 numbers from one `malloc`?', ['Once', '100 times', 'Never', 'Twice'], 0,
      'One `malloc`, one `free`.'),
    mc('How do you find out the size of an array from `malloc`?', ['You have to remember it yourself', 'sizeof(a)', 'a.length', 'strlen(a)'], 0,
      '`sizeof(a)` is only the size of the pointer.', run(c`int *a = malloc(100 * sizeof(int));
printf("%d\n", (int)sizeof(a) == (int)sizeof(void *));
free(a);`, '1')),
    mc('What happens in plain C when you write to `a[n]`, one too far?', ['It may destroy something else, often unnoticed', 'The array grows', 'Nothing, ever', 'It writes to a[0]'], 0,
      'That is why it is so dangerous.'),
    mc('Where does `malloc` beat `int a[100];`?', ['The size can be chosen while the program runs', 'It is always faster', 'It needs no free', 'It starts with zeros'], 0,
      'And it lives as long as you want.'),
    mc('The user types the size. What should you check?', ['That it is above 0', 'That it is even', 'That it is 100', 'Nothing'], 0,
      'Never trust a number from outside.'),
    mc('`int *a = malloc(5);` What is wrong?', ['5 bytes are too few for 5 numbers', 'It must be malloc(5, int)', 'a must be an array', 'Nothing'], 0,
      'One `int` already needs 4.'),
    qShort('An `int` has 4 bytes. How many bytes does `malloc(6 * sizeof(int))` ask for?', '24', '6 times 4.', run(c`printf("%d\n", (int)(6 * sizeof(int)));`, '24')),
  ],
})
