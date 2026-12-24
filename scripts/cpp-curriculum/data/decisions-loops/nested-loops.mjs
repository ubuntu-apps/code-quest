// Decisions and loops: Loops inside loops. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, exampleWith, gives, inMain, makeTopic, mc, program, programWith, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'nested_loops',
  title: 'Loops inside loops',
  paragraphs: [
    'A loop can stand inside another one. For every round of the outer loop, the inner one runs from start to end. This gives rows and columns.',
    example(cpp`for (int row = 1; row <= 3; row++) {
    for (int column = 1; column <= 4; column++) {
        std::cout << row * column << "\t";
    }
    std::cout << "\n";
}`),
    'The `"\\n"` stands after the inner loop: it ends the row. Use clear names such as `row` and `column`, so that you don\'t mix them up.',
    'The inner loop may depend on the outer one. Here each row is one star longer:',
    example(cpp`for (int row = 1; row <= 4; row++) {
    for (int star = 0; star < row; star++) {
        std::cout << "*";
    }
    std::cout << "\n";
}`),
    'A row of the same character can also be made without an inner loop: `std::string(row, \'*\')`.',
    exampleWith(['string'], cpp`for (int row = 1; row <= 4; row++) {
    std::cout << std::string(4 - row, ' ') << std::string(row, '*') << "\n";
}`),
    'The rounds multiply: 1000 rows with 1000 columns are a million rounds. That is still quick in C++, but keep it in mind.',
  ],
  sandboxCode: program(cpp`for (int row = 1; row <= 5; row++) {
    for (int column = 1; column <= 5; column++) {
        std::cout << (row == column ? "X" : ".");
    }
    std::cout << "\n";
}`),
  sandboxSnippets: [
    snippet('All pairs', program(cpp`for (int a = 1; a <= 3; a++) {
    for (int b = a + 1; b <= 3; b++) {
        std::cout << a << " meets " << b << "\n";
    }
}`)),
    snippet('A times table', programWith(['iomanip'], cpp`for (int row = 1; row <= 9; row++) {
    for (int column = 1; column <= 9; column++) {
        std::cout << std::setw(3) << row * column;
    }
    std::cout << "\n";
}`)),
    snippet('Count the rounds', program(cpp`int rounds = 0;
for (int a = 0; a < 100; a++) {
    for (int b = 0; b < 100; b++) {
        rounds++;
    }
}
std::cout << rounds << "\n";`)),
  ],
  readMore: CPPREF('language/for', 'cppreference: for loop'),
  challenges: [
    inMain('easy', 'A field of dots', {
      prompt: 'Show a rectangle of dots with `rows` rows and `columns` columns.',
      given: cpp`int rows = 2, columns = 5;`,
      add: cpp`for (int row = 0; row < rows; row++) {
    for (int column = 0; column < columns; column++) {
        std::cout << ".";
    }
    std::cout << "\n";
}`,
      hint: 'The inner loop shows the dots, and after it comes `"\\n"`.',
      shows: '.....\n.....',
      again: { swap: [['rows = 2, columns = 5', 'rows = 3, columns = 1']], shows: '.\n.\n.' },
    }),
    inMain('easy', 'Growing stairs', {
      prompt: 'Show stairs with `height` steps: one `#` in the first row, two in the second and so on.',
      given: cpp`int height = 4;`,
      add: cpp`for (int row = 1; row <= height; row++) {
    for (int i = 0; i < row; i++) {
        std::cout << "#";
    }
    std::cout << "\n";
}`,
      hint: 'In row 1 the inner loop makes 1 round, in row 2 two: `i < row`.',
      shows: '#\n##\n###\n####',
      again: { swap: [['height = 4', 'height = 2']], shows: '#\n##' },
    }),
    inMain('easy', 'Everything in one line', {
      prompt: 'This should show three rows with `123`, but all is in one line. Put the line that ends the row in the right place.',
      starter: cpp`int rows = 3;
for (int row = 0; row < rows; row++) {
    for (int n = 1; n <= 3; n++) {
        std::cout << n;
    }
}
std::cout << "\n";`,
      answer: cpp`int rows = 3;
for (int row = 0; row < rows; row++) {
    for (int n = 1; n <= 3; n++) {
        std::cout << n;
    }
    std::cout << "\n";
}`,
      hint: 'It belongs after the inner loop, but still inside the outer one.',
      shows: '123\n123\n123',
      again: { swap: [['rows = 3', 'rows = 2']], shows: '123\n123' },
    }),
    inMain('medium', 'The times table square', {
      prompt: 'Show the times table from 1 to `n`, each number in 4 places.\n\n```text\n   1   2   3\n   2   4   6\n   3   6   9\n```',
      headers: ['iomanip'],
      given: cpp`int n = 3;`,
      add: cpp`for (int row = 1; row <= n; row++) {
    for (int column = 1; column <= n; column++) {
        std::cout << std::setw(4) << row * column;
    }
    std::cout << "\n";
}`,
      hint: '`std::setw(4) << row * column` in the inner loop.',
      shows: '   1   2   3\n   2   4   6\n   3   6   9',
      again: { swap: [['n = 3', 'n = 4']], shows: '   1   2   3   4\n   2   4   6   8\n   3   6   9  12\n   4   8  12  16' },
    }),
    inMain('medium', 'A chessboard', {
      prompt: 'Show a board of `size` times `size` with `#` and `.` in turn. The corner at the top left is `#`.\n\n```text\n#.#.\n.#.#\n#.#.\n.#.#\n```',
      given: cpp`int size = 4;`,
      add: cpp`for (int row = 0; row < size; row++) {
    for (int column = 0; column < size; column++) {
        std::cout << ((row + column) % 2 == 0 ? '#' : '.');
    }
    std::cout << "\n";
}`,
      hint: 'Counting from 0, a field is `#` when `row + column` is even.',
      shows: '#.#.\n.#.#\n#.#.\n.#.#',
      again: { swap: [['size = 4', 'size = 3']], shows: '#.#\n.#.\n#.#' },
    }),
    inMain('medium', 'Everybody shakes hands', {
      prompt: '`people` people shake hands, each pair once. Show every pair like `1-2`, and then how many there were.',
      given: cpp`int people = 4;`,
      add: cpp`int count = 0;
for (int a = 1; a <= people; a++) {
    for (int b = a + 1; b <= people; b++) {
        std::cout << a << "-" << b << "\n";
        count++;
    }
}
std::cout << count << "\n";`,
      hint: 'The second person always starts one after the first: `int b = a + 1`.',
      shows: '1-2\n1-3\n1-4\n2-3\n2-4\n3-4\n6',
      again: { swap: [['people = 4', 'people = 2']], shows: '1-2\n1' },
    }),
    inMain('hard', 'A frame', {
      prompt: 'Show the frame of a rectangle: `*` at the edge, spaces inside.\n\n```text\n******\n*    *\n*    *\n******\n```',
      given: cpp`int width = 6, height = 4;`,
      add: cpp`for (int row = 0; row < height; row++) {
    for (int column = 0; column < width; column++) {
        bool edge = row == 0 || row == height - 1 || column == 0 || column == width - 1;
        std::cout << (edge ? '*' : ' ');
    }
    std::cout << "\n";
}`,
      hint: 'A field is at the edge in the first or last row, or in the first or last column. Put that into a `bool edge`.',
      shows: '******\n*    *\n*    *\n******',
      again: { swap: [['width = 6, height = 4', 'width = 3, height = 3']], shows: '***\n* *\n***' },
    }),
    inMain('hard', 'A tree', {
      prompt: 'Show a tree with `height` rows. The rows have 1, 3, 5 stars and so on, and stand in the middle. No spaces after the stars.\n\n```text\n   *\n  ***\n *****\n*******\n```',
      headers: ['string'],
      given: cpp`int height = 4;`,
      add: cpp`for (int row = 1; row <= height; row++) {
    std::cout << std::string(height - row, ' ') << std::string(2 * row - 1, '*') << "\n";
}`,
      hint: 'Row `row` has `height - row` spaces and `2 * row - 1` stars. `std::string(3, \' \')` makes three spaces.',
      shows: '   *\n  ***\n *****\n*******',
      again: { swap: [['height = 4', 'height = 2']], shows: ' *\n***' },
    }),
    inMain('expert', 'Right-angled triangles', {
      prompt: 'Find all whole numbers `a < b < c` up to `limit` with a times a plus b times b equal to c times c. Show them like `3 4 5`, sorted by `a`.',
      given: cpp`int limit = 20;`,
      add: cpp`for (int a = 1; a <= limit; a++) {
    for (int b = a + 1; b <= limit; b++) {
        for (int c = b + 1; c <= limit; c++) {
            if (a * a + b * b == c * c) {
                std::cout << a << " " << b << " " << c << "\n";
            }
        }
    }
}`,
      hint: 'Three loops, each beginning one after the number of the loop around it.',
      shows: '3 4 5\n5 12 13\n6 8 10\n8 15 17\n9 12 15\n12 16 20',
      again: { swap: [['limit = 20', 'limit = 10']], shows: '3 4 5\n6 8 10' },
    }),
    inMain('expert', 'Ways to pay', {
      prompt: 'Read an amount in euros. In how many ways can you pay it with notes of 5, 10 and 20 only? The order doesn\'t matter. For 20 there are `4`: 20, 10+10, 10+5+5 and 5+5+5+5.',
      add: cpp`int amount = 0;
std::cin >> amount;
int ways = 0;
for (int twenties = 0; twenties * 20 <= amount; twenties++) {
    for (int tens = 0; twenties * 20 + tens * 10 <= amount; tens++) {
        if ((amount - twenties * 20 - tens * 10) % 5 == 0) {
            ways++;
        }
    }
}
std::cout << ways << "\n";`,
      hint: 'Try every number of 20s, and in it every number of 10s that still fits. The rest must be made of 5s: `rest % 5 == 0`.',
      input: '20\n',
      shows: '4',
      again: [{ input: '5\n', shows: '1' }, { input: '100\n', shows: '36' }, { input: '7\n', shows: '0' }],
    }),
  ],
  questions: [
    mc('The outer loop makes 3 rounds, the inner one 4. How often does the inner block run?', ['12 times', '7 times', '4 times', '3 times'], 0, '4 rounds for each of the 3.', gives('12', cpp`int n = 0;
for (int a = 0; a < 3; a++) {
    for (int b = 0; b < 4; b++) {
        n++;
    }
}
std::cout << n;`)),
    mc('Where does the `"\\n"` that ends a row belong?', ['After the inner loop, inside the outer one', 'Inside the inner loop', 'After both loops', 'Before both loops'], 0, 'So it comes once for each row.'),
    mc('What does this show?\n```\nfor (int a = 1; a <= 2; a++) {\n    for (int b = 1; b <= 2; b++) {\n        std::cout << a << b << " ";\n    }\n}\n```', ['11 12 21 22', '11 21 12 22', '12 12', '11 22'], 0, 'The inner loop runs completely before `a` changes.', gives('11 12 21 22', cpp`for (int a = 1; a <= 2; a++) {
    for (int b = 1; b <= 2; b++) {
        std::cout << a << b << " ";
    }
}`)),
    mc('How many stars does this show in all?\n```\nfor (int row = 1; row <= 3; row++) {\n    for (int i = 0; i < row; i++) {\n        std::cout << "*";\n    }\n}\n```', ['6', '9', '3', '4'], 0, '1 + 2 + 3.', gives('******', cpp`for (int row = 1; row <= 3; row++) {
    for (int i = 0; i < row; i++) {
        std::cout << "*";
    }
}`)),
    mc('Why does `b` start at `a + 1` when you make pairs?', ['So that each pair comes only once', 'Because 0 isn\'t allowed', 'To go backwards', 'It is faster to type'], 0, 'Otherwise you would get 1-2 and 2-1, and 1-1 as well.'),
    mc('What does `std::string(4, \'-\')` do in a drawing?', ['It makes a row of four dashes', 'It makes four rows', 'It draws a column', 'It subtracts 4'], 0, 'It saves an inner loop.', gives('----', cpp`std::cout << std::string(4, '-');`, ['string'])),
    mc('On a board counted from 0, which fields have an even `row + column`?', ['Those of one colour of a chessboard', 'The first row', 'The edge', 'All of them'], 0, 'Neighbours always have the other colour.'),
    mc('What happens if both loops use the same variable `i`, declared only once outside?', ['They disturb each other', 'It is faster', 'Nothing special', 'The program doesn\'t compile'], 0, 'Give each loop its own variable.'),
    qShort('How many pairs can 5 people make?', '10', '4 + 3 + 2 + 1.'),
  ],
})
