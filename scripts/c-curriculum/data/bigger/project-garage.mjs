// Bigger programs side quest (medium): A parking garage. Lesson, Try-it snippets, challenges and quiz.
import { c, files, filesTask, header, isTrue, makeProject, matches, mc, programWith, qShort, snippet, stopsWith, unit } from '../_builders.mjs'

const G = ['"garage.h"']
const garageH = header('garage.h', c`typedef struct Garage Garage;

// Returns an empty garage (give it back with garage_free), or NULL.
Garage *garage_new(int places);
void garage_free(Garage *g);

// How many places are free?
int garage_left(const Garage *g);

// Parks a car and returns its place, from 1. Returns 0 if the garage
// is full, or if the car is already inside.
int garage_enter(Garage *g, const char plate[], int now);

// Lets a car out and returns its minutes, or -1 if it isn't here.
int garage_leave(Garage *g, const char plate[], int now);`)
const top = c`enum { PLATE_SIZE = 10 };

typedef struct {
    char plate[PLATE_SIZE]; // Empty if the place is free
    int came;
} Place;

struct Garage {
    int size;
    Place *places;
};`
const newFree = c`Garage *garage_new(int places) {
    Garage *g = malloc(sizeof(Garage));
    if (g == NULL) {
        return NULL;
    }
    g->size = places;
    g->places = calloc(places, sizeof(Place));
    if (g->places == NULL) {
        free(g);
        return NULL;
    }
    return g;
}

void garage_free(Garage *g) {
    if (g != NULL) {
        free(g->places);
        free(g);
    }
}`
const left = c`int garage_left(const Garage *g) {
    int count = 0;
    for (int i = 0; i < g->size; i++) {
        if (g->places[i].plate[0] == '\0') {
            count++;
        }
    }
    return count;
}`
const search = c`// Returns the index of a plate, or -1. The empty text finds a free place.
static int find(const Garage *g, const char plate[]) {
    for (int i = 0; i < g->size; i++) {
        if (strcmp(g->places[i].plate, plate) == 0) {
            return i;
        }
    }
    return -1;
}`
const enter = c`int garage_enter(Garage *g, const char plate[], int now) {
    assert(plate[0] != '\0' && strlen(plate) < PLATE_SIZE);
    int i = find(g, "");
    if (i == -1 || find(g, plate) != -1) {
        return 0;
    }
    strcpy(g->places[i].plate, plate);
    g->places[i].came = now;
    return i + 1;
}`
const leave = c`int garage_leave(Garage *g, const char plate[], int now) {
    int i = find(g, plate);
    if (i == -1) {
        return -1;
    }
    assert(now >= g->places[i].came);
    g->places[i].plate[0] = '\0';
    return now - g->places[i].came;
}`
const INC = ['assert.h', 'stdlib.h', 'string.h', '"garage.h"']
const garageC = (...parts) => unit(INC, [top, ...parts].join('\n\n'))
const fullC = garageC(newFree, left, search, enter, leave)
const tariffH = header('tariff.h', c`// Returns the price in cents.
int fee(int minutes);`)
const tariffC = unit(['"tariff.h"'], c`enum { FREE_MINUTES = 30, CENTS_PER_HOUR = 200, MAX_CENTS = 1200 };

int fee(int minutes) {
    if (minutes <= FREE_MINUTES) {
        return 0;
    }
    int hours = (minutes + 59) / 60;
    int cents = hours * CENTS_PER_HOUR;
    return cents > MAX_CENTS ? MAX_CENTS : cents;
}`)
const guard = c`if (g == NULL) {
    return 1;
}`

