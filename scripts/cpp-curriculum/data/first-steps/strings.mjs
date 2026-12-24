// First steps: Text. Lesson, Try-it snippets, challenges and quiz.
import { avoids, cpp, CPPREF, exampleWith, fails, gives, inMain, makeTopic, matches, mc, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'strings',
  title: 'Text: std::string',
  paragraphs: [
    'A `std::string` holds a text of any length. It needs `#include <string>`, and the text stands in double quotes.',
    exampleWith(S, cpp`std::string name = "Ana";
std::cout << "Hello, " << name << "!\n";`),
    '`+` joins texts to a new one, and `+=` adds something at the end.',
    exampleWith(S, cpp`std::string first = "Ana";
std::string full = first + " Lima";
full += "!";
std::cout << full << "\n";`),
    '`name.size()` gives the number of characters. The dot means "ask this string", and the round brackets belong to it.',
    'Every character has a number, its **index**, which starts at 0: `name[0]` is the first one and `name[name.size() - 1]` the last. `name.front()` and `name.back()` give the same two.',
    exampleWith(S, cpp`std::string word = "planet";
std::cout << word.size() << "\n";
std::cout << word[0] << " and " << word.back() << "\n";`),
    'A number can\'t be joined to a text directly. `std::to_string(12)` turns it into text first. When you only want to show both, chain them with `<<` instead.',
    'Two texts in quotes can\'t be added either: at least one side of `+` must be a `std::string`.',
  ],
  sandboxCode: programWith(S, cpp`std::string word = "planet";
std::cout << word << " has " << word.size() << " letters\n";`),
  sandboxSnippets: [
    snippet('Join texts', programWith(S, cpp`std::string animal = "cat";
std::string more = animal + "s";
std::cout << more << "\n";`)),
    snippet('Change a letter', programWith(S, cpp`std::string word = "cat";
word[0] = 'h';
std::cout << word << "\n";`)),
    snippet('Number to text', programWith(S, cpp`int room = 12;
std::string label = "Room " + std::to_string(room);
std::cout << label << "\n";`)),
    snippet('Outside the text', programWith(S, cpp`// Shows an error: "cat" has no letter number 7.
std::string word = "cat";
std::cout << word[7] << "\n";`)),
  ],
  readMore: CPPREF('string/basic_string', 'cppreference: std::string'),
  challenges: [
    inMain('easy', 'A greeting', {
      prompt: 'Show `Welcome, Kim!` with the variable.',
      headers: S,
      given: cpp`std::string name = "Kim";`,
      add: cpp`std::cout << "Welcome, " << name << "!\n";`,
      hint: 'Chain `"Welcome, "`, `name` and `"!\\n"`.',
      shows: 'Welcome, Kim!',
      again: { swap: [['"Kim"', '"Omar"']], shows: 'Welcome, Omar!' },
    }),
    inMain('easy', 'How long is it?', {
      prompt: 'Show the number of characters in `word`.',
      headers: S,
      given: cpp`std::string word = "elephant";`,
      add: cpp`std::cout << word.size() << "\n";`,
      hint: '`word.size()`, with the round brackets.',
      shows: '8',
      again: { swap: [['"elephant"', '"ant"']], shows: '3' },
    }),
    inMain('easy', 'First and last', {
      prompt: 'Show the first and the last letter of `word`, with nothing between.',
      headers: S,
      given: cpp`std::string word = "planet";`,
      add: cpp`std::cout << word.front() << word.back() << "\n";`,
      hint: '`word.front()` and `word.back()`, or `word[0]` and `word[word.size() - 1]`.',
      shows: 'pt',
      again: { swap: [['"planet"', '"moon"']], shows: 'mn' },
    }),
    inMain('medium', 'The full name', {
      prompt: 'Make a string `full` with the first name, a space and the last name. Then show it and its size:\n\n```text\nAna Lima\n8\n```',
      headers: S,
      given: cpp`std::string first = "Ana";
std::string last = "Lima";`,
      add: cpp`std::string full = first + " " + last;
std::cout << full << "\n";
std::cout << full.size() << "\n";`,
      hint: '`std::string full = first + " " + last;`',
      shows: 'Ana Lima\n8',
      again: { swap: [['"Ana"', '"Joe"'], ['"Lima"', '"Berg-Olsen"']], shows: 'Joe Berg-Olsen\n14' },
      tests: [['Makes the string full', matches('std::string\\s+full\\b')]],
    }),
    inMain('medium', 'Text plus number', {
      prompt: 'Text and number can\'t be added, so this doesn\'t compile. Repair the second line, so that `file` is `photo7.png`.',
      headers: S,
      starter: cpp`int number = 7;
std::string file = std::string("photo") + number + ".png";
std::cout << file << "\n";`,
      answer: cpp`int number = 7;
std::string file = "photo" + std::to_string(number) + ".png";
std::cout << file << "\n";`,
      hint: '`std::to_string(number)` makes a text from the number.',
      shows: 'photo7.png',
      again: { swap: [['number = 7', 'number = 120']], shows: 'photo120.png' },
    }),
    inMain('medium', 'A capital letter', {
      prompt: 'Change the first letter of `city` to the character in `capital`, then show `city`.',
      headers: S,
      given: cpp`std::string city = "lisbon";
char capital = 'L';`,
      add: cpp`city[0] = capital;
std::cout << city << "\n";`,
      hint: '`city[0] = capital;`. A `char` holds one single character, in single quotes.',
      shows: 'Lisbon',
      again: { swap: [['"lisbon"', '"oslo"'], ["'L'", "'O'"]], shows: 'Oslo' },
    }),
    inMain('hard', 'Initials', {
      prompt: 'Show the initials of the two names with dots, like `A.L.`',
      headers: S,
      given: cpp`std::string first = "Ana";
std::string last = "Lima";`,
      add: cpp`std::cout << first[0] << "." << last[0] << ".\n";`,
      hint: '`first[0]` is the first letter. Chain it with `"."`.',
      shows: 'A.L.',
      again: { swap: [['"Ana"', '"Kim"'], ['"Lima"', '"Berg"']], shows: 'K.B.' },
    }),
    inMain('hard', 'A line that fits', {
      prompt: 'Show the title, and under it a line of `=` signs that is exactly as long. `std::string(5, \'=\')` makes a text of five `=` signs.\n\n```text\nMy shopping\n===========\n```',
      headers: S,
      given: cpp`std::string title = "My shopping";`,
      add: cpp`std::cout << title << "\n";
std::cout << std::string(title.size(), '=') << "\n";`,
      hint: 'Use `title.size()` where the 5 stands.',
      shows: 'My shopping\n===========',
      again: { swap: [['"My shopping"', '"To do"']], shows: 'To do\n=====' },
    }),
    inMain('expert', 'The middle letter', {
      prompt: '`word` always has an odd number of letters. Show it with its middle letter in square brackets: `pla[n]ets`. The function `word.substr(start, count)` gives a part of a text, and `word.substr(start)` everything from there to the end.',
      headers: S,
      given: cpp`std::string word = "planets";`,
      add: cpp`int middle = word.size() / 2;
std::cout << word.substr(0, middle) << "[" << word[middle] << "]" << word.substr(middle + 1) << "\n";`,
      hint: 'The middle index is `word.size() / 2`. Before it: `word.substr(0, middle)`. After it: `word.substr(middle + 1)`.',
      shows: 'pla[n]ets',
      again: { swap: [['"planets"', '"tea"']], shows: 't[e]a' },
    }),
    inMain('expert', 'A framed name', {
      prompt: 'Show the name in a frame that always fits:\n\n```text\n+-----+\n| Ana |\n+-----+\n```',
      headers: S,
      given: cpp`std::string name = "Ana";`,
      add: cpp`std::string edge = "+" + std::string(name.size() + 2, '-') + "+";
std::cout << edge << "\n";
std::cout << "| " << name << " |\n";
std::cout << edge << "\n";`,
      hint: 'The edge has `name.size() + 2` lines between the two `+`. Keep it in a string, since you need it twice.',
      shows: '+-----+\n| Ana |\n+-----+',
      again: { swap: [['"Ana"', '"Valentina"']], shows: '+-----------+\n| Valentina |\n+-----------+' },
      tests: [['Works out the edge', avoids('+-----+')]],
    }),
  ],
  questions: [
    mc('After `std::string s = "sun";` and `s += "ny";`, what is `s`?', ['sunny', 'sun ny', 'ny', 'sun'], 0, '`+=` adds at the end, with nothing between.', gives('sunny', cpp`std::string s = "sun";
s += "ny";
std::cout << s;`, S)),
    mc('What is `word[1]` in `std::string word = "tea";`?', ['e', 't', 'a', 'te'], 0, 'The first letter has the index 0.', gives('e', cpp`std::string word = "tea";
std::cout << word[1];`, S)),
    mc('What is the index of the last letter in a string `s`?', ['s.size() - 1', 's.size()', 's.size() + 1', '0'], 0, 'Counting starts at 0, so the last one is one less than the size.', gives('a', cpp`std::string s = "tea";
std::cout << s[s.size() - 1];`, S)),
    mc('What does `std::string("Hi there").size()` give?', ['8', '7', '2', '9'], 0, 'The space counts too.', gives('8', cpp`std::cout << std::string("Hi there").size();`, S)),
    mc('Why does `std::string s = "a" + "b";` not compile?', ['At least one side of + must be a std::string', 'The texts are too short', '+ only works for numbers', 'It needs single quotes'], 0, 'Two texts in plain quotes aren\'t `std::string` yet.', fails('invalid operands', cpp`std::string s = "a" + "b";`, S)),
    mc('What does `std::to_string(5) + std::to_string(5)` give?', ['The text 55', 'The number 10', 'The text 10', 'An error'], 0, 'Both are texts now, so they are joined.', gives('55', cpp`std::cout << std::to_string(5) + std::to_string(5);`, S)),
    mc('What does `std::string(3, \'*\')` give?', ['***', '3*', '*3', '*'], 0, 'The same character, three times.', gives('***', cpp`std::cout << std::string(3, '*');`, S)),
    mc('How is one single character written?', ['\'a\'', '"a"', '(a)', 'a'], 0, 'Single quotes for a `char`, double quotes for a text.', gives('a', cpp`char c = 'a';
std::cout << c;`)),
    qShort('What does this show?\n```\nstd::string s = "abc";\ns[1] = \'x\';\nstd::cout << s;\n```', 'axc', 'Index 1 is the second letter.', gives('axc', cpp`std::string s = "abc";
s[1] = 'x';
std::cout << s;`, S)),
  ],
})
