// Arrays: Arrays and functions. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, leaves, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const show = c`void show(const int n[], int size) {
    for (int i = 0; i < size; i++) {
        printf("%d ", n[i]);
    }
    printf("\n");
}`

export default makeTopic({
  id: 'array_functions',
  title: 'Arrays and functions',
  paragraphs: [
    'A function can take a whole array. In the parameter you write empty square brackets, and in the call only the name:',
    fnExample(c`int total(const int n[], int size) {
    int sum = 0;
    for (int i = 0; i < size; i++) {
        sum += n[i];
    }
    return sum;
}`, c`int week[7] = {3, 8, 2, 0, 5, 9, 4};
printf("%d\n", total(week, 7));`),
    'Always pass the **size** as well. Inside a function, C doesn\'t know how long the array is, and `sizeof` doesn\'t work there. The good side: the same function works for arrays of any length.',
    'Because C doesn\'t know the size, nobody can warn you about a wrong index in a function either, not even CodeQuest. So take extra care with `i < size`.',
    'There is one big difference from other parameters. An array is **not copied**. The function works with your own array, so when it changes a value, yours changes:',
    fnExample(c`void clear(int n[], int size) {
    for (int i = 0; i < size; i++) {
        n[i] = 0;
    }
}`, c`int week[3] = {3, 8, 2};
clear(week, 3);
printf("%d %d %d\n", week[0], week[1], week[2]);`),
    'That is practical, and copying large arrays would be slow. But sometimes you want to be sure nothing changes. Put `const` in front of the parameter: then the function can only read, and C gives an error if it tries to write. The function `total` above does that.',
    'A function can\'t return an array. Let it fill one that the caller passes in instead.',
  ],
  sandboxCode: fnProgram(`${show}

${c`void add_to_all(int n[], int size, int extra) {
    for (int i = 0; i < size; i++) {
        n[i] += extra;
    }
}`}`, c`int prices[4] = {10, 25, 5, 40};
show(prices, 4);
add_to_all(prices, 4, 3);
show(prices, 4);`),
  sandboxSnippets: [
    snippet('Any length', fnProgram(show, c`int a[3] = {1, 2, 3};
int b[6] = {9, 8, 7, 6, 5, 4};
show(a, 3);
show(b, 6);
show(b, 2);`)),
    snippet('Fill the caller\'s array', fnProgram(c`void fill_squares(int n[], int size) {
    for (int i = 0; i < size; i++) {
        n[i] = i * i;
    }
}`, c`int squares[6];
fill_squares(squares, 6);
printf("%d %d\n", squares[2], squares[5]);`)),
    snippet('const protects', fnProgram(c`// Shows an error: a const array can't be changed.
int first(const int n[], int size) {
    n[0] = 0;
    return n[0];
}`, c`int a[2] = {5, 6};
printf("%d\n", first(a, 2));`)),
    snippet('sizeof goes wrong', fnProgram(c`// Shows an error: C doesn't know the size here.
int count(int n[]) {
    return sizeof(n) / sizeof(n[0]);
}`, c`int a[5] = {1, 2, 3, 4, 5};
printf("%d\n", count(a));`)),
  ],
  readMore: CPPREF('language/array', 'cppreference: arrays'),
  challenges: [
    fnTask('easy', 'Total', {
      prompt: 'Write a function `total` that takes an array of whole numbers and its size, and returns the sum.',
      write: c`int total(const int n[], int size) {
    int sum = 0;
    for (int i = 0; i < size; i++) {
        sum += n[i];
    }
    return sum;
}`,
      main: c`int coins[4] = {5, 10, 20, 7};
printf("%d\n", total(coins, 4));`,
      hint: 'The parameters are `const int n[], int size`. Loop while `i < size`.',
      shows: '42',
      calls: [['total([1, 2, 3], 3)', 6], ['total([-5], 1)', -5], ['total([], 0)', 0]],
    }),
    fnTask('easy', 'Call it right', {
      prompt: 'The function is fine, but the call gives an error. Fix the call, so it counts the zeros in the whole array.',
      starter: fnProgram(c`int count_zeros(const int n[], int size) {
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (n[i] == 0) {
            count++;
        }
    }
    return count;
}`, c`int rain[5] = {0, 4, 0, 0, 12};
printf("%d\n", count_zeros(rain[5]));`),
      answer: fnProgram(c`int count_zeros(const int n[], int size) {
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (n[i] == 0) {
            count++;
        }
    }
    return count;
}`, c`int rain[5] = {0, 4, 0, 0, 12};
printf("%d\n", count_zeros(rain, 5));`),
      hint: 'In a call, an array goes without square brackets, and the size is a second value: `count_zeros(rain, 5)`.',
      shows: '3',
      again: { swap: [['{0, 4, 0, 0, 12}', '{1, 2, 3, 4, 0}']], shows: '1' },
    }),
    fnTask('easy', 'Set them all', {
      prompt: 'Write a function `fill` that takes an array, its size and a value, and gives every place that value.',
      above: show,
      write: c`void fill(int n[], int size, int value) {
    for (int i = 0; i < size; i++) {
        n[i] = value;
    }
}`,
      main: c`int lives[4];
