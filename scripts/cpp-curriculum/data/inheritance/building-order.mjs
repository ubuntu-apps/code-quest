// Inheritance and polymorphism: From the ground up. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const HOUSE = cpp`struct Base {
    Base() { std::cout << "base\n"; }
    ~Base() { std::cout << "base gone\n"; }
};

struct Member {
    Member() { std::cout << "member\n"; }
    ~Member() { std::cout << "member gone\n"; }
};

struct House : public Base {
    Member m;
    House() { std::cout << "house\n"; }
    ~House() { std::cout << "house gone\n"; }
};`
export default makeTopic({
  id: 'building_order',
  title: 'From the ground up',
  paragraphs: [
    'A house is built from the ground up, and an object too: first its **base**, then its **members**, and last the body of its own constructor. When it ends, everything goes in the opposite order.',
    fnExample(HOUSE, 'House h;'),
    'That makes sense: the body of the constructor may use everything that comes from the base, so that must be ready before.',
    'From this follows a trap: in the constructor of the base, the derived part **doesn\'t exist yet**. If you call a virtual function there, the version of the base runs, and not the replacement. So don\'t call virtual functions in constructors and destructors.',
    'Members are built in the order in which they stand in the class, whatever the list after the colon says. Write them in the same order, and the compiler won\'t complain.',
    '`using Base::Base;` takes over all constructors of the base. That is enough if the derived class needs nothing more.',
    'If nobody is to derive from a class, or replace a function, write `final`: `class Leaf final : public Tree`.',
  ],
  sandboxCode: fnProgram(cpp`class Page {
public:
    explicit Page(const std::string& title) : title_(title) {}
    virtual ~Page() = default;

    std::string html() const {
        return "<h1>" + title_ + "</h1>" + body();
    }

protected:
    virtual std::string body() const { return ""; }

private:
    std::string title_;
};

class Article final : public Page {
public:
    Article(const std::string& title, const std::string& text) : Page(title), text_(text) {}

protected:
    std::string body() const override { return "<p>" + text_ + "</p>"; }

private:
    std::string text_;
};`, cpp`std::cout << Page("Empty").html() << "\n";
std::cout << Article("Cats", "They sleep.").html() << "\n";`, S),
  sandboxSnippets: [
    snippet('Too early', fnProgram(cpp`struct Animal {
    Animal() { std::cout << sound() << "\n"; }
    virtual ~Animal() = default;
    virtual std::string sound() const { return "..."; }
};

struct Dog : public Animal {
    std::string sound() const override { return "woof"; }
};`, cpp`Dog rex;
std::cout << rex.sound() << "\n";`, S)),
    snippet('The end of the line', fnProgram(cpp`struct Last final {
    int n = 1;
};

struct More : public Last {
};`, cpp`// Shows an error: nobody may derive from Last.
More m;
std::cout << m.n << "\n";`)),
  ],
  readMore: CPPREF('language/constructor', 'cppreference: constructors and member initializer lists'),
  challenges: [
    fnTask('easy', 'Take over the constructors', {
      prompt: '`Point` has two constructors. Write `NamedPoint`, derived from it, with one more member, `std::string name = "point";`. Take over the constructors with one line.',
      headers: S,
      above: cpp`struct Point {
    int x = 0, y = 0;

    Point() = default;
    Point(int x_, int y_) : x(x_), y(y_) {}
};`,
      write: cpp`struct NamedPoint : public Point {
    using Point::Point;
    std::string name = "point";
};`,
      main: cpp`NamedPoint a, b(3, 4);
b.name = "goal";
std::cout << a.name << " " << a.x << ", " << b.name << " " << b.x + b.y << "\n";`,
      hint: '`using Point::Point;`',
      shows: 'point 0, goal 7',
      again: { swap: [['b(3, 4)', 'b(9, 1)']], shows: 'point 0, goal 10' },
    }),
    fnTask('easy', 'Who comes first?', {
      prompt: 'Write `Pizza`, derived from `Dough`, so that this order comes out: `dough`, `cheese`, `pizza ready`. It has a member of the type `Cheese`, and shows the last line in its own constructor.',
      above: cpp`struct Dough {
    Dough() { std::cout << "dough\n"; }
};

