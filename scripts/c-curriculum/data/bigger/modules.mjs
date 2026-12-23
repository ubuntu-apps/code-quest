// Bigger programs: Modules like a closed box. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, files, filesExample, filesTask, header, isTrue, makeTopic, matches, mc, programWith, qShort, snippet, unit } from '../_builders.mjs'

const L = ['stdlib.h']
const lampH = header('lamp.h', c`typedef struct Lamp Lamp;

Lamp *lamp_new(void);
void lamp_press(Lamp *lamp);
bool lamp_is_on(const Lamp *lamp);
void lamp_free(Lamp *lamp);`, ['stdbool.h'])
const lampC = unit(['stdlib.h', '"lamp.h"'], c`struct Lamp {
    bool on;
    int presses;
};

Lamp *lamp_new(void) {
    return calloc(1, sizeof(Lamp));
}

void lamp_press(Lamp *lamp) {
    lamp->on = !lamp->on;
    lamp->presses++;
}

bool lamp_is_on(const Lamp *lamp) {
    return lamp->on;
}

void lamp_free(Lamp *lamp) {
    free(lamp);
}`)
const lampMain = programWith(['"lamp.h"'], c`Lamp *lamp = lamp_new();
if (lamp == NULL) {
    return 1;
}
lamp_press(lamp);
printf("%s\n", lamp_is_on(lamp) ? "on" : "off");
lamp_free(lamp);`)
const stackH = header('stack.h', c`typedef struct Stack Stack;

// Returns an empty stack (give it back with stack_free), or NULL.
Stack *stack_new(void);
void stack_free(Stack *s);

// Returns false if there is no memory.
bool stack_push(Stack *s, int value);

// Returns false if the stack is empty.
bool stack_pop(Stack *s, int *value);
int stack_size(const Stack *s);`, ['stdbool.h'])
const stackC = unit(['stdlib.h', '"stack.h"'], c`struct Stack {
    int *items;
    int count, room;
};

Stack *stack_new(void) {
    return calloc(1, sizeof(Stack));
}

void stack_free(Stack *s) {
    if (s != NULL) {
        free(s->items);
        free(s);
    }
}

bool stack_push(Stack *s, int value) {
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

bool stack_pop(Stack *s, int *value) {
    if (s->count == 0) {
        return false;
    }
    s->count--;
    *value = s->items[s->count];
    return true;
}

int stack_size(const Stack *s) {
    return s->count;
}`)