fill(lives, 4, 3);
show(lives, 4);`,
      hint: 'No `const` here, because the function changes the array. It returns nothing: `void`.',
      shows: '3 3 3 3',
      tests: [leaves([1, 2, 3], 'fill(a, 3, 9)', [9, 9, 9]), leaves([5, 6, 7, 8], 'fill(a, 2, 0)', [0, 0, 7, 8])],
    }),
    fnTask('medium', 'Largest', {
      prompt: 'Write a function `largest` that returns the largest value of an array. There is always at least one value.',
      write: c`int largest(const int n[], int size) {
    int best = n[0];
    for (int i = 1; i < size; i++) {
        if (n[i] > best) {
            best = n[i];
        }
    }
    return best;
}`,
      main: c`int depth[5] = {3, 11, 8, 14, 2};
printf("%d\n", largest(depth, 5));`,
      hint: 'Start with `n[0]`, and return the best one after the loop.',
      shows: '14',
      calls: [['largest([-7, -3, -9], 3)', -3], ['largest([6], 1)', 6], ['largest([1, 2, 9], 3)', 9]],
    }),
    fnTask('medium', 'Where is it?', {
      prompt: 'Write a function `index_of` that takes an array, its size and a wanted value. It returns the index of the first match, or -1.',
      write: c`int index_of(const int n[], int size, int wanted) {
    for (int i = 0; i < size; i++) {
        if (n[i] == wanted) {
            return i;
        }
    }
    return -1;
}`,
      main: c`int rooms[4] = {101, 104, 207, 310};
printf("%d\n", index_of(rooms, 4, 207));`,
      hint: 'In a function you can `return i;` right away. `return -1;` comes after the loop.',
      shows: '2',
      calls: [['index_of([5, 8, 5], 3, 5)', 0], ['index_of([5, 8, 5], 3, 6)', -1], ['index_of([5, 8, 9], 3, 9)', 2], ['index_of([1, 2], 2, 77777)', -1]],
    }),
    fnTask('medium', 'Average', {
      prompt: 'Write a function `average` that takes an array of `double` values and its size, and returns the average. For size 0 it returns 0.',
      write: c`double average(const double n[], int size) {
    if (size == 0) {
        return 0;
    }
    double sum = 0;
    for (int i = 0; i < size; i++) {
        sum += n[i];
    }
    return sum / size;
}`,
      main: c`double times[3] = {12.5, 11.9, 12.8};
printf("%.2f\n", average(times, 3));`,
      hint: 'Return 0 first when `size` is 0, so you never divide by it.',
      shows: '12.40',
      calls: [['average(d[1.5, 2.5], 2)', 2], ['average(d[4.25], 1)', 4.25], ['average(d[], 0)', 0]],
    }),
    fnTask('hard', 'Copy it', {
      prompt: 'Write a function `copy` that takes two arrays, `from` and `to`, and the number of values to copy. Afterwards, `to` has the same values. Make sure that `from` can\'t change.',
      above: show,
      write: c`void copy(const int from[], int to[], int size) {
    for (int i = 0; i < size; i++) {
        to[i] = from[i];
    }
}`,
      main: c`int a[3] = {6, 2, 8};
int b[3] = {0};
copy(a, b, 3);
a[0] = 100;
show(b, 3);`,
      hint: 'The parameters are `const int from[], int to[], int size`.',
      shows: '6 2 8',
      again: { swap: [['{6, 2, 8}', '{1, 0, 1}']], shows: '1 0 1' },
      tests: [leaves([0, 0, 0], 'copy((int[]){7, 8}, a, 2)', [7, 8, 0]), ['from is const', matches('const\\s+int\\s+from')]],
    }),
    fnTask('hard', 'The same?', {
      prompt: 'Write a function `same` that takes two arrays and one size, and returns whether all their values are the same.',
      headers: ['stdbool.h'],
      write: c`bool same(const int a[], const int b[], int size) {
    for (int i = 0; i < size; i++) {
        if (a[i] != b[i]) {
            return false;
        }
    }
    return true;
}`,
      main: c`int code[4] = {4, 0, 9, 1};
int typed[4] = {4, 0, 9, 7};
printf("%s\n", same(code, typed, 4) ? "Open" : "Wrong code");`,
      hint: 'Return `false` at the first pair that differs, and `true` after the loop.',
      shows: 'Wrong code',
      calls: [['same([1, 2, 3], [1, 2, 3], 3)', true], ['same([1, 2, 3], [0, 2, 3], 3)', false], ['same([1, 2, 3], [1, 2, 4], 2)', true]],
    }),
    fnTask('expert', 'Keep the best', {
      prompt: 'Write a function `keep_above` that takes an array, its size and a limit. It moves all values above the limit to the front, in the same order, and returns how many there are.',
      above: show,
      write: c`int keep_above(int n[], int size, int limit) {
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (n[i] > limit) {
            n[count] = n[i];
            count++;
        }
    }
    return count;
}`,
      main: c`int scores[6] = {40, 85, 12, 90, 50, 61};
