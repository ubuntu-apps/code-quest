// Bigger programs side quest (hard): A robot that runs programs. Lesson, Try-it snippets, challenges and quiz.
import { c, files, filesTask, header, isTrue, makeProject, matches, mc, programWith, qShort, snippet, unit } from '../_builders.mjs'

const robotH = header('robot.h', c`enum { WIDTH = 8, HEIGHT = 5 };

typedef enum { NORTH, EAST, SOUTH, WEST } Direction;

typedef struct {
    int x, y; // (0, 0) is at the top left
    Direction facing;
} Robot;

void turn_left(Robot *r);
void turn_right(Robot *r);

// One step forward. Returns false if there is a wall.
bool step(Robot *r);
void draw(const Robot *r);`, ['stdbool.h'])
const turns = c`void turn_left(Robot *r) {
    r->facing = (r->facing + 3) % 4;
}

void turn_right(Robot *r) {
    r->facing = (r->facing + 1) % 4;
}`
const stepF = c`bool step(Robot *r) {
    static const int DX[] = {0, 1, 0, -1}, DY[] = {-1, 0, 1, 0};
    int x = r->x + DX[r->facing], y = r->y + DY[r->facing];
    if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) {
        return false;
    }
    r->x = x;
    r->y = y;
    return true;
}`
const draw = c`void draw(const Robot *r) {
    for (int y = 0; y < HEIGHT; y++) {
        for (int x = 0; x < WIDTH; x++) {
            bool here = x == r->x && y == r->y;
            printf("%c", here ? "^>v<"[r->facing] : '.');
        }
        printf("\n");
    }
}`
const robotC = (...parts) => unit(['stdio.h', '"robot.h"'], parts.join('\n\n'))
const fullRobot = robotC(turns, stepF, draw)
const programH = header('program.h', c`// Runs a program such as F3RF2.
// Returns false if the robot hits a wall, or doesn't know a command.
bool run(Robot *r, const char text[]);`, ['"robot.h"'])
const helpers = c`static bool do_one(Robot *r, char command) {
    switch (command) {
        case 'F': return step(r);
        case 'L': turn_left(r); return true;
        case 'R': turn_right(r); return true;
    }
    return false;
}

// Reads the number at text[*i], and moves *i behind it. Without a number, it is 1.
static int read_number(const char text[], int *i) {
    if (!isdigit(text[*i])) {
        return 1;
    }
    int number = 0;
    while (isdigit(text[*i])) {
        number = number * 10 + (text[*i] - '0');
        (*i)++;
    }
    return number;
}`
const runSimple = c`bool run(Robot *r, const char text[]) {
    int i = 0;
    while (text[i] != '\0') {
        char command = text[i];
        i++;
        int times = read_number(text, &i);
        for (int n = 0; n < times; n++) {
            if (!do_one(r, command)) {
                return false;
            }
        }
    }
    return true;
}`
const partStart = c`// Returns the index of the ) that belongs to the ( at text[i], or -1.
static int closing(const char text[], int i, int end) {
    int open = 0;
    for (; i < end; i++) {
        if (text[i] == '(') {
            open++;
        } else if (text[i] == ')') {
            open--;
            if (open == 0) {
                return i;
            }
        }
    }
    return -1;
}`
const runPart = c`// Runs the commands from text[i] up to text[end - 1].
static bool run_part(Robot *r, const char text[], int i, int end) {
    while (i < end) {
        int first = i, last = i;
        if (text[i] == '(') {
            last = closing(text, i, end);
            if (last == -1) {
                return false;
            }
        }
        i = last + 1;
        int times = read_number(text, &i);
        for (int n = 0; n < times; n++) {
            bool good = text[first] == '(' ? run_part(r, text, first + 1, last) : do_one(r, text[first]);
            if (!good) {
                return false;
            }
        }
    }
    return true;
}`
const runLoops = c`bool run(Robot *r, const char text[]) {
    return run_part(r, text, 0, strlen(text));
}`
const programC = (...parts) => unit(['ctype.h', 'string.h', '"program.h"'], parts.join('\n\n'))
const simpleC = programC(helpers, runSimple)
const loopC = programC(helpers, partStart, runPart, runLoops)
const base = { 'robot.h': robotH, 'robot.c': fullRobot, 'program.h': programH }
/** Runs a program from the bottom left corner and compares where the robot ends. */
const ends = (text, x, y, facing, good = true) => [`${text} ${good ? 'ends' : 'stops'} at (${x}, ${y})`, isTrue(`({ Robot k = {0, 4, NORTH}; bool good = run(&k, "${text}"); good == ${good ? 1 : 0} && k.x == ${x} && k.y == ${y} && k.facing == ${facing}; })`)]

