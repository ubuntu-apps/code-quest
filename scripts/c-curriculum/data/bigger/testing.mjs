// Bigger programs: Testing your functions. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, filesTask, fnExample, fnProgram, fnTask, header, makeTopic, matches, mc, programWith, qShort, snippet, unit } from '../_builders.mjs'

const B = ['stdbool.h']
const check = c`int failed = 0;

void check(const char name[], bool good) {
    if (!good) {
        printf("FAILED: %s\n", name);
        failed++;
    }
}`
const max3 = c`int max3(int a, int b, int c) {
    int max = a;
    if (b > max) {
        max = b;
    }
    if (c > max) {
        max = c;
    }
    return max;
}`
const report = c`run_tests();
printf("%s\n", failed == 0 ? "all good" : "mistake found");`
const quiet = c`int failed = 0;

void check(bool good) {
    if (!good) {
        failed++;
    }
}`
/** The learner writes the tests; the check then plants mistakes in the function, which they must find. */
const findBugs = (fn, tests, bugs) => ({
  starter: fnProgram(`${quiet}\n\n${fn}\n\n${c`void run_tests(void) {
    // Write your tests here

}`}`, report, B),
  answer: fnProgram(`${quiet}\n\n${fn}\n\nvoid run_tests(void) {\n${tests.map((t) => `    check(${t});`).join('\n')}\n}`, report, B),
  shows: 'all good',
  again: bugs.map((swap) => ({ swap: [swap], shows: 'mistake found' })),
})

