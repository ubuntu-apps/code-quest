// Structs: Structs and functions. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const POINT = c`typedef struct {
    int x;
    int y;
} Point;`
const RECT = c`typedef struct {
    double width;
    double height;
} Rectangle;`
const TIME = c`typedef struct {
    int hour;
    int minute;
} Time;`
const FRACTION = c`typedef struct {
    int top;
    int bottom;
} Fraction;`
const add = c`Point add(Point a, Point b) {
    Point sum = {a.x + b.x, a.y + b.y};
    return sum;
}`
const gcd = c`int gcd(int a, int b) {
    while (b != 0) {
        int rest = a % b;
        a = b;
        b = rest;
    }
    return a;
}`

export default makeTopic({
  id: 'struct_functions',
  title: 'Structs and functions',
  paragraphs: [
    'A struct can be a parameter. One value goes in, and the function has all its members:',
    fnExample(`${RECT}\n\n${c`double area(Rectangle r) {
    return r.width * r.height;
}`}`, c`Rectangle garden = {12.5, 8};
printf("%.1f\n", area(garden));`),
    'A struct can also be the **answer**. That is great when a function has two or three results. You no longer need pointers for them:',
    fnExample(`${POINT}\n\n${add}`, c`Point a = {1, 2}, b = {10, 20};
Point c = add(a, b);
printf("%d %d\n", c.x, c.y);`),
    'Often you can write it shorter, without a variable: `return (Point){a.x + b.x, a.y + b.y};`.',
    'The function gets a **copy**, as with numbers. If it changes a member, the caller\'s struct stays the same. So `p = move(p, 5);` must store the answer.',
    'Returning a struct is safe, although it was made inside the function: the caller gets a copy of it. (Only the **address** of such a variable would be worth nothing.)',
    'The type must come above every function that uses it. So a program usually has this order: headers, types, functions, `main`.',
  ],
  sandboxCode: fnProgram(`${TIME}\n\n${c`Time add_minutes(Time t, int minutes) {
    int all = t.hour * 60 + t.minute + minutes;
    return (Time){all / 60 % 24, all % 60};
}

void show(Time t) {
    printf("%02d:%02d\n", t.hour, t.minute);
}`}`, c`Time start = {22, 40};
Time end = add_minutes(start, 95);
show(start);
show(end);`),
  sandboxSnippets: [
    snippet('Only a copy', fnProgram(`${POINT}\n\n${c`void to_zero(Point p) {
    p.x = 0;
    p.y = 0;
}`}`, c`Point p = {3, 4};
to_zero(p);
printf("%d %d\n", p.x, p.y);`)),
    snippet('Store the answer', fnProgram(`${POINT}\n\n${c`Point move(Point p, int right) {
    p.x += right;
    return p;
}`}`, c`Point p = {3, 4};
p = move(p, 10);
printf("%d %d\n", p.x, p.y);`)),
    snippet('One after the other', fnProgram(`${POINT}\n\n${add}`, c`Point a = {1, 1};
Point b = add(add(a, a), a);
printf("%d %d\n", b.x, b.y);
printf("%d\n", add(a, b).x);`)),
    snippet('Too late', fnProgram(`// Shows an error: the type comes after the function.\nint sum(Point p) {\n    return p.x + p.y;\n}\n\n${POINT}`, c`Point p = {1, 2};
printf("%d\n", sum(p));`)),
  ],
  readMore: CPPREF('language/struct', 'cppreference: struct'),
  challenges: [
    fnTask('easy', 'Total price', {
      prompt: 'Write a function `total` that takes a `Product` and returns its price times its count.',
      above: c`typedef struct {
    double price;
    int count;
} Product;`,
      write: c`double total(Product p) {
    return p.price * p.count;
}`,
      main: c`Product pens = {0.75, 12};
printf("%.2f\n", total(pens));`,
      hint: 'The parameter is `Product p`, and the members are `p.price` and `p.count`.',
      shows: '9.00',
      calls: [['total((Product){2.5, 2})', 5], ['total((Product){9, 0})', 0]],
    }),
    fnTask('easy', 'Show a time', {
      prompt: 'Write a function `show` that shows a `Time` like this: `07:05`. Both numbers have two digits.',
      above: TIME,
      write: c`void show(Time t) {
    printf("%02d:%02d\n", t.hour, t.minute);
}`,
      main: c`Time breakfast = {7, 5};