export default makeTopic({
  id: 'closed_modules',
  title: 'Modules like a closed box',
  paragraphs: [
    'With `static`, there is only one counter in the whole program. But what if you need ten of them? Then the module needs a **type**, and its details can still stay hidden:',
    filesExample({ 'lamp.h': lampH, 'lamp.c': lampC, 'main.c': lampMain }),
    'The header only says that there is a type `Lamp`. What is inside stands in `lamp.c`. So `main.c` can\'t write `lamp->on`, because it doesn\'t know this member. It may only keep the **pointer**, and pass it to the functions. This is called an *opaque type*.',
    'You have used such a type for a long time without knowing it: a file in C is a `FILE *`, and nobody looks inside.',
    'What do you gain? You can rebuild everything inside `lamp.c` whenever you like. As long as the header stays the same, not a single line in the other files has to change.',
    'The functions of a module usually come in this pattern:\n\n```text\nlamp_new     makes one\nlamp_...     works with it\nlamp_free    gives it back\n```',
    'All names begin with the name of the module. So you see at once where a function comes from, and names don\'t collide. And a comment in the header says what others must know: who frees the memory, and what happens if something goes wrong.',
  ],
  sandboxCode: files({ 'stack.h': stackH, 'stack.c': stackC, 'main.c': programWith(['"stack.h"'], c`Stack *s = stack_new();
if (s == NULL) {
    return 1;
}
for (int i = 1; i <= 5; i++) {
    stack_push(s, i * i);
}
int value = 0;
while (stack_pop(s, &value)) {
    printf("%d ", value);
}
printf("\n");
stack_free(s);`) }),
  sandboxSnippets: [
    snippet('The box is closed', files({
      'lamp.h': `// Shows an error: main.c doesn't know what is inside a Lamp.\n${lampH}`,
      'lamp.c': lampC,
      'main.c': programWith(['"lamp.h"'], c`Lamp *lamp = lamp_new();
if (lamp == NULL) {
    return 1;
}
lamp->on = true;
lamp_free(lamp);`),
    })),
    snippet('Two lamps', files({
      'lamp.h': lampH,
      'lamp.c': lampC,
      'main.c': programWith(['"lamp.h"'], c`Lamp *a = lamp_new(), *b = lamp_new();
if (a != NULL && b != NULL) {
    lamp_press(a);
    lamp_press(b);
    lamp_press(b);
    printf("%d %d\n", lamp_is_on(a), lamp_is_on(b));
}
lamp_free(a);
lamp_free(b);`),
    })),
  ],
  readMore: CPPREF('language/struct', 'cppreference: struct declarations'),
  challenges: [
    filesTask('easy', 'Use the box', {
      prompt: 'The module `lamp` is ready. In `main`, make a lamp, press it `times` times, show `on` or `off`, and give it back.',
      files: {
        'lamp.h': lampH,
        'lamp.c': lampC,
        'main.c': programWith(['"lamp.h"'], c`int times = 3;
Lamp *lamp = lamp_new();
if (lamp == NULL) {
    return 1;
}
for (int i = 0; i < times; i++) {
    lamp_press(lamp);
}
printf("%s\n", lamp_is_on(lamp) ? "on" : "off");
lamp_free(lamp);`),
      },
      starter: { 'main.c': programWith(['"lamp.h"'], c`int times = 3;`) },
      hint: 'Read `lamp.h`: everything you need is there. `Lamp *lamp = lamp_new();`, a check for `NULL`, and `lamp_free(lamp);` at the end.',
      shows: 'on',
      again: { swap: [['times = 3', 'times = 4']], shows: 'off' },
    }),
    filesTask('easy', 'One more question', {
      prompt: 'Lamps already count how often they are pressed, but nobody can ask for it. Add `lamp_presses` to the module: in the header and in `lamp.c`.',
      files: {
        'lamp.h': lampH.replace('void lamp_free', 'int lamp_presses(const Lamp *lamp);\nvoid lamp_free'),
        'lamp.c': `${lampC}\n\n${c`int lamp_presses(const Lamp *lamp) {
    return lamp->presses;
}`}`,
        'main.c': programWith(['"lamp.h"'], c`Lamp *lamp = lamp_new();
if (lamp == NULL) {
    return 1;
}
lamp_press(lamp);
lamp_press(lamp);
printf("%d\n", lamp_presses(lamp));
lamp_free(lamp);`),
      },
      starter: { 'lamp.h': lampH, 'lamp.c': lampC },
      hint: '`int lamp_presses(const Lamp *lamp)`. In `lamp.c`, you may look inside: `lamp->presses`.',
      shows: '2',
      again: { swap: [['lamp_press(lamp);', 'lamp_press(lamp); lamp_press(lamp);']], shows: '3' },
    }),
    filesTask('easy', 'Close the box', {
      prompt: 'The struct stands in the header, so everybody can look inside. Move its details into `clock.c`. In the header, only `typedef struct Clock Clock;` stays.',
      files: {
        'clock.h': header('clock.h', c`typedef struct Clock Clock;

Clock *clock_new(int hour);
void clock_tick(Clock *c);
int clock_hour(const Clock *c);
void clock_free(Clock *c);`),
        'clock.c': unit(['stdlib.h', '"clock.h"'], c`struct Clock {
    int hour;
};

Clock *clock_new(int hour) {
    Clock *c = malloc(sizeof(Clock));
    if (c != NULL) {
        c->hour = hour;
    }
    return c;
}

void clock_tick(Clock *c) {
    c->hour = (c->hour + 1) % 24;
}

int clock_hour(const Clock *c) {
    return c->hour;
}

void clock_free(Clock *c) {
    free(c);
}`),
        'main.c': programWith(['"clock.h"'], c`Clock *c = clock_new(23);
if (c == NULL) {
    return 1;
}
clock_tick(c);
printf("%d\n", clock_hour(c));
clock_free(c);`),
      },
      starter: {
        'clock.h': header('clock.h', c`typedef struct Clock {
    int hour;
} Clock;

Clock *clock_new(int hour);
void clock_tick(Clock *c);
int clock_hour(const Clock *c);
void clock_free(Clock *c);`),
        'clock.c': unit(['stdlib.h', '"clock.h"'], c`Clock *clock_new(int hour) {
    Clock *c = malloc(sizeof(Clock));
    if (c != NULL) {
        c->hour = hour;
    }
    return c;
}

void clock_tick(Clock *c) {
    c->hour = (c->hour + 1) % 24;
}

int clock_hour(const Clock *c) {
    return c->hour;
}

void clock_free(Clock *c) {
    free(c);
}`),
      },
      hint: 'In `clock.c`: `struct Clock { int hour; };`, without `typedef`, because the header has that already.',
      shows: '0',
      again: { swap: [['clock_new(23)', 'clock_new(8)']], shows: '9' },
      tests: [['The header hides the members', matches('typedef\\s+struct\\s+Clock\\s+Clock\\s*;')], ['clock.c has them', matches('#include "clock\\.h"[\\s\\S]*struct\\s+Clock\\s*\\{')]],
    }),
    filesTask('medium', 'New and free', {
      prompt: 'A `Player` owns a copy of the name. Write `player_new` and `player_free` in `player.c`. If there is no memory, `player_new` returns `NULL` and leaves nothing behind.',
      files: {
        'player.h': header('player.h', c`typedef struct Player Player;

// Returns a new player (give it back with player_free), or NULL.
Player *player_new(const char name[]);
void player_free(Player *p);
const char *player_name(const Player *p);`),
        'player.c': unit(['stdlib.h', 'string.h', '"player.h"'], c`struct Player {
    char *name;
};

Player *player_new(const char name[]) {
    Player *p = malloc(sizeof(Player));
    if (p == NULL) {
        return NULL;
    }
    p->name = strdup(name);
    if (p->name == NULL) {
        free(p);
        return NULL;
    }
    return p;
}

void player_free(Player *p) {
    if (p != NULL) {
        free(p->name);
        free(p);
    }
}

const char *player_name(const Player *p) {
    return p->name;
}`),
        'main.c': programWith(['"player.h"'], c`char name[] = "Ada";
Player *p = player_new(name);
if (p == NULL) {
    return 1;
}
name[0] = 'X';
printf("%s\n", player_name(p));
player_free(p);
player_free(NULL);`),
      },
      starter: { 'player.c': unit(['stdlib.h', 'string.h', '"player.h"'], c`struct Player {
    char *name;
};

// Write player_new and player_free here

const char *player_name(const Player *p) {
    return p->name;
}`) },
      hint: 'As in the quest about memory: first the struct, then `strdup` for the name, with a check after each. Free the inside first.',
      shows: 'Ada',
      again: { swap: [['"Ada"', '"Grace"']], shows: 'Grace' },
    }),
    filesTask('medium', 'Only through the door', {
      prompt: '`main.c` reaches into the module, and doesn\'t compile. The header offers everything it needs. Repair only `main.c`.',
      files: {
        'stack.h': stackH,
        'stack.c': stackC,
        'main.c': programWith(['"stack.h"'], c`Stack *s = stack_new();
if (s == NULL) {
    return 1;
}
stack_push(s, 7);
stack_push(s, 9);
int top = 0;
stack_pop(s, &top);
printf("%d, and %d left\n", top, stack_size(s));
stack_free(s);`),
      },
      starter: { 'main.c': programWith(['"stack.h"'], c`Stack *s = stack_new();
if (s == NULL) {
    return 1;
}
stack_push(s, 7);
stack_push(s, 9);
int top = s->items[s->count - 1];
s->count--;
printf("%d, and %d left\n", top, s->count);
stack_free(s);`) },
      hint: '`stack_pop(s, &top)` takes the top one off and stores it. `stack_size(s)` tells how many are left.',
      shows: '9, and 1 left',
      again: { swap: [['stack_push(s, 9)', 'stack_push(s, 30)']], shows: '30, and 1 left' },
    }),
    filesTask('medium', 'Look without taking', {
      prompt: 'Add `stack_top` to the module. It works like `stack_pop`, but the value **stays** on the stack. Write the prototype with a comment, and the function.',
      files: {
        'stack.h': stackH.replace('int stack_size', '// Like stack_pop, but the value stays.\nbool stack_top(const Stack *s, int *value);\nint stack_size'),
        'stack.c': `${stackC}\n\n${c`bool stack_top(const Stack *s, int *value) {
    if (s->count == 0) {
        return false;
    }
    *value = s->items[s->count - 1];
    return true;
}`}`,
        'main.c': programWith(['"stack.h"'], c`Stack *s = stack_new();
if (s == NULL) {
    return 1;
}
int value = 0;
printf("%d\n", stack_top(s, &value));
stack_push(s, 5);
stack_push(s, 6);
stack_top(s, &value);
printf("%d of %d\n", value, stack_size(s));
stack_free(s);`),
      },
      starter: { 'stack.h': stackH, 'stack.c': stackC },
      hint: '`bool stack_top(const Stack *s, int *value)`. The top one is `s->items[s->count - 1]`, but only if `count` isn\'t 0.',
      shows: '0\n6 of 2',
      again: { swap: [['stack_push(s, 6)', 'stack_push(s, 60)']], shows: '0\n60 of 2' },
    }),
    filesTask('hard', 'A new inside', {
      prompt: 'This `Set` holds numbers from 0 to 99. Inside it is an array of numbers, and `set_has` has to search it. Rebuild `set.c`: use an array of 100 marks (`bool`), so that nothing has to be searched. The header and `main.c` stay exactly as they are.',
      files: {
        'set.h': header('set.h', c`typedef struct Set Set;

Set *set_new(void);
void set_free(Set *s);

// Adds n (0 to 99). Other numbers, and numbers that are already there, change nothing.
void set_add(Set *s, int n);
bool set_has(const Set *s, int n);
int set_size(const Set *s);`, ['stdbool.h']),
        'set.c': unit([...L, '"set.h"'], c`struct Set {
    bool has[100];
    int count;
};

Set *set_new(void) {
    return calloc(1, sizeof(Set));
}

void set_free(Set *s) {
    free(s);
}

bool set_has(const Set *s, int n) {
    return n >= 0 && n < 100 && s->has[n];
}

void set_add(Set *s, int n) {
    if (n < 0 || n >= 100 || s->has[n]) {
        return;
    }
    s->has[n] = true;
    s->count++;
}

int set_size(const Set *s) {
    return s->count;
}`),
        'main.c': programWith(['"set.h"'], c`Set *s = set_new();
if (s == NULL) {
    return 1;
}
int numbers[] = {7, 3, 7, 99, 100, -1};
for (int i = 0; i < 6; i++) {
    set_add(s, numbers[i]);
}
printf("%d numbers\n", set_size(s));
printf("%d %d %d\n", set_has(s, 7), set_has(s, 8), set_has(s, 100));
set_free(s);`),
      },
      starter: { 'set.c': unit([...L, '"set.h"'], c`struct Set {
    int numbers[100];
    int count;
};

Set *set_new(void) {
    return calloc(1, sizeof(Set));
}

void set_free(Set *s) {
    free(s);
}

bool set_has(const Set *s, int n) {
    for (int i = 0; i < s->count; i++) {
        if (s->numbers[i] == n) {
            return true;
        }
    }
    return false;
}

void set_add(Set *s, int n) {
    if (n < 0 || n >= 100 || set_has(s, n)) {
        return;
    }
    s->numbers[s->count] = n;
    s->count++;
}

int set_size(const Set *s) {
    return s->count;
}`) },
      hint: 'With `bool has[100];`, a number is in the set if `s->has[n]` is true. In `set_has`, check first that `n` is a valid index.',
      shows: '3 numbers\n1 0 0',
      again: { swap: [['{7, 3, 7,', '{7, 8, 1,']], shows: '4 numbers\n1 1 0' },
      tests: [['Uses marks', matches('bool\\s+\\w+\\s*\\[\\s*100\\s*\\]')], ['set_has doesn\'t search', matches('^(?![\\s\\S]*set_has\\s*\\([^)]*\\)\\s*\\{[^}]*(?:for|while))')], ['-5 does no harm', isTrue('({ Set *s = set_new(); set_add(s, -5); int ok = !set_has(s, -5) && set_size(s) == 0; set_free(s); ok; })')]],
    }),
    filesTask('hard', 'A queue of your own', {
      prompt: 'Write `queue.c` for the header. Whoever joins first is served first. The queue has room for 5 numbers. `queue_join` returns `false` if it is full, and `queue_serve` returns `false` if it is empty.',
      files: {
        'queue.h': header('queue.h', c`typedef struct Queue Queue;

Queue *queue_new(void);
void queue_free(Queue *q);
bool queue_join(Queue *q, int number);
bool queue_serve(Queue *q, int *number);`, ['stdbool.h']),
        'queue.c': unit([...L, '"queue.h"'], c`enum { ROOM = 5 };

struct Queue {
    int numbers[ROOM];
    int first, count;
};

Queue *queue_new(void) {
    return calloc(1, sizeof(Queue));
}

void queue_free(Queue *q) {
    free(q);
}

bool queue_join(Queue *q, int number) {
    if (q->count == ROOM) {
        return false;
    }
    q->numbers[(q->first + q->count) % ROOM] = number;
    q->count++;
    return true;
}

bool queue_serve(Queue *q, int *number) {
    if (q->count == 0) {
        return false;
    }
    *number = q->numbers[q->first];
    q->first = (q->first + 1) % ROOM;
    q->count--;
    return true;
}`),
        'main.c': programWith(['"queue.h"'], c`Queue *q = queue_new();
if (q == NULL) {
    return 1;
}
queue_join(q, 11);
queue_join(q, 22);
int number = 0;
queue_serve(q, &number);
printf("%d\n", number);
queue_join(q, 33);
while (queue_serve(q, &number)) {
    printf("%d\n", number);
}
queue_free(q);`),
      },
      starter: { 'queue.c': unit([...L, '"queue.h"'], '// Write the module here') },
      hint: 'The struct needs the array and a count. When one is served, either move all the others up, or remember where the first one is and go round in a circle: `(first + count) % 5`.',
      shows: '11\n22\n33',
      again: { swap: [['queue_join(q, 22)', 'queue_join(q, 2)']], shows: '11\n2\n33' },
      tests: [
        ['The sixth doesn\'t fit', isTrue('({ Queue *q = queue_new(); int ok = 1; for (int i = 0; i < 5; i++) ok = ok && queue_join(q, i); ok = ok && !queue_join(q, 9); queue_free(q); ok; })')],
        ['It works many times', isTrue('({ Queue *q = queue_new(); int ok = 1, n = -1; queue_join(q, 100); for (int i = 0; i < 20; i++) { queue_join(q, i); ok = ok && queue_serve(q, &n) && n == (i == 0 ? 100 : i - 1); } queue_serve(q, &n); ok = ok && n == 19 && !queue_serve(q, &n); queue_free(q); ok; })')],
      ],
    }),
    filesTask('expert', 'A module from the outside', {
      prompt: 'This time you only see how `main.c` uses the module `deck`. Write `deck.h` and `deck.c`. A new deck holds the cards 1 to `size`. `deck_draw` takes the highest card that is left, and returns 0 if the deck is empty. `deck_left` tells how many there are.',
      files: {
        'deck.h': header('deck.h', c`typedef struct Deck Deck;

// Returns a deck with the cards 1 to size (give it back with deck_free), or NULL.
Deck *deck_new(int size);
int deck_draw(Deck *d);
int deck_left(const Deck *d);
void deck_free(Deck *d);`),
        'deck.c': unit([...L, '"deck.h"'], c`struct Deck {
    int left;
};

Deck *deck_new(int size) {
    Deck *d = malloc(sizeof(Deck));
    if (d != NULL) {
        d->left = size;
    }
    return d;
}

int deck_draw(Deck *d) {
    if (d->left == 0) {
        return 0;
    }
    d->left--;
    return d->left + 1;
}

int deck_left(const Deck *d) {
    return d->left;
}

void deck_free(Deck *d) {
    free(d);
}`),
        'main.c': programWith(['"deck.h"'], c`Deck *d = deck_new(3);
if (d == NULL) {
    return 1;
}
int a = deck_draw(d);
int b = deck_draw(d);
printf("%d %d, %d left\n", a, b, deck_left(d));
deck_draw(d);
printf("%d\n", deck_draw(d));
deck_free(d);`),
      },
      starter: { 'deck.h': '// Write the header here', 'deck.c': '// Write the module here' },
      hint: 'Do you need an array at all? The cards that are left are always 1, 2, 3 and so on, up to some number. Nobody outside can see how you did it: that is the beauty of it.',
      shows: '3 2, 1 left\n0',
      again: { swap: [['deck_new(3)', 'deck_new(10)']], shows: '10 9, 8 left\n7' },
      tests: [['The type is opaque', matches('typedef\\s+struct\\s+Deck\\s+Deck\\s*;')], ['An empty deck', isTrue('({ Deck *d = deck_new(0); int ok = deck_left(d) == 0 && deck_draw(d) == 0 && deck_left(d) == 0; deck_free(d); ok; })')]],
    }),
    filesTask('expert', 'A module that uses a module', {
      prompt: 'Write `undo.c`. A `Number` has a value that can be changed and restored. Inside, it uses a `Stack` for the old values. `number_undo` goes one step back, and returns `false` if there is nothing to undo. `main.c` knows nothing of the stack.',
      files: {
        'stack.h': stackH,
        'stack.c': stackC,
        'undo.h': header('undo.h', c`typedef struct Number Number;

// Returns a new number with the value 0 (give it back with number_free), or NULL.
Number *number_new(void);
void number_free(Number *n);

void number_set(Number *n, int value);
int number_get(const Number *n);
bool number_undo(Number *n);`, ['stdbool.h']),
        'undo.c': unit([...L, '"stack.h"', '"undo.h"'], c`struct Number {
    int value;
    Stack *old;
};

Number *number_new(void) {
    Number *n = calloc(1, sizeof(Number));
    if (n == NULL) {
        return NULL;
    }
    n->old = stack_new();
    if (n->old == NULL) {
        free(n);
        return NULL;
    }
    return n;
}

void number_free(Number *n) {
    if (n != NULL) {
        stack_free(n->old);
        free(n);
    }
}

void number_set(Number *n, int value) {
    if (stack_push(n->old, n->value)) {
        n->value = value;
    }
}

int number_get(const Number *n) {
    return n->value;
}

bool number_undo(Number *n) {
    return stack_pop(n->old, &n->value);
}`),
        'main.c': programWith(['"undo.h"'], c`Number *n = number_new();
if (n == NULL) {
    return 1;
}
number_set(n, 5);
number_set(n, 8);
number_undo(n);
printf("%d\n", number_get(n));
number_undo(n);
printf("%d %d\n", number_get(n), number_undo(n));
number_free(n);`),
      },
      starter: { 'undo.c': unit([...L, '"stack.h"', '"undo.h"'], '// Write the module here') },
      hint: 'The struct holds the value and a `Stack *old`. `number_set` pushes the old value first. `stack_pop(n->old, &n->value)` does the whole undo. `number_free` must also give the stack back.',
      shows: '5\n0 0',
      again: { swap: [['number_set(n, 5)', 'number_set(n, 50)']], shows: '50\n0 0' },
      tests: [['Two numbers don\'t disturb each other', isTrue('({ Number *a = number_new(), *b = number_new(); number_set(a, 1); number_set(b, 2); number_set(b, 3); number_undo(b); int ok = number_get(a) == 1 && number_get(b) == 2; number_free(a); number_free(b); ok; })')], ['Uses the stack', matches('undo[\\s\\S]*stack_push')]],
    }),
  ],
  questions: [
    mc('What is an opaque type?', ['Others know its name, but not what is inside', 'A type without a name', 'A type with only one member', 'A private function'], 0,
      'The struct itself stands in the `.c` file.'),
    mc('What can `main.c` do with a `Lamp *` if `Lamp` is opaque?', ['Keep it and pass it to the functions of the module', 'Read lamp->on', 'Copy the struct', 'Use sizeof(Lamp)'], 0,
      'It doesn\'t know the members, nor the size.', { code: files({ 'lamp.h': lampH, 'lamp.c': lampC, 'main.c': programWith(['"lamp.h"'], c`Lamp *l = lamp_new();
printf("%d\n", l->on);`) }), error: 'incomplete' }),
    mc('What is the greatest gain?', ['The inside can be rebuilt without changing other files', 'It needs less memory', 'It needs no free', 'It is shorter'], 0,
      'Only the header must stay the same.'),
    mc('Why does `lamp_new` return a pointer, and not a `Lamp`?', ['main.c doesn\'t know how large a Lamp is', 'It is a habit', 'Pointers are faster', 'Because of bool'], 0,
      'So only the module can make one.'),
    mc('Who gives a lamp back?', ['Whoever made it with lamp_new, by calling lamp_free', 'main always frees it by itself', 'free(lamp) in every file', 'Nobody'], 0,
      'The module knows what belongs to it.'),
    mc('Why do all names begin with `lamp_`?', ['You see where they come from, and names don\'t collide', 'C demands it', 'So that they are private', 'Because of the guard'], 0,
      'C has no other way to group names.'),
    mc('Which well-known type of C is opaque?', ['FILE', 'int', 'char', 'bool'], 0,
      'You always use a `FILE *`.'),
    mc('What belongs in a comment in the header?', ['Who frees the memory, and what happens in case of an error', 'How the loop works', 'The date', 'The names of the private helpers'], 0,
      'Everything the user of the module must know.'),
    qShort('In which file does the struct of an opaque type `Deck` stand: `deck.h` or `deck.c`?', 'deck.c', 'The header has only `typedef struct Deck Deck;`.'),
  ],
})
