// First steps: Reading input. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, example, exampleWith, fails, inMain, makeTopic, mc, program, programWith, qShort, snippet, uses } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'reading_input',
  title: 'Reading input with std::cin',
  paragraphs: [
    '`std::cin` is the keyboard ("character input"). The arrows `>>` now point the other way: from the input into a variable.',
    example(cpp`int age = 0;
std::cin >> age;
std::cout << "Next year you will be " << age + 1 << "\n";`),
    'On CodeQuest you type the input into the **Input** box before you run the program. In a challenge it is already filled in.',
    'You can read several values in one line. They may be separated by spaces or by new lines, `>>` skips both.',
    example(cpp`int width = 0, height = 0;
std::cin >> width >> height;
std::cout << "Area: " << width * height << "\n";`),
    'The type of the variable decides what is read: whole numbers for `int`, decimals for `double`, and **one word** for a `std::string`. It stops at the first space.',
    'To read a whole line with its spaces, use `std::getline(std::cin, text)`.',
    exampleWith(S, cpp`std::string town;
std::getline(std::cin, town);
std::cout << "You live in " << town << "\n";`),
    'One trap: after `std::cin >> age`, the end of that line is still waiting, and `getline` would read only that empty rest. `std::cin >> std::ws` skips it: `std::getline(std::cin >> std::ws, town)`.',
    'Start your variables with a value, as always. If the input isn\'t a number, an `int` becomes 0.',
  ],
  sandboxCode: program(cpp`int age = 0;
std::cin >> age;
std::cout << "Next year you will be " << age + 1 << "\n";`),
  sandboxSnippets: [
    snippet('Two numbers', program(cpp`int a = 0, b = 0;
std::cin >> a >> b;
std::cout << a << " + " << b << " = " << a + b << "\n";`)),
    snippet('One word', programWith(S, cpp`std::string name;
std::cin >> name;
std::cout << "Hello, " << name << "!\n";`)),
    snippet('A whole line', programWith(S, cpp`std::string line;
std::getline(std::cin, line);
std::cout << "[" << line << "]\n";`)),
    snippet('Wrong arrows', program(cpp`// Shows an error: std::cin needs >>.
int age = 0;
std::cin << age;`)),
  ],
  readMore: CPPREF('io/cin', 'cppreference: std::cin'),
  challenges: [
    inMain('easy', 'Twice as much', {
      prompt: 'Read a whole number and show its double. For `21`, show `42`.',
      given: cpp`int number = 0;`,
      add: cpp`std::cin >> number;
std::cout << number * 2 << "\n";`,
      hint: '`std::cin >> number;` reads it.',
      input: '21\n',
      shows: '42',
      again: { input: '-4\n', shows: '-8' },
    }),
    inMain('easy', 'Hello, you', {
      prompt: 'Read a name and greet it. For `Ana`, show `Hello, Ana!`',
      headers: S,
      given: cpp`std::string name;`,
      add: cpp`std::cin >> name;
std::cout << "Hello, " << name << "!\n";`,
      hint: 'Reading a word works just like reading a number: `std::cin >> name;`',
      input: 'Ana\n',
      shows: 'Hello, Ana!',
      again: { input: 'Omar\n', shows: 'Hello, Omar!' },
    }),
    inMain('easy', 'The area', {
      prompt: 'Read the width and the height, and show the area. For `6 4`, show `24`.',
      given: cpp`int width = 0, height = 0;`,
      add: cpp`std::cin >> width >> height;
std::cout << width * height << "\n";`,
      hint: 'Read both at once: `std::cin >> width >> height;`',
      input: '6 4\n',
      shows: '24',
      again: { input: '15\n3\n', shows: '45' },
    }),
    inMain('medium', 'Decimals too', {
      prompt: 'Read a price and a number of pieces, and show the total with 2 decimals. For `1.35 4`, show `5.40`.',
      headers: ['iomanip'],
      add: cpp`double price = 0;
int pieces = 0;
std::cin >> price >> pieces;
std::cout << std::fixed << std::setprecision(2) << price * pieces << "\n";`,
      hint: 'The price needs a `double`. Show it with `std::fixed << std::setprecision(2)`.',
      input: '1.35 4\n',
      shows: '5.40',
      again: { input: '20 2\n', shows: '40.00' },
    }),
    inMain('medium', 'The whole line', {
      prompt: 'This reads only the first word of the title. Change it so that it reads the whole line. For `The Lord of the Rings`, show `Book: The Lord of the Rings`.',
      headers: S,
      starter: cpp`std::string title;
std::cin >> title;
std::cout << "Book: " << title << "\n";`,
      answer: cpp`std::string title;
std::getline(std::cin, title);
std::cout << "Book: " << title << "\n";`,
      hint: '`std::getline(std::cin, title);`',
      input: 'The Lord of the Rings\n',
      shows: 'Book: The Lord of the Rings',
      again: { input: 'Emma and the cat\n', shows: 'Book: Emma and the cat' },
    }),
    inMain('medium', 'Name and age', {
      prompt: 'Read a name and an age. For `Ana 11`, show `Ana will be 12 next year.`',
      headers: S,
      add: cpp`std::string name;
int age = 0;
std::cin >> name >> age;
std::cout << name << " will be " << age + 1 << " next year.\n";`,
      hint: 'Different types can be read in one chain: `std::cin >> name >> age;`',
      input: 'Ana 11\n',
      shows: 'Ana will be 12 next year.',
      again: { input: 'Ben 39\n', shows: 'Ben will be 40 next year.' },
    }),
    inMain('hard', 'A time', {
      prompt: 'Read a time such as `7:45` and show the minutes since midnight: `465`. Read the colon into a `char`, which takes one single character.',
      add: cpp`int hour = 0, minute = 0;
char colon = ' ';
std::cin >> hour >> colon >> minute;
std::cout << hour * 60 + minute << "\n";`,
      hint: '`std::cin >> hour >> colon >> minute;`. The number stops at the colon, and the `char` takes it.',
      input: '7:45\n',
      shows: '465',
      again: { input: '23:05\n', shows: '1385' },
    }),
    inMain('hard', 'Number, then a line', {
      prompt: 'The input has a room number, and on the next line a name with spaces. For `12` and `Ana Lima`, this should show `Room 12: Ana Lima`, but the name is missing. Repair it.',
      headers: S,
      starter: cpp`int room = 0;
std::string name;
std::cin >> room;
std::getline(std::cin, name);
std::cout << "Room " << room << ": " << name << "\n";`,
      answer: cpp`int room = 0;
std::string name;
std::cin >> room;
std::getline(std::cin >> std::ws, name);
std::cout << "Room " << room << ": " << name << "\n";`,
      hint: 'The end of the first line is still waiting. Skip it: `std::getline(std::cin >> std::ws, name);`',
      input: '12\nAna Lima\n',
      shows: 'Room 12: Ana Lima',
      again: { input: '7\nJoe van Dam\n', shows: 'Room 7: Joe van Dam' },
      tests: [['Uses getline', uses('getline')]],
    }),
    inMain('expert', 'How long did it take?', {
      prompt: 'Read a start and an end time, such as `9:50 11:15`, and show how long it took: `1 h 25 min`. Both are on the same day.',
      add: cpp`int h1 = 0, m1 = 0, h2 = 0, m2 = 0;
char colon = ' ';
std::cin >> h1 >> colon >> m1 >> h2 >> colon >> m2;
int minutes = (h2 * 60 + m2) - (h1 * 60 + m1);
std::cout << minutes / 60 << " h " << minutes % 60 << " min\n";`,
      hint: 'Turn both times into minutes, take the difference, and split it with `/ 60` and `% 60`.',
      input: '9:50 11:15\n',
      shows: '1 h 25 min',
      again: { input: '0:05 23:00\n', shows: '22 h 55 min' },
    }),
    inMain('expert', 'A calculation', {
      prompt: 'Read a sum such as `12 + 30` and show all of it with the result: `12 + 30 = 42`. The sign is always `+`, but there may be no spaces: `5+6` gives `5 + 6 = 11`.',
      add: cpp`int a = 0, b = 0;
char sign = ' ';
std::cin >> a >> sign >> b;
std::cout << a << " " << sign << " " << b << " = " << a + b << "\n";`,
      hint: 'Read a number, a `char` and a number. `>>` works with and without spaces.',
      input: '12 + 30\n',
      shows: '12 + 30 = 42',
      again: { input: '5+6\n', shows: '5 + 6 = 11' },
    }),
  ],
  questions: [
    mc('Which line reads a number into `age`?', ['std::cin >> age;', 'std::cin << age;', 'std::cout >> age;', 'age = std::cin;'], 0, 'The arrows point from the input to the variable.', fails('invalid operands', cpp`int age = 0;
std::cin << age;`)),
    mc('The input is `New York`. What does `std::cin >> town;` put into the string?', ['New', 'New York', 'York', 'Nothing'], 0, '`>>` reads one word, up to the space.'),
    mc('Which one reads a whole line?', ['std::getline(std::cin, text);', 'std::cin >> text;', 'std::cin.line(text);', 'std::readline(text);'], 0, 'It reads up to the end of the line, with all spaces.'),
    mc('The input is `4 5`. What does `std::cin >> a >> b;` do?', ['a gets 4 and b gets 5', 'a gets 45', 'Both get 4', 'a gets 5 and b gets 4'], 0, 'The values are read from left to right.'),
    mc('Must the two numbers of `std::cin >> a >> b;` be on the same line?', ['No, spaces and new lines are both skipped', 'Yes', 'No, but there must be a comma', 'Only if they are ints'], 0, '`>>` skips all empty space before a value.'),
    mc('What is `std::ws` for?', ['It skips the empty space that is waiting in the input', 'It writes a space', 'It counts words', 'It waits a second'], 0, 'Useful between `>>` and `std::getline`.'),
    mc('Which type reads exactly one character, such as a colon?', ['char', 'int', 'std::string', 'double'], 0, 'A string would read the whole word.'),
    mc('The input is `3.7`. What does an `int` read?', ['3', '4', '3.7', '37'], 0, 'It stops at the point, which can\'t be part of a whole number.'),
    qShort('Which name stands for the input? Write it with `std::`.', 'std::cin', 'Short for "character input".'),
  ],
})
