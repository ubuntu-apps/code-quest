// Text and vectors: Split and join. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fnExample, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const SV = ['sstream', 'string', 'vector']
const VS = ['string', 'vector']
export default makeTopic({
  id: 'split_join',
  title: 'Split and join',
  paragraphs: [
    'Data often comes as one line: `Ana;11;Lima`. To work with it, you cut it into pieces. A **string stream** helps: it lets you read from a text just as you read from `std::cin`.',
    exampleWith(['sstream', 'string'], cpp`std::istringstream in("8 5 9");
int n = 0, sum = 0;
while (in >> n) {
    sum += n;
}
std::cout << sum << "\n";`),
    '`std::getline` has a third parameter: the character at which to stop. With it you can cut at semicolons or commas.',
    fnExample(cpp`std::vector<std::string> split(const std::string& line, char sign) {
    std::vector<std::string> parts;
    std::istringstream in(line);
    std::string part;
    while (std::getline(in, part, sign)) {
        parts.push_back(part);
    }
    return parts;
}`, cpp`for (const std::string& part : split("Ana;11;Lima", ';')) {
    std::cout << "[" << part << "]\n";
}`, SV),
    'The pieces are texts. `std::stoi("11")` makes an `int` of one, and `std::stod("2.5")` a `double`. If the text isn\'t a number, the program stops with an error, so check doubtful input first.',
    'Joining goes the other way: put the pieces into one text, with a sign **between** them.',
    'To build a text from numbers and texts, use a `std::ostringstream`: write into it as into `std::cout`, and fetch the result with `.str()`. All the tools such as `std::setw` work there too.',
    exampleWith(['iomanip', 'sstream', 'string'], cpp`std::ostringstream out;
out << "Total: " << std::fixed << std::setprecision(2) << 7.5;
std::string text = out.str();
std::cout << text << " (" << text.size() << " characters)\n";`),
  ],
  sandboxCode: fnProgram(cpp`std::vector<std::string> words(const std::string& line) {
    std::vector<std::string> result;
    std::istringstream in(line);
    std::string word;
    while (in >> word) {
        result.push_back(word);
    }
    return result;
}`, cpp`std::cout << words("the old man and the sea").size() << "\n";`, SV),
  sandboxSnippets: [
    snippet('Text to number', programWith(S, cpp`std::string a = "12", b = "30";
std::cout << a + b << "\n";
std::cout << std::stoi(a) + std::stoi(b) << "\n";`)),
    snippet('A line of the input', programWith(['sstream', 'string'], cpp`std::string line;
while (std::getline(std::cin, line)) {
    std::istringstream in(line);
    int n = 0, sum = 0;
    while (in >> n) {
        sum += n;
    }
    std::cout << "This line: " << sum << "\n";
}`)),
    snippet('No number', programWith(S, cpp`// Shows an error: "tea" is no number.
int n = std::stoi("tea");
std::cout << n << "\n";`)),
  ],
  readMore: CPPREF('io/basic_istringstream', 'cppreference: istringstream'),
  challenges: [
    inMain('easy', 'Numbers from a text', {
      prompt: 'The text holds whole numbers with spaces between. Show their sum.',
      headers: ['sstream', 'string'],
      given: cpp`std::string text = "12 7 20";`,
      add: cpp`std::istringstream in(text);
int n = 0, sum = 0;
while (in >> n) {
    sum += n;
}
std::cout << sum << "\n";`,
      hint: '`std::istringstream in(text);`, and then read from `in` as from `std::cin`.',
      shows: '39',
      again: { swap: [['"12 7 20"', '"5"']], shows: '5' },
    }),
    inMain('easy', 'Added, not joined', {
      prompt: 'This shows `1530`. Turn the texts into numbers, so that it shows `45`.',
      headers: S,
      starter: cpp`std::string a = "15", b = "30";
std::cout << a + b << "\n";`,
      answer: cpp`std::string a = "15", b = "30";
std::cout << std::stoi(a) + std::stoi(b) << "\n";`,
      hint: '`std::stoi(a)` makes an `int`.',
      shows: '45',
      again: { swap: [['"15"', '"-1"']], shows: '29' },
    }),
    fnTask('easy', 'Cut it up', {
      prompt: 'Write `split`, which cuts a line at a sign and returns the pieces.',
      headers: SV,
      write: cpp`std::vector<std::string> split(const std::string& line, char sign) {
    std::vector<std::string> parts;
    std::istringstream in(line);
    std::string part;
    while (std::getline(in, part, sign)) {
        parts.push_back(part);
    }
    return parts;
}`,
      main: cpp`for (const std::string& part : split("red,green,blue", ',')) {
    std::cout << part << "\n";
}`,
      hint: '`while (std::getline(in, part, sign))`, with `push_back` in the loop.',
      shows: 'red\ngreen\nblue',
      calls: [["split(\"a b\", ' ').size()", 2], ["split(\"tea\", ',')[0]", '"tea"'], ["split(\"a,,b\", ',').size()", 3]],
    }),
    fnTask('medium', 'And back together', {
      prompt: 'Write `join`, which puts texts together with a text between them: {"a", "b", "c"} and `", "` give `"a, b, c"`. An empty vector gives an empty text.',
      headers: VS,
      write: cpp`std::string join(const std::vector<std::string>& parts, const std::string& between) {
    std::string result;
    for (std::size_t i = 0; i < parts.size(); i++) {
        if (i > 0) {
            result += between;
        }
        result += parts[i];
    }
    return result;
}`,
      main: cpp`std::cout << join({"tea", "milk", "bread"}, ", ") << "\n";`,
      hint: 'Add the separator before each piece, except the first one.',
      shows: 'tea, milk, bread',
      calls: [['join({}, "-")', '""'], ['join({"a"}, "-")', '"a"'], ['join({"", ""}, "-")', '"-"']],
    }),
    inMain('medium', 'The sum of each line', {
      prompt: 'Read lines until the input ends. Each has some whole numbers. Show the sum of each line. An empty line gives 0.',
      headers: ['sstream', 'string'],
      add: cpp`std::string line;
while (std::getline(std::cin, line)) {
    std::istringstream in(line);
    int n = 0, sum = 0;
    while (in >> n) {
        sum += n;
    }
    std::cout << sum << "\n";
}`,
      hint: 'Outside, `std::getline(std::cin, line)`. Inside, a new `std::istringstream in(line);` for each line.',
      input: '1 2 3\n10 -4\n\n7\n',
      shows: '6\n6\n0\n7',
      again: { input: '5\n', shows: '5' },
    }),
    fnTask('medium', 'A date', {
      prompt: 'Write `german_date`, which turns `"2026-03-09"` into `"9.3.2026"`: day, month and year, without zeros in front.',
      headers: ['sstream', 'string'],
      write: cpp`std::string german_date(const std::string& date) {
    std::istringstream in(date);
    int year = 0, month = 0, day = 0;
    char dash = ' ';
    in >> year >> dash >> month >> dash >> day;
    return std::to_string(day) + "." + std::to_string(month) + "." + std::to_string(year);
}`,
      main: cpp`std::cout << german_date("2026-03-09") << "\n";`,
      hint: 'Read a number, a `char`, a number, a `char` and a number from a string stream. As numbers, they lose their zeros.',
      shows: '9.3.2026',
      calls: [['german_date("1999-12-31")', '"31.12.1999"'], ['german_date("2000-01-01")', '"1.1.2000"']],
    }),
    fnTask('hard', 'The longest word', {
      prompt: 'Write `longest_word`, which returns the longest word of a line, or the first of several equally long ones. A line without words gives an empty text.',
      headers: ['sstream', 'string'],
      write: cpp`std::string longest_word(const std::string& line) {
    std::istringstream in(line);
    std::string word, longest;
    while (in >> word) {
        if (word.size() > longest.size()) {
            longest = word;
        }
    }
    return longest;
}`,
      main: cpp`std::cout << longest_word("the old elephant and the sea") << "\n";`,
      hint: 'Read word by word from a string stream, and keep the longest so far. An empty string is a good start.',
      shows: 'elephant',
      calls: [['longest_word("")', '""'], ['longest_word("one two six")', '"one"'], ['longest_word("  a  ")', '"a"']],
    }),
    fnTask('hard', 'Price tags', {
      prompt: 'Write `price_tag`, which takes a name and a price and returns a text such as `"Tea: 2.50 euros"`, always with two decimals.',
      headers: ['iomanip', 'sstream', 'string'],
      write: cpp`std::string price_tag(const std::string& name, double price) {
    std::ostringstream out;
    out << name << ": " << std::fixed << std::setprecision(2) << price << " euros";
    return out.str();
}`,
      main: cpp`std::cout << price_tag("Tea", 2.5) << "\n";`,
      hint: 'Write everything into a `std::ostringstream out;` and return `out.str()`. `std::to_string` would give six decimals.',
      shows: 'Tea: 2.50 euros',
      calls: [['price_tag("Car", 9000)', '"Car: 9000.00 euros"'], ['price_tag("", 0.999)', '": 1.00 euros"']],
    }),
    inMain('expert', 'A table from lines', {
      prompt: 'Each line has a name and some marks, separated by semicolons: `Ana;8;9;10`. Show each name with the average of the marks: `Ana 9`. If somebody has no marks, show `Ben -`.',
      headers: ['sstream', 'string'],
      add: cpp`std::string line;
while (std::getline(std::cin, line)) {
    std::istringstream in(line);
    std::string name, mark;
    std::getline(in, name, ';');
    double sum = 0;
    int count = 0;
    while (std::getline(in, mark, ';')) {
        sum += std::stoi(mark);
        count++;
    }
    std::cout << name << " ";
    if (count == 0) {
        std::cout << "-\n";
    } else {
        std::cout << sum / count << "\n";
    }
}`,
      hint: 'The first `std::getline(in, name, \';\')` reads the name, and then a loop reads the marks. Turn each into a number with `std::stoi`.',
      input: 'Ana;8;9;10\nBen\nKim;7;8\n',
      shows: 'Ana 9\nBen -\nKim 7.5',
      again: { input: 'Eva;1\n', shows: 'Eva 1' },
    }),
    fnTask('expert', 'The words the other way round', {
      prompt: 'Write `reverse_words`, which returns the words of a line in the opposite order, with exactly one space between them: `"  the old  man "` gives `"man old the"`.',
      headers: SV,
      write: cpp`std::string reverse_words(const std::string& line) {
    std::istringstream in(line);
    std::string word, result;
    while (in >> word) {
        if (result.empty()) {
            result = word;
        } else {
            result = word + " " + result;
        }
    }
    return result;
}`,
      main: cpp`std::cout << reverse_words("  the old  man ") << "\n";`,
      hint: 'Read word by word. Put each new word in front of the result, with a space between, but not for the first word.',
      shows: 'man old the',
      calls: [['reverse_words("")', '""'], ['reverse_words("tea")', '"tea"'], ['reverse_words("a b c")', '"c b a"']],
    }),
  ],
  questions: [
    mc('What is a `std::istringstream` for?', ['Reading from a text as from std::cin', 'Showing texts', 'Sorting texts', 'Reading from the keyboard'], 0, 'With `>>` and `std::getline`.', gives('7', cpp`std::istringstream in("3 4");
int a = 0, b = 0;
in >> a >> b;
std::cout << a + b;`, ['sstream'])),
    mc('What does `std::getline(in, part, \',\')` do?', ['It reads up to the next comma', 'It reads a whole line', 'It adds a comma', 'It reads one character'], 0, 'The comma itself is thrown away.'),
    mc('What does `std::stoi("42") + 1` give?', ['43', '421', '42', 'An error'], 0, '`stoi` is short for "string to int".', gives('43', 'std::cout << std::stoi("42") + 1;', S)),
    mc('What happens at `std::stoi("tea")`?', ['The program stops with an error', 'It gives 0', 'It gives -1', 'It gives 3'], 0, 'There is no number in it.'),
    mc('How do you get the text out of a `std::ostringstream out`?', ['out.str()', 'out.text()', 'out >> text', 'std::cout << out'], 0, 'You write into it with `<<`.', gives('a1', cpp`std::ostringstream out;
out << "a" << 1;
std::cout << out.str();`, ['sstream'])),
    mc('How many pieces does "a,,b" have, cut at the commas?', ['3, one of them empty', '2', '4', '1'], 0, 'Between the two commas there is an empty text.', fnGives('3', 'void nothing() {}', cpp`std::istringstream in("a,,b");
std::string part;
int n = 0;
while (std::getline(in, part, ',')) { n++; }
std::cout << n;`, ['sstream', 'string'])),
    mc('Where does the separator belong when you join?', ['Before every piece except the first', 'After every piece', 'Only at the end', 'In every piece'], 0, 'So there is none too many.'),
    mc('Why make a new `std::istringstream` for every line?', ['Each line has its own numbers', 'It can only be used in loops', 'It is faster', 'std::cin needs it'], 0, 'So you know where one line ends and the next begins.'),
    qShort('Which function turns the text "2.5" into a `double`? Write it with `std::`.', 'std::stod', 'String to double.', gives('5', 'std::cout << std::stod("2.5") * 2;', S)),
  ],
})
