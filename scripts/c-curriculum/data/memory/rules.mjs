// Memory: The rules of free. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, exampleWith, fnTask, inMain, isTrue, makeTopic, matches, mc, programWith, qShort, snippet } from '../_builders.mjs'

const M = ['stdlib.h']
const run = (code, output) => ({ code: programWith(M, code), output })
const stops = (code, error) => ({ code: programWith(M, code), error })
const GET = c`int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}`

export default makeTopic({
  id: 'memory_rules',
  title: 'The rules of free',
  paragraphs: [
    'Memory from `malloc` is like a book from the library. You bring it back once, and after that you can\'t read it any more. Most mistakes in C break one of these rules:',
    '```text\nforgotten    no free at all\ntoo late     used after free\ntwice        free called two times\nnot yours    not from malloc\n```',
    'Forgotten memory is called a **leak**. It is quiet. The program works, but uses more and more memory, until the computer gets slow. A server that runs for months can\'t afford that.',
    '**Use after free** is worse. The memory may already belong to another part of the program, so you read or destroy something else. Many attacks on browsers and phones begin with exactly this mistake.',
    'One small habit helps against two of them: set the pointer to `NULL` right after `free`.',
    exampleWith(M, c`int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 5;
free(p);
p = NULL;
if (p != NULL) {
    printf("%d\n", *p);
}
free(p);
printf("All safe\n");`),
    'The second `free` does no harm here, because `free(NULL)` does nothing. And with the `if` you can see that there is nothing to read.',
    'Watch out if two pointers hold the **same** address. After `free(a)`, `b` is no good either, although nobody touched it.',
  ],
  sandboxCode: programWith(M, c`// Two pointers, but only one piece of memory.
// What happens if you add free(a); right after free(b);?
int *a = malloc(sizeof(int));
if (a == NULL) {
    return 1;
}
int *b = a;
*a = 8;
printf("%d\n", *b);
free(b);
a = NULL;
b = NULL;
printf("Done\n");`),
  sandboxSnippets: [
    snippet('Used after free', programWith(M, c`// Shows an error: the memory was already given back.
int *p = malloc(sizeof(int));
if (p == NULL) {
    return 1;
}
*p = 5;
free(p);
printf("%d\n", *p);`)),
    snippet('Twice', programWith(M, c`// Shows an error: once is enough.
int *p = malloc(sizeof(int));
free(p);
free(p);`)),
    snippet('Not yours', programWith(M, c`// Shows an error: a normal variable isn't from malloc.
int age = 12;
int *p = &age;
free(p);`)),
    snippet('Not the start', programWith(M, c`// Shows an error: p has moved.
int *p = calloc(3, sizeof(int));
if (p == NULL) {
    return 1;
}
p++;
free(p);`)),
  ],
  readMore: CPPREF('memory/free', 'cppreference: free'),
  challenges: [
    inMain('easy', 'Too early', {
      prompt: 'The memory is used after `free`. Repair the program.',
      headers: M,
      starter: c`${GET}
*p = 6;
free(p);
printf("%d\n", *p * *p);`,
      answer: c`${GET}
*p = 6;
printf("%d\n", *p * *p);
free(p);`,
      hint: 'Move `free` to the end.',
      shows: '36',
      again: { swap: [['*p = 6', '*p = 9']], shows: '81' },
    }),
    inMain('easy', 'Once is enough', {
      prompt: 'This program gives the same memory back twice. Repair it.',
      headers: M,
      starter: c`int *a = malloc(sizeof(int));
if (a == NULL) {
    return 1;
}
int *b = a;
*b = 3;
printf("%d\n", *a + 1);
free(a);
free(b);`,
      answer: c`int *a = malloc(sizeof(int));
if (a == NULL) {
    return 1;
}
int *b = a;
*b = 3;
printf("%d\n", *a + 1);
free(a);`,
      hint: 'How many times was `malloc` called? `a` and `b` hold the same address.',
      shows: '4',
      again: { swap: [['*b = 3', '*b = 0']], shows: '1' },
    }),
    inMain('easy', 'Not from malloc', {
      prompt: 'One of these two may not be freed. Take the wrong line out.',
      headers: M,
      starter: c`int numbers[3] = {1, 2, 3};
int *more = malloc(3 * sizeof(int));
if (more == NULL) {
    return 1;
}
for (int i = 0; i < 3; i++) {
    more[i] = numbers[i] * 100;
}
printf("%d\n", more[2]);
int *all[2] = {numbers, more};
free(all[0]);
free(all[1]);`,
      answer: c`int numbers[3] = {1, 2, 3};
int *more = malloc(3 * sizeof(int));
if (more == NULL) {
    return 1;
}
for (int i = 0; i < 3; i++) {
    more[i] = numbers[i] * 100;
}
printf("%d\n", more[2]);
int *all[2] = {numbers, more};
free(all[1]);`,
      hint: '`numbers` is a normal array. It goes away by itself.',
      shows: '300',
      again: { swap: [['{1, 2, 3}', '{1, 2, 7}']], shows: '700' },
    }),
    fnTask('medium', 'Free and forget', {
      prompt: 'Write a function `release` that gives the memory back **and** sets the caller\'s pointer to `NULL`. It needs the address of the pointer: `int **p`. If the pointer is already `NULL`, nothing happens.',
      headers: M,
      write: c`void release(int **p) {
    free(*p);
    *p = NULL;
}`,
      main: c`${GET}
*p = 5;
release(&p);
printf("%s\n", p == NULL ? "gone" : "still there");
release(&p);`,
      hint: '`*p` is the caller\'s pointer: `free(*p);` and then `*p = NULL;`.',
      shows: 'gone',
      tests: [['The pointer is NULL afterwards', isTrue('({ int *a = malloc(8); release(&a); a == NULL; })')]],
    }),
    inMain('medium', 'The early way out', {
      prompt: 'If a number is negative, the program ends early, and the memory is lost. Repair it. The input is `4 2 -1 5`.',
      headers: M,
      starter: c`int *sum = calloc(1, sizeof(int));
if (sum == NULL) {
    return 1;
}
int n = 0;
while (scanf("%d", &n) == 1) {
    if (n < 0) {
        printf("Negative!\n");
        return 0;
    }
    *sum += n;
}
printf("%d\n", *sum);
free(sum);`,
      answer: c`int *sum = calloc(1, sizeof(int));
if (sum == NULL) {
    return 1;
}
int n = 0;
while (scanf("%d", &n) == 1) {
    if (n < 0) {
        printf("Negative!\n");
        free(sum);
        return 0;
    }
    *sum += n;
}
printf("%d\n", *sum);
free(sum);`,
      hint: 'There are two ways out of this program, and both need a `free`.',
      input: '4 2 -1 5\n',
      shows: 'Negative!',
      again: { input: '4 2 5\n', shows: '11' },
    }),
    inMain('medium', 'In a loop', {
      prompt: 'Each round of this loop loses a piece of memory. Repair it.',
      headers: M,
      starter: c`int rounds = 3;
for (int r = 1; r <= rounds; r++) {
    int *squares = malloc(r * sizeof(int));
    if (squares == NULL) {
        return 1;
    }
    for (int i = 0; i < r; i++) {
        squares[i] = i * i;
    }
    printf("%d\n", squares[r - 1]);
}`,
      answer: c`int rounds = 3;
for (int r = 1; r <= rounds; r++) {
    int *squares = malloc(r * sizeof(int));
    if (squares == NULL) {
        return 1;
    }
    for (int i = 0; i < r; i++) {
        squares[i] = i * i;
    }
    printf("%d\n", squares[r - 1]);
    free(squares);
}`,
      hint: '`malloc` is called in each round, so `free` must be as well. After the loop, the pointer doesn\'t even exist any more.',
      shows: '0\n1\n4',
      again: { swap: [['rounds = 3', 'rounds = 5']], shows: '0\n1\n4\n9\n16' },
    }),
    inMain('hard', 'The wandering pointer', {
      prompt: 'The pointer `p` walks through the array, and at the end `free` gets the wrong address. Repair it without using an index.',
      headers: M,
      starter: c`int n = 4;
int *p = malloc(n * sizeof(int));
if (p == NULL) {
    return 1;
}
int *end = p + n;
while (p < end) {
    *p = (int)(end - p);
    printf("%d\n", *p);
    p++;
}
free(p);`,
      answer: c`int n = 4;
int *start = malloc(n * sizeof(int));
if (start == NULL) {
    return 1;
}
int *end = start + n;
for (int *p = start; p < end; p++) {
    *p = (int)(end - p);
    printf("%d\n", *p);
}
free(start);`,
      hint: 'Keep the first address in a pointer of its own, such as `int *start = p;`, and free that one.',
      shows: '4\n3\n2\n1',
      again: { swap: [['n = 4', 'n = 2']], shows: '2\n1' },
      tests: [['Uses no index', matches('^(?![\\s\\S]*\\w\\s*\\[)')]],
    }),
    inMain('hard', 'Find four mistakes', {
      prompt: 'This program should show the largest of `n` numbers. It has four mistakes with memory. Find and repair all of them.',
      headers: M,
      starter: c`int n = 5;
int *a = malloc(n);
for (int i = 0; i <= n; i++) {
    a[i] = (i * 7) % 10;
}
int largest = a[0];
for (int i = 1; i < n; i++) {
    if (a[i] > largest) {
        largest = a[i];
    }
}
free(a);
printf("%d of %d\n", largest, a[0]);`,
      answer: c`int n = 5;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}
for (int i = 0; i < n; i++) {
    a[i] = (i * 7) % 10;
}
int largest = a[0];
for (int i = 1; i < n; i++) {
    if (a[i] > largest) {
        largest = a[i];
    }
}
printf("%d of %d\n", largest, a[0]);
free(a);`,
      hint: 'Is there enough memory? Was it checked? Does the loop stay inside? And what is used after `free`?',
      shows: '8 of 0',
      again: { swap: [['n = 5', 'n = 3']], shows: '7 of 0' },
      tests: [['Checks for NULL', matches('a\\s*==\\s*NULL|!\\s*a\\b|a\\s*!=\\s*NULL')], ['Asks for enough bytes', matches('sizeof')]],
    }),
    fnTask('expert', 'Three or nothing', {
      prompt: 'Write a function `make_three` that gets memory for one `int` into each of three pointers, and stores 1, 2 and 3 there. It returns `true`. If one of the three can\'t be made, it gives back the others, sets all three to `NULL` and returns `false`. `get` is ready: it works like `malloc`, but refuses when `left` is 0, so you can try that out.',
      headers: ['stdlib.h', 'stdbool.h'],
      above: c`int left = 100;

void *get(int bytes) {
    if (left == 0) {
        return NULL;
    }
    left--;
    return malloc(bytes);
}`,
      write: c`bool make_three(int **a, int **b, int **c) {
    *a = get(sizeof(int));
    *b = get(sizeof(int));
    *c = get(sizeof(int));
    if (*a == NULL || *b == NULL || *c == NULL) {
        free(*a);
        free(*b);
        free(*c);
        *a = *b = *c = NULL;
        return false;
    }
    **a = 1;
    **b = 2;
    **c = 3;
    return true;
}`,
      main: c`int *a = NULL, *b = NULL, *c = NULL;
if (make_three(&a, &b, &c)) {
    printf("%d %d %d\n", *a, *b, *c);
}
free(a);
free(b);
free(c);
left = 2;
printf("%d\n", make_three(&a, &b, &c));
printf("%d\n", a == NULL && b == NULL && c == NULL);`,
      hint: 'Ask for all three first, and only then check. `free(NULL)` does nothing, so you can simply free all three.',
      shows: '1 2 3\n0\n1',
      tests: [
        ['It works when the first one fails', isTrue('({ int *x, *y, *z; left = 0; !make_three(&x, &y, &z) && x == NULL && z == NULL; })')],
        ['It works when the second one fails', isTrue('({ int *x, *y, *z; left = 1; !make_three(&x, &y, &z) && x == NULL && y == NULL; })')],
      ],
    }),
    fnTask('expert', 'Who still needs it?', {
      prompt: 'Several parts of a program can share one piece of memory, if it **counts** its users. Write `take`, which adds one user and returns the same pointer, and `let_go`, which takes one away, and frees the memory when nobody is left. `let_go` returns how many are left.',
      headers: M,
      above: c`typedef struct {
    int value;
    int users;
} Shared;

Shared *make_shared(int value) {
    Shared *s = malloc(sizeof(Shared));
    if (s != NULL) {
        *s = (Shared){value, 1};
    }
    return s;
}`,
      write: c`Shared *take(Shared *s) {
    s->users++;
    return s;
}

int let_go(Shared *s) {
    s->users--;
    int left = s->users;
    if (left == 0) {
        free(s);
    }
    return left;
}`,
      main: c`Shared *a = make_shared(7);
if (a == NULL) {
    return 1;
}
Shared *b = take(a);
printf("%d\n", let_go(a));
printf("%d\n", b->value);
printf("%d\n", let_go(b));`,
      hint: 'In `let_go`, keep the number in a variable **before** you free: after that, `s->users` is gone.',
      shows: '1\n7\n0',
      tests: [['Three users, three times let_go', isTrue('({ Shared *s = make_shared(1); take(s); take(s); let_go(s) == 2 && let_go(s) == 1 && let_go(s) == 0; })')]],
    }),
  ],
  questions: [
    mc('What is a memory leak?', ['Memory that is never given back', 'Memory that is too small', 'A pointer that is NULL', 'Reading after free'], 0,
      'The program uses more and more of it.'),
    mc('What is wrong?\n\n```\nfree(p);\nprintf("%d\\n", *p);\n```', ['It uses memory after free', 'printf needs p, not *p', 'free needs &p', 'Nothing'], 0,
      'It may already belong to somebody else.', stops(c`int *p = calloc(1, sizeof(int));
free(p);
printf("%d\n", *p);`, 'freed')),
    mc('What does `free(NULL)` do?', ['Nothing', 'It crashes', 'It frees everything', 'It gives back 0 bytes and an error'], 0,
      'So `NULL` after `free` is a good habit.', run(c`free(NULL);
printf("ok\n");`, 'ok')),
    mc('`int *b = a;` Then `free(a);`. What about `b`?', ['It points at memory that is gone', 'It is NULL', 'It still works', 'It must be freed too'], 0,
      'Two pointers, but only one piece of memory.', stops(c`int *a = calloc(1, sizeof(int));
int *b = a;
free(a);
printf("%d\n", *b);`, 'freed')),
    mc('Which of these may you give to `free`?', ['Only an address from malloc, calloc or realloc', 'Every pointer', 'Every array', 'The address of a variable'], 0,
      'Everything else goes away by itself.', stops(c`int a[3] = {0};
int *p = a;
free(p);`, 'bad-free')),
    mc('A loop calls `malloc` in every round. Where does `free` belong?', ['Inside the loop', 'After the loop', 'Before the loop', 'Nowhere'], 0,
      'As often as `malloc`, unless you keep all of the addresses.'),
    mc('A plain C program uses memory after `free`, and shows the right number. Is it safe?', ['No, that was luck', 'Yes', 'Only with int', 'Only in main'], 0,
      'Tomorrow, something else can be there.'),
    mc('A function has three `return`s after its `malloc`. What do you have to look at?', ['Whether each of them frees the memory', 'Whether they return 0', 'Only at the last one', 'Nothing'], 0,
      'Every way out counts.'),
    qShort('What should you set a pointer to after `free`?', 'NULL', 'Then you can see that there is nothing left.'),
  ],
})
