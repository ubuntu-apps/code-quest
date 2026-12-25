// Memory side quest (easy): A picture in memory. Lesson, Try-it snippets, challenges and quiz.
import { c, fnProgram, fnTask, isTrue, makeProject, mc, qShort, snippet } from '../_builders.mjs'

const M = ['stdlib.h']
const MB = ['stdlib.h', 'stdbool.h']
const TYPE = c`typedef struct {
    int width, height;
    char *dots;
} Picture;`
const make = c`Picture *make_picture(int width, int height) {
    if (width <= 0 || height <= 0) {
        return NULL;
    }
    Picture *p = malloc(sizeof(Picture));
    if (p == NULL) {
        return NULL;
    }
    p->width = width;
    p->height = height;
    p->dots = malloc(width * height);
    if (p->dots == NULL) {
        free(p);
        return NULL;
    }
    for (int i = 0; i < width * height; i++) {
        p->dots[i] = '.';
    }
    return p;
}`
const freeP = c`void free_picture(Picture *p) {
    if (p != NULL) {
        free(p->dots);
        free(p);
    }
}`
const show = c`void show(const Picture *p) {
    for (int y = 0; y < p->height; y++) {
        for (int x = 0; x < p->width; x++) {
            printf("%c", p->dots[y * p->width + x]);
        }
        printf("\n");
    }
}`
const setDot = c`bool set_dot(Picture *p, int x, int y) {
    if (x < 0 || x >= p->width || y < 0 || y >= p->height) {
        return false;
    }
    p->dots[y * p->width + x] = '#';
    return true;
}`
const BASE = [TYPE, make, freeP, show, setDot].join('\n\n')

