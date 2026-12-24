// Decisions and loops: Through a text, letter by letter. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, gives, inMain, makeTopic, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'text_loops',
  title: 'Through a text, letter by letter',
  paragraphs: [
    'C++ has a loop made for going through things, the **range-based for**. Read the colon as "in": for each `char` in `word`.',
    exampleWith(S, cpp`std::string word = "tea";
for (char letter : word) {
    std::cout << letter << "-";
}
std::cout << "\n";`),
    'In every round, `letter` is a **copy** of the next character. If you change it, the text stays as it was. Put a `&` after the type to work with the real one:',
    exampleWith(['cctype', 'string'], cpp`std::string word = "tea";
for (char& letter : word) {
    letter = static_cast<char>(std::toupper(letter));
}
std::cout << word << "\n";`),
    'When you need the position as well, count with an index: `for (std::size_t i = 0; i < word.size(); i++)`, and use `word[i]`. `std::size_t` is the type for sizes. It has no negative numbers, and `size()` gives one too.',
    '`<cctype>` answers questions about a character: `std::isdigit`, `std::isalpha` (a letter), `std::isupper`, `std::islower`, `std::isspace` and `std::ispunct` (such as `!`).',
    'To build a new text, start with an empty string and add to it with `+=`.',
    exampleWith(['cctype', 'string'], cpp`std::string text = "Room 12, floor 3";
std::string digits;
for (char c : text) {
    if (std::isdigit(c)) {
        digits += c;
    }
}
std::cout << digits << "\n";`),
  ],
  sandboxCode: programWith(S, cpp`std::string word = "banana";
int count = 0;
for (char letter : word) {
    if (letter == 'a') {
        count++;
    }
}
std::cout << count << " times a\n";`),
  sandboxSnippets: [
    snippet('With the index', programWith(S, cpp`std::string word = "tea";
for (std::size_t i = 0; i < word.size(); i++) {
    std::cout << i << ": " << word[i] << "\n";
}`)),
    snippet('Copy or real one', programWith(S, cpp`std::string word = "hello";
for (char c : word) {
    c = '*';
}
std::cout << word << "\n";
for (char& c : word) {
    c = '*';
}
std::cout << word << "\n";`)),
    snippet('One step too far', programWith(S, cpp`// Shows an error: the last index is size() - 1.
std::string word = "tea";
for (std::size_t i = 0; i <= word.size(); i++) {
    char c = word.at(i);
    std::cout << c << "\n";
}`)),
  ],
  readMore: CPPREF('language/range-for', 'cppreference: range-based for'),
  challenges: [
    inMain('easy', 'One below the other', {
      prompt: 'Show every letter of `word` on its own line.',
      headers: S,
      given: cpp`std::string word = "sun";`,
      add: cpp`for (char letter : word) {
    std::cout << letter << "\n";
}`,
      hint: '`for (char letter : word) { ... }`',
      shows: 's\nu\nn',
      again: { swap: [['"sun"', '"moon"']], shows: 'm\no\no\nn' },
    }),
    inMain('easy', 'Count the letter', {
      prompt: 'Show how many times `wanted` is in `word`.',
      headers: S,
      given: cpp`std::string word = "strawberry";
char wanted = 'r';`,
      add: cpp`int count = 0;
for (char letter : word) {
    if (letter == wanted) {
        count++;
    }
}
std::cout << count << "\n";`,
      hint: 'A count that starts at 0, and an `if` in the loop.',
      shows: '3',
      again: { swap: [["wanted = 'r'", "wanted = 'z'"]], shows: '0' },
    }),
    inMain('easy', 'LOUD', {
      prompt: 'Read a line and show it in capital letters.',
      headers: ['cctype', 'string'],
      given: cpp`std::string line;
std::getline(std::cin, line);`,
      add: cpp`for (char& c : line) {
    c = static_cast<char>(std::toupper(c));
}
std::cout << line << "\n";`,
      hint: 'With `char& c`, you change the real letters: `c = static_cast<char>(std::toupper(c));`',
      input: 'Come here, Rex!\n',
      shows: 'COME HERE, REX!',
      again: { input: 'ok 42\n', shows: 'OK 42' },
    }),
    inMain('medium', 'Nothing changes', {
      prompt: 'This should replace all spaces with `_`, but the text stays the same. One character is missing.',
      headers: S,
      starter: cpp`std::string name = "my new file";
for (char c : name) {
    if (c == ' ') {
        c = '_';
    }
}
std::cout << name << "\n";`,
      answer: cpp`std::string name = "my new file";
for (char& c : name) {
    if (c == ' ') {
        c = '_';
    }
}
std::cout << name << "\n";`,
      hint: '`c` is only a copy. With `char& c` it is the real letter.',
      shows: 'my_new_file',
      again: { swap: [['"my new file"', '"a b"']], shows: 'a_b' },
    }),
    inMain('medium', 'Backwards', {
      prompt: 'Read a word and show it backwards. Put each letter in front of the new text.',
      headers: S,
      given: cpp`std::string word;
std::cin >> word;`,
      add: cpp`std::string backwards;
for (char letter : word) {
    backwards = letter + backwards;
}
std::cout << backwards << "\n";`,
      hint: '`backwards = letter + backwards;` puts the letter in front.',
      input: 'stressed\n',
      shows: 'desserts',
      again: { input: 'abc\n', shows: 'cba' },
    }),
    inMain('medium', 'Every second letter', {
      prompt: 'Read a word and show its 1st, 3rd, 5th letter and so on: `planet` gives `pae`.',
      headers: S,
      given: cpp`std::string word;
std::cin >> word;`,
      add: cpp`for (std::size_t i = 0; i < word.size(); i += 2) {
    std::cout << word[i];
}
std::cout << "\n";`,
      hint: 'Here you need the index: from 0, in steps of 2.',
      input: 'planet\n',
      shows: 'pae',
      again: [{ input: 'horse\n', shows: 'hre' }, { input: 'x\n', shows: 'x' }],
    }),
    inMain('hard', 'What is in it?', {
      prompt: 'Read a line and show how many letters, digits and other characters (not counting spaces) it has: `Room 12!` gives `letters 4, digits 2, others 1`.',
      headers: ['cctype', 'string'],
      given: cpp`std::string line;
std::getline(std::cin, line);`,
      add: cpp`int letters = 0, digits = 0, others = 0;
for (char c : line) {
    if (std::isalpha(c)) {
        letters++;
    } else if (std::isdigit(c)) {
        digits++;
    } else if (!std::isspace(c)) {
        others++;
    }
}
std::cout << "letters " << letters << ", digits " << digits << ", others " << others << "\n";`,
      hint: 'Three counts and an `if` chain: `std::isalpha(c)`, `std::isdigit(c)`, and `!std::isspace(c)` for the rest.',
      input: 'Room 12!\n',
      shows: 'letters 4, digits 2, others 1',
      again: { input: '3 + 4 = 7\n', shows: 'letters 0, digits 3, others 2' },
    }),
    inMain('hard', 'The same both ways', {
      prompt: 'Read a word and show `yes` if it reads the same backwards, like `level`, otherwise `no`. Small and capital letters count as the same.',
      headers: ['cctype', 'string'],
      given: cpp`std::string word;
std::cin >> word;`,
      add: cpp`bool same = true;
for (std::size_t i = 0; i < word.size(); i++) {
    if (std::tolower(word[i]) != std::tolower(word[word.size() - 1 - i])) {
        same = false;
    }
}
std::cout << (same ? "yes" : "no") << "\n";`,
      hint: 'Compare `word[i]` with its partner from the end, `word[word.size() - 1 - i]`. One difference is enough for "no".',
      input: 'Level\n',
      shows: 'yes',
      again: [{ input: 'lever\n', shows: 'no' }, { input: 'Noon\n', shows: 'yes' }],
    }),
    inMain('expert', 'Shorter with numbers', {
      prompt: 'Read a word and write runs of the same letter as the letter and how many: `aaabcc` gives `a3b1c2`.',
      headers: S,
      given: cpp`std::string word;
std::cin >> word;`,
      add: cpp`int run = 0;
for (std::size_t i = 0; i < word.size(); i++) {
    run++;
    if (i + 1 == word.size() || word[i + 1] != word[i]) {
        std::cout << word[i] << run;
        run = 0;
    }
}
std::cout << "\n";`,
      hint: 'Count, and look at the next letter. If it is different, or there is none (`i + 1 == word.size()`), show the letter and the count, and begin at 0 again. Check for the end first.',
      input: 'aaabcc\n',
      shows: 'a3b1c2',
      again: [{ input: 'x\n', shows: 'x1' }, { input: 'zzzzzzzzzzzz\n', shows: 'z12' }],
    }),
    inMain('expert', 'Capital Of Every Word', {
      prompt: 'Read a line and give every word a capital letter at the start: `the old man` becomes `The Old Man`. There may be several spaces between words.',
      headers: ['cctype', 'string'],
      given: cpp`std::string line;
std::getline(std::cin, line);`,
      add: cpp`bool start = true;
for (char& c : line) {
    if (start) {
        c = static_cast<char>(std::toupper(c));
    }
    start = c == ' ';
}
std::cout << line << "\n";`,
      hint: 'Remember with a `bool` whether a word begins now. That is so at the start and after every space.',
      input: 'the old man\n',
      shows: 'The Old Man',
      again: { input: 'a  b cD\n', shows: 'A  B CD' },
      tests: [['Uses toupper', uses('toupper')]],
    }),
  ],
  questions: [
    mc('What does `for (char c : word)` do?', ['It goes through all characters of word', 'It looks for c in word', 'It copies word into c', 'It counts from c to word'], 0, 'One character in each round, from first to last.'),
    mc('What does `&` change in `for (char& c : word)`?', ['c is the real character, not a copy', 'c is a number', 'The loop goes backwards', 'Nothing'], 0, 'So you can change the text through it.'),
    mc('What does this show?\n```\nstd::string s = "abc";\nfor (char c : s) {\n    c = \'x\';\n}\nstd::cout << s;\n```', ['abc', 'xxx', 'x', 'xbc'], 0, 'Only the copies were changed.', gives('abc', cpp`std::string s = "abc";
for (char c : s) {
    c = 'x';
}
std::cout << s;`, S)),
    mc('What does `std::isdigit(\'7\')` answer?', ['Yes, it is a digit', 'The number 7', 'No, it is a text', 'The number 55'], 0, 'It can be used directly in an `if`.', gives('yes', cpp`std::cout << (std::isdigit('7') ? "yes" : "no");`, ['cctype'])),
    mc('When do you need an index instead of the range-based for?', ['When the position matters', 'When the text is long', 'When you count letters', 'Always'], 0, 'For example, to compare a letter with the next one.'),
    mc('What does this show?\n```\nstd::string out;\nfor (char c : std::string("dog")) {\n    out = c + out;\n}\nstd::cout << out;\n```', ['god', 'dog', 'g', 'ddoog'], 0, 'Each letter goes in front.', gives('god', cpp`std::string out;
for (char c : std::string("dog")) {
    out = c + out;
}
std::cout << out;`, S)),
    mc('What is `std::size_t`?', ['The type for sizes and indexes, never negative', 'The size of a text', 'A function', 'A kind of char'], 0, '`size()` gives this type.'),
    mc('Which condition goes through all indexes of `word`?', ['i < word.size()', 'i <= word.size()', 'i < word.size() - 1', 'i == word.size()'], 0, 'The last index is `size() - 1`.'),
    qShort('How many rounds does `for (char c : std::string("Hi you"))` make?', '6', 'The space is a character too.', gives('6', cpp`int n = 0;
for (char c : std::string("Hi you")) {
    n += c != 0;
}
std::cout << n;`, S)),
  ],
})
