// Bigger programs: Macros, and why to be careful. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'macros',
  title: 'Macros, and their traps',
  paragraphs: [
    'A `#define` can also have parameters. Then it looks like a function, and is called a **macro**. You will see many of them in the code of others:',
    fnExample('#define SQUARE(x) ((x) * (x))', c`printf("%d\n", SQUARE(5));
printf("%d\n", SQUARE(2 + 3));
printf("%.2f\n", SQUARE(1.5));`),
    'But it is no function. The text `SQUARE(2 + 3)` is replaced by `((2 + 3) * (2 + 3))`. So there are two rules:\n\n```text\n1  brackets around each parameter\n2  brackets around all of it\n```',
    'Without the inner brackets, `x * x` would become `2 + 3 * 2 + 3`, which is 11. No space may stand between the name and the `(`.',
    'There is one trap that no brackets can help against: a parameter that stands there twice is also **worked out** twice. `SQUARE(next())` calls `next` two times.',
    'So use a function whenever you can. The compiler checks its types, everything is worked out once, and errors point to the right line. A macro is only worth it for something that a function can\'t do. For example, `COUNT(a)` below works for an array of any type:',
    fnExample('#define COUNT(a) ((int)(sizeof(a) / sizeof((a)[0])))', c`int numbers[] = {4, 8, 15};
double prices[] = {1.5, 2.5};
printf("%d %d\n", COUNT(numbers), COUNT(prices));`),
    'Inside a macro, `#x` is the parameter as a **text**. With it, a program can show its own code: `#define SHOW(x) printf("%s = %d\\n", #x, x)`.',
  ],
  sandboxCode: fnProgram(c`#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define SHOW(x) printf("%s = %d\n", #x, x)`, c`int width = 4, height = 7;
SHOW(width);
SHOW(width * height);
SHOW(MAX(width, height));`),
  sandboxSnippets: [
    snippet('Without brackets', fnProgram(c`#define BAD(x) x * x
#define GOOD(x) ((x) * (x))`, c`printf("%d\n", BAD(2 + 3));
printf("%d\n", GOOD(2 + 3));`)),
    snippet('Worked out twice', fnProgram(c`#define SQUARE(x) ((x) * (x))

int calls = 0;

int five(void) {
    calls++;
    return 5;
}`, c`printf("%d\n", SQUARE(five()));
printf("%d calls\n", calls);`)),
    snippet('A function instead', fnProgram(c`int calls = 0;

int five(void) {
    calls++;
    return 5;
}

int square(int x) {
    return x * x;
}`, c`printf("%d\n", square(five()));
printf("%d call\n", calls);`)),
  ],
  readMore: CPPREF('preprocessor/replace', 'cppreference: macros'),
  challenges: [
    fnTask('easy', 'Your first macro', {
      prompt: 'Write a macro `DOUBLE(x)` that gives twice its parameter. Mind the brackets.',
      starter: fnProgram('// Write the macro here', c`printf("%d\n", DOUBLE(4));
printf("%d\n", 10 - DOUBLE(1 + 2));`),
      answer: fnProgram('#define DOUBLE(x) ((x) * 2)', c`printf("%d\n", DOUBLE(4));
printf("%d\n", 10 - DOUBLE(1 + 2));`),
      hint: '`#define DOUBLE(x) ((x) * 2)`: brackets around `x`, and around all of it.',
      shows: '8\n4',
      calls: [['DOUBLE(1.5)', 3], ['100 / DOUBLE(5)', 10]],
    }),
    fnTask('easy', 'Two pairs of brackets', {
      prompt: 'This macro should give the area of a rectangle, but the results are wrong. Repair only the macro.',
      starter: fnProgram('#define AREA(w, h) w * h', c`int border = 1;
printf("%d\n", AREA(3 + border, 5 + border));
printf("%d\n", 120 / AREA(3, 4));`),
      answer: fnProgram('#define AREA(w, h) ((w) * (h))', c`int border = 1;
printf("%d\n", AREA(3 + border, 5 + border));
printf("%d\n", 120 / AREA(3, 4));`),
      hint: 'Each parameter needs brackets, and the whole macro as well.',
      shows: '24\n10',
      again: { swap: [['border = 1', 'border = 2']], shows: '35\n10' },
      tests: [['It is still a macro', matches('#\\s*define\\s+AREA\\(')]],
    }),
    fnTask('easy', 'The smaller one', {
      prompt: 'Write a macro `MIN(a, b)` that gives the smaller value. Because it is a macro, it works for `int` and for `double`.',
      starter: fnProgram('// Write the macro here', c`printf("%d\n", MIN(8, 3));
printf("%.1f\n", MIN(1.5, 2.5));`),
      answer: fnProgram('#define MIN(a, b) ((a) < (b) ? (a) : (b))', c`printf("%d\n", MIN(8, 3));
printf("%.1f\n", MIN(1.5, 2.5));`),
      hint: 'The `? :` shortcut: `((a) < (b) ? (a) : (b))`.',
      shows: '3\n1.5',
      calls: [['MIN(-1, -2)', -2], ['MIN(5, 5) + 1', 6], ['MIN(2 + 2, 9)', 4]],
    }),
    fnTask('medium', 'Better a function', {
      prompt: 'The macro calls `read_sensor` twice, so the program counts two readings and mixes them. Replace the macro by a function with the name `square`, and use it in `main`.',
      above: '',
      starter: fnProgram(c`#define SQUARE(x) ((x) * (x))

int readings = 0;

int read_sensor(void) {
    readings++;
    return 3 + readings;
}`, c`printf("%d\n", SQUARE(read_sensor()));
printf("%d reading\n", readings);`),
      answer: fnProgram(c`int square(int x) {
    return x * x;
}

int readings = 0;

int read_sensor(void) {
    readings++;
    return 3 + readings;
}`, c`printf("%d\n", square(read_sensor()));
printf("%d reading\n", readings);`),
      hint: '`int square(int x) { return x * x; }`. A function works out its parameter once, before it starts.',
      shows: '16\n1 reading',
      again: { swap: [['return 3 +', 'return 5 +']], shows: '36\n1 reading' },
      calls: [['square(-4)', 16]],
    }),
    fnTask('medium', 'Count any array', {
      prompt: 'Write the macro `COUNT(a)`, which gives the number of values in an array of any type, as an `int`.',
      starter: fnProgram('// Write the macro here', c`int numbers[] = {4, 8, 15, 16};
char word[] = "hello";
printf("%d\n", COUNT(numbers));
printf("%d\n", COUNT(word));`),
      answer: fnProgram('#define COUNT(a) ((int)(sizeof(a) / sizeof((a)[0])))', c`int numbers[] = {4, 8, 15, 16};
char word[] = "hello";
printf("%d\n", COUNT(numbers));
printf("%d\n", COUNT(word));`),
      hint: 'The size of all of it, divided by the size of the first one: `sizeof(a) / sizeof((a)[0])`. Make it an `int`.',
      shows: '4\n6',
      again: { swap: [['{4, 8, 15, 16}', '{4}']], shows: '1\n6' },
      tests: [['Works for double', isTrue('({ double d[7]; COUNT(d) == 7; })')]],
    }),
    fnTask('medium', 'Show the code', {
      prompt: 'Write a macro `SHOW(x)` that shows a calculation with an `int` result, and its value, such as `2 + 3 is 5`.',
      starter: fnProgram('// Write the macro here', c`int apples = 6;
SHOW(apples);
SHOW(apples * 2 + 1);`),
      answer: fnProgram(c`#define SHOW(x) printf("%s is %d\n", #x, x)`, c`int apples = 6;
SHOW(apples);
SHOW(apples * 2 + 1);`),
      hint: '`#x` is the text, and `x` the value: `printf("%s is %d\\n", #x, x)`. No semicolon at the end of the macro.',
      shows: 'apples is 6\napples * 2 + 1 is 13',
      again: { swap: [['apples = 6', 'apples = 0']], shows: 'apples is 0\napples * 2 + 1 is 1' },
    }),
    fnTask('hard', 'Inside or not?', {
      prompt: 'Write a macro `BETWEEN(x, low, high)` that is true (1) if `x` is from `low` to `high`, both included, and otherwise 0. It must also work with `!` before it.',
      starter: fnProgram('// Write the macro here', c`int age = 12;
printf("%d\n", BETWEEN(age, 6, 12));
printf("%d\n", !BETWEEN(age + 1, 6, 12));`),
      answer: fnProgram('#define BETWEEN(x, low, high) ((x) >= (low) && (x) <= (high))', c`int age = 12;
printf("%d\n", BETWEEN(age, 6, 12));
printf("%d\n", !BETWEEN(age + 1, 6, 12));`),
      hint: '`((x) >= (low) && (x) <= (high))`. Without the outer brackets, `!` would belong only to the first part.',
      shows: '1\n1',
      again: { swap: [['age = 12', 'age = 5']], shows: '0\n0' },
      calls: [['BETWEEN(2.5, 2, 3)', true], ['BETWEEN(4, 5, 6)', false], ['BETWEEN(7, 5, 6)', false]],
    }),
    fnTask('hard', 'Which one is wrong?', {
      prompt: 'The program should show the larger of the two next numbers and how many were read: `7` and `2 numbers`. But the macro reads three. Repair `main`, and leave the macro and `next` as they are.',
      starter: fnProgram(c`#define MAX(a, b) ((a) > (b) ? (a) : (b))

int numbers[] = {7, 4, 9, 1}, position = 0;

int next(void) {
    position++;
    return numbers[position - 1];
}`, c`printf("%d\n", MAX(next(), next()));
printf("%d numbers\n", position);`),
      answer: fnProgram(c`#define MAX(a, b) ((a) > (b) ? (a) : (b))

int numbers[] = {7, 4, 9, 1}, position = 0;

int next(void) {
    position++;
    return numbers[position - 1];
}`, c`int first = next();
int second = next();
printf("%d\n", MAX(first, second));
printf("%d numbers\n", position);`),
      hint: 'Call `next` first, and keep both numbers in variables. A macro should never get something that changes anything.',
      shows: '7\n2 numbers',
      again: { swap: [['{7, 4, 9, 1}', '{2, 6, 1, 1}']], shows: '6\n2 numbers' },
      tests: [['MAX is still there', matches('#\\s*define\\s+MAX\\(a, b\\)[\\s\\S]*MAX\\s*\\(')]],
    }),
    fnTask('expert', 'Two lines in a macro', {
      prompt: 'Write a macro `SWAP(type, a, b)` that swaps two variables of any type. It has several commands, so put them between `do {` and `} while (0)`. In this way it behaves like one command, also after an `if` without curly brackets. A line of a macro goes on in the next one with a `\\` at its end.',
      starter: fnProgram('// Write the macro here', c`int a = 1, b = 2;
double x = 0.5, y = 1.5;
if (a < b)
    SWAP(int, a, b);
else
    printf("no swap\n");
SWAP(double, x, y);
printf("%d %d\n", a, b);
printf("%.1f %.1f\n", x, y);`),
      answer: fnProgram(c`#define SWAP(type, a, b) do { \
    type old = (a);           \
    (a) = (b);                \
    (b) = old;                \
} while (0)`, c`int a = 1, b = 2;
double x = 0.5, y = 1.5;
if (a < b)
    SWAP(int, a, b);
else
    printf("no swap\n");
SWAP(double, x, y);
printf("%d %d\n", a, b);
printf("%.1f %.1f\n", x, y);`),
      hint: 'Inside: `type old = (a); (a) = (b); (b) = old;`. After `while (0)` there is no semicolon: that comes with the call. Behind a `\\`, there may be nothing, not even a space.',
      shows: '2 1\n1.5 0.5',
      again: { swap: [['a = 1, b = 2', 'a = 5, b = 2']], shows: 'no swap\n5 2\n1.5 0.5' },
    }),
    fnTask('expert', 'One list for everything', {
      prompt: 'A well-known trick keeps an enum and its words together: `FRUITS` is one list, and `X` is defined differently each time. Here `X(name)` already makes the enum. Define `X` a second time, so that `WORDS` gets the texts. The check adds a fruit in **one** place.',
      starter: fnProgram(c`#define FRUITS X(APPLE) X(PEAR) X(PLUM)

#define X(name) name,
typedef enum { FRUITS FRUIT_COUNT } Fruit;
#undef X

const char *WORDS[] = {"APPLE"};`, c`for (int i = 0; i < FRUIT_COUNT; i++) {
    printf("%d %s\n", i, WORDS[i]);
}`),
      answer: fnProgram(c`#define FRUITS X(APPLE) X(PEAR) X(PLUM)

#define X(name) name,
typedef enum { FRUITS FRUIT_COUNT } Fruit;
#undef X

#define X(name) #name,
const char *WORDS[] = {FRUITS};
#undef X`, c`for (int i = 0; i < FRUIT_COUNT; i++) {
    printf("%d %s\n", i, WORDS[i]);
}`),
      hint: '`#name` makes a text out of the name: `#define X(name) #name,`. Then the array is simply `{FRUITS}`.',
      shows: '0 APPLE\n1 PEAR\n2 PLUM',
      again: { swap: [['X(PLUM)', 'X(PLUM) X(FIG)']], shows: '0 APPLE\n1 PEAR\n2 PLUM\n3 FIG' },
    }),
  ],
  questions: [
    mc('What does C do with `SQUARE(5)` after `#define SQUARE(x) ((x) * (x))`?', ['It replaces the text by ((5) * (5))', 'It calls a function', 'It makes a variable', 'It shows 25'], 0,
      'A macro only replaces text.'),
    mc('What does this show?\n\n```\n#define TWICE(x) x * 2\nprintf("%d\\n", TWICE(3 + 1));\n```', ['5', '8', '7', '6'], 0,
      'It becomes `3 + 1 * 2`.', fnGives('5', '#define TWICE(x) x * 2', c`printf("%d\n", TWICE(3 + 1));`)),
    mc('Where do the brackets belong in a macro?', ['Around each parameter and around all of it', 'Only around all of it', 'Only around the name', 'Nowhere'], 0,
      'Then it works in every calculation.'),
    mc('`#define SQUARE(x) ((x) * (x))` and `SQUARE(next())`. How often is `next` called?', ['Twice', 'Once', 'Never', 'It is an error'], 0,
      'The parameter stands there twice.'),
    mc('What is usually better than a macro?', ['A function', 'A longer macro', 'A magic number', 'A comment'], 0,
      'The compiler checks its types, and everything is worked out once.'),
    mc('What does `#x` mean in a macro?', ['The parameter as a text', 'The number of x', 'A comment', 'The address of x'], 0,
      'So `SHOW(a + b)` can show `a + b`.', fnGives('a + b', '#define TEXT(x) #x', c`printf("%s\n", TEXT(a + b));`)),
    mc('What is wrong with `#define SQUARE (x) ((x) * (x))`?', ['The space before the (', 'The two pairs of brackets', 'The name is too long', 'Nothing'], 0,
      'Then `SQUARE` has no parameter, and stands for all of the rest.'),
    mc('What can a macro do that a function can\'t?', ['Work with every type, and with the text of the code', 'Return a value', 'Have two parameters', 'Be called twice'], 0,
      'Such as `COUNT(a)` for any array.'),
    qShort('`#define HALF(x) ((x) / 2)` What is `HALF(4 + 6)`?', '5', '`((4 + 6) / 2)`.', fnGives('5', '#define HALF(x) ((x) / 2)', c`printf("%d\n", HALF(4 + 6));`)),
  ],
})