export default makeProject('easy', {
  id: 'proj_picture',
  title: 'A picture in memory',
  paragraphs: [
    'Every photo on your phone is a long row of dots in memory. How long it must be depends on the picture, so a program can only decide while it runs. In this side quest you write a small set of functions for pictures of any size:',
    '```text\n#..#\n.##.\n.##.\n#..#\n```',
    'A `Picture` owns its dots. They lie in **one** array, row after row: the dot in column `x` and row `y` has the index `y * width + x`. An empty dot is `\'.\'`, and a painted one is `\'#\'`. It is not a text, so there is no `\'\\0\'` at the end.',
    '`make_picture` gets two pieces of memory: the struct and the dots. `free_picture` gives both back.',
    'Pictures from strangers are a well-known way to attack a program: a file says that it is 10 dots wide, and then brings 1000. So `set_dot` checks the place first. A dot outside the picture is refused, and nothing gets broken.',
  ],
  sandboxCode: fnProgram(BASE, c`Picture *p = make_picture(6, 6);
if (p == NULL) {
    return 1;
}
for (int i = 0; i < 6; i++) {
    set_dot(p, i, i);
    set_dot(p, 5 - i, i);
}
show(p);
free_picture(p);`, MB),
  sandboxSnippets: [
    snippet('Outside is refused', fnProgram(BASE, c`Picture *p = make_picture(3, 2);
if (p == NULL) {
    return 1;
}
printf("%d %d\n", set_dot(p, 2, 1), set_dot(p, 3, 1));
show(p);
free_picture(p);`, MB)),
    snippet('Without the check', fnProgram(`// Shows an error: there is no row 2.\n${BASE}`, c`Picture *p = make_picture(3, 2);
if (p == NULL) {
    return 1;
}
p->dots[2 * p->width + 1] = '#';
free_picture(p);`, MB)),
  ],
  challenges: [
    fnTask('easy', 'Show the picture', {
      prompt: 'Write a function `show` that shows a picture, one row on each line.',
      headers: M,
      above: [TYPE, make, freeP].join('\n\n'),
      write: show,
      main: c`Picture *p = make_picture(4, 2);
if (p == NULL) {
    return 1;
}
p->dots[5] = '#';
show(p);
free_picture(p);`,
      hint: 'Two loops: rows on the outside, columns inside. Each dot is `p->dots[y * p->width + x]`, shown with `%c`.',
      shows: '....\n.#..',
      again: { swap: [['make_picture(4, 2)', 'make_picture(3, 3)']], shows: '...\n..#\n...' },
    }),
    fnTask('easy', 'Give both back', {
      prompt: 'Write a function `free_picture` that gives back a picture and its dots. With `NULL`, it does nothing.',
      headers: M,
      above: [TYPE, make].join('\n\n'),
      write: freeP,
      main: c`Picture *p = make_picture(100, 50);
if (p == NULL) {
    return 1;
}
printf("%d dots\n", p->width * p->height);
free_picture(p);
free_picture(NULL);`,
      hint: 'First the inside, then the outside: `free(p->dots);`, and then `free(p);`.',
      shows: '5000 dots',
      again: { swap: [['100, 50', '7, 3']], shows: '21 dots' },
    }),
    fnTask('medium', 'Paint a dot', {
      prompt: 'Write a function `set_dot` that paints the dot in column `x` and row `y` with `\'#\'`. If this place isn\'t in the picture, nothing happens, and it returns `false`.',
      headers: MB,
      above: [TYPE, make, freeP, show].join('\n\n'),
      write: setDot,
      main: c`Picture *p = make_picture(3, 2);
if (p == NULL) {
    return 1;
}
printf("%d\n", set_dot(p, 2, 0));
printf("%d\n", set_dot(p, 3, 0));
show(p);
free_picture(p);`,
      hint: 'Check four things: `x` and `y` may not be below 0, `x` must be below `width`, and `y` below `height`.',
      shows: '1\n0\n..#\n...',
      tests: [['Every side is checked', isTrue('({ Picture *p = make_picture(2, 3); int ok = !set_dot(p, -1, 1) && !set_dot(p, 0, -1) && !set_dot(p, 0, 3) && !set_dot(p, 2, 0) && set_dot(p, 1, 2) && p->dots[5] == \'#\'; free_picture(p); ok; })')]],
    }),
    fnTask('medium', 'Make a picture', {
      prompt: 'Write a function `make_picture` that returns a new picture full of `\'.\'`. If the width or the height isn\'t above 0, or if there is no memory, it returns `NULL`, and nothing is left over.',
      headers: M,
      above: [TYPE, freeP, show].join('\n\n'),
      write: make,
      main: c`Picture *p = make_picture(5, 2);
if (p == NULL) {
    return 1;
}
show(p);
free_picture(p);
printf("%d\n", make_picture(0, 9) == NULL);`,
      hint: 'First the struct, then the dots: `width * height` of them, 1 byte each. If the second `malloc` fails, free the struct. Then fill all dots in a loop.',
      shows: '.....\n.....\n1',
      tests: [
        ['A height of -1 gives NULL', isTrue('make_picture(3, -1) == NULL')],
        ['A picture that is too large leaves nothing behind', isTrue('make_picture(20000, 20000) == NULL')],
      ],
    }),
    fnTask('hard', 'In the mirror', {
      prompt: 'Write a function `mirrored` that returns a **new** picture in which left and right have changed places, or `NULL`. The old picture stays as it is.',
      headers: MB,
      above: BASE,
      write: c`Picture *mirrored(const Picture *p) {
    Picture *m = make_picture(p->width, p->height);
    if (m == NULL) {
        return NULL;
    }
    for (int y = 0; y < p->height; y++) {
        for (int x = 0; x < p->width; x++) {
            m->dots[y * p->width + p->width - 1 - x] = p->dots[y * p->width + x];
        }
    }
    return m;
}`,
      main: c`Picture *p = make_picture(4, 2);
if (p == NULL) {
    return 1;
}
set_dot(p, 0, 0);
set_dot(p, 1, 1);
Picture *m = mirrored(p);
if (m != NULL) {
    show(m);
}
free_picture(m);
free_picture(p);`,
      hint: '`make_picture` gives you a new one of the same size. What was in column `x` comes to column `width - 1 - x`.',
      shows: '...#\n..#.',
      again: { swap: [['set_dot(p, 1, 1)', 'set_dot(p, 3, 1)']], shows: '...#\n#...' },
      tests: [['The old one stays', isTrue('({ Picture *p = make_picture(2, 1); set_dot(p, 0, 0); Picture *m = mirrored(p); int ok = m != NULL && m != p && p->dots[0] == \'#\' && m->dots[1] == \'#\' && m->dots[0] == \'.\'; free_picture(m); free_picture(p); ok; })')]],
    }),
    fnTask('expert', 'Twice as large', {
      prompt: 'Write a function `enlarge` that makes a picture `times` times as wide and as high: each dot becomes a square. The picture itself changes, and gets new memory for its dots. If there is no memory or `times` is below 1, nothing changes, and it returns `false`.',
      headers: MB,
      above: BASE,
      write: c`bool enlarge(Picture *p, int times) {
    if (times < 1) {
        return false;
    }
    Picture *large = make_picture(p->width * times, p->height * times);
    if (large == NULL) {
        return false;
    }
    for (int y = 0; y < large->height; y++) {
        for (int x = 0; x < large->width; x++) {
            large->dots[y * large->width + x] = p->dots[y / times * p->width + x / times];
        }
    }
    free(p->dots);
    *p = *large;
    free(large);
    return true;
}`,
      main: c`Picture *p = make_picture(2, 2);
if (p == NULL) {
    return 1;
}
set_dot(p, 1, 0);
enlarge(p, 3);
show(p);
free_picture(p);`,
      hint: 'The dot (x, y) of the large picture comes from (x / times, y / times) of the old one. Free the old dots only when the new ones are ready. If you use `make_picture` for help, the struct it made must go back, but not its dots: they belong to `p` now.',
      shows: '...###\n...###\n...###\n......\n......\n......',
      tests: [
        ['0 changes nothing', isTrue('({ Picture *p = make_picture(2, 1); int ok = !enlarge(p, 0) && p->width == 2; free_picture(p); ok; })')],
        ['If there is no memory, nothing changes', isTrue('({ Picture *p = make_picture(2, 1); set_dot(p, 1, 0); int ok = !enlarge(p, 10000) && p->width == 2 && p->height == 1 && p->dots[1] == \'#\'; free_picture(p); ok; })')],
      ],
    }),
  ],
  questions: [
    mc('How many pieces of memory does one `Picture` from `make_picture` have?', ['Two: the struct and the dots', 'One', 'One for each row', 'One for each dot'], 0,
      'So two calls of `free`.'),
    mc('What is the index of the dot in column `x` and row `y`?', ['y * width + x', 'x * width + y', 'x + y', 'x * y'], 0,
      '`y` whole rows come before it.'),
    mc('Why does `set_dot` check the place?', ['A dot outside would write into other memory', 'It is faster', 'printf needs it', 'To count the dots'], 0,
      'Never trust numbers from outside.', { code: fnProgram(BASE, c`Picture *p = make_picture(2, 2);
if (p == NULL) return 1;
p->dots[4] = '#';
free_picture(p);`, MB), error: 'heap' }),
    mc('Why is there no `+ 1` in `malloc(width * height)`?', ['The dots aren\'t a text, so there is no \'\\0\'', 'It was forgotten', 'malloc adds it', 'Because width is an int'], 0,
      'You could not show them with `%s`.'),
    mc('What happens with `Picture b = *a;`?', ['Both share the same dots', 'b gets dots of its own', 'a becomes empty', 'It doesn\'t compile'], 0,
      'Only the address is copied. Free the dots once.'),
    qShort('A picture is 8 wide and 4 high. What is the index of the dot in column 3, row 2?', '19', '2 * 8 + 3.'),
  ],
})
