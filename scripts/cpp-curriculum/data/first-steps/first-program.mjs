// First steps: Your first program. Lesson, Try-it snippets, challenges and quiz.
import { avoids, cpp, CPPREF, example, fails, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'first_program',
  title: 'Your first program',
  paragraphs: [
    'C++ is behind web browsers, game engines, photo and film programs, and the software in cars and spacecraft. It is very fast, and it brings ready-made tools for text, lists and much more.',
    'C++ is **compiled**: a program called a compiler first turns your whole program into instructions for the computer, and only then does it run. If something is written wrongly, nothing runs, and you get a message with the line number.',
    example(cpp`std::cout << "Hello, C++!\n";`),
    '`#include <iostream>` brings in the tools for showing and reading. Every program starts in `main`, and its lines stand between `{` and `}`.',
    '`std::cout` is the screen ("character output"). The arrows `<<` send it something to show. `std::` means "from the standard library", the big box of tools that comes with C++.',
    'Text goes in double quotes. `\\n` means "new line": without it, the next output goes on in the same line. Nearly every instruction ends with a semicolon `;`.',
    example(cpp`std::cout << "One ";
std::cout << "line\n";
std::cout << "And another\n";`),
    'Everything after `//` is a **comment**: a note for people, which the compiler skips. `/* ... */` can go over several lines.',
    'Capital letters matter: `Main` isn\'t `main`. Spaces and empty lines don\'t, but the lines inside `{ }` are moved to the right so that people can read them.',
  ],
  sandboxCode: program(cpp`// Change the text and run it.
std::cout << "Hello, C++!\n";`),
  sandboxSnippets: [
    snippet('Two lines', program(cpp`std::cout << "First\n";
std::cout << "Second\n";`)),
    snippet('Two lines at once', program(cpp`std::cout << "First\nSecond\n";`)),
    snippet('Without \\n', program(cpp`std::cout << "First";
std::cout << "Second\n";`)),
    snippet('No semicolon', program(cpp`// Shows an error: a semicolon is missing.
std::cout << "Hello\n"`)),
  ],
  readMore: CPPREF('language/main_function', 'cppreference: main function'),
  challenges: [
    inMain('easy', 'Say hello', {
      prompt: 'Show exactly `Hello, world!`',
      starter: cpp`std::cout << "";`,
      answer: cpp`std::cout << "Hello, world!\n";`,
      hint: 'Write the text between the quotes, with `\\n` at the end.',
      shows: 'Hello, world!',
      typedOk: true,
    }),
    inMain('easy', 'Two lines', {
      prompt: 'Show `Ready` on one line and `Go!` on the next.',
      add: cpp`std::cout << "Ready\n";
std::cout << "Go!\n";`,
      hint: 'Use `std::cout` twice, and end both texts with `\\n`.',
      shows: 'Ready\nGo!',
      typedOk: true,
    }),
    inMain('easy', 'One line please', {
      prompt: 'This shows two lines. Change it so that it shows `Good morning` on one line.',
      starter: cpp`std::cout << "Good \n";
std::cout << "morning\n";`,
      answer: cpp`std::cout << "Good ";
std::cout << "morning\n";`,
      hint: 'Take the first `\\n` away.',
      shows: 'Good morning',
      typedOk: true,
    }),
    inMain('medium', 'The missing semicolon', {
      prompt: 'This doesn\'t compile. Find out what is missing, so that it shows `Tea` and `Milk` on two lines.',
      starter: cpp`std::cout << "Tea\n"
std::cout << "Milk\n";`,
      answer: cpp`std::cout << "Tea\n";
std::cout << "Milk\n";`,
      hint: 'The first line needs a `;` at the end.',
      shows: 'Tea\nMilk',
      typedOk: true,
    }),
    inMain('medium', 'Wrong way round', {
      prompt: 'The arrows must point towards `std::cout`, and `cout` needs its first name. Repair the line so that it shows `Hi there`.',
      starter: cpp`cout >> "Hi there\n";`,
      answer: cpp`std::cout << "Hi there\n";`,
      hint: 'It begins with `std::cout <<`.',
      shows: 'Hi there',
      typedOk: true,
    }),
    inMain('medium', 'Switch a line off', {
      prompt: 'Don\'t delete anything: turn the line about snow into a comment, so that only `Sunny` is shown.',
      starter: cpp`std::cout << "Sunny\n";
std::cout << "Snow\n";`,
      answer: cpp`std::cout << "Sunny\n";
// std::cout << "Snow\n";`,
      hint: 'Put `//` in front of the line.',
      shows: 'Sunny',
      tests: [['The snow line is a comment', avoids('Snow')]],
      typedOk: true,
    }),
    inMain('hard', 'A little staircase', {
      prompt: 'Show this with a single `std::cout`:\n\n```text\n#\n##\n###\n```',
      add: cpp`std::cout << "#\n##\n###\n";`,
      hint: 'A text can hold several `\\n`.',
      shows: '#\n##\n###',
      tests: [['Uses std::cout once', matches('^(?:(?!cout)[\\s\\S])*cout(?:(?!cout)[\\s\\S])*$')]],
      typedOk: true,
    }),
    inMain('hard', 'Quotes inside', {
      prompt: 'Show `She said "yes".` with the quotes.',
      add: cpp`std::cout << "She said \"yes\".\n";`,
      hint: 'Inside a text, a double quote is written `\\"`.',
      shows: 'She said "yes".',
      typedOk: true,
    }),
    inMain('expert', 'Four mistakes', {
      prompt: 'There are four mistakes in this program. Repair them so that it shows:\n\n```text\nBread\nButter\n```',
      starter: cpp`std:cout << "Bread\n"
std::cout < "Butter\n;`,
      answer: cpp`std::cout << "Bread\n";
std::cout << "Butter\n";`,
      hint: 'Look for a missing `:`, a missing `;`, a missing `<` and a missing quote.',
      shows: 'Bread\nButter',
      typedOk: true,
    }),
    inMain('expert', 'A box', {
      prompt: 'Show this box. The slashes are `/` and `\\`:\n\n```text\n/---\\\n|C++|\n\\---/\n```',
      add: cpp`std::cout << "/---\\\n";
std::cout << "|C++|\n";
std::cout << "\\---/\n";`,
      hint: 'A backslash is written `\\\\` inside a text.',
      shows: '/---\\\n|C++|\n\\---/',
      typedOk: true,
    }),
  ],
  questions: [
    mc('Where does a C++ program start?', ['In `main`', 'At the first line of the file', 'In `<iostream>`', 'Wherever the first `std::cout` is'], 0, 'Every C++ program starts in the function called `main`.'),
    mc('What does `std::cout << "a\\nb";` show?', ['a and b on two lines', 'a\\nb', 'ab', 'a b'], 0, '`\\n` begins a new line.', gives('a\nb', cpp`std::cout << "a\nb";`)),
    mc('What does the compiler do?', ['It turns the whole program into instructions for the computer', 'It runs the program line by line', 'It corrects your mistakes', 'It shows the output'], 0, 'Only after that does the program run.'),
    mc('What happens if one semicolon is missing?', ['Nothing runs, and you get an error with a line number', 'Only that line is skipped', 'The program runs up to that line', 'Nothing, semicolons are optional'], 0, 'The compiler checks everything before the program starts.', fails("expected ';'", cpp`std::cout << "a"
std::cout << "b";`)),
    mc('What does `std::` mean?', ['The name comes from the standard library', 'The line is a comment', 'It shows a standard text', 'The text is sent to a printer'], 0, 'The standard library comes with every C++ compiler.'),
    mc('What does this show?\n```\nstd::cout << "1";\n// std::cout << "2";\nstd::cout << "3";\n```', ['13', '123', '1 and 3 on two lines', '3'], 0, 'The middle line is a comment, and there is no `\\n`.', gives('13', cpp`std::cout << "1";
// std::cout << "2";
std::cout << "3";`)),
    mc('Which line shows a double quote?', ['std::cout << "\\"";', 'std::cout << """;', 'std::cout << quote;', 'std::cout << "/"";'], 0, 'Inside a text it is written `\\"`.', gives('"', cpp`std::cout << "\"";`)),
    mc('Why is `Std::cout` an error?', ['Capital letters matter', 'cout can only be used once', 'It needs a number', 'It isn\'t an error'], 0, '`Std` and `std` are different names.', fails('Std', cpp`Std::cout << "a";`)),
    qShort('Which header brings in `std::cout`? Write only the name between `<` and `>`.', 'iostream', '"io" is short for input and output.'),
  ],
})
