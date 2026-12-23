// Pointers: Where values live. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'addresses',
  title: 'Where values live',
  paragraphs: [
    'The memory of a computer is like a very long street. Every house has a number, its **address**, and every variable lives in one of the houses. Until now you only used the names. Now you will use the addresses too.',
    'The sign `&` gives the address of a variable. You know it from `scanf("%d", &age)`: you tell `scanf` **where** `age` lives, so it can put a value there.',
    'A **pointer** is a variable that holds an address. We say that it **points at** the variable that lives there. The type has a star:',
    example(c`int age = 12;
int *p = &age;
printf("%d\n", *p);`),
    '`int *p` makes a pointer to an `int`, and `&age` is the address it gets. Then `*p` means "the value at that address". You go to the house and look inside. So this shows 12.',
    'The star has two jobs, and that confuses everyone at first. In `int *p = …`, where you **make** the pointer, it belongs to the type. Everywhere else, `*p` means "go there".',
    '```text\n  age            p\n+-----+       +-------+\n|  12 | <---- | &age  |\n+-----+       +-------+\n```',
    'A pointer can point at something else later: `p = &other;`, without a star, because it is the address that changes. And two pointers are equal, `p == q`, when they point at the same variable.',
    'To see an address, use `%p`. It looks like `0xffffc`, and it can be different each time. You hardly ever need the number itself.',
  ],
  sandboxCode: program(c`int age = 12;
int height = 150;
int *p = &age;

printf("p points at %d\n", *p);
p = &height;
printf("Now it points at %d\n", *p);
printf("The address is %p\n", p);`),
  sandboxSnippets: [
    snippet('Always up to date', program(c`int score = 10;
int *p = &score;
score = 25;
printf("%d\n", *p);`)),
    snippet('Same house?', program(c`int a = 5, b = 5;
int *p = &a, *q = &b;
printf("Same address: %d\n", p == q);
printf("Same value: %d\n", *p == *q);`)),
    snippet('Neighbours', program(c`int n[3] = {10, 20, 30};
printf("%p\n%p\n%p\n", &n[0], &n[1], &n[2]);`)),
    snippet('No address', program(c`// Shows an error: a is a value, not an address.
int a = 5;
int *p = a;
printf("%d\n", *p);`)),
  ],
  readMore: CPPREF('language/pointer', 'cppreference: pointers'),
  challenges: [
    inMain('easy', 'Go there', {
      prompt: 'Show the value that `p` points at. Use `p`, not `year`.',
      given: c`int year = 1972;
int *p = &year;`,
      add: c`printf("%d\n", *p);`,
      hint: '`*p` is the value at the address in `p`.',
      shows: '1972',
      again: { swap: [['1972', '2026']], shows: '2026' },
      tests: [['Uses the pointer', matches('printf[^;]*\\*\\s*p')]],
    }),
    inMain('easy', 'Make a pointer', {
      prompt: 'Make a pointer `p` that points at `number`. The program then shows the value through it.',
      starter: c`int number = 42;

printf("%d\n", *p);`,
      answer: c`int number = 42;
int *p = &number;
printf("%d\n", *p);`,
      hint: '`int *p = &number;`: the type with a star, and the address with `&`.',
      shows: '42',
      again: { swap: [['= 42', '= -7']], shows: '-7' },
    }),
    inMain('easy', 'Not the address', {
      prompt: 'This should show the value, but it gives an error. Fix the last line.',
      starter: c`int points = 300;
int *p = &points;
printf("%d points\n", p);`,
      answer: c`int points = 300;
int *p = &points;
printf("%d points\n", *p);`,
      hint: '`p` is the address. The value there is `*p`.',
      shows: '300 points',
      again: { swap: [['300', '12']], shows: '12 points' },
    }),
    inMain('medium', 'Two pointers', {
      prompt: 'Show the sum of the two values, using only the pointers.',
      given: c`int a = 17, b = 25;
int *p = &a;
int *q = &b;`,
      add: c`printf("%d\n", *p + *q);`,
      hint: 'Each pointer needs its own star.',
      shows: '42',
      again: { swap: [['17', '-5'], ['25', '5']], shows: '0' },
      tests: [['Uses both pointers', matches('\\*\\s*p\\s*\\+\\s*\\*\\s*q|\\*\\s*q\\s*\\+\\s*\\*\\s*p')]],
    }),
    inMain('medium', 'Point at something else', {
      prompt: 'The program shows the value of `first`. Then make `p` point at `second`, so the last line shows that value.',
      starter: c`int first = 10, second = 20;
int *p = &first;
printf("%d\n", *p);

printf("%d\n", *p);`,
      answer: c`int first = 10, second = 20;
int *p = &first;
printf("%d\n", *p);
p = &second;
printf("%d\n", *p);`,
      hint: 'You change the address, so there is no star: `p = &second;`',
      shows: '10\n20',
      again: { swap: [['second = 20', 'second = 99']], shows: '10\n99' },
    }),
    inMain('medium', 'The larger one', {
      prompt: 'Make the pointer `larger` point at the larger of the two variables. Then show the value through it.',
      starter: c`int a = 31, b = 48;
int *larger = &a;

printf("%d\n", *larger);`,
      answer: c`int a = 31, b = 48;
int *larger = &a;
if (b > a) {
    larger = &b;
}
printf("%d\n", *larger);`,
      hint: 'It already points at `a`. If `b` is larger, give it the address of `b`.',
      shows: '48',
      again: [{ swap: [['a = 31', 'a = 50']], shows: '50' }, { swap: [['b = 48', 'b = 32']], shows: '32' }],
    }),
    inMain('hard', 'The right type', {
      prompt: 'This gives an error, because the type of the pointer doesn\'t fit. Fix it without changing `price`.',
      starter: c`double price = 4.75;
int *p = &price;
printf("%.2f\n", *p);`,
      answer: c`double price = 4.75;
double *p = &price;
printf("%.2f\n", *p);`,
      hint: 'A pointer to a `double` is a `double *`.',
      shows: '4.75',
      again: { swap: [['4.75', '0.5']], shows: '0.50' },
    }),
    inMain('hard', 'Same variable or same value?', {
      prompt: 'Compare the two pointers. Show `Same variable` if they point at the same one, `Same value` if they point at different variables with equal values, and `Different` otherwise.',
      given: c`int a = 5, b = 5;
int *p = &a;
int *q = &b;`,
      add: c`if (p == q) {
    printf("Same variable\n");
} else if (*p == *q) {
    printf("Same value\n");
} else {
    printf("Different\n");
}`,
      hint: '`p == q` compares the addresses, and `*p == *q` the values. Check the addresses first.',
      shows: 'Same value',
      again: [{ swap: [['q = &b', 'q = &a']], shows: 'Same variable' }, { swap: [['b = 5', 'b = 6']], shows: 'Different' }],
    }),
    inMain('expert', 'In order', {
      prompt: 'Show the three values from small to large. Don\'t change `a`, `b` and `c`: change where the pointers `x`, `y` and `z` point.',
      starter: c`int a = 30, b = 10, c = 20;
int *x = &a, *y = &b, *z = &c;
int *kept = x;

printf("%d %d %d\n", *x, *y, *z);
printf("%d %d %d\n", a, b, c);`,
      answer: c`int a = 30, b = 10, c = 20;
int *x = &a, *y = &b, *z = &c;
int *kept = x;
if (*x > *y) {
    kept = x;
    x = y;
    y = kept;
}
if (*y > *z) {
    kept = y;
    y = z;
    z = kept;
}
if (*x > *y) {
    kept = x;
    x = y;
    y = kept;
}
printf("%d %d %d\n", *x, *y, *z);
printf("%d %d %d\n", a, b, c);`,
      hint: 'Compare the values, `*x > *y`, but swap the addresses: `kept = x; x = y; y = kept;`. Do it for x and y, then y and z, then x and y again.',
      shows: '10 20 30\n30 10 20',
      again: [{ swap: [['a = 30, b = 10, c = 20', 'a = 3, b = 2, c = 1']], shows: '1 2 3\n3 2 1' }, { swap: [['a = 30, b = 10, c = 20', 'a = 1, b = 3, c = 2']], shows: '1 2 3\n1 3 2' }],
    }),
    inMain('expert', 'A pointer to a pointer', {
      prompt: 'A pointer is a variable too, so it has an address of its own. Make `q`, which points at `p`. Its type is `int **`. The program then uses `q` to make `p` point at `b`.',
      starter: c`int a = 1, b = 2;
int *p = &a;

printf("%d\n", **q);
*q = &b;
printf("%d %d\n", *p, **q);`,
      answer: c`int a = 1, b = 2;
int *p = &a;
int **q = &p;
printf("%d\n", **q);
*q = &b;
printf("%d %d\n", *p, **q);`,
      hint: '`int **q = &p;`. Then `*q` is `p` itself, and `**q` is the value at the end of the path.',
      shows: '1\n2 2',
      again: { swap: [['a = 1, b = 2', 'a = 8, b = 9']], shows: '8\n9 9' },
    }),
  ],
  questions: [
    mc('What does a pointer hold?', ['An address', 'A name', 'A copy of a value', 'A type'], 0,
      'The address of the variable it points at.'),
    mc('What does `&count` give?', ['The address of count', 'The value of count', 'A copy of count', 'The size of count'], 0,
      'That is why `scanf` needs it.'),
    mc('After `int a = 9; int *p = &a;`, what is `*p`?', ['9', 'The address of a', 'The address of p', '0'], 0,
      'The value at the address.', gives('9', c`int a = 9;
int *p = &a;
printf("%d\n", *p);`)),
    mc('What does this show?\n\n```\nint a = 1;\nint *p = &a;\na = 5;\nprintf("%d\\n", *p);\n```', ['5', '1', '6', 'An address'], 0,
      '`p` doesn\'t hold a copy. It looks at `a` itself.', gives('5', c`int a = 1;
int *p = &a;
a = 5;
printf("%d\n", *p);`)),
    mc('Which line makes a pointer to `total` (an `int`)?', ['int *p = &total;', 'int p = &total;', 'int *p = total;', 'int &p = total;'], 0,
      'The star in the type, and `&` for the address.', fails('incompatible integer to pointer', c`int total = 3;
int *p = total;`)),
    mc('How do you make `p` point at `b` instead?', ['p = &b;', '*p = &b;', 'p = b;', '&p = b;'], 0,
      'You change the address, so there is no star.', fails('incompatible pointer to integer', c`int a = 1, b = 2;
int *p = &a;
*p = &b;`)),
    mc('When is `p == q` true?', ['When both point at the same variable', 'When both values are equal', 'When both have the same type', 'Never'], 0,
      'For the values, compare `*p == *q`.', gives('0 1', c`int a = 5, b = 5;
int *p = &a, *q = &b;
printf("%d %d\n", p == q, *p == *q);`)),
    mc('What do you use in `printf` to see an address?', ['%p', '%d', '%a', '%*'], 0,
      'But you hardly ever need it.'),
    qShort('`int x = 7; int *p = &x;` What does `*p + 1` give?', '8', 'The value there, plus 1.', gives('8', c`int x = 7;
int *p = &x;
printf("%d\n", *p + 1);`)),
  ],
})
