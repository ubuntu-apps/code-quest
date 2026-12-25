// Structs: Values that belong together. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, inMain, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const POINT = c`typedef struct {
    int x;
    int y;
} Point;`
const PRODUCT = c`typedef struct {
    double price;
    int count;
} Product;`
const TIME = c`typedef struct {
    int hour;
    int minute;
} Time;`

export default makeTopic({
  id: 'first_structs',
  title: 'Values that belong together',
  paragraphs: [
    'A point on a map has two numbers, x and y. A product has a price and a count. Until now you needed a separate variable for each. With a **struct** you put them together into one, and you make a new type for it:',
    fnExample(POINT, c`Point home = {3, 5};
printf("%d %d\n", home.x, home.y);
home.x = 10;
printf("%d %d\n", home.x, home.y);`),
    'The part above `main` only describes the type: a `Point` has two **members**, `x` and `y`. It makes no variable yet. Don\'t forget the `;` at the end, after the name.',
    'In `main`, `Point home` makes a variable of this type. The values in the curly brackets go to the members in order. With a dot you get to one of them: `home.x`. You can use it like any other `int`.',
    'Every variable has its own members. With `Point home` and `Point school` there are two different x values, `home.x` and `school.x`.',
    'The members can have different types. That is the big difference to an array:',
    fnExample(PRODUCT, c`Product milk = {1.25, 3};
printf("%.2f\n", milk.price * milk.count);`),
    'We write our own types with a capital letter, so you can tell them from variables. C doesn\'t need that, but it is easier to read.',
    'In other programs you will also see `struct Point { … };` without `typedef`. Then you have to write `struct Point home`, with the word `struct`, each time.',
  ],
  sandboxCode: fnProgram(POINT, c`Point player = {0, 0};
Point treasure = {4, 2};

player.x += 3;
player.y += 2;
printf("You are at (%d, %d)\n", player.x, player.y);
printf("%d steps to go\n", treasure.x - player.x + treasure.y - player.y);`),
  sandboxSnippets: [
    snippet('Two of them', fnProgram(TIME, c`Time start = {9, 30};
Time end = {11, 15};
int minutes = (end.hour - start.hour) * 60 + end.minute - start.minute;
printf("%d minutes\n", minutes);`)),
    snippet('Read the members', fnProgram(`// Type two numbers in the Input box\n${POINT}`, c`Point p = {0, 0};
scanf("%d %d", &p.x, &p.y);
printf("(%d, %d)\n", p.x, p.y);`)),
    snippet('Without typedef', fnProgram(c`struct Point {
    int x;
    int y;
};`, c`struct Point p = {1, 2};
printf("%d %d\n", p.x, p.y);`)),
    snippet('Wrong name', fnProgram(`// Shows an error: a Point has no z.\n${POINT}`, c`Point p = {1, 2};
printf("%d\n", p.z);`)),
  ],
  readMore: CPPREF('language/struct', 'cppreference: struct'),
  challenges: [
    inMain('easy', 'Show the members', {
      prompt: 'Show the hour and the minute of `lunch` in the form `12:45`.',
      above: TIME,
      given: c`Time lunch = {12, 45};`,
      add: c`printf("%d:%02d\n", lunch.hour, lunch.minute);`,
      hint: 'The members are `lunch.hour` and `lunch.minute`. With `%02d`, the minutes always have two digits.',
      shows: '12:45',
      again: { swap: [['{12, 45}', '{8, 5}']], shows: '8:05' },
    }),
    inMain('easy', 'Move the point', {
      prompt: 'Move the point 5 to the right (x) and 2 down (y gets smaller).',
      above: POINT,
      starter: c`Point p = {10, 10};

printf("%d %d\n", p.x, p.y);`,
      answer: c`Point p = {10, 10};
p.x += 5;
p.y -= 2;
printf("%d %d\n", p.x, p.y);`,
      hint: '`p.x += 5;` and the same with `-=` for `p.y`.',
      shows: '15 8',
      again: { swap: [['{10, 10}', '{0, 1}']], shows: '5 -1' },
    }),
    fnTask('easy', 'Your own type', {
      prompt: 'Make the type `Rectangle` with the two members `width` and `height`, both `int`. `main` already uses it.',
      starter: fnProgram('// Make the type here', c`Rectangle door = {90, 210};
