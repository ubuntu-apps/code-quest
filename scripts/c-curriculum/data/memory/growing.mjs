// Memory: Arrays that grow: realloc. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, exampleWith, fnTask, inMain, isTrue, makeTopic, matches, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const M = ['stdlib.h']
const run = (code, output) => ({ code: programWith(M, code), output })
const stops = (code, error) => ({ code: programWith(M, code), error })

export default makeTopic({
  id: 'memory_realloc',
  title: 'Arrays that grow: realloc',
  paragraphs: [
    'Often you don\'t know how many values will come. Then begin small, and ask for more room when it is full. `realloc` changes the size of your memory, and keeps what is in it:',
    exampleWith(M, c`int *a = malloc(2 * sizeof(int));
if (a == NULL) {
    return 1;
}
a[0] = 10;
a[1] = 20;

int *more = realloc(a, 4 * sizeof(int));
if (more == NULL) {
    free(a);
    return 1;
}
a = more;
a[2] = 30;
printf("%d %d %d\n", a[0], a[1], a[2]);
free(a);`),
    'If there is no room at the old place, `realloc` **moves** everything to a new one and frees the old memory. So the old address is worthless afterwards. Only use what `realloc` returned, and look out for other pointers into the old array.',
    'Why not simply `a = realloc(a, …)`? If it fails, it returns `NULL`, but the old memory is still there. With `a = NULL`, you would have lost its address. So take a second pointer first, as above.',
    'The new places at the end have no value yet, as with `malloc`.',
    'It would be slow to ask for one more place each time. So make the memory **twice** as large whenever it is full. Then you need two numbers: `count`, how many are in use, and `room`, how many fit.',
    '`realloc(NULL, bytes)` works like `malloc(bytes)`. So a list can begin with `NULL` and `room = 0`.',
  ],
  sandboxCode: programWith(M, c`int *a = NULL;
int count = 0, room = 0;
for (int i = 1; i <= 20; i++) {
    if (count == room) {
        room = room == 0 ? 4 : room * 2;
        int *more = realloc(a, room * sizeof(int));
        if (more == NULL) {
            free(a);
            return 1;
        }
        a = more;
        printf("Now there is room for %d\n", room);
    }
    a[count] = i * i;
    count++;
}
printf("%d values, the last is %d\n", count, a[count - 1]);
free(a);`),
  sandboxSnippets: [
    snippet('The old address', programWith(M, c`// Shows an error: b still points at the old place.
int *a = calloc(2, sizeof(int));
if (a == NULL) {
    return 1;
}
int *b = a;
int *more = realloc(a, 100 * sizeof(int));
if (more == NULL) {
    free(a);
    return 1;
}
a = more;
printf("%d\n", b[0]);
free(a);`)),
    snippet('Smaller again', programWith(M, c`int *a = calloc(100, sizeof(int));
if (a == NULL) {
    return 1;
}
a[1] = 7;
int *less = realloc(a, 2 * sizeof(int));
if (less != NULL) {
    a = less;
}
printf("%d\n", a[1]);
free(a);`)),
    snippet('New places are empty', programWith(M, c`// Shows an error: a[2] has no value yet.
int *a = calloc(2, sizeof(int));
int *more = realloc(a, 3 * sizeof(int));
if (more == NULL) {
    free(a);
    return 1;
}
printf("%d\n", more[2]);
free(more);`)),
  ],
  readMore: CPPREF('memory/realloc', 'cppreference: realloc'),
  challenges: [
    inMain('easy', 'Room for one more', {
      prompt: 'The array is full. Make it one place larger with `realloc`, and store 40 in the new place. The rest is ready.',
      headers: M,
      starter: c`int n = 3;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}
for (int i = 0; i < n; i++) {
    a[i] = (i + 1) * 10;
}
// Make it larger here

printf("%d %d\n", a[0], a[n]);
free(a);`,
      answer: c`int n = 3;
int *a = malloc(n * sizeof(int));
if (a == NULL) {
    return 1;
}
for (int i = 0; i < n; i++) {
    a[i] = (i + 1) * 10;
}
int *more = realloc(a, (n + 1) * sizeof(int));
if (more == NULL) {
    free(a);
    return 1;
}
a = more;
a[n] = 40;
printf("%d %d\n", a[0], a[n]);
free(a);`,
      hint: '`int *more = realloc(a, (n + 1) * sizeof(int));`. If it isn\'t `NULL`, `a = more;`.',
      shows: '10 40',
      again: { swap: [['n = 3', 'n = 1']], shows: '10 40' },
      tests: [['Uses realloc', uses('realloc')]],
    }),
    inMain('easy', 'The wrong address', {
      prompt: 'After `realloc`, the program still uses the old address. Repair it.',
      headers: M,
      starter: c`int *a = malloc(2 * sizeof(int));
if (a == NULL) {
    return 1;
}
a[0] = 5;
a[1] = 6;
int *more = realloc(a, 3 * sizeof(int));
if (more == NULL) {
    free(a);
    return 1;
}
a[2] = 7;
printf("%d\n", a[0] + a[1] + a[2]);
free(a);`,
      answer: c`int *a = malloc(2 * sizeof(int));
if (a == NULL) {
    return 1;
}
a[0] = 5;
a[1] = 6;
int *more = realloc(a, 3 * sizeof(int));
if (more == NULL) {
    free(a);
    return 1;
}
a = more;
a[2] = 7;
printf("%d\n", a[0] + a[1] + a[2]);
free(a);`,
      hint: 'One line is missing: `a` needs the new address.',
      shows: '18',
      again: { swap: [['a[0] = 5', 'a[0] = 50']], shows: '63' },
    }),
    inMain('easy', 'Give some back', {
      prompt: 'Only the first `used` values are needed. Make the memory just that large with `realloc`. The rest is ready.',
      headers: M,
      starter: c`int used = 2;
int *a = calloc(1000, sizeof(int));
if (a == NULL) {
    return 1;
}
a[0] = 3;
a[used - 1] = 4;
// Make it smaller here

printf("%d\n", a[0] + a[used - 1]);
free(a);`,
      answer: c`int used = 2;
int *a = calloc(1000, sizeof(int));
if (a == NULL) {
    return 1;
}
a[0] = 3;
a[used - 1] = 4;
int *less = realloc(a, used * sizeof(int));
if (less != NULL) {
    a = less;
}
printf("%d\n", a[0] + a[used - 1]);
free(a);`,
      hint: 'It works the same way as making it larger. If it fails, the old memory is still good, so you can simply go on with it.',
      shows: '7',
      again: { swap: [['used = 2', 'used = 1']], shows: '8' },
      tests: [['Uses realloc', uses('realloc')]],
    }),
    inMain('medium', 'Until the input ends', {
      prompt: 'Read numbers until the input ends. Nobody knows how many there are. Then show them backwards in one line, each followed by a space. The input is `4 8 15 16 23 42`.',
      headers: M,
      starter: c`int *a = NULL;
int count = 0, room = 0, n = 0;`,
      answer: c`int *a = NULL;
int count = 0, room = 0, n = 0;
while (scanf("%d", &n) == 1) {
    if (count == room) {
        room = room == 0 ? 4 : room * 2;
        int *more = realloc(a, room * sizeof(int));
        if (more == NULL) {
            free(a);
            return 1;
        }
        a = more;
    }
    a[count] = n;
    count++;
}
for (int i = count - 1; i >= 0; i--) {
    printf("%d ", a[i]);
}
printf("\n");
free(a);`,
      hint: 'In each round: if `count == room`, make more room first. Then store the number at `a[count]`, and add 1 to `count`.',
      input: '4 8 15 16 23 42\n',
      shows: '42 23 16 15 8 4',
      again: [{ input: '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17\n', shows: '17 16 15 14 13 12 11 10 9 8 7 6 5 4 3 2 1' }, { input: '5\n', shows: '5' }],
      tests: [['Uses realloc', uses('realloc')]],
    }),
    fnTask('medium', 'Grow safely', {
      prompt: 'Write a function `grow` that makes the caller\'s array twice as large. It gets the address of the pointer and of `room`. If it works, it changes both and returns `true`. If there is no memory, it leaves **everything** as it is, and returns `false`.',
      headers: ['stdlib.h', 'stdbool.h'],
      write: c`bool grow(int **a, int *room) {
    int *more = realloc(*a, *room * 2 * sizeof(int));
    if (more == NULL) {
        return false;
    }
    *a = more;
    *room *= 2;
    return true;
}`,
      main: c`int room = 3;
int *a = malloc(room * sizeof(int));
if (a == NULL) {
    return 1;
}
a[2] = 9;
if (grow(&a, &room)) {
    a[5] = 1;
    printf("%d places, %d %d\n", room, a[2], a[5]);
}
free(a);`,
      hint: '`*a` is the caller\'s pointer. Put the result of `realloc` into a pointer of your own first.',
      shows: '6 places, 9 1',
      tests: [['Without memory, nothing changes', isTrue('({ int r = 1000, *a = malloc(4 * r), *old = a; a[0] = 3; r = 200000000; int ok = !grow(&a, &r) && a == old && r == 200000000 && a[0] == 3; free(a); ok; })')]],
    }),
    inMain('medium', 'How often did it grow?', {
      prompt: 'Store the numbers from 1 to `n` in an array that begins with room for 1, and doubles whenever it is full. Show how often it had to grow, and how much room there is at the end.',
      headers: M,
      given: 'int n = 1000;',
      add: c`int room = 1, count = 0, grown = 0;
int *a = malloc(room * sizeof(int));
if (a == NULL) {
    return 1;
}
for (int i = 1; i <= n; i++) {
    if (count == room) {
        room *= 2;
        int *more = realloc(a, room * sizeof(int));
        if (more == NULL) {
            free(a);
            return 1;
        }
        a = more;
        grown++;
    }
    a[count] = i;
    count++;
}
printf("%d %d\n", grown, room);
free(a);`,
      hint: 'Add 1 to a counter each time you call `realloc`. For 1000 numbers it isn\'t much!',
      shows: '10 1024',
      again: [{ swap: [['n = 1000', 'n = 1']], shows: '0 1' }, { swap: [['n = 1000', 'n = 5']], shows: '3 8' }],
      tests: [['Uses realloc', uses('realloc')]],
    }),
    inMain('hard', 'If it fails', {
      prompt: 'This program asks for far too much memory. `realloc` returns `NULL`, and the old numbers are lost. Repair it: if there isn\'t enough memory, show `not enough` and then the old numbers.',
      headers: M,
      starter: c`int wanted = 500000000;
int *a = malloc(2 * sizeof(int));
if (a == NULL) {
    return 1;
}
a[0] = 7;
a[1] = 8;
a = realloc(a, (size_t)wanted * sizeof(int));
printf("%d %d\n", a[0], a[1]);
free(a);`,
      answer: c`int wanted = 500000000;
int *a = malloc(2 * sizeof(int));
if (a == NULL) {
    return 1;
}
a[0] = 7;
a[1] = 8;
int *more = realloc(a, (size_t)wanted * sizeof(int));
if (more == NULL) {
    printf("not enough\n");
} else {
    a = more;
}
printf("%d %d\n", a[0], a[1]);
free(a);`,
      hint: 'Give the result to a second pointer, `more`. Only if it isn\'t `NULL`, `a` gets the new address.',
      shows: 'not enough\n7 8',
      again: { swap: [['wanted = 500000000', 'wanted = 10']], shows: '7 8' },
      tests: [['Doesn\'t overwrite a at once', matches('^(?![\\s\\S]*\\ba\\s*=\\s*(?:\\([^)]*\\)\\s*)?realloc)')]],
    }),
    fnTask('hard', 'A line of any length', {
      prompt: 'Write a function `read_line` that reads a line with `getchar`, however long it is, and returns it in new memory without the `\'\\n\'`. If the input is at its end at once, or there is no memory, it returns `NULL`. The input is `Good morning` and `Bye`.',
      headers: M,
      write: c`char *read_line(void) {
    int sign = getchar();
    if (sign == EOF) {
        return NULL;
    }
    int count = 0, room = 8;
    char *line = malloc(room);
    if (line == NULL) {
        return NULL;
    }
    while (sign != '\n' && sign != EOF) {
        if (count + 1 == room) {
            room *= 2;
            char *more = realloc(line, room);
            if (more == NULL) {
                free(line);
                return NULL;
            }
            line = more;
        }
        line[count] = sign;
        count++;
        sign = getchar();
    }
    line[count] = '\0';
    return line;
}`,
      main: c`char *line = NULL;
while ((line = read_line()) != NULL) {
    printf("[%s]\n", line);
    free(line);
}`,
      hint: 'Keep `getchar()` in an `int`, and compare it with `EOF` and `\'\\n\'`. There must always be one free place for the `\'\\0\'`, so grow when `count + 1 == room`.',
      input: 'Good morning\nBye\n',
      shows: '[Good morning]\n[Bye]',
      again: { input: '\nThis line is quite a bit longer than eight characters\nend', shows: '[]\n[This line is quite a bit longer than eight characters]\n[end]' },
    }),
    fnTask('expert', 'Put it in the middle', {
      prompt: 'Write a function `insert_at` that puts a value at an index of an array with `*size` numbers. The later ones move up. The array grows by one place, so its address can change. If the index is below 0 or above `*size`, or there is no memory, nothing changes, and it returns `false`.',
      headers: ['stdlib.h', 'stdbool.h'],
      write: c`bool insert_at(int **a, int *size, int index, int value) {
    if (index < 0 || index > *size) {
        return false;
    }
    int *more = realloc(*a, (*size + 1) * sizeof(int));
    if (more == NULL) {
        return false;
    }
    for (int i = *size; i > index; i--) {
        more[i] = more[i - 1];
    }
    more[index] = value;
    *a = more;
    (*size)++;
    return true;
}`,
      main: c`int *a = NULL, size = 0;
insert_at(&a, &size, 0, 3);
insert_at(&a, &size, 0, 1);
insert_at(&a, &size, 1, 2);
insert_at(&a, &size, 3, 4);
insert_at(&a, &size, 9, 99);
for (int i = 0; i < size; i++) {
    printf("%d ", a[i]);
}
printf("\n");
free(a);`,
      hint: 'Check the index first, and then make one more place. Move the values from the back, so that none is overwritten.',
      shows: '1 2 3 4',
      tests: [['-1 is no index', isTrue('({ int *a = NULL, n = 0; !insert_at(&a, &n, -1, 5) && n == 0 && a == NULL; })')]],
    }),
    fnTask('expert', 'Grow and shrink', {
      prompt: 'Write `push` and `pop` for a stack. `push` puts a value on top. If it is full, `room` is doubled (from 0 it becomes 4). `pop` takes the top value off, and returns `false` if there is none. After that, if `room` is above 4 and only a **quarter** of it is in use, `pop` makes the memory half as large. The stack begins as `{0}`.',
      headers: ['stdlib.h', 'stdbool.h'],
      above: c`typedef struct {
    int *items;
    int count;
    int room;
} Stack;`,
      write: c`bool push(Stack *s, int value) {
    if (s->count == s->room) {
        int room = s->room == 0 ? 4 : s->room * 2;
        int *more = realloc(s->items, room * sizeof(int));
        if (more == NULL) {
            return false;
        }
        s->items = more;
        s->room = room;
    }
    s->items[s->count] = value;
    s->count++;
    return true;
}

bool pop(Stack *s, int *value) {
    if (s->count == 0) {
        return false;
    }
    s->count--;
    *value = s->items[s->count];
    if (s->room > 4 && s->count <= s->room / 4) {
        int *less = realloc(s->items, s->room / 2 * sizeof(int));
        if (less != NULL) {
            s->items = less;
            s->room /= 2;
        }
    }
    return true;
}`,
      main: c`Stack s = {0};
for (int i = 1; i <= 20; i++) {
    push(&s, i);
}
printf("%d of %d\n", s.count, s.room);
int value = 0, sum = 0;
while (pop(&s, &value)) {
    sum += value;
}
printf("%d of %d, sum %d\n", s.count, s.room, sum);
free(s.items);`,
      hint: '`realloc(NULL, …)` works like `malloc`, so `push` needs no special case. In `pop`, take the value out first, and only then make the memory smaller.',
      shows: '20 of 32\n0 of 4, sum 210',
      tests: [['At 8 of 32 it becomes 16', isTrue('({ Stack k = {0}; int v = 0; for (int i = 0; i < 17; i++) push(&k, i); while (k.count > 8) pop(&k, &v); int ok = v == 8 && k.room == 16 && k.items[7] == 7; free(k.items); ok; })')]],
    }),
  ],
  questions: [
    mc('What does `realloc` do with the values that are already there?', ['It keeps them', 'It sets them to 0', 'It frees them', 'It sorts them'], 0,
      'As many as fit into the new size.'),
    mc('What about the **old** address after `realloc` has worked?', ['Don\'t use it any more', 'It is always the same', 'It is NULL', 'You must free it'], 0,
      '`realloc` may have moved everything, and has freed the old place.', stops(c`int *a = calloc(1, 4), *b = realloc(a, 400);
printf("%d\n", a[0]);
free(b);`, 'freed')),
    mc('What is dangerous about `a = realloc(a, size);`?', ['If it fails, the only address of the old memory is lost', 'It is too slow', 'a becomes shorter', 'Nothing'], 0,
      'So use a second pointer.'),
    mc('What does `realloc(NULL, 40)` do?', ['The same as malloc(40)', 'It crashes', 'Nothing', 'It frees 40 bytes'], 0,
      'Handy for a list that begins empty.', run(c`int *a = realloc(NULL, 40);
if (a == NULL) return 1;
a[9] = 5;
printf("%d\n", a[9]);
free(a);`, '5')),
    mc('What is in the new places at the end?', ['Nothing useful, so store a value first', 'Always 0', 'Copies of the first ones', 'NULL'], 0,
      'As with `malloc`.'),
    mc('Why double the room, instead of adding 1?', ['Then it has to grow only rarely', 'realloc can only double', 'It saves memory', 'Because of int'], 0,
      'For 1000 values, 10 times are enough.'),
    mc('What is the difference between `count` and `room`?', ['count is in use, room is how many fit', 'They are always equal', 'room is in bytes', 'count is larger'], 0,
      'When they are equal, it is full.'),
    mc('`realloc` returned `NULL`. What about the old memory?', ['It is still there, and must be freed one day', 'It is gone', 'It is empty', 'It became smaller'], 0,
      'Nothing has changed.'),
    qShort('The room begins with 4 and is doubled when it is full. How large is it after 9 values?', '16', '4, 8, 16.'),
  ],
})
