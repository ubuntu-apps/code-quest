// Bigger programs: Say what must be true: assert. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnProgram, fnTask, makeTopic, matches, mc, programWith, qShort, snippet, stopsWith, filesTask, header, unit } from '../_builders.mjs'

const A = ['assert.h']
const average = c`double average(const int a[], int size) {
    assert(size > 0);
    int sum = 0;
    for (int i = 0; i < size; i++) {
        sum += a[i];
    }
    return (double)sum / size;
}`

export default makeTopic({
  id: 'asserts',
  title: 'Say what must be true: assert',
  paragraphs: [
    'A mistake is easy to find if the program stops **where** it happens. It is hard to find if the program goes on with a wrong value, and something strange shows up a thousand lines later. `assert` from `<assert.h>` makes sure of the first:',
    fnExample(average, c`int marks[] = {7, 9, 8};
printf("%.1f\n", average(marks, 3));`, A),
    '`assert(size > 0)` means: "I am sure that this is true here." If it is true, nothing happens. If not, the program stops at once, and names the condition and the line.',
    'So an assert is also a comment that can\'t lie. Whoever reads `average` sees what the function expects.\n\n```text\nstart    what do I need?\nmiddle   what must be true now?\nend      is my result possible?\n```',
    'Use it only for mistakes of the **programmer**. If a user types something wrong, or if there is no memory, that isn\'t a mistake in the code. Such things happen, and need an `if` with a friendly answer.',
    'Never do any work inside an assert, as in `assert(next() > 0)`. With `#define NDEBUG` before the include, all asserts disappear from the finished program, and the work with them.',
    'There is also `static_assert(SIZE % 2 == 0, "SIZE must be even");`. It is checked by the compiler, for conditions with constants only. If it is false, the program doesn\'t even compile.',
  ],
  sandboxCode: fnProgram(average, c`int marks[] = {7, 9, 8};
int size = 3; // Now try it with 0
printf("%.1f\n", average(marks, size));`, A),
  sandboxSnippets: [
    snippet('Stopped', fnProgram(`// Shows an error: the size must be above 0.\n${average}`, c`int marks[] = {7};
printf("%.1f\n", average(marks, 0));`, A)),
    snippet('Switched off', c`#define NDEBUG
#include <stdio.h>
#include <assert.h>

int main(void) {
    assert(1 == 2);
    printf("Nobody noticed\n");
    return 0;
}`),
    snippet('Before it even runs', fnProgram(c`// Shows an error: the compiler checks this one.
#define SIZE 7
static_assert(SIZE % 2 == 0, "SIZE must be even");`, c`printf("%d\n", SIZE);`, A)),
    snippet('Not for users', programWith([], c`// A user may type anything, so this is an if
int age = 0;
if (scanf("%d", &age) != 1 || age < 0) {
    printf("Please type your age\n");
    return 1;
}
printf("Hello! You are %d\n", age);`)),
  ],
  readMore: CPPREF('error/assert', 'cppreference: assert'),
  challenges: [
    fnTask('easy', 'Your first assert', {
      prompt: '`price` may never be negative in `with_tax`. Say so with an assert at the beginning of the function. The check then tries a negative price.',
      headers: A,
      starter: fnProgram(c`double with_tax(double price) {
    return price * 1.2;
}`, c`double price = 50;
printf("%.2f\n", with_tax(price));`, A),
      answer: fnProgram(c`double with_tax(double price) {
    assert(price >= 0);
    return price * 1.2;
}`, c`double price = 50;
printf("%.2f\n", with_tax(price));`, A),
      hint: '`assert(price >= 0);`. The condition says what is **right**, not what is wrong.',
      shows: '60.00',
      again: { swap: [['price = 50', 'price = 0']], shows: '0.00' },
      tests: [['Stops a negative price', stopsWith(['price = 50', 'price = -1'])]],
    }),
    fnTask('easy', 'The wrong way round', {
      prompt: 'This assert stops the program although everything is fine. What did the author mix up? Repair it.',
      starter: fnProgram(c`char grade(int points) {
    assert(points < 0 || points > 100);
    return points >= 50 ? 'P' : 'F';
}`, c`int points = 70;
printf("%c\n", grade(points));`, A),
      answer: fnProgram(c`char grade(int points) {
    assert(points >= 0 && points <= 100);
    return points >= 50 ? 'P' : 'F';
}`, c`int points = 70;
printf("%c\n", grade(points));`, A),
      hint: 'An assert says what must be **true**: from 0 to 100.',
      shows: 'P',
      again: [{ swap: [['points = 70', 'points = 0']], shows: 'F' }, { swap: [['points = 70', 'points = 100']], shows: 'P' }],
      tests: [['Stops 101', stopsWith(['points = 70', 'points = 101'])], ['Stops -1', stopsWith(['points = 70', 'points = -1'])]],
    }),
    fnTask('easy', 'Not without an address', {
      prompt: '`add_one` changes a number through a pointer. Make sure with an assert that the pointer isn\'t `NULL`.',
      starter: fnProgram(c`void add_one(int *p) {
    (*p)++;
}`, c`int n = 4;
int *p = &n;
add_one(p);
printf("%d\n", n);`, A),
      answer: fnProgram(c`void add_one(int *p) {
    assert(p != NULL);
    (*p)++;
}`, c`int n = 4;
int *p = &n;
add_one(p);
printf("%d\n", n);`, A),
      hint: '`assert(p != NULL);`, before the pointer is used.',
      shows: '5',
      again: { swap: [['n = 4', 'n = -1']], shows: '0' },
      tests: [['Stops NULL', stopsWith(['*p = &n', '*p = NULL'])]],
    }),
    fnTask('medium', 'A valid index', {
      prompt: 'Write `get`, which returns the value at an index. An assert makes sure that the index is valid.',
      starter: fnProgram('// Write get here', c`int numbers[] = {5, 6, 7};
int index = 2;
printf("%d\n", get(numbers, 3, index));`, A),
      answer: fnProgram(c`int get(const int a[], int size, int index) {
    assert(index >= 0 && index < size);
    return a[index];
}`, c`int numbers[] = {5, 6, 7};
int index = 2;
printf("%d\n", get(numbers, 3, index));`, A),
      hint: 'The parameters are `const int a[], int size, int index`. The condition has two parts: `index >= 0 && index < size`.',
      shows: '7',
      again: { swap: [['index = 2', 'index = 0']], shows: '5' },
      tests: [['Stops 3', stopsWith(['index = 2', 'index = 3'])], ['Stops -1', stopsWith(['index = 2', 'index = -1'])]],
    }),
    fnTask('medium', 'No work in an assert', {
      prompt: 'With `NDEBUG`, this program suddenly shows `0 points`, because the work is done inside the asserts. Repair it, but keep a check after each step.',
      starter: fnProgram(c`int points = 0;

int add_points(int n) {
    points += n;
    return points;
}`, c`assert(add_points(5) > 0);
assert(add_points(10) > 5);
printf("%d points\n", points);`, A),
      answer: fnProgram(c`int points = 0;

int add_points(int n) {
    points += n;
    return points;
}`, c`int first = add_points(5);
assert(first > 0);
int second = add_points(10);
assert(second > 5);
printf("%d points\n", points);`, A),
      hint: 'Do the work first and keep the result: `int first = add_points(5);`. Then look at it in the assert.',
      shows: '15 points',
      again: { swap: [['#include <assert.h>', '#define NDEBUG\n#include <assert.h>']], shows: '15 points' },
      tests: [['There are still two asserts', matches('assert\\s*\\([\\s\\S]*assert\\s*\\(')], ['The first one still works', stopsWith(['add_points(5)', 'add_points(-5)'])]],
    }),
    fnTask('medium', 'Assert or if?', {
      prompt: 'The number of guests comes from the user. If it is wrong, the program shouldn\'t break off, but show `1 to 8 guests, please` and end. Replace the assert in `main` by an `if`. The one in `tables` is right and stays. The input is `5`.',
      input: '5\n',
      starter: fnProgram(c`int tables(int guests) {
    assert(guests >= 1);
    return (guests + 3) / 4;
}`, c`int guests = 0;
scanf("%d", &guests);
assert(guests >= 1 && guests <= 8);
printf("%d tables\n", tables(guests));`, A),
      answer: fnProgram(c`int tables(int guests) {
    assert(guests >= 1);
    return (guests + 3) / 4;
}`, c`int guests = 0;
scanf("%d", &guests);
if (guests < 1 || guests > 8) {
    printf("1 to 8 guests, please\n");
    return 1;
}
printf("%d tables\n", tables(guests));`, A),
      hint: 'In an `if`, you ask for the **wrong** values: `guests < 1 || guests > 8`. Then show the message, and `return 1;`.',
      shows: '2 tables',
      again: [{ input: '9\n', shows: '1 to 8 guests, please' }, { input: 'many\n', shows: '1 to 8 guests, please' }, { input: '4\n', shows: '1 tables' }],
      tests: [['tables keeps its assert', matches('tables\\s*\\([^)]*\\)\\s*\\{\\s*assert')]],
    }),
    fnTask('hard', 'Sorted, or stop', {
      prompt: 'The fast search only works in a sorted array. Write `is_sorted`, and check with it in `find`, at the beginning, that `a` is sorted from small to large. Equal numbers are allowed.',
      headers: ['assert.h', 'stdbool.h'],
      starter: fnProgram(c`// Write is_sorted here

int find(const int a[], int size, int wanted) {
    int low = 0, high = size - 1;
    while (low <= high) {
        int middle = (low + high) / 2;
        if (a[middle] == wanted) {
            return middle;
        }
        if (a[middle] < wanted) {
            low = middle + 1;
        } else {
            high = middle - 1;
        }
    }
    return -1;
}`, c`int a[] = {2, 5, 9, 14};
printf("%d\n", find(a, 4, 9));`, ['assert.h', 'stdbool.h']),
      answer: fnProgram(c`bool is_sorted(const int a[], int size) {
    for (int i = 1; i < size; i++) {
        if (a[i - 1] > a[i]) {
            return false;
        }
    }
    return true;
}

int find(const int a[], int size, int wanted) {
    assert(is_sorted(a, size));
    int low = 0, high = size - 1;
    while (low <= high) {
        int middle = (low + high) / 2;
        if (a[middle] == wanted) {
            return middle;
        }
        if (a[middle] < wanted) {
            low = middle + 1;
        } else {
            high = middle - 1;
        }
    }
    return -1;
}`, c`int a[] = {2, 5, 9, 14};
printf("%d\n", find(a, 4, 9));`, ['assert.h', 'stdbool.h']),
      hint: '`is_sorted` compares each number with the one before it. It may stand in the assert, because it changes nothing.',
      shows: '2',
      again: { swap: [['{2, 5, 9, 14}', '{9, 9, 10, 10}']], shows: '1' },
      calls: [['is_sorted([1, 1, 2], 3)', true], ['is_sorted([1, 3, 2], 3)', false], ['is_sorted([5], 1)', true]],
      tests: [['Stops an unsorted array', stopsWith(['{2, 5, 9, 14}', '{2, 5, 9, 1}'])]],
    }),
    fnTask('hard', 'Is my result possible?', {
      prompt: '`share` divides coins among people. After the calculation, two things must be true: all coins are still there (`each * people + left == coins`), and fewer are left than there are people. Add these two asserts at the end, and one at the beginning: `people` must be above 0. With them, you find the mistake in the calculation. Repair it.',
      starter: fnProgram(c`void share(int coins, int people, int *each, int *left) {
    *each = coins / people;
    *left = coins - people;
}`, c`int each = 0, left = 0, people = 4;
share(23, people, &each, &left);
printf("%d each, %d left\n", each, left);`, A),
      answer: fnProgram(c`void share(int coins, int people, int *each, int *left) {
    assert(people > 0);
    *each = coins / people;
    *left = coins % people;
    assert(*each * people + *left == coins);
    assert(*left < people);
}`, c`int each = 0, left = 0, people = 4;
share(23, people, &each, &left);
printf("%d each, %d left\n", each, left);`, A),
      hint: '`each` and `left` are pointers, so the values are `*each` and `*left`. What is left after a division is the remainder: `coins % people`.',
      shows: '5 each, 3 left',
      again: { swap: [['people = 4', 'people = 23']], shows: '1 each, 0 left' },
      tests: [
        ['Stops 0 people', stopsWith(['people = 4', 'people = 0'])],
        ['Checks that all coins are there', matches('assert\\s*\\([^;]*\\+[^;]*==[^;]*\\)\\s*;|assert\\s*\\([^;]*==[^;]*\\+[^;]*\\)\\s*;')],
        ['Has three asserts', matches('(?:assert\\s*\\([\\s\\S]*){3}')],
      ],
    }),
    filesTask('expert', 'The rules of the module', {
      prompt: 'A `Clock` must always hold hours from 0 to 23 and minutes from 0 to 59. Write a private function `check` in `clock.c` that makes sure of this with asserts, and call it at the **end** of each function that changes the clock. It will find a mistake in `add_minutes`. Repair that.',
      files: {
        'clock.h': header('clock.h', c`typedef struct {
    int hours, minutes;
} Clock;

void set_clock(Clock *c, int hours, int minutes);
void add_minutes(Clock *c, int minutes);`),
        'clock.c': unit(['assert.h', '"clock.h"'], c`static void check(const Clock *c) {
    assert(c->hours >= 0 && c->hours < 24);
    assert(c->minutes >= 0 && c->minutes < 60);
}

void set_clock(Clock *c, int hours, int minutes) {
    c->hours = hours;
    c->minutes = minutes;
    check(c);
}

void add_minutes(Clock *c, int minutes) {
    int all = c->hours * 60 + c->minutes + minutes;
    c->hours = all / 60 % 24;
    c->minutes = all % 60;
    check(c);
}`),
        'main.c': programWith(['"clock.h"'], c`Clock c = {0};
set_clock(&c, 23, 50);
add_minutes(&c, 15);
printf("%02d:%02d\n", c.hours, c.minutes);`),
      },
      starter: {
        'clock.c': unit(['assert.h', '"clock.h"'], c`void set_clock(Clock *c, int hours, int minutes) {
    c->hours = hours;
    c->minutes = minutes;
}

void add_minutes(Clock *c, int minutes) {
    int all = c->hours * 60 + c->minutes + minutes;
    c->hours = all / 60;
    c->minutes = all % 60;
}`),
      },
      hint: '`static void check(const Clock *c)` with two asserts. After midnight, the hours begin again: `all / 60 % 24`.',
      shows: '00:05',
      again: { swap: [['add_minutes(&c, 15)', 'add_minutes(&c, 75)']], shows: '01:05' },
      tests: [['Stops 24 hours', stopsWith(['23, 50', '24, 0'])], ['Stops 60 minutes', stopsWith(['23, 50', '10, 60'])], ['check is private', matches('static\\s+void\\s+check')]],
    }),
    fnTask('expert', 'Checked by the compiler', {
      prompt: 'The words must fit the enum. If somebody adds a day and forgets the word, the program shouldn\'t even compile. Write a `static_assert` that compares the number of words with `DAY_COUNT`, and add the word that is missing: `Sun`.',
      starter: fnProgram(c`typedef enum { FRI, SAT, SUN, DAY_COUNT } Day;

const char *const WORDS[] = {"Fri", "Sat"};

// Write the static_assert here`, c`for (int d = 0; d < DAY_COUNT; d++) {
    printf("%s\n", WORDS[d]);
}`, A),
      answer: fnProgram(c`typedef enum { FRI, SAT, SUN, DAY_COUNT } Day;

const char *const WORDS[] = {"Fri", "Sat", "Sun"};

static_assert(sizeof(WORDS) / sizeof(WORDS[0]) == DAY_COUNT, "each day needs a word");`, c`for (int d = 0; d < DAY_COUNT; d++) {
    printf("%s\n", WORDS[d]);
}`, A),
      hint: 'The number of words is `sizeof(WORDS) / sizeof(WORDS[0])`. After the condition comes a comma and a text: `static_assert(… == DAY_COUNT, "each day needs a word");`.',
      shows: 'Fri\nSat\nSun',
      again: { swap: [['FRI, SAT', 'THU, FRI, SAT'], ['{"Fri"', '{"Thu", "Fri"']], shows: 'Thu\nFri\nSat\nSun' },
      tests: [['Compares both numbers', matches('static_assert\\s*\\([^;]*sizeof[^;]*DAY_COUNT[^;]*\\)\\s*;|static_assert\\s*\\([^;]*DAY_COUNT[^;]*sizeof[^;]*\\)\\s*;')]],
    }),
  ],
  questions: [
    mc('What does `assert(size > 0);` do if `size` is 5?', ['Nothing', 'It stops the program', 'It sets size to 0', 'It shows 5'], 0,
      'The condition is true, so all is well.'),
    mc('And if `size` is 0?', ['It stops the program at this line', 'It returns 0', 'It sets size to 1', 'Nothing'], 0,
      'And it says which condition wasn\'t true.', { code: programWith(A, c`int size = 0;
assert(size > 0);`), error: 'assert' }),
    mc('Why is it good if a program stops early?', ['The mistake is near the place where it stops', 'It saves time', 'Users like it', 'Then it needs no tests'], 0,
      'Otherwise you search far away from the cause.'),
    mc('A user types a wrong number. What do you use?', ['An if with a friendly message', 'An assert', 'static_assert', 'Nothing'], 0,
      'That isn\'t a mistake in the code.'),
    mc('What is wrong with `assert(remove_card(deck) == 1);`?', ['The work disappears if the asserts are switched off', 'It must be = and not ==', 'assert needs two values', 'Nothing'], 0,
      'Do the work first, and then check the result.'),
    mc('What does `#define NDEBUG` before `<assert.h>` do?', ['It switches all asserts off', 'It switches them on', 'It shows more errors', 'It stops the program'], 0,
      'Then they cost no time in the finished program.', { code: c`#define NDEBUG
#include <assert.h>
#include <stdio.h>

int main(void) {
    assert(0);
    printf("on it goes\n");
    return 0;
}`, output: 'on it goes' }),
    mc('When is a `static_assert` checked?', ['When the program is compiled', 'While it runs', 'At the end of main', 'When it is linked'], 0,
      'So it can only use constants.'),
    mc('Which assert is right for an index?', ['assert(i >= 0 && i < size);', 'assert(i >= 0 || i < size);', 'assert(i < 0 && i > size);', 'assert(i = size);'], 0,
      'Both must be true.'),
    qShort('In which header is `assert`? Write its name without the angle brackets.', 'assert.h', '`#include <assert.h>`.'),
  ],
})