printf("%d\n", door.width * door.height);`),
      answer: fnProgram(c`typedef struct {
    int width;
    int height;
} Rectangle;`, c`Rectangle door = {90, 210};
printf("%d\n", door.width * door.height);`),
      hint: 'Begin with `typedef struct {`, then the two members, each with a `;`, and close with `} Rectangle;`.',
      shows: '18900',
      again: { swap: [['{90, 210}', '{3, 4}']], shows: '12' },
      tests: [['Rectangle has width and height', JSON.stringify({ expr: '({ Rectangle r = {.width = 2, .height = 7}; r.width == 2 && r.height == 7; })' })]],
    }),
    inMain('medium', 'Which is cheaper?', {
      prompt: 'Show the price of the cheaper product with 2 decimals.',
      above: PRODUCT,
      given: c`Product tea = {3.40, 5};
Product coffee = {4.80, 2};`,
      add: c`if (tea.price < coffee.price) {
    printf("%.2f\n", tea.price);
} else {
    printf("%.2f\n", coffee.price);
}`,
      hint: 'Compare `tea.price` with `coffee.price`.',
      shows: '3.40',
      again: { swap: [['{4.80, 2}', '{1.95, 2}']], shows: '1.95' },
    }),
    inMain('medium', 'Read it in', {
      prompt: 'Read the two members of `p` from the input, and show them as `(3, -4)`. The input is `3 -4`.',
      above: POINT,
      given: c`Point p = {0, 0};`,
      add: c`scanf("%d %d", &p.x, &p.y);
printf("(%d, %d)\n", p.x, p.y);`,
      hint: 'Each member needs its own `&`: `&p.x` and `&p.y`.',
      input: '3 -4\n',
      shows: '(3, -4)',
      again: { input: '0 12\n', shows: '(0, 12)' },
    }),
    fnTask('medium', 'Two mistakes', {
      prompt: 'This has two mistakes: one in the type, and one in `main`. Fix them.',
      starter: fnProgram(c`typedef struct {
    int won;
    int lost;
} Team`, c`Team blue = {7, 3};
int games = won + lost;
printf("%d\n", games);`),
      answer: fnProgram(c`typedef struct {
    int won;
    int lost;
} Team;`, c`Team blue = {7, 3};
int games = blue.won + blue.lost;
printf("%d\n", games);`),
      hint: 'A type ends with a `;`. And `won` alone doesn\'t exist: whose is it?',
      shows: '10',
      again: { swap: [['{7, 3}', '{20, 1}']], shows: '21' },
    }),
    inMain('hard', 'How long did it take?', {
      prompt: 'Work out how long the film was, and show it in hours and minutes like this: `2 h 20 min`. The film ends on the same day.',
      above: TIME,
      given: c`Time start = {18, 45};
Time end = {21, 5};`,
      add: c`int minutes = (end.hour * 60 + end.minute) - (start.hour * 60 + start.minute);
