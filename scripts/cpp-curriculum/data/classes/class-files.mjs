// Structs and classes: A class in its own files. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, files, filesExample, filesTask, header, makeTopic, matches, mc, qShort, snippet, unit } from '../_builders.mjs'

const COUNTER_H = header('counter.h', cpp`class Counter {
public:
    void up();
    int value() const;

private:
    int value_ = 0;
};`)
const COUNTER_CPP = unit(['"counter.h"'], cpp`void Counter::up() {
    value_++;
}

int Counter::value() const {
    return value_;
}`)
const main = (header, body, more = []) => `${['#include <iostream>', ...more.map((h) => `#include <${h}>`), `#include "${header}"`].join('\n')}\n\nint main() {\n${body.split('\n').map((l) => (l ? `    ${l}` : '')).join('\n')}\n}`
export default makeTopic({
  id: 'class_files',
  title: 'A class in its own files',
  paragraphs: [
    'A program with many classes gets long. So each class moves into files of its own. In CodeQuest, you write all files in one editor, and a line such as `// ---- counter.h ----` begins the next one.',
    'The **header** (`.h`) shows what the class can do: the class with its members, but of the functions only the first lines, each with a semicolon. The **source file** (`.cpp`) holds how they do it:',
    filesExample({ 'counter.h': COUNTER_H, 'counter.cpp': COUNTER_CPP, 'main.cpp': main('counter.h', cpp`Counter c;
c.up();
c.up();
std::cout << c.value() << "\n";`) }),
    'Outside the class, a function needs its full name: `Counter::up`, "the `up` of `Counter`". A `const` stands in both files. Default values stand only in the header.',
    'Whoever wants to use the class writes `#include "counter.h"`, with quotes, since it is a file of your own. The `.cpp` file is **never** included. The compiler translates each `.cpp` file by itself, and the **linker** joins the results.',
    '`#pragma once` at the top makes sure that a header counts only once, even if several other headers include it.',
    'Very short functions, such as getters, may stay in the header. In the header, always write `std::` and never `using namespace std;`, because everybody who includes it would get it too.',
    'If a function is in the header but in no `.cpp` file, the compiler is content, but the linker finds nothing: "undefined symbol".',
  ],
  sandboxCode: files({ 'counter.h': COUNTER_H, 'counter.cpp': COUNTER_CPP, 'main.cpp': main('counter.h', cpp`Counter c;
c.up();
std::cout << c.value() << "\n";`) }),
  sandboxSnippets: [
    snippet('Never written', files({ 'counter.h': COUNTER_H, 'counter.cpp': unit(['"counter.h"'], cpp`// Shows an error: up is promised in the header, but nobody wrote it.
int Counter::value() const {
    return value_;
}`), 'main.cpp': main('counter.h', cpp`Counter c;
c.up();
std::cout << c.value() << "\n";`) })),
    snippet('The name of the class is missing', files({ 'counter.h': COUNTER_H, 'counter.cpp': unit(['"counter.h"'], cpp`// Shows an error: up() alone is a function of its own, without value_.
void up() {
    value_++;
}

int Counter::value() const {
    return value_;
}`), 'main.cpp': main('counter.h', cpp`Counter c;
std::cout << c.value() << "\n";`) })),
  ],
  readMore: CPPREF('language/member_functions', 'cppreference: member functions'),
  challenges: [
    filesTask('easy', 'The full name', {
      prompt: 'In `lamp.cpp`, the functions don\'t know to which class they belong. Repair both.',
      files: {
        'lamp.h': header('lamp.h', cpp`class Lamp {
public:
    void toggle();
    bool is_on() const;

private:
    bool on_ = false;
};`),
        'lamp.cpp': unit(['"lamp.h"'], cpp`void Lamp::toggle() {
    on_ = !on_;
}

bool Lamp::is_on() const {
    return on_;
}`),
        'main.cpp': main('lamp.h', cpp`Lamp lamp;
lamp.toggle();
std::cout << std::boolalpha << lamp.is_on() << "\n";`),
      },
      starter: { 'lamp.cpp': unit(['"lamp.h"'], cpp`void toggle() {
    on_ = !on_;
}

bool is_on() const {
    return on_;
}`) },
      hint: 'Write `Lamp::` before the name of the function.',
      shows: 'true',
      tests: [after('Lamp l', 'l.toggle(); l.toggle()', '!l.is_on()')],
    }),
    filesTask('easy', 'Write what was promised', {
      prompt: 'The header is ready. Write `rectangle.cpp`: `area` is width times height, and `is_square` is true if both are equal.',
      files: {
        'rectangle.h': header('rectangle.h', cpp`struct Rectangle {
    double width = 0;
    double height = 0;

    double area() const;
    bool is_square() const;
};`),
        'rectangle.cpp': unit(['"rectangle.h"'], cpp`double Rectangle::area() const {
    return width * height;
}

bool Rectangle::is_square() const {
    return width == height;
}`),
        'main.cpp': main('rectangle.h', cpp`Rectangle r = {4, 5};
std::cout << r.area() << " " << std::boolalpha << r.is_square() << "\n";`),
      },
      starter: { 'rectangle.cpp': unit(['"rectangle.h"'], '// Write both functions here') },
      hint: '`double Rectangle::area() const { ... }`. Don\'t forget the `const`.',
      shows: '20 false',
      calls: [['Rectangle{3, 3}.is_square()', true], ['Rectangle{}.area()', 0]],
    }),
    filesTask('easy', 'The header', {
      prompt: 'This time `dog.cpp` is ready. Write the class in `dog.h`: the constructor, `bark` and the private member `name_`.',
      files: {
        'dog.h': header('dog.h', cpp`class Dog {
public:
    explicit Dog(const std::string& name);
    std::string bark() const;

private:
    std::string name_;
};`, ['string']),
        'dog.cpp': unit(['"dog.h"'], cpp`Dog::Dog(const std::string& name) : name_(name) {}

std::string Dog::bark() const {
    return name_ + ": Woof!";
}`),
        'main.cpp': main('dog.h', cpp`Dog rex("Rex");
std::cout << rex.bark() << "\n";`),
      },
      starter: { 'dog.h': header('dog.h', '// Write the class Dog here', ['string']) },
      hint: 'Take over the first line of each function, without `Dog::`, and with a semicolon at the end.',
      shows: 'Rex: Woof!',
      calls: [['Dog("Bo").bark()', '"Bo: Woof!"']],
    }),
    filesTask('medium', 'Move it out', {
      prompt: 'The class stands whole in `main.cpp`. Move it into `account.h` and `account.cpp`. In `main.cpp`, only `main` stays.',
      files: {
        'account.h': header('account.h', cpp`class Account {
public:
    bool withdraw(int cents);
    void deposit(int cents);
    int cents() const;

private:
    int cents_ = 0;
};`),
        'account.cpp': unit(['"account.h"'], cpp`bool Account::withdraw(int cents) {
    if (cents > cents_) {
        return false;
    }
    cents_ -= cents;
    return true;
}

void Account::deposit(int cents) {
    cents_ += cents;
}

int Account::cents() const {
    return cents_;
}`),
        'main.cpp': main('account.h', cpp`Account a;
a.deposit(500);
std::cout << std::boolalpha << a.withdraw(600) << " " << a.withdraw(200) << " " << a.cents() << "\n";`),
      },
      starter: {
        'account.h': null,
        'account.cpp': null,
        'main.cpp': cpp`#include <iostream>

class Account {
public:
    bool withdraw(int cents) {
        if (cents > cents_) {
            return false;
        }
        cents_ -= cents;
        return true;
    }

    void deposit(int cents) {
        cents_ += cents;
    }

    int cents() const {
        return cents_;
    }

private:
    int cents_ = 0;
};

int main() {
    Account a;
    a.deposit(500);
    std::cout << std::boolalpha << a.withdraw(600) << " " << a.withdraw(200) << " " << a.cents() << "\n";
}`,
      },
      hint: 'Begin the files with `// ---- account.h ----`, `// ---- account.cpp ----` and `// ---- main.cpp ----`. The header starts with `#pragma once`, and both other files include it.',
      shows: 'false true 300',
      calls: [['Account{}.cents()', 0]],
      tests: [['main.cpp includes account.h', matches('#include\\s+"account\\.h"')]],
    }),
    filesTask('medium', 'The missing piece', {
      prompt: 'The program compiles, but the linker finds one function nowhere. Write it: `minutes()` returns the full minutes.',
      files: {
        'watch.h': header('watch.h', cpp`class Watch {
public:
    void tick(int seconds);
    int minutes() const;

private:
    int seconds_ = 0;
};`),
        'watch.cpp': unit(['"watch.h"'], cpp`void Watch::tick(int seconds) {
    seconds_ += seconds;
}

int Watch::minutes() const {
    return seconds_ / 60;
}`),
        'main.cpp': main('watch.h', cpp`Watch w;
w.tick(150);
std::cout << w.minutes() << "\n";`),
      },
      starter: { 'watch.cpp': unit(['"watch.h"'], cpp`void Watch::tick(int seconds) {
    seconds_ += seconds;
}`) },
      hint: 'It belongs in `watch.cpp`: `int Watch::minutes() const { ... }`.',
      shows: '2',
      tests: [after('Watch w', 'w.tick(59)', 'w.minutes() == 0')],
    }),
    filesTask('medium', 'A default value', {
      prompt: '`greeting` should also work without a second argument, with `"Hello"`. The default value was written in the wrong file. Move it.',
      files: {
        'greeter.h': header('greeter.h', cpp`class Greeter {
public:
    std::string greeting(const std::string& name, const std::string& word = "Hello") const;
};`, ['string']),
        'greeter.cpp': unit(['"greeter.h"'], cpp`std::string Greeter::greeting(const std::string& name, const std::string& word) const {
    return word + ", " + name + "!";
}`),
        'main.cpp': main('greeter.h', cpp`Greeter g;
std::cout << g.greeting("Ana") << "\n" << g.greeting("Ben", "Bye") << "\n";`),
      },
      starter: {
        'greeter.h': header('greeter.h', cpp`class Greeter {
public:
    std::string greeting(const std::string& name, const std::string& word) const;
};`, ['string']),
        'greeter.cpp': unit(['"greeter.h"'], cpp`std::string Greeter::greeting(const std::string& name, const std::string& word = "Hello") const {
    return word + ", " + name + "!";
}`),
      },
      hint: '`main.cpp` only sees the header. So the default value must stand there, and only there.',
      shows: 'Hello, Ana!\nBye, Ben!',
      calls: [['Greeter{}.greeting("X")', '"Hello, X!"']],
    }),
    filesTask('hard', 'Two classes, two headers', {
      prompt: '`Playlist` uses `Song`. Write `playlist.h` and `playlist.cpp` with `add(song)` and `seconds()`. `song.h` is ready. A header includes itself what it needs.',
      files: {
        'song.h': header('song.h', cpp`struct Song {
    std::string title;
    int seconds = 0;
};`, ['string']),
        'playlist.h': header('playlist.h', cpp`class Playlist {
public:
    void add(const Song& song);
    int seconds() const;

private:
    std::vector<Song> songs_;
};`, ['vector', '"song.h"']),
        'playlist.cpp': unit(['"playlist.h"'], cpp`void Playlist::add(const Song& song) {
    songs_.push_back(song);
}

int Playlist::seconds() const {
    int sum = 0;
    for (const Song& s : songs_) {
        sum += s.seconds;
    }
    return sum;
}`),
        'main.cpp': main('playlist.h', cpp`Playlist p;
p.add({"Yesterday", 125});
p.add({"Imagine", 183});
std::cout << p.seconds() << "\n";`),
      },
      starter: { 'playlist.h': header('playlist.h', '// Write the class here'), 'playlist.cpp': unit(['"playlist.h"'], '// Write the functions here') },
      hint: '`playlist.h` includes `<vector>` and `"song.h"`. The private member is a `std::vector<Song>`.',
      shows: '308',
      calls: [['Playlist{}.seconds()', 0]],
    }),
    filesTask('hard', 'An operator in the header', {
      prompt: 'Write `money.h` and `money.cpp`: a struct `Money` with `cents` (0), and `operator+` and `operator<<` as functions outside the struct. 1205 cents are shown as `12.05`. In the header stand only their first lines. It needs `<ostream>`.',
      files: {
        'money.h': header('money.h', cpp`struct Money {
    int cents = 0;
};

Money operator+(const Money& a, const Money& b);
std::ostream& operator<<(std::ostream& out, const Money& m);`, ['ostream']),
        'money.cpp': unit(['"money.h"'], cpp`Money operator+(const Money& a, const Money& b) {
    return {a.cents + b.cents};
}

std::ostream& operator<<(std::ostream& out, const Money& m) {
    int rest = m.cents % 100;
    return out << m.cents / 100 << (rest < 10 ? ".0" : ".") << rest;
}`),
        'main.cpp': main('money.h', cpp`Money tea = {250}, cake = {955};
std::cout << tea + cake << "\n";`),
      },
      starter: { 'money.h': header('money.h', '// Write the struct and the first lines of the operators here', ['ostream']), 'money.cpp': unit(['"money.h"'], '// Write the operators here') },
      hint: 'These functions don\'t belong to the struct, so there is no `Money::` before their names.',
      shows: '12.05',
      calls: [['(Money{1} + Money{2}).cents', 3]],
    }),
    filesTask('expert', 'The inside stays secret', {
      prompt: 'Write a class `Grades` in `grades.h` and `grades.cpp`: `add(mark)` takes only marks from 1 to 10, `average()` returns the average (0 without marks), and `best()` the highest mark (0 without marks). Functions that only `grades.cpp` needs belong in a nameless `namespace { ... }` there, so that no other file can see them: write one such function `is_mark`.',
      files: {
        'grades.h': header('grades.h', cpp`class Grades {
public:
    void add(int mark);
    double average() const;
    int best() const;

private:
    std::vector<int> marks_;
};`, ['vector']),
        'grades.cpp': unit(['"grades.h"', 'algorithm'], cpp`namespace {
    bool is_mark(int n) {
        return n >= 1 && n <= 10;
    }
}

void Grades::add(int mark) {
    if (is_mark(mark)) {
        marks_.push_back(mark);
    }
}

double Grades::average() const {
    double sum = 0;
    for (int m : marks_) {
        sum += m;
    }
    return marks_.empty() ? 0 : sum / marks_.size();
}

int Grades::best() const {
    int highest = 0;
    for (int m : marks_) {
        highest = std::max(highest, m);
    }
    return highest;
}`),
        'main.cpp': main('grades.h', cpp`Grades g;
g.add(8);
g.add(9);
g.add(42);
std::cout << g.average() << " " << g.best() << "\n";`),
      },
      starter: { 'grades.h': header('grades.h', '// Write the class here', ['vector']), 'grades.cpp': unit(['"grades.h"'], '// Write the functions here') },
      hint: '`namespace { bool is_mark(int n) { ... } }` stands at the top of `grades.cpp`, and isn\'t mentioned in the header.',
      shows: '8.5 9',
      calls: [['Grades{}.average()', 0], ['Grades{}.best()', 0]],
      tests: [after('Grades g', 'g.add(0); g.add(1); g.add(10); g.add(11)', 'g.average() == 5.5'), ['is_mark is in a nameless namespace', matches('namespace\\s*\\{[\\s\\S]*is_mark')]],
    }),
    filesTask('expert', 'A program in three files', {
      prompt: 'Write the class `Stock` for a shop, in `stock.h` and `stock.cpp`. `add(name, count)` raises the count of an article, or makes a new one. `take(name, count)` lowers it and returns `true`, but only if there is enough. `count(name)` returns the count, 0 for unknown articles. `main` is ready and reads commands.',
      files: {
        'stock.h': header('stock.h', cpp`class Stock {
public:
    void add(const std::string& name, int count);
    bool take(const std::string& name, int count);
    int count(const std::string& name) const;

private:
    struct Item {
        std::string name;
        int count = 0;
    };

    int find(const std::string& name) const;

    std::vector<Item> items_;
};`, ['string', 'vector']),
        'stock.cpp': unit(['"stock.h"'], cpp`int Stock::find(const std::string& name) const {
    for (std::size_t i = 0; i < items_.size(); i++) {
        if (items_[i].name == name) {
            return static_cast<int>(i);
        }
    }
    return -1;
}

void Stock::add(const std::string& name, int count) {
    int i = find(name);
    if (i == -1) {
        items_.push_back({name, count});
    } else {
        items_[i].count += count;
    }
}

bool Stock::take(const std::string& name, int count) {
    int i = find(name);
    if (i == -1 || items_[i].count < count) {
        return false;
    }
    items_[i].count -= count;
    return true;
}

int Stock::count(const std::string& name) const {
    int i = find(name);
    return i == -1 ? 0 : items_[i].count;
}`),
        'main.cpp': main('stock.h', cpp`Stock stock;
std::string command, name;
int count = 0;
while (std::cin >> command >> name >> count) {
    if (command == "add") {
        stock.add(name, count);
    } else if (!stock.take(name, count)) {
        std::cout << "not enough " << name << "\n";
    }
    std::cout << name << ": " << stock.count(name) << "\n";
}`, ['string']),
      },
      starter: { 'stock.h': header('stock.h', '// Write the class here', ['string', 'vector']), 'stock.cpp': unit(['"stock.h"'], '// Write the functions here') },
      hint: 'A private helper `find(name)` returns the index or -1. It too needs its first line in the header.',
      input: 'add tea 5\ntake tea 2\ntake tea 9\n',
      shows: 'tea: 5\ntea: 3\nnot enough tea\ntea: 3',
      calls: [['Stock{}.count("x")', 0], ['Stock{}.take("x", 1)', false]],
      tests: [after('Stock s', 's.add("a", 1); s.add("b", 2); s.add("a", 3)', 's.count("a") == 4 && s.count("b") == 2')],
    }),
  ],
  questions: [
    mc('What stands in the header of a class?', ['The class with its members and the first lines of its functions', 'main', 'Only comments', 'The bodies of all functions'], 0, 'It shows what the class can do.'),
    mc('How does `up` of the class `Counter` begin in `counter.cpp`?', ['void Counter::up() {', 'void up() {', 'Counter.up() {', 'void Counter.up() {'], 0, 'The name of the class and two colons.'),
    mc('Which file does `main.cpp` include?', ['"counter.h"', '"counter.cpp"', 'Both', '<counter>'], 0, 'A `.cpp` file is never included.'),
    mc('Why quotes in `#include "counter.h"`?', ['It is a file of your own', 'It is a text', 'It is faster', 'They look better'], 0, 'Angle brackets are for the library.'),
    mc('What does `#pragma once` do?', ['The header counts only once, however often it is included', 'The program runs once', 'The class can have one object', 'It includes everything'], 0, 'Otherwise the class would be defined twice.'),
    mc('What does "undefined symbol: Counter::up()" mean?', ['up is promised, but nobody wrote it', 'up is private', 'A semicolon is missing', 'counter.h is missing'], 0, 'The linker looked in all files and found nothing.'),
    mc('Where does the `const` of a member function stand?', ['In the header and in the .cpp file', 'Only in the header', 'Only in the .cpp file', 'In main'], 0, 'It is a part of the function.'),
    mc('Why no `using namespace std;` in a header?', ['Everybody who includes it would get it too', 'It doesn\'t compile', 'It is slow', 'Headers have no names'], 0, 'Names could clash in files you have never seen.'),
    qShort('Which line stands at the top of every header, so that it counts only once?', '#pragma once', 'It is written with a #.'),
  ],
})
