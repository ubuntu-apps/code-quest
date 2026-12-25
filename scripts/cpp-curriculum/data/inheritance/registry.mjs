// Inheritance and polymorphism: Open for new things. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, files, filesTask, fnExample, fnGives, fnProgram, fnTask, header, makeTopic, matches, mc, qShort, snippet, unit } from '../_builders.mjs'

const H = ['functional', 'map', 'memory', 'string']
const SHAPES = cpp`struct Shape {
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

struct Square : public Shape {
    double side;
    explicit Square(double s) : side(s) {}
    double area() const override { return side * side; }
};

struct Circle : public Shape {
    double radius;
    explicit Circle(double r) : radius(r) {}
    double area() const override { return 3 * radius * radius; }
};`
const SHAPE_H = header('shape.h', cpp`class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
    virtual std::string name() const = 0;
};`, ['string'])
const SQUARE_H = header('square.h', cpp`#include "shape.h"

class Square : public Shape {
public:
    explicit Square(double side);
    double area() const override;
    std::string name() const override;

private:
    double side_;
};`)
const SQUARE_CPP = unit(['"square.h"'], cpp`Square::Square(double side) : side_(side) {}

double Square::area() const {
    return side_ * side_;
}

std::string Square::name() const {
    return "square";
}`)
const TRIANGLE_H = header('triangle.h', cpp`#include "shape.h"

class Triangle : public Shape {
public:
    Triangle(double base, double height);
    double area() const override;
    std::string name() const override;

private:
    double base_, height_;
};`)
const TRIANGLE_CPP = unit(['"triangle.h"'], cpp`Triangle::Triangle(double base, double height) : base_(base), height_(height) {}

double Triangle::area() const {
    return base_ * height_ / 2;
}

std::string Triangle::name() const {
    return "triangle";
}`)
const MAIN = unit(['iostream', '"square.h"', '"triangle.h"'], cpp`void show(const Shape& s) {
    std::cout << s.name() << " " << s.area() << "\n";
}

int main() {
    show(Square(3));
    show(Triangle(4, 5));
}`)

