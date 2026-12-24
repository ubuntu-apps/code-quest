// Functions and references: Where names are known. Lesson, Try-it snippets, challenges and quiz.
import { after, code, cpp, CPPREF, example, fails, fnExample, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'scope_order',
  title: 'Where names are known',
  paragraphs: [
    'A variable is known from the line where it is made to the end of its block, the next `}`. This is its **scope**. Then it is gone.',
    example(cpp`int total = 0;
for (int i = 1; i <= 3; i++) {
    int square = i * i;
    total += square;
}
std::cout << total << "\n";`),
    '`square` is made anew in each round. `total` lives longer, because it was made outside the loop.',
    'Every function has its own variables. `main` can\'t see the ones of another function, and the other way round. That is good: you can use the name `count` in ten functions, and they never disturb each other. What a function needs, it gets as a parameter.',
    'If you make a variable in an inner block with the same name as one outside, it hides the outer one there. This is allowed, but confusing. Take another name.',
    'A variable outside all functions is **global**: all can use it. Avoid that for values that change, because you never know who changed them. A `const` is fine there:',
    fnExample(cpp`const double TAX = 0.19;

double with_tax(double price) {
    return price * (1 + TAX);
}`, cpp`std::cout << with_tax(100) << "\n";`),
    '**Declarations.** The compiler has to know a function before its first call. If you want `main` at the top, write only the first line of the function above it, with a semicolon. That promises: "this function comes later".',
    code(cpp`#include <iostream>

int twice(int n);

int main() {
    std::cout << twice(21) << "\n";
}

int twice(int n) {
    return n * 2;
}`),
    '`static` in front of a variable in a function lets it keep its value from one call to the next. The first value is set only once.',
  ],
  sandboxCode: fnProgram(cpp`int next_number() {
    static int number = 0;
    number++;
    return number;
}`, cpp`std::cout << next_number() << "\n";
std::cout << next_number() << "\n";
std::cout << next_number() << "\n";`),
  sandboxSnippets: [
    snippet('Gone after the block', program(cpp`// Shows an error: bonus is known only in the block.
int points = 80;
if (points > 50) {
    int bonus = 10;
    points += bonus;
}
std::cout << bonus << "\n";`)),
    snippet('Hidden', program(cpp`int n = 1;
if (n == 1) {
    int n = 5;
    std::cout << "inside: " << n << "\n";
}
std::cout << "outside: " << n << "\n";`)),
    snippet('Own variables', fnProgram(cpp`void other() {
    int count = 99;
    std::cout << "other: " << count << "\n";
}`, cpp`int count = 1;
other();
std::cout << "main: " << count << "\n";`)),
  ],
  readMore: CPPREF('language/scope', 'cppreference: scope'),
  challenges: [
    inMain('easy', 'Made too far inside', {
      prompt: '`message` is known only in the blocks. Make it before the `if`, so that the program compiles and shows `Closed`.',
      headers: ['string'],
      starter: cpp`int hour = 20;
if (hour < 18) {
    std::string message = "Open";
} else {
    std::string message = "Closed";
}
std::cout << message << "\n";`,
      answer: cpp`int hour = 20;
std::string message = "Closed";
if (hour < 18) {
    message = "Open";
}
std::cout << message << "\n";`,
      hint: 'Write `std::string message;` above the `if`, and leave the type away inside.',
      shows: 'Closed',
      again: { swap: [['hour = 20', 'hour = 9']], shows: 'Open' },
    }),
    inMain('easy', 'Always 1', {
      prompt: 'The count is always 1, because it is made anew in every round. Move one line, so that the program shows `4`.',
      starter: cpp`int last = 0;
for (int i = 0; i < 4; i++) {
    int count = 0;
    count++;
    last = count;
}
std::cout << last << "\n";`,
      answer: cpp`int last = 0;
int count = 0;
for (int i = 0; i < 4; i++) {
    count++;
    last = count;
}
std::cout << last << "\n";`,
      hint: '`int count = 0;` belongs before the loop.',
      shows: '4',
      again: { swap: [['i < 4', 'i < 9']], shows: '9' },
    }),
    fnTask('easy', 'It isn\'t known there', {
      prompt: '`show_double` can\'t see the variable of `main`. Hand it over as a parameter called `number`.',
      starter: fnProgram(cpp`void show_double() {
    std::cout << number * 2 << "\n";
}`, cpp`int number = 21;
show_double();`),
      answer: fnProgram(cpp`void show_double(int number) {
    std::cout << number * 2 << "\n";
}`, cpp`int number = 21;
show_double(number);`),
      hint: '`void show_double(int number)`, and `show_double(number);` in `main`.',
      shows: '42',
      again: { swap: [['number = 21', 'number = 4']], shows: '8' },
    }),
    fnTask('medium', 'main at the top', {
      prompt: 'Leave both functions where they are. Add one line above `main` that declares `area`, so that the program compiles and shows `42`.',
      starter: cpp`#include <iostream>

int main() {
    std::cout << area(6, 7) << "\n";
}

int area(int width, int height) {
    return width * height;
}`,
      answer: cpp`#include <iostream>

int area(int width, int height);

int main() {
    std::cout << area(6, 7) << "\n";
}

int area(int width, int height) {
    return width * height;
}`,
      hint: 'The first line of the function with a semicolon: `int area(int width, int height);`',
      shows: '42',
      again: { swap: [['area(6, 7)', 'area(3, 3)']], shows: '9' },
      tests: [['area is declared above main', matches('\\bint\\s+area\\s*\\([^)]*\\)\\s*;[\\s\\S]*\\bint\\s+main\\b')], ['area still stands below main', matches('\\bint\\s+main\\b[\\s\\S]*\\bint\\s+area\\s*\\([^)]*\\)\\s*\\{')]],
    }),
    fnTask('medium', 'Hidden by accident', {
      prompt: 'The largest number stays 0. An inner variable hides the outer one. Repair it, so that the program shows `9`.',
      starter: program(cpp`int largest = 0;
int n = 0;
while (std::cin >> n) {
    if (n > largest) {
        int largest = n;
        std::cout << "new: " << largest << "\n";
    }
}
std::cout << largest << "\n";`),
      answer: program(cpp`int largest = 0;
int n = 0;
while (std::cin >> n) {
    if (n > largest) {
        largest = n;
        std::cout << "new: " << largest << "\n";
    }
}
std::cout << largest << "\n";`),
      hint: 'With `int` in front, a new variable is made. Take the `int` in the block away.',
      input: '4 9 2\n',
      shows: 'new: 4\nnew: 9\n9',
      again: { input: '7\n', shows: 'new: 7\n7' },
    }),
    fnTask('medium', 'Ticket numbers', {
      prompt: 'Write `next_ticket`, which returns 101 at the first call, 102 at the second and so on. Use a `static` variable, not a global one.',
      write: cpp`int next_ticket() {
    static int number = 100;
    number++;
    return number;
}`,
      main: cpp`for (int i = 0; i < 3; i++) {
    std::cout << next_ticket() << "\n";
}`,
      hint: '`static int number = 100;` runs only once. After that the variable keeps its value.',
      shows: '101\n102\n103',
      again: { swap: [['i < 3', 'i < 1']], shows: '101' },
      tests: [['Uses static', matches('\\bstatic\\s+int\\b')]],
    }),
    fnTask('hard', 'No more global', {
      prompt: 'Here two functions change a global variable. Remove it: `main` gets its own `int balance = 0;`, and both functions take it by reference as their first parameter. The output stays the same.',
      starter: fnProgram(cpp`int balance = 0;

void deposit(int amount) {
    balance += amount;
}

void withdraw(int amount) {
    balance -= amount;
}`, cpp`deposit(100);
withdraw(30);
std::cout << balance << "\n";`),
      answer: fnProgram(cpp`void deposit(int& balance, int amount) {
    balance += amount;
}

void withdraw(int& balance, int amount) {
    balance -= amount;
}`, cpp`int balance = 0;
deposit(balance, 100);
withdraw(balance, 30);
std::cout << balance << "\n";`),
      hint: '`void deposit(int& balance, int amount)`, and `deposit(balance, 100);` in `main`.',
      shows: '70',
      tests: [after('int b = 5', 'deposit(b, 3); withdraw(b, 1)', 'b == 7'), ['No global balance', matches('^(?:(?!\\bint\\s+balance\\s*=)[\\s\\S])*\\bint\\s+main\\b')]],
    }),
    fnTask('hard', 'Settings at the top', {
      prompt: 'Two numbers without a name stand in this program several times. Make two global `const` variables, `MAX_SEATS` with 50 and `PRICE` with 12, and use them everywhere instead.',
      starter: fnProgram(cpp`bool fits(int people) {
    return people <= 50;
}

int income(int people) {
    if (people > 50) {
        return 50 * 12;
    }
    return people * 12;
}`, cpp`std::cout << fits(50) << fits(51) << " " << income(60) << "\n";`),
      answer: fnProgram(cpp`const int MAX_SEATS = 50;
const int PRICE = 12;

bool fits(int people) {
    return people <= MAX_SEATS;
}

int income(int people) {
    if (people > MAX_SEATS) {
        return MAX_SEATS * PRICE;
    }
    return people * PRICE;
}`, cpp`std::cout << fits(50) << fits(51) << " " << income(60) << "\n";`),
      hint: '`const int MAX_SEATS = 50;` above the functions. Then replace each 50 and 12 in the functions.',
      shows: '10 600',
      calls: [['income(10)', 120]],
      tests: [['Makes the const MAX_SEATS', matches('const(?:expr)?\\s+int\\s+MAX_SEATS\\s*=\\s*50')], ['Makes the const PRICE', matches('const(?:expr)?\\s+int\\s+PRICE\\s*=\\s*12')], ['The functions use the names', matches('^(?:(?!\\b12\\b)[\\s\\S])*\\b12\\b(?:(?!\\b12\\b)[\\s\\S])*$')]],
    }),
    fnTask('expert', 'Two that need each other', {
      prompt: '`ping` calls `pong`, and `pong` calls `ping`, so neither can simply stand first. Write both: each shows its name and its number, and calls the other one with a number 1 smaller, as long as that isn\'t 0. `ping(3)` shows `ping 3`, `pong 2`, `ping 1`.',
      write: cpp`void pong(int n);

void ping(int n) {
    std::cout << "ping " << n << "\n";
    if (n > 1) {
        pong(n - 1);
    }
}

void pong(int n) {
    std::cout << "pong " << n << "\n";
    if (n > 1) {
        ping(n - 1);
    }
}`,
      main: 'ping(3);',
      hint: 'Declare `void pong(int n);` above `ping`. Call the other one only if `n > 1`.',
      shows: 'ping 3\npong 2\nping 1',
      again: [{ swap: [['ping(3)', 'pong(2)']], shows: 'pong 2\nping 1' }, { swap: [['ping(3)', 'ping(1)']], shows: 'ping 1' }],
    }),
    fnTask('expert', 'The highest so far', {
      prompt: 'Write `record`, which takes a number (0 or more) and returns `true` if it is higher than in all calls before. It remembers the highest one itself. The first call is a record if its number is above 0.',
      write: cpp`bool record(int points) {
    static int best = 0;
    if (points <= best) {
        return false;
    }
    best = points;
    return true;
}`,
      main: cpp`int points = 0;
while (std::cin >> points) {
    std::cout << points << (record(points) ? " record!" : "") << "\n";
}`,
      hint: '`static int best = 0;` keeps its value between the calls. Change it only for a record.',
      input: '50 40 70 70\n',
      shows: '50 record!\n40\n70 record!\n70',
      again: { input: '0 5\n', shows: '0\n5 record!' },
      tests: [['Uses static', matches('\\bstatic\\s+int\\b')]],
    }),
  ],
  questions: [
    mc('How long does a variable live that is made inside `{ }`?', ['Until the closing bracket', 'Until the program ends', 'Until the next line', 'For ever'], 0, 'This part of the program is its scope.'),
    mc('Can `main` use the variables of another function?', ['No', 'Yes', 'Only numbers', 'Only if it stands below'], 0, 'Values go in as parameters and come back with `return`.'),
    mc('What does this show?\n```\nint n = 1;\n{\n    int n = 2;\n}\nstd::cout << n;\n```', ['1', '2', '12', 'An error'], 0, 'The inner `n` is another variable, and it is gone.', gives('1', cpp`int n = 1;
{
    int n = 2;
    n++;
}
std::cout << n;`)),
    mc('What does `static` do for a variable in a function?', ['It keeps its value between the calls', 'It can\'t change', 'Everybody can use it', 'It is always 0'], 0, 'The first value is set only once.', fnGives('123', 'int f() { static int n = 0; n++; return n; }', cpp`std::cout << f();
std::cout << f();
std::cout << f();`)),
    mc('Why should you avoid global variables that change?', ['Every function can change them, so mistakes are hard to find', 'They are slow', 'They aren\'t allowed', 'They only hold numbers'], 0, 'A global `const` is fine.'),
    mc('What is `int area(int w, int h);` with a semicolon?', ['A declaration: the function comes later', 'A call', 'An empty function', 'A mistake'], 0, 'So the compiler knows it before its first call.'),
    mc('Two functions both have a variable `count`. What happens?', ['Nothing, they are two different variables', 'An error', 'They share one value', 'The second one wins'], 0, 'Each function has its own.'),
    mc('Why doesn\'t this compile?\n```\nfor (int i = 0; i < 3; i++) { }\nstd::cout << i;\n```', ['i is known only in the loop', 'i is a bad name', 'The block is empty', 'It does compile'], 0, 'Its scope ends with the loop.', fails('undeclared', cpp`for (int i = 0; i < 3; i++) { }
std::cout << i;`)),
    qShort('What is the part of a program called in which a name is known?', 'scope', 'It ends at the closing curly bracket.'),
  ],
})
