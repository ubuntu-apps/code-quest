// Inheritance and polymorphism: Everyone in their own way. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const ANIMAL = cpp`struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const { return "..."; }
};`
const TWO = `${ANIMAL}\n\n${cpp`struct Dog : public Animal {
    std::string sound() const override { return "woof"; }
};

struct Cat : public Animal {
    std::string sound() const override { return "meow"; }
};`}`
export default makeTopic({
  id: 'virtual_functions',
  title: 'Everyone in their own way',
  paragraphs: [
    'All animals make a sound, but each its own. A function in the base class that derived classes may replace is marked `virtual`. The replacement gets the word `override`:',
    fnExample(`${TWO}\n\n${cpp`void listen(const Animal& a) {
    std::cout << a.sound() << "\n";
}`}`, cpp`Dog rex;
Cat mia;
listen(rex);
listen(mia);`, S),
    '`listen` only knows that it has an animal. Still, the right sound comes, because the program looks **while it runs** which animal it really is. This is called **polymorphism**, "many forms".',
    'Without `virtual`, the type in the function would decide: `listen` would always call `Animal::sound`. That is a common mistake.',
    '`override` isn\'t needed, but always write it. Then the compiler checks that there really is such a virtual function in the base. A forgotten `const` or a typing mistake would otherwise make a new function that nobody calls.',
    'It only works by a **reference or a pointer**. With `void listen(Animal a)`, the animal part would be copied, and the rest cut off.',
    'And one rule: a class with virtual functions gets a **virtual destructor**, `virtual ~Animal() = default;`. You will see why in the stage after next.',
  ],
  sandboxCode: fnProgram(`${TWO}\n\n${cpp`struct Fish : public Animal {
};

void choir(const Animal& a, int times) {
    for (int i = 0; i < times; i++) {
        std::cout << a.sound() << " ";
    }
    std::cout << "\n";
}`}`, cpp`choir(Dog(), 3);
choir(Cat(), 2);
choir(Fish(), 1);`, S),
  sandboxSnippets: [
    snippet('Without virtual', fnProgram(cpp`struct Animal {
    std::string sound() const { return "..."; }
};

struct Dog : public Animal {
    std::string sound() const { return "woof"; }
};

void listen(const Animal& a) {
    std::cout << a.sound() << "\n";
}`, cpp`Dog rex;
listen(rex);
std::cout << rex.sound() << "\n";`, S)),
    snippet('override finds the mistake', fnProgram(`${ANIMAL}\n\n${cpp`struct Dog : public Animal {
    std::string sound() override { return "woof"; }
};`}`, cpp`// Shows an error: the const is missing, so it isn't the same function.
std::cout << Dog().sound() << "\n";`, S)),
  ],
  readMore: CPPREF('language/virtual', 'cppreference: virtual functions'),
  challenges: [
    fnTask('easy', 'A cow', {
      prompt: 'Write a struct `Cow`, derived from `Animal`, whose `sound` is `moo`.',
      headers: S,
      above: `${ANIMAL}\n\n${cpp`void listen(const Animal& a) {
    std::cout << a.sound() << "\n";
}`}`,
      write: cpp`struct Cow : public Animal {
    std::string sound() const override { return "moo"; }
};`,
      main: cpp`listen(Cow());
listen(Animal());`,
      hint: '`std::string sound() const override { return "moo"; }`',
      shows: 'moo\n...',
      typedOk: true,
    }),
    fnTask('easy', 'One word is missing', {
      prompt: '`price_of` always says 10, even for a child\'s ticket. Repair the class `Ticket` with one word, and add `override` in `ChildTicket`.',
      starter: fnProgram(cpp`struct Ticket {
    virtual ~Ticket() = default;
    int price() const { return 10; }
};

struct ChildTicket : public Ticket {
    int price() const { return 6; }
};

int price_of(const Ticket& t) {
    return t.price();
}`, cpp`std::cout << price_of(Ticket()) << " " << price_of(ChildTicket()) << "\n";`),
      answer: fnProgram(cpp`struct Ticket {
    virtual ~Ticket() = default;
    virtual int price() const { return 10; }
};

struct ChildTicket : public Ticket {
    int price() const override { return 6; }
};

