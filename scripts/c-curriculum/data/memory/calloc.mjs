// Memory: Clean memory: calloc. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, exampleWith, fnProgram, fnTask, inMain, isTrue, makeTopic, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const M = ['stdlib.h']
const run = (code, output) => ({ code: programWith(M, code), output })
const stops = (code, error) => ({ code: programWith(M, code), error })

export default makeTopic({
  id: 'memory_calloc',
  title: 'Clean memory: calloc',
  paragraphs: [
    'Memory from `malloc` is like a used notebook: whatever was there before is still in it. If you read it before you write, you get leftovers. In real programs, passwords have become public in this way.',
    '`calloc` gives you a clean notebook. Every byte in it is 0:',
    exampleWith(M, c`int *counts = calloc(6, sizeof(int));
if (counts == NULL) {
    return 1;
}
counts[2]++;
counts[2]++;
printf("%d %d\n", counts[2], counts[5]);
free(counts);`),
    'It gets **two** numbers: how many values, and how large each one is. It multiplies them for you, and notices if the result is too large to be true.',
    'What does 0 mean? For numbers it is 0, for a `char` it is `\'\\0\'`, so a text is empty, and a pointer is `NULL`. A struct gets all of that for its members.',
    'When do you use which? If you fill all of it anyway, `malloc` is enough. If you **count** or add up, or fill only a part, `calloc` is the safe choice.',
    'You can also empty memory later: `memset(a, 0, n * sizeof(int));` from `<string.h>` sets that many bytes to 0.',
  ],
  sandboxCode: programWith(M, c`// How often does each number come up?
int rolls[] = {3, 6, 3, 1, 6, 3};
int *counts = calloc(7, sizeof(int));
if (counts == NULL) {
    return 1;
}
for (int i = 0; i < 6; i++) {
    counts[rolls[i]]++;
}
for (int face = 1; face <= 6; face++) {
    printf("%d: %d\n", face, counts[face]);
}
free(counts);`),
  sandboxSnippets: [
    snippet('An empty struct', fnProgram(c`typedef struct {
    char name[20];
    int points;
} Player;`, c`Player *p = calloc(1, sizeof(Player));
if (p == NULL) {
    return 1;
}
printf("[%s] %d\n", p->name, p->points);
free(p);`, M)),
    snippet('Empty it again', programWith(['stdlib.h', 'string.h'], c`int *a = calloc(3, sizeof(int));
if (a == NULL) {
    return 1;
}
a[1] = 50;
memset(a, 0, 3 * sizeof(int));
printf("%d\n", a[1]);
free(a);`)),
    snippet('Leftovers', programWith(M, c`// Shows an error: malloc doesn't clean up.
int *a = malloc(3 * sizeof(int));
if (a == NULL) {
    return 1;
}
a[0]++;
printf("%d\n", a[0]);
free(a);`)),
  ],
  readMore: CPPREF('memory/calloc', 'cppreference: calloc'),
  challenges: [
    inMain('easy', 'Start clean', {
      prompt: 'This program reads memory in which nothing was stored yet. Repair it by using `calloc`.',
      headers: M,
      starter: c`int n = 3;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}
a[1] += 5;
for (int i = 0; i < n; i++) {
    printf("%d\n", a[i]);
}
free(a);`,
      answer: c`int n = 3;
int *a = calloc(n, sizeof(int));
if (a == NULL) {
    return 1;
}
a[1] += 5;
for (int i = 0; i < n; i++) {
    printf("%d\n", a[i]);
}
free(a);`,
      hint: 'Two numbers with a comma: `calloc(n, sizeof(int))`.',
      shows: '0\n5\n0',
      again: { swap: [['n = 3', 'n = 2']], shows: '0\n5' },
      tests: [['Uses calloc', uses('calloc')]],
    }),
    inMain('easy', 'Seven days', {
      prompt: 'Get an array `steps` with 7 numbers that are all 0. Add 4000 to the day with the index `day`, and show all 7 in one line, each followed by a space.',
      headers: M,
      given: 'int day = 2;',
      add: c`int *steps = calloc(7, sizeof(int));
if (steps == NULL) {
    return 1;
}
steps[day] += 4000;
for (int i = 0; i < 7; i++) {
    printf("%d ", steps[i]);
}
printf("\n");
free(steps);`,
      hint: '`int *steps = calloc(7, sizeof(int));`, and don\'t forget the check and `free`.',
      shows: '0 0 4000 0 0 0 0',
      again: { swap: [['day = 2', 'day = 6']], shows: '0 0 0 0 0 0 4000' },
      tests: [['Uses calloc', uses('calloc')]],
    }),
    inMain('easy', 'A new player', {
      prompt: 'Get memory for one `Player`, in which everything is 0. Give the player 10 points, and show the points and the lives, with a space between them.',
      headers: M,
      above: c`typedef struct {
    int points;
    int lives;
} Player;`,
      given: 'int start = 10;',
      add: c`Player *p = calloc(1, sizeof(Player));
if (p == NULL) {
    return 1;
}
p->points = start;
printf("%d %d\n", p->points, p->lives);
free(p);`,
      hint: 'One of them: `calloc(1, sizeof(Player))`.',
      shows: '10 0',
      again: { swap: [['start = 10', 'start = 99']], shows: '99 0' },
      tests: [['Uses calloc', uses('calloc')]],
    }),
    inMain('medium', 'Count the votes', {
      prompt: 'There are `n` candidates with the numbers 0 to `n - 1`. Count the votes, and show for each candidate a line such as `0: 2`. A vote for a number that doesn\'t exist doesn\'t count. The input is `1 0 1 1 7 0`.',
      headers: M,
      given: 'int n = 3;',
      add: c`int *votes = calloc(n, sizeof(int));
if (votes == NULL) {
    return 1;
}
int vote = 0;
while (scanf("%d", &vote) == 1) {
    if (vote >= 0 && vote < n) {
        votes[vote]++;
    }
}
for (int i = 0; i < n; i++) {
    printf("%d: %d\n", i, votes[i]);
}
free(votes);`,
      hint: 'Check each vote before you use it as an index: `vote >= 0 && vote < n`.',
      input: '1 0 1 1 7 0\n',
      shows: '0: 2\n1: 3\n2: 0',
      again: { input: '2 2 -1 3\n', shows: '0: 0\n1: 0\n2: 2' },
      tests: [['Uses calloc', uses('calloc')]],
    }),
    fnTask('medium', 'All different?', {
      prompt: 'All numbers in the array are from 0 to `max`. Write a function `all_different` that returns `true` if no number comes twice. Keep an array with a mark for each number that you have already seen.',
      headers: ['stdlib.h', 'stdbool.h'],
      write: c`bool all_different(const int a[], int size, int max) {
    bool *seen = calloc(max + 1, sizeof(bool));
    if (seen == NULL) {
        return false;
    }
    bool result = true;
    for (int i = 0; i < size; i++) {
        if (seen[a[i]]) {
            result = false;
        }
        seen[a[i]] = true;
    }
    free(seen);
    return result;
}`,
      main: c`int a[] = {4, 0, 9, 4};
printf("%d\n", all_different(a, 4, 9));
printf("%d\n", all_different(a, 3, 9));`,
      hint: 'You need `max + 1` places. Don\'t `return` in the middle of the loop without `free`: that memory would be lost. Keep the result in a variable.',
      shows: '0\n1',
      calls: [['all_different([5, 5], 2, 5)', false], ['all_different([0, 1, 2], 3, 2)', true]],
    }),
    inMain('medium', 'A clean board', {
      prompt: 'A board has `size` times `size` fields, all 0. Get it with `calloc` as one array, and put a 1 into every field of the diagonal (row and column are the same). Show it, one row on each line, without spaces.',
      headers: M,
      given: 'int size = 3;',
      add: c`int *board = calloc(size * size, sizeof(int));
if (board == NULL) {
    return 1;
}
for (int i = 0; i < size; i++) {
    board[i * size + i] = 1;
}
for (int i = 0; i < size * size; i++) {
    printf("%d", board[i]);
    if (i % size == size - 1) {
        printf("\n");
    }
}
free(board);`,
      hint: 'The field in row `r` and column `c` has the index `r * size + c`. On the diagonal, both are `i`.',
      shows: '100\n010\n001',
      again: { swap: [['size = 3', 'size = 2']], shows: '10\n01' },
      tests: [['Uses calloc', uses('calloc')]],
    }),
    fnTask('hard', 'The most frequent number', {
      prompt: 'All numbers in the array are from 0 to `max`. Write a function `most_frequent` that returns the number that comes most often. If several come equally often, return the smallest. If there is no memory, return -1.',
      headers: M,
      write: c`int most_frequent(const int a[], int size, int max) {
    int *counts = calloc(max + 1, sizeof(int));
    if (counts == NULL) {
        return -1;
    }
    for (int i = 0; i < size; i++) {
        counts[a[i]]++;
    }
    int best = 0;
    for (int n = 1; n <= max; n++) {
        if (counts[n] > counts[best]) {
            best = n;
        }
    }
    free(counts);
    return best;
}`,
      main: c`int a[] = {3, 7, 3, 9, 7, 3};
printf("%d\n", most_frequent(a, 6, 9));`,
      hint: 'Count first, then look for the largest count. Its **index** is the answer.',
      shows: '3',
      calls: [['most_frequent([5, 2, 5, 2], 4, 5)', 2], ['most_frequent([8], 1, 8)', 8]],
    }),
    fnTask('hard', 'Sorting by counting', {
      prompt: 'If all numbers are from 0 to `max`, you can sort without comparing: count how often each number comes, and then write them back in order. Write `counting_sort`, which sorts the array `a` like this. If there is no memory, it changes nothing.',
      headers: M,
      write: c`void counting_sort(int a[], int size, int max) {
    int *counts = calloc(max + 1, sizeof(int));
    if (counts == NULL) {
        return;
    }
    for (int i = 0; i < size; i++) {
        counts[a[i]]++;
    }
    int next = 0;
    for (int n = 0; n <= max; n++) {
        for (int k = 0; k < counts[n]; k++) {
            a[next] = n;
            next++;
        }
    }
    free(counts);
}`,
      main: c`int a[] = {4, 1, 3, 1, 0, 4};
counting_sort(a, 6, 4);
for (int i = 0; i < 6; i++) {
    printf("%d ", a[i]);
}
printf("\n");`,
      hint: 'For each number `n` from 0 to `max`, write it `counts[n]` times. You need an index of its own for the next free place in `a`.',
      shows: '0 1 1 3 4 4',
      again: { swap: [['{4, 1, 3, 1, 0, 4}', '{2, 2, 0, 2, 1, 0}']], shows: '0 0 1 2 2 2' },
      tests: [['Uses calloc', uses('calloc')], ['Doesn\'t use qsort', '{"avoids":"qsort"}']],
    }),
    fnTask('expert', 'The first number missing', {
      prompt: 'Write a function `first_missing` that returns the smallest number from 1 on that isn\'t in the array. The array can hold any numbers, also negative and very large ones. An array of `size` numbers can\'t hold more than 1 to `size`, so a mark for each of these is enough. If there is no memory, return -1.',
      headers: ['stdlib.h', 'stdbool.h'],
      write: c`int first_missing(const int a[], int size) {
    bool *seen = calloc(size + 2, sizeof(bool));
    if (seen == NULL) {
        return -1;
    }
    for (int i = 0; i < size; i++) {
        if (a[i] >= 1 && a[i] <= size) {
            seen[a[i]] = true;
        }
    }
    int n = 1;
    while (seen[n]) {
        n++;
    }
    free(seen);
    return n;
}`,
      main: c`int a[] = {3, 1, -7, 2, 1000000};
printf("%d\n", first_missing(a, 5));`,
      hint: 'Only mark the numbers from 1 to `size`, everything else would be outside your memory. Then look for the first one without a mark. If all are marked, the answer is `size + 1`, so make sure that this index exists too.',
      shows: '4',
      calls: [['first_missing([1, 2, 3], 3)', 4], ['first_missing([5, 5], 2)', 1], ['first_missing([2147483647, 1], 2)', 2]],
    }),
    fnTask('expert', 'Too large to be true', {
      prompt: 'Write a function `make_grid` that returns clean memory for `rows` times `columns` numbers of the type `int`. If one of the two is 0 or less, it returns `NULL`. Let `calloc` do **all** of the multiplying: with very large numbers, `rows * columns` doesn\'t fit into an `int`.',
      headers: M,
      write: c`int *make_grid(int rows, int columns) {
    if (rows <= 0 || columns <= 0) {
        return NULL;
    }
    return calloc(rows, columns * sizeof(int));
}`,
      main: c`int *grid = make_grid(20, 30);
printf("%s\n", grid == NULL ? "nothing" : "a grid");
free(grid);
int *huge = make_grid(100000, 100000);
printf("%s\n", huge == NULL ? "nothing" : "a grid");
free(huge);`,
      hint: '`calloc` takes two numbers: `rows`, and the size of a whole row, `columns * sizeof(int)`. `free(NULL)` is allowed, and does nothing.',
      shows: 'a grid\nnothing',
      tests: [
        ['The grid is clean, up to its last place', isTrue('({ int *g = make_grid(3, 5); int ok = g != NULL && g[0] == 0 && g[14] == 0; free(g); ok; })')],
        ['With 0 rows there is no grid', isTrue('make_grid(0, 5) == NULL')],
        ['With -1 columns there is no grid', isTrue('make_grid(5, -1) == NULL')],
      ],
    }),
  ],
  questions: [
    mc('What is the difference between `calloc` and `malloc`?', ['calloc sets everything to 0', 'calloc needs no free', 'calloc is for text only', 'calloc never returns NULL'], 0,
      'You still check it and free it.'),
    mc('How do you ask for 10 clean numbers?', ['calloc(10, sizeof(int))', 'calloc(10 * int)', 'calloc(int, 10)', 'malloc(10, 0)'], 0,
      'The number of values, and the size of each.'),
    mc('What is the text in a clean `char` array?', ['The empty text', 'The text "0"', 'Leftovers', 'NULL'], 0,
      'Its first character is `\'\\0\'`.', run(c`char *t = calloc(10, 1);
if (t == NULL) return 1;
printf("[%s]\n", t);
free(t);`, '[]')),
    mc('What is a pointer in a clean struct?', ['NULL', 'The address of the struct', 'A leftover', '1'], 0,
      'So you can see that it doesn\'t point at anything yet.'),
    mc('You want to count how often each number comes. What is the best start?', ['calloc', 'malloc', 'free', 'sizeof'], 0,
      'Counting begins with 0.', stops(c`int *counts = malloc(3 * sizeof(int));
if (counts == NULL) return 1;
counts[1]++;
free(counts);`, 'empty')),
    mc('Why are leftovers in memory dangerous?', ['They can hold secrets, and give wrong results', 'They take up more room', 'They make malloc slower', 'They are always 0'], 0,
      'Never read what you didn\'t store.'),
    mc('What does `memset(a, 0, 3 * sizeof(int));` do?', ['Sets the first 3 numbers to 0', 'Sets a[3] to 0', 'Frees 3 numbers', 'Sets 3 bytes to 0'], 0,
      'It counts bytes, like `malloc`.'),
    mc('A function returns early, in the middle. What must it do with its memory?', ['free it before each return', 'Nothing', 'Set it to 0', 'Call calloc again'], 0,
      'Otherwise it is lost. One `return` at the end is easier.'),
    qShort('What does `counts[4]` hold right after `int *counts = calloc(5, sizeof(int));`?', '0', 'Everything starts with 0.', run(c`int *counts = calloc(5, sizeof(int));
if (counts == NULL) return 1;
printf("%d\n", counts[4]);
free(counts);`, '0')),
  ],
})
