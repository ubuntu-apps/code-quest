// Capstone: A small spreadsheet. Lesson, Try-it snippets, challenges and quiz.
import { c, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const H = ['stdlib.h', 'string.h', 'stdbool.h']
const TYPES = c`enum { ROWS = 5, COLUMNS = 4, SIZE = 20 };

typedef struct {
    char cells[ROWS][COLUMNS][SIZE]; // what was typed in
} Sheet;`
const isFormula = c`bool is_formula(const char text[]) {
    return text[0] == '=';
}`
const cellName = c`void cell_name(int row, int column, char name[]) {
    name[0] = 'A' + column;
    name[1] = '1' + row;
    name[2] = '\0';
}`
const setCell = c`bool set_cell(Sheet *s, int row, int column, const char text[]) {
    if (row < 0 || row >= ROWS || column < 0 || column >= COLUMNS) {
        return false;
    }
    if (strlen(text) >= SIZE) {
        return false;
    }
    strcpy(s->cells[row][column], text);
    return true;
}`
const readPlace = c`bool read_place(const char text[], int *row, int *column) {
    if (text[0] < 'A' || text[0] >= 'A' + COLUMNS) {
        return false;
    }
    if (text[1] < '1' || text[1] >= '1' + ROWS) {
        return false;
    }
    *column = text[0] - 'A';
    *row = text[1] - '1';
    return true;
}`
const readNumber = c`bool read_number(const char text[], double *number) {
    char *end;
    double value = strtod(text, &end);
    if (end == text || *end != '\0') {
        return false;
    }
    *number = value;
    return true;
}`
const showSheet = c`void show_sheet(const Sheet *s) {
    printf(" ");
    for (int column = 0; column < COLUMNS; column++) {
        printf("%8c", 'A' + column);
    }
    printf("\n");
    for (int row = 0; row < ROWS; row++) {
        printf("%d", row + 1);
        for (int column = 0; column < COLUMNS; column++) {
            printf("%8s", s->cells[row][column]);
        }
        printf("\n");
    }
}`
const simpleValue = c`// For now: only the number in the cell, or 0.
double cell_value(const Sheet *s, int row, int column) {
    return strtod(s->cells[row][column], NULL);
}`
const prototype = c`double cell_value(const Sheet *s, int row, int column);`
const readPart = c`double read_part(const Sheet *s, const char **at) {
    int row, column;
    if (read_place(*at, &row, &column)) {
        *at += 2;
        return cell_value(s, row, column);
    }
    char *end;
    double value = strtod(*at, &end);
    *at = end;
    return value;
}`
const readSum = c`double read_product(const Sheet *s, const char **at) {
    double value = read_part(s, at);
    while (**at == '*') {
        (*at)++;
        value *= read_part(s, at);
    }
    return value;
}

double read_sum(const Sheet *s, const char **at) {
    double value = read_product(s, at);
    while (**at == '+' || **at == '-') {
        char sign = **at;
        (*at)++;
        double next = read_product(s, at);
        value += sign == '+' ? next : -next;
    }
    return value;
}`
const cellValue = c`double cell_value(const Sheet *s, int row, int column) {
    const char *text = s->cells[row][column];
    if (is_formula(text)) {
        const char *at = text + 1;
        return read_sum(s, &at);
    }
    double number = 0;
    read_number(text, &number);
    return number;
}`
const showValues = c`void show_values(const Sheet *s) {
    for (int row = 0; row < ROWS; row++) {
        for (int column = 0; column < COLUMNS; column++) {
            const char *text = s->cells[row][column];
            double number;
            if (is_formula(text) || read_number(text, &number)) {
                printf("%8g", cell_value(s, row, column));
            } else {
                printf("%8s", text);
            }
        }
        printf("\n");
    }
}`
const hasCircle = c`static bool visit(const Sheet *s, int row, int column, bool open[ROWS][COLUMNS]) {
    const char *text = s->cells[row][column];
    if (open[row][column]) {
        return true;
    }
    if (!is_formula(text)) {
        return false;
    }
    open[row][column] = true;
    for (int i = 1; text[i] != '\0'; i++) {
        int next_row, next_column;
        if (read_place(text + i, &next_row, &next_column) && visit(s, next_row, next_column, open)) {
            return true;
        }
    }
    open[row][column] = false;
    return false;
}

bool has_circle(const Sheet *s, int row, int column) {
    bool open[ROWS][COLUMNS] = {0};
    return visit(s, row, column, open);
}`
const join = (...parts) => parts.join('\n\n')
const ALL = join(TYPES, prototype, isFormula, setCell, readPlace, readNumber, readPart, readSum, cellValue, showValues)
const SHOP = c`Sheet s = {{
    {"Tea", "2.5", "4", "=B1*C1"},
    {"Cake", "3", "2", "=B2*C2"},
    {"Total", "", "", "=D1+D2"},
}};`
/** A formula and what is left of it: a test for the reading functions. B2 is 4, C1 is 1.5. */
const reads = (fn, text, value, rest) => [`${text || 'An empty text'} gives ${value}${rest ? `, and leaves ${rest}` : ''}`, isTrue(`({ Sheet k = {{{"", "", "1.5"}, {"", "4"}}}; const char *p = "${text}"; double v = ${fn}(&k, &p); __builtin_fabs(v - (${value})) < 0.0001 && strcmp(p, "${rest}") == 0; })`)]
const cells = (rows) => `Sheet k = {{${rows}}}`

export default makeTopic({
  id: 'capstone_sheet',
  title: 'A small spreadsheet',
  paragraphs: [
    'A spreadsheet such as Excel is one of the most useful programs there are. In this project, you build a small one. It has 4 columns, `A` to `D`, and 5 rows, `1` to `5`:',
    '```text\n        A       B       C       D\n1     Tea     2.5       4  =B1*C1\n2    Cake       3       2  =B2*C2\n3   Total                  =D1+D2\n```',
    'In a cell there is a number, a text or a **formula**, which begins with `=`. A formula works with numbers and with other cells. So `D1` is 10, `D2` is 6, and `D3` is 16. When the price of the tea changes, everything else changes with it.',
    `What does the program have to remember? Only what was typed in, as text. The results are worked out from it, again and again:\n\n\`\`\`\n${TYPES}\n\`\`\``,
    'The hard part is to read a formula. The trick is a pointer that **walks** through the text. Each function reads its own piece, moves the pointer behind it, and leaves the rest to the others:\n\n```text\nread_sum       products with + and -\nread_product   parts with *\nread_part      a number or a cell\n```',
    'So `*` comes before `+`, without any extra rule: `read_sum` only sees finished products. Real compilers read your C code in the same way.',
    'To move the pointer of its caller, a function needs the **address** of the pointer: `const char **at`. Then `*at` is the pointer, and `**at` is the character it points to. You know this from `strtod`, which also tells you with `&end` where it stopped.',
    'The most beautiful part comes at the end. To know the value of a cell, you read its formula, and for that you need the values of other cells. The functions call each other in a circle, and it still works.',
  ],
  sandboxCode: fnProgram(ALL, c`${SHOP}
show_values(&s);
printf("\n");
set_cell(&s, 0, 1, "3.5"); // tea is more expensive now
show_values(&s);`, H),
  sandboxSnippets: [
    snippet('A walking pointer', fnProgram(c`int read_digits(const char **at) {
    int number = 0;
    while (**at >= '0' && **at <= '9') {
        number = number * 10 + (**at - '0');
        (*at)++;
    }
    return number;
}`, c`const char *text = "120+35";
int first = read_digits(&text);
printf("%d, and left is %s\n", first, text);`)),
    snippet('First times, then plus', fnProgram(ALL, c`Sheet s = {{{"10"}}};
set_cell(&s, 0, 1, "=A1+2*3");
set_cell(&s, 0, 2, "=2*3+A1");
set_cell(&s, 0, 3, "=B1-C1");
show_values(&s);`, H)),
  ],
  challenges: [
    fnTask('easy', 'Is it a formula?', {
      prompt: 'Write `is_formula`. It tells whether a text is a formula: then it begins with `=`.',
      headers: ['stdbool.h'],
      write: isFormula,
      main: c`const char *text = "=A1+B1";
printf("%s\n", is_formula(text) ? "a formula" : "something else");`,
      hint: 'Only the first character counts. In an empty text, that is the end mark, so you needn\'t check anything else.',
      shows: 'a formula',
      again: { swap: [['"=A1+B1"', '"12.5"']], shows: 'something else' },
      calls: [['is_formula("")', false], ['is_formula("a=b")', false], ['is_formula("=")', true]],
    }),
    fnTask('easy', 'The name of a cell', {
      prompt: 'Inside the program, rows and columns begin with 0. For people, the first cell is `A1`. Write `cell_name`, which writes the name of a cell into `name`: row 2 and column 1 is `B3`.',
      headers: ['string.h'],
      write: cellName,
      main: c`char name[3] = "";
cell_name(2, 1, name);
printf("%s\n", name);`,
      hint: 'You can count with characters: `\'A\' + column` is the letter, and `\'1\' + row` the digit. Don\'t forget the end mark.',
      shows: 'B3',
      again: { swap: [['cell_name(2, 1', 'cell_name(4, 3']], shows: 'D5' },
      tests: [['Writes the end mark', isTrue('({ char all[5] = "####"; cell_name(0, 0, all); strcmp(all, "A1") == 0 && all[3] == \'#\'; })')]],
    }),
    fnTask('easy', 'Into the cell', {
      prompt: 'Write `set_cell`. It copies a text into a cell. If there is no such cell, or if the text doesn\'t fit into `SIZE` places, change nothing and return `false`.',
      headers: H,
      above: TYPES,
      write: setCell,
      main: c`Sheet s = {0};
printf("%d ", set_cell(&s, 1, 2, "=A1*2"));
printf("%d ", set_cell(&s, 5, 0, "7"));
printf("%s\n", s.cells[1][2]);`,
      hint: 'Check the row, the column and `strlen(text) >= SIZE` first. Each cell is an array of characters, so copy with `strcpy(s->cells[row][column], text)`.',
      shows: '1 0 =A1*2',
      again: { swap: [['"=A1*2"', '"Total"']], shows: '1 0 Total' },
      tests: [
        ['Outside of the sheet', isTrue('({ Sheet k = {0}; !set_cell(&k, 0, 4, "x") && !set_cell(&k, -1, 0, "x") && !set_cell(&k, 0, -1, "x") && set_cell(&k, 4, 3, "x"); })')],
        ['19 characters fit, 20 don\'t', isTrue('({ Sheet k = {0}; set_cell(&k, 0, 0, "1234567890123456789") && !set_cell(&k, 0, 0, "12345678901234567890") && strlen(k.cells[0][0]) == 19; })')],
      ],
    }),
    fnTask('medium', 'From name to place', {
      prompt: 'Now the other way round. Write `read_place`. If the text **begins** with the name of a cell, such as `B3`, store the row and the column, and return `true`. What comes after it doesn\'t matter, because in a formula, a lot can follow. Otherwise return `false`, and store nothing.',
      headers: ['stdbool.h'],
      above: TYPES,
      write: readPlace,
      main: c`int row = -1, column = -1;
const char *text = "B3+C1";
if (read_place(text, &row, &column)) {
    printf("row %d, column %d\n", row, column);
} else {
    printf("no cell\n");
}`,
      hint: '`text[0] - \'A\'` is the column, and `text[1] - \'1\'` the row. First check whether both are in the sheet. Look at `text[1]` only when `text[0]` is good, because an empty text has no second character.',
      shows: 'row 2, column 1',
      again: [{ swap: [['"B3+C1"', '"D5"']], shows: 'row 4, column 3' }, { swap: [['"B3+C1"', '"E1"']], shows: 'no cell' }],
      tests: [
        ['Knows what is no cell', isTrue('({ int r = 9, q = 9; const char *no[] = {"", "A", "A0", "A6", "a1", "12", "@1"}; int good = 1; for (int i = 0; i < 7; i++) good = good && !read_place(no[i], &r, &q); good && r == 9 && q == 9; })')],
      ],
    }),
    fnTask('medium', 'Really a number?', {
      prompt: 'Write `read_number`. If the **whole** text is a number, store it, and return `true`. For `4 cups`, `Tea` or an empty text, store nothing and return `false`.',
      headers: H,
      write: readNumber,
      main: c`double number = -1;
const char *text = "2.5";
bool good = read_number(text, &number);
printf("%d %g\n", good, number);`,
      hint: '`strtod(text, &end)` reads as far as it can. If `end` is still at the beginning, there was no number. And if `*end` isn\'t the end mark, something else follows.',
      shows: '1 2.5',
      again: [{ swap: [['"2.5"', '"4 cups"']], shows: '0 -1' }, { swap: [['"2.5"', '"-12"']], shows: '1 -12' }, { swap: [['"2.5"', '""']], shows: '0 -1' }],
      tests: [['Text is no number', isTrue('({ double d = 8; !read_number("Tea", &d) && !read_number("=2", &d) && d == 8 && read_number("0", &d) && d == 0; })')]],
    }),
    fnTask('medium', 'Show the sheet', {
      prompt: 'Write `show_sheet`. It shows what was typed in. In the first line, there is one space, and then the letters of the columns. Each row begins with its number. Every letter and every cell takes up 8 places, on the right side.',
      above: TYPES,
      write: showSheet,
      main: `${SHOP}\nshow_sheet(&s);`,
      hint: '`%8c` and `%8s` fill up with spaces on the left. The letter is `\'A\' + column`, and the number of the row is `row + 1`.',
      shows: '        A       B       C       D\n1     Tea     2.5       4  =B1*C1\n2    Cake       3       2  =B2*C2\n3   Total                  =D1+D2\n4\n5',
      again: { swap: [['"Cake"', '"Milk"'], ['"=D1+D2"', '"16"']], shows: '        A       B       C       D\n1     Tea     2.5       4  =B1*C1\n2    Milk       3       2  =B2*C2\n3   Total                      16\n4\n5' },
    }),
    fnTask('hard', 'One part of a formula', {
      prompt: 'Write `read_part`. At `*at` there is either the name of a cell or a number. Return its value, and move `*at` behind it. For the value of a cell, there is `cell_value`, which can only do simple numbers for now.',
      headers: H,
      above: join(TYPES, readPlace, simpleValue),
      write: readPart,
      main: c`Sheet s = {{{"7", "2.5"}}};
const char *at = "B1+30";
double value = read_part(&s, &at);
printf("%g, and left is %s\n", value, at);`,
      hint: 'First try `read_place(*at, &row, &column)`. A name has two characters: `*at += 2`. Otherwise use `strtod(*at, &end)`, and then `*at = end`.',
      shows: '2.5, and left is +30',
      again: [{ swap: [['"B1+30"', '"30*A1"']], shows: '30, and left is *A1' }, { swap: [['"B1+30"', '"A1"']], shows: '7, and left is' }],
      tests: [reads('read_part', 'B2-1', 4, '-1'), reads('read_part', '-2.5', -2.5, ''), reads('read_part', 'A5*2', 0, '*2')],
    }),
    fnTask('hard', 'Times before plus', {
      prompt: 'Write two functions. `read_product` reads one or more parts with `*` between them, and returns the product. `read_sum` reads one or more **products** with `+` or `-` between them. Both move `*at` behind what they have read.',
      headers: H,
      above: join(TYPES, readPlace, simpleValue, readPart),
      write: readSum,
      main: c`Sheet s = {{{"7", "2.5"}}};
const char *at = "A1+B1*2-1";
printf("%g\n", read_sum(&s, &at));`,
      hint: '`read_product` begins with one `read_part`. While `**at` is a `*`, go one further with `(*at)++`, read the next part, and multiply. `read_sum` works the same way, but it calls `read_product`. Remember the sign before you go on.',
      shows: '11',
      again: [{ swap: [['"A1+B1*2-1"', '"2*3+4*5"']], shows: '26' }, { swap: [['"A1+B1*2-1"', '"20-5-A1"']], shows: '8' }],
      tests: [reads('read_product', '2*B2*C1+1', 12, '+1'), reads('read_sum', 'C1', 1.5, ''), reads('read_sum', '1-2*3', -5, ''), reads('read_sum', '10-B2+1', 7, '')],
    }),
    fnTask('expert', 'The sheet comes alive', {
      prompt: 'Now write the real `cell_value`. The value of a formula is what `read_sum` reads after the `=`. The value of a number is the number, and a text or an empty cell counts as 0. Because `read_part` calls `cell_value` too, formulas can use other formulas, as deep as you like.',
      headers: H,
      above: join(TYPES, prototype, isFormula, readPlace, readNumber, readPart, readSum, showValues),
      write: cellValue,
      main: `${SHOP}\nshow_values(&s);`,
      hint: 'For a formula, you need a pointer that can walk: `const char *at = text + 1;`, and then `read_sum(s, &at)`. For everything else, begin with `double number = 0;`, and let `read_number` change it if it can.',
      shows: '     Tea     2.5       4      10\n    Cake       3       2       6\n   Total                      16',
      again: { swap: [['"Tea", "2.5"', '"Tea", "3.5"'], ['"=D1+D2"', '"=D1+D2-2*A1"']], shows: '     Tea     3.5       4      14\n    Cake       3       2       6\n   Total                      20' },
      tests: [
        ['Formulas of formulas', isTrue(`({ ${cells('{"2", "=A1*A1", "=B1*B1", "=C1*C1"}, {"=D1-C1"}')}; cell_value(&k, 1, 0) == 240 && cell_value(&k, 0, 0) == 2; })`)],
        ['Text and empty cells are 0', isTrue(`({ ${cells('{"Tea", "", "=A1+B1+3", "3 cups"}')}; cell_value(&k, 0, 0) == 0 && cell_value(&k, 0, 1) == 0 && cell_value(&k, 0, 2) == 3 && cell_value(&k, 0, 3) == 0; })`)],
      ],
    }),
    fnTask('expert', 'Going round in circles', {
      prompt: 'What if `A1` is `=B1`, and `B1` is `=A1`? Then `cell_value` would run for ever. Write `has_circle`, which finds that out before: it returns `true` if working out this cell would lead to a cell that needs **itself**, directly or by way of others.\n\nCareful: that two formulas use the same cell isn\'t a circle yet.',
      headers: ['stdbool.h'],
      above: join(TYPES, isFormula, readPlace),
      write: hasCircle,
      main: c`Sheet s = {{{"=B1+1", "=C1*2", "=A1"}, {"=C2+C2", "5", "=B2"}}};
printf("A1: %s\n", has_circle(&s, 0, 0) ? "circle!" : "fine");
printf("A2: %s\n", has_circle(&s, 1, 0) ? "circle!" : "fine");`,
      hint: 'Write a second function that calls itself. It gets a grid of `bool` that marks the cells it is working on right now. If it comes to a marked cell, that is a circle. Otherwise it marks the cell, visits every cell in the formula (`read_place(text + i, …)` for each `i`), and takes the mark away at the end.',
      shows: 'A1: circle!\nA2: fine',
      again: { swap: [['"=A1"}', '"3"}'], ['"=B2"', '"=A2"']], shows: 'A1: fine\nA2: circle!' },
      tests: [
        ['A cell that uses itself', isTrue(`({ ${cells('{"=A1"}, {"", "", "", "=1+D2*2"}')}; has_circle(&k, 0, 0) && has_circle(&k, 1, 3); })`)],
        ['On the way to a circle', isTrue(`({ ${cells('{"=2+B1", "=C1", "=B1"}')}; has_circle(&k, 0, 0); })`)],
        ['Text is never a circle', isTrue(`({ ${cells('{"A1", "", "=A1+B1"}')}; !has_circle(&k, 0, 0) && !has_circle(&k, 0, 1) && !has_circle(&k, 0, 2); })`)],
      ],
    }),
  ],
  questions: [
    mc('What does the sheet store?', ['What was typed in', 'All the results', 'Only numbers', 'The picture on the screen'], 0,
      'The results can always be worked out from it.'),
    mc('Which cell is in row 0 and column 2?', ['`C1`', '`A3`', '`B2`', '`C0`'], 0,
      'Column 2 is the third letter, and row 0 is the first row.', fnGives('C1', cellName, c`char name[3];
cell_name(0, 2, name);
printf("%s\n", name);`)),
    mc('Why does `read_sum` call `read_product`, and not `read_part`?', ['So that `*` comes before `+`', 'Because it is shorter', 'So that `+` comes before `*`', 'It makes no difference'], 0,
      'It only adds up products that are already finished.'),
    mc('`at` is a `const char **`. What is `**at`?', ['The character the pointer points to', 'The address of the pointer', 'The whole text', 'A number times a number'], 0,
      '`*at` is the pointer, and with one more `*` you get to its character.'),
    mc('Why does `read_part` need the address of the pointer?', ['So that it can move the pointer of its caller', 'To save memory', 'Because the text is constant', 'Because of `strtod`'], 0,
      'With a copy of the pointer, the caller would never get any further.'),
    mc('How do you see that `strtod(text, &end)` found no number?', ['`end == text`', '`end == NULL`', 'The program stops', '`*end == 0`'], 0,
      'It has not moved on at all.', fnGives('1', '', c`const char *text = "Tea";
char *end;
strtod(text, &end);
printf("%d\n", end == text);`, ['stdlib.h'])),
    mc('Why is there a prototype for `cell_value` at the top?', ['`read_part` calls it, but it is written further down', 'All functions need one', 'It makes the program faster', 'Because of the formulas in the text'], 0,
      'The functions call each other in a circle, so one of them must be announced.'),
    mc('What happens with `=B1` in `A1` and `=A1` in `B1`, if nobody checks for it?', ['The functions call each other without end, until the program stops with an error', 'Both cells are 0', 'Both cells are 1', 'The compiler shows an error'], 0,
      'That is why `has_circle` is needed.'),
    qShort('`A1` is `3`, and `B1` is `=2+A1*4`. What is the value of `B1`?', '14', 'First 3 times 4, and then plus 2.', fnGives('14', ALL, c`Sheet s = {{{"3", "=2+A1*4"}}};
printf("%g\n", cell_value(&s, 0, 1));`, H)),
  ],
})
