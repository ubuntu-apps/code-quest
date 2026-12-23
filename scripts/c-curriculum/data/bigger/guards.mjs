// Bigger programs: Guards, and headers that need headers. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, files, filesExample, filesTask, header, makeTopic, matches, mc, programWith, qShort, snippet, unit } from '../_builders.mjs'

const POINT = c`typedef struct {
    int x, y;
} Point;`
const LINE = c`typedef struct {
    Point from, to;
} Line;`
const pointH = header('point.h', POINT)
const lineH = header('line.h', LINE, ['"point.h"'])
const both = (body) => programWith(['"point.h"', '"line.h"'], body)
const showLine = c`Point start = {1, 2};
Line line = {start, {5, 6}};
printf("%d to %d\n", line.from.x, line.to.x);`

export default makeTopic({
  id: 'include_guards',
  title: 'Guards, and headers that need headers',
  paragraphs: [
    'A header can include another one. A `Line` has two points, so `line.h` needs `point.h`. But if `main.c` includes both, it gets the type `Point` **twice**, and C complains. The guard prevents that:',
    filesExample({ 'point.h': pointH, 'line.h': lineH, 'main.c': both(showLine) }),
    'Read the first two lines like this: "If `POINT_H` isn\'t defined yet, define it now." The first time, all the text up to `#endif` is used. The second time, `POINT_H` is already there, so everything is left out.\n\n```text\n#ifndef POINT_H    not here yet?\n#define POINT_H    now it is\n...                the header itself\n#endif             the end\n```',
    'The name must be different for every header. Take the name of the file in capitals. If two headers have the same guard, the second one is silently left out, and you search for a long time.',
    'Many people write `#pragma once` as the first line instead. It does the same, and all common compilers know it, although it isn\'t part of the C standard.',
    'Another good rule: **a header must work by itself**. If it uses `bool`, it includes `<stdbool.h>` itself. Then nobody has to remember in which order the headers must come.',
    'What if two structs need each other? Then no order would be right. If one only holds a **pointer** to the other, this line is enough: `typedef struct Team Team;`. It says: there is such a type, and the details follow later. For a pointer, C doesn\'t need to know more.',
  ],
  sandboxCode: files({ 'point.h': pointH, 'line.h': lineH, 'main.c': both(showLine) }),
  sandboxSnippets: [
    snippet('Without a guard', files({ 'point.h': `// Shows an error: Point is made twice.\n${POINT}`, 'line.h': lineH, 'main.c': both(showLine) })),
    snippet('The same guard', files({ 'point.h': `// Shows an error: line.h has the guard of point.h, so Line is left out.\n${pointH}`, 'line.h': header('point.h', LINE, ['"point.h"']), 'main.c': both(showLine) })),
    snippet('#pragma once', files({ 'point.h': `#pragma once\n\n${POINT}`, 'line.h': `#pragma once\n#include "point.h"\n\n${LINE}`, 'main.c': both(showLine) })),
  ],
  readMore: CPPREF('preprocessor/conditional', 'cppreference: #ifndef'),
  challenges: [
    filesTask('easy', 'Add the guard', {
      prompt: '`point.h` is included twice, once by way of `box.h`. Give it a guard.',
      files: {
        'point.h': pointH,
        'box.h': header('box.h', c`typedef struct {
    Point corner;
    int size;
} Box;`, ['"point.h"']),
        'main.c': programWith(['"point.h"', '"box.h"'], c`Point p = {3, 4};
Box b = {p, 10};
printf("%d\n", b.corner.x + b.size);`),
      },
      starter: { 'point.h': POINT },
      hint: '`#ifndef POINT_H` and `#define POINT_H` at the top, `#endif` at the end.',
      shows: '13',
      again: { swap: [['{3, 4}', '{5, 4}']], shows: '15' },
      tests: [['point.h has a guard', matches('^[^\\n]*\\s*#\\s*(?:ifndef|pragma once|if !)')]],
    }),
    filesTask('easy', 'Three lines', {
      prompt: 'The guard of `coin.h` isn\'t complete, so it doesn\'t protect anything. Which line is missing?',
      files: {
        'coin.h': header('coin.h', c`typedef enum { HEADS, TAILS } Coin;`),
        'main.c': programWith(['"coin.h"', '"coin.h"'], c`Coin c = TAILS;
printf("%s\n", c == HEADS ? "heads" : "tails");`),
      },
      starter: { 'coin.h': '#ifndef COIN_H\n\ntypedef enum { HEADS, TAILS } Coin;\n\n#endif' },
      hint: 'After "if it isn\'t defined yet" comes "define it now".',
      shows: 'tails',
      again: { swap: [['c = TAILS', 'c = HEADS']], shows: 'heads' },
    }),
    filesTask('easy', 'The copied guard', {
      prompt: '`dog.h` was made from a copy of `cat.h`. The compiler says that it doesn\'t know `dog_sound`, although it is there. Repair it.',
      files: {
        'cat.h': header('cat.h', 'const char *cat_sound(void);'),
        'cat.c': unit(['"cat.h"'], c`const char *cat_sound(void) {
    return "miaow";
}`),
        'dog.h': header('dog.h', 'const char *dog_sound(void);'),
        'dog.c': unit(['"dog.h"'], c`const char *dog_sound(void) {
    return "woof";
}`),
        'main.c': programWith(['"cat.h"', '"dog.h"'], c`printf("%s %s\n", cat_sound(), dog_sound());`),
      },
      starter: { 'dog.h': header('cat.h', 'const char *dog_sound(void);') },
      hint: 'Look at the names in the first two lines. Every header needs a name of its own.',
      shows: 'miaow woof',
      again: { swap: [['"woof"', '"grr"']], shows: 'miaow grr' },
    }),
    filesTask('medium', 'On its own feet', {
      prompt: '`checks.h` uses `bool`, but relies on others to include `<stdbool.h>` first. In `main.c`, nobody does. Repair the **header**, not `main.c`.',
      files: {
        'checks.h': header('checks.h', 'bool is_even(int n);', ['stdbool.h']),
        'checks.c': unit(['"checks.h"'], c`bool is_even(int n) {
    return n % 2 == 0;
}`),
        'main.c': programWith(['"checks.h"'], c`int n = 14;
printf("%s\n", is_even(n) ? "even" : "odd");`),
      },
      starter: { 'checks.h': header('checks.h', 'bool is_even(int n);'), 'checks.c': unit(['stdbool.h', '"checks.h"'], c`bool is_even(int n) {
    return n % 2 == 0;
}`) },
      hint: 'Put `#include <stdbool.h>` into `checks.h`, after the guard.',
      shows: 'even',
      again: { swap: [['n = 14', 'n = 7']], shows: 'odd' },
      tests: [['checks.h includes <stdbool.h>', matches('#include <stdbool\\.h>[\\s\\S]*bool is_even\\(int n\\);')]],
    }),
    filesTask('medium', 'A header for the triangle', {
      prompt: 'Write `triangle.h`: a guard, the type `Triangle` with three points `a`, `b` and `c`, and the header that it needs. `main.c` includes only `triangle.h`.',
      files: {
        'point.h': pointH,
        'triangle.h': header('triangle.h', c`typedef struct {
    Point a, b, c;
} Triangle;`, ['"point.h"']),
        'main.c': programWith(['"triangle.h"', '"point.h"'], c`Triangle t = {{0, 0}, {4, 0}, {0, 3}};
Point top = t.c;
printf("%d %d\n", t.b.x, top.y);`),
      },
      starter: { 'triangle.h': '// Write the header here', 'main.c': programWith(['"triangle.h"'], c`Triangle t = {{0, 0}, {4, 0}, {0, 3}};
Point top = t.c;
printf("%d %d\n", t.b.x, top.y);`) },
      hint: 'After the guard comes `#include "point.h"`, and then `typedef struct { Point a, b, c; } Triangle;`.',
      shows: '4 3',
      again: { swap: [['{4, 0}', '{9, 0}']], shows: '9 3' },
      tests: [['triangle.h has a guard', matches('#\\s*ifndef\\s+POINT_H[\\s\\S]*(?:#\\s*ifndef|#\\s*pragma once)')], ['triangle.h includes point.h', matches('#include "point\\.h"[\\s\\S]*Triangle')]],
    }),
    filesTask('medium', 'What is really needed?', {
      prompt: '`price.c` doesn\'t compile, and `price.h` includes two headers that it doesn\'t need. In `price.h`, keep only what the header **itself** uses. Everything else belongs in the file that uses it.',
      files: {
        'price.h': header('price.h', 'void show_price(int cents);'),
        'price.c': unit(['stdio.h', 'math.h', '"price.h"'], c`void show_price(int cents) {
    printf("%.0f.%02d\n", floor(cents / 100.0), cents % 100);
}`),
        'main.c': unit(['"price.h"'], c`int main(void) {
    int cents = 1234;
    show_price(cents);
    return 0;
}`),
      },
      starter: {
        'price.h': header('price.h', 'void show_price(int cents);', ['string.h', 'stdlib.h']),
        'price.c': unit(['"price.h"'], c`void show_price(int cents) {
    printf("%.0f.%02d\n", floor(cents / 100.0), cents % 100);
}`),
      },
      hint: 'The prototype uses only `void` and `int`, so the header needs no other header. But `price.c` uses `printf` and `floor`.',
      shows: '12.34',
      again: { swap: [['cents = 1234', 'cents = 905']], shows: '9.05' },
      tests: [['No unneeded headers', matches('^(?![\\s\\S]*(?:string|stdlib)\\.h)')], ['price.h includes nothing', matches('#include[^\\n]*\\n(?:[\\s\\S]*)show_price\\s*\\(int cents\\)\\s*\\{')]],
    }),
    filesTask('hard', 'Three levels', {
      prompt: '`house.h` needs `room.h`, and that needs `size.h`. All the includes and guards are missing. Add them, so that `main.c` only has to include `house.h` and `size.h`, in any order.',
      files: {
        'size.h': header('size.h', c`typedef struct {
    int width, length;
} Size;`),
        'room.h': header('room.h', c`typedef struct {
    const char *name;
    Size size;
} Room;`, ['"size.h"']),
        'house.h': header('house.h', c`typedef struct {
    Room rooms[2];
} House;`, ['"room.h"']),
        'main.c': programWith(['"house.h"', '"size.h"'], c`House h = {{{"kitchen", {3, 4}}, {"hall", {2, 5}}}};
int total = 0;
for (int i = 0; i < 2; i++) {
    Size s = h.rooms[i].size;
    total += s.width * s.length;
}
printf("%d\n", total);`),
      },
      starter: {
        'size.h': c`typedef struct {
    int width, length;
} Size;`,
        'room.h': c`typedef struct {
    const char *name;
    Size size;
} Room;`,
        'house.h': c`typedef struct {
    Room rooms[2];
} House;`,
      },
      hint: 'Each header includes only what it uses itself: `house.h` includes `room.h`, and `room.h` includes `size.h`. And each has a guard with its own name.',
      shows: '22',
      again: { swap: [['{3, 4}', '{10, 4}']], shows: '50' },
      tests: [['All three have a guard', matches('(?:#\\s*(?:ifndef|pragma once)[\\s\\S]*){3}')]],
    }),
    filesTask('hard', 'It is only a pointer', {
      prompt: '`player.h` needs `Team`, and `team.h` needs `Player`, so they include each other in a circle. `Player` holds only a **pointer** to a team. So replace the include in `player.h` by one line that says that there is a type `Team`.',
      files: {
        'player.h': header('player.h', c`typedef struct Team Team;

typedef struct {
    const char *name;
    Team *team;
} Player;`),
        'team.h': header('team.h', c`typedef struct Team {
    const char *name;
    Player captain;
} Team;`, ['"player.h"']),
        'main.c': programWith(['"player.h"', '"team.h"'], c`Team reds = {"Reds", {"Ann", NULL}};
reds.captain.team = &reds;
Player p = reds.captain;
printf("%s plays for the %s\n", p.name, p.team->name);`),
      },
      starter: {
        'player.h': header('player.h', c`typedef struct {
    const char *name;
    Team *team;
} Player;`, ['"team.h"']),
      },
      hint: '`typedef struct Team Team;` instead of the `#include`. In `team.h`, the struct is called `struct Team` too, so both fit together.',
      shows: 'Ann plays for the Reds',
      again: { swap: [['{"Reds",', '{"Blues",']], shows: 'Ann plays for the Blues' },
      tests: [['player.h doesn\'t include team.h', matches('^(?![\\s\\S]*#include "team\\.h"[\\s\\S]*#include "team\\.h")')]],
    }),
    filesTask('expert', 'A header for everyone', {
      prompt: 'Whoever uses the drawing kit has to include three headers. Write `kit.h`, which brings all of them along, so that `main.c` needs only that. The guards of the three headers have mistakes as well: find them.',
      files: {
        'dot.h': header('dot.h', c`typedef struct {
    int x, y;
} Dot;`),
        'pen.h': header('pen.h', c`typedef struct {
    char sign;
    Dot at;
} Pen;`, ['"dot.h"']),
        'draw.h': header('draw.h', 'void draw_row(Pen pen, int width);', ['"pen.h"']),
        'draw.c': unit(['stdio.h', '"draw.h"'], c`void draw_row(Pen pen, int width) {
    for (int x = 0; x < width; x++) {
        printf("%c", x == pen.at.x ? pen.sign : '.');
    }
    printf("\n");
}`),
        'kit.h': header('kit.h', '#include "dot.h"\n#include "pen.h"\n#include "draw.h"'),
        'main.c': unit(['"kit.h"'], c`int main(void) {
    Dot at = {2, 0};
    Pen pen = {'#', at};
    draw_row(pen, 5);
    return 0;
}`),
      },
      starter: {
        'pen.h': '#ifndef PEN_H\n#define PENH\n\n#include "dot.h"\n\ntypedef struct {\n    char sign;\n    Dot at;\n} Pen;\n\n#endif',
        'draw.h': '#ifndef DOT_H\n#define DOT_H\n\n#include "pen.h"\n\nvoid draw_row(Pen pen, int width);\n\n#endif',
        'kit.h': '// Write the header here',
      },
      hint: 'In `pen.h`, the two names differ. `draw.h` has the guard of `dot.h`. `kit.h` needs only its own guard and three `#include` lines.',
      shows: '..#..',
      again: { swap: [['{2, 0}', '{0, 0}']], shows: '#....' },
      tests: [['main.c includes only kit.h', matches('#include "kit\\.h"\\s*(?:#include <[^>]+>\\s*)*int main')]],
    }),
    filesTask('expert', 'Two that need each other', {
      prompt: 'A `Book` knows its author, and an `Author` knows their best book, both as pointers. Write `book.h` and `author.h`, so that `main.c` can include them in any order. `Book` has the members `title` and `author`, and `Author` has `name` and `best`. The texts are `const char *`.',
      files: {
        'book.h': header('book.h', c`typedef struct Author Author;

typedef struct Book {
    const char *title;
    Author *author;
} Book;`),
        'author.h': header('author.h', c`typedef struct Book Book;

typedef struct Author {
    const char *name;
    Book *best;
} Author;`),
        'main.c': programWith(['"author.h"', '"book.h"'], c`Author a = {"Mary Shelley", NULL};
Book b = {"Frankenstein", &a};
a.best = &b;
printf("%s: %s\n", b.author->name, a.best->title);`),
      },
      starter: { 'book.h': '// Write the header here', 'author.h': '// Write the header here' },
      hint: 'In `book.h`: `typedef struct Author Author;`, and then `typedef struct Book { … } Book;`. In `author.h` it is the other way round. The struct needs its name right after `struct`.',
      shows: 'Mary Shelley: Frankenstein',
      again: [{ swap: [['"Frankenstein"', '"The Last Man"']], shows: 'Mary Shelley: The Last Man' }, { swap: [['#include "author.h"\n#include "book.h"', '#include "book.h"\n#include "author.h"']], shows: 'Mary Shelley: Frankenstein' }],
    }),
  ],
  questions: [
    mc('What does the guard of a header prevent?', ['That its text is used twice in one file', 'That others read it', 'Memory leaks', 'That it is changed'], 0,
      'Otherwise, a type would be made twice.', { code: files({ 'point.h': POINT, 'main.c': programWith(['"point.h"', '"point.h"'], '') }), error: 'redefinition' }),
    mc('Which two lines begin a guard?', ['#ifndef GAME_H and #define GAME_H', '#ifdef GAME_H and #define GAME_H', '#define GAME_H and #endif', '#include GAME_H and #endif'], 0,
      '"If it isn\'t defined yet, define it now."'),
    mc('And what stands at the end?', ['#endif', '#else', '}', 'return 0;'], 0,
      'It belongs to `#ifndef`.'),
    mc('Two headers have the same name in their guards. What happens?', ['The second one is left out', 'Both work', 'The compiler repairs it', 'The first one is left out'], 0,
      'Its names are then unknown, which is hard to understand.'),
    mc('What does `#pragma once` do?', ['The same as a guard', 'It runs the program once', 'It makes a constant', 'It includes all headers'], 0,
      'Nearly every compiler knows it.'),
    mc('`game.h` uses `bool`. Who should include `<stdbool.h>`?', ['game.h itself', 'Only main.c', 'Whoever includes game.h, before it', 'Nobody'], 0,
      'A header should work by itself.'),
    mc('What does `typedef struct Team Team;` say?', ['There is such a type, and the details follow later', 'Team is empty', 'Team is a number', 'Team is a pointer'], 0,
      'That is enough for a pointer to it.'),
    mc('Two `.c` files include the same header with a guard. Does the second one get its text?', ['Yes, each file is compiled by itself', 'No, the guard stops it', 'Only half of it', 'Only the prototypes'], 0,
      'The guard starts fresh for each `.c` file.'),
    qShort('What is the usual name in the guard of `sound.h`?', 'SOUND_H', 'The file name in capitals, with `_` instead of the dot.'),
  ],
})
