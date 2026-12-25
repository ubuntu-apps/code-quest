// Pointers: Pointers to functions. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, leaves, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const apply = c`void apply(int *n, int size, int (*change)(int)) {
    for (int i = 0; i < size; i++) {
        n[i] = change(n[i]);
    }
}`
const twice = c`int twice(int n) {
    return n * 2;
}`
const square = c`int square(int n) {
    return n * n;
}`
const bySize = c`int by_size(const void *a, const void *b) {
    const int *x = a;
    const int *y = b;
    return (*x > *y) - (*x < *y);
}`

export default makeTopic({
  id: 'function_pointers',
  title: 'Pointers to functions',
  paragraphs: [
    'A function lives somewhere in memory too, so it has an address. A pointer can hold it, and then you can call the function **through** the pointer:',
    fnExample(`${twice}\n\n${square}`, c`int (*change)(int) = twice;
printf("%d\n", change(5));
change = square;
printf("%d\n", change(5));`),
    'The type looks strange. Read `int (*change)(int)` from the name: `change` is a pointer, to a function that takes an `int`, and returns an `int`. The brackets around `*change` are needed.',
    'The name of a function **without** round brackets is its address: `twice`. With them, `twice(5)`, you call it.',
    'This becomes useful with parameters. `apply` goes through an array, and the caller decides what happens to each value:',
    fnExample(`${twice}\n\n${apply}`, c`int n[3] = {1, 2, 3};
apply(n, 3, twice);
printf("%d %d %d\n", n[0], n[1], n[2]);`),
    'C has a ready function that works like this: `qsort` from `<stdlib.h>` sorts any array. You give it the array, the number of values, the size of one value, and a function that compares two of them:',
    fnExample(bySize, c`int n[4] = {30, 4, 18, 7};
qsort(n, 4, sizeof(n[0]), by_size);
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`, ['stdlib.h']),
    'The function returns a number below 0 if the first one comes first, above 0 if the second one does, and 0 if they are equal. That is what `(*x > *y) - (*x < *y)` gives.',
    'And `const void *`? `qsort` must work for every type, so it passes on addresses without saying what is there. You know it, so you put them into pointers of the right type.',
  ],
  sandboxCode: fnProgram(c`int add(int a, int b) { return a + b; }
int subtract(int a, int b) { return a - b; }
int multiply(int a, int b) { return a * b; }`, c`int (*work[3])(int, int) = {add, subtract, multiply};
const char *names[3] = {"add", "subtract", "multiply"};

for (int i = 0; i < 3; i++) {
    printf("%s: %d\n", names[i], work[i](7, 3));
}`),
  sandboxSnippets: [
    snippet('Which ones?', fnProgram(c`int is_even(int n) {
    return n % 2 == 0;
}

int is_large(int n) {
    return n > 10;
}

int count_if(const int *n, int size, int (*test)(int)) {
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (test(n[i])) {
            count++;
        }
    }
    return count;
}`, c`int n[5] = {4, 11, 20, 7, 32};
printf("even: %d\n", count_if(n, 5, is_even));
printf("large: %d\n", count_if(n, 5, is_large));`)),
    snippet('Largest first', fnProgram(c`int large_first(const void *a, const void *b) {
    const int *x = a;
    const int *y = b;
    return (*x < *y) - (*x > *y);
}`, c`int n[4] = {30, 4, 18, 7};
qsort(n, 4, sizeof(n[0]), large_first);
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`, ['stdlib.h'])),
    snippet('Sort words', fnProgram(c`// Each value is a pointer, so a and b are pointers to pointers
int by_name(const void *a, const void *b) {
    const char *const *x = a;
    const char *const *y = b;
    return strcmp(*x, *y);
}`, c`const char *words[3] = {"pear", "fig", "apple"};
qsort(words, 3, sizeof(words[0]), by_name);
printf("%s %s %s\n", words[0], words[1], words[2]);`, ['stdlib.h', 'string.h'])),
    snippet('With brackets', fnProgram(`// Shows an error: twice(2) is a number, not a function.\n${twice}\n\n${apply}`, c`int n[2] = {1, 2};
