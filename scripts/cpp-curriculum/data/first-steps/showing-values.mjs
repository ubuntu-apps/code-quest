// First steps: Showing values. Lesson, Try-it snippets, challenges and quiz.
import { avoids, cpp, CPPREF, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'showing_values',
  title: 'Showing values',
  paragraphs: [
    '`std::cout` can show numbers too, and the results of calculations. Numbers have no quotes.',
    example(cpp`std::cout << 42 << "\n";
std::cout << 6 * 7 << "\n";
std::cout << "6 * 7" << "\n";`),
    'The last line shows `6 * 7` as it is: whatever stands in quotes is text, and isn\'t worked out.',
    'You can **chain** as many `<<` as you like. They are shown from left to right, with nothing between them, so add the spaces yourself.',
    example(cpp`std::cout << "I have " << 3 << " cats and " << 2 << " dogs.\n";`),
    'A long line can be broken anywhere between two parts. The semicolon comes only at the very end:',
    example(cpp`std::cout << "Width: " << 8
          << ", height: " << 5
          << ", area: " << 8 * 5 << "\n";`),
    'C++ follows the usual rules of maths: `*` and `/` come before `+` and `-`, and brackets come first. `2 + 3 * 4` is 14, and `(2 + 3) * 4` is 20.',
    'You will also see `std::endl`. It ends the line as `\\n` does, and makes sure that everything is shown at once. `\\n` is enough nearly always. `\\t` jumps to the next column.',
  ],
  sandboxCode: program(cpp`std::cout << "A week has " << 7 * 24 << " hours.\n";`),
  sandboxSnippets: [
    snippet('Text or number', program(cpp`std::cout << "2 + 2" << "\n";
std::cout << 2 + 2 << "\n";`)),
    snippet('Order of maths', program(cpp`std::cout << 2 + 3 * 4 << "\n";
std::cout << (2 + 3) * 4 << "\n";`)),
    snippet('Columns with \\t', program(cpp`std::cout << "Tea\t" << 3 << "\n";
std::cout << "Coffee\t" << 4 << "\n";`)),
    snippet('Missing arrows', program(cpp`// Shows an error: << is missing before the 3.
std::cout << "Cats: " 3 << "\n";`)),
  ],
  readMore: CPPREF('io/cout', 'cppreference: std::cout'),
  challenges: [
    inMain('easy', 'Work it out', {
      prompt: 'Let the program work out 365 times 24, the hours in a year, and show the result.',
      add: cpp`std::cout << 365 * 24 << "\n";`,
      hint: 'Write the calculation without quotes: `365 * 24`.',
      shows: '8760',
      tests: [['Lets C++ do the maths', avoids('8760')], ['Multiplies', matches('\\d\\s*\\*\\s*\\d')]],
      typedOk: true,
    }),
    inMain('easy', 'Not as text', {
      prompt: 'This shows `15 + 27`. Change it so that it shows the result.',
      starter: cpp`std::cout << "15 + 27" << "\n";`,
      answer: cpp`std::cout << 15 + 27 << "\n";`,
      hint: 'Take away the quotes around the calculation.',
      shows: '42',
      tests: [['Still adds 15 and 27', matches('[^"]\\b15\\s*\\+\\s*27\\b[^"]')]],
      typedOk: true,
    }),
    inMain('easy', 'A sentence with a number', {
      prompt: 'Show `A day has 1440 minutes.`, and let the program work out 24 times 60.',
      add: cpp`std::cout << "A day has " << 24 * 60 << " minutes.\n";`,
      hint: 'Chain three parts: a text, the calculation and another text.',
      shows: 'A day has 1440 minutes.',
      tests: [['Lets C++ do the maths', avoids('1440')], ['Multiplies', matches('\\d\\s*\\*\\s*\\d')]],
      typedOk: true,
    }),
    inMain('medium', 'Mind the gaps', {
      prompt: 'This shows `2cats and3dogs`. Add the missing spaces, so that it shows `2 cats and 3 dogs`.',
      starter: cpp`std::cout << 2 << "cats and" << 3 << "dogs" << "\n";`,
      answer: cpp`std::cout << 2 << " cats and " << 3 << " dogs" << "\n";`,
      hint: 'The spaces belong inside the quotes.',
      shows: '2 cats and 3 dogs',
      typedOk: true,
    }),
    inMain('medium', 'Brackets', {
      prompt: 'Five friends each pay 12 for the ticket and 4 for a drink. This should show what they pay together, `80`, but shows `32`. Add what is missing.',
      starter: cpp`std::cout << 12 + 4 * 5 << "\n";`,
      answer: cpp`std::cout << (12 + 4) * 5 << "\n";`,
      hint: 'First add the ticket and the drink: put them in brackets.',
      shows: '80',
      tests: [['Uses brackets', matches('\\(\\s*(?:12\\s*\\+\\s*4|4\\s*\\+\\s*12)\\s*\\)')]],
      typedOk: true,
    }),
    inMain('medium', 'A small table', {
      prompt: 'Show this table with `\\t` between the columns. Let the program multiply.\n\n```text\n1	7\n2	14\n3	21\n```',
      add: cpp`std::cout << 1 << "\t" << 1 * 7 << "\n";
std::cout << 2 << "\t" << 2 * 7 << "\n";
std::cout << 3 << "\t" << 3 * 7 << "\n";`,
      hint: 'The first line is `std::cout << 1 << "\\t" << 1 * 7 << "\\n";`',
      shows: '1\t7\n2\t14\n3\t21',
      tests: [['Lets C++ do the maths', avoids('21')]],
      typedOk: true,
    }),
    inMain('hard', 'The sum itself', {
      prompt: 'Show the calculation and its result: `17 * 23 = 391`. Let the program work out the result.',
      add: cpp`std::cout << "17 * 23 = " << 17 * 23 << "\n";`,
      hint: 'Once in quotes, once without.',
      shows: '17 * 23 = 391',
      tests: [['Lets C++ do the maths', avoids('391')]],
      typedOk: true,
    }),
    inMain('hard', 'One long line', {
      prompt: 'Show `8 x 5 x 2 = 80 and 8 + 5 + 2 = 15` with a single `std::cout`. Let the program work out both results.',
      add: cpp`std::cout << "8 x 5 x 2 = " << 8 * 5 * 2
          << " and 8 + 5 + 2 = " << 8 + 5 + 2 << "\n";`,
      hint: 'Text, calculation, text, calculation, `"\\n"`: with `<<` between them.',
      shows: '8 x 5 x 2 = 80 and 8 + 5 + 2 = 15',
      tests: [['Lets C++ do the maths', avoids('80')], ['Uses std::cout once', matches('^(?:(?!cout)[\\s\\S])*cout(?:(?!cout)[\\s\\S])*$')]],
      typedOk: true,
    }),
    inMain('expert', 'Seconds in February', {
      prompt: 'February has 28 days, and in a leap year 29. Show how many seconds both have, each worked out by the program:\n\n```text\n28 days: 2419200 seconds\n29 days: 2505600 seconds\n```',
      add: cpp`std::cout << "28 days: " << 28 * 24 * 60 * 60 << " seconds\n";
std::cout << "29 days: " << 29 * 24 * 60 * 60 << " seconds\n";`,
      hint: 'Days times 24 hours, times 60 minutes, times 60 seconds.',
      shows: '28 days: 2419200 seconds\n29 days: 2505600 seconds',
      tests: [['Lets C++ do the maths', avoids('2419200')], ['For both years', avoids('2505600')]],
      typedOk: true,
    }),
    inMain('expert', 'Repair the receipt', {
      prompt: 'Two arrows are missing here, one calculation is in quotes, and the total counts the bread only once. Repair it, so that it shows:\n\n```text\nBread: 2 x 3 = 6\nTotal with milk (4): 10\n```',
      starter: cpp`std::cout << "Bread: 2 x 3 = " "2 * 3" << "\n";
std::cout "Total with milk (4): " << 3 + 4 << "\n";`,
      answer: cpp`std::cout << "Bread: 2 x 3 = " << 2 * 3 << "\n";
std::cout << "Total with milk (4): " << 2 * 3 + 4 << "\n";`,
      hint: 'Every part needs `<<` in front of it. The total is `2 * 3 + 4`.',
      shows: 'Bread: 2 x 3 = 6\nTotal with milk (4): 10',
      tests: [['Lets C++ do the maths', matches('2\\s*\\*\\s*3\\s*\\+\\s*4|4\\s*\\+\\s*2\\s*\\*\\s*3')]],
      typedOk: true,
    }),
  ],
  questions: [
    mc('What does `std::cout << 3 + 4;` show?', ['7', '3 + 4', '34', '3 4'], 0, 'Without quotes it is worked out first.', gives('7', cpp`std::cout << 3 + 4;`)),
    mc('What does `std::cout << "3 + 4";` show?', ['3 + 4', '7', '"3 + 4"', '34'], 0, 'In quotes it is text. The quotes themselves aren\'t shown.', gives('3 + 4', cpp`std::cout << "3 + 4";`)),
    mc('What does `std::cout << 1 << 2 << 3;` show?', ['123', '1 2 3', '6', '1, 2 and 3 on three lines'], 0, 'Nothing is put between the parts.', gives('123', cpp`std::cout << 1 << 2 << 3;`)),
    mc('What is `2 + 3 * 4` in C++?', ['14', '20', '24', '9'], 0, '`*` comes before `+`.', gives('14', cpp`std::cout << 2 + 3 * 4;`)),
    mc('What is `(10 - 4) * 2`?', ['12', '2', '18', '-2'], 0, 'Brackets come first: 6 times 2.', gives('12', cpp`std::cout << (10 - 4) * 2;`)),
    mc('What is wrong with `std::cout << "Age: " 12;`?', ['`<<` is missing before 12', '12 needs quotes', 'The colon is not allowed', 'Nothing'], 0, 'Every part needs its own arrows.', fails("expected ';'", cpp`std::cout << "Age: " 12;`)),
    mc('What does `\\t` do in a text?', ['It jumps to the next column', 'It begins a new line', 'It shows the letter t', 'It shows the time'], 0, 'It is short for "tab", and useful for small tables.', gives('a\tb', cpp`std::cout << "a\tb";`)),
    mc('How can a long `std::cout` go over two lines of code?', ['Break it between two parts, with `;` only at the end', 'It can\'t', 'Put `;` at the end of each line', 'Put `//` at the end of the first line'], 0, 'For the compiler, a line break is the same as a space.', gives('ab', cpp`std::cout << "a"
          << "b";`)),
    qShort('What does `std::cout << "Sum: " << 5 + 5;` show?', 'Sum: 10', 'The text, then the result of the calculation.', gives('Sum: 10', cpp`std::cout << "Sum: " << 5 + 5;`)),
  ],
})
