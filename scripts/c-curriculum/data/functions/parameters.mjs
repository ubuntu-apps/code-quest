// Functions: Parameters. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'parameters',
  title: 'Parameters',
  paragraphs: [
    'A function that always does the same is not very flexible. With **parameters**, you give it values to work with.',
    fnExample(c`void draw_line(int width) {
    for (int i = 0; i < width; i++) {
        printf("-");
    }
    printf("\n");
}`, c`draw_line(5);
draw_line(12);`),
    'A parameter is a variable between the round brackets, with its type. It gets its value from the call: in `draw_line(5)`, `width` is 5. The value you give is called an **argument**.',
    'For more parameters, put commas between them. Each needs its own type, so write `int a, int b`, not `int a, b`.',
    fnExample(c`void show_price(double price, int count) {
    printf("%d for %.2f\n", count, price * count);
}`, 'show_price(2.50, 4);'),
    'The order counts: the first argument goes to the first parameter, and so on. You must give exactly as many as there are parameters, or you get an error.',
    'An argument can be any value of the right kind: a number, a variable or a calculation. `draw_line(n * 2)` works out `n * 2` first. The variable doesn\'t need to have the same name as the parameter.',
    'Watch the types. When a parameter is an `int`, a `double` such as 2.9 loses its decimals on the way in and becomes 2.',
  ],
  sandboxCode: fnProgram(c`void draw_line(char sign, int width) {
    for (int i = 0; i < width; i++) {
        printf("%c", sign);
    }
    printf("\n");
}`, c`draw_line('=', 20);
printf("Total: 42\n");
draw_line('-', 20);`),
  sandboxSnippets: [
    snippet('One parameter', fnProgram(c`void show_square(int n) {
    printf("%d times %d is %d\n", n, n, n * n);
}`, c`for (int i = 1; i <= 5; i++) {
    show_square(i);
}`)),
    snippet('The order counts', fnProgram(c`void take_away(int a, int b) {
    printf("%d\n", a - b);
}`, c`take_away(10, 3);
take_away(3, 10);`)),
    snippet('Losing decimals', fnProgram(c`void show_whole(int n) {
    printf("%d\n", n);
}`, c`double x = 2.9;
show_whole(x);`)),
    snippet('Too few', fnProgram(c`void add(int a, int b) {
    printf("%d\n", a + b);
}`, c`// Shows an error: add needs two values.
add(5);`)),
  ],
  readMore: CPPREF('language/function_definition', 'cppreference: function definitions'),
  challenges: [
    fnTask('easy', 'Show the double', {
      prompt: 'Write a function `show_double` with one whole number as its parameter. It shows twice that number.',
      write: c`void show_double(int n) {
    printf("%d\n", n * 2);
}`,
      main: 'show_double(21);',
      hint: '`void show_double(int n)`, and show `n * 2`.',
      shows: '42',
      again: { swap: [['show_double(21)', 'show_double(-4)']], shows: '-8' },
    }),
    fnTask('easy', 'How old?', {
      prompt: 'Write a function `show_age` that takes an age and shows it like `You are 12 years old`.',
      write: c`void show_age(int age) {
    printf("You are %d years old\n", age);
}`,
      main: 'show_age(12);',
      hint: 'Use the parameter in the `printf` with `%d`.',
      shows: 'You are 12 years old',
      again: { swap: [['show_age(12)', 'show_age(99)']], shows: 'You are 99 years old' },
    }),
    fnTask('easy', 'Two numbers', {
      prompt: 'Write a function `show_sum` that takes two whole numbers and shows their sum.',
      write: c`void show_sum(int a, int b) {
    printf("%d\n", a + b);
}`,
      main: c`show_sum(3, 4);
show_sum(10, -2);`,
      hint: 'Each parameter needs its type: `int a, int b`.',
      shows: '7\n8',
      again: { swap: [['show_sum(3, 4)', 'show_sum(50, 60)']], shows: '110\n8' },
    }),
    fnTask('medium', 'Stars', {
      prompt: 'Write a function `stars` that takes a number and shows that many `*` signs, followed by a new line.',
      write: c`void stars(int count) {
    for (int i = 0; i < count; i++) {
        printf("*");
    }
    printf("\n");
}`,
      main: c`stars(3);
stars(7);`,
      hint: 'Use a loop up to the parameter, and show the `\\n` after it.',
      shows: '***\n*******',
      again: { swap: [['stars(7)', 'stars(1)']], shows: '***\n*' },
    }),
    fnTask('medium', 'A price with tax', {
      prompt: 'Write a function `show_total` that takes a price (`double`) and a tax percentage (`int`). It shows the price with tax, with 2 decimals. 50 with 10 percent gives `55.00`.',
      write: c`void show_total(double price, int percent) {
    printf("%.2f\n", price + price * percent / 100);
}`,
      main: 'show_total(50, 10);',
      hint: 'The tax is `price * percent / 100`. It is a `double`, because `price` is one.',
      shows: '55.00',
      again: { swap: [['show_total(50, 10)', 'show_total(19.50, 20)']], shows: '23.40' },
    }),
    fnTask('medium', 'In the wrong order', {
      prompt: 'This shows `M scored 10 of 9`. The call gives the values in the wrong order. Fix the call, so it shows `M scored 9 of 10`.',
      starter: fnProgram(c`void show_score(char player, int points, int most) {
    printf("%c scored %d of %d\n", player, points, most);
}`, c`int points = 9;
show_score('M', 10, points);`),
      answer: fnProgram(c`void show_score(char player, int points, int most) {
    printf("%c scored %d of %d\n", player, points, most);
}`, c`int points = 9;
show_score('M', points, 10);`),
      hint: 'The arguments go to the parameters in order: the player, the points, the most you can get.',
      shows: 'M scored 9 of 10',
      again: { swap: [['points = 9', 'points = 4']], shows: 'M scored 4 of 10' },
    }),
    fnTask('hard', 'A row in the middle', {
      prompt: 'Write a function `show_row` that takes a number of spaces and a number of stars. It shows the spaces, then the stars, then a new line. `main` uses it to draw a pyramid.',
      write: c`void show_row(int spaces, int stars) {
    for (int i = 0; i < spaces; i++) {
        printf(" ");
    }
    for (int i = 0; i < stars; i++) {
        printf("*");
    }
    printf("\n");
}`,
      main: c`int height = 3;
for (int row = 1; row <= height; row++) {
    show_row(height - row, 2 * row - 1);
}`,
      hint: 'You need two loops, one after the other.',
      shows: '  *\n ***\n*****',
      again: { swap: [['height = 3', 'height = 2']], shows: ' *\n***' },
    }),
    fnTask('hard', 'One function for all', {
      prompt: 'These three functions are nearly the same. Replace them with one function `show_table` that takes the number `n` as its parameter. `main` calls it with 2, 3 and 5.',
      starter: fnProgram(c`void show_table_2(void) {
    for (int i = 1; i <= 3; i++) {
        printf("%d ", i * 2);
    }
    printf("\n");
}

void show_table_3(void) {
    for (int i = 1; i <= 3; i++) {
        printf("%d ", i * 3);
    }
    printf("\n");
}

void show_table_5(void) {
    for (int i = 1; i <= 3; i++) {
        printf("%d ", i * 5);
    }
    printf("\n");
}`, c`show_table_2();
show_table_3();
show_table_5();`),
      answer: fnProgram(c`void show_table(int n) {
    for (int i = 1; i <= 3; i++) {
        printf("%d ", i * n);
    }
    printf("\n");
}`, c`show_table(2);
show_table(3);
show_table(5);`),
      hint: 'Only the number after `i *` differs. Make that the parameter.',
      shows: '2 4 6\n3 6 9\n5 10 15',
      again: { swap: [['show_table(5)', 'show_table(7)']], shows: '2 4 6\n3 6 9\n7 14 21' },
      tests: [['Has one table function', matches('^(?![\\s\\S]*show_table_)[\\s\\S]*show_table\\s*\\(\\s*int')]],
    }),
    fnTask('expert', 'Time on a clock', {
      prompt: 'Write a function `show_time` that takes a number of minutes after midnight and shows the time as `7:05`. After 24 hours it starts again at `0:00`.',
      write: c`void show_time(int minutes) {
    minutes = minutes % 1440;
    printf("%d:%02d\n", minutes / 60, minutes % 60);
}`,
      main: 'show_time(425);',
      hint: 'A day has 1440 minutes, so start with `minutes % 1440`. Then divide by 60, and show the rest with `%02d`.',
      shows: '7:05',
      again: [{ swap: [['show_time(425)', 'show_time(1440)']], shows: '0:00' }, { swap: [['show_time(425)', 'show_time(1530)']], shows: '1:30' }],
    }),
    fnTask('expert', 'A box of any size', {
      prompt: 'Write a function `box` that takes a width, a height and a character. It shows the edge of a box with that character, and spaces inside.',
      write: c`void box(int width, int height, char sign) {
    for (int row = 1; row <= height; row++) {
        for (int col = 1; col <= width; col++) {
            if (row == 1 || row == height || col == 1 || col == width) {
                printf("%c", sign);
            } else {
                printf(" ");
            }
        }
        printf("\n");
    }
}`,
      main: "box(5, 3, '#');",
      hint: 'Two loops, one inside the other. Show the sign in the first and last row and column.',
      shows: '#####\n#   #\n#####',
      again: { swap: [["box(5, 3, '#')", "box(4, 4, 'o')"]], shows: 'oooo\no  o\no  o\noooo' },
    }),
  ],
  questions: [
    mc('In `draw_line(8);`, what is 8 called?', ['An argument', 'A parameter', 'A body', 'A type'], 0,
      'The parameter is the variable in the function that gets this value.'),
    mc('Which first line is right for a function with two whole numbers?', ['void add(int a, int b)', 'void add(int a, b)', 'void add(a, b)', 'void add(int a; int b)'], 0,
      'Each parameter needs its own type, and a comma goes between them.', fnGives('3', c`void add(int a, int b) {
    printf("%d\n", a + b);
}`, 'add(1, 2);')),
    mc('What does `show(7, 2);` show?\n\n```\nvoid show(int a, int b) {\n    printf("%d\\n", a - b);\n}\n```', ['5', '-5', '9', '72'], 0,
      '`a` is 7 and `b` is 2.', fnGives('5', c`void show(int a, int b) {
    printf("%d\n", a - b);
}`, 'show(7, 2);')),
    mc('A function has two parameters, and you call it with one value. What happens?', ['You get an error', 'The second becomes 0', 'The value is used twice', 'The function is skipped'], 0,
      'You must give exactly as many as there are parameters.', fnFails('too few arguments', c`void show(int a, int b) {
    printf("%d\n", a - b);
}`, 'show(7);')),
    mc('What does `show(3.8);` show when the parameter is `int n`?', ['3', '4', '3.8', 'An error'], 0,
      'A whole number has no place for decimals, so they are cut off.', fnGives('3', c`void show(int n) {
    printf("%d\n", n);
}`, c`double x = 3.8;
show(x);`)),
    mc('Must the variable in the call have the same name as the parameter?', ['No, only the value is passed', 'Yes, always', 'Only for int', 'Only with two parameters'], 0,
      'The parameter is a variable of its own.', fnGives('5', c`void show(int n) {
    printf("%d\n", n);
}`, c`int apples = 5;
show(apples);`)),
    mc('What does `show(2 + 3 * 2);` pass on?', ['8', '10', '2', 'The text 2 + 3 * 2'], 0,
      'The calculation is worked out before the call.', fnGives('8', c`void show(int n) {
    printf("%d\n", n);
}`, 'show(2 + 3 * 2);')),
    mc('How does C decide which argument goes to which parameter?', ['By their order', 'By their names', 'By their size', 'By their types only'], 0,
      'The first goes to the first, the second to the second.'),
    qShort('What does `twice(4);` show, if `twice` has the parameter `int n` and shows `n * 2`?', '8', '`n` is 4.', fnGives('8', c`void twice(int n) {
    printf("%d\n", n * 2);
}`, 'twice(4);')),
  ],
})
