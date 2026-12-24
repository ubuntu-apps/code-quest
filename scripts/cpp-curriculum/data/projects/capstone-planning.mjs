// Capstone: Plan your own project. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, filesTask, fnGives, fnProgram, fnTask, header, makeTopic, matches, mc, qShort, snippet, throws, unit } from '../_builders.mjs'

const H = ['string', 'vector']
const L = ['algorithm', 'cctype', 'format', 'map', 'sstream', 'stdexcept', 'string', 'vector']
const ENTRY = cpp`struct Entry {
    int day = 0; // 1 is the first day of the diary
    std::string kind;
    int minutes = 0;
    bool operator==(const Entry&) const = default;
};

using Diary = std::vector<Entry>;`
const TO_LINE = cpp`std::string to_line(const Entry& e) {
    return std::format("{};{};{}", e.day, e.kind, e.minutes);
}`
const PER_KIND = cpp`std::map<std::string, int> minutes_per_kind(const Diary& diary) {
    std::map<std::string, int> sums;
    for (const Entry& e : diary) {
        sums[e.kind] += e.minutes;
    }
    return sums;
}`
const BAR = cpp`std::string bar(int minutes) {
    return std::string((minutes + 9) / 10, '#');
}`
const PARSE = cpp`int read_number(const std::string& text) {
    if (text.empty() || text.size() > 6 || !std::ranges::all_of(text, [](char c) { return std::isdigit(c); })) {
        throw std::invalid_argument("not a number: " + text);
    }
    return std::stoi(text);
}

Entry parse_entry(const std::string& line) {
    std::size_t first = line.find(';'), second = line.rfind(';');
    if (first == second) {
        throw std::invalid_argument("two semicolons are needed");
    }
    Entry e = {read_number(line.substr(0, first)), line.substr(first + 1, second - first - 1), read_number(line.substr(second + 1))};
    if (e.kind.empty() || e.kind.find(';') != std::string::npos) {
        throw std::invalid_argument("what did you do?");
    }
    if (e.day == 0 || e.minutes == 0) {
        throw std::invalid_argument("must be above 0");
    }
    return e;
}`
const STREAK = cpp`int longest_streak(const Diary& diary) {
    std::set<int> days;
    for (const Entry& e : diary) {
        days.insert(e.day);
    }
    int best = 0, current = 0, before = -1;
    for (int d : days) {
        current = d == before + 1 ? current + 1 : 1;
        best = std::max(best, current);
        before = d;
    }
    return best;
}`
const LOAD = cpp`struct Loaded {
    Diary diary;
    std::vector<std::string> problems;
};

Loaded load(std::istream& in) {
    Loaded result;
    std::string line;
    int number = 0;
    while (std::getline(in, line)) {
        number++;
        if (line.empty()) {
            continue;
        }
        try {
            result.diary.push_back(parse_entry(line));
        } catch (const std::invalid_argument& e) {
            result.problems.push_back(std::format("line {}: {}", number, e.what()));
        }
    }
    return result;
}`
const join = (...parts) => parts.join('\n\n')
const SAMPLE = 'Diary diary = {{1, "running", 30}, {2, "chess", 45}, {2, "running", 25}, {4, "chess", 60}};'