int left = keep_above(scores, 6, 50);
show(scores, left);`,
      hint: 'You don\'t need a second array. `count` is the next place to write to, and it is never ahead of `i`.',
      shows: '85 90 61',
      calls: [['keep_above([1, 2, 3], 3, 5)', 0], ['keep_above([7, 8, 9], 3, 5)', 3]],
      tests: [leaves([9, 1, 8, 2, 7], 'keep_above(a, 5, 5)', [9, 8, 7])],
    }),
    fnTask('expert', 'Running totals', {
      prompt: 'Write a function `running_totals` that replaces each value by the sum of all values up to and including it: 1 2 3 4 becomes 1 3 6 10. Then write `sum_between`, which takes such an array of totals and two indexes, and returns the sum of the original values from the first to the last index, without a loop.',
      above: show,
      write: c`void running_totals(int n[], int size) {
    for (int i = 1; i < size; i++) {
        n[i] += n[i - 1];
    }
}

int sum_between(const int totals[], int first, int last) {
    if (first == 0) {
        return totals[last];
    }
    return totals[last] - totals[first - 1];
}`,
      main: c`int n[5] = {3, 1, 4, 1, 5};
running_totals(n, 5);
show(n, 5);
printf("%d\n", sum_between(n, 1, 3));`,
      hint: 'For the first: `n[i] += n[i - 1];` from index 1. For the second: `totals[last] - totals[first - 1]`, but watch out when `first` is 0.',
      shows: '3 4 8 9 14\n6',
      calls: [['sum_between([3, 4, 8, 9, 14], 0, 4)', 14], ['sum_between([3, 4, 8, 9, 14], 0, 0)', 3], ['sum_between([3, 4, 8, 9, 14], 4, 4)', 5]],
      tests: [leaves([1, 2, 3, 4], 'running_totals(a, 4)', [1, 3, 6, 10]), leaves([5], 'running_totals(a, 1)', [5])],
    }),
  ],
  questions: [
    mc('Which parameter takes an array of whole numbers?', ['int n[]', 'int n', 'array n', 'int[] n'], 0,
      'The empty square brackets say that it is an array.'),
    mc('How do you pass the array `week` with 7 values?', ['total(week, 7)', 'total(week[7], 7)', 'total(week[], 7)', 'total(int week[], 7)'], 0,
      'Only its name, and the size.', fnGives('7', c`int total(const int n[], int size) {
    int sum = 0;
    for (int i = 0; i < size; i++) {
        sum += n[i];
    }
    return sum;
}`, c`int week[7] = {1, 1, 1, 1, 1, 1, 1};
printf("%d\n", total(week, 7));`)),
    mc('Why do you pass the size as well?', ['The function can\'t find it out itself', 'To make it faster', 'It is only for looks', 'C counts it wrong'], 0,
      '`sizeof` doesn\'t work for an array parameter.', fnFails('sizeof on array function parameter', c`int size_of(int n[]) {
    return sizeof(n) / sizeof(n[0]);
}`, c`int a[3] = {1, 2, 3};
printf("%d\n", size_of(a));`)),
    mc('What does this show?\n\n```\nvoid change(int n[]) {\n    n[0] = 9;\n}\n\nint main(void) {\n    int a[2] = {1, 2};\n    change(a);\n    printf("%d\\n", a[0]);\n    return 0;\n}\n```', ['9', '1', '2', 'An error'], 0,
      'An array isn\'t copied. The function works with your own.', fnGives('9', c`void change(int n[]) {
    n[0] = 9;
}`, c`int a[2] = {1, 2};
change(a);
printf("%d\n", a[0]);`)),
    mc('And for a single `int` parameter?', ['It is copied, so yours stays the same', 'It changes too', 'It is an error', 'It becomes 0'], 0,
      'Only arrays work differently.', fnGives('1', c`void change(int n) {
    n = 9;
}`, c`int a = 1;
change(a);
printf("%d\n", a);`)),
    mc('What does `const` do in `const int n[]`?', ['The function can\'t change the array', 'The array has a fixed size', 'All values are the same', 'The array is copied'], 0,
      'C gives an error if the function tries to write.', fnFails('read-only', c`void change(const int n[]) {
    n[0] = 9;
}`, c`int a[2] = {1, 2};
change(a);`)),
    mc('How does a function "return" a whole array?', ['It fills an array that the caller passes in', 'return n[];', 'return n, size;', 'With printf'], 0,
      'A function can\'t return an array itself.'),
    mc('Which function should have `const` for its array?', ['One that finds the largest value', 'One that sorts', 'One that sets everything to 0', 'One that swaps two values'], 0,
      'It only reads.'),
    qShort('Fill in the missing word, so `show` can\'t change the array: `void show(… int n[], int size)`', 'const', 'It protects the caller\'s array.'),
  ],
})
