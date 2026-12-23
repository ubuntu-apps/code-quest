// Pointers: Pointers and arrays. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, fnFails, fnGives, fnProgram, fnTask, gives, inMain, leaves, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const total = c`int total(const int *n, int size) {
    int sum = 0;
    for (int i = 0; i < size; i++) {
        sum += n[i];
    }
    return sum;
}`

export default makeTopic({
  id: 'pointers_arrays',
  title: 'Pointers and arrays',
  paragraphs: [
    'The values of an array lie next to each other in memory, like houses in a row. The name of an array, used alone, gives the address of the **first** value. So these two lines do the same:',
    '```c\nint *p = n;\nint *p = &n[0];\n```',
    'You can also calculate with pointers. `p + 1` is the address of the **next** value, and `p + 3` is three places further on:',
    example(c`int n[4] = {10, 20, 30, 40};
int *p = n;
printf("%d %d\n", *p, *(p + 1));
p = p + 2;
printf("%d\n", *p);`),
    'You always count in whole values. An `int` takes 4 bytes, but you don\'t have to think about that: C knows the type, and jumps far enough by itself.',
    'And now the surprise: `n[i]` is only a shorter way to write `*(n + i)`. So square brackets work with every pointer. After `p = n + 2`, `p[0]` is `n[2]`, and `p[1]` is `n[3]`.',
    'Mind the brackets: `*(p + 1)` is the next value, but `*p + 1` is this value plus 1.',
    'This is also why a function doesn\'t know how long your array is. A parameter `int n[]` is really `int *n`: only one address arrives. It has a nice side: with `total(n + 2, 3)`, a function works on just a **part** of the array.',
    'You must stay inside the array yourself. CodeQuest finds many such mistakes, but not all of them. Others only show up as strange numbers.',
  ],
  sandboxCode: fnProgram(total, c`int n[6] = {1, 2, 3, 10, 20, 30};
int *p = n + 3;

printf("%d %d\n", *p, p[1]);
printf("first half: %d\n", total(n, 3));
printf("second half: %d\n", total(p, 3));`),
  sandboxSnippets: [
    snippet('Brackets matter', program(c`int n[3] = {10, 20, 30};
int *p = n;
printf("%d\n", *(p + 1));
printf("%d\n", *p + 1);`)),
    snippet('How far?', program(c`int n[5] = {4, 8, 15, 16, 23};
int *p = &n[1];
int *q = &n[4];
int places = q - p;
printf("%d places\n", places);`)),
    snippet('One step', program(c`int n[2] = {0, 0};
double d[2] = {0, 0};
// Addresses are in hexadecimal: 4 and 8 bytes further on
printf("%p %p\n", n, n + 1);
printf("%p %p\n", d, d + 1);`)),
    snippet('Too far', program(c`// Shows an error: there is no n[5].
int n[3] = {1, 2, 3};
int *p = n;
printf("%d\n", *(p + 5));`)),
  ],
  readMore: CPPREF('language/array', 'cppreference: arrays and pointers'),
  challenges: [
    inMain('easy', 'The first value', {
      prompt: 'Make a pointer `p` to the first value of the array. The program then shows that value.',
      starter: c`int n[3] = {7, 8, 9};

printf("%d\n", *p);`,
      answer: c`int n[3] = {7, 8, 9};
int *p = n;
printf("%d\n", *p);`,
      hint: '`int *p = n;`, without `&`, because the name of an array gives an address.',
      shows: '7',
      again: { swap: [['{7,', '{70,']], shows: '70' },
    }),
    inMain('easy', 'Two places on', {
      prompt: '`p` points at the first value. Show the value two places further on, using `p`.',
      given: c`int n[5] = {11, 22, 33, 44, 55};
int *p = n;`,
      add: c`printf("%d\n", *(p + 2));`,
      hint: '`*(p + 2)`, with brackets. `p[2]` is right too.',
      shows: '33',
      again: { swap: [['int *p = n', 'int *p = n + 1']], shows: '44' },
    }),
    inMain('easy', 'Not plus one', {
      prompt: 'This should show the second value, 50. Instead it shows 6. Fix the last line.',
      starter: c`int n[3] = {5, 50, 500};
int *p = n;
printf("%d\n", *p + 1);`,
      answer: c`int n[3] = {5, 50, 500};
int *p = n;
printf("%d\n", *(p + 1));`,
      hint: 'First go one place further, and then look there. That needs brackets.',
      shows: '50',
      again: { swap: [['50, 500', '-3, 500']], shows: '-3' },
    }),
    inMain('medium', 'Start in the middle', {
      prompt: 'Make `p` point at the value 30, by using `n` and a number. Then show 30, 40 and 50 with `p[0]`, `p[1]` and `p[2]`, with spaces between them.',
      given: c`int n[5] = {10, 20, 30, 40, 50};`,
      add: c`int *p = n + 2;