export default makeTopic({
  id: 'capstone_planning',
  title: 'Plan your own project',
  paragraphs: [
    'You have built an adventure, an opponent for a game, and a language. The next program should be **yours**: something that you would like to have. This last project shows how to get from an idea to a program that works. As an example, we take a training diary.',
    '**1. Say in three sentences what it does.** "I write down each day what I have practised, and for how long. The program shows me how much time I spend on what. And it tells me how many days in a row I have kept it up." Everything else waits for later. A small program that is finished is worth more than a large one that isn\'t.',
    `**2. Think about the data.** What does the program have to remember? Here it is a list of entries:\n\n\`\`\`cpp\n${ENTRY}\n\`\`\``,
    '**3. Write small functions**, and try out each at once. Begin with those that need no input. **4. Test them**, above all at the edges: an empty diary, only one entry, the first and the last day. **5. Think about what can go wrong**, and say it clearly. **6. Tidy up**: when a file gets long, make several out of it.',
    'Choose the simplest tool that does the job. A struct and a few functions are often enough. A class pays off if it has rules to protect, and inheritance if there really are several kinds.',
    'On your own computer, you need a compiler, such as Clang, GCC or Visual Studio. CodeQuest has always watched over your memory for you. On your own computer, you must **switch these checks on** yourself:\n\n```text\ng++ -std=c++20 -Wall -Wextra -g\n  -fsanitize=address,undefined\n  main.cpp -o diary\n```\n\nType it all in one line. `-Wall -Wextra` shows warnings, and `-fsanitize` stops the program at the first mistake with memory, and tells you the line. Always use it while you are building. (With GCC on Windows, it works in WSL, the Linux inside of Windows.)',
    'To keep something for the next time, a program writes it into a file. `std::ofstream out("diary.txt");` from `<fstream>` opens one for writing, and `std::ifstream in("diary.txt");` one for reading. With `if (!in)`, you find out whether that worked. After that, both behave like `std::cout` and `std::cin`, and they close by themselves when they end.',
    'And when you get stuck? Make the problem smaller, until something works. Then add one thing after the other.',
  ],
  sandboxCode: fnProgram(join(ENTRY, PER_KIND, BAR), `${SAMPLE}\nfor (const auto& [kind, minutes] : minutes_per_kind(diary)) {\n    std::cout << std::format("{:<9}{:>4} {}\\n", kind, minutes, bar(minutes));\n}`, ['format', 'map', ...H]),
  sandboxSnippets: [
    snippet('What goes wrong', fnProgram(join(ENTRY, PARSE), cpp`for (std::string line : {"3;running;30", "3;running", "x;chess;5", "3;;5"}) {
    try {
        Entry e = parse_entry(line);
        std::cout << "day " << e.day << ": " << e.kind << "\n";
    } catch (const std::invalid_argument& e) {
        std::cout << line << " -> " << e.what() << "\n";
    }
}`, ['algorithm', 'cctype', 'stdexcept', ...H])),
  ],
  readMore: { label: 'Learn C++: where to go from here', url: 'https://www.learncpp.com/', source: 'learncpp.com' },
  challenges: [
    fnTask('easy', 'An entry as a line', {
      prompt: 'Write `to_line`, which turns an entry into a line for saving: `2;chess;45`.',
      headers: ['format', ...H],
      above: ENTRY,
      write: TO_LINE,
      main: `${SAMPLE}\nfor (const Entry& e : diary) {\n    std::cout << to_line(e) << "\\n";\n}`,
      hint: '`std::format("{};{};{}", ...)`',
      shows: '1;running;30\n2;chess;45\n2;running;25\n4;chess;60',
      calls: [['to_line({10, "a b", 1})', '"10;a b;1"']],
    }),
    fnTask('easy', 'How much of what?', {
      prompt: 'Write `minutes_per_kind`, which returns a map from the kind to the sum of its minutes.',
      headers: ['map', ...H],
      above: ENTRY,
      write: PER_KIND,
      main: `${SAMPLE}\nfor (const auto& [kind, minutes] : minutes_per_kind(diary)) {\n    std::cout << kind << " " << minutes << "\\n";\n}`,
      hint: '`sums[e.kind] += e.minutes;`',
      shows: 'chess 105\nrunning 55',
      calls: [['minutes_per_kind({}).size()', 0]],
    }),
    fnTask('easy', 'A bar for the eye', {
      prompt: 'Write `bar`, which returns one `#` for every 10 minutes that were **begun**: 1 to 10 minutes give one, 11 give two, and 0 give none.',
      headers: ['string'],
      write: BAR,
      main: 'std::cout << bar(30) << "\\n" << bar(31) << "\\n";',
      hint: 'If you add 9 before you divide by 10, it is rounded up.',
      shows: '###\n####',
      calls: [['bar(0)', '""'], ['bar(1)', '"#"'], ['bar(10)', '"#"'], ['bar(11)', '"##"']],
    }),
    fnTask('medium', 'From a line to an entry', {
      prompt: 'Write `parse_entry`, the way back from `to_line`. If something is wrong, throw a `std::invalid_argument` with a text that helps (you choose it). Wrong are: another number of semicolons than two, an empty kind, a day or minutes that aren\'t whole numbers above 0 (only digits, at most 6).',
      headers: ['algorithm', 'cctype', 'format', 'stdexcept', ...H],
      above: join(ENTRY, TO_LINE),
      write: PARSE,
      main: cpp`Entry e = parse_entry("12;playing the piano;40");
std::cout << e.day << " " << e.kind << " " << e.minutes << "\n";
try {
    parse_entry("12;piano;forty");
} catch (const std::invalid_argument&) {
    std::cout << "refused\n";
}`,
      hint: 'A function of its own for a number that throws saves you half of the checks.',
      shows: '12 playing the piano 40\nrefused',
      calls: [['parse_entry(to_line({3, "x", 7})) == Entry{3, "x", 7}', true]],
      tests: ['"1;a"', '"1;a;2;3"', '"1;;2"', '"0;a;2"', '"1;a;0"', '"-1;a;2"', '""', '"1;a;2 "'].map((line) => throws(`parse_entry(${line})`, 'std::invalid_argument')),
    }),
    fnTask('medium', 'Days in a row', {
      prompt: 'Write `longest_streak`, which returns how many days in a row there was at least one entry, at the best time. The entries may be in any order, and there may be several for a day.',
      headers: ['algorithm', 'set', ...H],
      above: ENTRY,
      write: STREAK,
      main: cpp`std::cout << longest_streak({{5, "a", 1}, {1, "a", 1}, {2, "b", 1}, {2, "a", 1}, {3, "a", 1}, {6, "a", 1}}) << "\n";`,
      hint: 'A `std::set<int>` with the days brings order in and takes the doubles out. Then count as long as a day follows the one before.',
      shows: '3',
      calls: [['longest_streak({})', 0], ['longest_streak({{9, "a", 1}})', 1], ['longest_streak({{1, "a", 1}, {3, "a", 1}, {4, "a", 1}})', 2]],
    }),
    fnTask('medium', 'Load, and be kind', {
      prompt: 'Write `load(in)`, which reads a whole diary. One broken line shouldn\'t spoil everything: return a struct `Loaded` with the `diary` of all good lines, and `problems`, a vector of texts such as `line 3: ` followed by what `parse_entry` says (`e.what()`). Empty lines are skipped, but count.',
      headers: L,
      above: join(ENTRY, TO_LINE, PARSE),
      write: LOAD,
      main: cpp`Loaded l = load(std::cin);
std::cout << l.diary.size() << " entries\n";
for (const std::string& p : l.problems) {
    std::cout << p << "\n";
}`,
      hint: 'The `try` stands inside the loop, so it goes on after a broken line.',
      input: '1;running;30\n\n2;chess\n2;chess;45\n3;chess;many\n',
      shows: '2 entries\nline 3: two semicolons are needed\nline 5: not a number: many',
      again: { input: '1;a;1\n', shows: '1 entries' },
      tests: [after('std::istringstream in("5;x;6\\n?")', 'Loaded l = load(in)', 'l.diary == Diary({{5, "x", 6}}) && l.problems.size() == 1')],
    }),
    fnTask('hard', 'Test it yourself', {
      prompt: 'Someone else has written `longest_streak`, in four versions. Only one is right. Write `is_right(f)`, which tests a version with diaries that you make yourself, and returns `true` only if all results are right. Think of the edges: empty, one entry, two on the same day, a wrong order, a gap, and the longest streak at the beginning or at the end.',
      headers: ['algorithm', 'functional', 'set', ...H],
      above: join(ENTRY, STREAK, cpp`int version1(const Diary& d) {
    return d.empty() ? 0 : longest_streak(d);
}

// Forgets the order
int version2(const Diary& d) {
    int best = 0, current = 0, before = -1;
    for (const Entry& e : d) {
        current = e.day == before + 1 ? current + 1 : e.day == before ? current : 1;
        best = std::max(best, current);
        before = e.day;
    }
    return best;
}

// Only looks at the last streak
int version3(const Diary& d) {
    std::set<int> days;
    for (const Entry& e : d) days.insert(e.day);
    int current = 0, before = -1;
    for (int day : days) {
        current = day == before + 1 ? current + 1 : 1;
        before = day;
    }
    return current;
}

// Counts two entries on the same day twice
int version4(const Diary& d) {
    std::vector<int> days;
    for (const Entry& e : d) days.push_back(e.day);
    std::ranges::sort(days);
    int best = 0, current = 0, before = -1;
    for (int day : days) {
        current = day <= before + 1 && before > 0 ? current + 1 : 1;
        best = std::max(best, current);
        before = day;
    }
    return best;
}`),
      write: cpp`bool is_right(const std::function<int(const Diary&)>& f) {
    auto on = [](const std::vector<int>& days) {
        Diary d;
        for (int day : days) {
            d.push_back({day, "x", 10});
        }
        return d;
    };
    return f({}) == 0 && f(on({5})) == 1 && f(on({5, 5})) == 1 && f(on({3, 1, 2})) == 3 && f(on({1, 3})) == 1
        && f(on({1, 2, 3, 7})) == 3 && f(on({1, 5, 6, 7})) == 3;
}`,
      main: 'std::cout << std::boolalpha << is_right(version1) << " " << is_right(version2) << " " << is_right(version3) << " " << is_right(version4) << "\\n";',
      hint: 'A small helper that makes a diary from a list of days keeps the tests short.',
      shows: 'true false false false',
      tests: [
        ['It finds one that always gives 1', after('int one = 1', '(void)one', '!is_right([](const Diary&) { return 1; })')[1]],
        ['It finds one that forgets the last streak', after('int one = 1', '(void)one', '!is_right([](const Diary& d) { std::set<int> s; for (const Entry& e : d) s.insert(e.day); int best = 0, c = 0, b = -1; for (int x : s) { if (x == b + 1) { c++; } else { best = std::max(best, c); c = 1; } b = x; } return s.size() == 1 ? 1 : best; })')[1]],
      ],
      typedOk: true,
    }),
    fnTask('hard', 'The best week', {
      prompt: 'Days 1 to 7 are week 1, days 8 to 14 week 2, and so on. Write `best_week`, which returns a `std::optional<Week>` with the number of the week with the most minutes, and their sum. For several, the first one counts. If the diary is empty, it returns nothing. Then write `report`, which returns a text: `Your best week: 2 (75 minutes)` or `Nothing yet.`.',
      headers: ['format', 'map', 'optional', ...H],
      above: join(ENTRY, cpp`struct Week {
    int number = 0, minutes = 0;
};`),
      write: cpp`std::optional<Week> best_week(const Diary& diary) {
    std::map<int, int> sums;
    for (const Entry& e : diary) {
        sums[(e.day - 1) / 7 + 1] += e.minutes;
    }
    std::optional<Week> best;
    for (const auto& [number, minutes] : sums) {
        if (!best || minutes > best->minutes) {
            best = Week{number, minutes};
        }
    }
    return best;
}

std::string report(const Diary& diary) {
    if (auto w = best_week(diary)) {
        return std::format("Your best week: {} ({} minutes)", w->number, w->minutes);
    }
    return "Nothing yet.";
}`,
      main: cpp`std::cout << report({{7, "a", 50}, {8, "a", 30}, {14, "b", 45}, {15, "a", 60}}) << "\n" << report({}) << "\n";`,
      hint: 'The week of a day is `(day - 1) / 7 + 1`. A map from the week to the sum stays in order, so with `>` the first best one wins.',
      shows: 'Your best week: 2 (75 minutes)\nNothing yet.',
      calls: [['best_week({{1, "a", 5}, {8, "a", 5}})->number', 1], ['best_week({{21, "a", 5}})->number', 3], ['best_week({}).has_value()', false]],
    }),
    fnTask('expert', 'The first version', {
      prompt: 'Put it together to a program that somebody can use. It reads commands, a line for each. `add 3 chess 45` adds an entry (the kind may have several words: the first is the day, and the last the minutes) and shows `noted`. `show` shows a line for each kind, in the order of the alphabet: `chess     105 ###########`, with the kind on the left in 9 places, the minutes on the right in 4, a space, and the bar. `streak` shows `3 days in a row`. `save` shows all lines. `quit` ends. If an entry is wrong, or a command unknown, show `Sorry: ` and the reason: for `add`, whatever `parse_entry` says, and otherwise `I don\'t know abc`. Empty lines do nothing. Tip: turn the command into a line with semicolons, and let `parse_entry` check it.',
      headers: [...L, 'set'],
      starter: fnProgram(join(ENTRY, TO_LINE, PER_KIND, BAR, PARSE, STREAK), '', [...L, 'set']),
      answer: fnProgram(join(ENTRY, TO_LINE, PER_KIND, BAR, PARSE, STREAK, cpp`Entry entry_from(const std::string& rest) {
    std::size_t first = rest.find(' '), last = rest.rfind(' ');
    if (first == last) {
        throw std::invalid_argument("two semicolons are needed");
    }
    return parse_entry(rest.substr(0, first) + ";" + rest.substr(first + 1, last - first - 1) + ";" + rest.substr(last + 1));
}`), cpp`Diary diary;
std::string line;
while (std::getline(std::cin, line) && line != "quit") {
    std::size_t space = line.find(' ');
    std::string command = line.substr(0, space);
    try {
        if (command == "add") {
            diary.push_back(entry_from(space == std::string::npos ? "" : line.substr(space + 1)));
            std::cout << "noted\n";
        } else if (command == "show") {
            for (const auto& [kind, minutes] : minutes_per_kind(diary)) {
                std::cout << std::format("{:<9}{:>4} {}\n", kind, minutes, bar(minutes));
            }
        } else if (command == "streak") {
            std::cout << longest_streak(diary) << " days in a row\n";
        } else if (command == "save") {
            for (const Entry& e : diary) {
                std::cout << to_line(e) << "\n";
            }
        } else if (!command.empty()) {
            throw std::invalid_argument("I don't know " + command);
        }
    } catch (const std::invalid_argument& e) {
        std::cout << "Sorry: " << e.what() << "\n";
    }
}`, [...L, 'set']),
      hint: 'Cut off the command at the first space. For `add`, the first and the last space of the rest separate the day, the kind and the minutes. One `try` around everything in the loop is enough.',
      input: 'add 1 chess 45\nadd 2 long walk 30\nadd 2 chess 60\n\nshow\nadd 3 chess much\ndance\nstreak\nsave\nquit\nshow\n',
      shows: 'noted\nnoted\nnoted\nchess     105 ###########\nlong walk  30 ###\nSorry: not a number: much\nSorry: I don\'t know dance\n2 days in a row\n1;chess;45\n2;long walk;30\n2;chess;60',
      again: { input: 'streak\nadd 5 x 1\nadd 0 x 1\nshow\n', shows: '0 days in a row\nnoted\nSorry: must be above 0\nx           1 #' },
    }),
    filesTask('expert', 'Ready to grow', {
      prompt: 'Now take the program apart into files. `diary.h` holds the struct `Entry` and the promises, and `diary.cpp` the bodies, all in the namespace `diary`. The class `Book` protects the rules: `add(entry)` throws a `std::invalid_argument` if the day or the minutes aren\'t above 0 or the kind is empty. `entries()` returns the entries, always sorted by day (those of the same day in the order in which they came), and `total()` the sum of all minutes. `main.cpp` contains the tests, and should show `all fine`.',
      files: {
        'diary.h': header('diary.h', cpp`namespace diary {

struct Entry {
    int day = 0;
    std::string kind;
    int minutes = 0;
};

class Book {
public:
    void add(const Entry& e);
    const std::vector<Entry>& entries() const { return entries_; }
    int total() const;

private:
    std::vector<Entry> entries_;
};

}`, ['string', 'vector']),
        'diary.cpp': unit(['algorithm', 'stdexcept', '"diary.h"'], cpp`namespace diary {

void Book::add(const Entry& e) {
    if (e.day <= 0 || e.minutes <= 0 || e.kind.empty()) {
        throw std::invalid_argument("this entry makes no sense");
    }
    auto place = std::ranges::upper_bound(entries_, e.day, {}, &Entry::day);
    entries_.insert(place, e);
}

int Book::total() const {
    int sum = 0;
    for (const Entry& e : entries_) {
        sum += e.minutes;
    }
    return sum;
}

}`),
        'main.cpp': unit(['iostream', 'stdexcept', '"diary.h"'], cpp`int failed = 0;

void check(const std::string& what, bool fine) {
    if (!fine) {
        failed++;
        std::cout << "WRONG: " << what << "\n";
    }
}

int main() {
    diary::Book book;
    check("empty", book.entries().empty() && book.total() == 0);
    book.add({5, "chess", 30});
    book.add({2, "running", 20});
    book.add({5, "piano", 10});
    check("total", book.total() == 60);
    check("sorted", book.entries()[0].day == 2);
    check("same day", book.entries()[1].kind == "chess" && book.entries()[2].kind == "piano");
    bool refused = false;
    try {
        book.add({1, "", 5});
    } catch (const std::invalid_argument&) {
        refused = true;
    }
    check("refused", refused && book.entries().size() == 3);
    std::cout << (failed == 0 ? "all fine" : "not yet") << "\n";
}`),
      },
      starter: { 'diary.h': '#pragma once\n\n#include <string>\n#include <vector>\n\nnamespace diary {\n\n// Entry, and the promises of Book\n\n}', 'diary.cpp': '#include "diary.h"\n\nnamespace diary {\n\n// The bodies of add and total\n\n}' },
      hint: 'For the right place, go back from the end as long as the day before is larger, and `insert` there. Or push it back and use `std::ranges::stable_sort`.',
      shows: 'all fine',
      tests: [
        after('diary::Book b', 'b.add({3, "a", 1}); b.add({1, "b", 2}); b.add({2, "c", 3})', 'b.entries()[0].kind == "b" && b.entries()[2].kind == "a" && b.total() == 6'),
        ['A day of 0 throws', after('diary::Book b; bool thrown = false', 'try { b.add({0, "a", 1}); } catch (const std::invalid_argument&) { thrown = true; }', 'thrown && b.entries().empty()')[1]],
        ['The bodies are in diary.cpp', matches('Book::add')],
      ],
      typedOk: true,
    }),
  ],
  questions: [
    mc('What comes first in a project of your own?', ['A few sentences about what the program does', 'The fastest algorithm', 'A nice logo', 'The last function'], 0, 'Whatever isn\'t in these sentences waits for later.'),
    mc('Why should the first version be small?', ['It gets finished, and can grow from there', 'C++ allows only small programs', 'Large programs are always wrong', 'Then it needs no tests'], 0, 'A small program that works is worth more than half of a large one.'),
    mc('When does a class pay off, compared with a simple struct?', ['If there are rules that must always hold', 'Always', 'If there are more than three members', 'Never'], 0, 'Like the diary, in which only entries that make sense may stand.'),
    mc('What does `-fsanitize=address` do on your own computer?', ['It stops the program at a mistake with memory, and says where', 'It frees all memory by itself', 'It makes the program smaller', 'It repairs the mistakes'], 0, 'It only finds mistakes. Repairing them is up to you.'),
    mc('And if you forget to switch these checks on?', ['A mistake with memory may go unnoticed, and do harm later', 'The program can\'t be compiled', 'Nothing, C++ always checks', 'Then `new` doesn\'t work'], 0, 'C++ itself doesn\'t check. With vectors and smart pointers, such mistakes are rare, but not impossible.'),
    mc('How do you find out whether a `std::ifstream in("diary.txt")` could be opened?', ['if (!in)', 'in.open_ok()', 'It always can', 'try and wait'], 0, 'Just as you find out whether reading a number has worked.'),
    mc('Who closes the file of a `std::ofstream`?', ['Its destructor, by itself', 'You, always', 'Nobody', 'The compiler'], 0, 'The same idea as with memory: whoever owns it cleans up.', fnGives('open closed', 'struct File { File() { std::cout << "open "; } ~File() { std::cout << "closed"; } };', '{\n    File f;\n}')),
    mc('You are stuck. What helps most?', ['Make the problem smaller, until something works', 'Write everything anew', 'Change several places at once', 'Give up'], 0, 'And then add one thing after the other.'),
    qShort('Which header do you need for files, with `std::ifstream` and `std::ofstream`? Write it without the angled brackets.', 'fstream', '`#include <fstream>`'),
  ],
})