export default makeTopic({
  id: 'open_for_new',
  title: 'Open for new things',
  paragraphs: [
    'A program is good if you can **add** something without changing what is there. What works already and has been tested stays untouched.',
    'Where does the program decide which object to make? Usually in a long chain of `if (kind == "square") …`. It would have to be changed for every new class. A **registry** does without: a map from a name to a function that makes the object.',
    fnExample(`${SHAPES}\n\n${cpp`using Maker = std::function<std::unique_ptr<Shape>(double)>;`}`, cpp`std::map<std::string, Maker> makers;
makers["square"] = [](double size) { return std::make_unique<Square>(size); };
makers["circle"] = [](double size) { return std::make_unique<Circle>(size); };
auto s = makers.at("circle")(2);
std::cout << s->area() << "\n";`, H),
    'A new kind is now a single line, and it can stand wherever you like. The program can even list all the kinds it knows.',
    'In larger programs, every class gets two files: the header `square.h` with the promises, and `square.cpp` with the bodies. `override` stands only in the header. A new class then means two new files, and the old ones aren\'t even compiled again.',
    'Four questions to check a family of classes: Is each derived class really a kind of the base? Can it be used wherever the base is expected? Does the base promise only what all can keep? And is there anything you would have to change in several places if something new came along?',
  ],
  sandboxCode: fnProgram(cpp`class Command {
public:
    virtual ~Command() = default;
    virtual int run(int a, int b) const = 0;
};

struct Add : public Command {
    int run(int a, int b) const override { return a + b; }
};

struct Times : public Command {
    int run(int a, int b) const override { return a * b; }
};`, cpp`std::map<std::string, std::unique_ptr<Command>> commands;
commands["add"] = std::make_unique<Add>();
commands["times"] = std::make_unique<Times>();
for (const auto& [name, command] : commands) {
    std::cout << name << ": " << command->run(6, 7) << "\n";
}`, ['map', 'memory', 'string']),
  sandboxSnippets: [
    snippet('In several files', files({ 'shape.h': SHAPE_H, 'square.h': SQUARE_H, 'square.cpp': SQUARE_CPP, 'triangle.h': TRIANGLE_H, 'triangle.cpp': TRIANGLE_CPP, 'main.cpp': MAIN })),
    snippet('A promise not kept', fnProgram(cpp`struct Bird {
    virtual ~Bird() = default;
    virtual int fly() const { return 100; }
};

// A penguin is a bird, but this base promises too much.
struct Penguin : public Bird {
    int fly() const override { return 0; }
};

int hours_for(const Bird& b, int metres) {
    return metres / b.fly();
}`, cpp`// Shows an error: a penguin can't be used where a bird is expected.
std::cout << hours_for(Penguin(), 500) << "\n";`)),
  ],
  readMore: { label: 'C++ Core Guidelines: interfaces', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-interfaces', source: 'isocpp.github.io' },
  challenges: [
    fnTask('easy', 'One more line', {
      prompt: '`register_all` fills the map with the kinds of shapes. Add a line for `circle`.',
      headers: H,
      starter: fnProgram(`${SHAPES}\n\n${cpp`using Makers = std::map<std::string, std::function<std::unique_ptr<Shape>(double)>>;

Makers register_all() {
    Makers makers;
    makers["square"] = [](double size) { return std::make_unique<Square>(size); };
    return makers;
}`}`, cpp`auto makers = register_all();
std::cout << makers.at("square")(3)->area() << " " << makers.at("circle")(2)->area() << "\n";`, H),
      answer: fnProgram(`${SHAPES}\n\n${cpp`using Makers = std::map<std::string, std::function<std::unique_ptr<Shape>(double)>>;

Makers register_all() {
    Makers makers;
    makers["square"] = [](double size) { return std::make_unique<Square>(size); };
    makers["circle"] = [](double size) { return std::make_unique<Circle>(size); };
    return makers;
}`}`, cpp`auto makers = register_all();
std::cout << makers.at("square")(3)->area() << " " << makers.at("circle")(2)->area() << "\n";`, H),
      hint: 'Just like the line for `square`, but with `Circle`.',
      shows: '9 12',
      again: { swap: [['("circle")(2)', '("circle")(1)']], shows: '9 3' },
    }),
    fnTask('easy', 'Which kinds are there?', {
      prompt: 'Write `kinds`, which returns all names of a registry in one text, with a space after each.',
      headers: H,
      above: `${SHAPES}\n\nusing Makers = std::map<std::string, std::function<std::unique_ptr<Shape>(double)>>;`,
      write: cpp`std::string kinds(const Makers& makers) {
    std::string text;
    for (const auto& [name, make] : makers) {
        text += name + " ";
    }
    return text;
}`,
      main: cpp`Makers makers;
makers["square"] = [](double size) { return std::make_unique<Square>(size); };
makers["circle"] = [](double size) { return std::make_unique<Circle>(size); };
std::cout << kinds(makers) << "\n";`,
      hint: 'Go through the map, and add up the keys.',
      shows: 'circle square',
      calls: [['kinds({})', '""']],
    }),
    filesTask('easy', 'The bodies are missing', {
      prompt: '`triangle.h` is ready. Write the bodies in `triangle.cpp`: the area is base times height, divided by 2, and the name is `triangle`.',
      starter: { 'triangle.cpp': unit(['"triangle.h"'], '// Write the constructor, area and name here') },
      files: { 'triangle.cpp': TRIANGLE_CPP, 'triangle.h': TRIANGLE_H, 'shape.h': SHAPE_H, 'square.h': SQUARE_H, 'square.cpp': SQUARE_CPP, 'main.cpp': MAIN },
      hint: '`double Triangle::area() const { ... }`, with the name of the class in front, and without `override`.',
      shows: 'square 9\ntriangle 10',
      again: { swap: [['Triangle(4, 5)', 'Triangle(1, 1)']], shows: 'square 9\ntriangle 0.5' },
    }),
    fnTask('medium', 'The registry as a class', {
      prompt: 'Write a class `Registry` with `add(name, maker)` and `make(name, size)`, which returns the new shape, or an empty pointer for an unknown name.',
      headers: [...H, 'utility'],
      above: `${SHAPES}\n\nusing Maker = std::function<std::unique_ptr<Shape>(double)>;`,
      write: cpp`class Registry {
public:
    void add(const std::string& name, Maker maker) {
        makers_[name] = std::move(maker);
    }

    std::unique_ptr<Shape> make(const std::string& name, double size) const {
        auto it = makers_.find(name);
        return it == makers_.end() ? nullptr : it->second(size);
    }

private:
    std::map<std::string, Maker> makers_;
};`,
      main: cpp`Registry r;
r.add("square", [](double s) { return std::make_unique<Square>(s); });
std::cout << r.make("square", 5)->area() << " " << std::boolalpha << (r.make("cloud", 1) == nullptr) << "\n";`,
      hint: 'Use `find`, so that an unknown name makes no new entry. `it->second(size)` calls the function.',
      shows: '25 true',
      tests: [after('Registry r', 'r.add("c", [](double s) { return std::make_unique<Circle>(s); })', 'r.make("c", 1)->area() == 3')],
    }),
    fnTask('medium', 'Can everybody keep that?', {
      prompt: '`Bird` promises that all birds fly, but a penguin can\'t. Rearrange it: `Bird` promises only `name()`. A new abstract struct `FlyingBird`, derived from it, promises `int speed() const`. `Eagle` flies at 100, `Penguin` doesn\'t fly at all. `hours` takes only birds that fly.',
      headers: ['string', 'type_traits'],
      starter: fnProgram(cpp`struct Bird {
    virtual ~Bird() = default;
    virtual std::string name() const = 0;
    virtual int speed() const = 0;
};

struct Eagle : public Bird {
    std::string name() const override { return "eagle"; }
    int speed() const override { return 100; }
};

struct Penguin : public Bird {
    std::string name() const override { return "penguin"; }
    int speed() const override { return 0; }
};

double hours(const Bird& b, double km) {
    return km / b.speed();
}`, cpp`std::cout << Penguin().name() << " " << Eagle().name() << " " << hours(Eagle(), 50) << "\n";`, ['string', 'type_traits']),
      answer: fnProgram(cpp`struct Bird {
    virtual ~Bird() = default;
    virtual std::string name() const = 0;
};

struct FlyingBird : public Bird {
    virtual int speed() const = 0;
};

struct Eagle : public FlyingBird {
    std::string name() const override { return "eagle"; }
    int speed() const override { return 100; }
};

struct Penguin : public Bird {
    std::string name() const override { return "penguin"; }
};

double hours(const FlyingBird& b, double km) {
    return km / b.speed();
}`, cpp`std::cout << Penguin().name() << " " << Eagle().name() << " " << hours(Eagle(), 50) << "\n";`, ['string', 'type_traits']),
      hint: '`struct FlyingBird : public Bird` with one pure virtual function. `Eagle` derives from it, and `Penguin` directly from `Bird`. A wrong call is then already found by the compiler.',
      shows: 'penguin eagle 0.5',
      calls: [['std::is_base_of_v<FlyingBird, Eagle>', true], ['std::is_base_of_v<FlyingBird, Penguin>', false], ['std::is_base_of_v<Bird, Penguin>', true], ['std::is_abstract_v<FlyingBird>', true]],
    }),
    filesTask('medium', 'A new class, two new files', {
      prompt: 'Add a class `Circle` in `circle.h` and `circle.cpp`: with a radius, the area `3 * radius * radius` and the name `circle`. The other files stay as they are, except that `main.cpp` should also include `circle.h` and show `Circle(2)` at the end.',
      starter: { 'main.cpp': MAIN, 'circle.h': null, 'circle.cpp': null },
      files: {
        'circle.h': header('circle.h', cpp`#include "shape.h"

class Circle : public Shape {
public:
    explicit Circle(double radius);
    double area() const override;
    std::string name() const override;

private:
    double radius_;
};`),
        'circle.cpp': unit(['"circle.h"'], cpp`Circle::Circle(double radius) : radius_(radius) {}

double Circle::area() const {
    return 3 * radius_ * radius_;
}

std::string Circle::name() const {
    return "circle";
}`),
        'main.cpp': MAIN.replace('#include "triangle.h"', '#include "triangle.h"\n#include "circle.h"').replace('    show(Triangle(4, 5));', '    show(Triangle(4, 5));\n    show(Circle(2));'),
        'shape.h': SHAPE_H,
        'square.h': SQUARE_H,
        'square.cpp': SQUARE_CPP,
        'triangle.h': TRIANGLE_H,
        'triangle.cpp': TRIANGLE_CPP,
      },
      hint: 'Take `square.h` and `square.cpp` as a model.',
      shows: 'square 9\ntriangle 10\ncircle 12',
      tests: [['main.cpp includes circle.h', matches('#include\\s+"circle\\.h"')]],
      typedOk: true,
    }),
    fnTask('hard', 'Commands with a name', {
      prompt: 'Write a class `Console` with `add(name, command)`, which takes over a `std::unique_ptr<Command>`, and `run(line)`, which takes the first word as the name, and the rest (without the space) as the argument. An unknown name gives `unknown: xyz`. The name `help` is built in and lists all names, with a space after each. Then write the commands `Echo`, which returns its argument, and `Count`, which returns the number of its characters as a text.',
      headers: ['map', 'memory', 'string', 'utility'],
      above: cpp`struct Command {
    virtual ~Command() = default;
    virtual std::string run(const std::string& argument) = 0;
};`,
      write: cpp`struct Echo : public Command {
    std::string run(const std::string& argument) override { return argument; }
};

struct Count : public Command {
    std::string run(const std::string& argument) override { return std::to_string(argument.size()); }
};

class Console {
public:
    void add(const std::string& name, std::unique_ptr<Command> command) {
        commands_[name] = std::move(command);
    }

    std::string run(const std::string& line) {
        std::size_t space = line.find(' ');
        std::string name = line.substr(0, space);
        std::string argument = space == std::string::npos ? "" : line.substr(space + 1);
        if (name == "help") {
            std::string text;
            for (const auto& [n, command] : commands_) {
                text += n + " ";
            }
            return text;
        }
        auto it = commands_.find(name);
        return it == commands_.end() ? "unknown: " + name : it->second->run(argument);
    }

private:
    std::map<std::string, std::unique_ptr<Command>> commands_;
};`,
      main: cpp`Console c;
c.add("echo", std::make_unique<Echo>());
c.add("count", std::make_unique<Count>());
std::string line;
while (std::getline(std::cin, line)) {
    std::cout << c.run(line) << "\n";
}`,
      hint: '`line.find(\' \')` finds the end of the name. If there is no space, the argument is empty.',
      input: 'echo hello you\ncount hello you\nfly\nhelp\n',
      shows: 'hello you\n9\nunknown: fly\ncount echo',
      again: { input: 'count\necho x\n', shows: '0\nx' },
    }),
    fnTask('hard', 'Read and write again', {
      prompt: 'A drawing is to be saved as a text and loaded again. Every shape has `save()`, which returns, for example, `square 3`. `load` reads such lines from a text, makes the shapes by the registry, and leaves out unknown kinds. `save_all` returns the lines of all shapes. The numbers are whole.',
      headers: ['functional', 'map', 'memory', 'sstream', 'string', 'vector'],
      above: cpp`struct Shape {
    virtual ~Shape() = default;
    virtual std::string save() const = 0;
};

struct Square : public Shape {
    int side;
    explicit Square(int s) : side(s) {}
    std::string save() const override { return "square " + std::to_string(side); }
};

struct Circle : public Shape {
    int radius;
    explicit Circle(int r) : radius(r) {}
    std::string save() const override { return "circle " + std::to_string(radius); }
};

using Shapes = std::vector<std::unique_ptr<Shape>>;

const std::map<std::string, std::function<std::unique_ptr<Shape>(int)>> makers = {
    {"square", [](int n) { return std::make_unique<Square>(n); }},
    {"circle", [](int n) { return std::make_unique<Circle>(n); }},
};`,
      write: cpp`Shapes load(const std::string& text) {
    Shapes all;
    std::istringstream in(text);
    std::string kind;
    int size = 0;
    while (in >> kind >> size) {
        auto it = makers.find(kind);
        if (it != makers.end()) {
            all.push_back(it->second(size));
        }
    }
    return all;
}

std::string save_all(const Shapes& all) {
    std::string text;
    for (const auto& s : all) {
        text += s->save() + "\n";
    }
    return text;
}`,
      main: cpp`Shapes all = load("circle 5\nstar 9\nsquare 2\n");
std::cout << all.size() << "\n" << save_all(all);`,
      hint: 'Read pairs with a string stream: `while (in >> kind >> size)`. Then look the kind up in `makers`.',
      shows: '2\ncircle 5\nsquare 2',
      calls: [['save_all(load("square 1\\ncircle 2\\n"))', '"square 1\\ncircle 2\\n"'], ['load("").empty()', true]],
    }),
    fnTask('expert', 'They sign up themselves', {
      prompt: 'It can go even further: a class signs up by itself. `Registry::makers()` returns a static map by reference. A struct `Register` calls its constructor for that: `Register r("cat", []() { ... });` as a global variable puts an entry in before `main` begins. Write `Registry` and `Register`, so that the two animals and `main` work as they are.',
      headers: H,
      starter: fnProgram(cpp`struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const = 0;
};

using Maker = std::function<std::unique_ptr<Animal>()>;

// Write Registry and Register here

struct Cat : public Animal {
    std::string sound() const override { return "meow"; }
};
Register cat("cat", []() { return std::make_unique<Cat>(); });

struct Dog : public Animal {
    std::string sound() const override { return "woof"; }
};
Register dog("dog", []() { return std::make_unique<Dog>(); });`, cpp`for (const auto& [name, make] : Registry::makers()) {
    std::cout << name << " says " << make()->sound() << "\n";
}`, H),
      answer: fnProgram(cpp`struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const = 0;
};

using Maker = std::function<std::unique_ptr<Animal>()>;

struct Registry {
    static std::map<std::string, Maker>& makers() {
        static std::map<std::string, Maker> all;
        return all;
    }
};

struct Register {
    Register(const std::string& name, const Maker& maker) {
        Registry::makers()[name] = maker;
    }
};

struct Cat : public Animal {
    std::string sound() const override { return "meow"; }
};
Register cat("cat", []() { return std::make_unique<Cat>(); });

struct Dog : public Animal {
    std::string sound() const override { return "woof"; }
};
Register dog("dog", []() { return std::make_unique<Dog>(); });`, cpp`for (const auto& [name, make] : Registry::makers()) {
    std::cout << name << " says " << make()->sound() << "\n";
}`, H),
      hint: 'A `static` variable **in a function** is made at the first call, and stays. So it is there in time: `static std::map<std::string, Maker> all; return all;`.',
      shows: 'cat says meow\ndog says woof',
      again: { swap: [['"woof"', '"wuff"']], shows: 'cat says meow\ndog says wuff' },
    }),
    fnTask('expert', 'Rules that can be added', {
      prompt: 'Write a checker for passwords, to which rules can be added. A `Rule` has `check(text)`, which returns an error message, or an empty text if all is well. Write `Length(n)` (`at least 8 characters`), `NeedsDigit` (`needs a digit`), and `Not(word)`, which forbids a word anywhere in it (`must not contain tea`). `Checker` has `add(rule)`, which takes over a `std::unique_ptr<Rule>` and returns the checker itself, and `errors(text)`, which returns all messages in the order of the rules.',
      headers: ['algorithm', 'cctype', 'memory', 'string', 'utility', 'vector'],
      write: cpp`struct Rule {
    virtual ~Rule() = default;
    virtual std::string check(const std::string& text) const = 0;
};

class Length : public Rule {
public:
    explicit Length(int n) : n_(n) {}

    std::string check(const std::string& text) const override {
        return static_cast<int>(text.size()) < n_ ? "at least " + std::to_string(n_) + " characters" : "";
    }

private:
    int n_;
};

class NeedsDigit : public Rule {
public:
    std::string check(const std::string& text) const override {
        return std::ranges::any_of(text, [](char c) { return std::isdigit(c); }) ? "" : "needs a digit";
    }
};

class Not : public Rule {
public:
    explicit Not(const std::string& word) : word_(word) {}

    std::string check(const std::string& text) const override {
        return text.find(word_) != std::string::npos ? "must not contain " + word_ : "";
    }

private:
    std::string word_;
};

class Checker {
public:
    Checker& add(std::unique_ptr<Rule> rule) {
        rules_.push_back(std::move(rule));
        return *this;
    }

    std::vector<std::string> errors(const std::string& text) const {
        std::vector<std::string> result;
        for (const auto& rule : rules_) {
            std::string message = rule->check(text);
            if (!message.empty()) {
                result.push_back(message);
            }
        }
        return result;
    }

private:
    std::vector<std::unique_ptr<Rule>> rules_;
};`,
      main: cpp`Checker c;
c.add(std::make_unique<Length>(8)).add(std::make_unique<NeedsDigit>()).add(std::make_unique<Not>("tea"));
for (const std::string& e : c.errors("teapot")) {
    std::cout << e << "\n";
}
std::cout << c.errors("coffee42").size() << "\n";`,
      hint: 'Each rule is a small class. The checker goes through its rules and collects the messages that aren\'t empty.',
      shows: 'at least 8 characters\nneeds a digit\nmust not contain tea\n0',
      calls: [['Checker{}.errors("").empty()', true], ['Length(3).check("abc")', '""'], ['Length(3).check("ab")', '"at least 3 characters"']],
    }),
  ],
  questions: [
    mc('What makes a program easy to extend?', ['New things can be added without changing the old', 'It has few files', 'It has long functions', 'Everything is in main'], 0, 'What has been tested stays untouched.'),
    mc('What is a registry?', ['A map from a name to a function that makes an object', 'A list of errors', 'A base class', 'A header'], 0, 'It replaces the long chain of `if`.', fnGives('9', `${SHAPES}`, 'std::map<std::string, std::function<std::unique_ptr<Shape>(double)>> m;\nm["square"] = [](double s) { return std::make_unique<Square>(s); };\nstd::cout << m.at("square")(3)->area();', H)),
    mc('Where does the word `override` stand if a class has two files?', ['Only in the header', 'Only in the .cpp file', 'In both', 'In main.cpp'], 0, 'In the `.cpp` file, the name of the class stands in front instead.'),
    mc('How does the body of `area` of `Square` begin in `square.cpp`?', ['double Square::area() const {', 'double area() const override {', 'Square area() {', 'virtual double area() {'], 0, 'With the name of the class in front.'),
    mc('The base promises `fly()`, but penguins can\'t. What is the best way out?', ['Move the promise to a class of its own for birds that fly', 'Let penguins return 0', 'Delete all penguins', 'Leave the body empty'], 0, 'A base should promise only what all can keep.'),
    mc('What must hold for each derived class?', ['It can be used wherever the base is expected', 'It is larger than the base', 'It has more functions', 'It has the same name'], 0, 'This is called the substitution principle.'),
    mc('What do you have to change for a new class if there is a registry?', ['One line that signs it up', 'All functions', 'The base class', 'Nothing ever works again'], 0, 'And that line can stand next to the new class.'),
    mc('When is a `static` variable in a function made?', ['At the first call of the function', 'At each call', 'At the end', 'Never'], 0, 'After that, it stays until the end of the program.', fnGives('123', 'int next() { static int n = 0; n++; return n; }', 'std::cout << next();\nstd::cout << next();\nstd::cout << next();')),
    qShort('A map from names to functions that make objects: what is it called?', 'registry', 'New kinds sign up there.'),
  ],
})
