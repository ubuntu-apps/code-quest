// Capstone: Snake. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const H = ['stdbool.h', 'string.h']
const POINT = c`enum { WIDTH = 10, HEIGHT = 5, MOST = WIDTH * HEIGHT };

typedef struct {
    int x, y; // (0, 0) is at the top left
} Point;`
const GAME = c`typedef struct {
    Point body[MOST]; // body[0] is the head
    int length;
    Point food;
    char facing; // the last key: w, a, s or d
} Game;`
const TYPES = `${POINT}\n\n${GAME}`
const samePlace = c`bool same_place(Point a, Point b) {
    return a.x == b.x && a.y == b.y;
}`
const inside = c`bool inside(Point p) {
    return p.x >= 0 && p.x < WIDTH && p.y >= 0 && p.y < HEIGHT;
}`
const nextPlace = c`Point next_place(Point p, char key) {
    switch (key) {
        case 'w': p.y--; break;
        case 's': p.y++; break;
        case 'a': p.x--; break;
        case 'd': p.x++; break;
    }
    return p;
}`
const onSnake = c`bool on_snake(const Game *g, Point p) {
    for (int i = 0; i < g->length; i++) {
        if (same_place(g->body[i], p)) {
            return true;
        }
    }
    return false;
}`
const draw = c`void draw(const Game *g) {
    for (int y = 0; y < HEIGHT; y++) {
        for (int x = 0; x < WIDTH; x++) {
            Point p = {x, y};
            char sign = '.';
            if (same_place(p, g->body[0])) {
                sign = '@';
            } else if (on_snake(g, p)) {
                sign = 'o';
            } else if (same_place(p, g->food)) {
                sign = '*';
            }
            printf("%c", sign);
        }
        printf("\n");
    }
}`
const moveTo = c`void move_to(Game *g, Point head, bool grows) {
    if (grows && g->length < MOST) {
        g->length++;
    }
    for (int i = g->length - 1; i > 0; i--) {
        g->body[i] = g->body[i - 1];
    }
    g->body[0] = head;
}`
const putFood = c`bool put_food(Game *g, int number) {
    int free_places = MOST - g->length;
    if (free_places == 0) {
        return false;
    }
    number %= free_places;
    for (int i = 0; i < MOST; i++) {
        Point p = {i % WIDTH, i / WIDTH};
        if (on_snake(g, p)) {
            continue;
        }
        if (number == 0) {
            g->food = p;
            return true;
        }
        number--;
    }
    return false;
}`
const step = c`bool step(Game *g, char key) {
    Point head = next_place(g->body[0], key);
    bool eats = same_place(head, g->food);
    if (!inside(head)) {
        return false;
    }
    int solid = eats ? g->length : g->length - 1;
    for (int i = 0; i < solid; i++) {
        if (same_place(g->body[i], head)) {
            return false;
        }
    }
    move_to(g, head, eats);
    g->facing = key;
    if (eats) {
        put_food(g, g->length * 7);
    }
    return true;
}`
const play = c`static bool is_opposite(char a, char b) {
    return (a == 'w' && b == 's') || (a == 's' && b == 'w')
        || (a == 'a' && b == 'd') || (a == 'd' && b == 'a');
}

int play(Game *g, const char keys[]) {
    int steps = 0;
    for (int i = 0; keys[i] != '\0'; i++) {
        char key = keys[i];
        if (strchr("wasd", key) == NULL || is_opposite(key, g->facing)) {
            key = g->facing;
        }
        if (!step(g, key)) {
            return steps;
        }
        steps++;
    }
    return steps;
}`
const join = (...parts) => parts.join('\n\n')
const ALL = join(TYPES, samePlace, inside, nextPlace, onSnake, draw, moveTo, putFood, step)
const START = c`Game g = {.body = {{3, 2}, {2, 2}, {1, 2}}, .length = 3, .food = {6, 2}, .facing = 'd'};`
/** A snake for a test: `snake('{3, 2}, {2, 2}', '{6, 2}')` makes a game `k`. */
const snake = (body, food = '{9, 4}') => `Game k = {.body = {${body}}, .length = ${body.split('},').length}, .food = ${food}, .facing = 'd'}`

