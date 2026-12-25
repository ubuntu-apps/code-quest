// Decisions and loops: Loops inside loops. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, example, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

const twoLoops = ['Uses a loop inside a loop', matches('\\b(?:for|while)\\s*\\([\\s\\S]*\\b(?:for|while)\\s*\\(')]

export default makeTopic({
  id: 'nested_loops',
  title: 'Loops inside loops',
  paragraphs: [
    'A loop can stand inside another loop. For **each** round of the outer loop, the inner loop runs from start to end.',
    example(c`for (int row = 1; row <= 3; row++) {
    for (int col = 1; col <= 4; col++) {
        printf("%d ", col);
    }
    printf("\n");
}`),
    'This shows 3 rows with 4 numbers each: 12 numbers in all. Look at where the new line is shown: after the inner loop, but inside the outer one. So there is one for every row.',
    'Give the two counters different names. `row` and `col` (short for column) tell you what they do. `i` and `j` are common as well.',
    'The inner loop can use the counter of the outer one. If it runs up to `row`, every row gets one more than the row before:',
    example(c`for (int row = 1; row <= 4; row++) {
    for (int i = 0; i < row; i++) {
        printf("*");
    }
    printf("\n");
}`),
    '`break` and `continue` only affect the loop they are in. A `break` in the inner loop goes on with the next round of the outer one.',
    'The numbers of rounds multiply, so nested loops can get slow: 1000 rounds in 1000 rounds is a million. C can do that easily, but keep it in mind.',
  ],
  sandboxCode: program(c`for (int row = 1; row <= 4; row++) {
    for (int col = 1; col <= 5; col++) {
        printf("%4d", row * col);
    }
    printf("\n");
}`),
  sandboxSnippets: [
    snippet('Rectangle', program(c`int width = 8, height = 3;
for (int row = 0; row < height; row++) {
    for (int col = 0; col < width; col++) {
        printf("#");
    }
    printf("\n");
}`)),
    snippet('Triangle', program(c`for (int row = 1; row <= 5; row++) {
    for (int i = 0; i < row; i++) {
        printf("*");
    }
    printf("\n");
}`)),
    snippet('All pairs', program(c`for (int a = 1; a <= 3; a++) {
    for (int b = a + 1; b <= 4; b++) {
        printf("%d meets %d\n", a, b);
    }
}`)),
    snippet('Checkerboard', program(c`for (int row = 0; row < 4; row++) {
    for (int col = 0; col < 8; col++) {
        printf("%c", (row + col) % 2 == 0 ? '#' : '.');
    }
    printf("\n");
}`)),
  ],
  readMore: CPPREF('language/for', 'cppreference: for'),
  challenges: [
    inMain('easy', 'A rectangle', {
      prompt: 'Show a rectangle of `#` signs, `width` wide and `height` high.',
      given: c`int width = 6;
int height = 3;`,
      add: c`for (int row = 0; row < height; row++) {
    for (int col = 0; col < width; col++) {
        printf("#");
    }
    printf("\n");
}`,
      hint: 'The outer loop makes the rows. The inner loop shows one row, and after it comes the `\\n`.',
      shows: '######\n######\n######',
      again: { swap: [['width = 6', 'width = 2'], ['height = 3', 'height = 4']], shows: '##\n##\n##\n##' },
      tests: [twoLoops],
    }),
    inMain('easy', 'Numbered rows', {
      prompt: 'Show `rows` rows, each with its own number three times, with a space after each number:\n\n```text\n1 1 1\n2 2 2\n```',
      given: c`int rows = 2;`,
      add: c`for (int row = 1; row <= rows; row++) {
    for (int i = 0; i < 3; i++) {
        printf("%d ", row);
    }
    printf("\n");
}`,
      hint: 'The inner loop runs 3 times and shows the counter of the outer loop.',
      shows: '1 1 1\n2 2 2',
      again: { swap: [['rows = 2', 'rows = 4']], shows: '1 1 1\n2 2 2\n3 3 3\n4 4 4' },
      tests: [twoLoops],
    }),
    inMain('easy', 'The new line in the wrong place', {
      prompt: 'This should show 2 rows of 3 stars, but every star is on its own line. Move one line to fix it.',
      starter: c`int rows = 2;
for (int row = 0; row < rows; row++) {
    for (int i = 0; i < 3; i++) {
        printf("*");
        printf("\n");
    }
}`,
      answer: c`int rows = 2;
for (int row = 0; row < rows; row++) {
    for (int i = 0; i < 3; i++) {
        printf("*");
    }
    printf("\n");
}`,
      hint: 'The `printf("\\n");` belongs after the inner loop\'s closing bracket.',
      shows: '***\n***',
      again: { swap: [['rows = 2', 'rows = 1']], shows: '***' },
      tests: [twoLoops],
    }),
    inMain('medium', 'A triangle', {
      prompt: 'Show a triangle: one star in the first row, two in the second, up to `size` stars.',
      given: c`int size = 4;`,
      add: c`for (int row = 1; row <= size; row++) {
    for (int i = 0; i < row; i++) {
        printf("*");
    }
    printf("\n");
}`,
      hint: 'Let the inner loop run up to `row`.',
      shows: '*\n**\n***\n****',
      again: { swap: [['size = 4', 'size = 2']], shows: '*\n**' },
      tests: [twoLoops],
    }),
    inMain('medium', 'Upside down', {
      prompt: 'Show the triangle upside down: `size` stars in the first row and one in the last.',
      given: c`int size = 3;`,
      add: c`for (int row = size; row > 0; row--) {
    for (int i = 0; i < row; i++) {
        printf("*");
    }
    printf("\n");
}`,
      hint: 'Only the outer loop changes: let it count down from `size` to 1.',
      shows: '***\n**\n*',
      again: { swap: [['size = 3', 'size = 5']], shows: '*****\n****\n***\n**\n*' },
      tests: [twoLoops],
    }),
    inMain('medium', 'Times tables', {
      prompt: 'Show a times table with `size` rows and columns, each number in 4 places:\n\n```text\n   1   2   3\n   2   4   6\n   3   6   9\n```',
      given: c`int size = 3;`,
      add: c`for (int row = 1; row <= size; row++) {
    for (int col = 1; col <= size; col++) {
        printf("%4d", row * col);
    }
    printf("\n");
}`,
      hint: 'Show `row * col` with `%4d`.',
      shows: '   1   2   3\n   2   4   6\n   3   6   9',
      again: { swap: [['size = 3', 'size = 4']], shows: '   1   2   3   4\n   2   4   6   8\n   3   6   9  12\n   4   8  12  16' },
      tests: [twoLoops],
    }),
    inMain('hard', 'An empty box', {
      prompt: 'Show the edge of a box with `#`, and spaces inside:\n\n```text\n#####\n#   #\n#####\n```',
      given: c`int width = 5;
int height = 3;`,
      add: c`for (int row = 1; row <= height; row++) {
    for (int col = 1; col <= width; col++) {
        if (row == 1 || row == height || col == 1 || col == width) {
            printf("#");
        } else {
            printf(" ");
        }
    }
    printf("\n");
}`,
      hint: 'A `#` belongs in the first and last row, and in the first and last column. Join the four conditions with `||`.',
      shows: '#####\n#   #\n#####',
      again: { swap: [['width = 5', 'width = 4'], ['height = 3', 'height = 4']], shows: '####\n#  #\n#  #\n####' },
      tests: [twoLoops],
    }),
    inMain('hard', 'All the prime numbers', {
      prompt: 'Show all prime numbers from 2 to `limit` on one line, with a space after each.',
      given: c`int limit = 20;`,
      add: c`for (int n = 2; n <= limit; n++) {
    int prime = 1;
    for (int i = 2; i < n; i++) {
        if (n % i == 0) {
            prime = 0;
            break;
        }
    }
    if (prime) {
        printf("%d ", n);
    }
}
printf("\n");`,
      hint: 'The outer loop goes through the numbers. Inside, set a flag to 1 and look for a divisor in the inner loop.',
      shows: '2 3 5 7 11 13 17 19',
      again: { swap: [['limit = 20', 'limit = 10']], shows: '2 3 5 7' },
      tests: [twoLoops],
    }),
    inMain('expert', 'A pyramid', {
      prompt: 'Show a pyramid with `height` rows. The last row starts at the edge:\n\n```text\n  *\n ***\n*****\n```',
      given: c`int height = 3;`,
      add: c`for (int row = 1; row <= height; row++) {
    for (int i = 0; i < height - row; i++) {
        printf(" ");
    }
    for (int i = 0; i < 2 * row - 1; i++) {
        printf("*");
    }
    printf("\n");
}`,
      hint: 'You need two inner loops, one after the other: `height - row` spaces, then `2 * row - 1` stars.',
      shows: '  *\n ***\n*****',
      again: { swap: [['height = 3', 'height = 4']], shows: '   *\n  ***\n *****\n*******' },
      tests: [twoLoops],
    }),
    inMain('expert', 'Three whole sides', {
      prompt: 'Some triangles with a right angle have three whole-number sides, such as 3, 4 and 5, because 3 x 3 + 4 x 4 = 5 x 5. Show all of them with sides up to `limit`, smallest side first and one per line, like `3 4 5`.',
      given: c`int limit = 15;`,
      add: c`for (int a = 1; a <= limit; a++) {
    for (int b = a + 1; b <= limit; b++) {
        for (int c = b + 1; c <= limit; c++) {
            if (a * a + b * b == c * c) {
                printf("%d %d %d\n", a, b, c);
            }
        }
    }
}`,
      hint: 'Use three loops. Start `b` at `a + 1` and `c` at `b + 1`, so every triangle comes only once.',
      shows: '3 4 5\n5 12 13\n6 8 10\n9 12 15',
      again: { swap: [['limit = 15', 'limit = 10']], shows: '3 4 5\n6 8 10' },
      tests: [twoLoops],
    }),
  ],
  questions: [
    mc('An outer loop makes 3 rounds and its inner loop makes 5. How often do the lines in the inner loop run?', ['15', '8', '5', '3'], 0,
      '5 times for each of the 3 rounds.', gives('15', c`int n = 0;
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 5; j++) {
        n++;
    }
}
printf("%d\n", n);`)),
    mc('Where does `printf("\\n");` go, to end each row?', ['After the inner loop, inside the outer one', 'Inside the inner loop', 'After both loops', 'Before both loops'], 0,
      'There it runs once for each row.'),
    mc('What does this show?\n\n```\nfor (int i = 1; i <= 2; i++) {\n    for (int j = 1; j <= 2; j++) {\n        printf("%d%d ", i, j);\n    }\n}\n```', ['11 12 21 22', '11 21 12 22', '11 22', '12 12'], 0,
      'The inner counter runs through all its values before the outer one moves on.', gives('11 12 21 22', c`for (int i = 1; i <= 2; i++) {
    for (int j = 1; j <= 2; j++) {
        printf("%d%d ", i, j);
    }
}`)),
    mc('What does `break` in the inner loop end?', ['Only the inner loop', 'Both loops', 'Only the outer loop', 'The program'], 0,
      'The outer loop goes on with its next round.', gives('aa', c`for (int i = 0; i < 2; i++) {
    for (int j = 0; j < 5; j++) {
        printf("a");
        break;
    }
}`)),
    mc('Why use different names for the two counters?', ['So each loop keeps its own count', 'It runs faster', 'C needs i and j', 'So they have different types'], 0,
      'You often need both, for example in `row * col`.'),
    mc('The inner loop is `for (int i = 0; i < row; i++)`. What shape does that give?', ['A triangle', 'A square', 'One long line', 'Nothing'], 0,
      'Every row is one longer than the row before.'),
    mc('What is `(row + col) % 2` good for?', ['A checkerboard', 'A pyramid', 'A total', 'A single line'], 0,
      'It switches between 0 and 1 from place to place, in both directions.'),
    mc('Two loops of 1000 rounds, one inside the other: how many rounds in all?', ['1,000,000', '2,000', '1,000', '100,000'], 0,
      'The rounds multiply.', gives('1000000', c`int n = 0;
for (int i = 0; i < 1000; i++) {
    for (int j = 0; j < 1000; j++) {
        n++;
    }
}
printf("%d\n", n);`)),
    qShort('How many stars does this show?\n\n```\nfor (int row = 1; row <= 3; row++) {\n    for (int i = 0; i < row; i++) {\n        printf("*");\n    }\n}\n```', '6', '1 + 2 + 3.', gives('******', c`for (int row = 1; row <= 3; row++) {
    for (int i = 0; i < row; i++) {
        printf("*");
    }
}`)),
  ],
})
