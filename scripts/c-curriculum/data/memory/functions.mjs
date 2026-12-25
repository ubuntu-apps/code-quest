// Memory: Functions that make memory. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const M = ['stdlib.h']
const range = c`int *range(int from, int count) {
    if (count <= 0) {
        return NULL;
    }
    int *result = malloc(count * sizeof(int));
    if (result == NULL) {
        return NULL;
    }
    for (int i = 0; i < count; i++) {
        result[i] = from + i;
    }
    return result;
}`
const POINT = c`typedef struct {
    int x, y;
} Point;`

/** A test of a function that returns \`size\` numbers in new memory. */
const makes = (call, expected) => [`${call} makes {${expected.join(', ')}}`, isTrue(`({ int *r = ${call}; int ok = r != NULL${expected.map((n, i) => ` && r[${i}] == ${n}`).join('')}; free(r); ok; })`)]

export default makeTopic({
  id: 'memory_functions',
  title: 'Functions that make memory',
  paragraphs: [
    'A function can\'t return its own array: that is gone when the function ends. But memory from `malloc` stays. So a function can make an array, fill it, and return its **address**:',
    fnExample(range, c`int *numbers = range(5, 3);
if (numbers == NULL) {
    return 1;
}
printf("%d %d %d\n", numbers[0], numbers[1], numbers[2]);
free(numbers);`, M),
    'Who has to call `free`? The function can\'t, because its caller still needs the memory. So the rule is: **whoever gets the address must give it back**. Write that above such a function, so that others know it too:',
    '```c\n// Returns count numbers in new memory (free it), or NULL.\nint *range(int from, int count);\n```',
    'If `malloc` fails, the function returns `NULL`, and passes the news on. The caller checks once, and doesn\'t care what the reason was.',
    'A new function should either do its whole job, or return `NULL` and leave nothing behind. If it needs help memory for a moment, it must free that itself before it returns.',
    'The caller also needs the size. Either they know it already, as with `range`, or the function writes it through a pointer: `int *evens(const int a[], int size, int *count)`.',
  ],
  sandboxCode: fnProgram(`// Returns count numbers in new memory (free it), or NULL.\n${range}`, c`int *numbers = range(10, 4);
if (numbers == NULL) {
    return 1;
}
for (int i = 0; i < 4; i++) {
    printf("%d ", numbers[i]);
}
printf("\n");
free(numbers);`, M),
  sandboxSnippets: [
    snippet('A struct', fnProgram(`${POINT}\n\n${c`Point *make_point(int x, int y) {
    Point *p = malloc(sizeof(Point));
    if (p != NULL) {
        *p = (Point){x, y};
    }
    return p;
}`}`, c`Point *p = make_point(3, 4);
if (p == NULL) {
    return 1;
}
printf("(%d, %d)\n", p->x, p->y);
free(p);`, M)),
    snippet('Its own array', fnProgram(c`// Shows an error: the array is gone when the function ends.
int *three(void) {
    int numbers[3] = {1, 2, 3};
    int *p = numbers;
    return p;
}`, c`int *p = three();
printf("%d\n", p[0]);`, M)),
    snippet('Nobody keeps it', fnProgram(`// Shows an error: the address is used once, and then lost.\n${range}`, c`printf("%d\n", range(5, 3)[0]);`, M)),
  ],
  readMore: CPPREF('memory/malloc', 'cppreference: malloc'),
  challenges: [
    fnTask('easy', 'One number', {
      prompt: 'Write a function `make_int` that gets memory for an `int`, stores the given value in it, and returns the address. If there is no memory, it returns `NULL`.',
      headers: M,
      write: c`int *make_int(int value) {
    int *p = malloc(sizeof(int));
    if (p != NULL) {
        *p = value;
    }
    return p;
}`,
      main: c`int *p = make_int(8);
if (p == NULL) {
    return 1;
}
printf("%d\n", *p);
free(p);`,
      hint: 'The return type is `int *`. Store the value only if the address isn\'t `NULL`.',
      shows: '8',
      tests: [makes('make_int(-3)', [-3])],
    }),
    fnTask('easy', 'Give it back in main', {
      prompt: 'The function is right, but `main` forgets something. Repair `main`.',
      headers: M,
      starter: fnProgram(range, c`int *a = range(1, 3);
if (a == NULL) {
    return 1;
}
printf("%d\n", a[0] + a[1] + a[2]);`, M),
      answer: fnProgram(range, c`int *a = range(1, 3);
if (a == NULL) {
    return 1;
}
printf("%d\n", a[0] + a[1] + a[2]);
free(a);`, M),
      hint: 'Whoever gets the address must give the memory back.',
      shows: '6',
      again: { swap: [['range(1, 3)', 'range(10, 3)']], shows: '33' },
    }),
    fnTask('easy', 'Gone too soon', {
      prompt: 'This function returns the address of its own array, which is gone afterwards. Repair it with `malloc`.',
      headers: M,
      starter: fnProgram(c`int *squares(int n) {
    int result[100] = {0};
    int *start = result;
    for (int i = 0; i < n; i++) {
        start[i] = i * i;
    }
    return start;
}`, c`int *a = squares(4);
if (a == NULL) {
    return 1;
}
printf("%d\n", a[3]);
free(a);`, M),
      answer: fnProgram(c`int *squares(int n) {
    int *result = malloc(n * sizeof(int));
    if (result == NULL) {
        return NULL;
    }
    for (int i = 0; i < n; i++) {
        result[i] = i * i;
    }
    return result;
}`, c`int *a = squares(4);
if (a == NULL) {
    return 1;
}
printf("%d\n", a[3]);
free(a);`, M),
      hint: 'Instead of the array: `int *result = malloc(n * sizeof(int));`, with a check.',
      shows: '9',
      tests: [makes('squares(3)', [0, 1, 4]), ['It works for more than 100', isTrue('({ int *r = squares(200); int ok = r != NULL && r[199] == 39601; free(r); ok; })')]],
    }),
    fnTask('medium', 'A copy of an array', {
      prompt: 'Write a function `copy_of` that returns a copy of an array in new memory, or `NULL`.',
      headers: M,
      write: c`int *copy_of(const int a[], int size) {
    int *copy = malloc(size * sizeof(int));
    if (copy == NULL) {
        return NULL;
    }
    for (int i = 0; i < size; i++) {
        copy[i] = a[i];
    }
    return copy;
}`,
      main: c`int a[] = {4, 5, 6};
int *b = copy_of(a, 3);
if (b == NULL) {
    return 1;
}
b[0] = 99;
printf("%d %d %d\n", a[0], b[0], b[2]);
free(b);`,
      hint: 'The parameters are `const int a[], int size`. Get the memory, check it, and copy in a loop.',
      shows: '4 99 6',
      tests: [['It is new memory', isTrue('({ int a[2] = {7, 8}; int *r = copy_of(a, 2); int ok = r != NULL && r != a && r[1] == 8; free(r); ok; })')]],
    }),
    fnTask('medium', 'One after the other', {
      prompt: 'Write a function `join_arrays` that returns a new array with the values of `a`, and then those of `b`, or `NULL`.',
      headers: M,
      write: c`int *join_arrays(const int a[], int a_size, const int b[], int b_size) {
    int *all = malloc((a_size + b_size) * sizeof(int));
    if (all == NULL) {
        return NULL;
    }
    for (int i = 0; i < a_size; i++) {
        all[i] = a[i];
    }
    for (int i = 0; i < b_size; i++) {
        all[a_size + i] = b[i];
    }
    return all;
}`,
      main: c`int a[] = {1, 2}, b[] = {7, 8, 9};
int *all = join_arrays(a, 2, b, 3);
if (all == NULL) {
    return 1;
}
for (int i = 0; i < 5; i++) {
    printf("%d ", all[i]);
}
printf("\n");
free(all);`,
      hint: 'You need room for `a_size + b_size` numbers. The values of `b` begin at the index `a_size`.',
      shows: '1 2 7 8 9',
      tests: [['With an empty first array', isTrue('({ int a[1] = {5}; int *r = join_arrays(a, 0, a, 1); int ok = r != NULL && r[0] == 5; free(r); ok; })')]],
    }),
    fnTask('medium', 'A checked point', {
      prompt: 'Write a function `make_point` that returns a new `Point`, but only if both numbers are from 0 to 99. Otherwise it returns `NULL`, and nothing may be left over.',
      headers: M,
      above: POINT,
      write: c`Point *make_point(int x, int y) {
    if (x < 0 || x > 99 || y < 0 || y > 99) {
        return NULL;
    }
    Point *p = malloc(sizeof(Point));
    if (p != NULL) {
        *p = (Point){x, y};
    }
    return p;
}`,
      main: c`Point *p = make_point(3, 99);
if (p != NULL) {
    printf("(%d, %d)\n", p->x, p->y);
}
free(p);
p = make_point(3, 100);
printf("%s\n", p == NULL ? "outside" : "inside");
free(p);`,
      hint: 'Check the numbers **before** `malloc`. Then there is nothing to give back.',
      shows: '(3, 99)\noutside',
      tests: [['(0, 0) is allowed', isTrue('({ Point *p = make_point(0, 0); int ok = p != NULL && p->x == 0; free(p); ok; })')], ['(-1, 5) isn\'t', isTrue('make_point(-1, 5) == NULL')]],
    }),
    fnTask('hard', 'As many as there are', {
      prompt: 'Write a function `positives` that returns a new array with all numbers above 0. It writes how many there are into `*count`. If there are none, it sets `*count` to 0 and returns `NULL`.',
      headers: M,
      write: c`int *positives(const int a[], int size, int *count) {
    *count = 0;
    for (int i = 0; i < size; i++) {
        if (a[i] > 0) {
            (*count)++;
        }
    }
    if (*count == 0) {
        return NULL;
    }
    int *result = malloc(*count * sizeof(int));
    if (result == NULL) {
        *count = 0;
        return NULL;
    }
    int next = 0;
    for (int i = 0; i < size; i++) {
        if (a[i] > 0) {
            result[next] = a[i];
            next++;
        }
    }
    return result;
}`,
      main: c`int a[] = {3, -1, 0, 8, -5, 2};
int count = 0;
int *p = positives(a, 6, &count);
for (int i = 0; i < count; i++) {
    printf("%d ", p[i]);
}
printf("\n");
free(p);`,
      hint: 'Count first. If the count is 0, return `NULL` without `malloc`. Otherwise get memory for exactly that many, and copy them.',
      shows: '3 8 2',
      tests: [
        ['Without any, it is NULL and 0', isTrue('({ int a[2] = {-1, 0}, n = 9; positives(a, 2, &n) == NULL && n == 0; })')],
        ['With all of them', isTrue('({ int a[2] = {1, 6}, n = 0; int *r = positives(a, 2, &n); int ok = r != NULL && n == 2 && r[1] == 6; free(r); ok; })')],
      ],
    }),
    fnTask('hard', 'Help for a moment', {
      prompt: 'This function works, but it loses its help memory. In one case it even loses both pieces. Repair it: only the result may be left when it returns.',
      headers: M,
      starter: fnProgram(c`// Returns the sums a[0], a[0] + a[1], ... of the doubled numbers, or NULL.
int *sums(const int a[], int size) {
    int *doubled = malloc(size * sizeof(int));
    int *result = malloc(size * sizeof(int));
    if (doubled == NULL || result == NULL) {
        return NULL;
    }
    for (int i = 0; i < size; i++) {
        doubled[i] = a[i] * 2;
        if (doubled[i] < 0) {
            return NULL; // negative numbers are not allowed
        }
        result[i] = doubled[i] + (i > 0 ? result[i - 1] : 0);
    }
    return result;
}`, c`int a[] = {1, 2, 3};
int *r = sums(a, 3);
printf("%d\n", r == NULL ? -1 : r[2]);
free(r);`, M),
      answer: fnProgram(c`// Returns the sums a[0], a[0] + a[1], ... of the doubled numbers, or NULL.
int *sums(const int a[], int size) {
    int *doubled = malloc(size * sizeof(int));
    int *result = malloc(size * sizeof(int));
    if (doubled == NULL || result == NULL) {
        free(doubled);
        free(result);
        return NULL;
    }
    for (int i = 0; i < size; i++) {
        doubled[i] = a[i] * 2;
        if (doubled[i] < 0) {
            free(doubled);
            free(result);
            return NULL; // negative numbers are not allowed
        }
        result[i] = doubled[i] + (i > 0 ? result[i - 1] : 0);
    }
    free(doubled);
    return result;
}`, c`int a[] = {1, 2, 3};
int *r = sums(a, 3);
printf("%d\n", r == NULL ? -1 : r[2]);
free(r);`, M),
      hint: 'There are three ways out. On the two with `NULL`, free both. On the last one, free only `doubled`. Or do without `doubled` altogether.',
      shows: '12',
      again: { swap: [['{1, 2, 3}', '{1, -2, 3}']], shows: '-1' },
      tests: [makes('sums((int[]){5, 5}, 2)', [10, 20])],
    }),
    fnTask('expert', 'Merge two sorted arrays', {
      prompt: 'Both arrays are sorted. Write a function `merge` that returns a new, sorted array with the numbers of both, or `NULL`. Don\'t sort again: always take the smaller one of the two next numbers.',
      headers: M,
      write: c`int *merge(const int a[], int a_size, const int b[], int b_size) {
    int *all = malloc((a_size + b_size) * sizeof(int));
    if (all == NULL) {
        return NULL;
    }
    int i = 0, k = 0;
    while (i < a_size || k < b_size) {
        if (k == b_size || (i < a_size && a[i] <= b[k])) {
            all[i + k] = a[i];
            i++;
        } else {
            all[i + k] = b[k];
            k++;
        }
    }
    return all;
}`,
      main: c`int a[] = {1, 4, 9}, b[] = {2, 3, 10, 11};
int *all = merge(a, 3, b, 4);
if (all == NULL) {
    return 1;
}
for (int i = 0; i < 7; i++) {
    printf("%d ", all[i]);
}
printf("\n");
free(all);`,
      hint: 'Two indexes, one for each array. When one of them is finished, take everything from the other, and be careful not to look past its end.',
      shows: '1 2 3 4 9 10 11',
      tests: [
        makes('merge((int[]){5, 6}, 2, (int[]){1}, 1)', [1, 5, 6]),
        makes('merge((int[]){5}, 1, (int[]){5, 5}, 2)', [5, 5, 5]),
        ['With an empty array', isTrue('({ int a[1] = {3}; int *r = merge(a, 0, a, 1); int ok = r != NULL && r[0] == 3; free(r); ok; })')],
      ],
    }),
    fnTask('expert', 'Turn the grid', {
      prompt: 'A grid with `rows` and `columns` lies in one array: row `r`, column `c` has the index `r * columns + c`. Write a function `turned` that returns a new grid in which rows and columns have changed places, or `NULL`. It has `columns` rows and `rows` columns.',
      headers: M,
      write: c`int *turned(const int grid[], int rows, int columns) {
    int *result = malloc(rows * columns * sizeof(int));
    if (result == NULL) {
        return NULL;
    }
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < columns; c++) {
            result[c * rows + r] = grid[r * columns + c];
        }
    }
    return result;
}`,
      main: c`int grid[] = {1, 2, 3,
              4, 5, 6};
int *t = turned(grid, 2, 3);
if (t == NULL) {
    return 1;
}
for (int r = 0; r < 3; r++) {
    printf("%d %d\n", t[r * 2], t[r * 2 + 1]);
}
free(t);`,
      hint: 'What was in row `r`, column `c` comes to row `c`, column `r`. A row of the new grid has `rows` places, so its index is `c * rows + r`.',
      shows: '1 4\n2 5\n3 6',
      tests: [makes('turned((int[]){7, 8, 9}, 1, 3)', [7, 8, 9]), makes('turned((int[]){1, 2, 3, 4}, 2, 2)', [1, 3, 2, 4])],
    }),
  ],
  questions: [
    mc('Why can\'t a function return its own array `int a[10];`?', ['It is gone when the function ends', 'It is too large', 'Arrays have no address', 'It can'], 0,
      'Memory from `malloc` stays.', { code: fnProgram(c`int *f(void) {
    int a[10] = {5};
    int *p = a;
    return p;
}`, c`int *p = f();
printf("%d\n", *p);`, M), error: 'gone' }),
    mc('A function returns memory from `malloc`. Who calls `free`?', ['Whoever called the function', 'The function itself', 'Nobody', 'Both'], 0,
      'The function must not: its caller still needs it.'),
    mc('What should the function do if `malloc` fails?', ['Return NULL', 'Return 0 bytes', 'Try for ever', 'Return the address anyway'], 0,
      'Then the caller knows.'),
    mc('What is wrong with `printf("%d\\n", range(5, 3)[0]);`?', ['The address is lost, so nobody can free it', 'range needs 3 numbers', '[0] isn\'t allowed there', 'Nothing'], 0,
      'Keep it in a variable first.', { code: fnProgram(range, 'printf("%d\\n", range(5, 3)[0]);', M), error: 'leak' }),
    mc('How does a caller learn the size of the new array?', ['Through a pointer such as int *count, or they know it', 'With sizeof', 'With strlen', 'From free'], 0,
      'The address alone doesn\'t tell.'),
    mc('A function needs help memory only for itself. What must it do?', ['free it before every return', 'Return it too', 'Nothing', 'Set it to 0'], 0,
      'Nobody else knows its address.'),
    mc('Why check the values before calling `malloc`?', ['Then there is nothing to give back if they are wrong', 'malloc needs it', 'It saves a parameter', 'Because of const'], 0,
      'The fewer ways out after `malloc`, the better.'),
    mc('What is a good comment above such a function?', ['Returns new memory (free it), or NULL', 'This is a function', 'Don\'t use', 'Returns int'], 0,
      'The most important thing for the caller.'),
    qShort('`range(5, 3)` makes 3 numbers from 5 on. What is the last one?', '7', '5, 6, 7.', { code: fnProgram(range, c`int *r = range(5, 3);
if (r == NULL) return 1;
printf("%d\n", r[2]);
free(r);`, M), output: '7' }),
  ],
})
