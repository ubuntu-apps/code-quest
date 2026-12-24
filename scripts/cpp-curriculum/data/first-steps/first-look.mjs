// First steps: A first look at C++. A trial stage that tries each kind of challenge once.
import { after, cpp, CPPREF, example, exampleWith, fnGives, fnTask, gives, inMain, makeTopic, mc, program, programWith, qShort, snippet, throws, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'cpp_first_look',
  title: 'A first look at C++',
  paragraphs: [
    'C++ is behind web browsers, game engines, photo and film programs, and the software in cars and spacecraft. It is fast like C, and brings ready-made tools for text, lists and much more.',
    'C++ code is **compiled**: a program called a compiler first turns all of it into instructions for the computer, then those run. If the compiler finds a mistake, nothing runs, and you get a message with the line number.',
    example(cpp`std::cout << "Hello, C++!\n";`),
    'Every program starts in `main`. `std::cout` shows what the arrows `<<` send to it, and `\\n` ends the line. It comes from `<iostream>`, and `std::` means "from the standard library".',
    'A variable is made with its **type** first: `int` holds a whole number, `double` a decimal one and `std::string` a text. Chain several `<<` to show them together.',
    exampleWith(['string'], 'std::string fruit = "apples";', 'int count = 4;', cpp`std::cout << count << " " << fruit << "\n";`),
    '`std::cin >> age` reads what the user types into the variable `age`. Here the arrows point the other way: towards the variable.',
    'A `std::vector` is a list that can grow. `push_back` adds a value at the end, and `for (int score : scores)` goes through all of them.',
    exampleWith(['vector'], 'std::vector<int> scores = {7, 9};', 'scores.push_back(4);', 'for (int score : scores) {', cpp`    std::cout << score << "\n";`, '}'),
    'CodeQuest stops your program and names the line if it uses a value outside a vector or memory that is already gone. C++ on its own often carries on with a wrong value.',
  ],
  sandboxCode: program(cpp`std::cout << "Hello, C++!\n";`, cpp`std::cout << 6 * 7 << "\n";`),
  sandboxSnippets: [
    snippet('Hello', program(cpp`std::cout << "Hello, C++!\n";`)),
    snippet('Read a number', program('int age = 0;', 'std::cin >> age;', cpp`std::cout << "Next year: " << age + 1 << "\n";`)),
    snippet('A growing list', programWith(['string', 'vector'], 'std::vector<std::string> names = {"Ana", "Ben"};', 'names.push_back("Kim");', 'for (const std::string& name : names) {', cpp`    std::cout << name << "\n";`, '}')),
    snippet('Outside the list', programWith(['vector'], '// Shows an error: there is no scores[3].', 'std::vector<int> scores = {7, 9, 4};', cpp`std::cout << scores[3] << "\n";`)),
  ],
  readMore: CPPREF('language', 'cppreference: C++ language'),
  challenges: [
    inMain('easy', 'Say hello', {
      prompt: 'Show exactly `Hello, world!`',
      starter: 'std::cout << "";',
      answer: cpp`std::cout << "Hello, world!\n";`,
      hint: 'Put the text between the quotes. End it with `\\n`.',
      shows: 'Hello, world!',
      typedOk: true,
    }),
    inMain('easy', 'Minutes in a trip', {
      prompt: 'A trip takes `hours` hours and `minutes` minutes. Show the whole trip in minutes, as a number on its own.',
      given: 'int hours = 3;\nint minutes = 25;',
      add: cpp`std::cout << hours * 60 + minutes << "\n";`,
      hint: 'An hour is 60 minutes. Send the calculation to `std::cout`.',
      shows: '205',
      again: { swap: [['hours = 3', 'hours = 2'], ['minutes = 25', 'minutes = 10']], shows: '130' },
    }),
    inMain('medium', 'A greeting by name', {
      prompt: 'The program is given a name and an age. Read both with `std::cin` and show what the person will be next year. For `Ana 11`, show `Ana will be 12`.',
      headers: ['string'],
      given: 'std::string name;\nint age = 0;',
      add: cpp`std::cin >> name >> age;
std::cout << name << " will be " << age + 1 << "\n";`,
      hint: 'Read both at once: `std::cin >> name >> age;`',
      input: 'Ana 11\n',
      shows: 'Ana will be 12',
      again: { input: 'Ben 39\n', shows: 'Ben will be 40' },
      tests: [['Uses std::cin', uses('cin')]],
    }),
    fnTask('medium', 'Add up a list', {
      prompt: 'Write a function `total` that gives the sum of all the values in a vector. An empty vector gives 0. `main` already calls it.',
      headers: ['vector'],
      write: `int total(const std::vector<int>& values) {
    int sum = 0;
    for (int value : values) {
        sum += value;
    }
    return sum;
}`,
      main: cpp`std::vector<int> steps = {1200, 800, 3000, 500};
std::cout << total(steps) << "\n";`,
      hint: 'Start with `int total(const std::vector<int>& values) {`. The `&` means that the vector isn\'t copied.',
      shows: '5500',
      calls: [['total({1, 2, 3, 4})', 10], ['total({-5})', -5], ['total({})', 0]],
    }),
    fnTask('hard', 'Swap two texts', {
      prompt: 'Write a function `trade` that swaps the values of two `std::string` variables. It returns nothing (`void`).',
      headers: ['string'],
      write: `void trade(std::string& a, std::string& b) {
    std::string kept = a;
    a = b;
    b = kept;
}`,
      main: cpp`std::string left = "tea";
std::string right = "milk";
trade(left, right);
std::cout << left << " " << right << "\n";`,
      hint: 'With `&` after the type, a parameter **is** the caller\'s variable: `void trade(std::string& a, std::string& b)`. Keep one value in another variable before you change it.',
      shows: 'milk tea',
      tests: [after('std::string x = "sun", y = "moon"', 'trade(x, y)', 'x == "moon" && y == "sun"')],
    }),
    fnTask('expert', 'Fair shares', {
      prompt: 'Write a function `share` that divides `sweets` among `children` and gives how many each one gets. When there are no children, or fewer than none, it throws a `std::invalid_argument`.',
      headers: ['stdexcept'],
      write: `int share(int sweets, int children) {
    if (children <= 0) {
        throw std::invalid_argument("no children");
    }
    return sweets / children;
}`,
      main: cpp`std::cout << share(17, 5) << "\n";
try {
    std::cout << share(17, 0) << "\n";
} catch (const std::invalid_argument& error) {
    std::cout << "Not possible\n";
}`,
      hint: 'Check `children` first. `throw std::invalid_argument("no children");` leaves the function at once, and `main` catches it.',
      shows: '3\nNot possible',
      calls: [['share(20, 4)', 5], ['share(2, 3)', 0]],
      tests: [throws('share(5, 0)', 'std::invalid_argument'), throws('share(5, -2)', 'std::invalid_argument')],
    }),
  ],
  questions: [
    mc('Where does a C++ program start?', ['In `main`', 'At the first line of the file', 'In `std::cout`', 'In `<iostream>`'], 0, 'Every C++ program starts in the function called `main`.'),
    mc('What does `std::cout << 7 / 2;` show?', ['`3`', '`3.5`', '`4`', 'An error'], 0, 'Dividing two whole numbers gives a whole number: the part after the point is dropped.', gives('3', 'std::cout << 7 / 2;')),
    mc('What does this show?\n```\nstd::vector<int> v = {5, 6};\nv.push_back(7);\nstd::cout << v.size();\n```', ['`3`', '`2`', '`7`', '`5`'], 0, '`push_back` adds one value, so there are three.', gives('3', 'std::vector<int> v = {5, 6};\nv.push_back(7);\nstd::cout << v.size();', ['vector'])),
    qShort('What does this show?\n```\nvoid add_one(int& n) {\n    n++;\n}\n\nint main() {\n    int a = 4;\n    add_one(a);\n    std::cout << a;\n}\n```', '5', 'With `&`, `n` is another name for `a`, so `a` itself changes.', fnGives('5', 'void add_one(int& n) {\n    n++;\n}', 'int a = 4;\nadd_one(a);\nstd::cout << a;')),
  ],
})
