// Structs: Making, copying and comparing. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, inMain, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const POINT = c`typedef struct {
    int x;
    int y;
} Point;`
const GAME = c`typedef struct {
    int level;
    int lives;
    int points;
} Game;`
const COLOUR = c`typedef struct {
    int red, green, blue;
} Colour;`
const HAND = c`typedef struct {
    int cards[3];
    int count;
} Hand;`

export default makeTopic({
  id: 'making_structs',
  title: 'Making, copying and comparing',
  paragraphs: [
    'With many members, it is hard to remember which value is which. You can write the names, with a dot before each:',
    fnExample(GAME, c`Game game = {.lives = 3, .level = 1};
printf("%d %d %d\n", game.level, game.lives, game.points);`),
    'The order doesn\'t matter then, and everything you leave out becomes 0. With `Game game = {0};` all members are 0. Always give a struct a value like this: without it, the members can hold any number.',
    'You can copy a whole struct with `=`. All members are copied at once, and after that the two have nothing to do with each other:',
    fnExample(POINT, c`Point a = {1, 2};
Point b = a;
b.x = 100;
printf("%d %d\n", a.x, b.x);`),
    'This even works when there is an **array** in the struct. A lone array can\'t be copied with `=`, but inside a struct it can.',
    'To give all members new values later, write the type in round brackets before the curly ones: `a = (Point){7, 8};`. Without `(Point)`, it is an error.',
    'But you can\'t compare two structs with `==`. You have to say what "the same" means, member by member:',
    '```c\nif (a.x == b.x && a.y == b.y) { … }\n```',
  ],
  sandboxCode: fnProgram(GAME, c`Game start = {.level = 1, .lives = 3};
Game game = start;

game.points += 50;
game.lives--;
printf("level %d, %d lives, %d points\n", game.level, game.lives, game.points);

game = start; // everything back to the beginning
printf("level %d, %d lives, %d points\n", game.level, game.lives, game.points);`),
  sandboxSnippets: [
    snippet('An array inside', fnProgram(HAND, c`Hand ann = {.cards = {7, 9, 2}, .count = 3};
Hand ben = ann;
ben.cards[0] = 1;
printf("%d %d\n", ann.cards[0], ben.cards[0]);`)),
    snippet('Swap', fnProgram(POINT, c`Point a = {1, 2}, b = {3, 4};
Point kept = a;
a = b;
b = kept;
printf("(%d, %d) (%d, %d)\n", a.x, a.y, b.x, b.y);`)),
    snippet('All new', fnProgram(POINT, c`Point p = {1, 2};
p = (Point){7, 8};
printf("%d %d\n", p.x, p.y);
p = (Point){.y = 5};
printf("%d %d\n", p.x, p.y);`)),
    snippet('==', fnProgram(`// Shows an error: C can't compare structs.\n${POINT}`, c`Point a = {1, 2}, b = {1, 2};
if (a == b) {
    printf("same\n");
}`)),
  ],
  readMore: CPPREF('language/struct_initialization', 'cppreference: values for a struct'),
  challenges: [
    inMain('easy', 'With names', {
      prompt: 'Make `game` with 5 lives and level 2, by using the names of the members. The points should be 0.',
      above: GAME,
      starter: c`// Make game here

printf("%d %d %d\n", game.level, game.lives, game.points);`,
      answer: c`Game game = {.lives = 5, .level = 2};
printf("%d %d %d\n", game.level, game.lives, game.points);`,
      hint: '`Game game = {.lives = 5, .level = 2};`. You may leave out the points.',
      shows: '2 5 0',
      tests: [['Uses the names', matches('\\.\\s*lives\\s*=\\s*5')]],
    }),
    inMain('easy', 'A copy', {
      prompt: 'Make `copy`, a copy of `first`, in one line. Then the program changes `first`, and the copy stays the same.',
      above: POINT,
      starter: c`Point first = {4, 9};

first.x = 0;
printf("%d %d\n", copy.x, copy.y);`,
      answer: c`Point first = {4, 9};
Point copy = first;
first.x = 0;
printf("%d %d\n", copy.x, copy.y);`,
      hint: '`Point copy = first;`',
      shows: '4 9',
      again: { swap: [['{4, 9}', '{-1, 3}']], shows: '-1 3' },
    }),
    inMain('easy', 'New values', {
      prompt: 'This should give `p` two new values, but it is an error. Fix that line.',
      above: POINT,
      starter: c`Point p = {1, 1};
p = {20, 30};
printf("%d %d\n", p.x, p.y);`,
      answer: c`Point p = {1, 1};