int price_of(const Ticket& t) {
    return t.price();
}`, cpp`std::cout << price_of(Ticket()) << " " << price_of(ChildTicket()) << "\n";`),
      hint: 'A function that may be replaced needs `virtual` in the base.',
      shows: '10 6',
      again: { swap: [['return 6', 'return 4']], shows: '10 4' },
    }),
    fnTask('easy', 'Not by copy', {
      prompt: '`describe` takes a copy of the base part, so it always says `a shape`. Repair the function.',
      headers: S,
      starter: fnProgram(cpp`struct Shape {
    virtual ~Shape() = default;
    virtual std::string name() const { return "a shape"; }
};

struct Circle : public Shape {
    std::string name() const override { return "a circle"; }
};

void describe(Shape s) {
    std::cout << "This is " << s.name() << "\n";
}`, cpp`describe(Circle());
describe(Shape());`, S),
      answer: fnProgram(cpp`struct Shape {
    virtual ~Shape() = default;
    virtual std::string name() const { return "a shape"; }
};

struct Circle : public Shape {
    std::string name() const override { return "a circle"; }
};

void describe(const Shape& s) {
    std::cout << "This is " << s.name() << "\n";
}`, cpp`describe(Circle());
describe(Shape());`, S),
      hint: 'Take a reference: `const Shape& s`.',
      shows: 'This is a circle\nThis is a shape',
      again: { swap: [['"a circle"', '"a ring"']], shows: 'This is a ring\nThis is a shape' },
    }),
    fnTask('medium', 'Pay by the hour', {
      prompt: '`Worker` has a fixed pay of 3000. Write `HourlyWorker`, derived from it, with a constructor for the hours and the pay for one hour. Its `pay()` multiplies them, and every hour above 160 counts one and a half times.',
      above: cpp`class Worker {
public:
    virtual ~Worker() = default;
    virtual double pay() const { return 3000; }
};`,
      write: cpp`class HourlyWorker : public Worker {
public:
    HourlyWorker(double hours, double rate) : hours_(hours), rate_(rate) {}

    double pay() const override {
        double extra = hours_ > 160 ? hours_ - 160 : 0;
        return (hours_ + extra / 2) * rate_;
    }

private:
    double hours_, rate_;
};

void show_pay(const Worker& w) {
    std::cout << w.pay() << "\n";
}`,
      main: cpp`show_pay(Worker());
show_pay(HourlyWorker(100, 20));
show_pay(HourlyWorker(170, 20));`,
      hint: 'Also write `show_pay(const Worker& w)`, which shows the pay. For the extra hours, half of them comes on top.',
      shows: '3000\n2000\n3500',
      calls: [['HourlyWorker(160, 10).pay()', 1600], ['HourlyWorker(0, 10).pay()', 0]],
    }),
    fnTask('medium', 'More than the base', {
      prompt: '`Coffee` has `price()` 2.5 and `name()` `coffee`. Write `MilkCoffee`, which costs half a euro more than any coffee, and whose name is `coffee with milk`. Don\'t write down the numbers and names again, but call the functions of the base: `Coffee::price()`.',
      headers: S,
      above: cpp`struct Coffee {
    virtual ~Coffee() = default;
    virtual double price() const { return 2.5; }
    virtual std::string name() const { return "coffee"; }
};

void bill(const Coffee& c) {
    std::cout << c.name() << ": " << c.price() << "\n";
}`,
      write: cpp`struct MilkCoffee : public Coffee {
    double price() const override { return Coffee::price() + 0.5; }
    std::string name() const override { return Coffee::name() + " with milk"; }
};`,
      main: cpp`bill(Coffee());
bill(MilkCoffee());`,
      hint: '`double price() const override { return Coffee::price() + 0.5; }`',
      shows: 'coffee: 2.5\ncoffee with milk: 3',
      again: { swap: [['return 2.5', 'return 4']], shows: 'coffee: 4\ncoffee with milk: 4.5' },
    }),
    fnTask('medium', 'The base decides the order', {
      prompt: 'A virtual function may also be called from another function of the base. `Greeting::show()` puts the parts together. Write `Birthday`, which only replaces `middle()`, with the text `happy birthday`.',
      headers: S,
      above: cpp`class Greeting {
public:
    virtual ~Greeting() = default;

    void show(const std::string& name) const {
        std::cout << "Dear " << name << ", " << middle() << "!\n";
    }

protected:
    virtual std::string middle() const { return "hello"; }
};`,
      write: cpp`class Birthday : public Greeting {
protected:
    std::string middle() const override { return "happy birthday"; }
};`,
      main: cpp`Greeting().show("Ann");
