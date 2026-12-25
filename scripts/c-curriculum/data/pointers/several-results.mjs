// Pointers: More than one result. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, after, c, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const split = c`void split_minutes(int total, int *hours, int *minutes) {
    *hours = total / 60;
    *minutes = total % 60;
}`
const divide = c`bool divide(int a, int b, int *result) {
    if (b == 0) {
        return false;
    }
    *result = a / b;
    return true;
}`

export default makeTopic({
  id: 'several_results',
  title: 'More than one result',
  paragraphs: [
    '`return` gives back only one value. When a function has two or three results, the caller passes the addresses of variables where they should go:',
    fnExample(split, c`int h = 0, m = 0;
split_minutes(135, &h, &m);
printf("%d h %d min\n", h, m);`),
    'The first parameter goes **into** the function, and the other two bring something **out**. It helps to put them in that order.',
    'Very often a function can also fail. Then `return` says whether it worked, and the real result comes out through a pointer:',
    fnExample(divide, c`int answer = 0;
if (divide(17, 5, &answer)) {
    printf("%d\n", answer);
} else {
    printf("Not possible\n");
}`, ['stdbool.h']),
    'You have used such a function from the start: `scanf` returns how many values it could read, and puts the values themselves where you tell it to.',
    'Make the variables in the caller, and pass their addresses. A common mistake is to make only pointers: after `int *h;` there is no `int` anywhere that could hold the result.',
    'And never do it the other way round, by returning the address of a variable that was made **inside** the function. That variable disappears when the function ends.',
  ],
  sandboxCode: fnProgram(c`void min_max(const int n[], int size, int *low, int *high) {
    *low = n[0];
    *high = n[0];
    for (int i = 1; i < size; i++) {
        if (n[i] < *low) {
            *low = n[i];
        }
        if (n[i] > *high) {
            *high = n[i];
        }
    }
}`, c`int degrees[6] = {14, 9, 21, 17, 6, 12};
int coldest = 0, warmest = 0;
min_max(degrees, 6, &coldest, &warmest);
printf("From %d to %d\n", coldest, warmest);`),
  sandboxSnippets: [
    snippet('Did it work?', fnProgram(divide, c`int answer = -1;
printf("%d\n", divide(20, 4, &answer));
printf("%d\n", divide(20, 0, &answer));
printf("%d\n", answer);`, ['stdbool.h'])),
    snippet('The result of scanf', fnProgram('// Type two numbers, then try it with a word', c`int a = 0, b = 0;
int read = scanf("%d %d", &a, &b);
printf("%d values: %d and %d\n", read, a, b);`)),
    snippet('Only a pointer', fnProgram(`// Shows an error: there is no int for the results.\n${split}`, c`int *h, *m;
split_minutes(135, h, m);
printf("%d %d\n", *h, *m);`)),
    snippet('Gone', fnProgram(c`// Shows an error: x disappears with the function.
int *make(void) {
    int x = 5;
    return &x;
}`, c`printf("%d\n", *make());`)),
  ],
  readMore: CPPREF('language/functions', 'cppreference: functions'),
  challenges: [
    fnTask('easy', 'Hours and minutes', {
      prompt: 'Write a function `split_minutes` that takes a number of minutes, and the addresses for the hours and the minutes that are left.',
      write: split,
      main: c`int h = 0, m = 0;
split_minutes(200, &h, &m);
printf("%d:%02d\n", h, m);`,
      hint: 'The parameters are `int total, int *hours, int *minutes`. Use `/ 60` and `% 60`.',
      shows: '3:20',
      tests: [after('int h = 9, m = 9', 'split_minutes(59, &h, &m)', 'h == 0 && m == 59'), after('int h = 9, m = 9', 'split_minutes(1440, &h, &m)', 'h == 24 && m == 0')],
    }),
    fnTask('easy', 'Area and edge', {
      prompt: 'Write a function `rectangle` that takes the width and the height, and puts the area and the length of the edge (all four sides together) into two variables.',
      write: c`void rectangle(double width, double height, double *area, double *edge) {
    *area = width * height;
    *edge = 2 * (width + height);
}`,
      main: c`double area = 0, edge = 0;