printf("%d h %d min\n", minutes / 60, minutes % 60);`,
      hint: 'Turn both times into minutes first. Then the difference is easy. Use `/ 60` and `% 60` at the end.',
      shows: '2 h 20 min',
      again: { swap: [['{21, 5}', '{19, 0}']], shows: '0 h 15 min' },
    }),
    fnTask('hard', 'A type of three', {
      prompt: 'Make a type `Marks` with the members `maths`, `reading` and `sport`, all `double`. In `main`, make a variable `ann` with the marks 7.5, 9 and 6, and show the average with 2 decimals.',
      starter: fnProgram('// Make the type here', c`// Make ann, and show the average`),
      answer: fnProgram(c`typedef struct {
    double maths;
    double reading;
    double sport;
} Marks;`, c`Marks ann = {7.5, 9, 6};
printf("%.2f\n", (ann.maths + ann.reading + ann.sport) / 3);`),
      hint: 'You can write `double maths, reading, sport;` in one line. In `main`: `Marks ann = {7.5, 9, 6};`',
      shows: '7.50',
      tests: [
        ['Marks has the three members', JSON.stringify({ expr: '({ Marks m = {.maths = 1.5, .reading = 2, .sport = 3}; m.maths + m.reading + m.sport == 6.5; })' })],
        ['main uses the members', matches('ann\\s*\\.\\s*maths[\\s\\S]*ann\\s*\\.\\s*sport|ann\\s*\\.\\s*sport[\\s\\S]*ann\\s*\\.\\s*maths')],
      ],
    }),
    inMain('expert', 'Do they touch?', {
      prompt: 'Each block has a place (`x`) and a `width`. A block from 2 with the width 3 goes from 2 to 5. Show `crash` if the two blocks lie over each other, and `free` otherwise. When one ends exactly where the other begins, it is `free`.',
      above: c`typedef struct {
    int x;
    int width;
} Block;`,
      given: c`Block a = {2, 3};
Block b = {4, 6};`,
      add: c`if (a.x < b.x + b.width && b.x < a.x + a.width) {
    printf("crash\n");
} else {
    printf("free\n");
}`,
      hint: 'They lie over each other if each one begins before the other one ends.',
      shows: 'crash',
      again: [{ swap: [['{4, 6}', '{5, 6}']], shows: 'free' }, { swap: [['{4, 6}', '{0, 2}']], shows: 'free' }, { swap: [['{4, 6}', '{0, 50}']], shows: 'crash' }],
    }),
    inMain('expert', 'The robot and its battery', {
      prompt: 'The robot reads letters: `U`, `D`, `L` and `R` move it by one, and cost 1 battery. `C` charges the battery by 5, but never above 10. With an empty battery it can\'t move. At the end show x, y and the battery with spaces between them. The input is `R R U L C`.',
      above: c`typedef struct {
    int x, y;
    int battery;
} Robot;`,
      given: c`Robot robot = {0, 0, 3};
char letter = '?';`,
      add: c`while (scanf(" %c", &letter) == 1) {
    if (letter == 'C') {
        robot.battery += 5;
        if (robot.battery > 10) {
            robot.battery = 10;
        }
        continue;
    }
    if (robot.battery == 0) {
        continue;
    }
    switch (letter) {
        case 'U': robot.y++; break;
        case 'D': robot.y--; break;
        case 'L': robot.x--; break;
        case 'R': robot.x++; break;
    }
    robot.battery--;
}
printf("%d %d %d\n", robot.x, robot.y, robot.battery);`,
      hint: 'Take care of `C` first. For the other letters, check the battery before you move.',
      input: 'R R U L C\n',
      shows: '2 1 5',
      again: [{ input: 'C C\n', shows: '0 0 10' }, { input: 'D D L C L\n', shows: '-2 -2 4' }],
    }),
  ],
  questions: [
    mc('What is a struct?', ['Several values under one name', 'An array with names', 'A function', 'A kind of loop'], 0,
      'And they may have different types.'),
    mc('How do you get the member `age` of the variable `ann`?', ['ann.age', 'ann[age]', 'age.ann', 'ann(age)'], 0,
      'The variable, a dot, and the member.'),
    mc('What does `typedef struct { int x; int y; } Point;` make?', ['A new type', 'A variable', 'Two variables', 'An array'], 0,
      'A variable comes later, with `Point p;`.'),
    mc('What does this show?\n\n```\nPoint a = {1, 2};\nPoint b = {3, 4};\na.x = b.y;\nprintf("%d %d\\n", a.x, a.y);\n```', ['4 2', '3 4', '1 4', '4 4'], 0,
      'Only the x of `a` changes.', fnGives('4 2', POINT, c`Point a = {1, 2};
Point b = {3, 4};
a.x = b.y;
printf("%d %d\n", a.x, a.y);`)),
    mc('What is often forgotten at the end of the type?', ['The ;', 'The }', 'return', 'A comma'], 0,
      '`} Point;`', fnFails("expected ';'", c`typedef struct {
    int x;
} Point`, 'printf("x\\n");')),
    mc('When is a struct better than an array?', ['When the values are of different kinds', 'When there are 1000 values', 'When you need a loop', 'Never'], 0,
      'Such as a price and a count.'),
    mc('How do you read a number into `p.x`?', ['scanf("%d", &p.x);', 'scanf("%d", p.x);', 'scanf("%d", &p);', 'scanf("%d", p.&x);'], 0,
      'The address of that one member.'),
    mc('What happens when you write `p.size`, but the type has no such member?', ['An error', 'It gives 0', 'The member is made', 'It gives the size of p'], 0,
      'All members are fixed in the type.', fnFails('no member named', POINT, c`Point p = {1, 2};
printf("%d\n", p.size);`)),
    qShort('`Point p = {6, 7};` The type has first `x`, then `y`. What is `p.y`?', '7', 'The values go in order.', fnGives('7', POINT, c`Point p = {6, 7};
printf("%d\n", p.y);`)),
  ],
})
