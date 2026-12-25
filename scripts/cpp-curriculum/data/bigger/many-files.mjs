// Templates, exceptions and bigger programs: Programs in many files. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, files, filesExample, filesTask, fnFails, fnGives, header, makeTopic, matches, mc, qShort, snippet, unit } from '../_builders.mjs'

const main = (includes, body) => unit(['iostream', ...includes], `int main() {\n${body.split('\n').map((line) => (line ? `    ${line}` : '')).join('\n')}\n}`)
const TAX_H = header('tax.h', cpp`namespace shop {

double with_tax(double price);

}`)
const TAX_CPP = unit(['"tax.h"'], cpp`namespace shop {

namespace {
    const double RATE = 0.25;

    double tax(double price) {
        return price * RATE;
    }
}

double with_tax(double price) {
    return price + tax(price);
}

}`)
const BOX_H = header('box.h', cpp`template <class T>
class Box {
public:
    explicit Box(const T& content) : content_(content) {}
    const T& look() const { return content_; }

private:
    T content_;
};`)
export default makeTopic({
  id: 'many_files',
  title: 'Programs in many files',
  paragraphs: [
    'A class has a header and a source file. In a program with 50 files, more is needed, so that nobody gets in anyone\'s way.',
    '**Namespaces** give each part its own drawer. The same one may be opened in many files:',
    filesExample({ 'tax.h': TAX_H, 'tax.cpp': TAX_CPP, 'main.cpp': main(['"tax.h"'], 'std::cout << shop::with_tax(8) << "\\n";') }),
    'Look at the namespace **without a name** in `tax.cpp`. What stands in it can only be seen in this one file. So two files may both have a function `tax`, without the linker complaining. Everything that isn\'t in the header belongs there.',
    '**Templates** stand completely in the header, since the compiler needs the whole pattern. The same goes for `constexpr` functions. A normal function in a header would be there twice as soon as two files include it: "duplicate symbol". With `inline` in front, that is allowed: `inline int twice(int n) { return 2 * n; }`.',
    '**Two classes that know each other** can\'t include each other. A promise helps: `class Room;` says "there is a class with this name". That is enough for pointers and references, as `Room*`. Only the source file, which uses the functions, includes the whole header.',
    'Include in every file what this file uses, and nothing more. The fewer files depend on a header, the less has to be compiled again when it changes.',
  ],
  sandboxCode: files({
    'text.h': header('text.h', cpp`namespace text {

std::string repeat(const std::string& s, int times);
std::string frame(const std::string& s);

}`, ['string']),
    'text.cpp': unit(['"text.h"'], cpp`namespace text {

std::string repeat(const std::string& s, int times) {
    std::string result;
    for (int i = 0; i < times; i++) {
        result += s;
    }
    return result;
}

std::string frame(const std::string& s) {
    std::string line = repeat("-", static_cast<int>(s.size()) + 4) + "\n";
    return line + "| " + s + " |\n" + line;
}

}`),
    'main.cpp': main(['"text.h"'], 'std::cout << text::frame("Hello");'),
  }),
  sandboxSnippets: [
    snippet('Twice the same name', files({
      'a.cpp': cpp`int helper() {
    return 1;
}

int a() {
    return helper();
}`,
      'b.cpp': cpp`// Shows an error: helper is in two files.
int helper() {
    return 2;
}

int b() {
    return helper();
}`,
      'main.cpp': unit(['iostream'], cpp`int a();
int b();

int main() {
    std::cout << a() + b() << "\n";
}`),
    })),
    snippet('A template in the header', files({ 'box.h': BOX_H, 'main.cpp': main(['"box.h"'], 'Box<int> b(42);\nstd::cout << b.look() << "\\n";') })),
  ],
  readMore: CPPREF('language/namespace', 'cppreference: namespaces'),
  challenges: [
    filesTask('easy', 'Into a drawer', {
      prompt: 'Put both functions of `circle.h` and `circle.cpp` into the namespace `circle`, so that `main.cpp` works as it is.',
      files: {
        'circle.h': header('circle.h', cpp`namespace circle {

double area(double radius);
double length(double radius);

}`),
        'circle.cpp': unit(['"circle.h"'], cpp`namespace circle {

double area(double radius) {
    return 3.14 * radius * radius;
}

double length(double radius) {
    return 2 * 3.14 * radius;
}

}`),
        'main.cpp': main(['"circle.h"'], 'std::cout << circle::area(10) << " " << circle::length(10) << "\\n";'),
      },
      starter: {
        'circle.h': header('circle.h', cpp`double area(double radius);
double length(double radius);`),
        'circle.cpp': unit(['"circle.h"'], cpp`double area(double radius) {
    return 3.14 * radius * radius;
}

double length(double radius) {
    return 2 * 3.14 * radius;
}`),
      },
      hint: 'In both files: `namespace circle {` in front, and `}` at the end.',
      shows: '314 62.8',
      calls: [['circle::area(1)', 3.14]],
    }),
    filesTask('easy', 'There twice', {
      prompt: '`helper.h` is included by two files, so the function `twice` is there twice, and the linker complains. Repair it with one word in the header.',
      files: {
        'helper.h': header('helper.h', cpp`inline int twice(int n) {
    return 2 * n;
}`),
        'four.cpp': unit(['"helper.h"'], cpp`int four_times(int n) {
    return twice(twice(n));
}`),
        'main.cpp': unit(['iostream', '"helper.h"'], cpp`int four_times(int n);

int main() {
    std::cout << twice(5) << " " << four_times(5) << "\n";
}`),
      },
      starter: {
        'helper.h': header('helper.h', cpp`int twice(int n) {
    return 2 * n;
}`),
      },
      hint: 'Put `inline` in front of the function.',
      shows: '10 20',
      calls: [['twice(-1)', -2]],
      tests: [['twice stays in the header', matches('inline\\s+int\\s+twice|int\\s+inline\\s+twice|constexpr\\s+int\\s+twice')]],
    }),
    filesTask('easy', 'Only for this file', {
      prompt: 'Both `cat.cpp` and `dog.cpp` have a small function `prefix`, and they get in each other\'s way. Put each into a namespace without a name.',
      files: {
        'cat.cpp': unit(['string'], cpp`namespace {
    std::string prefix() {
        return "The cat says ";
    }
}

std::string cat() {
    return prefix() + "meow";
}`),
        'dog.cpp': unit(['string'], cpp`namespace {
    std::string prefix() {
        return "The dog says ";
    }
}

std::string dog() {
    return prefix() + "woof";
}`),
        'main.cpp': unit(['iostream', 'string'], cpp`std::string cat();
std::string dog();

int main() {
    std::cout << cat() << "\n" << dog() << "\n";
}`),
      },
      starter: {
        'cat.cpp': unit(['string'], cpp`std::string prefix() {
    return "The cat says ";
}

std::string cat() {
    return prefix() + "meow";
}`),
        'dog.cpp': unit(['string'], cpp`std::string prefix() {
    return "The dog says ";
}

std::string dog() {
    return prefix() + "woof";
}`),
      },
      hint: '`namespace {` in front of the function and `}` behind it, in both files.',
      shows: 'The cat says meow\nThe dog says woof',
      calls: [['cat()', '"The cat says meow"']],
    }),
    filesTask('medium', 'A template in its place', {
      prompt: 'Write `max_of.h` with a template `max_of(values)` in the namespace `tools`, which returns the largest value of a vector that isn\'t empty. The files `main.cpp` and `report.cpp` use it with two different types.',
      files: {
        'max_of.h': header('max_of.h', cpp`namespace tools {

template <class T>
T max_of(const std::vector<T>& values) {
    T best = values[0];
    for (const T& v : values) {
        if (best < v) {
            best = v;
        }
    }
    return best;
}

}`, ['vector']),
        'report.cpp': unit(['string', '"max_of.h"'], cpp`std::string last_name(const std::vector<std::string>& names) {
    return tools::max_of(names);
}`),
        'main.cpp': unit(['iostream', 'string', '"max_of.h"'], cpp`std::string last_name(const std::vector<std::string>& names);

int main() {
    std::cout << tools::max_of(std::vector<int>{3, 9, 2}) << " " << last_name({"Ann", "Kim", "Ben"}) << "\n";
}`),
      },
      starter: { 'max_of.h': '#pragma once\n\n#include <vector>\n\n// Write the template here' },
      hint: 'The whole template belongs in the header, with its body, inside `namespace tools { ... }`.',
      shows: '9 Kim',
      calls: [['tools::max_of(std::vector<double>{-1.5, -2})', -1.5]],
    }),
    filesTask('medium', 'They know each other', {
      prompt: 'A `Player` stands in a `Room`, and a room has a list of its players. If both headers include each other, it doesn\'t work. Repair `player.h`: instead of the `#include`, a promise is enough there. In `player.cpp`, `room.h` must then be included.',
      files: {
        'player.h': header('player.h', cpp`class Room;

class Player {
public:
    explicit Player(const std::string& name) : name_(name) {}
    void enter(Room& room);
    std::string describe() const;
    const std::string& name() const { return name_; }

private:
    std::string name_;
    Room* room_ = nullptr;
};`, ['string']),
        'room.h': header('room.h', cpp`#include <string>
#include <vector>
#include "player.h"

struct Room {
    std::string name;
    std::vector<Player*> players;
};`),
        'player.cpp': unit(['"player.h"', '"room.h"'], cpp`void Player::enter(Room& room) {
    room_ = &room;
    room.players.push_back(this);
}

std::string Player::describe() const {
    return name_ + " is " + (room_ ? "in the " + room_->name : "nowhere");
}`),
        'main.cpp': main(['"room.h"', '"player.h"'], cpp`Room kitchen = {"kitchen", {}};
Player ann("Ann"), ben("Ben");
ann.enter(kitchen);
std::cout << ann.describe() << "\n" << ben.describe() << "\n" << kitchen.players[0]->name() << "\n";`),
      },
      starter: {
        'player.h': header('player.h', cpp`#include <string>
#include "room.h"

class Player {
public:
    explicit Player(const std::string& name) : name_(name) {}
    void enter(Room& room);
    std::string describe() const;
    const std::string& name() const { return name_; }

private:
    std::string name_;
    Room* room_ = nullptr;
};`),
        'player.cpp': unit(['"player.h"'], cpp`void Player::enter(Room& room) {
    room_ = &room;
    room.players.push_back(this);
}

std::string Player::describe() const {
    return name_ + " is " + (room_ ? "in the " + room_->name : "nowhere");
}`),
      },
      hint: '`class Room;` or `struct Room;` in front of `class Player`, in place of `#include "room.h"`.',
      shows: 'Ann is in the kitchen\nBen is nowhere\nAnn',
      calls: [['Player("x").describe()', '"x is nowhere"']],
    }),
    filesTask('medium', 'Errors for all', {
      prompt: 'Write `bank.h` and `bank.cpp`. In the namespace `bank`: a class `NotEnough`, derived from `std::runtime_error`, whose constructor takes no parameters and which has the text `not enough money` (completely in the header, with `inline` not needed inside a class), and a function `withdraw(balance, amount)`, which returns the new balance or throws `NotEnough`. Its body belongs in `bank.cpp`.',
      files: {
        'bank.h': header('bank.h', cpp`namespace bank {

class NotEnough : public std::runtime_error {
public:
    NotEnough() : std::runtime_error("not enough money") {}
};

int withdraw(int balance, int amount);

}`, ['stdexcept']),
        'bank.cpp': unit(['"bank.h"'], cpp`namespace bank {

int withdraw(int balance, int amount) {
    if (amount > balance) {
        throw NotEnough();
    }
    return balance - amount;
}

}`),
        'main.cpp': main(['"bank.h"'], cpp`std::cout << bank::withdraw(50, 20) << "\n";
try {
    bank::withdraw(10, 20);
} catch (const bank::NotEnough& e) {
    std::cout << e.what() << "\n";
}`),
      },
      starter: { 'bank.h': '#pragma once\n\n#include <stdexcept>\n\n// Write the class and the first line of the function here', 'bank.cpp': '#include "bank.h"\n\n// Write the function here' },
      hint: 'Both files open the same namespace: `namespace bank { ... }`.',
      shows: '30\nnot enough money',
      calls: [['bank::withdraw(5, 5)', 0]],
    }),
    filesTask('hard', 'A part with a clean front', {
      prompt: 'A part of a program should show only what others need. `stats.h` promises `stats::Summary summarize(const std::vector<double>&)`, with the members `count`, `average` and `spread` (the largest minus the smallest value). Write the struct and the function. For an empty vector, all are 0. All helpers go into a namespace without a name in `stats.cpp`: `main.cpp` has its own function `average`, and must not get into conflict with yours.',
      files: {
        'stats.h': header('stats.h', cpp`namespace stats {

struct Summary {
    int count = 0;
    double average = 0, spread = 0;
};

Summary summarize(const std::vector<double>& values);

}`, ['vector']),
        'stats.cpp': unit(['algorithm', '"stats.h"'], cpp`namespace {
    double average(const std::vector<double>& values) {
        double sum = 0;
        for (double v : values) {
            sum += v;
        }
        return sum / values.size();
    }

    double spread(const std::vector<double>& values) {
        auto [low, high] = std::ranges::minmax(values);
        return high - low;
    }
}

namespace stats {

Summary summarize(const std::vector<double>& values) {
    if (values.empty()) {
        return {};
    }
    return {static_cast<int>(values.size()), average(values), spread(values)};
}

}`),
        'main.cpp': unit(['iostream', '"stats.h"'], cpp`double average(const std::vector<double>&) {
    return -1;
}

int main() {
    stats::Summary s = stats::summarize({2, 7.5, 4});
    std::cout << s.count << " " << s.average << " " << s.spread << " " << average({}) << "\n";
}`),
      },
      starter: { 'stats.h': '#pragma once\n\n#include <vector>\n\nnamespace stats {\n\n// Write Summary and the first line of summarize here\n\n}', 'stats.cpp': '#include "stats.h"\n\n// Write your helpers and summarize here' },
      hint: '`namespace { ... }` with the helpers, and below it `namespace stats { ... }` with `summarize`.',
      shows: '3 4.5 5.5 -1',
      calls: [['stats::summarize({}).count', 0], ['stats::summarize({5}).spread', 0]],
    }),
    filesTask('hard', 'Swap the inside', {
      prompt: 'The program needs a store for texts, and it shouldn\'t matter how it works inside. `store.h` promises an abstract class `Store` with `put(key, value)` and `get(key)` (an empty text if it is missing), and a function `std::unique_ptr<Store> make_store()`. Write both headers\' promises in `store.cpp`: a class `MapStore`, which nobody sees from outside, and `make_store`. `main.cpp` and `store.h` stay as they are.',
      files: {
        'store.h': header('store.h', cpp`class Store {
public:
    virtual ~Store() = default;
    virtual void put(const std::string& key, const std::string& value) = 0;
    virtual std::string get(const std::string& key) const = 0;
};

std::unique_ptr<Store> make_store();`, ['memory', 'string']),
        'store.cpp': unit(['map', '"store.h"'], cpp`namespace {
    class MapStore : public Store {
    public:
        void put(const std::string& key, const std::string& value) override {
            values_[key] = value;
        }

        std::string get(const std::string& key) const override {
            auto it = values_.find(key);
            return it == values_.end() ? "" : it->second;
        }

    private:
        std::map<std::string, std::string> values_;
    };
}

std::unique_ptr<Store> make_store() {
    return std::make_unique<MapStore>();
}`),
        'main.cpp': main(['"store.h"'], cpp`auto store = make_store();
store->put("tea", "green");
store->put("tea", "black");
std::cout << store->get("tea") << " [" << store->get("jam") << "]\n";`),
      },
      starter: { 'store.cpp': '#include "store.h"\n\n// Write MapStore and make_store here' },
      hint: 'The class is derived from `Store`, and stands in a namespace without a name. Others only know the interface, so `MapStore` can be replaced at any time.',
      shows: 'black []',
      calls: [['make_store()->get("x")', '""']],
      tests: [['main.cpp doesn\'t name your class', matches('make_store\\(\\)')]],
    }),
    filesTask('expert', 'A program out of four parts', {
      prompt: 'Build a small to-do list out of parts. `task.h`: a struct `Task` with `std::string text` and `bool done = false`. `list.h` and `list.cpp`: a class `List` with `add(text)`, `finish(number)` (from 1, throws a `std::out_of_range` if there is none), and `const std::vector<Task>& tasks() const`. `show.h` and `show.cpp`: a function `std::string show(const List&)`, which makes a line for each task, `1 [x] tea` or `2 [ ] milk`. Everything is in the namespace `todo`. `main.cpp` is ready.',
      files: {
        'task.h': header('task.h', cpp`namespace todo {

struct Task {
    std::string text;
    bool done = false;
};

}`, ['string']),
        'list.h': header('list.h', cpp`#include <string>
#include <vector>
#include "task.h"

namespace todo {

class List {
public:
    void add(const std::string& text);
    void finish(int number);
    const std::vector<Task>& tasks() const { return tasks_; }

private:
    std::vector<Task> tasks_;
};

}`),
        'list.cpp': unit(['stdexcept', '"list.h"'], cpp`namespace todo {

void List::add(const std::string& text) {
    tasks_.push_back({text});
}

void List::finish(int number) {
    if (number < 1 || number > static_cast<int>(tasks_.size())) {
        throw std::out_of_range("no such task");
    }
    tasks_[number - 1].done = true;
}

}`),
        'show.h': header('show.h', cpp`#include <string>

namespace todo {

class List;
std::string show(const List& list);

}`),
        'show.cpp': unit(['"list.h"', '"show.h"'], cpp`namespace todo {

std::string show(const List& list) {
    std::string text;
    int number = 0;
    for (const Task& t : list.tasks()) {
        number++;
        text += std::to_string(number) + (t.done ? " [x] " : " [ ] ") + t.text + "\n";
    }
    return text;
}

}`),
        'main.cpp': unit(['iostream', 'stdexcept', '"list.h"', '"show.h"'], cpp`int main() {
    todo::List list;
    list.add("tea");
    list.add("milk");
    list.finish(1);
    std::cout << todo::show(list);
    try {
        list.finish(3);
    } catch (const std::out_of_range&) {
        std::cout << "there are only " << list.tasks().size() << "\n";
    }
}`),
      },
      starter: {
        'task.h': '#pragma once\n\n// Task',
        'list.h': '#pragma once\n\n// List: only the promises',
        'list.cpp': '#include "list.h"\n\n// The functions of List',
        'show.h': '#pragma once\n\n// show: only the promise',
        'show.cpp': '#include "show.h"\n\n// The function show',
      },
      hint: 'In `show.h`, the promise `class List;` is enough. `show.cpp` includes `list.h`, because it uses the functions.',
      shows: '1 [x] tea\n2 [ ] milk\nthere are only 2',
      calls: [['todo::show(todo::List())', '""']],
    }),
    filesTask('expert', 'They sign up, each in its file', {
      prompt: 'New commands should be added **without changing a single old file**. `commands.h` promises a map `commands()` from a name to a function, and a struct `Register`, whose constructor makes an entry. Write `commands.cpp` with the function `commands()` and the constructor. Then write a new file `reverse.cpp`, which signs up the command `reverse`, which turns a text around. `upper.cpp` shows how it is done. The map must be a `static` variable **in** the function, so that it is there in time.',
      files: {
        'commands.h': header('commands.h', cpp`using Command = std::function<std::string(const std::string&)>;

std::map<std::string, Command>& commands();

struct Register {
    Register(const std::string& name, const Command& command);
};`, ['functional', 'map', 'string']),
        'commands.cpp': unit(['"commands.h"'], cpp`std::map<std::string, Command>& commands() {
    static std::map<std::string, Command> all;
    return all;
}

Register::Register(const std::string& name, const Command& command) {
    commands()[name] = command;
}`),
        'upper.cpp': unit(['cctype', '"commands.h"'], cpp`namespace {
    Register upper("upper", [](std::string s) {
        for (char& c : s) {
            c = static_cast<char>(std::toupper(c));
        }
        return s;
    });
}`),
        'reverse.cpp': unit(['"commands.h"'], cpp`namespace {
    Register reverse("reverse", [](const std::string& s) { return std::string(s.rbegin(), s.rend()); });
}`),
        'main.cpp': main(['"commands.h"'], cpp`std::string name, text;
while (std::cin >> name >> text) {
    auto it = commands().find(name);
    std::cout << (it == commands().end() ? "?" : it->second(text)) << "\n";
}
for (const auto& [n, command] : commands()) {
    std::cout << n << " ";
}
std::cout << "\n";`),
      },
      starter: { 'commands.cpp': '#include "commands.h"\n\n// Write commands and the constructor of Register here', 'reverse.cpp': '#include "commands.h"\n\n// Sign up the command reverse here' },
      hint: 'The global variable of the type `Register` is made before `main` begins, and its constructor makes the entry.',
      input: 'upper tea reverse milk dance now\n',
      shows: 'TEA\nklim\n?\nreverse upper',
      again: { input: 'reverse abc\n', shows: 'cba\nreverse upper' },
    }),
  ],
  questions: [
    mc('What is a namespace good for?', ['Names from different parts don\'t clash', 'It makes programs faster', 'It hides files', 'It replaces classes'], 0, 'Like the drawer `std`.', fnGives('12', 'namespace a { int n = 1; }\nnamespace b { int n = 2; }', 'std::cout << a::n << b::n;')),
    mc('What is special about a namespace without a name?', ['What is in it can only be seen in this file', 'It is a mistake', 'It belongs to std', 'Everybody can see it'], 0, 'So helpers of two files don\'t get in each other\'s way.'),
    mc('Where does the body of a template belong?', ['In the header', 'In a .cpp file', 'In main.cpp', 'In a namespace without a name'], 0, 'The compiler needs the whole pattern.'),
    mc('What does "duplicate symbol" mean?', ['The same function is in two files', 'A name is misspelled', 'A file is missing', 'A variable was changed twice'], 0, 'Often a function with its body in a header, without `inline`.'),
    mc('What does `class Room;` say?', ['There is a class with this name, more will follow', 'Room is empty', 'Room is deleted', 'Make a room'], 0, 'Enough for `Room*` and `Room&`.', fnGives('5', 'struct Room;\nint size_of(const Room& r);\nstruct Room { int size = 5; };\nint size_of(const Room& r) { return r.size; }', 'std::cout << size_of(Room{});')),
    mc('After only `class Room;`, can you write `Room r;`?', ['No, the compiler doesn\'t know yet what is in it', 'Yes', 'Only in main', 'Yes, but without functions'], 0, 'It must know the size.', fnFails('incomplete type', 'struct Room;', 'Room r;')),
    mc('Two headers include each other. What helps?', ['A promise such as `class Room;` in one of them', 'A third header with both', '#pragma twice', 'using namespace'], 0, 'And the include moves into the source file.'),
    mc('What does `#pragma once` do?', ['The header counts only once in each .cpp file', 'The program runs only once', 'It links once', 'It deletes the header'], 0, 'Even if several headers include it.'),
    qShort('Which word lets a function with its body stand in a header that many files include?', 'inline', '`inline int twice(int n) { return 2 * n; }`'),
  ],
})