p = (Point){20, 30};
printf("%d %d\n", p.x, p.y);`,
      hint: 'After the first line, C needs the type again: `(Point){20, 30}`.',
      shows: '20 30',
      again: { swap: [['20, 30', '-5, 0']], shows: '-5 0' },
    }),
    inMain('medium', 'The same colour?', {
      prompt: 'Show `same` if all three members of the two colours are equal, and `different` otherwise.',
      above: COLOUR,
      given: c`Colour a = {255, 128, 0};
Colour b = {255, 128, 0};`,
      add: c`if (a.red == b.red && a.green == b.green && a.blue == b.blue) {
    printf("same\n");
} else {
    printf("different\n");
}`,
      hint: 'Three comparisons with `&&` between them.',
      shows: 'same',
      again: [{ swap: [['b = {255, 128, 0}', 'b = {255, 128, 1}']], shows: 'different' }, { swap: [['b = {255, 128, 0}', 'b = {0, 128, 0}']], shows: 'different' }],
    }),
    inMain('medium', 'Swap two points', {
      prompt: 'Swap `a` and `b`, as whole structs.',
      above: POINT,
      starter: c`Point a = {1, 2}, b = {8, 9};

printf("%d %d %d %d\n", a.x, a.y, b.x, b.y);`,
      answer: c`Point a = {1, 2}, b = {8, 9};
Point kept = a;
a = b;
b = kept;
printf("%d %d %d %d\n", a.x, a.y, b.x, b.y);`,
      hint: 'Just like two numbers, but `kept` is a `Point`.',
      shows: '8 9 1 2',
      again: { swap: [['{8, 9}', '{0, -7}']], shows: '0 -7 1 2' },
    }),
    inMain('medium', 'Undo', {
      prompt: 'Read numbers and add each one to the points. A 0 means "undo": the game goes back to how it was before the last number. Keep a copy for that. At the end show the points and the level. The level goes up by 1 with every number. The input is `10 20 0 5`.',
      above: GAME,
      given: c`Game game = {.level = 1, .lives = 3};
Game before = game;
int number = 0;`,
      add: c`while (scanf("%d", &number) == 1) {
    if (number == 0) {
        game = before;
    } else {
        before = game;
        game.points += number;
        game.level++;
    }
}
printf("%d %d\n", game.points, game.level);`,
      hint: 'Before you change the game, keep it: `before = game;`. To undo: `game = before;`.',
      input: '10 20 0 5\n',
      shows: '15 3',
      again: [{ input: '7 0\n', shows: '0 1' }, { input: '1 2 3\n', shows: '6 4' }],
    }),
    inMain('hard', 'Copy an array after all', {
      prompt: 'Ben gets the same cards as Ann, and then his first card becomes 1. Do it without a loop. At the end show Ann\'s three cards, and then Ben\'s, each on one line with spaces.',
      above: HAND,
      given: c`Hand ann = {.cards = {7, 9, 2}, .count = 3};`,
      add: c`Hand ben = ann;
ben.cards[0] = 1;
printf("%d %d %d\n", ann.cards[0], ann.cards[1], ann.cards[2]);
printf("%d %d %d\n", ben.cards[0], ben.cards[1], ben.cards[2]);`,
      hint: '`Hand ben = ann;` copies everything, also the array. A card is `ben.cards[0]`.',
      shows: '7 9 2\n1 9 2',
      again: { swap: [['{7, 9, 2}', '{3, 4, 5}']], shows: '3 4 5\n1 4 5' },
    }),
    inMain('hard', 'The best game', {
      prompt: 'Keep the best of the three games in a variable `best`: the one with the most points, and with equal points the one with more lives. Then show its level, lives and points.',
      above: GAME,
      given: c`Game a = {.level = 3, .lives = 1, .points = 200};
Game b = {.level = 5, .lives = 2, .points = 350};
Game c = {.level = 4, .lives = 3, .points = 350};`,
      add: c`Game best = a;
if (b.points > best.points || (b.points == best.points && b.lives > best.lives)) {
    best = b;
}
if (c.points > best.points || (c.points == best.points && c.lives > best.lives)) {
    best = c;
}
printf("%d %d %d\n", best.level, best.lives, best.points);`,
      hint: 'Start with `Game best = a;`. Replace it when another one has more points, **or** equal points and more lives.',
      shows: '4 3 350',
      again: [{ swap: [['.points = 200', '.points = 900']], shows: '3 1 900' }, { swap: [['.lives = 3', '.lives = 0']], shows: '5 2 350' }],
    }),
    inMain('expert', 'Mix two colours', {
      prompt: 'Make a colour `mixed`, in which each member is the average of `a` and `b` (whole numbers). Then make every member that is below 50 exactly 50. Show the result with `%02X%02X%02X`, as on web pages.',
      above: COLOUR,
      given: c`Colour a = {255, 0, 100};
