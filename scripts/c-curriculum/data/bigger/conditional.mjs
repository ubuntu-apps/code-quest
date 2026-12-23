// Bigger programs: Code that is only sometimes there. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const log = c`#define DEBUG

#ifdef DEBUG
#define LOG(...) printf(__VA_ARGS__)
#else
#define LOG(...)
#endif`

export default makeTopic({
  id: 'conditional_code',
  title: 'Code that is only sometimes there',
  paragraphs: [
    'All lines with a `#` at the beginning are read **before** the compiler starts, by the *preprocessor*. It can also leave out lines, as if they had never been written:',
    fnExample('#define DEBUG', c`int total = 4 * 5;
#ifdef DEBUG
printf("total is %d\n", total);
#endif
printf("Done\n");`),
    '`#ifdef DEBUG` means "if `DEBUG` was defined". Take the first line away, and the program shows only `Done`. In this way, a program can have extra messages for you that no user ever sees.\n\n```text\n#ifdef X     if X was defined\n#ifndef X    if X was not defined\n#if N > 3    if this is true\n#else        otherwise\n#endif       the end of it\n```',
    'Isn\'t that the same as `if`? No. An `if` decides while the program runs. An `#if` decides before it is even compiled. The other lines aren\'t in the finished program at all, so they cost nothing. But that means `#if` knows only names from `#define`, and no variables.',
    'Big programs use this to run on Windows as well as on a Mac: for each system there is a name that is defined only there.',
    'It is also useful for a value that can be set, but doesn\'t have to be: `#ifndef SIZE`, `#define SIZE 10`, `#endif`. If somebody has already chosen a size, theirs stays.',
    'Too much of this makes code hard to read. Use it for a few big switches, not for small things.',
  ],
  sandboxCode: fnProgram(log, c`int sum = 0;
for (int i = 1; i <= 4; i++) {
    sum += i;
    LOG("i is %d, sum is %d\n", i, sum);
}
printf("%d\n", sum);`),
  sandboxSnippets: [
    snippet('#if and #else', fnProgram('#define LEVEL 2', c`#if LEVEL >= 3
printf("Hard\n");
#elif LEVEL == 2
printf("Medium\n");
#else
printf("Easy\n");
#endif`)),
    snippet('Where am I?', fnProgram('', c`printf("This is line %d\n", __LINE__);
printf("This is line %d\n", __LINE__);`).replace('\n\n\n\n', '\n\n')),
    snippet('Not defined', fnProgram(c`// Shows an error: SPEED only exists with FAST.
#ifdef FAST
#define SPEED 10
#endif`, c`printf("%d\n", SPEED);`)),
  ],
  readMore: CPPREF('preprocessor/conditional', 'cppreference: #if and #ifdef'),
  challenges: [
    fnTask('easy', 'Switch it on', {
      prompt: 'The extra message isn\'t shown. Don\'t change `main`, just switch it on at the top.',
      starter: fnProgram('// Switch DEBUG on here', c`int coins = 7;
#ifdef DEBUG
printf("coins: %d\n", coins);
#endif
printf("Ready\n");`),
      answer: fnProgram('#define DEBUG', c`int coins = 7;
#ifdef DEBUG
printf("coins: %d\n", coins);
#endif
printf("Ready\n");`),
      hint: '`#define DEBUG`: it needs no value.',
      shows: 'coins: 7\nReady',
      again: { swap: [['coins = 7', 'coins = 0']], shows: 'coins: 0\nReady' },
      tests: [['main still asks for DEBUG', matches('#\\s*ifdef\\s+DEBUG')]],
    }),
    fnTask('easy', 'Only for you', {
      prompt: 'Users shouldn\'t see the line with `check:`. Put `#ifdef DEBUG` and `#endif` around it. The check then defines `DEBUG`.',
      starter: fnProgram('// Settings', c`int a = 3, b = 4;
printf("check: %d and %d\n", a, b);
printf("%d\n", a * b);`),
      answer: fnProgram('// Settings', c`int a = 3, b = 4;
#ifdef DEBUG
printf("check: %d and %d\n", a, b);
#endif
printf("%d\n", a * b);`),
      hint: 'One line above it, and one below. They need no semicolon.',
      shows: '12',
      again: [{ swap: [['// Settings', '#define DEBUG']], shows: 'check: 3 and 4\n12' }, { swap: [['a = 3', 'a = 5']], shows: '20' }],
    }),
    fnTask('easy', 'Two languages', {
      prompt: 'If `GERMAN` is defined, the program should show `Hallo`, otherwise `Hello`. Use `#ifdef` and `#else`.',
      starter: fnProgram('// Settings', c`printf("Hello\n");`),
      answer: fnProgram('// Settings', c`#ifdef GERMAN
printf("Hallo\n");
#else
printf("Hello\n");
#endif`),
      hint: 'Four lines are added: `#ifdef GERMAN`, the German line, `#else`, and at the end `#endif`.',
      shows: 'Hello',
      again: { swap: [['// Settings', '#define GERMAN']], shows: 'Hallo' },
    }),
    fnTask('medium', 'A size that can be set', {
      prompt: '`SIZE` should be 4, but only if nobody has chosen another size before. Use `#ifndef`.',
      starter: fnProgram(c`// Your own size
#define SIZE 4`, c`for (int i = 0; i < SIZE; i++) {
    printf("*");
}
printf("\n");`),
      answer: fnProgram(c`// Your own size
#ifndef SIZE
#define SIZE 4
#endif`, c`for (int i = 0; i < SIZE; i++) {
    printf("*");
}
printf("\n");`),
      hint: '`#ifndef SIZE` means "if there is no `SIZE` yet". It also needs its `#endif`.',
      shows: '****',
      again: { swap: [['// Your own size', '#define SIZE 7']], shows: '*******' },
      tests: [['Uses #ifndef', matches('#\\s*ifndef\\s+SIZE|#\\s*if\\s+!\\s*defined')]],
    }),
    fnTask('medium', 'Three levels', {
      prompt: 'The number of lives depends on `LEVEL`: with 1 there are 5, with 2 there are 3, and with everything above that there is 1. Define `LIVES` with `#if`, `#elif` and `#else`.',
      starter: fnProgram(c`#define LEVEL 2

// Define LIVES here`, c`printf("%d lives\n", LIVES);`),
      answer: fnProgram(c`#define LEVEL 2

#if LEVEL == 1
#define LIVES 5
#elif LEVEL == 2
#define LIVES 3
#else
#define LIVES 1
#endif`, c`printf("%d lives\n", LIVES);`),
      hint: '`#if LEVEL == 1`, then the first `#define LIVES …`, then `#elif LEVEL == 2`, and so on.',
      shows: '3 lives',
      again: [{ swap: [['LEVEL 2', 'LEVEL 1']], shows: '5 lives' }, { swap: [['LEVEL 2', 'LEVEL 6']], shows: '1 lives' }],
    }),
    fnTask('medium', 'A quiet LOG', {
      prompt: 'Complete `LOG`: with `DEBUG`, it does the same as `printf`. Without it, `LOG(…)` is nothing at all. `...` stands for any number of parameters, and `__VA_ARGS__` puts them in again.',
      starter: fnProgram(c`// Settings

#ifdef DEBUG
#define LOG(...) printf(__VA_ARGS__)
#endif`, c`int n = 3;
LOG("n is %d\n", n);
LOG("starting\n");
printf("%d\n", n + 1);`),
      answer: fnProgram(c`// Settings

#ifdef DEBUG
#define LOG(...) printf(__VA_ARGS__)
#else
#define LOG(...)
#endif`, c`int n = 3;
LOG("n is %d\n", n);
LOG("starting\n");
printf("%d\n", n + 1);`),
      hint: 'After `#else`, define `LOG(...)` with nothing behind it.',
      shows: '4',
      again: [{ swap: [['// Settings', '#define DEBUG']], shows: 'n is 3\nstarting\n4' }, { swap: [['n = 3', 'n = 9']], shows: '10' }],
    }),
    fnTask('hard', 'Say where', {
      prompt: 'Write a macro `HERE` that shows in which function it stands, such as `in main`. `__func__` is always the name of the current function, as a text. Without `DEBUG`, `HERE` does nothing.',
      starter: fnProgram(c`#define DEBUG
// Define HERE here

void load(void) {
    HERE;
    printf("loading\n");
}`, c`HERE;
load();
HERE;`),
      answer: fnProgram(c`#define DEBUG
#ifdef DEBUG
#define HERE printf("in %s\n", __func__)
#else
#define HERE
#endif

void load(void) {
    HERE;
    printf("loading\n");
}`, c`HERE;
load();
HERE;`),
      hint: '`#define HERE printf("in %s\\n", __func__)`. The name is found where `HERE` is **used**. A function couldn\'t do that: it would always show its own name.',
      shows: 'in main\nin load\nloading\nin main',
      again: [{ swap: [['#define DEBUG', '']], shows: 'loading' }, { swap: [['"loading\\n"', '"reading\\n"']], shows: 'in main\nin load\nreading\nin main' }],
    }),
    fnTask('hard', 'Stop the wrong settings', {
      prompt: 'With a wrong setting, a program shouldn\'t even compile. `#error` does that. Here it stands without a condition. Let it work only if `PLAYERS` is below 2 or above 4.',
      starter: fnProgram(c`#define PLAYERS 3

#error "2 to 4 players, please"`, c`printf("%d players\n", PLAYERS);`),
      answer: fnProgram(c`#define PLAYERS 3

#if PLAYERS < 2 || PLAYERS > 4
#error "2 to 4 players, please"
#endif`, c`printf("%d players\n", PLAYERS);`),
      hint: '`#if PLAYERS < 2 || PLAYERS > 4`, and an `#endif`.',
      shows: '3 players',
      again: [{ swap: [['PLAYERS 3', 'PLAYERS 2']], shows: '2 players' }, { swap: [['PLAYERS 3', 'PLAYERS 4']], shows: '4 players' }],
      tests: [['Checks both ends', matches('#\\s*if[^\\n]*<[^\\n]*>|#\\s*if[^\\n]*>[^\\n]*<|#\\s*if[\\s\\S]*#\\s*(?:el)?if')], ['#error is still there', matches('#\\s*error')]],
    }),
    fnTask('expert', 'Two ways to sort', {
      prompt: 'With `DESCENDING`, `sort` should go from large to small, otherwise from small to large. Define one macro, `WRONG(a, b)`, in two ways. It is true if `a` may not stand before `b`. Then `sort` needs only one `if`.',
      above: '',
      starter: fnProgram(c`// Settings

// Define WRONG(a, b) here

void sort(int a[], int size) {
    for (int end = size - 1; end > 0; end--) {
        for (int i = 0; i < end; i++) {
            // Swap a[i] and a[i + 1] if they are in the wrong order

        }
    }
}`, c`int n[] = {5, 2, 8, 1};
sort(n, 4);
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`),
      answer: fnProgram(c`// Settings

#ifdef DESCENDING
#define WRONG(a, b) ((a) < (b))
#else
#define WRONG(a, b) ((a) > (b))
#endif

void sort(int a[], int size) {
    for (int end = size - 1; end > 0; end--) {
        for (int i = 0; i < end; i++) {
            if (WRONG(a[i], a[i + 1])) {
                int old = a[i];
                a[i] = a[i + 1];
                a[i + 1] = old;
            }
        }
    }
}`, c`int n[] = {5, 2, 8, 1};
sort(n, 4);
printf("%d %d %d %d\n", n[0], n[1], n[2], n[3]);`),
      hint: 'From small to large, `a > b` is wrong, and from large to small `a < b`. In `sort`: `if (WRONG(a[i], a[i + 1]))`, and then the swap.',
      shows: '1 2 5 8',
      again: [{ swap: [['// Settings', '#define DESCENDING']], shows: '8 5 2 1' }, { swap: [['{5, 2, 8, 1}', '{3, 3, 0, 9}']], shows: '0 3 3 9' }],
    }),
    fnTask('expert', 'Count only in DEBUG', {
      prompt: 'How often does `find` compare? Count it, but only with `DEBUG`. Without it, neither the variable nor the counting may be in the program. The macros `COUNT_ONE` and `SHOW_COUNT` do that. At the end, `SHOW_COUNT` shows, for example, `3 comparisons`.',
      starter: fnProgram(c`// Settings

// Define COUNT_ONE and SHOW_COUNT here

int find(const int a[], int size, int wanted) {
    for (int i = 0; i < size; i++) {
        COUNT_ONE;
        if (a[i] == wanted) {
            return i;
        }
    }
    return -1;
}`, c`int a[] = {4, 8, 15, 16};
printf("%d\n", find(a, 4, 15));
SHOW_COUNT;`),
      answer: fnProgram(c`// Settings

#ifdef DEBUG
int comparisons = 0;
#define COUNT_ONE comparisons++
#define SHOW_COUNT printf("%d comparisons\n", comparisons)
#else
#define COUNT_ONE
#define SHOW_COUNT
#endif

int find(const int a[], int size, int wanted) {
    for (int i = 0; i < size; i++) {
        COUNT_ONE;
        if (a[i] == wanted) {
            return i;
        }
    }
    return -1;
}`, c`int a[] = {4, 8, 15, 16};
printf("%d\n", find(a, 4, 15));
SHOW_COUNT;`),
      hint: 'A global variable can stand between `#ifdef` and `#else` too. After `#else`, both macros stand for nothing.',
      shows: '2',
      again: [{ swap: [['// Settings', '#define DEBUG']], shows: '2\n3 comparisons' }, { swap: [['// Settings', '#define DEBUG'], ['find(a, 4, 15)', 'find(a, 4, 7)']], shows: '-1\n4 comparisons' }],
    }),
  ],
  questions: [
    mc('When is `#ifdef` decided?', ['Before the program is compiled', 'While it runs', 'When it ends', 'At the first printf'], 0,
      'By the preprocessor.'),
    mc('What does `#ifndef SIZE` mean?', ['If SIZE isn\'t defined', 'If SIZE is defined', 'If SIZE is 0', 'If SIZE is a variable'], 0,
      'The `n` stands for "not".'),
    mc('What does this show?\n\n```\n#ifdef LOUD\nprintf("HI\\n");\n#else\nprintf("hi\\n");\n#endif\n```', ['hi', 'HI', 'Both', 'Nothing'], 0,
      '`LOUD` was never defined.', fnGives('hi', '', c`#ifdef LOUD
printf("HI\n");
#else
printf("hi\n");
#endif`)),
    mc('Can `#if` use a variable, such as `int age`?', ['No, only names from #define', 'Yes', 'Only with const', 'Only in main'], 0,
      'Variables only exist when the program runs.'),
    mc('Every `#if` and `#ifdef` needs …', ['an #endif', 'an #else', 'a semicolon', 'curly brackets'], 0,
      'Otherwise the preprocessor doesn\'t know where it ends.', fnFails('unterminated', '#ifdef DEBUG', c`printf("hi\n");`)),
    mc('What is `LOG` with `#define LOG(...)`, with nothing behind it?', ['Nothing at all', 'An error', 'A function', 'The same as printf'], 0,
      'All calls disappear from the program.'),
    mc('What is `__LINE__`?', ['The number of the line where it stands', 'The length of the line', 'The number of all lines', 'A text'], 0,
      'Useful for messages to yourself.'),
    mc('What does `#error "Too small"` do?', ['It stops the compiler with this message', 'It shows it while the program runs', 'It is a comment', 'It ends main'], 0,
      'So nobody can use a wrong setting.'),
    qShort('`#define N 5`, then `#ifndef N`, `#define N 9`, `#endif`. What is `N`?', '5', 'It was already defined, so the 9 is left out.', fnGives('5', '#define N 5\n#ifndef N\n#define N 9\n#endif', c`printf("%d\n", N);`)),
  ],
})