export default makeProject('hard', {
  id: 'proj_robot',
  title: 'A robot that runs programs',
  paragraphs: [
    'You have written many programs. Now you write a program that **runs** programs. A small robot lives in a field of 8 by 5, and understands a tiny language:\n\n```text\nF        one step forward\nL  R     turn left or right\nF3       the same, three times\n(FR)4    all of it, four times\n```',
    'So `F3RF2` means: three steps forward, turn right, two steps forward. A program that reads and runs the text of another one is called an **interpreter**. Python and JavaScript work with one too, only that theirs is much larger.',
    'There are two modules. `robot` knows the field, the walls and the directions, but no language. `program` reads the text, and tells the robot what to do:\n\n```text\nmain.c  -->  program  -->  robot\n```',
    'The directions are an enum in the order of a clock: `NORTH, EAST, SOUTH, WEST`. So a turn to the right is simply plus 1, and after `WEST` it begins again: `(facing + 1) % 4`.',
    'The brackets are the most exciting part. What stands between them is itself a program! So a function that runs a piece of text can call itself for the inside.',
  ],
  sandboxCode: files({ ...base, 'program.c': loopC, 'main.c': programWith(['"program.h"'], c`Robot r = {0, 4, NORTH};
const char *text = "(FRFL)3";
if (!run(&r, text)) {
    printf("Ouch!\n");
}
draw(&r);`) }),
  sandboxSnippets: [
    snippet('Step by step', files({ 'robot.h': robotH, 'robot.c': fullRobot, 'main.c': programWith(['"robot.h"'], c`Robot r = {3, 2, EAST};
for (int i = 0; i < 3; i++) {
    draw(&r);
    printf("\n");
    step(&r);
    turn_right(&r);
}`) })),
    snippet('Against the wall', files({ ...base, 'program.c': loopC, 'main.c': programWith(['"program.h"'], c`Robot r = {0, 4, NORTH};
printf("%s\n", run(&r, "RF20") ? "arrived" : "ouch!");
draw(&r);`) })),
  ],
  challenges: [
    filesTask('easy', 'Turn around', {
      prompt: 'Write `turn_right` and `turn_left` in `robot.c`. Four turns in the same way bring the robot back.',
      files: { 'robot.h': robotH, 'robot.c': fullRobot, 'main.c': programWith(['"robot.h"'], c`Robot r = {0, 0, WEST};
turn_right(&r);
printf("%d\n", r.facing);
turn_left(&r);
printf("%d\n", r.facing);`) },
      starter: { 'robot.c': robotC('// Write turn_left and turn_right here', stepF, draw) },
      hint: 'To the right is `(r->facing + 1) % 4`. To the left would be minus 1, but that goes below 0. Three times right is the same as once left: `+ 3`.',
      shows: '0\n3',
      again: { swap: [['{0, 0, WEST}', '{0, 0, SOUTH}']], shows: '3\n2' },
      tests: [['North, to the left, is west', isTrue('({ Robot k = {0, 0, NORTH}; turn_left(&k); k.facing == WEST; })')]],
    }),
    filesTask('medium', 'One step', {
      prompt: 'Write `step`. The robot moves one field in the direction it is facing. If there is the wall, it stays where it is, and `step` returns `false`. `(0, 0)` is at the top left, so north is `y - 1`.',
      files: { 'robot.h': robotH, 'robot.c': fullRobot, 'main.c': programWith(['"robot.h"'], c`Robot r = {6, 0, EAST};
printf("%d ", step(&r));
printf("%d ", step(&r));
printf("x is %d\n", r.x);`) },
      starter: { 'robot.c': robotC(turns, '// Write step here', draw) },
      hint: 'Work out the new `x` and `y` first, for example with a `switch`, or with two small arrays. Only if they are inside the field, store them.',
      shows: '1 0 x is 7',
      again: { swap: [['{6, 0, EAST}', '{5, 0, EAST}']], shows: '1 1 x is 7' },
      tests: ['NORTH', 'EAST', 'SOUTH', 'WEST'].map((way, i) => [`${way} works`, isTrue(`({ Robot k = {3, 2, ${way}}; bool good = step(&k); Robot w = {${[0, 7, 0, 0][i]}, ${[0, 0, 4, 0][i]}, ${way}}; Robot old = w; good && k.x == ${3 + [0, 1, 0, -1][i]} && k.y == ${2 + [-1, 0, 1, 0][i]} && !step(&w) && w.x == old.x && w.y == old.y; })`)]),
    }),
    filesTask('medium', 'The view from above', {
      prompt: 'Write `draw`. It shows the whole field with dots, and the robot as `^`, `>`, `v` or `<`, depending on its direction.',
      files: { 'robot.h': robotH, 'robot.c': fullRobot, 'main.c': programWith(['"robot.h"'], c`Robot r = {2, 1, EAST};
draw(&r);`) },
      starter: { 'robot.c': robotC(turns, stepF, '// Write draw here') },
      hint: 'A loop for `y` with a loop for `x` inside. The sign is easy to get from a text: `"^>v<"[r->facing]`.',
      shows: '........\n..>.....\n........\n........\n........',
      again: [{ swap: [['{2, 1, EAST}', '{0, 4, NORTH}']], shows: '........\n........\n........\n........\n^.......' }, { swap: [['{2, 1, EAST}', '{7, 0, SOUTH}']], shows: '.......v\n........\n........\n........\n........' }],
    }),
    filesTask('hard', 'Read and run', {
      prompt: 'Write `run` in `program.c`, still without brackets. Each command is a letter, and a number may follow. The private functions `do_one` and `read_number` are ready. If something goes wrong, stop at once and return `false`.',
      files: { ...base, 'program.c': simpleC, 'main.c': programWith(['"program.h"'], c`Robot r = {0, 4, NORTH};
const char *text = "F3RF2";
printf("%s\n", run(&r, text) ? "arrived" : "ouch!");
draw(&r);`) },
      starter: { 'program.c': programC(helpers, '// Write run here') },
      hint: 'Keep the letter and move `i` on by one. Then `read_number(text, &i)` gives the number, and moves `i` behind it.',
      shows: 'arrived\n........\n..>.....\n........\n........\n........',
      again: { swap: [['"F3RF2"', '"F9"']], shows: 'ouch!\n^.......\n........\n........\n........\n........' },
      tests: [ends('RF7LF', 7, 3, 'NORTH'), ends('R12F2', 0, 2, 'NORTH'), ends('F2X', 0, 2, 'NORTH', false), ends('', 0, 4, 'NORTH')],
    }),
    filesTask('expert', 'Programs in programs', {
      prompt: 'Now with brackets: `(FR)4` runs `FR` four times, and brackets may stand inside of others. Write `run_part`, which runs the piece from `text[i]` up to `text[end - 1]`. For the inside of the brackets it calls **itself**. `closing` finds the bracket at the other end. If there is none, the result is `false`.',
      files: { ...base, 'program.c': loopC, 'main.c': programWith(['"program.h"'], c`Robot r = {0, 4, NORTH};
const char *text = "(FRFL)3";
printf("%s\n", run(&r, text) ? "arrived" : "ouch!");
draw(&r);`) },
      starter: { 'program.c': programC(helpers, partStart, '// Runs the commands from text[i] up to text[end - 1].\n// Write run_part here', runLoops) },
      hint: 'Remember where the piece begins (`first`) and ends (`last`): for a letter, both are `i`. Then `i = last + 1`, and read the number. In the loop, either `run_part(r, text, first + 1, last)` or `do_one(r, text[first])`.',
      shows: 'arrived\n........\n...^....\n........\n........\n........',
      again: { swap: [['"(FRFL)3"', '"((F)2R)2"']], shows: 'arrived\n........\n........\n..v.....\n........\n........' },
      tests: [ends('(F2R)4', 0, 4, 'NORTH'), ends('((FR)4RF)2', 2, 4, 'SOUTH', false), ends('F(R', 0, 3, 'NORTH', false), ends('F)', 0, 3, 'NORTH', false), ends('F3RF2', 2, 1, 'EAST')],
    }),
    filesTask('expert', 'The way back', {
      prompt: 'Write `way_back` in `back.c`. It turns a program without brackets into another one that brings the robot back to its start, facing the same way as at first. All numbers have one digit, and the program is valid. For `F3RF2`, the way back is `RRF2LF3RR`: turn round, do everything backwards with left and right swapped, and turn round again.',
      files: {
        ...base,
        'program.c': simpleC,
        'back.h': header('back.h', c`// Writes the way back into result, which needs strlen(text) + 5 places.
void way_back(const char text[], char result[]);`),
        'back.c': unit(['ctype.h', 'string.h', '"back.h"'], c`static char other(char command) {
    return command == 'L' ? 'R' : command == 'R' ? 'L' : command;
}

void way_back(const char text[], char result[]) {
    int n = 0;
    result[n++] = 'R';
    result[n++] = 'R';
    for (int i = strlen(text) - 1; i >= 0; i--) {
        char number = '\0';
        if (isdigit(text[i])) {
            number = text[i];
            i--;
        }
        result[n++] = other(text[i]);
        if (number != '\0') {
            result[n++] = number;
        }
    }
    result[n++] = 'R';
    result[n++] = 'R';
    result[n] = '\0';
}`),
        'main.c': programWith(['"program.h"', '"back.h"'], c`const char *text = "F3RF2";
char back[50] = "";
way_back(text, back);
printf("%s\n", back);
Robot r = {0, 4, NORTH};
if (run(&r, text) && run(&r, back)) {
    printf("(%d, %d)\n", r.x, r.y);
}`),
      },
      starter: { 'back.c': unit(['ctype.h', 'string.h', '"back.h"'], '// Write way_back here') },
      hint: 'Go through the text from the end. If you find a digit, keep it, and go one further to its letter. Write the letter first, and then the digit. Don\'t forget the `\\0`.',
      shows: 'RRF2LF3RR\n(0, 4)',
      again: { swap: [['"F3RF2"', '"F2R3L2F5L"']], shows: 'RRRF5R2L3F2RR\n(0, 4)' },
      tests: [
        ['An empty program', isTrue('({ char all[6] = "#####"; way_back("", all); strcmp(all, "RRRR") == 0 && all[5] == 0; })'.replace('strcmp', '__builtin_strcmp'))],
        ['Writes only as far as allowed', isTrue('({ char all[9]; __builtin_memset(all, 35, 9); way_back("F2L", all); __builtin_strcmp(all, "RRRF2RR") == 0 && all[8] == 35; })')],
      ],
    }),
  ],
  questions: [
    mc('What is an interpreter?', ['A program that reads and runs the text of another one', 'A program that repairs others', 'A header file', 'A kind of robot'], 0,
      'Python is one, for example.'),
    mc('Where does the robot end with `RF2` from (0, 4), facing north?', ['(2, 4)', '(0, 2)', '(4, 2)', '(2, 0)'], 0,
      'To the right is east, so `x` grows by 2.'),
    mc('Why is `(facing + 1) % 4` a turn to the right?', ['The enum is in the order of a clock', 'Because of the 4 wheels', 'It is a coincidence', 'EAST is 4'], 0,
      'And after `WEST`, it begins again with `NORTH`.'),
    mc('Why does `run_part` call itself?', ['Between the brackets there is a small program again', 'To be faster', 'Because of the wall', 'Otherwise it would never end'], 0,
      'So brackets inside of brackets work by themselves.'),
    mc('Does the module `robot` know the letter `F`?', ['No, only the module program does', 'Yes', 'Only in robot.h', 'Only after F3'], 0,
      'Each module has its own job.'),
    qShort('How many steps does the robot take in `(F2R)3`?', '6', 'Three times two steps. The turns aren\'t steps.'),
  ],
})
