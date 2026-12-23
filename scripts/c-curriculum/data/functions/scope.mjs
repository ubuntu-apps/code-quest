// Functions: Where variables live. Lesson, Try-it snippets, challenges and quiz.
import { CPPREF, c, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'scope',
  title: 'Where variables live',
  paragraphs: [
    'A variable exists only inside the curly brackets where you made it. The part of the program where you can use it is called its **scope**. Such variables are **local**.',
    fnExample(c`int double_it(int n) {
    int result = n * 2;
    return result;
}`, c`int result = 100;
printf("%d\n", double_it(4));
printf("%d\n", result);`),
    'There are two variables called `result` here: one in `double_it` and one in `main`. They have nothing to do with each other. Changing one doesn\'t touch the other. That is good news, because you never have to worry about names in other functions.',
    'So how do values travel? **In** through the parameters, and **out** through `return`. If a function needs a value, give it a parameter.',
    'A variable that is made outside all functions is **global**. Every function below it can read and change it.',
    fnExample(c`int score = 0;

void add_points(int points) {
    score += points;
}`, c`add_points(10);
add_points(5);
printf("%d\n", score);`),
    'Globals look easy, but be careful. Any function can change them, so in a longer program it is hard to find out who did. Use them rarely. Parameters and `return` show clearly what goes in and out.',
    'Fixed values are the exception. A global with `const` can\'t change, so it is safe, and you only have to write the value in one place: `const double TAX = 0.21;`. Such names are often in capitals.',
  ],
  sandboxCode: fnProgram(c`const int GOAL = 100;

int still_needed(int points) {
    int needed = GOAL - points;
    return needed > 0 ? needed : 0;
}`, c`int points = 70;
printf("%d to go\n", still_needed(points));
printf("%d to go\n", still_needed(130));`),
  sandboxSnippets: [
    snippet('Same name, different variable', fnProgram(c`void change(void) {
    int n = 5;
    printf("in change: %d\n", n);
}`, c`int n = 1;
change();
printf("in main: %d\n", n);`)),
    snippet('Out of reach', fnProgram(c`// Shows an error: price belongs to main.
void show(void) {
    printf("%d\n", price);
}`, c`int price = 5;
show();`)),
    snippet('A global', fnProgram(c`int visitors = 0;

void visit(void) {
    visitors++;
}`, c`visit();
visit();
printf("%d\n", visitors);`)),
    snippet('A fixed value', fnProgram(c`const double TAX = 0.21;

double with_tax(double price) {
    return price * (1 + TAX);
}`, c`printf("%.2f\n", with_tax(10));
printf("%.2f\n", with_tax(250));`)),
  ],
  readMore: CPPREF('language/scope', 'cppreference: scope'),
  challenges: [
    fnTask('easy', 'Out of reach', {
      prompt: '`show_price` can\'t see the variable in `main`. Give it a parameter, and pass the price in the call.',
      starter: fnProgram(c`void show_price(void) {
    printf("Price: %d\n", price);
}`, c`int price = 12;
show_price();`),
      answer: fnProgram(c`void show_price(int price) {
    printf("Price: %d\n", price);
}`, c`int price = 12;
show_price(price);`),
      hint: 'Write `void show_price(int price)` and call `show_price(price);`.',
      shows: 'Price: 12',
      again: { swap: [['price = 12', 'price = 30']], shows: 'Price: 30' },
      tests: [['show_price has a parameter', matches('show_price\\s*\\(\\s*int\\s+\\w+')]],
    }),
    fnTask('easy', 'A fixed value', {
      prompt: 'Make a global constant `CLASS_SIZE` with the value 24 above the function. Use it in the function instead of the number.',
      starter: fnProgram(c`int groups(int people_per_group) {
    return 24 / people_per_group;
}`, c`printf("%d\n", groups(4));`),
      answer: fnProgram(c`const int CLASS_SIZE = 24;

int groups(int people_per_group) {
    return CLASS_SIZE / people_per_group;
}`, c`printf("%d\n", groups(4));`),
      hint: '`const int CLASS_SIZE = 24;` goes outside the function, above it.',
      shows: '6',
      calls: [['groups(8)', 3], ['CLASS_SIZE', 24]],
      tests: [['The function uses CLASS_SIZE', matches('return\\s+CLASS_SIZE')]],
    }),
    fnTask('easy', 'Count the clicks', {
      prompt: 'Write a function `click` that adds 1 to the global variable `clicks`.',
      above: 'int clicks = 0;',
      write: c`void click(void) {
    clicks++;
}`,
      main: c`click();
click();
click();
printf("%d\n", clicks);`,
      hint: 'The body is `clicks++;`. Don\'t make a new variable.',
      shows: '3',
      again: { swap: [['clicks = 0', 'clicks = 40']], shows: '43' },
    }),
    fnTask('medium', 'The second variable', {
      prompt: 'This should show 15, but shows 0. The function makes a **new** variable with the same name. Fix it, so the global one changes.',
      starter: fnProgram(c`int total = 0;

void add(int n) {
    int total = 0;
    total += n;
}`, c`add(5);
add(10);
printf("%d\n", total);`),
      answer: fnProgram(c`int total = 0;

void add(int n) {
    total += n;
}`, c`add(5);
add(10);
printf("%d\n", total);`),
      hint: 'Take the line `int total = 0;` out of the function.',
      shows: '15',
      again: { swap: [['add(10)', 'add(20)']], shows: '25' },
    }),
    fnTask('medium', 'In and out', {
      prompt: 'This works with a global variable. Rewrite it without: `add_tax` takes the price as a parameter and returns the new one. `main` keeps the price.',
      starter: fnProgram(c`double price = 0;

void add_tax(void) {
    price = price * 1.2;
}`, c`price = 50;
add_tax();
printf("%.2f\n", price);`),
      answer: fnProgram(c`double add_tax(double price) {
    return price * 1.2;
}`, c`double price = 50;
price = add_tax(price);
printf("%.2f\n", price);`),
      hint: '`double add_tax(double price)` returns the result. In `main`: `price = add_tax(price);`',
      shows: '60.00',
      calls: [['add_tax(10)', 12], ['add_tax(0)', 0]],
    }),
    fnTask('medium', 'Made too late', {
      prompt: '`extra` is made inside the curly brackets of the `if`, so it can\'t be used after them. Fix the function.',
      starter: fnProgram(c`int bonus(int points) {
    if (points > 50) {
        int extra = 10;
    } else {
        int extra = 0;
    }
    return extra;
}`, c`printf("%d\n", bonus(80));`),
      answer: fnProgram(c`int bonus(int points) {
    int extra = 0;
    if (points > 50) {
        extra = 10;
    }
    return extra;
}`, c`printf("%d\n", bonus(80));`),
      hint: 'Make `extra` before the `if`. Inside, write `extra = 10;` without `int`.',
      shows: '10',
      calls: [['bonus(50)', 0], ['bonus(51)', 10]],
    }),
    fnTask('hard', 'A game score', {
      prompt: 'Write two functions that work with the global variables. `hit` adds the points it is given to `score`. `miss` takes one from `lives`, but never below 0.',
      above: c`int score = 0;
int lives = 3;`,
      write: c`void hit(int points) {
    score += points;
}

void miss(void) {
    if (lives > 0) {
        lives--;
    }
}`,
      main: c`hit(100);
miss();
hit(50);
printf("Score %d, lives %d\n", score, lives);`,
      hint: '`hit` has a parameter and `miss` has none. Check `lives > 0` before you take one away.',
      shows: 'Score 150, lives 2',
      again: { swap: [['lives = 3', 'lives = 0']], shows: 'Score 150, lives 0' },
    }),
    fnTask('hard', 'Who changed it?', {
      prompt: '`main` should show `*****` three times, but the loop goes wrong, because both functions use the same global `i`. Give each loop its own counter and remove the global.',
      starter: fnProgram(c`int i = 0;

void show_stars(void) {
    for (i = 0; i < 5; i++) {
        printf("*");
    }
    printf("\n");
}`, c`int rows = 3;
for (i = 0; i < rows; i++) {
    show_stars();
}`),
      answer: fnProgram(c`void show_stars(void) {
    for (int i = 0; i < 5; i++) {
        printf("*");
    }
    printf("\n");
}`, c`int rows = 3;
for (int i = 0; i < rows; i++) {
    show_stars();
}`),
      hint: 'Write `for (int i = 0; …` in both loops, and take away `int i = 0;` at the top.',
      shows: '*****\n*****\n*****',
      again: { swap: [['rows = 3', 'rows = 2']], shows: '*****\n*****' },
    }),
    fnTask('expert', 'Without any globals', {
      prompt: 'Rewrite this program without global variables. `area` and `paint_needed` get parameters and return their answers. One litre is enough for 8 square metres.',
      starter: fnProgram(c`double width, height, result, litres;

void area(void) {
    result = width * height;
}

void paint_needed(void) {
    area();
    litres = result / 8;
}`, c`width = 6;
height = 4;
paint_needed();
printf("%.1f\n", litres);`),
      answer: fnProgram(c`double area(double width, double height) {
    return width * height;
}

double paint_needed(double width, double height) {
    return area(width, height) / 8;
}`, c`printf("%.1f\n", paint_needed(6, 4));`),
      hint: 'Both functions take the width and the height. `paint_needed` calls `area(width, height)` and divides the answer by 8.',
      shows: '3.0',
      calls: [['area(2.5, 4)', 10], ['paint_needed(10, 2)', 2.5]],
    }),
    fnTask('expert', 'One place for the rules', {
      prompt: 'The numbers 18 and 65 are all over this program. Make two constants, `ADULT` and `SENIOR`, and use them everywhere. The check then changes your constants to see if everything follows.',
      starter: fnProgram(c`int ticket(int age) {
    if (age < 18) {
        return 7;
    }
    if (age >= 65) {
        return 9;
    }
    return 12;
}

void show_rules(void) {
    printf("Adult from %d, senior from %d\n", 18, 65);
}`, c`show_rules();
printf("%d %d %d\n", ticket(17), ticket(18), ticket(65));`),
      answer: fnProgram(c`const int ADULT = 18;
const int SENIOR = 65;

int ticket(int age) {
    if (age < ADULT) {
        return 7;
    }
    if (age >= SENIOR) {
        return 9;
    }
    return 12;
}

void show_rules(void) {
    printf("Adult from %d, senior from %d\n", ADULT, SENIOR);
}`, c`show_rules();
printf("%d %d %d\n", ticket(17), ticket(18), ticket(65));`),
      hint: 'Write `const int ADULT = 18;` and `const int SENIOR = 65;` at the top. Then replace every other 18 and 65 above `main`.',
      shows: 'Adult from 18, senior from 65\n7 12 9',
      again: { swap: [['ADULT = 18', 'ADULT = 16'], ['SENIOR = 65', 'SENIOR = 67']], shows: 'Adult from 16, senior from 67\n12 12 12' },
    }),
  ],
  questions: [
    mc('Where can you use a variable that is made in `main`?', ['Only in main', 'In every function', 'In functions below main', 'In the whole file'], 0,
      'It is local to `main`. Pass its value as an argument if another function needs it.', fnFails('undeclared identifier', c`void show(void) {
    printf("%d\n", n);
}`, c`int n = 5;
show();`)),
    mc('What does this show?\n\n```\nvoid change(void) {\n    int n = 9;\n}\n\nint main(void) {\n    int n = 4;\n    change();\n    printf("%d\\n", n);\n    return 0;\n}\n```', ['4', '9', '13', '0'], 0,
      'The two variables only share a name.', fnGives('4', c`void change(void) {
    int n = 9;
}`, c`int n = 4;
change();
printf("%d\n", n);`)),
    mc('What is a global variable?', ['One made outside all functions', 'One with a large value', 'One made in main', 'One that never changes'], 0,
      'Every function below it can use it.'),
    mc('Why should you use globals rarely?', ['Any function can change them, so mistakes are hard to find', 'They are slow', 'You may only have one', 'They can\'t hold numbers'], 0,
      'Parameters and `return` show clearly what goes in and out.'),
    mc('What happens when you change a `const` variable?', ['You get an error', 'It becomes 0', 'It works once', 'Nothing'], 0,
      'That is what makes it safe to share.', fnFails('const', 'const int LIMIT = 5;', 'LIMIT = 6;')),
    mc('How does a value best get into a function?', ['As an argument', 'Through a global', 'By giving variables the same name', 'With printf'], 0,
      'And the answer comes out with `return`.'),
    mc('A function has `int total = 0;`, and there is also a global `total`. Which one does the function use?', ['Its own', 'The global one', 'Both', 'Neither, it is an error'], 0,
      'The nearest one wins and hides the global.', fnGives('1 7', c`int total = 7;

void show(void) {
    int total = 1;
    printf("%d ", total);
}`, c`show();
printf("%d\n", total);`)),
    mc('What value does a global `int count;` start with?', ['0', 'Any value', '1', 'It has no memory'], 0,
      'Globals start at 0. Local variables don\'t: always give those a value yourself.', fnGives('0', 'int count;', c`printf("%d\n", count);`)),
    qShort('Which word makes a variable that can\'t change?', 'const', 'As in `const double TAX = 0.21;`.'),
  ],
})