Time supper = {18, 30};
show(breakfast);
show(supper);`,
      hint: 'It returns nothing, so its type is `void`. Use `%02d` twice.',
      shows: '07:05\n18:30',
      again: { swap: [['{7, 5}', '{10, 0}']], shows: '10:00\n18:30' },
    }),
    fnTask('easy', 'Store the answer', {
      prompt: '`move` returns a new point, but `main` doesn\'t use it. Fix `main`, so that it shows `8 4`.',
      starter: fnProgram(`${POINT}\n\n${c`Point move(Point p, int right) {
    p.x += right;
    return p;
}`}`, c`Point p = {3, 4};
move(p, 5);
printf("%d %d\n", p.x, p.y);`),
      answer: fnProgram(`${POINT}\n\n${c`Point move(Point p, int right) {
    p.x += right;
    return p;
}`}`, c`Point p = {3, 4};
p = move(p, 5);
printf("%d %d\n", p.x, p.y);`),
      hint: 'The function works with a copy. Write `p = move(p, 5);`.',
      shows: '8 4',
      again: { swap: [['{3, 4}', '{0, 1}']], shows: '5 1' },
    }),
    fnTask('medium', 'Add two points', {
      prompt: 'Write a function `add` that returns a new point: x is the sum of both x, and y the sum of both y.',
      above: POINT,
      write: add,
      main: c`Point a = {2, 3}, b = {10, -1};
Point sum = add(a, b);
printf("%d %d\n", sum.x, sum.y);`,
      hint: 'The return type is `Point`. Make a `Point sum`, or return `(Point){…}` right away.',
      shows: '12 2',
      calls: [['add((Point){1, 2}, (Point){3, 4}).x', 4], ['add((Point){1, 2}, (Point){3, 4}).y', 6]],
    }),
    fnTask('medium', 'From minutes to a time', {
      prompt: 'Write a function `to_time` that turns a number of minutes since midnight into a `Time`: 135 becomes 2:15.',
      above: TIME,
      write: c`Time to_time(int minutes) {
    return (Time){minutes / 60, minutes % 60};
}`,
      main: c`Time t = to_time(135);
printf("%d:%02d\n", t.hour, t.minute);`,
      hint: 'The hours are `minutes / 60`, and the rest is `minutes % 60`.',
      shows: '2:15',
      calls: [['to_time(59).hour', 0], ['to_time(59).minute', 59], ['to_time(1439).hour', 23], ['to_time(600).minute', 0]],
    }),
    fnTask('medium', 'Which comes first?', {
      prompt: 'Write a function `is_before` that returns `true` if the first time is earlier than the second. Two equal times give `false`.',
      headers: ['stdbool.h'],
      above: TIME,
      write: c`bool is_before(Time a, Time b) {
    if (a.hour != b.hour) {
        return a.hour < b.hour;
    }
    return a.minute < b.minute;
}`,
      main: c`Time a = {9, 50}, b = {10, 5};
printf("%s\n", is_before(a, b) ? "a" : "b");`,
      hint: 'The hour decides. Only when the hours are equal, look at the minutes.',
      shows: 'a',
      calls: [['is_before((Time){10, 5}, (Time){9, 50})', false], ['is_before((Time){8, 1}, (Time){8, 2})', true], ['is_before((Time){8, 2}, (Time){8, 2})', false]],
    }),
    fnTask('hard', 'Smallest and largest', {
      prompt: 'Make a type `Range` with the members `low` and `high`. Then write a function `find_range` that takes an array of `int` and its size, and returns the smallest and the largest value as a `Range`. There is always at least one value.',
      write: c`typedef struct {
    int low;
    int high;
} Range;

Range find_range(const int n[], int size) {
    Range range = {n[0], n[0]};
    for (int i = 1; i < size; i++) {
        if (n[i] < range.low) {
            range.low = n[i];
        }
        if (n[i] > range.high) {
            range.high = n[i];
        }
    }
    return range;
}`,
      main: c`int n[5] = {4, -2, 9, 0, 7};
Range r = find_range(n, 5);
printf("%d to %d\n", r.low, r.high);`,
      hint: 'Start with `Range range = {n[0], n[0]};`, compare all values, and return the whole struct.',
      shows: '-2 to 9',
      calls: [['find_range([5], 1).high', 5], ['find_range([-3, -8], 2).low', -8], ['find_range([-3, -8], 2).high', -3]],
    }),
    fnTask('hard', 'Later that day', {
      prompt: 'Write a function `add_minutes` that returns the time a number of minutes later. After 23:59 comes 0:00. The number of minutes is never negative, but it can be more than a day.',
      above: TIME,
      write: c`Time add_minutes(Time t, int minutes) {
    int all = t.hour * 60 + t.minute + minutes;
    return (Time){all / 60 % 24, all % 60};
}`,
      main: c`Time t = add_minutes((Time){23, 30}, 45);
printf("%d:%02d\n", t.hour, t.minute);`,
      hint: 'Work with minutes since midnight. Then the hour is `all / 60 % 24`.',
      shows: '0:15',
      calls: [['add_minutes((Time){1, 0}, 0).hour', 1], ['add_minutes((Time){10, 10}, 1440).hour', 10], ['add_minutes((Time){10, 10}, 1440).minute', 10], ['add_minutes((Time){10, 50}, 10).hour', 11]],
    }),
    fnTask('expert', 'Add fractions', {
      prompt: 'Write `add` for two fractions. The result must be as simple as possible: 1/4 + 1/4 is 1/2. All numbers are above 0. The function `gcd` is ready.',
      above: `${FRACTION}\n\n${gcd}`,
      write: c`Fraction add(Fraction a, Fraction b) {
    int top = a.top * b.bottom + b.top * a.bottom;
    int bottom = a.bottom * b.bottom;
    int divisor = gcd(top, bottom);
    return (Fraction){top / divisor, bottom / divisor};
}`,
      main: c`Fraction sum = {1, 4};