rectangle(3, 4.5, &area, &edge);
printf("%.1f %.1f\n", area, edge);`,
      hint: 'The two results are `double *area` and `double *edge`.',
      shows: '13.5 15.0',
      tests: [after('double a = 0, e = 0', 'rectangle(2, 2, &a, &e)', 'a == 4 && e == 8'), after('double a = 0, e = 0', 'rectangle(1, 10, &a, &e)', 'a == 10 && e == 22')],
    }),
    fnTask('easy', 'Room for the results', {
      prompt: 'This gives an error, because `quotient` and `rest` point nowhere. Make them normal `int` variables, and fix the other lines of `main`.',
      starter: fnProgram(c`void divide(int a, int b, int *quotient, int *rest) {
    *quotient = a / b;
    *rest = a % b;
}`, c`int *quotient, *rest;
divide(17, 5, quotient, rest);
printf("%d, rest %d\n", *quotient, *rest);`),
      answer: fnProgram(c`void divide(int a, int b, int *quotient, int *rest) {
    *quotient = a / b;
    *rest = a % b;
}`, c`int quotient = 0, rest = 0;
divide(17, 5, &quotient, &rest);
printf("%d, rest %d\n", quotient, rest);`),
      hint: 'First `int quotient = 0, rest = 0;`. Then the call needs `&`, and `printf` no stars.',
      shows: '3, rest 2',
      again: { swap: [['17, 5', '40, 6']], shows: '6, rest 4' },
    }),
    fnTask('medium', 'Smallest and largest', {
      prompt: 'Write a function `min_max` that finds the smallest and the largest value of an array in one go. There is always at least one value.',
      write: c`void min_max(const int n[], int size, int *low, int *high) {
    *low = n[0];
    *high = n[0];
    for (int i = 1; i < size; i++) {
        if (n[i] < *low) {
            *low = n[i];
        }
        if (n[i] > *high) {
            *high = n[i];
        }
    }
}`,
      main: c`int n[5] = {8, -3, 15, 0, 7};
int low = 0, high = 0;
min_max(n, 5, &low, &high);
printf("%d %d\n", low, high);`,
      hint: 'Start with `*low = n[0];` and `*high = n[0];`, and compare the others with them.',
      shows: '-3 15',
      tests: [after('int n[1] = {4}, a = 0, b = 0', 'min_max(n, 1, &a, &b)', 'a == 4 && b == 4'), after('int n[3] = {-1, -2, -3}, a = 0, b = 0', 'min_max(n, 3, &a, &b)', 'a == -3 && b == -1')],
    }),
    fnTask('medium', 'Only if it works', {
      prompt: 'Write a function `divide` that takes two numbers and the address for the result. It returns `false` if the second one is 0, and then leaves the result alone. Otherwise it returns `true`.',
      headers: ['stdbool.h'],
      write: divide,
      main: c`int answer = 0;
if (divide(84, 2, &answer)) {
    printf("%d\n", answer);
} else {
    printf("Not possible\n");
}`,
      hint: 'Check for 0 first, and return `false` there. Only after that, write to `*result`.',
      shows: '42',
      tests: [after('int r = 7', 'divide(5, 0, &r)', 'r == 7'), ['divide returns false for 0 and true otherwise', JSON.stringify({ expr: '({ int r = 0; !divide(1, 0, &r) && divide(1, 1, &r); })' })]],
      again: { swap: [['84, 2', '84, 0']], shows: 'Not possible' },
    }),
    fnTask('medium', 'Letters and digits', {
      prompt: 'Write a function `count_kinds` that counts the letters and the digits in a text, and gives back both numbers.',
      headers: ['ctype.h'],
      write: c`void count_kinds(const char text[], int *letters, int *digits) {
    *letters = 0;
    *digits = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if (isalpha(text[i])) {
            (*letters)++;
        } else if (isdigit(text[i])) {
            (*digits)++;
        }
    }
}`,
      main: c`int letters = 0, digits = 0;