apply(n, 2, twice(2));
printf("%d %d\n", n[0], n[1]);`)),
  ],
  readMore: CPPREF('algorithm/qsort', 'cppreference: qsort'),
  challenges: [
    fnTask('easy', 'Call it through a pointer', {
      prompt: '`f` points at a function. Call it through `f` with the number 6, and show the result.',
      starter: fnProgram(`${twice}\n\n${square}`, c`int (*f)(int) = square;
// Your line here`),
      answer: fnProgram(`${twice}\n\n${square}`, c`int (*f)(int) = square;
printf("%d\n", f(6));`),
      hint: 'You use it like any function: `f(6)`.',
      shows: '36',
      again: { swap: [['= square;', '= twice;']], shows: '12' },
    }),
    fnTask('easy', 'Make the pointer', {
      prompt: 'Make a pointer `f` that points at the function `half`. The program then calls it.',
      starter: fnProgram(c`int half(int n) {
    return n / 2;
}`, c`// Make the pointer here

printf("%d\n", f(50));`),
      answer: fnProgram(c`int half(int n) {
    return n / 2;
}`, c`int (*f)(int) = half;
printf("%d\n", f(50));`),
      hint: '`int (*f)(int) = half;`: the return type, the name with a star in brackets, and the type of the parameter.',
      shows: '25',
      again: { swap: [['f(50)', 'f(9)']], shows: '4' },
    }),
    fnTask('easy', 'Pass a function', {
      prompt: '`apply` changes every value of an array with a function. Call it so that each value is squared.',
      starter: fnProgram(`${twice}\n\n${square}\n\n${apply}`, c`int n[4] = {1, 2, 3, 4};
// Your call here
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`),
      answer: fnProgram(`${twice}\n\n${square}\n\n${apply}`, c`int n[4] = {1, 2, 3, 4};
apply(n, 4, square);
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`),
      hint: '`apply(n, 4, square);`, without brackets after `square`.',
      shows: '1 4 9 16',
      again: { swap: [['1, 2, 3, 4}', '-5, 0, 6, 1}']], shows: '25 0 36 1' },
    }),
    fnTask('medium', 'Your own apply', {
      prompt: 'Write the function `apply` yourself. It takes an array, its size and a pointer `change` to a function from `int` to `int`. Every value is replaced by what that function gives for it.',
      above: `${twice}\n\n${square}`,
      write: apply,
      main: c`int n[3] = {3, 4, 5};
apply(n, 3, square);
apply(n, 3, twice);
printf("%d %d %d\n", n[0], n[1], n[2]);`,
      hint: 'The third parameter is `int (*change)(int)`. In the loop: `n[i] = change(n[i]);`',
      shows: '18 32 50',
      tests: [leaves([1, -2, 3], 'apply(a, 3, twice)', [2, -4, 6]), leaves([5, 5], 'apply(a, 1, square)', [25, 5])],
    }),
    fnTask('medium', 'Count what fits', {
      prompt: 'Write a function `count_if` that takes an array, its size and a pointer `test` to a function. It returns for how many values that function gives `true`.',
      headers: ['stdbool.h'],
      above: c`bool is_even(int n) {
    return n % 2 == 0;
}

bool is_negative(int n) {
    return n < 0;
}`,
      write: c`int count_if(const int *n, int size, bool (*test)(int)) {
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (test(n[i])) {
            count++;
        }
    }
    return count;
}`,
      main: c`int n[6] = {4, -3, 8, 0, -6, 5};
printf("%d even\n", count_if(n, 6, is_even));
printf("%d negative\n", count_if(n, 6, is_negative));`,
      hint: 'The third parameter is `bool (*test)(int)`. Use it in an `if`: `if (test(n[i]))`.',
      shows: '4 even\n2 negative',
      calls: [['count_if([1, 3], 2, is_even)', 0], ['count_if([-1, -3], 2, is_negative)', 2], ['count_if([2], 0, is_even)', 0]],
    }),
    fnTask('medium', 'Sort from large to small', {
      prompt: 'This sorts from small to large. Change the function, so that the **largest** value comes first. Give it the name `large_first`, also in the call.',
      headers: ['stdlib.h'],
      starter: fnProgram(bySize, c`int n[5] = {8, 42, 15, 4, 23};
qsort(n, 5, sizeof(n[0]), by_size);
for (int i = 0; i < 5; i++) {
    printf("%d ", n[i]);
}
printf("\n");`, ['stdlib.h']),
      answer: fnProgram(bySize.replace('by_size', 'large_first').replace('(*x > *y) - (*x < *y)', '(*x < *y) - (*x > *y)'), c`int n[5] = {8, 42, 15, 4, 23};
qsort(n, 5, sizeof(n[0]), large_first);
for (int i = 0; i < 5; i++) {
    printf("%d ", n[i]);
}
printf("\n");`, ['stdlib.h']),
      hint: 'Swap `>` and `<` in the last line of the function.',
      shows: '42 23 15 8 4',
      again: { swap: [['8, 42, 15, 4, 23', '1, 2, 2, 3, 0']], shows: '3 2 2 1 0' },
      tests: [['Has a function large_first', matches('int\\s+large_first\\s*\\(')]],
    }),
    fnTask('hard', 'A small calculator', {
      prompt: 'Write a function `choose` that takes one of the signs `+`, `-` or `*`, and returns a pointer to the right function, or `NULL` for any other sign. The type `Work` is ready: `typedef` gives the long type a short name.',
      above: c`typedef int (*Work)(int, int);

int add(int a, int b) { return a + b; }
int subtract(int a, int b) { return a - b; }
int multiply(int a, int b) { return a * b; }`,
      write: c`Work choose(char sign) {
    switch (sign) {
        case '+': return add;
        case '-': return subtract;
        case '*': return multiply;
        default: return NULL;
    }
}`,
      main: c`int a = 0, b = 0;
char sign = '?';
while (scanf("%d %c %d", &a, &sign, &b) == 3) {
    Work work = choose(sign);
    if (work == NULL) {
        printf("Unknown sign\n");
    } else {
        printf("%d\n", work(a, b));
    }
}`,
      hint: 'The first line is `Work choose(char sign) {`. Return the names of the functions, without brackets: `return add;`',
      input: '6 + 7\n6 * 7\n6 ? 7\n',
      shows: '13\n42\nUnknown sign',
      again: { input: '1 - 9\n', shows: '-8' },
    }),
    fnTask('hard', 'The best one', {
      prompt: 'Write a function `best` that finds the best value of an array. A function `better(a, b)` decides whether `a` is better than `b`. With equal ones, the first counts. There is always at least one value.',
      headers: ['stdbool.h', 'stdlib.h'],
      above: c`bool larger(int a, int b) {
    return a > b;
}

bool nearer_to_zero(int a, int b) {
    return abs(a) < abs(b);
}`,
      write: c`int best(const int *n, int size, bool (*better)(int, int)) {
    int winner = n[0];
    for (int i = 1; i < size; i++) {
        if (better(n[i], winner)) {
            winner = n[i];
        }
    }
    return winner;
}`,
      main: c`int n[5] = {-20, 14, -3, 9, 31};
printf("%d\n", best(n, 5, larger));
printf("%d\n", best(n, 5, nearer_to_zero));`,
      hint: 'The parameter is `bool (*better)(int, int)`. Start with the first value, and take the next one when `better(n[i], winner)` is true.',
      shows: '31\n-3',
      calls: [['best([5], 1, larger)', 5], ['best([-4, 4], 2, nearer_to_zero)', -4], ['best([1, 2, 9], 3, larger)', 9]],
    }),
    fnTask('expert', 'Shortest first', {
      prompt: 'Write a function `by_length` for `qsort`, which sorts words by their length. Words of equal length are in alphabetical order. Each value of the array is a pointer to a text, so `a` and `b` are pointers to such pointers.',
      headers: ['stdlib.h', 'string.h'],
      write: c`int by_length(const void *a, const void *b) {
    const char *const *x = a;
    const char *const *y = b;
    int first = strlen(*x), second = strlen(*y);
    if (first != second) {
        return first - second;
    }
    return strcmp(*x, *y);
}`,
      main: c`const char *words[6] = {"plum", "fig", "banana", "pear", "date", "kiwi"};
qsort(words, 6, sizeof(words[0]), by_length);
for (int i = 0; i < 6; i++) {
    printf("%s ", words[i]);
}
printf("\n");`,
      hint: 'Begin with `const char *const *x = a;`. Then `*x` is the word. If the lengths are different, return their difference, otherwise what `strcmp` gives.',
      shows: 'fig date kiwi pear plum banana',
      again: { swap: [['"banana"', '"a"']], shows: 'a fig date kiwi pear plum' },
    }),
    fnTask('expert', 'Keep on going', {
      prompt: 'Write a function `repeat_until` that begins with the number `start` and changes it again and again with the function `next`, until the function `done` gives `true`. It returns how many times it changed the number, but stops after `most` times at the latest.',
      headers: ['stdbool.h'],
      above: c`int collatz(int n) {
    return n % 2 == 0 ? n / 2 : 3 * n + 1;
}

int half(int n) {
    return n / 2;
}

bool is_one(int n) {
    return n == 1;
}

bool never(int n) {
    return false;
}`,
      write: c`int repeat_until(int start, int (*next)(int), bool (*done)(int), int most) {
    int count = 0;
    while (count < most && !done(start)) {
        start = next(start);
        count++;
    }
    return count;
}`,
      main: c`printf("%d\n", repeat_until(6, collatz, is_one, 1000));
printf("%d\n", repeat_until(64, half, is_one, 1000));
printf("%d\n", repeat_until(5, collatz, never, 20));`,
      hint: 'Two of the parameters are functions: `int (*next)(int)` and `bool (*done)(int)`. Check `done` before you change the number.',
      shows: '8\n6\n20',
      calls: [['repeat_until(1, collatz, is_one, 50)', 0], ['repeat_until(27, collatz, is_one, 1000)', 111], ['repeat_until(8, half, is_one, 2)', 2]],
    }),
  ],
  questions: [
    mc('What does `int (*f)(int)` make?', ['A pointer to a function', 'A function that returns a pointer', 'A pointer to an int', 'A call of f'], 0,
      'The function takes an `int` and returns an `int`.'),
    mc('What is the difference between `twice` and `twice(5)`?', ['The address of the function, and a call', 'Nothing', 'A call, and the address', 'The second one is an error'], 0,
      'Round brackets call the function.'),
    mc('Which call is right for `apply(int *n, int size, int (*change)(int))`?', ['apply(n, 3, twice);', 'apply(n, 3, twice());', 'apply(n, 3, twice(n));', 'apply(n, 3, "twice");'], 0,
      'Pass the function itself, without brackets.', fnGives('2 4 6', `${twice}\n\n${apply}`, c`int n[3] = {1, 2, 3};
apply(n, 3, twice);
printf("%d %d %d\n", n[0], n[1], n[2]);`)),
    mc('`f` points at a function that takes two numbers. What do you write to call it?', ['f(3, 4)', 'f', '&f(3, 4)', 'call f(3, 4)'], 0,
      'Just like any other function.'),
    mc('What happens with `int (*f)(int) = add;`, when `add` takes two numbers?', ['An error: the function doesn\'t fit', 'The second number is 0', 'It works', 'f is NULL'], 0,
      'The parameters must be the same.', fnFails('incompatible function pointer', 'int add(int a, int b) { return a + b; }', c`int (*f)(int) = add;
printf("%d\n", f(1));`)),
    mc('What does a comparing function for `qsort` return, if the first value should come first?', ['A number below 0', 'A number above 0', '0', 'true'], 0,
      'The same as with `strcmp`.'),
    mc('Why does `qsort` need `sizeof(n[0])`?', ['It works for every type, so it must know how far to step', 'To count the values', 'To know the largest value', 'For the end mark'], 0,
      'An `int` has 4 bytes, and a `double` has 8.'),
    mc('What does this show?\n\n```\nint (*f)(int) = twice;\nprintf("%d\\n", f(f(3)));\n```', ['12', '6', '9', '3'], 0,
      'Twice 3 is 6, and twice 6 is 12.', fnGives('12', twice, c`int (*f)(int) = twice;
printf("%d\n", f(f(3)));`)),
    qShort('Which function from `<stdlib.h>` sorts any array?', 'qsort', 'You give it a function that compares two values.'),
  ],
})