export default makeTopic({
  id: 'testing',
  title: 'Testing your functions',
  paragraphs: [
    'You have pressed **Check** hundreds of times by now. Behind it there are tests: small pieces of code that call your function and compare the result. Now you write them yourself.',
    fnExample(`${check}\n\n${max3}`, c`check("largest first", max3(9, 2, 3) == 9);
check("largest last", max3(1, 2, 9) == 9);
check("all equal", max3(5, 5, 5) == 5);
printf("%d failed\n", failed);`, B),
    'Why not just look at what the program shows? Because you would have to do that again after **every** change, for all functions. A test does it in a moment, and never gets tired. So you can change big programs without fear.',
    'Which values should you try? Not many, but the right ones. Mistakes love the edges:\n\n```text\nusual     what it is made for\nedge      first, last, at a limit\nempty     size 0, no text, NULL\nextreme   negative, 0, very large\n```',
    'With `age >= 18`, the interesting values are 17 and 18, not 5 and 70. Test on **both sides** of a limit.',
    'And if you find a mistake in your program? Write a test that fails because of it, and only then repair it. So you know that it is really gone, and that it will never come back unnoticed.',
    'Decimal numbers are rarely exactly equal. Compare them with a small distance: `fabs(a - b) < 0.0001`.',
  ],
  sandboxCode: fnProgram(`${check}\n\n${max3}\n\n${c`void run_tests(void) {
    check("largest first", max3(9, 2, 3) == 9);
    check("largest in the middle", max3(1, 8, 3) == 8);
    check("largest last", max3(1, 2, 7) == 7);
    check("negative", max3(-5, -2, -9) == -2);
}`}`, c`run_tests();
printf("%d failed\n", failed);`, B),
  sandboxSnippets: [
    snippet('A mistake is found', fnProgram(`${check}\n\n${c`// The mistake: > instead of >=
bool is_adult(int age) {
    return age > 18;
}`}`, c`check("17", !is_adult(17));
check("18", is_adult(18));
check("70", is_adult(70));
printf("%d failed\n", failed);`, B)),
    snippet('Not found', fnProgram(`${check}\n\n${c`// The same mistake, but these tests don't see it
bool is_adult(int age) {
    return age > 18;
}`}`, c`check("5", !is_adult(5));
check("70", is_adult(70));
printf("%d failed\n", failed);`, B)),
    snippet('Decimal numbers', programWith(['math.h'], c`double sum = 0.1 + 0.2;
printf("%d\n", sum == 0.3);
printf("%d\n", fabs(sum - 0.3) < 0.0001);`)),
  ],
  readMore: CPPREF('numeric/math/fabs', 'cppreference: fabs'),
  challenges: [
    fnTask('easy', 'Your first test', {
      prompt: 'Write two tests for `twice` in `run_tests`: with `check(…)`, compare its result for 4 and for -3 with the right one.',
      ...findBugs(c`int twice(int n) {
    return n * 2;
}`, ['twice(4) == 8', 'twice(-3) == -6'], [['n * 2', 'n + 2'], ['n * 2', 'n < 0 ? 0 : n * 2']]),
      hint: '`check(twice(4) == 8);`, and the same for -3. The check plants a mistake in `twice`, and your tests must notice it.',
    }),
    fnTask('easy', 'Write check', {
      prompt: 'Write the function `check`. If `good` is false, it shows `FAILED: ` and the name of the test, and adds 1 to `failed`. Otherwise it does nothing.',
      headers: B,
      starter: fnProgram(c`int failed = 0;

// Write check here`, c`int age = 12;
check("age is even", age % 2 == 0);
check("age is above 12", age > 12);
printf("%d failed\n", failed);`, B),
      answer: fnProgram(check, c`int age = 12;
check("age is even", age % 2 == 0);
check("age is above 12", age > 12);
printf("%d failed\n", failed);`, B),
      hint: '`void check(const char name[], bool good)`, with an `if (!good)`.',
      shows: 'FAILED: age is above 12\n1 failed',
      again: [{ swap: [['age = 12', 'age = 14']], shows: '0 failed' }, { swap: [['age = 12', 'age = 7']], shows: 'FAILED: age is even\nFAILED: age is above 12\n2 failed' }],
    }),
    fnTask('easy', 'On both sides', {
      prompt: '`is_child` is true below 12. Write tests that find a mistake at the limit: `<=` instead of `<`, or 11 or 13 instead of 12.',
      ...findBugs(c`bool is_child(int age) {
    return age < 12;
}`, ['is_child(11)', '!is_child(12)'], [['age < 12', 'age <= 12'], ['age < 12', 'age < 11'], ['age < 12', 'age < 13']]),
      hint: 'Two tests are enough, one on each side: 11 is a child, 12 isn\'t. For "isn\'t", write `!`.',
    }),
    fnTask('medium', 'All ways through', {
      prompt: 'Write tests for `sign`, which returns -1, 0 or 1. Each of the three ways through the function needs at least one test, and the edges too.',
      ...findBugs(c`int sign(int n) {
    if (n > 0) {
        return 1;
    }
    if (n < 0) {
        return -1;
    }
    return 0;
}`, ['sign(1) == 1', 'sign(-1) == -1', 'sign(0) == 0'], [['n > 0', 'n >= 0'], ['return -1;', 'return 1;'], ['n > 0', 'n > 1'], ['n < 0', 'n < -1']]),
      hint: 'The edges are right next to 0: test 1, 0 and -1.',
    }),
    fnTask('medium', 'The first, the last', {
      prompt: '`index_of` returns the index of a value, or -1. Write tests that find a loop which begins too late, one that ends too early, and a function that never says -1.',
      ...findBugs(c`int index_of(const int a[], int size, int wanted) {
    for (int i = 0; i < size; i++) {
        if (a[i] == wanted) {
            return i;
        }
    }
    return -1;
}`, ['index_of((int[]){4, 5, 6}, 3, 4) == 0', 'index_of((int[]){4, 5, 6}, 3, 6) == 2', 'index_of((int[]){4, 5, 6}, 3, 9) == -1'], [['int i = 0', 'int i = 1'], ['i < size', 'i < size - 1'], ['return -1', 'return 0']]),
      hint: 'Make an array, such as `int a[] = {4, 5, 6};`. Then search for the first one, the last one, and one that isn\'t there.',
    }),
    fnTask('medium', 'Almost equal', {
      prompt: 'Write `close_to`, which is true if two decimal numbers are less than 0.0001 apart. Then the test of `average` works.',
      headers: ['stdbool.h', 'math.h'],
      above: c`double average(const double a[], int size) {
    double sum = 0;
    for (int i = 0; i < size; i++) {
        sum += a[i];
    }
    return sum / size;
}`,
      write: c`bool close_to(double a, double b) {
    return fabs(a - b) < 0.0001;
}`,
      main: c`double a[] = {0.1, 0.2, 0.3};
double expected = 0.2;
printf("%s\n", close_to(average(a, 3), expected) ? "all good" : "mistake found");`,
      hint: '`fabs(a - b)` is the distance, no matter which of the two is larger.',
      shows: 'all good',
      again: { swap: [['expected = 0.2', 'expected = 0.21']], shows: 'mistake found' },
      calls: [['close_to(0.1 + 0.2, 0.3)', true], ['close_to(1, 2)', false], ['close_to(2, 1)', false]],
    }),
    fnTask('hard', 'First the test, then the repair', {
      prompt: '`count_words` is wrong if a text has several spaces in a row, or one at the beginning. Two tests show that. Add a third one for the empty text, which has 0 words, and then repair the function, so that all are good.',
      starter: fnProgram(`${check}\n\n${c`int count_words(const char text[]) {
    int spaces = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] == ' ') {
            spaces++;
        }
    }
    return spaces + 1;
}

void run_tests(void) {
    check("two words", count_words("hello there") == 2);
    check("two spaces", count_words("hello  there") == 2);
    check("space at the start", count_words(" hello") == 1);
}`}`, c`run_tests();
printf("%d failed\n", failed);
printf("%d\n", count_words("one two  three"));`, B),
      answer: fnProgram(`${check}\n\n${c`int count_words(const char text[]) {
    int words = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (text[i] != ' ' && (i == 0 || text[i - 1] == ' ')) {
            words++;
        }
    }
    return words;
}

void run_tests(void) {
    check("two words", count_words("hello there") == 2);
    check("two spaces", count_words("hello  there") == 2);
    check("space at the start", count_words(" hello") == 1);
    check("empty", count_words("") == 0);
}`}`, c`run_tests();
printf("%d failed\n", failed);
printf("%d\n", count_words("one two  three"));`, B),
      hint: 'A word begins where there is a letter now, and before it a space or nothing at all. Count these beginnings, not the spaces.',
      shows: '0 failed\n3',
      again: { swap: [['"one two  three"', '"   "']], shows: '0 failed\n0' },
      calls: [['count_words(" a b ")', 2], ['count_words("")', 0]],
      tests: [['There is a test for the empty text', matches('check\\s*\\([^;]*count_words\\s*\\(\\s*""\\s*\\)')]],
    }),
    fnTask('hard', 'Catch them all', {
      prompt: '`is_leap` looks right. Write tests that would find a mistake in **each** part of its condition. A year is a leap year if it can be divided by 4, but not by 100, unless it can be divided by 400.',
      ...findBugs(c`bool is_leap(int year) {
    return year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
}`, ['is_leap(2024)', '!is_leap(2023)', '!is_leap(1900)', 'is_leap(2000)'], [
        ['year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)', 'year % 4 == 0'],
        ['year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)', 'year % 4 == 0 && year % 100 != 0'],
        ['year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)', 'year % 400 == 0'],
        ['year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)', '(year % 100 != 0 || year % 400 == 0)'],
      ]),
      hint: 'Four kinds of years: a normal one (2023), one with 4 (2024), one with 100 (1900) and one with 400 (2000).',
    }),
    filesTask('expert', 'Tests in a file of their own', {
      prompt: 'In real projects, the tests stand in a file of their own. Write `test_text.c` with a function `test_text` that tests `starts_with` and returns how many tests failed. `main.c` calls it. The check plants mistakes in `text.c`.',
      files: {
        'text.h': header('text.h', c`// Is start the beginning of text? The empty text is the beginning of every text.
bool starts_with(const char text[], const char start[]);`, ['stdbool.h']),
        'text.c': unit(['"text.h"'], c`bool starts_with(const char text[], const char start[]) {
    for (int i = 0; start[i] != '\0'; i++) {
        if (text[i] != start[i]) {
            return false;
        }
    }
    return true;
}`),
        'test_text.c': unit(['"text.h"'], c`int test_text(void) {
    int failed = 0;
    failed += !starts_with("banana", "ban");
    failed += !starts_with("banana", "");
    failed += starts_with("banana", "bat");
    failed += starts_with("banana", "nan");
    failed += starts_with("ban", "banana");
    return failed;
}`),
        'main.c': c`#include <stdio.h>

int test_text(void);

int main(void) {
    printf("%s\n", test_text() == 0 ? "all good" : "mistake found");
    return 0;
}`,
      },
      starter: { 'test_text.c': unit(['"text.h"'], c`int test_text(void) {
    int failed = 0;

    return failed;
}`) },
      hint: 'A short way: `failed += !starts_with("banana", "ban");`. Test a right start, one where only the first letter is wrong, a wrong **last** letter of the start, the empty text, and a start that is longer than the text.',
      shows: 'all good',
      again: [
        { swap: [['if (text[i] != start[i])', 'if (i > 0 && text[i] != start[i])']], shows: 'mistake found' },
        { swap: [["start[i] != '\\0'", "start[i + 1] != '\\0'"], ['starts_with(const char text[], const char start[]) {', "starts_with(const char text[], const char start[]) {\n    if (start[0] == '\\0') return true;"]], shows: 'mistake found' },
        { swap: [['return false;', 'return true;']], shows: 'mistake found' },
        { swap: [['    for (int i = 0; start', "    if (start[0] == '\\0') return false;\n    for (int i = 0; start"]], shows: 'mistake found' },
      ],
    }),
    fnTask('expert', 'A table of tests', {
      prompt: 'If many tests look the same, put them into a table. Write `run_tests`: it goes through `TESTS`, calls `roman_value` for each letter, and for every wrong result shows a line such as `V: 4 instead of 5`. It returns how many were wrong. Then repair `roman_value`, so that only `0 wrong` is left.',
      starter: fnProgram(c`int roman_value(char letter) {
    switch (letter) {
        case 'I': return 1;
        case 'V': return 4;
        case 'X': return 10;
        case 'L': return 50;
        case 'C': return 1000;
    }
    return 0;
}

typedef struct {
    char letter;
    int expected;
} Test;

const Test TESTS[] = {{'I', 1}, {'V', 5}, {'X', 10}, {'L', 50}, {'C', 100}, {'?', 0}};

// Write run_tests here`, c`printf("%d wrong\n", run_tests());`),
      answer: fnProgram(c`int roman_value(char letter) {
    switch (letter) {
        case 'I': return 1;
        case 'V': return 5;
        case 'X': return 10;
        case 'L': return 50;
        case 'C': return 100;
    }
    return 0;
}

typedef struct {
    char letter;
    int expected;
} Test;

const Test TESTS[] = {{'I', 1}, {'V', 5}, {'X', 10}, {'L', 50}, {'C', 100}, {'?', 0}};

int run_tests(void) {
    int wrong = 0;
    for (int i = 0; i < (int)(sizeof(TESTS) / sizeof(TESTS[0])); i++) {
        int value = roman_value(TESTS[i].letter);
        if (value != TESTS[i].expected) {
            printf("%c: %d instead of %d\n", TESTS[i].letter, value, TESTS[i].expected);
            wrong++;
        }
    }
    return wrong;
}`, c`printf("%d wrong\n", run_tests());`),
      hint: 'The number of tests is `sizeof(TESTS) / sizeof(TESTS[0])`. Compare the result with `TESTS[i].expected`. Then run it: the lines tell you what to repair.',
      shows: '0 wrong',
      again: [{ swap: [["{'X', 10}", "{'X', 11}"]], shows: 'X: 10 instead of 11\n1 wrong' }, { swap: [["{'?', 0}", "{'?', 7}, {'V', 6}"]], shows: '?: 0 instead of 7\nV: 5 instead of 6\n2 wrong' }],
    }),
  ],
  questions: [
    mc('What does a test do?', ['It calls a function and compares the result with the right one', 'It repairs mistakes', 'It makes the program faster', 'It shows the code'], 0,
      'Just like the Check button.'),
    mc('Why write tests, instead of looking at the output?', ['They can be repeated after every change', 'They are shorter', 'C demands it', 'Then no mistakes are possible'], 0,
      'In a moment, and for all functions.'),
    mc('`return age >= 18;` Which two values are the best tests?', ['17 and 18', '5 and 70', '18 and 70', '0 and 100'], 0,
      'One on each side of the limit.'),
    mc('Which array is easily forgotten when testing?', ['One with 0 values', 'One with 3 values', 'One with 10 values', 'One with 5 values'], 0,
      'Empty things are the most common trap.'),
    mc('All your tests are good. Is the function free of mistakes?', ['Not for sure: only what was tested works', 'Yes', 'Only in main', 'Yes, if there are 10 tests'], 0,
      'So choose the values well.'),
    mc('You find a mistake. What is the best order?', ['A test that fails, then the repair', 'The repair, then forget it', 'Delete the function', 'Take the test out'], 0,
      'Then you see that it is really gone.'),
    mc('Why does `0.1 + 0.2 == 0.3` fail?', ['Decimal numbers are only stored approximately', 'It is a mistake in C', '== is only for text', 'A cast is missing'], 0,
      'Compare them with a small distance.', { code: programWith([], c`double a = 0.1, b = 0.2;
printf("%d\n", a + b == 0.3);`), output: '0' }),
    mc('Where do the tests of a big project stand?', ['In files of their own', 'In the header', 'In a comment', 'In main, forever'], 0,
      'The finished program doesn\'t contain them.'),
    qShort('A function has an `if`, an `else if` and an `else`. How many tests do you need at least, to go through every way once?', '3', 'One for each way. The edges come on top.'),
  ],
})