export default makeProject('medium', {
  id: 'proj_garage',
  title: 'A parking garage',
  paragraphs: [
    'A car comes to the barrier. Is there a free place? Which one? And when it leaves: how long was it here, and what does that cost? You write the program behind the barrier.',
    'It has two modules, which know nothing of each other:\n\n```text\ngarage.h, garage.c   who is where\ntariff.h, tariff.c   what it costs\nmain.c               the barrier\n```',
    'That is good, because they change for different reasons. If the prices go up, you only touch `tariff.c`. If the garage gets a second floor, only `garage.c`.',
    '`Garage` is an opaque type. Inside is an array of places, and a place is free if its plate is the empty text. But that is a secret of `garage.c`. `main.c` only sees five functions.',
    'The time is a simple number: the minutes since the garage opened. So `garage_leave` can work out how long the car was there: now, minus the time it came. This is never negative, and an `assert` makes sure of it.',
    'Before you write a function, read the comment in the header. It says exactly what should happen if the garage is full, or if somebody wants out who isn\'t there.',
  ],
  sandboxCode: files({ 'garage.h': garageH, 'garage.c': fullC, 'tariff.h': tariffH, 'tariff.c': tariffC, 'main.c': programWith([...G, '"tariff.h"'], `Garage *g = garage_new(2);\n${guard}\n${c`printf("place %d\n", garage_enter(g, "SUN 1", 0));
printf("place %d\n", garage_enter(g, "MOON 2", 10));
printf("place %d\n", garage_enter(g, "STAR 3", 15));
int minutes = garage_leave(g, "SUN 1", 95);
printf("%d minutes, %d cents\n", minutes, fee(minutes));
printf("%d free\n", garage_left(g));
garage_free(g);`}`) }),
  sandboxSnippets: [
    snippet('What does it cost?', files({ 'tariff.h': tariffH, 'tariff.c': tariffC, 'main.c': programWith(['"tariff.h"'], c`int minutes[] = {10, 30, 31, 60, 61, 200, 900};
for (int i = 0; i < 7; i++) {
    printf("%3d min: %4d cents\n", minutes[i], fee(minutes[i]));
}`) })),
    snippet('Back in time?', files({ 'garage.h': `// Shows an error: nobody can leave before they came.\n${garageH}`, 'garage.c': fullC, 'main.c': programWith(G, `Garage *g = garage_new(2);\n${guard}\n${c`garage_enter(g, "SUN 1", 50);
garage_leave(g, "SUN 1", 20);
garage_free(g);`}`) })),
  ],
  challenges: [
    filesTask('easy', 'The sign at the entrance', {
      prompt: 'Write `show_sign` in `main.c`. It shows `3 free`, or `FULL` if no place is left. Use only what the header offers.',
      files: { 'garage.h': garageH, 'garage.c': fullC, 'main.c': unit(['stdio.h', ...G], c`void show_sign(const Garage *g) {
    int left = garage_left(g);
    if (left == 0) {
        printf("FULL\n");
    } else {
        printf("%d free\n", left);
    }
}

int main(void) {
    Garage *g = garage_new(2);
    if (g == NULL) {
        return 1;
    }
    show_sign(g);
    garage_enter(g, "SUN 1", 0);
    garage_enter(g, "MOON 2", 0);
    show_sign(g);
    garage_free(g);
    return 0;
}`) },
      starter: { 'main.c': unit(['stdio.h', ...G], c`// Write show_sign here

int main(void) {
    Garage *g = garage_new(2);
    if (g == NULL) {
        return 1;
    }
    show_sign(g);
    garage_enter(g, "SUN 1", 0);
    garage_enter(g, "MOON 2", 0);
    show_sign(g);
    garage_free(g);
    return 0;
}`) },
      hint: 'The parameter is `const Garage *g`. The number of free places comes from `garage_left(g)`.',
      shows: '2 free\nFULL',
      again: { swap: [['garage_new(2)', 'garage_new(5)']], shows: '5 free\n3 free' },
    }),
    filesTask('medium', 'What does it cost?', {
      prompt: 'Write `tariff.c`. The first 30 minutes are free. After that, every **begun** hour costs 200 cents, counted from the start, but never more than 1200 in all. Give the numbers names.',
      files: { 'tariff.h': tariffH, 'tariff.c': tariffC, 'main.c': programWith(['"tariff.h"'], c`int minutes = 61;
printf("%d cents\n", fee(minutes));`) },
      starter: { 'tariff.c': unit(['"tariff.h"'], '// Write the tariff here') },
      hint: 'Begun hours: `(minutes + 59) / 60`. So 60 minutes are 1 hour, and 61 are 2. Test on both sides of each limit.',
      shows: '400 cents',
      again: { swap: [['minutes = 61', 'minutes = 60']], shows: '200 cents' },
      calls: [['fee(0)', 0], ['fee(30)', 0], ['fee(31)', 200], ['fee(360)', 1200], ['fee(361)', 1200], ['fee(300)', 1000]],
      tests: [['Has names for the numbers', matches('enum|#\\s*define|const\\s+int')]],
    }),
    filesTask('medium', 'Build it, tear it down', {
      prompt: 'Write `garage_new` and `garage_free`. A new garage has only free places, so their plates are empty texts. If there isn\'t enough memory, `garage_new` returns `NULL` and leaves nothing behind.',
      files: { 'garage.h': garageH, 'garage.c': garageC(newFree, left), 'main.c': programWith(G, `int places = 4;\nGarage *g = garage_new(places);\n${guard}\n${c`printf("%d free\n", garage_left(g));
garage_free(g);
garage_free(NULL);`}`) },
      starter: { 'garage.c': garageC('// Write garage_new and garage_free here', left) },
      hint: 'There are two pieces of memory: the struct, and the array. `calloc` fills the array with zeros, and a text that begins with 0 is empty. Give back in the opposite order.',
      shows: '4 free',
      again: { swap: [['places = 4', 'places = 100']], shows: '100 free' },
    }),
    filesTask('hard', 'Come in', {
      prompt: 'Write `garage_enter`. The car gets the first free place, which is returned, counted from 1. If the garage is full, or the car is already inside, it returns 0. The private function `find` is ready. An `assert` makes sure that the plate isn\'t empty, and fits into `PLATE_SIZE`.',
      files: { 'garage.h': garageH, 'garage.c': garageC(newFree, left, search, enter), 'main.c': programWith(G, `Garage *g = garage_new(2);\n${guard}\n${c`const char *plate = "SUN 1";
printf("%d ", garage_enter(g, plate, 0));
printf("%d ", garage_enter(g, "SUN 1", 5));
printf("%d ", garage_enter(g, "MOON 2", 6));
printf("%d\n", garage_enter(g, "STAR 3", 7));
garage_free(g);`}`) },
      starter: { 'garage.c': garageC(newFree, left, search, '// Write garage_enter here') },
      hint: '`find(g, "")` gives the first free place, and `find(g, plate)` tells whether the car is there. A text of 9 letters needs 10 places: `strlen(plate) < PLATE_SIZE`.',
      shows: '1 0 2 0',
      again: { swap: [['plate = "SUN 1"', 'plate = "RAIN 4"']], shows: '1 2 0 0' },
      tests: [
        ['Stops an empty plate', stopsWith(['plate = "SUN 1"', 'plate = ""'])],
        ['Stops a plate that is too long', stopsWith(['plate = "SUN 1"', 'plate = "ABCDEFGHIJ"'])],
        ['Nine letters fit', isTrue('({ Garage *k = garage_new(1); int ok = garage_enter(k, "ABCDEFGHI", 0) == 1 && garage_left(k) == 0; garage_free(k); ok; })')],
      ],
    }),
    filesTask('hard', 'And out again', {
      prompt: 'Write `garage_leave`. It frees the place and returns how many minutes the car was there, or -1 if it isn\'t in the garage. An `assert` makes sure that `now` isn\'t before the time when the car came.',
      files: { 'garage.h': garageH, 'garage.c': fullC, 'main.c': programWith(G, `Garage *g = garage_new(2);\n${guard}\n${c`garage_enter(g, "SUN 1", 10);
garage_enter(g, "MOON 2", 20);
int now = 75;
printf("%d minutes\n", garage_leave(g, "SUN 1", now));
printf("%d\n", garage_leave(g, "SUN 1", now));
printf("place %d\n", garage_enter(g, "STAR 3", 80));
garage_free(g);`}`) },
      starter: { 'garage.c': garageC(newFree, left, search, enter, '// Write garage_leave here') },
      hint: 'A place is free again if its plate is empty: `plate[0] = \'\\0\'`. The minutes are `now - came`.',
      shows: '65 minutes\n-1\nplace 1',
      again: { swap: [['now = 75', 'now = 10']], shows: '0 minutes\n-1\nplace 1' },
      tests: [['Stops a trip back in time', stopsWith(['now = 75', 'now = 9'])]],
    }),
    filesTask('expert', 'The barrier', {
      prompt: 'Both modules are ready. Write `main` for a garage with 2 places. It reads lines such as `in SUN 0` and `out SUN 95`, with the plate and the minute, until the input ends. For `in`, it shows `SUN: place 1` or `SUN: no entry`. For `out`, `SUN: 400 cents` or `SUN: not here`. The input is the one in the example below.\n\n```text\nin SUN 0\nin MOON 5\nin STAR 6\nout SUN 95\nout STAR 99\n```',
      input: 'in SUN 0\nin MOON 5\nin STAR 6\nout SUN 95\nout STAR 99\n',
      files: { 'garage.h': garageH, 'garage.c': fullC, 'tariff.h': tariffH, 'tariff.c': tariffC, 'main.c': programWith(['string.h', ...G, '"tariff.h"'], `Garage *g = garage_new(2);\n${guard}\n${c`char what[4] = "", plate[10] = "";
int now = 0;
while (scanf("%3s %9s %d", what, plate, &now) == 3) {
    if (strcmp(what, "in") == 0) {
        int place = garage_enter(g, plate, now);
        if (place == 0) {
            printf("%s: no entry\n", plate);
        } else {
            printf("%s: place %d\n", plate, place);
        }
    } else {
        int minutes = garage_leave(g, plate, now);
        if (minutes == -1) {
            printf("%s: not here\n", plate);
        } else {
            printf("%s: %d cents\n", plate, fee(minutes));
        }
    }
}
garage_free(g);`}`) },
      starter: { 'main.c': programWith(['string.h', ...G, '"tariff.h"'], `Garage *g = garage_new(2);\n${guard}\n\ngarage_free(g);`) },
      hint: '`while (scanf("%3s %9s %d", what, plate, &now) == 3)`. Compare `what` with `strcmp`. Ask for -1 **before** you call `fee`.',
      shows: 'SUN: place 1\nMOON: place 2\nSTAR: no entry\nSUN: 400 cents\nSTAR: not here',
      again: [{ input: 'in A 0\nin A 1\nout A 30\nin B 40\nout B 71\n', shows: 'A: place 1\nA: no entry\nA: 0 cents\nB: place 1\nB: 200 cents' }, { input: 'out X 5\n', shows: 'X: not here' }],
    }),
  ],
  questions: [
    mc('Why are the prices in a module of their own?', ['They change for other reasons than the places', 'C allows only one enum in a file', 'It is faster', 'They are secret'], 0,
      'So you only touch one small file.'),
    mc('Can `main.c` read `g->size`?', ['No, Garage is opaque', 'Yes', 'Only with ->', 'Only in a loop'], 0,
      'It asks `garage_left` instead.', { code: files({ 'garage.h': garageH, 'garage.c': fullC, 'main.c': programWith(G, c`Garage *g = garage_new(2);
printf("%d\n", g->size);`) }), error: 'incomplete' }),
    mc('The garage is full. Why is that no case for `assert`?', ['It isn\'t a mistake in the code, it just happens', 'assert can\'t count', 'It would be too slow', 'It is one'], 0,
      'So `garage_enter` returns 0.'),
    mc('Why is `find` `static`?', ['Only garage.c needs it', 'It must remember something', 'It returns an address', 'So main.c can use it'], 0,
      'And its trick with the empty text is nobody else\'s business.'),
    mc('How does the module know that a place is free?', ['Its plate is the empty text', 'Its place is 0', 'It is NULL', 'It has no price'], 0,
      'After `calloc`, that is true for all of them.'),
    qShort('What does `(61 + 59) / 60` give?', '2', '120 / 60: with 61 minutes, the second hour has begun.', { code: programWith([], c`printf("%d\n", (61 + 59) / 60);`), output: '2' }),
  ],
})