printf("%d %d %d\n", p[0], p[1], p[2]);`,
      hint: '30 has the index 2, so `int *p = n + 2;`.',
      shows: '30 40 50',
      again: { swap: [['30, 40, 50', '3, 4, 5']], shows: '3 4 5' },
      tests: [['Uses p[0]', matches('p\\s*\\[\\s*0\\s*\\]')]],
    }),
    inMain('medium', 'Change a place', {
      prompt: 'Without square brackets in your line: set the last of the four values to 0.',
      starter: c`int n[4] = {1, 2, 3, 4};
int *p = n;

printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`,
      answer: c`int n[4] = {1, 2, 3, 4};
int *p = n;
*(p + 3) = 0;
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`,
      hint: 'The last value is 3 places after the first: `*(p + 3) = 0;`',
      shows: '1 2 3 0',
      again: { swap: [['1, 2, 3, 4', '9, 8, 7, 6']], shows: '9 8 7 0' },
      tests: [['Uses * and no brackets', matches('\\*\\s*(?:\\(\\s*\\w+\\s*\\+\\s*3\\s*\\)|\\w+)\\s*=\\s*0')]],
    }),
    fnTask('medium', 'Two halves', {
      prompt: 'The function `total` is ready. Call it for the first three values and for the last three, and show both sums, each on its own line.',
      starter: fnProgram(total, c`int n[6] = {5, 5, 5, 1, 2, 3};
