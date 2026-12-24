// Templates, exceptions and bigger programs: Data in and out. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fnExample, fnProgram, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet, throws } from '../_builders.mjs'

const PLAYER = cpp`struct Player {
    std::string name;
    int points = 0;
    bool operator==(const Player&) const = default;
};`
const SPLIT = cpp`std::vector<std::string> split(const std::string& text, char separator) {
    std::vector<std::string> parts;
    std::string part;
    std::istringstream in(text);
    while (std::getline(in, part, separator)) {
        parts.push_back(part);
    }
    return parts;
}`
const S = ['sstream', 'string', 'vector']
export default makeTopic({
  id: 'data_in_out',
  title: 'Data in and out',
  paragraphs: [
    'Programs store their data as text: one line for each thing, with the parts separated by a comma or semicolon. Such tables are called CSV, and every spreadsheet can read them. You take them apart with a string stream:',
    fnExample(`${PLAYER}\n\n${cpp`Player parse(const std::string& line) {
    std::istringstream in(line);
    Player p;
    std::getline(in, p.name, ';');
    in >> p.points;
    return p;
}`}`, cpp`Player p = parse("Ann;42");
std::cout << p.name << " has " << p.points << "\n";`, ['sstream', 'string']),
    'For the other direction, `std::format` from `<format>` is the handiest. Each `{}` in the text is replaced by a value:',
    exampleWith(['format'], cpp`std::cout << std::format("{} has {} points\n", "Ann", 42);
std::cout << std::format("|{:<8}|{:>5}|{:.2f}|{:03}|\n", "tea", 42, 2.5, 7);`),
    'Behind the colon stands how: `<8` on the left in 8 places, `>5` on the right in 5, `^9` in the middle, `.2f` with 2 decimal places, `03` filled up with zeros. If the number of values or the type doesn\'t fit, the compiler reports it.',
    'A good test for reading and writing is the **round trip**: what you write and then read again must be the same as before.',
    'Data from outside is never certain. A part may be missing, or a number may be a word. Check each line, and say which one is wrong, instead of going on with nonsense.',
    'On your own computer, `std::ifstream` and `std::ofstream` from `<fstream>` read and write files, and work just like `std::cin` and `std::cout`. Here in the browser there are no files, but if your functions take a `std::istream&`, they work with the keyboard, a text and a file.',
  ],
  sandboxCode: fnProgram(`${PLAYER}\n\n${cpp`std::vector<Player> load(std::istream& in) {
    std::vector<Player> all;
    std::string line;
    while (std::getline(in, line)) {
        std::size_t at = line.find(';');
        all.push_back({line.substr(0, at), std::stoi(line.substr(at + 1))});
    }
    return all;
}`}`, cpp`std::istringstream file("Ann;42\nBen;7\nKim;103\n");
for (const Player& p : load(file)) {
    std::cout << std::format("{:<6}{:>5}\n", p.name, p.points);
}`, ['format', ...S]),
  sandboxSnippets: [
    snippet('Take a line apart', fnProgram(SPLIT, cpp`for (const std::string& p : split("tea,milk,,jam", ',')) {
    std::cout << "[" << p << "]";
}
std::cout << "\n";`, S)),
    snippet('One value too few', programWith(['format'], cpp`// Shows an error: there are two {} but only one value.
std::cout << std::format("{} and {}\n", 1);`)),
  ],
  readMore: CPPREF('utility/format/format', 'cppreference: std::format'),
  challenges: [
    inMain('easy', 'A neat line', {
      prompt: 'Read a name and a number of points. Show them with `std::format` as `Ann: 42 points`.',
      headers: ['format', 'string'],
      starter: cpp`std::string name;
int points = 0;
std::cin >> name >> points;
`,
      answer: cpp`std::string name;
int points = 0;
std::cin >> name >> points;
std::cout << std::format("{}: {} points\n", name, points);`,
      hint: '`std::format("{}: {} points\\n", name, points)`',
      input: 'Ann 42\n',
      shows: 'Ann: 42 points',
      again: { input: 'Ben 0\n', shows: 'Ben: 0 points' },
    }),
    fnTask('easy', 'The time', {
      prompt: 'Write `clock_text(minutes)`, which returns the time of day for a number of minutes since midnight: 65 gives `01:05`.',
      headers: ['format', 'string'],
      write: cpp`std::string clock_text(int minutes) {
    return std::format("{:02}:{:02}", minutes / 60, minutes % 60);
}`,
      main: 'std::cout << clock_text(65) << " " << clock_text(720) << "\\n";',
      hint: '`{:02}` fills up to two places with zeros.',
      shows: '01:05 12:00',
      calls: [['clock_text(0)', '"00:00"'], ['clock_text(1439)', '"23:59"']],
    }),
    fnTask('easy', 'From a line to a book', {
      prompt: 'Write `parse_book`, which makes a `Book` from a line such as `Emma;474;9.5` (title, pages, price). The title may contain spaces, but no semicolon.',
      headers: ['sstream', 'string'],
      above: cpp`struct Book {
    std::string title;
    int pages = 0;
    double price = 0;
};`,
      write: cpp`Book parse_book(const std::string& line) {
    std::istringstream in(line);
    Book b;
    char separator = ' ';
    std::getline(in, b.title, ';');
    in >> b.pages >> separator >> b.price;
    return b;
}`,
      main: cpp`Book b = parse_book("Little Women;449;12.25");
std::cout << b.title << ", " << b.pages << " pages, " << b.price << "\n";`,
      hint: 'First `std::getline(in, b.title, \';\')`. A `char` variable swallows the second semicolon: `in >> b.pages >> separator >> b.price`.',
      shows: 'Little Women, 449 pages, 12.25',
      calls: [['parse_book("Emma;474;9.5").pages', 474], ['parse_book("Emma;474;9.5").price', 9.5]],
    }),
    fnTask('medium', 'There and back', {
      prompt: 'Write `save` and `load`. `save` makes a text with one line `name;points` for each player, and `load` makes the players from such a text again.',
      headers: ['format', ...S],
      above: PLAYER,
      write: cpp`std::string save(const std::vector<Player>& players) {
    std::string text;
    for (const Player& p : players) {
        text += std::format("{};{}\n", p.name, p.points);
    }
    return text;
}

std::vector<Player> load(const std::string& text) {
    std::vector<Player> players;
    std::istringstream in(text);
    std::string line;
    while (std::getline(in, line)) {
        std::size_t at = line.find(';');
        players.push_back({line.substr(0, at), std::stoi(line.substr(at + 1))});
    }
    return players;
}`,
      main: cpp`std::vector<Player> players = {{"Ann", 42}, {"Ben Miller", -5}};
std::cout << save(players) << std::boolalpha << (load(save(players)) == players) << "\n";`,
      hint: 'In `load`: lines with `std::getline`, and then `find(\';\')`.',
      shows: 'Ann;42\nBen Miller;-5\ntrue',
      calls: [['save({})', '""'], ['load("").size()', 0], ['load("x;1\\ny;2").back().points', 2]],
    }),
    fnTask('medium', 'A table', {
      prompt: 'Write `show_table`, which shows items with a line above and below: the name on the left in 10 places, the price on the right in 8 with 2 decimal places. At the bottom stands the total in the same form. The lines consist of 18 `-`.',
      headers: ['format', 'string', 'vector'],
      above: cpp`struct Item {
    std::string name;
    double price = 0;
};`,
      write: cpp`void show_table(const std::vector<Item>& items) {
    std::string line = std::string(18, '-') + "\n";
    double total = 0;
    std::cout << line;
    for (const Item& i : items) {
        std::cout << std::format("{:<10}{:>8.2f}\n", i.name, i.price);
        total += i.price;
    }
    std::cout << line << std::format("{:<10}{:>8.2f}\n", "total", total);
}`,
      main: 'show_table({{"tea", 2.5}, {"cake", 13.75}});',
      hint: '`{:<10}{:>8.2f}`. A text of 18 dashes: `std::string(18, \'-\')`.',
      shows: '------------------\ntea           2.50\ncake         13.75\n------------------\ntotal        16.25',
      again: { swap: [['"tea", 2.5', '"jam", 0.25']], shows: '------------------\njam           0.25\ncake         13.75\n------------------\ntotal        14.00' },
    }),
    fnTask('medium', 'From wherever it comes', {
      prompt: 'Write `total(in)` with a `std::istream&`, which adds up all whole numbers that follow. It then works with `std::cin` as well as with a string stream.',
      headers: ['sstream'],
      write: cpp`int total(std::istream& in) {
    int sum = 0, n = 0;
    while (in >> n) {
        sum += n;
    }
    return sum;
}`,
      main: cpp`std::istringstream text("1 2 3");
std::cout << total(text) << " " << total(std::cin) << "\n";`,
      hint: '`while (in >> n)`, just as with `std::cin`.',
      input: '10\n20\n',
      shows: '6 30',
      again: { input: '-1\n', shows: '6 -1' },
    }),
    fnTask('hard', 'Say which line is wrong', {
      prompt: 'Write `load_scores(in)`, which reads lines `name;points`. Empty lines are skipped. If something is wrong with a line, throw a `std::runtime_error` with the text `line 3: no semicolon`, `line 3: no name` or `line 3: not a number`, checked in this order. All lines count, including the empty ones. The points consist only of digits, at most 9.',
      headers: ['algorithm', 'cctype', 'format', 'stdexcept', ...S],
      above: PLAYER,
      write: cpp`std::vector<Player> load_scores(std::istream& in) {
    std::vector<Player> players;
    std::string line;
    int number = 0;
    auto wrong = [&number](const std::string& reason) {
        throw std::runtime_error(std::format("line {}: {}", number, reason));
    };
    while (std::getline(in, line)) {
        number++;
        if (line.empty()) {
            continue;
        }
        std::size_t at = line.find(';');
        if (at == std::string::npos) {
            wrong("no semicolon");
        }
        if (at == 0) {
            wrong("no name");
        }
        std::string points = line.substr(at + 1);
        if (points.empty() || points.size() > 9 || !std::ranges::all_of(points, [](char c) { return std::isdigit(c); })) {
            wrong("not a number");
        }
        players.push_back({line.substr(0, at), std::stoi(points)});
    }
    return players;
}`,
      main: cpp`try {
    for (const Player& p : load_scores(std::cin)) {
        std::cout << p.name << " " << p.points << "\n";
    }
} catch (const std::runtime_error& e) {
    std::cout << e.what() << "\n";
}`,
      hint: 'A lambda `wrong(reason)`, which puts the number of the line in front and throws, keeps the checks short.',
      input: 'Ann;42\n\nBen;x7\n',
      shows: 'line 3: not a number',
      again: [{ input: 'Ann;42\n\nBen;7\n', shows: 'Ann 42\nBen 7' }, { input: ';5\n', shows: 'line 1: no name' }, { input: 'Ann;1\nBen\n', shows: 'line 2: no semicolon' }],
    }),
    fnTask('hard', 'Semicolons in the text', {
      prompt: 'What if a text itself contains a separator? In CSV, it is then put into quotation marks, and a quotation mark in the text is doubled: `"a;b";"say ""hi""";c` has the three parts `a;b`, `say "hi"` and `c`. Write `split_csv(line)`, which returns the parts. All lines are right.',
      headers: ['string', 'vector'],
      write: cpp`std::vector<std::string> split_csv(const std::string& line) {
    std::vector<std::string> parts = {""};
    bool quoted = false;
    for (std::size_t i = 0; i < line.size(); i++) {
        char c = line[i];
        if (c == '"' && quoted && i + 1 < line.size() && line[i + 1] == '"') {
            parts.back() += '"';
            i++;
        } else if (c == '"') {
            quoted = !quoted;
        } else if (c == ';' && !quoted) {
            parts.push_back("");
        } else {
            parts.back() += c;
        }
    }
    return parts;
}`,
      main: cpp`std::string line;
while (std::getline(std::cin, line)) {
    for (const std::string& p : split_csv(line)) {
        std::cout << "[" << p << "]";
    }
    std::cout << "\n";
}`,
      hint: 'Go through character by character, and remember in a `bool` whether you are inside quotation marks. Only outside does a semicolon separate.',
      input: '"a;b";"say ""hi""";c\nx;;y\n',
      shows: '[a;b][say "hi"][c]\n[x][][y]',
      again: { input: '""\n"""";1;\n', shows: '[]\n["][1][]' },
      calls: [['split_csv("").size()', 1]],
    }),
    fnTask('expert', 'A round trip for everything', {
      prompt: 'Write `to_csv(parts)` and `from_csv(line)`, so that **every** vector with at least one text comes back unchanged, even if the texts contain semicolons, quotation marks or line breaks. A text goes into quotation marks only if it needs to, that is, if it contains `;`, `"` or a line break.',
      headers: ['string', 'vector'],
      write: cpp`std::string to_csv(const std::vector<std::string>& parts) {
    std::string line;
    for (std::size_t i = 0; i < parts.size(); i++) {
        if (i > 0) {
            line += ';';
        }
        if (parts[i].find_first_of(";\"\n") == std::string::npos) {
            line += parts[i];
            continue;
        }
        line += '"';
        for (char c : parts[i]) {
            line += c;
            if (c == '"') {
                line += c;
            }
        }
        line += '"';
    }
    return line;
}

std::vector<std::string> from_csv(const std::string& line) {
    std::vector<std::string> parts = {""};
    bool quoted = false;
    for (std::size_t i = 0; i < line.size(); i++) {
        if (line[i] == '"' && quoted && i + 1 < line.size() && line[i + 1] == '"') {
            parts.back() += line[++i];
        } else if (line[i] == '"') {
            quoted = !quoted;
        } else if (line[i] == ';' && !quoted) {
            parts.push_back("");
        } else {
            parts.back() += line[i];
        }
    }
    return parts;
}`,
      main: cpp`std::vector<std::string> parts = {"tea", "a;b", "say \"hi\"", ""};
std::cout << to_csv(parts) << "\n" << std::boolalpha << (from_csv(to_csv(parts)) == parts) << "\n";`,
      hint: '`find_first_of(";\\"\\n")` finds the first of these three characters. When writing, a quotation mark is doubled, and when reading, two become one again.',
      shows: 'tea;"a;b";"say ""hi""";\ntrue',
      calls: [['to_csv({"plain"})', '"plain"'], ['from_csv(to_csv({"\\"", ";;", "a\\nb", "\\"\\""})) == std::vector<std::string>({"\\"", ";;", "a\\nb", "\\"\\""})', true], ['from_csv(to_csv({""})).size()', 1]],
    }),
    fnTask('expert', 'Settings with sections', {
      prompt: 'Read settings like in many programs. A line `[game]` begins a section, `name = value` sets a value, and lines that begin with `#` and empty ones don\'t count. Spaces at the edges and around the `=` are left out. Write a class `Settings` with a static function `read(in)`, and `get(key)`, which returns a `std::optional<std::string>`. A key is, for example, `game.lives`, or only `lives` before the first section. A line without a `=` that is none of the others throws a `std::runtime_error` with `line 4: tea` (the number and the line without spaces at the edges). A later value replaces an earlier one. `number(key, other)` returns the value as an `int`, or `other` if it is missing or no number at all.',
      headers: ['format', 'map', 'optional', 'sstream', 'stdexcept', 'string'],
      write: cpp`std::string trim(const std::string& text) {
    std::size_t first = text.find_first_not_of(" \t"), last = text.find_last_not_of(" \t");
    return first == std::string::npos ? "" : text.substr(first, last - first + 1);
}

class Settings {
public:
    static Settings read(std::istream& in) {
        Settings s;
        std::string line, section;
        int number = 0;
        while (std::getline(in, line)) {
            number++;
            line = trim(line);
            std::size_t at = line.find('=');
            if (line.empty() || line[0] == '#') {
                continue;
            }
            if (line.front() == '[' && line.back() == ']') {
                section = trim(line.substr(1, line.size() - 2)) + ".";
            } else if (at == std::string::npos) {
                throw std::runtime_error(std::format("line {}: {}", number, line));
            } else {
                s.values_[section + trim(line.substr(0, at))] = trim(line.substr(at + 1));
            }
        }
        return s;
    }

    std::optional<std::string> get(const std::string& key) const {
        auto it = values_.find(key);
        return it == values_.end() ? std::nullopt : std::optional(it->second);
    }

    int number(const std::string& key, int other) const {
        try {
            return std::stoi(get(key).value_or(""));
        } catch (const std::exception&) {
            return other;
        }
    }

private:
    std::map<std::string, std::string> values_;
};`,
      main: cpp`try {
    Settings s = Settings::read(std::cin);
    std::cout << s.get("name").value_or("-") << ", " << s.number("game.lives", 3) << ", " << s.number("game.speed", 1) << "\n";
} catch (const std::runtime_error& e) {
    std::cout << e.what() << "\n";
}`,
      hint: 'A function `trim`, which removes the spaces at both edges, is needed again and again. The section with a dot behind it is put in front of each name.',
      input: '# my game\nname = Star  Hunter\n\n[game]\n  lives=5\nspeed = fast\n',
      shows: 'Star  Hunter, 5, 1',
      again: [{ input: 'lives = 1\n[game]\ntea\n', shows: 'line 3: tea' }, { input: '[ game ]\nlives = 1\nlives = 2\n#x\n', shows: '-, 2, 1' }],
      tests: [throws('[] { std::istringstream in("oh"); return Settings::read(in); }()', 'std::runtime_error')],
    }),
  ],
  questions: [
    mc('What does `std::format("{}-{}", 1, 2)` give?', ['1-2', '{}-{}', '12', '3'], 0, 'Each {} is replaced by the next value.', gives('1-2', 'std::cout << std::format("{}-{}", 1, 2);', ['format'])),
    mc('What does `std::format("{:03}", 7)` give?', ['007', '7', '7.000', '703'], 0, 'Three places, filled up with zeros.', gives('007', 'std::cout << std::format("{:03}", 7);', ['format'])),
    mc('What does `std::getline(in, name, \';\')` read?', ['Everything up to the next semicolon', 'One character', 'The whole file', 'Only semicolons'], 0, 'The semicolon itself is swallowed.', gives('Ann', 'std::istringstream in("Ann;42");\nstd::string name;\nstd::getline(in, name, \';\');\nstd::cout << name;', S)),
    mc('Why does a function better take a `std::istream&` than use `std::cin`?', ['It then works with a text or a file too, and is easy to test', 'It is faster', 'std::cin is old', 'It is shorter'], 0, 'They all have the same base.'),
    mc('What is a round trip?', ['Write, read again, and compare with before', 'A loop from 0 to 0', 'A copy of the file', 'Sorting twice'], 0, 'A good test for both functions at once.'),
    mc('In a CSV line, how do you write a text that contains a semicolon?', ['In quotation marks', 'Not at all', 'With two semicolons', 'In capital letters'], 0, 'So the reader knows that it doesn\'t separate.'),
    mc('What should a program do with a broken line?', ['Say which line is wrong, and why', 'Take 0', 'End without a word', 'Delete the file'], 0, 'Then it can be repaired.'),
    mc('How do you show 2.5 as `2.50`?', ['std::format("{:.2f}", 2.5)', 'std::format("{}", 2.50)', 'std::format("{:2}", 2.5)', 'std::format("2f", 2.5)'], 0, '`.2f` means two decimal places.', gives('2.50', 'std::cout << std::format("{:.2f}", 2.5);', ['format'])),
    qShort('Which function of `std::` puts values in place of `{}` in a text?', 'format', '`std::format("{} points", 42)`'),
  ],
})
