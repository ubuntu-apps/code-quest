// Templates, exceptions and bigger programs side quest (medium): The high score list. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, gives, makeProject, mc, snippet, throws } from '../_builders.mjs'

const H = ['algorithm', 'format', 'sstream', 'stdexcept', 'string', 'vector']
const SCORE = cpp`struct Score {
    std::string name;
    int points = 0;
    bool operator==(const Score&) const = default;
};

using Scores = std::vector<Score>;`
const SORT = cpp`// The best first. For equal points, the older one stays in front.
void sort_scores(Scores& scores) {
    std::ranges::stable_sort(scores, [](const Score& a, const Score& b) { return a.points > b.points; });
}`
const BASE = `${SCORE}\n\n${SORT}`
const SAMPLE = 'Scores scores = {{"Ann", 120}, {"Ben", 95}, {"Kim", 300}};'

export default makeProject('medium', {
  id: 'proj_highscores',
  title: 'The high score list',
  paragraphs: [
    'After each game, the best players appear on the screen:',
    '```text\n 1. Kim       300\n 2. Ann       120\n 3. Ben        95\n```',
    'The list has to survive until the next day, so it is stored as text and read again. Perhaps someone has changed the file by hand in the meantime. So the program checks each line, and says exactly what is wrong.',
    'You build it from small functions: sort, show, save, load, and add a new score.',
  ],
  sandboxCode: fnProgram(BASE, `${SAMPLE}\nsort_scores(scores);\nint place = 0;\nfor (const Score& s : scores) {\n    place++;\n    std::cout << std::format("{:>2}. {:<8}{:>5}\\n", place, s.name, s.points);\n}`, H),
  sandboxSnippets: [
    snippet('Equal points', fnProgram(BASE, cpp`Scores scores = {{"Ann", 50}, {"Ben", 70}, {"Kim", 50}};
sort_scores(scores);
for (const Score& s : scores) {
    std::cout << s.name << " ";
}
std::cout << "\n";`, H)),
  ],
  challenges: [
    fnTask('easy', 'The list on the screen', {
      prompt: 'Write `show`, which shows the scores in the order in which they stand: the place on the right in 2 places, a dot and a space, the name on the left in 8 places, and the points on the right in 5.',
      headers: H,
      above: BASE,
      write: cpp`void show(const Scores& scores) {
    int place = 0;
    for (const Score& s : scores) {
        place++;
        std::cout << std::format("{:>2}. {:<8}{:>5}\n", place, s.name, s.points);
    }
}`,
      main: `${SAMPLE}\nsort_scores(scores);\nshow(scores);`,
      hint: '`std::format("{:>2}. {:<8}{:>5}\\n", place, s.name, s.points)`',
      shows: ' 1. Kim       300\n 2. Ann       120\n 3. Ben        95',
      again: { swap: [['"Ben", 95', '"Bo", 1200']], shows: ' 1. Bo       1200\n 2. Kim       300\n 3. Ann       120' },
    }),
    fnTask('easy', 'Save them', {
      prompt: 'Write `save(out, scores)`, which writes a line `name;points` for each score to a `std::ostream&`. It then works with the screen, a text and a file.',
      headers: H,
      above: BASE,
      write: cpp`void save(std::ostream& out, const Scores& scores) {
    for (const Score& s : scores) {
        out << s.name << ";" << s.points << "\n";
    }
}`,
      main: `${SAMPLE}\nsave(std::cout, scores);`,
      hint: 'Write `out` where `std::cout` would stand.',
      shows: 'Ann;120\nBen;95\nKim;300',
      tests: [after('std::ostringstream out', 'save(out, {{"x", 1}})', 'out.str() == "x;1\\n"')],
    }),
    fnTask('medium', 'A new score', {
      prompt: 'Write `add_score(scores, score, limit)`. The list is sorted, and stays so. The new one comes **behind** all with equal points. After that, only the best `limit` remain. The function returns the place of the new one, from 1, or 0 if it didn\'t get onto the list.',
      headers: H,
      above: BASE,
      write: cpp`int add_score(Scores& scores, const Score& score, int limit) {
    int at = 0;
    while (at < static_cast<int>(scores.size()) && scores[at].points >= score.points) {
        at++;
    }
    if (at >= limit) {
        return 0;
    }
    scores.insert(scores.begin() + at, score);
    if (static_cast<int>(scores.size()) > limit) {
        scores.pop_back();
    }
    return at + 1;
}`,
      main: cpp`Scores scores = {{"Kim", 300}, {"Ann", 120}, {"Ben", 95}};
std::cout << add_score(scores, {"Lea", 120}, 3) << " " << add_score(scores, {"Tom", 5}, 3) << "\n";
for (const Score& s : scores) {
    std::cout << s.name << " ";
}
std::cout << "\n";`,
      hint: 'Look for the first place whose points are smaller. If it is `limit` or more, there is nothing to do.',
      shows: '3 0\nKim Ann Lea',
      tests: [after('Scores s', 'int a = add_score(s, {"x", 5}, 2), b = add_score(s, {"y", 9}, 2), c = add_score(s, {"z", 7}, 2)', 'a == 1 && b == 1 && c == 2 && s.size() == 2 && s[1].name == "z"')],
    }),
    fnTask('medium', 'Load with checks', {
      prompt: 'Write `load(in)`, which reads the lines from a `std::istream&`, and returns the scores sorted. A line without exactly one semicolon, with an empty name, or whose points aren\'t a whole number from 0 (only digits, at most 9) throws a `BadFile` (is ready) with `line 2 is broken: ...`, with the line in place of the dots.',
      headers: ['cctype', ...H],
      above: `${BASE}\n\n${cpp`class BadFile : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};`}`,
      write: cpp`bool is_number(const std::string& text) {
    return !text.empty() && text.size() <= 9 && std::ranges::all_of(text, [](char c) { return std::isdigit(c); });
}

Scores load(std::istream& in) {
    Scores scores;
    std::string line;
    int number = 0;
    while (std::getline(in, line)) {
        number++;
        std::size_t at = line.find(';');
        if (at == std::string::npos || at == 0 || !is_number(line.substr(at + 1))) {
            throw BadFile(std::format("line {} is broken: {}", number, line));
        }
        scores.push_back({line.substr(0, at), std::stoi(line.substr(at + 1))});
    }
    sort_scores(scores);
    return scores;
}`,
      main: cpp`try {
    for (const Score& s : load(std::cin)) {
        std::cout << s.name << " " << s.points << "\n";
    }
} catch (const BadFile& e) {
    std::cout << e.what() << "\n";
}`,
      hint: 'If the part behind the first semicolon consists only of digits, there can\'t be a second one in it.',
      input: 'Ann;5\nBen;70\n',
      shows: 'Ben 70\nAnn 5',
      again: [{ input: 'Ann;5\nBen;7;0\n', shows: 'line 2 is broken: Ben;7;0' }, { input: ';5\n', shows: 'line 1 is broken: ;5' }, { input: 'Ann;\n', shows: 'line 1 is broken: Ann;' }],
      tests: [throws('[] { std::istringstream in("x;-1"); return load(in); }()', 'BadFile')],
    }),
    fnTask('hard', 'The best by any measure', {
      prompt: 'Other lists need the same: the longest words, the fastest runners. Write a class template `Top<T, Better>`, which keeps the best `limit` things. Its constructor takes the limit and a function `better(a, b)`. `add(thing)` returns whether it got onto the list, and `all()` returns them, the best first. For equal ones, the older stays in front. If the limit isn\'t above 0, the constructor throws a `std::invalid_argument`. Because of the constructor, the compiler can find `Better` by itself, but not `T`. So write a function `make_top<T>(limit, better)`, which returns such an object.',
      headers: ['algorithm', 'stdexcept', 'string', 'utility', 'vector'],
      write: cpp`template <class T, class Better>
class Top {
public:
    Top(int limit, Better better) : limit_(limit), better_(std::move(better)) {
        if (limit <= 0) {
            throw std::invalid_argument("the limit must be above 0");
        }
    }

    bool add(const T& thing) {
        int at = 0;
        while (at < static_cast<int>(things_.size()) && !better_(thing, things_[at])) {
            at++;
        }
        if (at >= limit_) {
            return false;
        }
        things_.insert(things_.begin() + at, thing);
        if (static_cast<int>(things_.size()) > limit_) {
            things_.pop_back();
        }
        return true;
    }

    const std::vector<T>& all() const { return things_; }

private:
    int limit_;
    Better better_;
    std::vector<T> things_;
};

template <class T, class Better>
Top<T, Better> make_top(int limit, Better better) {
    return {limit, std::move(better)};
}`,
      main: cpp`auto longest = make_top<std::string>(2, [](const std::string& a, const std::string& b) { return a.size() > b.size(); });
for (std::string w : {"tea", "coffee", "jam", "juice", "cookie"}) {
    longest.add(w);
}
for (const std::string& w : longest.all()) {
    std::cout << w << " ";
}
std::cout << "\n";`,
      hint: 'The new thing goes to the first place whose thing it is better than. So equal ones stay in front of it.',
      shows: 'coffee cookie',
      tests: [throws('make_top<int>(0, [](int a, int b) { return a > b; })', 'std::invalid_argument'), after('auto t = make_top<int>(1, [](int a, int b) { return a < b; })', 'bool a = t.add(5), b = t.add(5), c = t.add(3)', 'a && !b && c && t.all()[0] == 3')],
    }),
    fnTask('expert', 'The whole program', {
      prompt: 'First comes the stored list: lines `name;points` up to a line `---`. Then come commands: `add Ann 50` adds a score (names have no spaces here) and shows `place 2` or `not on the list`. `show` shows the list like `1. Kim 300`. `save` shows it as `Kim;300`. The list has at most 3 places, also when loading. Broken lines in the stored list are skipped, and how many they were is shown once after the `---`: `skipped 2`, but only if there were any. Points have 1 to 9 digits.',
      headers: ['cctype', ...H],
      starter: fnProgram(BASE, '', ['cctype', ...H]),
      answer: fnProgram(`${BASE}\n\n${cpp`const std::size_t LIMIT = 3;

bool is_number(const std::string& text) {
    return !text.empty() && text.size() <= 9 && std::ranges::all_of(text, [](char c) { return std::isdigit(c); });
}

void add_score(Scores& scores, const Score& s) {
    scores.push_back(s);
    sort_scores(scores);
    if (scores.size() > LIMIT) {
        scores.pop_back();
    }
}`}`, cpp`Scores scores;
std::string line;
int skipped = 0;
while (std::getline(std::cin, line) && line != "---") {
    std::size_t at = line.find(';');
    if (at == std::string::npos || at == 0 || !is_number(line.substr(at + 1))) {
        skipped++;
    } else {
        add_score(scores, {line.substr(0, at), std::stoi(line.substr(at + 1))});
    }
}
if (skipped > 0) {
    std::cout << "skipped " << skipped << "\n";
}
std::string command;
while (std::cin >> command) {
    if (command == "add") {
        Score s;
        std::cin >> s.name >> s.points;
        auto place = std::ranges::count_if(scores, [&s](const Score& other) { return other.points >= s.points; }) + 1;
        add_score(scores, s);
        std::cout << (place > static_cast<int>(LIMIT) ? "not on the list" : std::format("place {}", place)) << "\n";
    } else {
        int place = 0;
        for (const Score& s : scores) {
            place++;
            std::cout << (command == "show" ? std::format("{}. {} {}\n", place, s.name, s.points) : std::format("{};{}\n", s.name, s.points));
        }
    }
}`, ['cctype', ...H]),
      hint: 'The same function adds a score while loading and for `add`. The place is one more than the number of those with at least as many points.',
      input: 'Ann;120\nBen\nKim;300\n---\nadd Lea 200\nadd Tom 5\nadd Ann 120\nshow\nsave\n',
      shows: 'skipped 1\nplace 2\nnot on the list\nnot on the list\n1. Kim 300\n2. Lea 200\n3. Ann 120\nKim;300\nLea;200\nAnn;120',
      again: { input: 'a;1\nb;2\nc;3\nd;4\n---\nshow\nadd e 3\nsave\n', shows: '1. d 4\n2. c 3\n3. b 2\nplace 3\nd;4\nc;3\ne;3' },
    }),
  ],
  questions: [
    mc('Why does `save` take a `std::ostream&` instead of using `std::cout`?', ['It then works with a text and a file as well', 'It is faster', 'It is a must', 'So that nothing is shown'], 0, 'And it can be tested with a `std::ostringstream`.'),
    mc('What does `stable_sort` do better than `sort` here?', ['Those with equal points keep their order', 'It is always faster', 'It sorts names too', 'Nothing'], 0, 'Whoever had the points first stays in front.', fnGives('Ben Ann Kim', BASE, 'Scores s = {{"Ann", 50}, {"Ben", 70}, {"Kim", 50}};\nsort_scores(s);\nfor (const Score& x : s) std::cout << x.name << " ";', H)),
    mc('What does a good error for a broken file say?', ['Which line it is, and what is in it', 'Only "error"', 'Nothing', 'The size of the file'], 0, 'Then it can be repaired.'),
    mc('What does `{:>5}` in `std::format` do?', ['It puts the value on the right in 5 places', 'It shows 5 values', 'It asks whether it is larger than 5', 'It rounds to 5 places'], 0, 'So numbers stand neatly below each other.', gives('|   42|', 'std::cout << std::format("|{:>5}|", 42);', ['format'])),
    mc('Why check the points before `std::stoi`?', ['`std::stoi("7;0")` would simply give 7', 'std::stoi is slow', 'std::stoi can\'t do 0', 'Because of the name'], 0, 'It stops at the first character that doesn\'t fit.', gives('7', 'std::cout << std::stoi("7;0");', ['string'])),
    mc('What is `Better` in `Top<T, Better>`?', ['The type of a function that compares two things', 'A number', 'The best thing', 'The name of the list'], 0, 'So the same class works for points, words and times.'),
  ],
})
