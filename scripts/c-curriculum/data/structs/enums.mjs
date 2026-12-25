// Structs: Names for numbers (enum). Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, inMain, isTrue, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string.h']
const LIGHT = c`typedef enum { RED, GREEN, YELLOW } Light;`
const DIRECTION = c`typedef enum { NORTH, EAST, SOUTH, WEST } Direction;`
const LEVEL = c`typedef enum { EASY, MEDIUM, HARD, LEVEL_COUNT } Level;

const char *LEVEL_NAMES[LEVEL_COUNT] = {"easy", "medium", "hard"};`
const next = c`Light next(Light light) {
    switch (light) {
        case RED: return GREEN;
        case GREEN: return YELLOW;
        default: return RED;
    }
}`

export default makeTopic({
  id: 'enums',
  title: 'Names for numbers: enum',
  paragraphs: [
    'A traffic light is red, green or yellow. You could write 0, 1 and 2, but who will still know next week what `light = 2` means? An **enum** gives names to such numbers:',
    fnExample(LIGHT, c`Light light = RED;
if (light == RED) {
    printf("Stop!\n");
}`),
    '`Light` is a new type, and it lists all the values that make sense. C counts them for you: `RED` is 0, `GREEN` is 1 and `YELLOW` is 2. We write these names in capitals.',
    'An enum and a `switch` go well together, with one `case` for each name:',
    fnExample(`${LIGHT}\n\n${next}`, c`Light light = GREEN;
light = next(light);
printf("%d\n", light == YELLOW);`),
    'You can choose the numbers yourself: `enum { JAN = 1, FEB, MAR }`. After `JAN = 1`, C goes on with 2 and 3.',
    'In the running program only the number is left. `printf` can\'t show `GREEN`, just 1. To show a word, make a list of texts in the same order, and use the enum as the index.',
    'A nice trick is one more name at the end, such as `LEVEL_COUNT`. Because C counts from 0, it is exactly the number of names before it. If you add a level later, it is right again by itself.',
    'C doesn\'t check the numbers much: `Light light = 7;` is no error, although there is no such light. So only use the names.',
  ],
  sandboxCode: fnProgram(LEVEL, c`for (int i = 0; i < LEVEL_COUNT; i++) {
    printf("%d: %s\n", i, LEVEL_NAMES[i]);
}

Level level = MEDIUM;
level++;
printf("Now it is %s\n", LEVEL_NAMES[level]);`),
  sandboxSnippets: [
    snippet('Own numbers', fnProgram(c`typedef enum { JAN = 1, FEB, MAR, DEC = 12 } Month;`, c`printf("%d %d %d %d\n", JAN, FEB, MAR, DEC);
Month month = FEB;
printf("%s\n", month < MAR ? "Winter" : "Not winter");`)),
    snippet('In a struct', fnProgram(c`typedef enum { SMALL, LARGE } Size;

typedef struct {
    char name[20];
    Size size;
} Pizza;`, c`Pizza p = {"Margherita", LARGE};
printf("%s: %d euros\n", p.name, p.size == LARGE ? 12 : 8);`)),
    snippet('Round and round', fnProgram(DIRECTION, c`Direction d = NORTH;
for (int i = 0; i < 5; i++) {
    printf("%d ", d);
    d = (d + 1) % 4;
}
printf("\n");`)),
    snippet('No word', fnProgram(`// Shows an error: only the number is left.\n${LIGHT}`, c`Light light = GREEN;
printf("%s\n", light);`)),
  ],
  readMore: CPPREF('language/enum', 'cppreference: enum'),
  challenges: [
    inMain('easy', 'Which number?', {
      prompt: 'Show the numbers behind `NORTH` and `WEST`, with a space between them. Use the names.',
      above: DIRECTION,
      add: c`printf("%d %d\n", NORTH, WEST);`,
      hint: 'You can show them with `%d`.',
      shows: '0 3',
      tests: [['Uses the names', matches('NORTH[\\s\\S]*WEST[\\s\\S]*NORTH[\\s\\S]*WEST')]],
    }),
    fnTask('easy', 'Your own enum', {
      prompt: 'Make an enum type `Season` with the names `SPRING`, `SUMMER`, `AUTUMN` and `WINTER`, in this order.',
      starter: fnProgram('// Make the type here', c`Season now = AUTUMN;
printf("%d\n", now);
printf("%d\n", now == WINTER);`),
      answer: fnProgram('typedef enum { SPRING, SUMMER, AUTUMN, WINTER } Season;', c`Season now = AUTUMN;
printf("%d\n", now);
printf("%d\n", now == WINTER);`),
      hint: '`typedef enum { SPRING, … } Season;`',
      shows: '2\n0',
      again: { swap: [['now = AUTUMN', 'now = WINTER']], shows: '3\n1' },
      tests: [['SPRING is 0', isTrue('SPRING == 0 && SUMMER == 1')]],
    }),
    fnTask('easy', 'No more numbers', {
      prompt: 'Nobody understands this `if`. Change the 0 and the 2 into names from the enum.',
      starter: fnProgram(LIGHT, c`Light light = GREEN;
if (light == 0 || light == 2) {
    printf("Wait\n");
} else {
    printf("Go\n");
}`),
      answer: fnProgram(LIGHT, c`Light light = GREEN;
if (light == RED || light == YELLOW) {
    printf("Wait\n");
} else {
    printf("Go\n");
}`),
      hint: '0 is `RED`, and 2 is `YELLOW`.',
      shows: 'Go',
      again: [{ swap: [['light = GREEN', 'light = YELLOW']], shows: 'Wait' }, { swap: [['light = GREEN', 'light = RED']], shows: 'Wait' }],
      tests: [['Uses names in the if', matches('==\\s*(?:RED|YELLOW)|(?:RED|YELLOW)\\s*==|!=\\s*GREEN|==\\s*GREEN')]],
    }),
    fnTask('medium', 'The next light', {
      prompt: 'Write a function `next` that returns the light that comes after another: after red comes green, after green yellow, and after yellow red.',
      above: LIGHT,
      write: next,
      main: c`Light light = RED;
for (int i = 0; i < 4; i++) {
    printf("%d ", light);
    light = next(light);
}
printf("\n");`,
      hint: 'Use a `switch` with a `case` for each name. `return (light + 1) % 3;` is right too.',
      shows: '0 1 2 0',
      calls: [['next(GREEN)', 'YELLOW'], ['next(YELLOW)', 'RED']],
    }),
    fnTask('medium', 'Show the word', {
      prompt: 'Write a function `season_name` that returns the word for a season: `spring`, `summer`, `autumn` or `winter`. Use a list of texts.',
      headers: S,
      above: 'typedef enum { SPRING, SUMMER, AUTUMN, WINTER } Season;',
      write: c`const char *season_name(Season season) {
    const char *names[4] = {"spring", "summer", "autumn", "winter"};
    return names[season];
}`,
      main: c`printf("%s\n", season_name(AUTUMN));`,
      hint: 'The enum is the index: `return names[season];`',
      shows: 'autumn',
      calls: [['strcmp(season_name(SPRING), "spring")', 0], ['strcmp(season_name(WINTER), "winter")', 0]],
    }),
    fnTask('medium', 'Turn around', {
      prompt: 'Write two functions: `right` returns the direction after a turn to the right (from north to east), and `left` after a turn to the left (from north to west).',
      above: DIRECTION,
      write: c`Direction right(Direction d) {
    return (d + 1) % 4;
}

Direction left(Direction d) {
    return (d + 3) % 4;
}`,
      main: c`Direction d = NORTH;
d = left(d);
printf("%d\n", d);
d = right(right(d));
printf("%d\n", d);`,
      hint: 'To the right is one further, `(d + 1) % 4`. To the left is one back, which is the same as three further.',
      shows: '3\n1',
      calls: [['right(WEST)', 'NORTH'], ['left(SOUTH)', 'EAST'], ['left(right(EAST))', 'EAST']],
    }),
    fnTask('hard', 'From a word to an enum', {
      prompt: 'Write a function `to_level` that turns a word into a `Level`. `LEVEL_NAMES` has the words. For an unknown word, return `LEVEL_COUNT`.',
      headers: S,
      above: LEVEL,
      write: c`Level to_level(const char word[]) {
    for (int i = 0; i < LEVEL_COUNT; i++) {
        if (strcmp(LEVEL_NAMES[i], word) == 0) {
            return i;
        }
    }
    return LEVEL_COUNT;
}`,
      main: c`char word[20] = "";
while (scanf("%19s", word) == 1) {
    Level level = to_level(word);
    if (level == LEVEL_COUNT) {
        printf("There is no level %s\n", word);
    } else {
        printf("Level %d\n", level);
    }
}`,
      hint: 'Go through the list with `i < LEVEL_COUNT`, and compare with `strcmp`. The index is the enum.',
      input: 'hard crazy easy\n',
      shows: 'Level 2\nThere is no level crazy\nLevel 0',
      again: { input: 'medium\n', shows: 'Level 1' },
    }),
    fnTask('hard', 'Rock, paper, scissors', {
      prompt: 'Write a function `play` that returns who wins: `DRAW` if both are the same, `FIRST` or `SECOND`. Rock beats scissors, scissors beat paper, and paper beats rock.',
      above: c`typedef enum { ROCK, PAPER, SCISSORS } Hand;
typedef enum { DRAW, FIRST, SECOND } Result;`,
      write: c`Result play(Hand a, Hand b) {
    if (a == b) {
        return DRAW;
    }
    if ((a == ROCK && b == SCISSORS) || (a == SCISSORS && b == PAPER) || (a == PAPER && b == ROCK)) {
        return FIRST;
    }
    return SECOND;
}`,
      main: c`const char *words[3] = {"draw", "first", "second"};
printf("%s\n", words[play(PAPER, ROCK)]);
printf("%s\n", words[play(ROCK, ROCK)]);
printf("%s\n", words[play(PAPER, SCISSORS)]);`,
      hint: 'If they are the same, it is a draw. There are three ways for the first one to win. In all other cases, the second one wins.',
      shows: 'first\ndraw\nsecond',
      calls: [['play(ROCK, SCISSORS)', 'FIRST'], ['play(SCISSORS, ROCK)', 'SECOND'], ['play(ROCK, PAPER)', 'SECOND'], ['play(SCISSORS, PAPER)', 'FIRST']],
    }),
    fnTask('expert', 'The ticket machine', {
      prompt: 'A gate is `LOCKED` or `OPEN`. The input has a `c` for a coin and a `p` for a push. A coin opens a locked gate. In an open gate, a coin is given back. A push goes through an open gate, and then it is locked. A push at a locked gate does nothing. At the end show how many people went through, how many coins were given back, and `locked` or `open`, each on its own line. The input is `c p p c c p c`.',
      above: 'typedef enum { LOCKED, OPEN } Gate;',
      starter: fnProgram('typedef enum { LOCKED, OPEN } Gate;', c`Gate gate = LOCKED;
int people = 0, returned = 0;
char sign = '?';
// Read the signs`),
      answer: fnProgram('typedef enum { LOCKED, OPEN } Gate;', c`Gate gate = LOCKED;
int people = 0, returned = 0;
char sign = '?';
while (scanf(" %c", &sign) == 1) {
    if (gate == LOCKED && sign == 'c') {
        gate = OPEN;
    } else if (gate == OPEN && sign == 'c') {
        returned++;
    } else if (gate == OPEN && sign == 'p') {
        people++;
        gate = LOCKED;
    }
}
printf("%d\n%d\n%s\n", people, returned, gate == OPEN ? "open" : "locked");`),
      hint: 'What happens depends on two things: the gate **and** the sign. Write one `if` for each pair in which something happens.',
      input: 'c p p c c p c\n',
      shows: '2\n1\nopen',
      again: [{ input: 'p p\n', shows: '0\n0\nlocked' }, { input: 'c c c p\n', shows: '1\n2\nlocked' }],
    }),
    fnTask('expert', 'Drive the car', {
      prompt: 'A `Car` has a place and a direction. Write a function `drive` that follows a text of commands: `L` and `R` turn it to the left and to the right, and `F` drives one step forward. North is y + 1, and east is x + 1. Any other character does nothing.',
      above: c`${DIRECTION}

typedef struct {
    int x, y;
    Direction facing;
} Car;`,
      write: c`void drive(Car *car, const char commands[]) {
    const int dx[4] = {0, 1, 0, -1};
    const int dy[4] = {1, 0, -1, 0};
    for (int i = 0; commands[i] != '\0'; i++) {
        switch (commands[i]) {
            case 'R': car->facing = (car->facing + 1) % 4; break;
            case 'L': car->facing = (car->facing + 3) % 4; break;
            case 'F':
                car->x += dx[car->facing];
                car->y += dy[car->facing];
                break;
        }
    }
}`,
      main: c`Car car = {0, 0, NORTH};
drive(&car, "FFRFFFLB");
printf("%d %d %d\n", car.x, car.y, car.facing);`,
      hint: 'Two small lists save a second `switch`: how x and y change for north, east, south and west. Then `car->x += dx[car->facing];`.',
      shows: '3 2 0',
      again: { swap: [['"FFRFFFLB"', '"LFLF"']], shows: '-1 -1 2' },
      tests: [['Four turns lead back', isTrue('({ Car k = {5, 5, WEST}; drive(&k, "RRRRF"); k.x == 4 && k.y == 5 && k.facing == WEST; })')]],
    }),
  ],
  questions: [
    mc('`enum { RED, GREEN, YELLOW }` Which number is `GREEN`?', ['1', '0', '2', 'None'], 0,
      'C counts from 0.', fnGives('1', LIGHT, 'printf("%d\\n", GREEN);')),
    mc('What is an enum good for?', ['Giving names to numbers that mean something', 'Counting loops', 'Storing text', 'Making a list longer'], 0,
      '`RED` is easier to understand than 0.'),
    mc('`enum { JAN = 1, FEB, MAR }` Which number is `MAR`?', ['3', '2', '1', '0'], 0,
      'It goes on counting from 1.', fnGives('3', 'typedef enum { JAN = 1, FEB, MAR } Month;', 'printf("%d\\n", MAR);')),
    mc('What does `printf("%s\\n", light);` do for an enum?', ['It is an error, there is no text', 'It shows RED', 'It shows 0', 'It shows light'], 0,
      'Use a list of texts.', fnFails('format specifies', LIGHT, c`Light light = RED;
printf("%s\n", light);`)),
    mc('What is `LEVEL_COUNT` in `enum { EASY, MEDIUM, HARD, LEVEL_COUNT }`?', ['The number of levels, 3', 'The hardest level', '4', 'A function'], 0,
      'Because counting starts at 0.', fnGives('3', LEVEL, 'printf("%d\\n", LEVEL_COUNT);')),
    mc('Is `Light light = 7;` an error?', ['No, C doesn\'t check that', 'Yes, always', 'Only with switch', 'It becomes RED'], 0,
      'So use only the names.', fnGives('7', LIGHT, c`Light light = 7;
printf("%d\n", light);`)),
    mc('How do you turn a direction (0 to 3) to the left with one calculation?', ['(d + 3) % 4', '(d - 1) % 4', 'd - 1', '(d + 1) % 4'], 0,
      'For 0, `d - 1` would be -1, so go three further instead.'),
    mc('What goes best with an enum?', ['switch', 'scanf', 'strcpy', 'sqrt'], 0,
      'One `case` for each name.'),
    qShort('`enum { A, B = 5, C }` Which number is `C`?', '6', 'After 5 comes 6.', fnGives('6', 'typedef enum { A, B = 5, C } Test;', 'printf("%d\\n", C);')),
  ],
})