Colour b = {1, 60, 200};`,
      add: c`Colour mixed = {(a.red + b.red) / 2, (a.green + b.green) / 2, (a.blue + b.blue) / 2};
int *parts[3] = {&mixed.red, &mixed.green, &mixed.blue};
for (int i = 0; i < 3; i++) {
    if (*parts[i] < 50) {
        *parts[i] = 50;
    }
}
printf("%02X%02X%02X\n", mixed.red, mixed.green, mixed.blue);`,
      hint: 'Between the curly brackets you may calculate. For the lowest value, three `if`s are fine. Or use a list of pointers to the three members, as in the last quest.',
      shows: '803296',
      again: { swap: [['{1, 60, 200}', '{1, 180, 0}']], shows: '805A32' },
    }),
    inMain('expert', 'Until nothing changes', {
      prompt: 'In each round, `x` becomes the average of `x` and `y`, and `y` becomes the old `x` minus 1 (whole numbers). Repeat this until a round changes nothing, or until 100 rounds are done. Show the number of rounds **that changed something**, and then x and y, with spaces.',
      above: POINT,
      given: c`Point p = {20, 4};
int rounds = 0;`,
      add: c`while (rounds < 100) {
    Point next = {(p.x + p.y) / 2, p.x - 1};
    if (next.x == p.x && next.y == p.y) {
        break;
    }
    p = next;
    rounds++;
}
printf("%d %d %d\n", rounds, p.x, p.y);`,
      hint: 'Work out a new point from the old one: `Point next = {(p.x + p.y) / 2, p.x - 1};`. If it is the same as `p`, stop. Otherwise `p = next;`.',
      shows: '30 0 -1',
      again: { swap: [['{20, 4}', '{0, -1}']], shows: '0 0 -1' },
    }),
  ],
  questions: [
    mc('`Game g = {.lives = 3};` What are the other members?', ['0', 'Any number', '3', 'It is an error'], 0,
      'Whatever you leave out becomes 0.', fnGives('0 3 0', GAME, c`Game g = {.lives = 3};
printf("%d %d %d\n", g.level, g.lives, g.points);`)),
    mc('What does `b = a;` do with two structs of the same type?', ['It copies all members', 'It copies the first member', 'Both are the same variable now', 'It is an error'], 0,
      'After that, they are independent.'),
    mc('What does this show?\n\n```\nPoint a = {1, 2};\nPoint b = a;\na.y = 9;\nprintf("%d\\n", b.y);\n```', ['2', '9', '1', '0'], 0,
      '`b` is a copy from before the change.', fnGives('2', POINT, c`Point a = {1, 2};
Point b = a;
a.y = 9;
printf("%d\n", b.y);`)),
    mc('How do you compare two points?', ['a.x == b.x && a.y == b.y', 'a == b', 'a = b', 'strcmp(a, b)'], 0,
      'C has no `==` for structs.', fnFails('invalid operands', POINT, c`Point a = {1, 2}, b = {1, 2};
printf("%d\n", a == b);`)),
    mc('`p` already exists. How do you give it the values 3 and 4?', ['p = (Point){3, 4};', 'p = {3, 4};', 'p{3, 4};', 'Point p = {3, 4};'], 0,
      'The type in round brackets comes first.', fnFails('expected expression', POINT, c`Point p = {1, 2};
p = {3, 4};`)),
    mc('What does `Game g = {0};` do?', ['It sets all members to 0', 'It sets only the first one', 'It makes no game', 'It is an error'], 0,
      'A good start for every struct.'),
    mc('A struct holds an array. What happens to it with `b = a;`?', ['It is copied too', 'It is shared', 'It is left out', 'It is an error'], 0,
      'Inside a struct, an array can be copied with `=`.', fnGives('5 1', HAND, c`Hand a = {{5, 6, 7}, 3};
Hand b = a;
b.cards[0] = 1;
printf("%d %d\n", a.cards[0], b.cards[0]);`)),
    mc('Why are names, as in `{.lives = 3, .level = 1}`, often better?', ['You see which value is which', 'The program is faster', 'The type isn\'t needed', 'Members can be new'], 0,
      'And the order doesn\'t matter.'),
    qShort('`Point p = {.y = 5};` What is `p.x`?', '0', 'It was left out.', fnGives('0', POINT, c`Point p = {.y = 5};
printf("%d\n", p.x);`)),
  ],
})