export default makeTopic({
  id: 'capstone_snake',
  title: 'Snake',
  paragraphs: [
    'Snake is a game from the 1970s, and became famous on mobile phones around the year 2000. A snake crawls over a field. When it eats, it grows. When it runs into the wall or into itself, the game is over.',
    '```text\n..........\n..........\n.oo@..*...\n..........\n..........\n```',
    '`@` is the head, `o` the body, and `*` the food. The keys are the same as in many games: `w` is up, `a` left, `s` down and `d` right.',
    'What does the game have to remember? Not the picture! It can always be drawn again. What counts are the places of the snake, from its head to its tail, and the place of the food:',
    `\`\`\`\n${TYPES}\n\`\`\``,
    'And how does a snake crawl? The head goes to a new place, and every other part goes to where the part before it was. So in the array, everything moves on by one, and the new head comes to the front.',
    'Programs here can\'t wait for a key while they run. So all keys of a game stand in a text, such as `dddwwa`, and each one is a step. That has an advantage: a game can be played again exactly, which makes it easy to test.',
    'Build the game from small functions. Each of them can be tested by itself, and at the end they fit together.',
  ],
  sandboxCode: fnProgram(ALL, c`${START}
const char *keys = "dddddwwaaa";
for (int i = 0; keys[i] != '\0'; i++) {
    if (!step(&g, keys[i])) {
        printf("Game over!\n");
        break;
    }
}
draw(&g);
printf("Length: %d\n", g.length);`, H),
  sandboxSnippets: [
    snippet('Step by step', fnProgram(ALL, c`${START}
for (int i = 0; i < 4; i++) {
    draw(&g);
    printf("\n");
    step(&g, 'd');
}`, H)),
    snippet('Into the wall', fnProgram(ALL, c`${START}
int steps = 0;
while (step(&g, 'w')) {
    steps++;
}
draw(&g);
printf("Ouch! After %d steps\n", steps);`, H)),
  ],
  challenges: [
    fnTask('easy', 'The same place', {
      prompt: 'Write `same_place`. It tells whether two points are the same place: both their `x` and their `y` are equal.',
      headers: ['stdbool.h'],
      above: POINT,
      write: samePlace,
      main: c`Point head = {3, 2}, food = {3, 2};
printf("%s\n", same_place(head, food) ? "yummy" : "not yet");`,
      hint: 'Structs can\'t be compared with `==`, but their members can.',
      shows: 'yummy',
      again: { swap: [['food = {3, 2}', 'food = {3, 4}']], shows: 'not yet' },
      tests: [['Only the same y isn\'t enough', isTrue('!same_place((Point){3, 2}, (Point){2, 2}) && !same_place((Point){3, 2}, (Point){2, 3})')]],
    }),
    fnTask('easy', 'Inside the field', {
      prompt: 'Write `inside`. It tells whether a place is in the field. `x` goes from 0 to `WIDTH - 1`, and `y` from 0 to `HEIGHT - 1`.',
      headers: ['stdbool.h'],
      above: POINT,
      write: inside,
      main: c`Point p = {10, 2};
printf("%s\n", inside(p) ? "inside" : "the wall!");`,
      hint: 'Four conditions with `&&`. The largest `x` is 9, so `p.x < WIDTH`.',
      shows: 'the wall!',
      again: { swap: [['p = {10, 2}', 'p = {9, 4}']], shows: 'inside' },
      calls: [['inside((Point){0, 0})', true], ['inside((Point){-1, 0})', false], ['inside((Point){0, -1})', false], ['inside((Point){0, 5})', false]],
    }),
    fnTask('easy', 'Where to?', {
      prompt: 'Write `next_place`. It gets a place and a key, and returns the place next to it: `w` is up, `s` down, `a` left and `d` right. Up means a smaller `y`.',
      above: POINT,
      write: nextPlace,
      main: c`Point p = {3, 2};
p = next_place(p, 'd');
p = next_place(p, 'w');
printf("(%d, %d)\n", p.x, p.y);`,
      hint: 'A `switch` with four cases. `p` is a copy, so you may change it, and return it at the end.',
      shows: '(4, 1)',
      again: { swap: [["p, 'd'", "p, 'a'"], ["p, 'w'", "p, 's'"]], shows: '(2, 3)' },
    }),
    fnTask('medium', 'Is the snake there?', {
      prompt: 'Write `on_snake`. It tells whether some part of the snake is at the place `p`. Only the first `length` places in `body` count.',
      headers: ['stdbool.h'],
      above: join(TYPES, samePlace),
      write: onSnake,
      main: c`${START}
Point p = {1, 2};
printf("%s\n", on_snake(&g, p) ? "snake" : "free");`,
      hint: 'A loop over `g->body`, with `same_place`. Return `false` only **after** the loop.',
      shows: 'snake',
      again: { swap: [['p = {1, 2}', 'p = {4, 2}']], shows: 'free' },
      tests: [
        ['The head counts too', isTrue(`({ ${snake('{3, 2}, {2, 2}')}; on_snake(&k, (Point){3, 2}); })`)],
        ['Looks no further than length', isTrue(`({ ${snake('{3, 2}, {2, 2}')}; !on_snake(&k, (Point){0, 0}); })`)],
      ],
    }),
    fnTask('medium', 'Draw the field', {
      prompt: 'Write `draw`. It shows the whole field: `@` for the head, `o` for the rest of the snake, `*` for the food, and `.` for everything else.',
      headers: ['stdbool.h'],
      above: join(TYPES, samePlace, onSnake),
      write: draw,
      main: `${START}\ndraw(&g);`,
      hint: 'Two loops, first `y`, then `x`. For each place, make a `Point`, and ask in the right order: the head, then the snake, then the food.',
      shows: '..........\n..........\n.oo@..*...\n..........\n..........',
      again: { swap: [['{{3, 2}, {2, 2}, {1, 2}}', '{{0, 0}, {0, 1}, {1, 1}}'], ['.food = {6, 2}', '.food = {9, 4}']], shows: '@.........\noo........\n..........\n..........\n.........*' },
    }),
    fnTask('medium', 'The snake crawls', {
      prompt: 'Write `move_to`. The head goes to the new place, and each part follows the one before it. If the snake `grows`, it gets longer by one, so its last part stays where it was. It can never be longer than `MOST`.',
      headers: ['stdbool.h'],
      above: join(TYPES, samePlace, onSnake, draw),
      write: moveTo,
      main: c`${START}
move_to(&g, (Point){3, 1}, false);
move_to(&g, (Point){4, 1}, true);
draw(&g);`,
      hint: 'If it grows, first add 1 to `length`. Then go through the array **from the back**: `g->body[i] = g->body[i - 1]`. The new head goes to the front at the end.',
      shows: '..........\n...o@.....\n..oo..*...\n..........\n..........',
      again: { swap: [['{4, 1}, true', '{4, 1}, false']], shows: '..........\n...o@.....\n...o..*...\n..........\n..........' },
      tests: [
        ['A snake of only a head', isTrue(`({ ${snake('{3, 2}')}; move_to(&k, (Point){4, 2}, false); k.length == 1 && k.body[0].x == 4; })`)],
        ['Never longer than MOST', isTrue(`({ ${snake('{3, 2}')}; k.length = MOST; move_to(&k, (Point){4, 2}, true); k.length == MOST && k.body[0].x == 4 && k.body[1].x == 3; })`)],
      ],
    }),
    fnTask('hard', 'New food', {
      prompt: 'Food may only lie on a free place. Write `put_food`. Imagine that the free places are numbered from the top left, row by row, beginning with 0. The food goes to the place with this `number`. If the number is too large, it begins again at 0. Return `false` if there is no free place.\n\nIn a real game, `number` comes from `rand()`.',
      headers: ['stdbool.h'],
      above: join(TYPES, samePlace, onSnake, draw),
      write: putFood,
      main: c`Game g = {.body = {{2, 0}, {1, 0}, {1, 1}}, .length = 3, .food = {0, 0}, .facing = 'd'};
put_food(&g, 10);
draw(&g);`,
      hint: 'There are `MOST - g->length` free places. If that isn\'t 0, `number %= …` makes the number fit. Then go through all places, skip those on the snake, and count `number` down to 0.',
      shows: '.o@.......\n.o.*......\n..........\n..........\n..........',
      again: { swap: [['&g, 10', '&g, 48']], shows: '.o@*......\n.o........\n..........\n..........\n..........' },
      tests: [
        ['The very last place', isTrue(`({ ${snake('{2, 0}, {1, 0}, {1, 1}', '{0, 0}')}; put_food(&k, 46) && k.food.x == 9 && k.food.y == 4; })`)],
        ['No free place', isTrue('({ Game k = {.length = MOST}; for (int i = 0; i < MOST; i++) k.body[i] = (Point){i % WIDTH, i / WIDTH}; !put_food(&k, 3); })')],
      ],
    }),
    fnTask('hard', 'One step of the game', {
      prompt: 'Write `step`, the heart of the game. It returns `false` when the snake runs into the wall or into itself, and then nothing changes. Otherwise the snake moves, `facing` becomes the key, and if there was food, the snake grows and `put_food(g, g->length * 7)` puts new food, with the new length.\n\nBe careful with the tail: when the snake doesn\'t eat, the tail moves away, so its place is free for the head.',
      headers: ['stdbool.h'],
      above: join(TYPES, samePlace, inside, nextPlace, onSnake, draw, moveTo, putFood),
      write: step,
      main: c`${START}
const char *keys = "ddd";
for (int i = 0; keys[i] != '\0'; i++) {
    if (!step(&g, keys[i])) {
        printf("Game over!\n");
        break;
    }
}
draw(&g);`,
      hint: 'Work out the new head with `next_place`, and whether it eats. Check the wall. Then compare the new head with the body: with all parts if it eats, and otherwise without the last one.',
      shows: '..........\n..........\n...ooo@...\n..*.......\n..........',
      again: [{ swap: [['"ddd"', '"www"']], shows: 'Game over!\n...@......\n...o......\n...o..*...\n..........\n..........' }, { swap: [['"ddd"', '"da"']], shows: 'Game over!\n..........\n..........\n..oo@.*...\n..........\n..........' }],
      tests: [
        ['The place of the tail is free', isTrue(`({ ${snake('{3, 2}, {4, 2}, {4, 3}, {3, 3}')}; step(&k, 's') && k.body[0].y == 3 && k.body[3].x == 4 && k.body[3].y == 3 && k.facing == 's'; })`)],
        ['After a crash, nothing has changed', isTrue(`({ ${snake('{9, 2}, {8, 2}')}; !step(&k, 'd') && k.body[0].x == 9 && k.body[1].x == 8 && k.length == 2; })`)],
      ],
    }),
    fnTask('expert', 'A whole game', {
      prompt: 'Write `play`. Each character in `keys` is one step. It returns how many steps went well, and stops when the game is over.\n\nPlayers make mistakes: a snake can\'t turn back into its own neck. If the key is the opposite of `facing`, or no key of the game, the snake simply goes on in its old direction.',
      headers: H,
      above: ALL,
      write: play,
      main: c`${START}
const char *keys = "dadxxwwa";
int steps = play(&g, keys);
draw(&g);
printf("%d steps, length %d\n", steps, g.length);`,
      hint: 'A small function `is_opposite(a, b)` makes it easier to read. `strchr("wasd", key)` returns `NULL` when the key isn\'t one of the four. In both cases: `key = g->facing`.',
      shows: '.......@o.\n........o.\n........o.\n..*.......\n..........\n8 steps, length 4',
      again: { swap: [['"dadxxwwa"', '"wwwwd"']], shows: '...@......\n...o......\n...o..*...\n..........\n..........\n2 steps, length 3' },
      tests: [
        ['No keys, no steps', isTrue(`({ ${snake('{3, 2}, {2, 2}')}; play(&k, "") == 0 && k.body[0].x == 3; })`)],
        ['Up and down are opposites too', isTrue(`({ ${snake('{3, 3}, {2, 3}')}; play(&k, "wsa") == 3 && k.body[0].x == 2 && k.body[0].y == 1; })`)],
      ],
    }),
    fnTask('expert', 'The way to the food', {
      prompt: 'How could the computer play by itself? It must know the way. Write `way_length`. It returns the length of the **shortest** way from the head to the food, or `-1` if there is none. Walls and the snake are in the way. To keep it simple, the snake stands still.',
      headers: H,
      above: join(TYPES, samePlace, inside, nextPlace, onSnake),
      write: c`int way_length(const Game *g) {
    int steps[HEIGHT][WIDTH];
    for (int y = 0; y < HEIGHT; y++) {
        for (int x = 0; x < WIDTH; x++) {
            steps[y][x] = -1;
        }
    }
    Point queue[MOST];
    int next = 0, count = 1;
    queue[0] = g->body[0];
    steps[queue[0].y][queue[0].x] = 0;
    while (next < count) {
        Point p = queue[next];
        next++;
        if (same_place(p, g->food)) {
            return steps[p.y][p.x];
        }
        for (int i = 0; i < 4; i++) {
            Point to = next_place(p, "wasd"[i]);
            if (inside(to) && steps[to.y][to.x] == -1 && !on_snake(g, to)) {
                steps[to.y][to.x] = steps[p.y][p.x] + 1;
                queue[count] = to;
                count++;
            }
        }
    }
    return -1;
}`,
      main: c`Game g = {.body = {{1, 0}, {1, 1}, {1, 2}, {1, 3}}, .length = 4, .food = {0, 2}, .facing = 'w'};
printf("%d\n", way_length(&g));`,
      hint: 'Spread out from the head like water. Keep a list of places (a **queue**) and a grid with the steps to each place, -1 at first. Take the next place from the list, and add its free neighbours that have no number yet, with one step more. Because the near places come first, the first number is always the shortest.',
      shows: '3',
      again: [{ swap: [['.food = {0, 2}', '.food = {2, 3}']], shows: '4' }, { swap: [['{1, 0}, {1, 1}, {1, 2}, {1, 3}', '{0, 1}, {1, 1}, {1, 0}, {2, 0}'], ['.food = {0, 2}', '.food = {9, 4}']], shows: '12' }],
      tests: [
        ['There is no way', isTrue(`({ ${snake('{3, 0}, {2, 0}, {1, 0}, {1, 1}, {0, 1}', '{0, 0}')}; way_length(&k) == -1; })`)],
        ['All around the snake', isTrue(`({ ${snake('{0, 1}, {0, 2}, {1, 2}, {2, 2}, {3, 2}, {4, 2}, {5, 2}', '{0, 3}')}; way_length(&k) == 14; })`)],
      ],
    }),
  ],
  questions: [
    mc('Why doesn\'t the game store the picture of the field?', ['It can always be drawn from the snake and the food', 'Pictures are not possible in C', 'It would need `malloc`', 'Because it is secret'], 0,
      'Store only what can\'t be worked out.'),
    mc('Where is the head of the snake?', ['In `body[0]`', 'In `body[length]`', 'In `food`', 'In the middle'], 0,
      'So the head is easy to find, however long the snake is.'),
    mc('Why does `move_to` go through the array from the back?', ['From the front, it would copy the same place into every part', 'It is faster', 'The tail is more important', 'Because `length` is negative'], 0,
      'Each part must be read before it is written over.'),
    mc('What is above the place (3, 2)?', ['(3, 1)', '(3, 3)', '(2, 2)', '(4, 2)'], 0,
      '(0, 0) is at the top left, so `y` gets smaller going up.', fnGives('3 1', `${POINT}\n\n${nextPlace}`, c`Point p = next_place((Point){3, 2}, 'w');
printf("%d %d\n", p.x, p.y);`)),
    mc('Why may the head go to the place of the tail when it doesn\'t eat?', ['The tail moves away in the same step', 'The tail is soft', 'It may not', 'Because the snake is too short'], 0,
      'When it eats, it grows, and the tail stays.'),
    mc('Why are all the keys of a game in one text?', ['So that the same game can be played again exactly, which helps with testing', 'A text needs no memory', 'Games are not allowed to read keys', 'So that it is random'], 0,
      'The same keys always lead to the same result.'),
    mc('Why does `put_food` not simply try random places until one is free?', ['With a long snake that could take very long, or never end', 'Random numbers are not allowed', 'It would eat the snake', 'It would be too easy'], 0,
      'And if there is no free place at all, it would try for ever.'),
    mc('A queue gives back first …', ['what was put in first', 'what was put in last', 'the largest value', 'a random value'], 0,
      'As with people waiting at a shop. A stack is the other way round.'),
    qShort('A snake of length 3 eats twice. How long is it now?', '5', 'Each piece of food makes it longer by one.'),
  ],
})
