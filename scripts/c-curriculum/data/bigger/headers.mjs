// Bigger programs: Your first header file. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, files, filesExample, filesTask, header, makeTopic, matches, mc, programWith, qShort, snippet, unit } from '../_builders.mjs'

const S = ['"shapes.h"']
const areaH = header('shapes.h', 'int area(int width, int height);')
const areaC = unit(S, c`int area(int width, int height) {
    return width * height;
}`)
const main = (own, body, more = []) => programWith([...more, `"${own}"`], body)
const areaMain = main('shapes.h', c`printf("%d\n", area(4, 5));`)

export default makeTopic({
  id: 'header_files',
  title: 'Your first header file',
  paragraphs: [
    'Real programs have hundreds of files. Nobody could work with a single one of a million lines. In C, each part of a program gets **two** files:\n\n```text\nshapes.h   what is there: prototypes\nshapes.c   how it works: functions\nmain.c     uses it\n```',
    'In CodeQuest, all files stand in one editor, one below the other. A line like `// ---- shapes.h ----` begins the next file:',
    filesExample({ 'shapes.h': areaH, 'shapes.c': areaC, 'main.c': areaMain }),
    'The `.h` file is called a **header**. It is like the menu of a restaurant: it says what you can order, but not how it is cooked. `printf` works the same way. `<stdio.h>` holds only its prototype, and the code is somewhere else.',
    '`#include "shapes.h"` puts the text of that file in this place. Your own headers go in **quotes**, and those of C between `<` and `>`. Never include a `.c` file.',
    'Then each `.c` file is compiled by itself, without knowing the others. When C compiles `main.c`, it sees only the prototype of `area`. That is enough. Only at the end does the *linker* put the finished parts together, and looks up where `area` is.',
    'The three lines with `SHAPES_H` are the guard of the header. The next stage explains them. On your own computer, these would be three real files, and you would write `gcc main.c shapes.c`.',
  ],
  sandboxCode: files({
    'temperature.h': header('temperature.h', c`double to_fahrenheit(double celsius);
double to_celsius(double fahrenheit);`),
    'temperature.c': unit(['"temperature.h"'], c`double to_fahrenheit(double celsius) {
    return celsius * 9 / 5 + 32;
}

double to_celsius(double fahrenheit) {
    return (fahrenheit - 32) * 5 / 9;
}`),
    'main.c': main('temperature.h', c`printf("%.1f\n", to_fahrenheit(20));
printf("%.1f\n", to_celsius(212));`),
  }),
  sandboxSnippets: [
    snippet('Not on the menu', files({
      'shapes.h': `// Shows an error: area is missing in the header.\n${header('shapes.h', '')}`,
      'shapes.c': areaC,
      'main.c': areaMain,
    })),
    snippet('Not in the kitchen', files({
      'shapes.h': `// Shows an error: there is a prototype, but no function.\n${areaH}`,
      'main.c': areaMain,
    })),
    snippet('The wrong name', files({
      'shapes.h': `// Shows an error: there is no shape.h.\n${areaH}`,
      'shapes.c': areaC,
      'main.c': areaMain.replace('shapes.h', 'shape.h'),
    })),
  ],
  readMore: CPPREF('preprocessor/include', 'cppreference: #include'),
  challenges: [
    filesTask('easy', 'Bring it in', {
      prompt: '`main.c` uses `twice`, but doesn\'t know it yet. Add the missing `#include`.',
      files: {
        'maths.h': header('maths.h', 'int twice(int n);'),
        'maths.c': unit(['"maths.h"'], c`int twice(int n) {
    return n * 2;
}`),
        'main.c': main('maths.h', c`int n = 21;
printf("%d\n", twice(n));`),
      },
      starter: { 'main.c': programWith([], c`int n = 21;
printf("%d\n", twice(n));`) },
      hint: 'Your own headers go in quotes: `#include "maths.h"`.',
      shows: '42',
      again: { swap: [['n = 21', 'n = 5']], shows: '10' },
      tests: [['main.c includes the header', matches('#include <stdio\\.h>[\\s\\S]*#include "maths\\.h"|#include "maths\\.h"\\s*#include <stdio')]],
    }),
    filesTask('easy', 'On the menu', {
      prompt: '`perimeter` is written, but missing in the header. Add its prototype there.',
      files: {
        'shapes.h': header('shapes.h', c`int area(int width, int height);
int perimeter(int width, int height);`),
        'shapes.c': unit(S, c`int area(int width, int height) {
    return width * height;
}

int perimeter(int width, int height) {
    return 2 * (width + height);
}`),
        'main.c': main('shapes.h', c`int width = 4;
printf("%d %d\n", area(width, 5), perimeter(width, 5));`),
      },
      starter: { 'shapes.h': areaH },
      hint: 'The first line of the function, with a semicolon at the end.',
      shows: '20 18',
      again: { swap: [['width = 4', 'width = 1']], shows: '5 12' },
    }),
    filesTask('easy', 'Write the function', {
      prompt: 'The header promises a function `cube`, but nobody has written it. Write it in `maths.c`.',
      files: {
        'maths.h': header('maths.h', c`// Returns n * n * n.
int cube(int n);`),
        'maths.c': unit(['"maths.h"'], c`int cube(int n) {
    return n * n * n;
}`),
        'main.c': main('maths.h', c`int n = 3;
printf("%d\n", cube(n));`),
      },
      starter: { 'maths.c': unit(['"maths.h"'], '// Write cube here') },
      hint: 'It begins like the prototype, but with curly brackets instead of the semicolon.',
      shows: '27',
      again: { swap: [['n = 3', 'n = -2']], shows: '-8' },
      calls: [['cube(0)', 0], ['cube(10)', 1000]],
    }),
    filesTask('medium', 'Move house', {
      prompt: 'Everything is in `main.c`. Move `is_leap` into a file `dates.c`, and its prototype into `dates.h`. The empty files are ready, and `main.c` only needs the right `#include`.',
      files: {
        'dates.h': header('dates.h', 'bool is_leap(int year);', ['stdbool.h']),
        'dates.c': unit(['"dates.h"'], c`bool is_leap(int year) {
    return year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
}`),
        'main.c': main('dates.h', c`int year = 2028;
printf("%s\n", is_leap(year) ? "leap year" : "normal year");`),
      },
      starter: {
        'dates.h': header('dates.h', '// The prototype', ['stdbool.h']),
        'dates.c': unit(['"dates.h"'], '// The function'),
        'main.c': unit(['stdio.h', 'stdbool.h'], c`bool is_leap(int year) {
    return year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
}

int main(void) {
    int year = 2028;
    printf("%s\n", is_leap(year) ? "leap year" : "normal year");
    return 0;
}`),
      },
      hint: 'Cut the function out and put it into `dates.c`. In `dates.h`, write `bool is_leap(int year);`. In `main.c`, add `#include "dates.h"`.',
      shows: 'leap year',
      again: [{ swap: [['year = 2028', 'year = 2100']], shows: 'normal year' }, { swap: [['year = 2028', 'year = 2000']], shows: 'leap year' }],
      tests: [
        ['The prototype is in dates.h', matches('bool\\s+is_leap\\s*\\(\\s*int(?:\\s+\\w+)?\\s*\\)\\s*;[\\s\\S]*bool\\s+is_leap\\s*\\([^)]*\\)\\s*\\{')],
        ['main.c includes dates.h', matches('#include "dates\\.h"[\\s\\S]*#include "dates\\.h"')],
        ['main.c doesn\'t hold the function any more', matches('is_leap\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*#include <stdio\\.h>')],
      ],
    }),
    filesTask('medium', 'They don\'t agree', {
      prompt: 'The header and the function don\'t fit together, so the program doesn\'t compile. `average` should return a `double`. Repair it.',
      files: {
        'numbers.h': header('numbers.h', 'double average(const int a[], int size);'),
        'numbers.c': unit(['"numbers.h"'], c`double average(const int a[], int size) {
    int sum = 0;
    for (int i = 0; i < size; i++) {
        sum += a[i];
    }
    return (double)sum / size;
}`),
        'main.c': main('numbers.h', c`int marks[] = {7, 8, 8, 6};
printf("%.2f\n", average(marks, 4));`),
      },
      starter: { 'numbers.h': header('numbers.h', 'int average(const int a[], int size);') },
      hint: 'The mistake is in `numbers.h`: the types must be the same as in `numbers.c`. That is why `numbers.c` includes its own header: only then does C notice it.',
      shows: '7.25',
      again: { swap: [['{7, 8, 8, 6}', '{1, 2, 3, 4}']], shows: '2.50' },
    }),
    filesTask('medium', 'A shared type', {
      prompt: 'A type that several files need belongs in the header as well. Move `Point` there, and write the prototype of `middle`. `point.c` is ready.',
      files: {
        'point.h': header('point.h', c`typedef struct {
    double x, y;
} Point;

// Returns the point halfway between two points.
Point middle(Point a, Point b);`),
        'point.c': unit(['"point.h"'], c`Point middle(Point a, Point b) {
    return (Point){(a.x + b.x) / 2, (a.y + b.y) / 2};
}`),
        'main.c': main('point.h', c`Point a = {0, 2}, b = {4, 8};
Point m = middle(a, b);
printf("(%.1f, %.1f)\n", m.x, m.y);`),
      },
      starter: {
        'point.h': header('point.h', '// The type, and the prototype of middle'),
        'main.c': main('point.h', c`Point a = {0, 2}, b = {4, 8};
Point m = middle(a, b);
printf("(%.1f, %.1f)\n", m.x, m.y);`).replace('int main', c`typedef struct {
    double x, y;
} Point;

int main`),
      },
      hint: 'First the type and then the prototype, because the prototype needs the type. Take the type out of `main.c`, or it is made twice.',
      shows: '(2.0, 5.0)',
      again: { swap: [['b = {4, 8}', 'b = {1, 2}']], shows: '(0.5, 2.0)' },
      tests: [['The type stands there only once', matches('^(?![\\s\\S]*typedef[\\s\\S]*typedef)')]],
    }),
    filesTask('hard', 'Constants to share', {
      prompt: 'Both files need the same numbers. Move them into `rules.h` as `MAX_LIVES` (3) and `BONUS` (50), and use them in **both** files instead of the numbers. The check then changes them in the header.',
      files: {
        'rules.h': header('rules.h', c`#define MAX_LIVES 3
#define BONUS 50

int score(int coins, int lives);`),
        'rules.c': unit(['"rules.h"'], c`int score(int coins, int lives) {
    if (lives == MAX_LIVES) {
        return coins * 10 + BONUS;
    }
    return coins * 10;
}`),
        'main.c': main('rules.h', c`printf("You have %d lives\n", MAX_LIVES);
printf("All lives left: %d extra\n", BONUS);
printf("%d\n", score(7, MAX_LIVES));
printf("%d\n", score(7, 1));`),
      },
      starter: {
        'rules.h': header('rules.h', '// The two constants\n\nint score(int coins, int lives);'),
        'rules.c': unit(['"rules.h"'], c`int score(int coins, int lives) {
    if (lives == 3) {
        return coins * 10 + 50;
    }
    return coins * 10;
}`),
        'main.c': main('rules.h', c`printf("You have %d lives\n", 3);
printf("All lives left: %d extra\n", 50);
printf("%d\n", score(7, 3));
printf("%d\n", score(7, 1));`),
      },
      hint: '`#define MAX_LIVES 3` and `#define BONUS 50` in the header. Everyone who includes it can use them.',
      shows: 'You have 3 lives\nAll lives left: 50 extra\n120\n70',
      tests: [['Both names are used in both files', matches('score\\s*\\([^)]*\\)\\s*\\{[^}]*MAX_LIVES[^}]*BONUS[\\s\\S]*main[\\s\\S]*MAX_LIVES[\\s\\S]*BONUS[\\s\\S]*MAX_LIVES')], ['Each number stands there only once', matches('^(?![\\s\\S]*\\b50\\b[\\s\\S]*\\b50\\b)(?![\\s\\S]*\\b3\\b[\\s\\S]*\\b3\\b)')]],
    }),
    filesTask('hard', 'Two modules', {
      prompt: 'The program has a second part: `text.h` with the prototype `void line(char sign, int length);`, and `text.c`, where `line` shows a sign so many times and then goes to a new line. Write both files.',
      files: {
        'shapes.h': areaH,
        'shapes.c': areaC,
        'text.h': header('text.h', c`// Shows a line of signs.
void line(char sign, int length);`),
        'text.c': unit(['stdio.h', '"text.h"'], c`void line(char sign, int length) {
    for (int i = 0; i < length; i++) {
        printf("%c", sign);
    }
    printf("\n");
}`),
        'main.c': programWith(['"shapes.h"', '"text.h"'], c`int width = 6;
line('=', width);
printf("Area: %d\n", area(width, 2));
line('-', width);`),
      },
      starter: { 'text.h': '// Write the header here', 'text.c': '// Write the function here' },
      hint: 'Copy the shape of `shapes.h`, with the name `TEXT_H`. `text.c` uses `printf`, so it needs `<stdio.h>` itself: it doesn\'t matter that `main.c` has it.',
      shows: '======\nArea: 12\n------',
      again: { swap: [['width = 6', 'width = 2']], shows: '==\nArea: 4\n--' },
      tests: [['The prototype is in text.h', matches('void\\s+line\\s*\\([^)]*\\)\\s*;')]],
    }),
    filesTask('expert', 'Split it up', {
      prompt: 'Here is a program in one file. Split it into three: `bank.h` with the type and the prototypes, `bank.c` with the functions, and `main.c` with only `main`. Write the lines that begin a new file yourself. They look like this: `// ---- bank.h ----`.',
      files: {
        'bank.h': header('bank.h', c`typedef struct {
    int cents;
} Account;

void pay_in(Account *a, int cents);
bool take(Account *a, int cents);`, ['stdbool.h']),
        'bank.c': unit(['"bank.h"'], c`void pay_in(Account *a, int cents) {
    a->cents += cents;
}

bool take(Account *a, int cents) {
    if (cents > a->cents) {
        return false;
    }
    a->cents -= cents;
    return true;
}`),
        'main.c': main('bank.h', c`Account a = {0};
pay_in(&a, 500);
printf("%d", take(&a, 200));
printf("%d\n", take(&a, 400));
printf("%d cents\n", a.cents);`),
      },
      starter: {
        'bank.h': null,
        'bank.c': null,
        'main.c': unit(['stdio.h', 'stdbool.h'], c`typedef struct {
    int cents;
} Account;

void pay_in(Account *a, int cents) {
    a->cents += cents;
}

bool take(Account *a, int cents) {
    if (cents > a->cents) {
        return false;
    }
    a->cents -= cents;
    return true;
}

int main(void) {
    Account a = {0};
    pay_in(&a, 500);
    printf("%d", take(&a, 200));
    printf("%d\n", take(&a, 400));
    printf("%d cents\n", a.cents);
    return 0;
}`),
      },
      hint: 'Begin with the header: guard, `#include <stdbool.h>`, the type, two prototypes. Then `bank.c` with `#include "bank.h"` and both functions. `main.c` needs `<stdio.h>` and `"bank.h"`.',
      shows: '10\n300 cents',
      again: { swap: [['pay_in(&a, 500)', 'pay_in(&a, 100)']], shows: '00\n100 cents' },
      tests: [
        ['bank.h has both prototypes', matches('pay_in\\s*\\([^)]*\\)\\s*;[\\s\\S]*take\\s*\\([^)]*\\)\\s*;|take\\s*\\([^)]*\\)\\s*;[\\s\\S]*pay_in\\s*\\([^)]*\\)\\s*;')],
        ['Two files include bank.h', matches('#include "bank\\.h"[\\s\\S]*#include "bank\\.h"')],
      ],
    }),
    filesTask('expert', 'Written twice', {
      prompt: 'Somebody has put the function **itself** into the header. Now two files bring it along, and the linker says that it is written twice. Repair it, so that `clamp` stands only in `range.c`.',
      files: {
        'range.h': header('range.h', c`#define TOP 100

int clamp(int n);
int plus(int a, int b);`),
        'range.c': unit(['"range.h"'], c`int clamp(int n) {
    return n > TOP ? TOP : n < 0 ? 0 : n;
}

int plus(int a, int b) {
    return clamp(a + b);
}`),
        'main.c': main('range.h', c`int volume = 80;
volume = plus(volume, 30);
printf("%d\n", volume);
printf("%d\n", clamp(-5));`),
      },
      starter: {
        'range.h': header('range.h', c`#define TOP 100

int clamp(int n) {
    return n > TOP ? TOP : n < 0 ? 0 : n;
}

int plus(int a, int b);`),
        'range.c': unit(['"range.h"'], c`int plus(int a, int b) {
    return clamp(a + b);
}`),
      },
      hint: 'In the header, only the prototype stays: `int clamp(int n);`. A guard doesn\'t help here: it works within one file, but these are two.',
      shows: '100\n0',
      again: { swap: [['volume = 80', 'volume = 10']], shows: '40\n0' },
      tests: [['The header holds only prototypes', matches('clamp\\s*\\(\\s*int(?:\\s+\\w+)?\\s*\\)\\s*;[\\s\\S]*clamp\\s*\\([^)]*\\)\\s*\\{')]],
    }),
  ],
  questions: [
    mc('What belongs in a header?', ['Prototypes, types and constants', 'All functions', 'main', 'Only comments'], 0,
      'It says what there is.'),
    mc('What belongs in `shapes.c`?', ['The functions themselves', 'Only prototypes', 'main', 'The guard'], 0,
      'It says how it works.'),
    mc('How do you include your own header?', ['#include "shapes.h"', '#include <shapes.h>', '#include shapes.h', '#import shapes'], 0,
      'With quotes.'),
    mc('What does `#include` do?', ['It puts the text of the file in this place', 'It runs the file', 'It links the file', 'It copies the file to the disk'], 0,
      'It is a job of the preprocessor.'),
    mc('A prototype is in the header, but the function is nowhere. What happens?', ['The linker can\'t find it', 'The function returns 0', 'Nothing', 'The program waits'], 0,
      'Each file compiles, but the parts don\'t fit together.', { code: files({ 'shapes.h': areaH, 'main.c': areaMain }), error: 'undefined symbol' }),
    mc('Why does `shapes.c` include `shapes.h`, its own header?', ['So that C notices if they don\'t agree', 'It must not', 'To run main', 'Because of printf'], 0,
      'And because the types are there.'),
    mc('`main.c` includes `<stdio.h>`. Can `text.c` use `printf`?', ['Only if it includes <stdio.h> itself', 'Yes', 'No, never', 'Only with quotes'], 0,
      'Each `.c` file is compiled by itself.'),
    mc('A function itself stands in a header that two `.c` files include. What happens?', ['The linker finds it twice', 'It is faster', 'Nothing', 'The second one wins'], 0,
      'Only prototypes belong there.', { code: files({ 'a.h': 'int one(void) {\n    return 1;\n}', 'a.c': '#include "a.h"', 'main.c': programWith(['"a.h"'], c`printf("%d\n", one());`) }), error: 'duplicate symbol' }),
    qShort('A program has `game.h`, `game.c`, `sound.h`, `sound.c` and `main.c`. How many files are compiled by themselves?', '3', 'The `.c` files. Headers are only included.'),
  ],
})
