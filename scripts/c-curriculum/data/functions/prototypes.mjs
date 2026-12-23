// Functions: Order and prototypes. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, code, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const mainFirst = matches('\\bmain\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*\\n\\}[\\s\\S]*\\w+\\s*\\([^;{}]*\\)\\s*\\{')

export default makeTopic({
  id: 'prototypes',
  title: 'Order and prototypes',
  paragraphs: [
    'C reads your file from top to bottom, so a function must be known before you call it. Writing it above `main` is one way. But in a longer program it is nice to have `main` at the top, because it tells the story.',
    'For that, C has the **prototype**: the first line of the function with a semicolon instead of a body.',
    code(c`#include <stdio.h>

int square(int n);

int main(void) {
    printf("%d\n", square(9));
    return 0;
}

int square(int n) {
    return n * n;
}`),
    'The prototype is a promise: "There is a function `square`. It takes an `int` and gives an `int`. The body comes later." With that, C can check your calls.',
    'The prototype and the function must agree. If one says `int` and the other `double`, you get an error. In a prototype you may leave out the names of the parameters, as in `int square(int);`, but with names it is clearer.',
    'If you promise a function and never write it, the program can\'t be built. CodeQuest then says that the function has no code.',
    'You need a prototype when two functions call each other: whichever comes first calls one that isn\'t there yet.',
    'You have been using prototypes from the start. `#include <stdio.h>` copies the prototypes of `printf`, `scanf` and many others to the top of your file. That is what a header is for.',
  ],
  sandboxCode: c`#include <stdio.h>

double to_miles(double km);
void show_distance(double km);

int main(void) {
    show_distance(5);
    show_distance(42.195);
    return 0;
}

double to_miles(double km) {
    return km * 0.621371;
}

void show_distance(double km) {
    printf("%.1f km is %.1f miles\n", km, to_miles(km));
}`,
  sandboxSnippets: [
    snippet('main first', c`#include <stdio.h>

void greet(int times);

int main(void) {
    greet(3);
    return 0;
}

void greet(int times) {
    for (int i = 0; i < times; i++) {
        printf("Hello!\n");
    }
}`),
    snippet('They don\'t agree', c`#include <stdio.h>

// Shows an error: the types are different.
int half(int n);

int main(void) {
    printf("%d\n", half(8));
    return 0;
}

double half(double n) {
    return n / 2;
}`),
    snippet('No body', c`#include <stdio.h>

// Shows an error: promised, but never written.
int half(int n);

int main(void) {
    printf("%d\n", half(8));
    return 0;
}`),
    snippet('Your own printf line', c`// The prototype of putchar, without a header
int putchar(int character);

int main(void) {
    putchar('H');
    putchar('i');
    putchar('\n');
    return 0;
}`),
  ],
  readMore: CPPREF('language/function_declaration', 'cppreference: function declarations'),
  challenges: [
    fnTask('easy', 'Add the prototype', {
      prompt: 'This gives an error. Leave the function where it is, and add its prototype above `main`.',
      starter: c`#include <stdio.h>

int main(void) {
    printf("%d\n", triple(14));
    return 0;
}

int triple(int n) {
    return n * 3;
}`,
      answer: c`#include <stdio.h>

int triple(int n);

int main(void) {
    printf("%d\n", triple(14));
    return 0;
}

int triple(int n) {
    return n * 3;
}`,
      hint: 'Copy the first line of the function and end it with `;`: `int triple(int n);`',
      shows: '42',
      calls: [['triple(5)', 15]],
      tests: [['Has a prototype for triple', matches('int\\s+triple\\s*\\(\\s*int(?:\\s+\\w+)?\\s*\\)\\s*;')]],
    }),
    fnTask('easy', 'Write the body', {
      prompt: 'The prototype is there, but the function isn\'t. Write it below `main`. It shows `Done` as many times as it is told.',
      starter: c`#include <stdio.h>

void show_done(int times);

int main(void) {
    show_done(2);
    return 0;
}

// Write show_done here`,
      answer: c`#include <stdio.h>

void show_done(int times);

int main(void) {
    show_done(2);
    return 0;
}

void show_done(int times) {
    for (int i = 0; i < times; i++) {
        printf("Done\n");
    }
}`,
      hint: 'Repeat the line of the prototype without the semicolon, and add a body with a loop.',
      shows: 'Done\nDone',
      again: { swap: [['    show_done(2)', '    show_done(4)']], shows: 'Done\nDone\nDone\nDone' },
      tests: [['Keeps the prototype', matches('void\\s+show_done\\s*\\([^)]*\\)\\s*;')]],
    }),
    fnTask('easy', 'Two prototypes', {
      prompt: 'Add the prototypes for both functions, so this program works.',
      starter: c`#include <stdio.h>

int main(void) {
    show_line(8);
    show_total(2.5, 4);
    return 0;
}

void show_line(int width) {
    for (int i = 0; i < width; i++) {
        printf("=");
    }
    printf("\n");
}

void show_total(double price, int count) {
    printf("%.2f\n", price * count);
}`,
      answer: c`#include <stdio.h>

void show_line(int width);
void show_total(double price, int count);

int main(void) {
    show_line(8);
    show_total(2.5, 4);
    return 0;
}

void show_line(int width) {
    for (int i = 0; i < width; i++) {
        printf("=");
    }
    printf("\n");
}

void show_total(double price, int count) {
    printf("%.2f\n", price * count);
}`,
      hint: 'One line for each function, both above `main` and both ending with `;`.',
      shows: '========\n10.00',
      again: { swap: [['show_total(2.5, 4)', 'show_total(1.5, 3)']], shows: '========\n4.50' },
      tests: [['main stays above the functions', mainFirst]],
    }),
    fnTask('medium', 'They must agree', {
      prompt: 'The prototype and the function don\'t agree. The answer should keep its decimals, so fix the prototype.',
      starter: c`#include <stdio.h>

int average(int a, int b);

int main(void) {
    double result = average(7, 8);
    printf("%.1f\n", result);
    return 0;
}

double average(int a, int b) {
    return (a + b) / 2.0;
}`,
      answer: c`#include <stdio.h>

double average(int a, int b);

int main(void) {
    double result = average(7, 8);
    printf("%.1f\n", result);
    return 0;
}

double average(int a, int b) {
    return (a + b) / 2.0;
}`,
      hint: 'Compare the two lines word by word. The first word differs.',
      shows: '7.5',
      calls: [['average(1, 2)', 1.5], ['average(4, 4)', 4]],
    }),
    fnTask('medium', 'main on top', {
      prompt: 'Turn this program round: `main` first, and the function below it. Add what is needed.',
      starter: c`#include <stdio.h>

int seconds(int hours, int minutes) {
    return hours * 3600 + minutes * 60;
}

int main(void) {
    printf("%d\n", seconds(1, 30));
    return 0;
}`,
      answer: c`#include <stdio.h>

int seconds(int hours, int minutes);

int main(void) {
    printf("%d\n", seconds(1, 30));
    return 0;
}

int seconds(int hours, int minutes) {
    return hours * 3600 + minutes * 60;
}`,
      hint: 'Move the whole function to the end, and leave its first line with a `;` at the top.',
      shows: '5400',
      calls: [['seconds(0, 1)', 60], ['seconds(2, 0)', 7200]],
      tests: [['main comes first', mainFirst]],
    }),
    fnTask('medium', 'From prototype to function', {
      prompt: 'Read the prototypes and the comments, and write both functions below `main`.',
      starter: c`#include <stdio.h>

int smaller(int a, int b);     // returns the smaller one
int range(int a, int b);       // returns how far they are apart, never negative

int main(void) {
    printf("%d %d\n", smaller(9, 4), range(4, 9));
    return 0;
}

// Write the functions here`,
      answer: c`#include <stdio.h>

int smaller(int a, int b);     // returns the smaller one
int range(int a, int b);       // returns how far they are apart, never negative

int main(void) {
    printf("%d %d\n", smaller(9, 4), range(4, 9));
    return 0;
}

int smaller(int a, int b) {
    return a < b ? a : b;
}

int range(int a, int b) {
    return a > b ? a - b : b - a;
}`,
      hint: 'Copy each prototype, and replace the `;` with a body in curly brackets. `? :` works well in both.',
      shows: '4 5',
      calls: [['smaller(-2, 3)', -2], ['smaller(3, -2)', -2], ['range(10, 3)', 7], ['range(-5, 5)', 10]],
    }),
    fnTask('hard', 'Two that call each other', {
      prompt: 'Two functions count down together: `tick` shows `tick` and calls `tock`, and `tock` shows `tock` and calls `tick`, each with one less, until 0. Only one thing is missing. Add it.',
      starter: c`#include <stdio.h>

void tick(int left) {
    if (left == 0) {
        return;
    }
    printf("tick\n");
    tock(left - 1);
}

void tock(int left) {
    if (left == 0) {
        return;
    }
    printf("tock\n");
    tick(left - 1);
}

int main(void) {
    tick(3);
    return 0;
}`,
      answer: c`#include <stdio.h>

void tock(int left);

void tick(int left) {
    if (left == 0) {
        return;
    }
    printf("tick\n");
    tock(left - 1);
}

void tock(int left) {
    if (left == 0) {
        return;
    }
    printf("tock\n");
    tick(left - 1);
}

int main(void) {
    tick(3);
    return 0;
}`,
      hint: '`tick` calls `tock`, which C doesn\'t know yet. A prototype at the top solves that.',
      shows: 'tick\ntock\ntick',
      again: { swap: [['    tick(3)', '    tick(4)']], shows: 'tick\ntock\ntick\ntock' },
    }),
    fnTask('hard', 'Promised twice', {
      prompt: 'One prototype has no function, and one function has no prototype. Both do the same job. Fix the program with as little change as possible.',
      starter: c`#include <stdio.h>

int count_digits(int n);

int main(void) {
    printf("%d\n", count_digits(4096));
    return 0;
}

int digit_count(int n) {
    int digits = 1;
    while (n >= 10) {
        n /= 10;
        digits++;
    }
    return digits;
}`,
      answer: c`#include <stdio.h>

int count_digits(int n);

int main(void) {
    printf("%d\n", count_digits(4096));
    return 0;
}

int count_digits(int n) {
    int digits = 1;
    while (n >= 10) {
        n /= 10;
        digits++;
    }
    return digits;
}`,
      hint: 'The names must be exactly the same in all three places.',
      shows: '4',
      calls: [['count_digits(7)', 1], ['count_digits(0)', 1], ['count_digits(10)', 2]],
    }),
    fnTask('expert', 'The whole plan', {
      prompt: 'Here is only `main`. Write prototypes above it and the functions below it. `area` returns width times height, `cost` returns the area times the price per square metre (both `double`), and `show_cost` shows `Paint: 90.00` for a cost.',
      starter: c`#include <stdio.h>

// Prototypes go here

int main(void) {
    show_cost(cost(4, 2.5, 9));
    return 0;
}

// Functions go here`,
      answer: c`#include <stdio.h>

double area(double width, double height);
double cost(double width, double height, double price);
void show_cost(double amount);

int main(void) {
    show_cost(cost(4, 2.5, 9));
    return 0;
}

double area(double width, double height) {
    return width * height;
}

double cost(double width, double height, double price) {
    return area(width, height) * price;
}

void show_cost(double amount) {
    printf("Paint: %.2f\n", amount);
}`,
      hint: '`cost` takes three values: the width, the height and the price. It can call `area` for the first two.',
      shows: 'Paint: 90.00',
      calls: [['area(3, 1.5)', 4.5], ['cost(2, 3, 10)', 60]],
      tests: [['main stays above the functions', mainFirst]],
    }),
    fnTask('expert', 'Without the header', {
      prompt: 'Headers are only prototypes. The function `abs` lives in `stdlib.h`, but this program doesn\'t include that. Write the prototype of `abs` yourself: it takes an `int` and returns an `int`. Then write `distance`, which returns how far two whole numbers are apart, using `abs`.',
      starter: c`#include <stdio.h>

// Write the prototype of abs and the function distance here

int main(void) {
    printf("%d\n", distance(3, 11));
    return 0;
}`,
      answer: c`#include <stdio.h>

int abs(int n);

int distance(int a, int b) {
    return abs(a - b);
}

int main(void) {
    printf("%d\n", distance(3, 11));
    return 0;
}`,
      hint: '`int abs(int n);` is all C needs to know. Then return `abs(a - b)`.',
      shows: '8',
      calls: [['distance(11, 3)', 8], ['distance(-4, 4)', 8], ['distance(5, 5)', 0]],
      tests: [['Has a prototype for abs', matches('int\\s+abs\\s*\\(\\s*int(?:\\s+\\w+)?\\s*\\)\\s*;')], ['Doesn\'t include stdlib.h', matches('^(?![\\s\\S]*stdlib)')]],
    }),
  ],
  questions: [
    mc('Which line is a prototype?', ['int add(int a, int b);', 'int add(int a, int b) {', 'add(2, 3);', 'return a + b;'], 0,
      'It is the first line of a function with a semicolon.'),
    mc('What is a prototype for?', ['It tells C about a function that comes later', 'It runs the function', 'It makes the program faster', 'It shows the function'], 0,
      'So you can call it before its body.'),
    mc('What does a header such as `stdio.h` mostly contain?', ['Prototypes', 'Comments', 'Your main function', 'The output'], 0,
      'That is how C knows `printf` and `scanf`.'),
    mc('There is a prototype, but the function was never written. What happens when you call it?', ['The program can\'t be built', 'The function returns 0', 'Nothing happens', 'main runs twice'], 0,
      'The promise isn\'t kept.', { code: c`#include <stdio.h>
int half(int n);
int main(void) {
    printf("%d\n", half(8));
    return 0;
}`, error: 'undefined symbol' }),
    mc('The prototype says `int f(int n);` and the function starts with `double f(int n)`. What do you get?', ['An error', 'The int version', 'The double version', 'Both'], 0,
      'They must agree.', { code: c`#include <stdio.h>
int f(int n);
int main(void) {
    printf("%d\n", f(8));
    return 0;
}
double f(int n) {
    return n;
}`, error: 'conflicting types' }),
    mc('May you leave out the parameter names in a prototype?', ['Yes, the types are enough', 'No, never', 'Only for void', 'Only for one parameter'], 0,
      'But names make it clearer for people.', { code: c`#include <stdio.h>
int add(int, int);
int main(void) {
    printf("%d\n", add(2, 3));
    return 0;
}
int add(int a, int b) {
    return a + b;
}`, output: '5' }),
    mc('Two functions call each other. What do you need?', ['A prototype for the one that comes second', 'Two main functions', 'A loop', 'Nothing special'], 0,
      'The first one calls a function that C hasn\'t seen yet.'),
    mc('Why do many programs have `main` at the top?', ['You see at once what the program does', 'C requires it', 'It runs faster', 'It saves lines'], 0,
      'The details come later, in the functions.'),
    qShort('Which character ends a prototype?', ';', 'Instead of a body in curly brackets.'),
  ],
})