Birthday().show("Ben");`,
      hint: 'Only one function, with `override`. `show` is not written again.',
      shows: 'Dear Ann, hello!\nDear Ben, happy birthday!',
      again: { swap: [['"Ben"', '"Kim"']], shows: 'Dear Ann, hello!\nDear Kim, happy birthday!' },
    }),
    fnTask('hard', 'Players with a plan', {
      prompt: 'In rock, paper, scissors, every `Player` has `choose(round)`, which returns `r`, `p` or `s`. Write `Rock`, who always takes `r`, and `Cycle`, who takes r, p, s in turn (round 0, 1, 2 and so on). Then write `play`, which lets two players play a number of rounds, and returns the wins of the first minus those of the second. Paper beats rock, scissors beat paper, and rock beats scissors.',
      above: cpp`struct Player {
    virtual ~Player() = default;
    virtual char choose(int round) const = 0;
};`,
      write: cpp`struct Rock : public Player {
    char choose(int) const override { return 'r'; }
};

struct Cycle : public Player {
    char choose(int round) const override { return "rps"[round % 3]; }
};

bool beats(char a, char b) {
    return (a == 'p' && b == 'r') || (a == 's' && b == 'p') || (a == 'r' && b == 's');
}

int play(const Player& a, const Player& b, int rounds) {
    int score = 0;
    for (int i = 0; i < rounds; i++) {
        char x = a.choose(i), y = b.choose(i);
        score += beats(x, y) - beats(y, x);
    }
    return score;
}`,
      main: cpp`std::cout << play(Rock(), Cycle(), 3) << " " << play(Rock(), Cycle(), 5) << "\n";`,
      hint: 'The `= 0` in `Player` means that every player must have their own `choose`. A helper `beats(a, b)` makes `play` short.',
      shows: '0 -1',
      calls: [['play(Cycle(), Rock(), 2)', 1], ['play(Rock(), Rock(), 9)', 0], ['play(Rock(), Cycle(), 0)', 0]],
    }),
    fnTask('hard', 'Compare any two', {
      prompt: 'Write `Shape` with a virtual `area()`, which gives 0, and the derived `Rectangle` (width, height) and `Circle` (radius; use 3.14159 for pi). Then write `larger`, which returns a reference to the shape with the larger area, the first one if they are equal.',
      write: cpp`struct Shape {
    virtual ~Shape() = default;
    virtual double area() const { return 0; }
};

struct Rectangle : public Shape {
    double width, height;

    Rectangle(double w, double h) : width(w), height(h) {}
    double area() const override { return width * height; }
};

struct Circle : public Shape {
    double radius;

    explicit Circle(double r) : radius(r) {}
    double area() const override { return 3.14159 * radius * radius; }
};

const Shape& larger(const Shape& a, const Shape& b) {
    return b.area() > a.area() ? b : a;
}`,
      main: cpp`Rectangle r(3, 4);
Circle c(2);
std::cout << larger(r, c).area() << " " << larger(Shape(), r).area() << "\n";`,
      hint: 'The type of the answer is `const Shape&`. It refers to one of the two that the caller has.',
      shows: '12.5664 12',
      calls: [['Circle(1).area()', 3.14159]],
      tests: [['With equal areas, the first', isTrue('[&]() -> bool { Rectangle a(2, 3), b(3, 2); return &larger(a, b) == &a; }()')]],
    }),
    fnTask('expert', 'Say who you are', {
      prompt: 'Make `std::cout << x` work for every `Thing`, also for derived ones. An operator can\'t be virtual itself. So give `Thing` a virtual function `print(std::ostream& out)`, and let **one** `operator<<` for `const Thing&` call it. A `Thing` prints `thing`. A `Book` (title) prints `"Dune"` with the quotation marks, and a `Coin` (value) prints `[5]`.',
      headers: S,
      write: cpp`struct Thing {
    virtual ~Thing() = default;
    virtual void print(std::ostream& out) const { out << "thing"; }
};

struct Book : public Thing {
    std::string title;

    explicit Book(const std::string& t) : title(t) {}
    void print(std::ostream& out) const override { out << '"' << title << '"'; }
};

struct Coin : public Thing {
    int value;

    explicit Coin(int v) : value(v) {}
    void print(std::ostream& out) const override { out << "[" << value << "]"; }
};

