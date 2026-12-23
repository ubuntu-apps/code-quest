// Memory: Memory from malloc. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, exampleWith, fnProgram, inMain, makeTopic, matches, mc, programWith, qShort, snippet, uses, fnTask } from '../_builders.mjs'

const M = ['stdlib.h']
const run = (code, output) => ({ code: programWith(M, code), output })
const stops = (code, error) => ({ code: programWith(M, code), error })

export default makeTopic({
  id: 'memory_malloc',
  title: 'Memory from malloc',
  paragraphs: [
    'Until now, every variable had a fixed place, and disappeared by itself at the end of its function. Sometimes you need memory that lives **longer**, or whose size you only know while the program runs. You ask for it with `malloc` from `<stdlib.h>`:',
    exampleWith(M, c`int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 42;
printf("%d\n", *p);
free(p);`),
    'It always goes in the same steps:\n\n```text\n1  ask     malloc gives an address\n2  check   NULL means: no memory\n3  use     store first, then read\n4  return  free gives it back\n```',
    '`malloc` wants to know how many **bytes** you need. Never guess that number: `sizeof(int)` knows it. For a struct it is `sizeof(Point)`, and `sizeof(*p)` means "as much as the thing that `p` points at".',
    'This memory has no name. You only have its address, so keep it in a pointer. If you lose the address, nobody can reach that memory any more.',
    'C is famous for mistakes with memory: in a normal C program many of them go unnoticed, until one day it crashes, or someone breaks in. Here the program is **watched**. It stops at the exact line where something goes wrong, and it also tells you if you forgot a `free`. So try things out: nothing can break.',
  ],
  sandboxCode: programWith(M, c`double *price = malloc(sizeof(double));
if (price == NULL) {
    printf("No memory\n");
    return 1;
}
*price = 2.50;
*price *= 2;
printf("%.2f\n", *price);
free(price);`),
  sandboxSnippets: [
    snippet('A struct', fnProgram(c`typedef struct {
    int x, y;
} Point;`, c`Point *p = malloc(sizeof(Point));
if (p == NULL) {
    return 1;
}
p->x = 3;
p->y = 4;
printf("(%d, %d)\n", p->x, p->y);
free(p);`, M)),
    snippet('How many bytes?', programWith(M, c`printf("char %d, int %d, double %d\n", (int)sizeof(char), (int)sizeof(int), (int)sizeof(double));`)),
    snippet('Forgotten', programWith(M, c`// Shows an error: the memory is never given back.
int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 7;
printf("%d\n", *p);`)),
    snippet('Nothing in it yet', programWith(M, c`// Shows an error: no value was stored there.
int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
printf("%d\n", *p);
free(p);`)),
  ],
  readMore: CPPREF('memory/malloc', 'cppreference: malloc'),
  challenges: [
    inMain('easy', 'Store a number', {
      prompt: '`p` points at memory for an `int`. Store the number 15 there, and show it through the pointer.',
      headers: M,
      starter: c`int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}

free(p);`,
      answer: c`int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 15;
printf("%d\n", *p);
free(p);`,
      hint: 'The value is `*p`, as always with pointers. Do it before `free`.',
      shows: '15',
      tests: [['Stores it through the pointer', matches('\\*\\s*p\\s*=|p\\s*\\[\\s*0\\s*\\]\\s*=')]],
      typedOk: true,
    }),
    inMain('easy', 'Give it back', {
      prompt: 'This program works, but it never gives its memory back. Add the missing line.',
      headers: M,
      starter: c`int *age = malloc(sizeof(int));
if (age == NULL) {
    return 1;
}
*age = 12;
printf("%d\n", *age + 1);`,
      answer: c`int *age = malloc(sizeof(int));
if (age == NULL) {
    return 1;
}
*age = 12;
printf("%d\n", *age + 1);
free(age);`,
      hint: '`free(age);` comes last.',
      shows: '13',
      again: { swap: [['*age = 12', '*age = 40']], shows: '41' },
      tests: [['Uses free', uses('free')]],
    }),
    inMain('easy', 'Ask for a double', {
      prompt: 'Get memory for one `double`, called `d`. If it is `NULL`, `return 1;`. The rest is ready.',
      headers: M,
      starter: c`double *d = NULL;
// Ask for the memory, and check it

*d = 1.5;
printf("%.1f\n", *d * 3);
free(d);`,
      answer: c`double *d = malloc(sizeof(double));
if (d == NULL) {
    return 1;
}
*d = 1.5;
printf("%.1f\n", *d * 3);
free(d);`,
      hint: '`d = malloc(sizeof(double));`, and then an `if` with `d == NULL`.',
      shows: '4.5',
      again: { swap: [['*d = 1.5', '*d = 0.5']], shows: '1.5' },
      tests: [['Checks for NULL', matches('d\\s*==\\s*NULL|!\\s*d\\b|d\\s*!=\\s*NULL')], ['Uses malloc', uses('malloc')]],
    }),
    inMain('medium', 'All four steps', {
      prompt: 'Now all by yourself: ask for memory for an `int`, check it, store the value of `n` times 2 in it, show it, and give the memory back.',
      headers: M,
      given: 'int n = 21;',
      add: c`int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = n * 2;
printf("%d\n", *p);
free(p);`,
      hint: '`malloc`, `if (p == NULL)`, `*p = …`, `printf`, `free`.',
      shows: '42',
      again: { swap: [['n = 21', 'n = -4']], shows: '-8' },
      tests: [['Uses malloc', uses('malloc')]],
    }),
    inMain('medium', 'A point of its own', {
      prompt: 'Get memory for a `Point`, give it the values 5 and 9, and move it: x gets 1 more. Then show it as `(6, 9)`.',
      headers: M,
      above: c`typedef struct {
    int x, y;
} Point;`,
      starter: c`int x = 5, y = 9;
Point *p = malloc(sizeof(Point));
if (p == NULL) {
    return 1;
}
// Use x and y here

free(p);`,
      answer: c`int x = 5, y = 9;
Point *p = malloc(sizeof(Point));
if (p == NULL) {
    return 1;
}
p->x = x;
p->y = y;
p->x++;
printf("(%d, %d)\n", p->x, p->y);
free(p);`,
      hint: '`p` is a pointer, so use the arrow: `p->x = x;`. Or all at once: `*p = (Point){x, y};`.',
      shows: '(6, 9)',
      again: { swap: [['x = 5, y = 9', 'x = 0, y = -3']], shows: '(1, -3)' },
      tests: [['Uses the memory', matches('p\\s*->|\\*\\s*p\\s*=')]],
    }),
    inMain('medium', 'Too small', {
      prompt: 'The memory is too small, and the program is stopped. Find out why, and repair it.',
      headers: M,
      starter: c`double *d = malloc(sizeof(int));
if (d == NULL) {
    return 1;
}
*d = 9.75;
printf("%.2f\n", *d);
free(d);`,
      answer: c`double *d = malloc(sizeof(double));
if (d == NULL) {
    return 1;
}
*d = 9.75;
printf("%.2f\n", *d);
free(d);`,
      hint: 'An `int` has 4 bytes, but a `double` has 8. With `sizeof(*d)`, this mistake can\'t happen at all.',
      shows: '9.75',
      again: { swap: [['9.75', '0.5']], shows: '0.50' },
    }),
    inMain('hard', 'In the right order', {
      prompt: 'All the lines are right, but three of them are in the wrong order. Repair the program.',
      headers: M,
      starter: c`int *p = malloc(sizeof(int));
*p = 30;
if (p == NULL) {
    return 1;
}
free(p);
*p += 5;
printf("%d\n", *p);`,
      answer: c`int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 30;
*p += 5;
printf("%d\n", *p);
free(p);`,
      hint: 'First check, then store. And `free` comes after the last use.',
      shows: '35',
      again: { swap: [['*p = 30', '*p = 1']], shows: '6' },
      tests: [['Checks before using it', matches('malloc[^;]*;\\s*if')]],
    }),
    inMain('hard', 'Two places', {
      prompt: 'Swap the **addresses** in `a` and `b`, not the numbers. Then show both numbers, first the one of `a`. Both pieces of memory must be given back.',
      headers: M,
      starter: c`int *a = malloc(sizeof(int)), *b = malloc(sizeof(int));
if (a == NULL || b == NULL) {
    free(a);
    free(b);
    return 1;
}
*a = 1;
*b = 2;`,
      answer: c`int *a = malloc(sizeof(int)), *b = malloc(sizeof(int));
if (a == NULL || b == NULL) {
    free(a);
    free(b);
    return 1;
}
*a = 1;
*b = 2;
int *old = a;
a = b;
b = old;
printf("%d %d\n", *a, *b);
free(a);
free(b);`,
      hint: 'Keep one address in a third pointer: `int *old = a;`. For `free`, it doesn\'t matter which of the two comes first.',
      shows: '2 1',
      again: { swap: [['*a = 1', '*a = 7']], shows: '2 7' },
      tests: [['Swaps the addresses', matches('\\ba\\s*=\\s*b\\s*;|\\bb\\s*=\\s*a\\s*;')]],
    }),
    fnTask('expert', 'The lost address', {
      prompt: 'This program loses a piece of memory: it asks for new memory while the only pointer still holds the old address. Repair it, so that it still shows `10` and `20`, and nothing is left over.',
      headers: M,
      starter: programWith(M, c`int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 10;
printf("%d\n", *p);
p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 20;
printf("%d\n", *p);
free(p);`),
      answer: programWith(M, c`int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 10;
printf("%d\n", *p);
free(p);
p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 20;
printf("%d\n", *p);
free(p);`),
      hint: 'Before `p` gets a new address, give the old memory back.',
      shows: '10\n20',
      again: { swap: [['*p = 10', '*p = 11']], shows: '11\n20' },
      tests: [['Still asks twice', matches('malloc[\\s\\S]*malloc')]],
    }),
    inMain('expert', 'Only if needed', {
      prompt: 'Read a number. If it is above 0, get memory for a `double`, store the root of the number in it, and show it with 2 decimals. Otherwise show `nothing to do`. On both ways, no memory may be left over. The input is `2`.',
      headers: ['stdlib.h', 'math.h'],
      given: c`int n = 0;
scanf("%d", &n);`,
      add: c`if (n > 0) {
    double *root = malloc(sizeof(double));
    if (root == NULL) {
        return 1;
    }
    *root = sqrt(n);
    printf("%.2f\n", *root);
    free(root);
} else {
    printf("nothing to do\n");
}`,
      hint: 'Put all four steps inside the `if`. Then the memory exists only where you need it.',
      input: '2\n',
      shows: '1.41',
      again: [{ input: '-5\n', shows: 'nothing to do' }, { input: '16\n', shows: '4.00' }],
      tests: [['Uses malloc', uses('malloc')]],
    }),
  ],
  questions: [
    mc('What does `malloc` give you?', ['The address of new memory', 'A new variable with a name', 'The number 0', 'The size of the memory'], 0,
      'You keep it in a pointer.'),
    mc('What does the number in `malloc(…)` mean?', ['The number of bytes', 'The number of values', 'The first value', 'The address'], 0,
      'So use `sizeof` to work it out.'),
    mc('What is in the memory right after `malloc`?', ['Something left over, so store a value first', 'Always 0', 'The size', 'NULL'], 0,
      'Reading it too early is a mistake.', stops(c`int *p = malloc(sizeof(int));
if (p == NULL) return 1;
printf("%d\n", *p);
free(p);`, 'empty')),
    mc('What does `malloc` return if there is no memory left?', ['NULL', '-1', 'An empty text', 'It waits'], 0,
      'So check before you use it.'),
    mc('What happens to memory from `malloc` at the end of the function?', ['It stays until free', 'It disappears', 'It becomes 0', 'It moves to main'], 0,
      'That is its strength, and the danger.'),
    mc('What is wrong?\n\n```\nint *p = malloc(sizeof(int));\nif (p == NULL) return 1;\n*p = 5;\np = malloc(sizeof(int));\n```', ['The first memory is lost', '*p can\'t be 5', 'malloc works only once', 'Nothing'], 0,
      'Its address was overwritten, so nobody can free it.', stops(c`int *p = malloc(sizeof(int));
if (p == NULL) return 1;
*p = 5;
p = malloc(sizeof(int));
free(p);`, 'leak')),
    mc('`Point *p` should get memory for one `Point`. Which is right?', ['malloc(sizeof(*p))', 'malloc(sizeof(p))', 'malloc(1)', 'malloc(Point)'], 0,
      '`sizeof(p)` would only be the size of an address.'),
    mc('Which header do `malloc` and `free` need?', ['<stdlib.h>', '<stdio.h>', '<string.h>', '<memory.h>'], 0,
      'The "standard library".'),
    qShort('A program calls `malloc` 5 times, and it always works. How many times must it call `free`?', '5', 'One `free` for each `malloc`.', run(c`for (int i = 0; i < 5; i++) {
    int *p = malloc(4);
    free(p);
}
printf("5\n");`, '5')),
  ],
})