struct Cheese {
    Cheese() { std::cout << "cheese\n"; }
};`,
      write: cpp`struct Pizza : public Dough {
    Cheese cheese;

    Pizza() { std::cout << "pizza ready\n"; }
};`,
      main: 'Pizza p;',
      hint: 'Base, member, own body: this order comes by itself.',
      shows: 'dough\ncheese\npizza ready',
      tests: [['Pizza doesn\'t write "dough" itself', isTrue('std::is_base_of_v<Dough, Pizza>')]],
      typedOk: true,
    }),
    fnTask('easy', 'The default is missing', {
      prompt: '`Animal` has only a constructor with a name, so `Dog` doesn\'t compile. Let `Dog` hand on the name `Rex`.',
      headers: S,
      starter: fnProgram(cpp`struct Animal {
    std::string name;
    explicit Animal(const std::string& n) : name(n) {}
};

struct Dog : public Animal {
    Dog() {}
};`, cpp`Dog d;
std::cout << d.name << "\n";`, S),
      answer: fnProgram(cpp`struct Animal {
    std::string name;
    explicit Animal(const std::string& n) : name(n) {}
};

struct Dog : public Animal {
    Dog() : Animal("Rex") {}
};`, cpp`Dog d;
std::cout << d.name << "\n";`, S),
      hint: '`Dog() : Animal("Rex") {}`',
      shows: 'Rex',
      typedOk: true,
    }),
    fnTask('medium', 'Nobody may change this', {
      prompt: '`Form::submit` first checks and then sends. Derived classes may replace `check`, but not `submit`. Write `NameForm`, whose `check` returns whether the text isn\'t empty, and mark `submit` with `final`, so that nobody can leave out the check.',
      headers: S,
      starter: fnProgram(cpp`struct Form {
    std::string text;

    virtual ~Form() = default;
    virtual std::string submit() const { return check() ? "sent" : "please fill in"; }
    virtual bool check() const { return true; }
};

// Write NameForm here`, cpp`NameForm f;
std::cout << f.submit() << ", ";
f.text = "Ann";
std::cout << f.submit() << "\n";`, S),
      answer: fnProgram(cpp`struct Form {
    std::string text;

    virtual ~Form() = default;
    virtual std::string submit() const final { return check() ? "sent" : "please fill in"; }
    virtual bool check() const { return true; }
};

struct NameForm : public Form {
    bool check() const override { return !text.empty(); }
};`, cpp`NameForm f;
std::cout << f.submit() << ", ";
f.text = "Ann";
std::cout << f.submit() << "\n";`, S),
      hint: '`final` stands in the same place as `override`: behind `const`.',
      shows: 'please fill in, sent',
      again: { swap: [['"Ann"', '""']], shows: 'please fill in, please fill in' },
      tests: [['submit is final', matches('submit\\(\\)\\s*const\\s+(override\\s+)?final')]],
    }),
    fnTask('medium', 'Checked at the base', {
      prompt: 'Write `Percent`, derived from `Limited`, whose limits are always 0 and 100. Its constructor takes only the value. The base sees to it that a value outside is moved to the nearest limit.',
      headers: ['algorithm'],
      above: cpp`class Limited {
public:
    Limited(int value, int low, int high) : low_(low), high_(high), value_(std::clamp(value, low, high)) {}

    int value() const { return value_; }
    void set(int value) { value_ = std::clamp(value, low_, high_); }

private:
    int low_, high_, value_;
};`,
      write: cpp`class Percent : public Limited {
public:
    explicit Percent(int value) : Limited(value, 0, 100) {}
};`,
      main: cpp`Percent a(140), b(30);
b.set(-5);
std::cout << a.value() << " " << b.value() << "\n";`,
      hint: 'One line is enough: `explicit Percent(int value) : Limited(value, 0, 100) {}`.',
      shows: '100 0',
      calls: [['Percent(50).value()', 50]],
    }),
    fnTask('medium', 'After it has been built', {
      prompt: 'The constructor of `Widget` calls the virtual `label()`, which is too early: everything shows `?`. Move the call out: write a function `show()` in `Widget`, which shows the label, take the output out of the constructor, and call `show()` in `main` for both.',
      headers: S,
      starter: fnProgram(cpp`struct Widget {
    Widget() { std::cout << "[" << label() << "]\n"; }
    virtual ~Widget() = default;
    virtual std::string label() const { return "?"; }
};

struct Button : public Widget {
    std::string label() const override { return "OK"; }
};`, cpp`Widget w;
Button b;`, S),
      answer: fnProgram(cpp`struct Widget {
    virtual ~Widget() = default;
    virtual std::string label() const { return "?"; }
    void show() const { std::cout << "[" << label() << "]\n"; }
};