std::ostream& operator<<(std::ostream& out, const Thing& t) {
    t.print(out);
    return out;
}`,
      main: cpp`std::cout << Thing() << " " << Book("Dune") << " " << Coin(5) << "\n";`,
      hint: '`std::ostream& operator<<(std::ostream& out, const Thing& t)` calls `t.print(out)` and returns `out`.',
      shows: 'thing "Dune" [5]',
      again: { swap: [['Coin(5)', 'Coin(20)']], shows: 'thing "Dune" [20]' },
    }),
    fnTask('expert', 'Filters in a row', {
      prompt: 'A `Filter` changes a text: `apply(text)`. The base returns it as it is. Write `Upper`, which makes capital letters, `Stars(n)`, which puts `n` stars on both sides, and `Both`, whose constructor takes two filters by `const &`, and which applies the first and then the second. Since `Both` is a `Filter` itself, it can contain another `Both`.',
      headers: ['cctype', 'string'],
      above: cpp`struct Filter {
    virtual ~Filter() = default;
    virtual std::string apply(const std::string& text) const { return text; }
};`,
      write: cpp`struct Upper : public Filter {
    std::string apply(const std::string& text) const override {
        std::string result;
        for (char c : text) {
            result += static_cast<char>(std::toupper(c));
        }
        return result;
    }
};

class Stars : public Filter {
public:
    explicit Stars(int n) : n_(n) {}

    std::string apply(const std::string& text) const override {
        std::string stars(n_, '*');
        return stars + text + stars;
    }

private:
    int n_;
};

class Both : public Filter {
public:
    Both(const Filter& first, const Filter& second) : first_(first), second_(second) {}

    std::string apply(const std::string& text) const override {
        return second_.apply(first_.apply(text));
    }

private:
    const Filter& first_;
    const Filter& second_;
};`,
      main: cpp`Upper upper;
Stars one(1), two(2);
Both a(upper, one);
Both b(a, two);
std::cout << a.apply("hey") << " " << b.apply("hey") << "\n";`,
      hint: '`Both` keeps two members of the type `const Filter&`. Its `apply` is `second_.apply(first_.apply(text))`.',
      shows: '*HEY* ***HEY***',
      calls: [['Stars(0).apply("x")', '"x"'], ['Filter().apply("x")', '"x"']],
    }),
  ],
  questions: [
    mc('What does `virtual` allow?', ['Derived classes may replace the function, and the right one is called', 'The function is private', 'The function runs faster', 'The function has no body'], 0, 'Even through a reference to the base.'),
    mc('What does this show?\n```\nconst Animal& a = rex;  // a Dog\nstd::cout << a.sound();\n```', ['woof', '...', 'An error', 'meow'], 0, 'The program looks which animal it really is.', fnGives('woof', TWO, 'Dog rex;\nconst Animal& a = rex;\nstd::cout << a.sound();', S)),
    mc('What is `override` good for?', ['The compiler checks that the base has such a virtual function', 'It makes the function virtual for the first time', 'It deletes the base function', 'It is needed for every function'], 0, 'Typing mistakes come to light.', fnFails('override', `${ANIMAL}\nstruct Dog : public Animal { std::string sund() const override { return "woof"; } };`, 'std::cout << Dog().sund();', S)),
    mc('What does "polymorphism" mean?', ['The same call does the right thing for each type', 'Many variables', 'Many files', 'Copying objects'], 0, '"Many forms".'),
    mc('What happens with `void listen(Animal a)` and a `Dog`?', ['Only the animal part is copied, so the sound is "..."', 'woof', 'An error', 'The dog is moved'], 0, 'It works only by a reference or a pointer.', fnGives('...', `${TWO}\nvoid listen(Animal a) { std::cout << a.sound(); }`, 'listen(Dog());', S)),
    mc('How do you call the version of the base `Coffee` inside a replacement?', ['Coffee::price()', 'price()', 'base.price()', 'virtual price()'], 0, '`price()` alone would call itself for ever.'),
    mc('What happens without `virtual`, if a function takes `const Animal&`?', ['The version of Animal is called', 'The version of Dog is called', 'An error', 'Both are called'], 0, 'Then the type in the function decides.'),
    mc('What else does a class with virtual functions need?', ['A virtual destructor', 'A vector', 'A second base class', 'A main function'], 0, '`virtual ~Animal() = default;`'),
    qShort('Which word stands behind a function that replaces a virtual one?', 'override', '`std::string sound() const override`'),
  ],
})