count_kinds("Route 66, exit 7b", &letters, &digits);
printf("%d letters, %d digits\n", letters, digits);`,
      hint: 'Set both to 0 first: the caller\'s variables may hold anything. Count with `(*letters)++;`, with brackets.',
      shows: '10 letters, 3 digits',
      tests: [after('int l = 50, d = 50', 'count_kinds("a1b", &l, &d)', 'l == 2 && d == 1'), after('int l = 5, d = 5', 'count_kinds("", &l, &d)', 'l == 0 && d == 0')],
    }),
    fnTask('hard', 'Reading a time', {
      prompt: 'Write a function `read_time` that takes a text such as `"18:30"` and the addresses for hour and minute. If it is a real time, it fills in both and returns `true`. Otherwise it returns `false` and leaves the caller\'s variables alone.',
      headers: ['stdbool.h'],
      write: c`bool read_time(const char text[], int *hour, int *minute) {
    int h = 0, m = 0;
    if (sscanf(text, "%d:%d", &h, &m) != 2) {
        return false;
    }
    if (h < 0 || h > 23 || m < 0 || m > 59) {
        return false;
    }
    *hour = h;
    *minute = m;
    return true;
}`,
      main: c`int hour = 0, minute = 0;
if (read_time("18:30", &hour, &minute)) {
    printf("%d minutes\n", hour * 60 + minute);
} else {
    printf("Not a time\n");
}`,
      hint: 'Read into two variables of your own first. Only when both are fine, copy them to `*hour` and `*minute`.',
      shows: '1110 minutes',
      again: { swap: [['"18:30"', '"25:00"']], shows: 'Not a time' },
      tests: [after('int h = 1, m = 2', 'read_time("12:75", &h, &m)', 'h == 1 && m == 2'), after('int h = 1, m = 2', 'read_time("0:05", &h, &m)', 'h == 0 && m == 5'), after('int h = 1, m = 2', 'read_time("noon", &h, &m)', 'h == 1 && m == 2')],
    }),
    fnTask('hard', 'Simpler fractions', {
      prompt: 'Write a function `simplify` that takes the addresses of the two numbers of a fraction, and makes them as small as possible: 6/8 becomes 3/4. Divide both by their greatest common divisor, which `gcd` gives you.',
      above: c`int gcd(int a, int b) {
    while (b != 0) {
        int rest = a % b;
        a = b;
        b = rest;
    }
    return a;
}`,
      write: c`void simplify(int *top, int *bottom) {
    int divisor = gcd(*top, *bottom);
    *top /= divisor;
    *bottom /= divisor;
}`,
      main: c`int top = 6, bottom = 8;
simplify(&top, &bottom);
printf("%d/%d\n", top, bottom);`,
      hint: 'Keep the divisor in a variable first. If you call `gcd` again after changing `*top`, the result is different.',
      shows: '3/4',
      tests: [after('int a = 100, b = 25', 'simplify(&a, &b)', 'a == 4 && b == 1'), after('int a = 7, b = 9', 'simplify(&a, &b)', 'a == 7 && b == 9')],
    }),
    fnTask('expert', 'The longest run', {
      prompt: 'Write a function `longest_run` that looks for the longest row of equal values in an array. It gives back at which index it starts and how long it is. When two are equally long, the first one counts. There is always at least one value.',
      write: c`void longest_run(const int n[], int size, int *start, int *length) {
    *start = 0;
    *length = 1;
    int begin = 0;
    for (int i = 1; i < size; i++) {
        if (n[i] != n[i - 1]) {
            begin = i;
        }
        if (i - begin + 1 > *length) {
            *length = i - begin + 1;
            *start = begin;
        }
    }
}`,
      main: c`int n[8] = {4, 4, 7, 7, 7, 1, 7, 7};
int start = 0, length = 0;
longest_run(n, 8, &start, &length);
printf("%d values from index %d\n", length, start);`,
      hint: 'Remember in a normal variable where the current run began. A different value begins a new one. When the current run is longer than `*length`, change both results.',
      shows: '3 values from index 2',
      tests: [after('int n[3] = {1, 2, 3}, s = 9, l = 9', 'longest_run(n, 3, &s, &l)', 's == 0 && l == 1'), after('int n[4] = {1, 5, 5, 5}, s = 9, l = 9', 'longest_run(n, 4, &s, &l)', 's == 1 && l == 3'), after('int n[1] = {8}, s = 9, l = 9', 'longest_run(n, 1, &s, &l)', 's == 0 && l == 1')],
    }),
    fnTask('expert', 'No, one or two solutions', {
      prompt: 'Write a function `solve` for equations of the form ax² + bx + c = 0, where a isn\'t 0. It returns how many solutions there are (0, 1 or 2), and puts them in two variables, the smaller one first. With one solution, only the first is filled in. Work out d = b² - 4ac: below 0 there is none, at 0 there is one, -b / 2a, and above 0 there are two, (-b ± √d) / 2a.',
      headers: ['math.h'],
      write: c`int solve(double a, double b, double c, double *first, double *second) {
    double d = b * b - 4 * a * c;
    if (d < 0) {
        return 0;
    }
    if (d == 0) {
        *first = -b / (2 * a);
        return 1;
    }
    *first = (-b - sqrt(d)) / (2 * a);
    *second = (-b + sqrt(d)) / (2 * a);
    if (*first > *second) {
        double kept = *first;
        *first = *second;
        *second = kept;
    }
    return 2;
}`,
      main: c`double x1 = 0, x2 = 0;