struct Button : public Widget {
    std::string label() const override { return "OK"; }
};`, cpp`Widget w;
Button b;
w.show();
b.show();`, S),
      hint: '`void show() const { std::cout << "[" << label() << "]\\n"; }`',
      shows: '[?]\n[OK]',
      again: { swap: [['"OK"', '"Go"']], shows: '[?]\n[Go]' },
    }),
    fnTask('hard', 'A report in parts', {
      prompt: 'Write a class `Report` with `text()`, which returns title, lines and end, each with a new line behind it. The title is given to the constructor. `lines()` is a promise and returns a `std::vector<std::string>`. `end()` is `--` unless it is replaced. Derive `Sales` with a constructor for a vector of `int`. It has a line like `day 1: 20` for each value, and its end is `sum: 50`.',
      headers: ['string', 'vector'],
      write: cpp`class Report {
public:
    explicit Report(const std::string& title) : title_(title) {}
    virtual ~Report() = default;

    std::string text() const {
        std::string result = title_ + "\n";
        for (const std::string& line : lines()) {
            result += line + "\n";
        }
        return result + end() + "\n";
    }

protected:
    virtual std::vector<std::string> lines() const = 0;
    virtual std::string end() const { return "--"; }

private:
    std::string title_;
};

class Sales : public Report {
public:
    Sales(const std::string& title, const std::vector<int>& days) : Report(title), days_(days) {}

protected:
    std::vector<std::string> lines() const override {
        std::vector<std::string> result;
        for (std::size_t i = 0; i < days_.size(); i++) {
            result.push_back("day " + std::to_string(i + 1) + ": " + std::to_string(days_[i]));
        }
        return result;
    }

    std::string end() const override {
        int sum = 0;
        for (int d : days_) {
            sum += d;
        }
        return "sum: " + std::to_string(sum);
    }

private:
    std::vector<int> days_;
};`,
      main: 'std::cout << Sales("Ice cream", {20, 30}).text();',
      hint: 'The constructor of `Sales` takes the title and the vector. `text()` stands only in the base. This is called the **template method** pattern: the base sets the order, and the others fill in the steps.',
      shows: 'Ice cream\nday 1: 20\nday 2: 30\nsum: 50',
      calls: [['Sales("x", {}).text()', '"x\\nsum: 0\\n"']],
    }),
    fnTask('hard', 'Count the living', {
      prompt: 'Write a base class `Counted`, whose constructors and destructor keep a static number `alive` up to date. A copy counts as well. Its constructors and destructor are `protected`, so that only derived classes can use it. Derive `Player` and `Monster` from it, which are both empty.',
      headers: ['type_traits', 'vector'],
      write: cpp`class Counted {
public:
    static inline int alive = 0;

protected:
    Counted() { alive++; }
    Counted(const Counted&) { alive++; }
    ~Counted() { alive--; }
};

class Player : public Counted {
};

class Monster : public Counted {
};`,
      main: cpp`Player p;
{
    Monster a, b = a;
    std::cout << Counted::alive << " ";
}
std::vector<Player> team(5, p);
std::cout << Counted::alive << "\n";`,
      hint: 'The derived classes need no code at all. Their constructors call that of the base by themselves, also when copying.',
      shows: '3 6',
      calls: [['std::is_default_constructible_v<Counted>', false], ['std::is_default_constructible_v<Player>', true]],
    }),
    fnTask('expert', 'Open and close', {
      prompt: 'Write a class `Section` that writes to a text of the caller. Its constructor gets the text (`std::string&`) and a name, and adds `<name>`. Its destructor adds `</name>`. `add(more)` adds a text. Derive `Bold`, which always has the name `b`, and `Link`, whose constructor takes an address: it opens with `<a href="...">` and closes with `</a>`. For that, `Section` has a second, protected constructor for the name and what is to stand behind it in the opening tag. Forbid copying.',
      headers: S,
      write: cpp`class Section {
public:
    Section(std::string& out, const std::string& name) : Section(out, name, "") {}

    ~Section() {
        out_ += "</" + name_ + ">";
    }

    Section(const Section&) = delete;
    Section& operator=(const Section&) = delete;

    void add(const std::string& more) {
        out_ += more;
    }

protected:
    Section(std::string& out, const std::string& name, const std::string& details) : out_(out), name_(name) {
        out_ += "<" + name + details + ">";
    }

private:
    std::string& out_;
    std::string name_;
};

class Bold : public Section {
public:
    explicit Bold(std::string& out) : Section(out, "b") {}
};

