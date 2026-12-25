// Functions and references: Parameters. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'parameters',
  title: 'Parameters',
  paragraphs: [
    'A function gets much more useful when you can tell it something. What it wants to know stands in the round brackets: its **parameters**, each with a type and a name.',
    fnExample(cpp`void greet(std::string name) {
    std::cout << "Hello, " << name << "!\n";
}`, cpp`greet("Ana");
greet("Omar");`, S),
    'With `greet("Ana")`, the text goes into `name`, and the function works with it. The value in the call is called an **argument**.',
    'Several parameters are separated by commas, and each one needs its own type. The arguments go in by their order, not by their names.',
    fnExample(cpp`void show_price(std::string item, int count, double price) {
    std::cout << count << " x " << item << ": " << count * price << "\n";
}`, cpp`show_price("Bread", 2, 1.5);
int cups = 3;
show_price("Tea", cups, 2.25);`, S),
    'An argument can be a fixed value, a variable or a calculation.',
    'The function gets a **copy**. If it changes its parameter, the variable outside stays as it was. In a few stages you will see how to change that.',
    fnExample(cpp`void double_it(int n) {
    n *= 2;
    std::cout << "inside: " << n << "\n";
}`, cpp`int number = 5;
double_it(number);
std::cout << "outside: " << number << "\n";`),
  ],
  sandboxCode: fnProgram(cpp`void stars(int count) {
    std::cout << std::string(count, '*') << "\n";
}`, cpp`stars(3);
stars(10);
stars(5 + 1);`, S),
  sandboxSnippets: [
    snippet('Two parameters', fnProgram(cpp`void show_sum(int a, int b) {
    std::cout << a << " + " << b << " = " << a + b << "\n";
}`, cpp`show_sum(3, 4);
show_sum(10, -2);`)),
    snippet('Order matters', fnProgram(cpp`void subtract(int a, int b) {
    std::cout << a - b << "\n";
}`, cpp`subtract(10, 3);
subtract(3, 10);`)),
    snippet('One missing', fnProgram(cpp`// Shows an error: show_sum wants two numbers.
void show_sum(int a, int b) {
    std::cout << a + b << "\n";
}`, 'show_sum(3);')),
  ],
  readMore: CPPREF('language/function', 'cppreference: function declaration'),
  challenges: [
    fnTask('easy', 'Greet somebody', {
      prompt: 'Write `greet`, which takes a name (a `std::string`) and shows, for example, `Good morning, Kim!`',
      headers: S,
      write: cpp`void greet(std::string name) {
    std::cout << "Good morning, " << name << "!\n";
}`,
      main: cpp`greet("Kim");
greet("Ben");`,
      hint: '`void greet(std::string name)`',
      shows: 'Good morning, Kim!\nGood morning, Ben!',
      again: { swap: [['greet("Ben")', 'greet("Eva")']], shows: 'Good morning, Kim!\nGood morning, Eva!' },
    }),
    fnTask('easy', 'The square', {
      prompt: 'Write `show_square`, which takes a whole number and shows its square, like `7 squared is 49`.',
      write: cpp`void show_square(int n) {
    std::cout << n << " squared is " << n * n << "\n";
}`,
      main: cpp`show_square(7);
show_square(-3);`,
      hint: 'The parameter is `int n`, and the square is `n * n`.',
      shows: '7 squared is 49\n-3 squared is 9',
      again: { swap: [['show_square(-3)', 'show_square(12)']], shows: '7 squared is 49\n12 squared is 144' },
    }),
    fnTask('easy', 'Say it again', {
      prompt: 'Write `repeat`, which takes a text and a number, and shows the text that many times, each on its own line.',
      headers: S,
      write: cpp`void repeat(std::string text, int times) {
    for (int i = 0; i < times; i++) {
        std::cout << text << "\n";
    }
}`,
      main: cpp`repeat("Tick", 2);
repeat("Tock", 1);`,
      hint: '`void repeat(std::string text, int times)`, with a loop inside.',
      shows: 'Tick\nTick\nTock',
      again: { swap: [['"Tock", 1', '"Tock", 0']], shows: 'Tick\nTick' },
    }),
    fnTask('medium', 'Types for all', {
      prompt: 'This doesn\'t compile. Every parameter needs its own type. Repair it, so that it shows `24`.',
      starter: fnProgram(cpp`void show_volume(int a, b, c) {
    std::cout << a * b * c << "\n";
}`, 'show_volume(2, 3, 4);'),
      answer: fnProgram(cpp`void show_volume(int a, int b, int c) {
    std::cout << a * b * c << "\n";
}`, 'show_volume(2, 3, 4);'),
      hint: '`int a, int b, int c`',
      shows: '24',
      again: { swap: [['show_volume(2, 3, 4)', 'show_volume(5, 5, 2)']], shows: '50' },
    }),
    fnTask('medium', 'A rectangle of any size', {
      prompt: 'Write `rectangle`, which takes a width, a height and a `char`, and draws a filled rectangle with it.',
      headers: S,
      write: cpp`void rectangle(int width, int height, char sign) {
    for (int row = 0; row < height; row++) {
        std::cout << std::string(width, sign) << "\n";
    }
}`,
      main: cpp`rectangle(5, 2, '#');
rectangle(3, 1, '.');`,
      hint: 'A loop over the rows. `std::string(width, sign)` is one row.',
      shows: '#####\n#####\n...',
      again: { swap: [["rectangle(3, 1, '.')", "rectangle(1, 3, 'o')"]], shows: '#####\n#####\no\no\no' },
    }),
    fnTask('medium', 'Ticket prices', {
      prompt: 'Write `show_ticket`, which takes a name and an age. Under 12 the ticket costs 5, from 65 on 7, and otherwise 10: `Ana: 5 euros`.',
      headers: S,
      write: cpp`void show_ticket(std::string name, int age) {
    int price = 10;
    if (age < 12) {
        price = 5;
    } else if (age >= 65) {
        price = 7;
    }
    std::cout << name << ": " << price << " euros\n";
}`,
      main: cpp`show_ticket("Ana", 11);
show_ticket("Ben", 12);
show_ticket("Rosa", 65);`,
      hint: 'Work out the price in a variable first, then show everything in one line.',
      shows: 'Ana: 5 euros\nBen: 10 euros\nRosa: 7 euros',
      again: { swap: [['"Ben", 12', '"Ben", 64'], ['"Rosa", 65', '"Rosa", 3']], shows: 'Ana: 5 euros\nBen: 10 euros\nRosa: 5 euros' },
    }),
    fnTask('hard', 'Time with zeros', {
      prompt: 'Write `show_time`, which takes a number of seconds and shows it as hours, minutes and seconds: 3725 is `1:02:05`.',
      headers: ['iomanip'],
      write: cpp`void show_time(int seconds) {
    std::cout << seconds / 3600 << std::setfill('0')
              << ":" << std::setw(2) << seconds / 60 % 60
              << ":" << std::setw(2) << seconds % 60 << "\n";
}`,
      main: cpp`show_time(3725);
show_time(59);`,
      hint: 'Hours: `seconds / 3600`. Minutes: `seconds / 60 % 60`. Seconds: `seconds % 60`. The last two need `std::setw(2)` with `std::setfill(\'0\')`.',
      shows: '1:02:05\n0:00:59',
      again: { swap: [['show_time(59)', 'show_time(36000)']], shows: '1:02:05\n10:00:00' },
    }),
    fnTask('hard', 'A bar for each', {
      prompt: 'Write `bar`, which takes a label and a number, and shows the label on the left in 8 places, then `|`, a bar of `#` signs and the number:\n\n```text\nMon     |### 3\nTuesday |####### 7\n```',
      headers: ['iomanip', 'string'],
      write: cpp`void bar(std::string label, int value) {
    std::cout << std::left << std::setw(8) << label << "|" << std::string(value, '#') << " " << value << "\n";
}`,
      main: cpp`bar("Mon", 3);
bar("Tuesday", 7);`,
      hint: '`std::left << std::setw(8) << label`, then `"|"`, then `std::string(value, \'#\')`.',
      shows: 'Mon     |### 3\nTuesday |####### 7',
      again: { swap: [['bar("Mon", 3)', 'bar("Sat", 0)']], shows: 'Sat     | 0\nTuesday |####### 7' },
    }),
    fnTask('expert', 'A tree in the middle', {
      prompt: 'Write `row`, which takes a number of spaces and a number of stars and shows them on a line, and `tree`, which takes a height and draws a tree by calling `row`. The trunk is one star in the middle.\n\n```text\n  *\n ***\n*****\n  *\n```',
      headers: S,
      write: cpp`void row(int spaces, int stars) {
    std::cout << std::string(spaces, ' ') << std::string(stars, '*') << "\n";
}

void tree(int height) {
    for (int i = 1; i <= height; i++) {
        row(height - i, 2 * i - 1);
    }
    row(height - 1, 1);
}`,
      main: 'tree(3);',
      hint: 'Row `i` has `height - i` spaces and `2 * i - 1` stars. The trunk is `row(height - 1, 1)`.',
      shows: '  *\n ***\n*****\n  *',
      again: { swap: [['tree(3)', 'tree(2)']], shows: ' *\n***\n *' },
    }),
    fnTask('expert', 'A word in a box', {
      prompt: 'Write `box`, which takes a text and a `char`, and shows the text in a frame made of that sign:\n\n```text\n*******\n* Ana *\n*******\n```',
      headers: S,
      write: cpp`void box(std::string text, char sign) {
    std::string edge(text.size() + 4, sign);
    std::cout << edge << "\n";
    std::cout << sign << " " << text << " " << sign << "\n";
    std::cout << edge << "\n";
}`,
      main: cpp`box("Ana", '*');
box("Hi you", '#');`,
      hint: 'The edge is 4 characters longer than the text: a sign and a space on each side.',
      shows: '*******\n* Ana *\n*******\n##########\n# Hi you #\n##########',
      again: { swap: [["box(\"Hi you\", '#')", "box(\"\", '+')"]], shows: '*******\n* Ana *\n*******\n++++\n+  +\n++++' },
    }),
  ],
  questions: [
    mc('In `void show(int n)`, what is `n`?', ['A parameter', 'An argument', 'The name of the function', 'The answer'], 0, 'It gets its value when the function is called.'),
    mc('What does this show?\n```\nvoid show(int a, int b) { std::cout << a << b; }\nint main() { int a = 1, b = 2; show(b, a); }\n```', ['21', '12', 'ab', '33'], 0, 'The order in the call counts, not the names.', fnGives('21', 'void show(int a, int b) { std::cout << a << b; }', cpp`int a = 1, b = 2;
show(b, a);`)),
    mc('What does this show?\n```\nvoid change(int n) { n = 9; }\nint main() { int x = 4; change(x); std::cout << x; }\n```', ['4', '9', '0', '13'], 0, 'The function changed only its copy.', fnGives('4', 'void change(int n) { n = 9; }', cpp`int x = 4;
change(x);
std::cout << x;`)),
    mc('Which line is right?', ['void f(int a, int b)', 'void f(int a, b)', 'void f(a, b)', 'void f(int a; int b)'], 0, 'Every parameter has its own type, and commas separate them.'),
    mc('Can you call `void show(int n)` as `show(3 * 4)`?', ['Yes, it gets 12', 'No, only variables are allowed', 'Yes, it gets the text 3 * 4', 'Only inside a loop'], 0, 'The argument is worked out first.', fnGives('12', 'void show(int n) { std::cout << n; }', 'show(3 * 4);')),
    mc('What happens if you give too few arguments?', ['The program doesn\'t compile', 'The missing ones are 0', 'The function isn\'t called', 'It uses the last ones again'], 0, 'The compiler counts them.', fnFails('no matching function', 'void show(int a, int b) { std::cout << a + b; }', 'show(1);')),
    mc('What is the difference between a parameter and an argument?', ['The parameter stands in the function, the argument in the call', 'None at all', 'Arguments are always numbers', 'Parameters are always texts'], 0, 'The argument goes into the parameter.'),
    mc('How often can a function be called?', ['As often as you like', 'Once', 'Once for each parameter', 'Twice'], 0, 'Each time with other values.'),
    qShort('How many parameters does `void draw(int x, int y, char sign)` have?', '3', 'x, y and sign.'),
  ],
})