// Your two calls here`),
      answer: fnProgram(total, c`int n[6] = {5, 5, 5, 1, 2, 3};
printf("%d\n", total(n, 3));
printf("%d\n", total(n + 3, 3));`),
      hint: 'The second half starts at `n + 3`, and also has 3 values.',
      shows: '15\n6',
      again: { swap: [['5, 5, 5, 1, 2, 3', '1, 1, 0, 9, 0, 9']], shows: '2\n18' },
    }),
    fnTask('hard', 'Which index?', {
      prompt: 'The function `largest` returns a pointer to the largest value. Work out from the pointer which **index** that value has, and show it.',
      starter: fnProgram(c`int *largest(int *n, int size) {
    int *best = n;
    for (int i = 1; i < size; i++) {
        if (n[i] > *best) {
            best = n + i;
        }
    }
    return best;
}`, c`int n[5] = {3, 8, 4, 19, 6};
int *best = largest(n, 5);
// Show the index`),
      answer: fnProgram(c`int *largest(int *n, int size) {
    int *best = n;
    for (int i = 1; i < size; i++) {
        if (n[i] > *best) {
            best = n + i;
        }
    }
    return best;
}`, c`int n[5] = {3, 8, 4, 19, 6};
int *best = largest(n, 5);
int index = best - n;
printf("%d\n", index);`),
      hint: 'The difference of two pointers is the number of places between them. Keep it in an `int`: `int index = best - n;`',
      shows: '3',
      again: { swap: [['{3, 8', '{30, 8']], shows: '0' },
    }),
    fnTask('hard', 'Copy a part', {
      prompt: 'Write a function `copy` that copies `size` values from one array to another. `main` uses it to copy a part from the middle.',
      write: c`void copy(const int *from, int *to, int size) {
    for (int i = 0; i < size; i++) {
        to[i] = from[i];
    }
}`,
      main: c`int n[6] = {1, 2, 3, 4, 5, 6};
int part[3] = {0, 0, 0};
copy(n + 2, part, 3);
printf("%d %d %d\n", part[0], part[1], part[2]);`,
      hint: 'You can use `from[i]` and `to[i]`, as with any array. `from` gets a `const`, because the function only reads it.',
      shows: '3 4 5',
      tests: [leaves([0, 0, 0], 'copy((int[]){7, 8}, a, 2)', [7, 8, 0]), leaves([1, 2, 3, 4], 'copy(a, a + 2, 2)'.replace(/\ba \+/, 'all + 1 +'), [1, 2, 1, 2])],
    }),
    fnTask('expert', 'Swap two halves', {
      prompt: 'Write a function `swap_halves` for an array with an even number of values. The first half and the second half change places: 1 2 3 4 becomes 3 4 1 2. Use a pointer to the second half.',
      write: c`void swap_halves(int *n, int size) {
    int half = size / 2;
    int *second = n + half;
    for (int i = 0; i < half; i++) {
        int kept = n[i];
        n[i] = second[i];
        second[i] = kept;
    }
}`,
      main: c`int n[6] = {1, 2, 3, 4, 5, 6};
swap_halves(n, 6);
for (int i = 0; i < 6; i++) {
    printf("%d ", n[i]);
}
printf("\n");`,
      hint: '`int *second = n + size / 2;`. Then swap `n[i]` with `second[i]`, for half the size.',
      shows: '4 5 6 1 2 3',
      tests: [leaves([1, 2], 'swap_halves(a, 2)', [2, 1]), leaves([1, 2, 3, 4], 'swap_halves(a, 4)', [3, 4, 1, 2])],
    }),
    fnTask('expert', 'The best three days', {
      prompt: 'Write a function `best_part` that finds the `length` values in a row with the largest sum. It returns a pointer to the first of them. With equal sums, the first one counts. The function `total` is ready.',
      above: total,
      write: c`const int *best_part(const int *n, int size, int length) {
    const int *best = n;
    for (int i = 1; i + length <= size; i++) {
        if (total(n + i, length) > total(best, length)) {
            best = n + i;
        }
    }
    return best;
}`,
      main: c`int sales[7] = {3, 9, 2, 8, 7, 5, 1};
const int *best = best_part(sales, 7, 3);
printf("%d %d %d\n", best[0], best[1], best[2]);`,
      hint: 'Try every start: `total(n + i, length)`. The last one that fits has `i + length == size`. The return type is `const int *`, because the values are `const` too.',
      shows: '8 7 5',
      tests: [
        ['With equal sums, it is the first', JSON.stringify({ expr: '({ int n[] = {2, 2, 2}; best_part(n, 3, 2) == n; })' })],
        ['It finds a part at the very end', JSON.stringify({ expr: '({ int n[] = {1, 1, 5, 6}; best_part(n, 4, 2) == n + 2; })' })],
        ['It doesn\'t look behind the end', JSON.stringify({ expr: '({ int n[] = {3, 1, 2, 1, 900}; best_part(n, 4, 2) == n; })' })],
      ],
    }),
  ],
  questions: [
    mc('What does the name of an array give, as in `int *p = n;`?', ['The address of the first value', 'The first value', 'The size', 'A copy of the array'], 0,
      'The same as `&n[0]`.', gives('1', c`int n[3] = {5, 6, 7};
int *p = n;
printf("%d\n", p == &n[0]);`)),
    mc('`int n[4] = {2, 4, 6, 8}; int *p = n;` What is `*(p + 3)`?', ['8', '5', '6', '2'], 0,
      'Three places after the first value.', gives('8', c`int n[4] = {2, 4, 6, 8};
int *p = n;
printf("%d\n", *(p + 3));`)),
    mc('And what is `*p + 3` there?', ['5', '8', '6', '3'], 0,
      'The first value, plus 3.', gives('5', c`int n[4] = {2, 4, 6, 8};
int *p = n;
printf("%d\n", *p + 3);`)),
    mc('Which one is the same as `n[i]`?', ['*(n + i)', '*n + i', '&n + i', 'n + i'], 0,
      'Go `i` places on, and look there.'),
    mc('An `int` takes 4 bytes. How do you get from one value to the next?', ['p + 1', 'p + 4', 'p + sizeof(int)', '*p + 4'], 0,
      'C counts in whole values.'),
    mc('Which call adds up `n[2]`, `n[3]` and `n[4]`?', ['total(n + 2, 3)', 'total(n, 2, 4)', 'total(n[2], 3)', 'total(n + 2, 4)'], 0,
      'A new start, and three values.', fnGives('12', total, c`int n[5] = {1, 2, 3, 4, 5};
printf("%d\n", total(n + 2, 3));`)),
    mc('What is wrong with `total(n[2], 3)`?', ['n[2] is a value, not an address', '3 is too large', 'It needs a star', 'Nothing'], 0,
      'Write `n + 2` or `&n[2]`.', fnFails('incompatible integer to pointer', total, c`int n[5] = {1, 2, 3, 4, 5};
printf("%d\n", total(n[2], 3));`)),
    mc('What happens with `int n[3] = {1, 2, 3}; int *p = n; printf("%d\\n", *(p + 5));`?', ['It goes outside the array', 'It shows 0', 'It shows 3', 'The array grows'], 0,
      'CodeQuest stops the program here.', fails('pointer', c`int n[3] = {1, 2, 3};
int *p = n;
printf("%d\n", *(p + 5));`)),
    qShort('`int *p = &n[2]; int *q = &n[9];` How many places is `q - p`?', '7', 'From index 2 to index 9.', gives('7', c`int n[10] = {0};
int *p = &n[2];
int *q = &n[9];
int places = q - p;
printf("%d\n", places);`)),
  ],
})