class Link : public Section {
public:
    Link(std::string& out, const std::string& address) : Section(out, "a", " href=\"" + address + "\"") {}
};`,
      main: cpp`std::string page;
{
    Section p(page, "p");
    p.add("See ");
    {
        Link a(page, "cats.html");
        Bold b(page);
        b.add("cats");
    }
    p.add("!");
}
std::cout << page << "\n";`,
      hint: 'One constructor may call another of the same class: `: Section(out, name, "")`. In a text, a quotation mark is written `\\"`.',
      shows: '<p>See <a href="cats.html"><b>cats</b></a>!</p>',
      calls: [['std::is_copy_constructible_v<Bold>', false]],
    }),
    fnTask('expert', 'The missing line', {
      prompt: 'If you write a copy assignment for a derived class yourself, you must not forget the base. Here, `a = b` copies the notes, but not the name. Repair it: call `Person::operator=(other);`. And if somebody assigns an object to itself, nothing may get lost, which `clear()` currently does.',
      headers: ['string', 'vector'],
      starter: fnProgram(cpp`struct Person {
    std::string name;
};

struct Student : public Person {
    std::vector<int> marks;

    Student(const std::string& n, const std::vector<int>& m) : Person{n}, marks(m) {}
    Student(const Student&) = default;

    Student& operator=(const Student& other) {
        marks.clear();
        for (int m : other.marks) {
            marks.push_back(m);
        }
        return *this;
    }
};`, cpp`Student a("Ann", {1}), b("Ben", {2, 3});
a = b;
std::cout << a.name << " " << a.marks.size() << "\n";`, ['string', 'vector']),
      answer: fnProgram(cpp`struct Person {
    std::string name;
};

struct Student : public Person {
    std::vector<int> marks;

    Student(const std::string& n, const std::vector<int>& m) : Person{n}, marks(m) {}
    Student(const Student&) = default;

    Student& operator=(const Student& other) {
        if (this == &other) {
            return *this;
        }
        Person::operator=(other);
        marks.clear();
        for (int m : other.marks) {
            marks.push_back(m);
        }
        return *this;
    }
};`, cpp`Student a("Ann", {1}), b("Ben", {2, 3});
a = b;
std::cout << a.name << " " << a.marks.size() << "\n";`, ['string', 'vector']),
      hint: 'At the top: `if (this == &other) { return *this; }`. Even better in real programs: `= default`, which does both correctly.',
      shows: 'Ben 2',
      tests: [['Assigned to itself, nothing gets lost', isTrue('[&]() -> bool { Student s("x", {1, 2}); Student& r = s; s = r; return s.marks.size() == 2 && s.name == "x"; }()')]],
    }),
  ],
  questions: [
    mc('What is built first?', ['The base', 'The members', 'The body of the own constructor', 'It is random'], 0, 'Then the members, and last the own body.', fnGives('base\nmember\nhouse', `${HOUSE.replaceAll(/\n {4}~\w+\(\).*$/gm, '')}`, 'House h;')),
    mc('And what goes last?', ['The base', 'The members', 'The own part', 'All at once'], 0, 'The opposite order.'),
    mc('What happens if the base constructor calls a virtual function?', ['The version of the base runs, since the derived part isn\'t there yet', 'The replacement runs', 'An error by the compiler', 'Both run'], 0, 'So don\'t do it.', fnGives('A', 'struct A { A() { hi(); } virtual ~A() = default; virtual void hi() const { std::cout << "A"; } };\nstruct B : public A { void hi() const override { std::cout << "B"; } };', 'B b;')),
    mc('What does `using Base::Base;` do?', ['It takes over the constructors of the base', 'It makes a new base', 'It copies the object', 'It includes a header'], 0, 'Good if nothing more is needed.'),
    mc('What does `final` behind a class name say?', ['Nobody may derive from it', 'It is finished and works', 'It is abstract', 'There may be only one object'], 0, 'Behind a function, it says that nobody may replace it.', fnFails('final', 'struct A final {};\nstruct B : public A {};', 'B b;')),
    mc('In which order are members built?', ['As they stand in the class', 'As in the list after the colon', 'By the alphabet', 'From large to small'], 0, 'Write both in the same order.'),
    mc('The base has only a constructor with one argument. What must the derived class do?', ['Call it in the list after the colon', 'Nothing', 'Write a second base', 'Delete the constructor'], 0, 'Otherwise the compiler looks for one without arguments.', fnFails('default constructor', 'struct A { explicit A(int) {} };\nstruct B : public A { B() {} };', 'B b;')),
    mc('What is the idea behind the template method pattern?', ['The base sets the order of the steps, and derived classes fill them in', 'Each class does everything itself', 'All functions are private', 'Classes are copied from a template file'], 0, 'As with `text()` of the report.'),
    qShort('Which word forbids deriving from a class?', 'final', '`class Leaf final`'),
  ],
})