int count = solve(1, -5, 6, &x1, &x2);
printf("%d: %.1f %.1f\n", count, x1, x2);`,
      hint: 'Use `sqrt` from `math.h`. When `a` is negative, the two solutions come out the other way round, so compare them at the end.',
      shows: '2: 2.0 3.0',
      calls: [['({ double p, q; solve(1, 0, 1, &p, &q); })', 0], ['({ double p, q; solve(1, 2, 1, &p, &q); })', 1]],
      tests: [after('double p = 0, q = 0', 'solve(-1, 0, 4, &p, &q)', 'p == -2 && q == 2'), after('double p = 0, q = 7', 'solve(1, 2, 1, &p, &q)', 'p == -1 && q == 7')],
    }),
  ],
  questions: [
    mc('How does a function give back two results?', ['Through the addresses of two variables', 'return a, b;', 'With two return lines', 'It can\'t'], 0,
      'Or one with `return` and one through a pointer.'),
    mc('What does `scanf` put into your variables, and what does it return?', ['The values, and how many it could read', 'How many it read, and the values', 'Only the values', 'The addresses'], 0,
      'It works just like the functions in this stage.'),
    mc('What is wrong with `int *h; split(90, h);`?', ['There is no int for the result', 'h needs a value of 90', 'split must return something', 'Nothing'], 0,
      'Make an `int h = 0;` and pass `&h`.', fnFails('uninitialized', 'void split(int total, int *hours) { *hours = total / 60; }', c`int *h;
split(90, h);`)),
    mc('What does this show?\n\n```\nvoid both(int n, int *a, int *b) {\n    *a = n + 1;\n    *b = n * 2;\n}\n\nint main(void) {\n    int x = 0, y = 0;\n    both(5, &x, &y);\n    printf("%d %d\\n", x, y);\n    return 0;\n}\n```', ['6 10', '5 5', '0 0', '10 6'], 0,
      '5 + 1 and 5 * 2.', fnGives('6 10', c`void both(int n, int *a, int *b) {
    *a = n + 1;
    *b = n * 2;
}`, c`int x = 0, y = 0;
both(5, &x, &y);
printf("%d %d\n", x, y);`)),
    mc('Why may a function not return the address of its own variable?', ['The variable disappears when the function ends', 'Addresses can\'t be returned', 'It has no name outside', 'It is too long'], 0,
      'The place is used for something else soon after.', fnFails('address of stack memory', c`int *make(void) {
    int x = 1;
    return &x;
}`, 'printf("%d\\n", *make());')),
    mc('A function returns `false` when it fails. What should happen to the result variables?', ['They stay as they were', 'They become 0', 'They become -1', 'They are deleted'], 0,
      'So the caller isn\'t surprised.'),
    mc('A function counts with `(*count)++`. What must it do first?', ['Set *count to 0', 'Set count to 0', 'Read *count', 'Nothing'], 0,
      'The caller\'s variable could hold any number.'),
    mc('In `min_max(n, 5, &low, &high)`, why is there no `&` before `n`?', ['n is an array', 'n doesn\'t change', 'n comes first', 'It is a mistake'], 0,
      'The name of an array already gives its address.'),
    qShort('`split_minutes(90, &h, &m);` puts the hours in `h` and the rest in `m`. What is `m`?', '30', '90 minutes are 1 hour and 30 minutes.', fnGives('30', split, c`int h = 0, m = 0;
split_minutes(90, &h, &m);
printf("%d\n", m);`)),
  ],
})
