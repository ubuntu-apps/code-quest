// Functions and references: Your own functions. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'first_functions',
  title: 'Your own functions',
  paragraphs: [
    'A **function** is a piece of program with a name. You write it once and use it as often as you like. `main` is one too: the one that runs by itself.',
    fnExample(cpp`void greet() {
    std::cout << "Hello!\n";
    std::cout << "Nice to see you.\n";
}`, cpp`greet();
greet();`),
    '`void greet()` makes a function called `greet`. `void` means that it gives nothing back, which is the topic of a later stage. What it does stands between the curly brackets.',
    '`greet();` **calls** it: the program jumps into the function, does everything there, and comes back to go on with the next line. The round brackets are needed, even when they are empty.',
    'Writing a function doesn\'t run it. Only a call does.',
    'The compiler reads from top to bottom, so a function must stand above the place where it is used. That is why `main` comes last.',
    'Choose names that say what happens: `show_menu`, `draw_line`. If something appears three times in your program, it probably wants to be a function.',
    fnExample(cpp`void line() {
    std::cout << "----------\n";
}

void title() {
    line();
    std::cout << "  My shop\n";
    line();
}`, cpp`title();`),
    'As you see, functions can call each other.',
  ],
  sandboxCode: fnProgram(cpp`void cheer() {
    std::cout << "Hip hip hooray!\n";
}`, cpp`cheer();
cheer();
cheer();`),
  sandboxSnippets: [
    snippet('In a loop', fnProgram(cpp`void wave() {
    std::cout << "~^~^~";
}`, cpp`for (int i = 0; i < 5; i++) {
    wave();
}
std::cout << "\n";`)),
    snippet('Never called', fnProgram(cpp`void secret() {
    std::cout << "Nobody sees this.\n";
}`, cpp`std::cout << "The end\n";`)),
    snippet('Too late', cpp`// Shows an error: hello stands below main.
#include <iostream>

int main() {
    hello();
}

void hello() {
    std::cout << "Hello\n";
}`),
  ],
  readMore: CPPREF('language/functions', 'cppreference: functions'),
  challenges: [
    fnTask('easy', 'Your first function', {
      prompt: 'Write a function `hello` that shows `Hello from a function!`',
      write: cpp`void hello() {
    std::cout << "Hello from a function!\n";
}`,
      main: cpp`hello();`,
      hint: 'It begins with `void hello() {` and ends with `}`.',
      shows: 'Hello from a function!',
      tests: [['Makes the function hello', matches('\\bvoid\\s+hello\\s*\\(')]],
      typedOk: true,
    }),
    fnTask('easy', 'Call it', {
      prompt: 'The function `knock` is ready. Call it three times in `main`.',
      starter: fnProgram(cpp`void knock() {
    std::cout << "Knock!\n";
}`, ''),
      answer: fnProgram(cpp`void knock() {
    std::cout << "Knock!\n";
}`, cpp`knock();
knock();
knock();`),
      hint: '`knock();`, with the round brackets.',
      shows: 'Knock!\nKnock!\nKnock!',
      again: { swap: [['"Knock!\\n"', '"Boom!\\n"']], shows: 'Boom!\nBoom!\nBoom!' },
    }),
    fnTask('easy', 'Brackets forgotten', {
      prompt: 'This compiles only with the round brackets of the call. Repair it, so that it shows `Ding dong`.',
      starter: fnProgram(cpp`void ring() {
    std::cout << "Ding dong\n";
}`, 'ring;'),
      answer: fnProgram(cpp`void ring() {
    std::cout << "Ding dong\n";
}`, 'ring();'),
      hint: 'A call always has `()` after the name.',
      shows: 'Ding dong',
      typedOk: true,
    }),
    fnTask('medium', 'The wrong order', {
      prompt: 'Move the function to the right place, so that the program compiles and shows `Ready`.',
      starter: cpp`#include <iostream>

int main() {
    show_ready();
}

void show_ready() {
    std::cout << "Ready\n";
}`,
      answer: fnProgram(cpp`void show_ready() {
    std::cout << "Ready\n";
}`, 'show_ready();'),
      hint: 'A function must stand above the place where it is called.',
      shows: 'Ready',
      typedOk: true,
    }),
    fnTask('medium', 'A framed text', {
      prompt: 'Write a function `line` that shows ten `=` signs on a line of its own. `main` uses it twice.',
      write: cpp`void line() {
    std::cout << "==========\n";
}`,
      main: cpp`line();
std::cout << "  SALE\n";
line();`,
      hint: 'One `std::cout` with ten `=` and `\\n`.',
      shows: '==========\n  SALE\n==========',
      again: { swap: [['"  SALE\\n"', '"  OPEN\\n"']], shows: '==========\n  OPEN\n==========' },
    }),
    fnTask('medium', 'Three of a kind', {
      prompt: 'The same three lines appear twice here. Put them into a function `verse` and call it twice. The output stays the same.',
      starter: fnProgram('// Write your function here', cpp`std::cout << "Row, row,\n";
std::cout << "row your boat\n";
std::cout << "\n";
std::cout << "Row, row,\n";
std::cout << "row your boat\n";
std::cout << "\n";`),
      answer: fnProgram(cpp`void verse() {
    std::cout << "Row, row,\n";
    std::cout << "row your boat\n";
    std::cout << "\n";
}`, cpp`verse();
verse();`),
      hint: 'Move three lines into `void verse() { ... }`, and leave two calls in `main`.',
      shows: 'Row, row,\nrow your boat\n\nRow, row,\nrow your boat',
      tests: [['Makes the function verse', matches('\\bvoid\\s+verse\\s*\\(')], ['The text is there only once', matches('^(?:(?!your boat)[\\s\\S])*your boat(?:(?!your boat)[\\s\\S])*$')]],
      typedOk: true,
    }),
    fnTask('hard', 'Functions that call functions', {
      prompt: 'Write `star_row`, which shows `*****` on a line, and `square`, which calls `star_row` five times in a loop.',
      write: cpp`void star_row() {
    std::cout << "*****\n";
}

void square() {
    for (int i = 0; i < 5; i++) {
        star_row();
    }
}`,
      main: 'square();',
      hint: '`star_row` has to stand above `square`, because `square` uses it.',
      shows: '*****\n*****\n*****\n*****\n*****',
      tests: [['square calls star_row', matches('void\\s+square[\\s\\S]*star_row\\s*\\(')]],
      typedOk: true,
    }),
    fnTask('hard', 'The menu', {
      prompt: 'Write `show_menu`, which shows the three lines below. `main` shows the menu before every choice, until 3 is chosen.\n\n```text\n1 New game\n2 High scores\n3 Quit\n```',
      write: cpp`void show_menu() {
    std::cout << "1 New game\n";
    std::cout << "2 High scores\n";
    std::cout << "3 Quit\n";
}`,
      main: cpp`int choice = 0;
while (choice != 3) {
    show_menu();
    if (!(std::cin >> choice)) {
        break;
    }
}`,
      hint: 'Three lines of output in a `void` function without parameters.',
      input: '1\n3\n',
      shows: '1 New game\n2 High scores\n3 Quit\n1 New game\n2 High scores\n3 Quit',
      again: { input: '3\n', shows: '1 New game\n2 High scores\n3 Quit' },
    }),
    fnTask('expert', 'Ask, then answer', {
      prompt: 'Write `add_two_numbers`, which reads two whole numbers and shows their sum as `Sum: 12`. `main` calls it as often as the first number of the input says.',
      write: cpp`void add_two_numbers() {
    int a = 0, b = 0;
    std::cin >> a >> b;
    std::cout << "Sum: " << a + b << "\n";
}`,
      main: cpp`int times = 0;
std::cin >> times;
for (int i = 0; i < times; i++) {
    add_two_numbers();
}`,
      hint: 'A function can have variables of its own and use `std::cin` as `main` does.',
      input: '2\n5 7\n-1 1\n',
      shows: 'Sum: 12\nSum: 0',
      again: { input: '1\n100 23\n', shows: 'Sum: 123' },
    }),
    fnTask('expert', 'Old MacDonald', {
      prompt: 'Write the functions `farm` (the line `Old MacDonald had a farm`) and `song` (which shows the whole verse, using `farm` twice):\n\n```text\nOld MacDonald had a farm\nAnd on that farm he had a cow\nOld MacDonald had a farm\n```',
      write: cpp`void farm() {
    std::cout << "Old MacDonald had a farm\n";
}

void song() {
    farm();
    std::cout << "And on that farm he had a cow\n";
    farm();
}`,
      main: 'song();',
      hint: '`song` has three lines: a call, a `std::cout`, and the same call again.',
      shows: 'Old MacDonald had a farm\nAnd on that farm he had a cow\nOld MacDonald had a farm',
      tests: [['song calls farm twice', matches('farm\\s*\\(\\s*\\)\\s*;[\\s\\S]*farm\\s*\\(\\s*\\)\\s*;')]],
      typedOk: true,
    }),
  ],
  questions: [
    mc('When does the code inside a function run?', ['When the function is called', 'When the compiler reads it', 'At the start of the program', 'At the end of the program'], 0, 'Writing it is not enough.'),
    mc('How do you call the function `greet`?', ['greet();', 'greet;', 'call greet();', 'void greet();'], 0, 'The round brackets make it a call.', fnGives('hi', cpp`void greet() {
    std::cout << "hi";
}`, 'greet();')),
    mc('What does `void` mean in `void greet()`?', ['The function gives nothing back', 'The function is empty', 'It can\'t be called', 'It needs no brackets'], 0, 'It still does something, such as showing a text.'),
    mc('Where does a function have to stand?', ['Above the place where it is called', 'Below main', 'Inside main', 'In the first line'], 0, 'The compiler reads from top to bottom.'),
    mc('What does this show?\n```\nvoid a() { std::cout << "A"; }\nvoid b() { a(); std::cout << "B"; a(); }\nint main() { b(); }\n```', ['ABA', 'AB', 'BA', 'AAB'], 0, '`b` calls `a`, shows B, and calls `a` again.', fnGives('ABA', cpp`void a() { std::cout << "A"; }
void b() { a(); std::cout << "B"; a(); }`, 'b();')),
    mc('What happens after a function has ended?', ['The program goes on after the call', 'The program ends', 'main starts again', 'The function starts again'], 0, 'It comes back to where it was called.'),
    mc('Which function runs by itself?', ['main', 'The first one', 'The last one', 'All of them'], 0, 'Every C++ program starts there.'),
    mc('What happens when you call a function that doesn\'t exist?', ['The program doesn\'t compile', 'Nothing', 'main is called', 'It is made automatically'], 0, 'The compiler says that it doesn\'t know the name.', fnFails('undeclared', cpp`void one() {}`, 'two();')),
    qShort('How often does a function run that is called in a loop with 4 rounds?', '4', 'Once for each call.'),
  ],
})