for (int i = 0; i < 3; i++) {
    sum = add(sum, (Fraction){1, 4});
    printf("%d/%d\n", sum.top, sum.bottom);
}`,
      hint: 'a/b + c/d is (a·d + c·b) / (b·d). Divide the top and the bottom by their `gcd`.',
      shows: '1/2\n3/4\n1/1',
      calls: [['add((Fraction){1, 2}, (Fraction){1, 3}).top', 5], ['add((Fraction){1, 2}, (Fraction){1, 3}).bottom', 6], ['add((Fraction){5, 6}, (Fraction){1, 6}).bottom', 1]],
    }),
    fnTask('expert', 'Where they overlap', {
      prompt: 'A `Span` goes from `start` to `end`. Write a function `overlap` that returns the part that two spans share. If they share nothing, or only touch, it returns a span with 0 and 0.',
      above: c`typedef struct {
    int start;
    int end;
} Span;`,
      write: c`Span overlap(Span a, Span b) {
    Span both = {
        a.start > b.start ? a.start : b.start,
        a.end < b.end ? a.end : b.end
    };
    if (both.start >= both.end) {
        return (Span){0, 0};
    }
    return both;
}`,
      main: c`Span ann = {9, 14}, ben = {12, 17};
Span both = overlap(ann, ben);
printf("%d to %d\n", both.start, both.end);`,
      hint: 'It begins at the later start, and ends at the earlier end. If it would begin after its end, there is none.',
      shows: '12 to 14',
      tests: [
        ['One span inside the other', isTrue('({ Span s = overlap((Span){1, 10}, (Span){3, 4}); s.start == 3 && s.end == 4; })')],
        ['Spans that only touch', isTrue('({ Span s = overlap((Span){1, 3}, (Span){3, 5}); s.start == 0 && s.end == 0; })')],
        ['Spans far apart', isTrue('({ Span s = overlap((Span){8, 9}, (Span){1, 2}); s.start == 0 && s.end == 0; })')],
      ],
    }),
  ],
  questions: [
    mc('What does a function get when a struct is its parameter?', ['A copy of the whole struct', 'The address of the struct', 'Only the first member', 'The names of the members'], 0,
      'So it can\'t change the caller\'s struct.', fnGives('3', `${POINT}\n\nvoid change(Point p) { p.x = 9; }`, c`Point p = {3, 4};
change(p);
printf("%d\n", p.x);`)),
    mc('How can a function give back two numbers?', ['It returns a struct with two members', 'return a, b;', 'It uses return twice', 'It can\'t'], 0,
      'Or, as in the last quest, with two pointers.'),
    mc('May a function return a struct that it made itself?', ['Yes, the caller gets a copy', 'No, it disappears', 'Only if it is const', 'Only with a pointer'], 0,
      'Only its address must not be returned.'),
    mc('Where must the type stand?', ['Above the functions that use it', 'Inside main', 'At the end of the program', 'Anywhere'], 0,
      'C reads from top to bottom.', fnFails('unknown type name', `int f(Point p) { return p.x; }\n${POINT}`, 'printf("x\\n");')),
    mc('`Point move(Point p);` What does the line `move(p);` alone change?', ['Nothing, the answer isn\'t stored', 'The point p', 'Both members', 'It is an error'], 0,
      'Write `p = move(p);`.'),
    mc('What does `return (Point){1, 2};` do?', ['It returns a new point', 'It returns two numbers', 'It changes a point', 'It is an error'], 0,
      'A struct without a name.', fnGives('1 2', `${POINT}\n\nPoint make(void) { return (Point){1, 2}; }`, c`Point p = make();
printf("%d %d\n", p.x, p.y);`)),
    mc('What does `add(a, b).x` mean?', ['The x of the answer', 'The x of a', 'The x of b', 'It is an error'], 0,
      'You can take a member of the answer right away.'),
    mc('What is good about `area(garden)` instead of `area(width, height)`?', ['The values that belong together stay together', 'It is faster', 'The garden can change', 'It needs no type'], 0,
      'You can\'t mix them up.'),
    qShort('`Point add(Point a, Point b)` adds both x and both y. What is `add((Point){1, 5}, (Point){2, 6}).y`?', '11', '5 + 6.', fnGives('11', `${POINT}\n\n${add}`, 'printf("%d\\n", add((Point){1, 5}, (Point){2, 6}).y);')),
  ],
})
