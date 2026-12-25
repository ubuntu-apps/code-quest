// Functions side quest (easy): A drawing kit. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, makeProject, matches, mc, snippet } from '../_builders.mjs'

const repeat = c`void repeat(char sign, int times) {
    for (int i = 0; i < times; i++) {
        printf("%c", sign);
    }
}`
const row = c`void show_row(int spaces, char sign, int times) {
    repeat(' ', spaces);
    repeat(sign, times);
    printf("\n");
}`
const kit = `${repeat}\n\n${row}`
const tree = '   *\n  ***\n *****\n*******\n   #\n   #'

export default makeProject('easy', {
  id: 'proj_drawing_kit',
  title: 'A drawing kit',
  paragraphs: [
    'Build a small kit of functions that draw with characters. Each new function uses the ones before it. At the end, one call draws a whole tree:',
    `\`\`\`text\n${tree}\n\`\`\``,
    'It starts with `repeat`, which shows a sign several times. With that, `show_row` shows one row: some spaces, then some signs. And with `show_row` you can draw any shape.',
    'That is how real programs are built: small functions at the bottom, and bigger ones on top of them.',
    'The parts you have already made are given in the next challenge, so you can take them one at a time.',
  ],
  sandboxCode: fnProgram(repeat, c`repeat('*', 5);
printf("\n");
repeat(' ', 2);
repeat('o', 3);
printf("\n");`),
  sandboxSnippets: [
    snippet('Rows', fnProgram(kit, c`show_row(2, '*', 1);
show_row(1, '*', 3);
show_row(0, '*', 5);`)),
    snippet('A wave', fnProgram(kit, c`for (int i = 0; i < 3; i++) {
    show_row(0, '~', 3);
    show_row(2, '~', 3);
    show_row(4, '~', 3);
    show_row(2, '~', 3);
}`)),
  ],
  challenges: [
    fnTask('easy', 'repeat', {
      prompt: 'Write `repeat`, which shows a character a number of times, without a new line.',
      write: repeat,
      main: c`repeat('*', 5);
printf("|\n");`,
      hint: 'The parameters are `char sign, int times`. Show the sign with `%c` in a loop.',
      shows: '*****|',
      again: { swap: [["repeat('*', 5)", "repeat('-', 0)"]], shows: '|' },
    }),
    fnTask('easy', 'show_row', {
      prompt: 'Write `show_row`, which shows a number of spaces, then a sign a number of times, and then a new line. Use `repeat` for both.',
      above: repeat,
      write: row,
      main: c`show_row(3, 'x', 4);
show_row(0, 'o', 2);`,
      hint: '`show_row(int spaces, char sign, int times)`: two calls of `repeat`, and a `\\n`.',
      shows: '   xxxx\noo',
      again: { swap: [["show_row(0, 'o', 2)", "show_row(5, 'z', 1)"]], shows: '   xxxx\n     z' },
      tests: [['show_row uses repeat', matches('show_row\\s*\\([^)]*\\)\\s*\\{[^}]*repeat\\s*\\(')]],
    }),
    fnTask('medium', 'show_square', {
      prompt: 'Write `show_square`, which takes a size and a sign and shows a square of that size. Use `show_row`.',
      above: kit,
      write: c`void show_square(int size, char sign) {
    for (int i = 0; i < size; i++) {
        show_row(0, sign, size);
    }
}`,
      main: "show_square(3, '#');",
      hint: 'A square of size 3 is 3 rows of 3 signs, with 0 spaces.',
      shows: '###\n###\n###',
      again: { swap: [["show_square(3, '#')", "show_square(2, 'o')"]], shows: 'oo\noo' },
    }),
    fnTask('medium', 'show_stairs', {
      prompt: 'Write `show_stairs`, which takes a height. The first row has 1 `#`, the next has 2, and so on. The stairs stand on the right:\n\n```text\n  #\n ##\n###\n```',
      above: kit,
      write: c`void show_stairs(int height) {
    for (int i = 1; i <= height; i++) {
        show_row(height - i, '#', i);
    }
}`,
      main: 'show_stairs(3);',
      hint: 'Row `i` has `height - i` spaces and `i` signs.',
      shows: '  #\n ##\n###',
      again: { swap: [['show_stairs(3)', 'show_stairs(4)']], shows: '   #\n  ##\n ###\n####' },
    }),
    fnTask('hard', 'show_triangle', {
      prompt: 'Write `show_triangle`, which takes a height and shows a triangle of `*` signs with its point at the top:\n\n```text\n  *\n ***\n*****\n```',
      above: kit,
      write: c`void show_triangle(int height) {
    for (int i = 1; i <= height; i++) {
        show_row(height - i, '*', 2 * i - 1);
    }
}`,
      main: 'show_triangle(3);',
      hint: 'Row `i` has `height - i` spaces and `2 * i - 1` stars.',
      shows: '  *\n ***\n*****',
      again: { swap: [['show_triangle(3)', 'show_triangle(2)']], shows: ' *\n***' },
    }),
    fnTask('expert', 'show_tree', {
      prompt: `Write \`show_triangle\` again, and \`show_tree\`, which takes a height. The tree is a triangle of that height, and below it a trunk of 2 rows with one \`#\` in the middle. \`show_tree(4)\` gives:\n\n\`\`\`text\n${tree}\n\`\`\``,
      above: kit,
      write: c`void show_triangle(int height) {
    for (int i = 1; i <= height; i++) {
        show_row(height - i, '*', 2 * i - 1);
    }
}

void show_tree(int height) {
    show_triangle(height);
    for (int i = 0; i < 2; i++) {
        show_row(height - 1, '#', 1);
    }
}`,
      main: 'show_tree(4);',
      hint: 'The middle is where the point of the triangle is: after `height - 1` spaces.',
      shows: tree,
      again: { swap: [['show_tree(4)', 'show_tree(2)']], shows: ' *\n***\n #\n #' },
    }),
  ],
  questions: [
    mc('Why doesn\'t `repeat` show a new line?', ['So you can put more on the same row', 'It isn\'t allowed', 'To save memory', 'A loop can\'t show one'], 0,
      '`show_row` uses it twice for one row.'),
    mc('What does `repeat(\'x\', 0);` show?', ['Nothing', 'x', '0', 'An error'], 0,
      'The loop doesn\'t make a single round.', fnGives('|', repeat, c`repeat('x', 0);
printf("|\n");`)),
    mc('How many stars does row 4 of the triangle have?', ['7', '4', '8', '9'], 0,
      '`2 * 4 - 1` is 7.', fnGives('7', 'int stars(int row) { return 2 * row - 1; }', c`printf("%d\n", stars(4));`)),
    mc('`show_tree` calls `show_triangle`. What must be true?', ['show_triangle is written above it, or has a prototype', 'show_tree is written first', 'Both are in main', 'They have the same parameters'], 0,
      'C must know a function before you call it.'),
    mc('You want all shapes to use a wider space. How many functions do you change?', ['Only show_row', 'All of them', 'main', 'None'], 0,
      'All shapes are drawn with it. That is the advantage of a kit.'),
    mc('What does `show_row(2, \'o\', 3);` show?', ['Two spaces and ooo', 'oo and three spaces', 'Three rows of oo', 'Two rows of ooo'], 0,
      'The first number is for the spaces.', fnGives('|  ooo', kit, c`printf("|");
show_row(2, 'o', 3);`)),
  ],
})
