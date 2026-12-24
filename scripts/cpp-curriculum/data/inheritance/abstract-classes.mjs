// Inheritance and polymorphism: A promise to keep. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const SHAPE = cpp`class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
    virtual std::string name() const = 0;
};`
export default makeTopic({
  id: 'abstract_classes',
  title: 'A promise to keep',
  paragraphs: [
    'What is the area of "a shape"? Nobody can say. Only a circle or a rectangle has one. So the base class only **promises** that there will be a function, and leaves out the body with `= 0`:',
    fnExample(`${SHAPE}\n\n${cpp`class Square : public Shape {
public:
    explicit Square(double side) : side_(side) {}

    double area() const override { return side_ * side_; }
    std::string name() const override { return "square"; }

private:
    double side_;
};`}`, cpp`Square s(3);
const Shape& shape = s;
std::cout << shape.name() << " " << shape.area() << "\n";`, S),
    'Such a function is called **pure virtual**. A class with at least one of them is **abstract**: you can\'t make objects of it. `Shape s;` is an error.',
    'A derived class must keep all the promises. If one is missing, it is abstract as well.',
    'A class that has only pure virtual functions is an **interface**. It is like a socket: it says which plug fits, and not what is behind it. Everything that can be switched on fits a function that takes a `Switchable&`, whether it is a lamp or a coffee machine.',
    'That makes programs easy to extend. The function that uses the interface doesn\'t change when you invent a new lamp.',
  ],
  sandboxCode: fnProgram(cpp`class Switchable {
public:
    virtual ~Switchable() = default;
    virtual void on() = 0;
    virtual void off() = 0;
};

class Lamp : public Switchable {
public:
    void on() override { std::cout << "light\n"; }
    void off() override { std::cout << "dark\n"; }
};

class Radio : public Switchable {
public:
    void on() override { std::cout << "music\n"; }
    void off() override { std::cout << "silence\n"; }
};

void test(Switchable& s) {
    s.on();
    s.off();
}`, cpp`Lamp lamp;
Radio radio;
test(lamp);
test(radio);`),
  sandboxSnippets: [
    snippet('No "shape" as such', fnProgram(SHAPE, cpp`// Shows an error: Shape is abstract, so there can't be any object of it.
Shape s;`, S)),
    snippet('A promise not kept', fnProgram(`${SHAPE}\n\n${cpp`class Dot : public Shape {
public:
    double area() const override { return 0; }
};`}`, cpp`// Shows an error: Dot has no name(), so it is abstract too.
Dot d;`, S)),
  ],
  readMore: CPPREF('language/abstract_class', 'cppreference: abstract classes'),
  challenges: [
    fnTask('easy', 'A rectangle', {
      prompt: 'Write a class `Rectangle` that keeps both promises of `Shape`. Its constructor takes width and height, and its name is `rectangle`.',
      headers: S,
      above: `${SHAPE}\n\n${cpp`void show(const Shape& s) {
    std::cout << s.name() << " " << s.area() << "\n";
}`}`,
      write: cpp`class Rectangle : public Shape {
public:
    Rectangle(double width, double height) : width_(width), height_(height) {}

    double area() const override { return width_ * height_; }
    std::string name() const override { return "rectangle"; }

private:
    double width_, height_;
};`,
      main: 'show(Rectangle(4, 2.5));',
      hint: 'Two functions with `override`, exactly as they stand in `Shape`, but with a body.',
      shows: 'rectangle 10',
      again: { swap: [['4, 2.5', '3, 3']], shows: 'rectangle 9' },
    }),
    fnTask('easy', 'What is missing?', {
      prompt: '`Drum` can\'t be made, since it is still abstract. Add what is missing: a drum is played with `bum`.',
      headers: S,
      starter: fnProgram(cpp`struct Instrument {
    virtual ~Instrument() = default;
    virtual std::string name() const = 0;
    virtual void play() const = 0;
};

struct Drum : public Instrument {
    std::string name() const override { return "drum"; }
};`, cpp`Drum d;
std::cout << d.name() << ": ";
d.play();`, S),
      answer: fnProgram(cpp`struct Instrument {
    virtual ~Instrument() = default;
    virtual std::string name() const = 0;
    virtual void play() const = 0;
};

struct Drum : public Instrument {
    std::string name() const override { return "drum"; }
    void play() const override { std::cout << "bum\n"; }
};`, cpp`Drum d;
std::cout << d.name() << ": ";
d.play();`, S),
      hint: '`void play() const override { std::cout << "bum\\n"; }`',
      shows: 'drum: bum',
      typedOk: true,
    }),
    fnTask('easy', 'Promise it yourself', {
      prompt: 'Write the abstract struct `Vehicle` with a pure virtual function `int wheels() const` and a virtual destructor. `Bike` and `Car` are ready.',
      headers: ['type_traits'],
      starter: fnProgram(cpp`// Write Vehicle here

struct Bike : public Vehicle {
    int wheels() const override { return 2; }
};

struct Car : public Vehicle {
    int wheels() const override { return 4; }
};

int all_wheels(const Vehicle& a, const Vehicle& b) {
    return a.wheels() + b.wheels();
}`, 'std::cout << all_wheels(Bike(), Car()) << "\\n";', ['type_traits']),
      answer: fnProgram(cpp`struct Vehicle {
    virtual ~Vehicle() = default;
    virtual int wheels() const = 0;
};

struct Bike : public Vehicle {
    int wheels() const override { return 2; }
};

struct Car : public Vehicle {
    int wheels() const override { return 4; }
};

int all_wheels(const Vehicle& a, const Vehicle& b) {
    return a.wheels() + b.wheels();
}`, 'std::cout << all_wheels(Bike(), Car()) << "\\n";', ['type_traits']),
      hint: '`virtual int wheels() const = 0;`',
      shows: '6',
      calls: [['std::is_abstract_v<Vehicle>', true], ['std::has_virtual_destructor_v<Vehicle>', true]],
    }),
    fnTask('medium', 'Everything that can be paid', {
      prompt: 'Write two classes for the interface `Payment`. `Cash` has an amount and can pay as long as there is enough. `Card` has a limit, and may go into debt up to it: with a limit of 50, the sum of all payments may be 50. `pay(amount)` returns whether it worked, and takes nothing if it didn\'t.',
      above: cpp`class Payment {
public:
    virtual ~Payment() = default;
    virtual bool pay(int amount) = 0;
};`,
      write: cpp`class Cash : public Payment {
public:
    explicit Cash(int money) : money_(money) {}

    bool pay(int amount) override {
        if (amount > money_) {
            return false;
        }
        money_ -= amount;
        return true;
    }

private:
    int money_;
};

class Card : public Payment {
public:
    explicit Card(int limit) : limit_(limit) {}

    bool pay(int amount) override {
        if (debt_ + amount > limit_) {
            return false;
        }
        debt_ += amount;
        return true;
    }

private:
    int limit_;
    int debt_ = 0;
};

int buy_many(Payment& p, int price) {
    int count = 0;
    while (p.pay(price)) {
        count++;
    }
    return count;
}`,
      main: cpp`Cash cash(20);
Card card(50);
std::cout << buy_many(cash, 6) << " " << buy_many(card, 6) << "\n";`,
      hint: 'Also write `buy_many(Payment& p, int price)`, which pays as often as it works, and returns how often that was.',
      shows: '3 8',
      calls: [['Cash(5).pay(5)', true], ['Card(5).pay(6)', false]],
    }),
    fnTask('medium', 'Write it somewhere', {
      prompt: 'A `Log` receives messages by `write(text)`. Write `ScreenLog`, which shows each one with `> ` in front, and `MemoryLog`, which collects them in a public vector `lines`. `work` doesn\'t know which of them it gets.',
      headers: ['string', 'vector'],
      above: cpp`struct Log {
    virtual ~Log() = default;
    virtual void write(const std::string& text) = 0;
};

void work(Log& log) {
    log.write("start");
    log.write("end");
}`,
      write: cpp`struct ScreenLog : public Log {
    void write(const std::string& text) override {
        std::cout << "> " << text << "\n";
    }
};

struct MemoryLog : public Log {
    std::vector<std::string> lines;

    void write(const std::string& text) override {
        lines.push_back(text);
    }
};`,
      main: cpp`ScreenLog screen;
MemoryLog memory;
work(screen);
work(memory);
std::cout << memory.lines.size() << " " << memory.lines[1] << "\n";`,
      hint: 'Both keep the same promise in their own way. This is very useful for testing: the test looks into `lines`.',
      shows: '> start\n> end\n2 end',
      typedOk: true,
    }),
    fnTask('medium', 'What fits all of them', {
      prompt: 'Put into the abstract class `Animal` what holds for all animals: a constructor for the name, and `introduce()`, which shows `Rex says woof`. Only `sound()` stays a promise. `Dog` and `Cat` then need just one function each, and take the constructor with `using Animal::Animal;`.',
      headers: S,
      write: cpp`class Animal {
public:
    explicit Animal(const std::string& name) : name_(name) {}
    virtual ~Animal() = default;

    void introduce() const {
        std::cout << name_ << " says " << sound() << "\n";
    }

protected:
    virtual std::string sound() const = 0;

private:
    std::string name_;
};

class Dog : public Animal {
public:
    using Animal::Animal;

protected:
    std::string sound() const override { return "woof"; }
};

class Cat : public Animal {
public:
    using Animal::Animal;

protected:
    std::string sound() const override { return "meow"; }
};`,
      main: cpp`Dog("Rex").introduce();
Cat("Mia").introduce();`,
      hint: '`introduce` stands in the base and calls `sound()`, although that has no body there. An abstract class may very well have a constructor and members.',
      shows: 'Rex says woof\nMia says meow',
      again: { swap: [['"Rex"', '"Bo"']], shows: 'Bo says woof\nMia says meow' },
    }),
    fnTask('hard', 'Any function on a graph', {
      prompt: 'Write the interface `Function` with `double at(double x) const`. Write `Line(a, b)`, which is a·x + b, `Square`, which is x·x, and `Sum(f, g)`, which adds two functions that it keeps by `const &`. Then write `area`, which works out the area below a function from `from` to `to` in `n` strips: each is as wide as the others, and as high as the function in its middle.',
      write: cpp`struct Function {
    virtual ~Function() = default;
    virtual double at(double x) const = 0;
};

struct Line : public Function {
    double a, b;

    Line(double a_, double b_) : a(a_), b(b_) {}
    double at(double x) const override { return a * x + b; }
};

struct Square : public Function {
    double at(double x) const override { return x * x; }
};

struct Sum : public Function {
    const Function& f;
    const Function& g;

    Sum(const Function& f_, const Function& g_) : f(f_), g(g_) {}
    double at(double x) const override { return f.at(x) + g.at(x); }
};

double area(const Function& f, double from, double to, int n) {
    double width = (to - from) / n, sum = 0;
    for (int i = 0; i < n; i++) {
        sum += f.at(from + (i + 0.5) * width) * width;
    }
    return sum;
}`,
      main: cpp`Line line(2, 1);
Square square;
Sum both(line, square);
std::cout << both.at(3) << " " << area(line, 0, 4, 10) << "\n";`,
      hint: 'The middle of strip `i` is `from + (i + 0.5) * width`.',
      shows: '16 20',
      calls: [['area(Line(0, 5), 1, 3, 7)', 10], ['area(Square(), 0, 2, 2)', 2.5]],
    }),
    fnTask('hard', 'Two sockets', {
      prompt: 'A class may have several interfaces: `class Phone : public Camera, public Player`. Write a `Phone` with a battery of 10. A photo takes 3, a song 2, and each function returns whether there was enough, and otherwise takes nothing. `battery()` returns the rest.',
      above: cpp`struct Camera {
    virtual ~Camera() = default;
    virtual bool take_photo() = 0;
};

struct Player {
    virtual ~Player() = default;
    virtual bool play_song() = 0;
};

int photos(Camera& c, int wanted) {
    int count = 0;
    while (count < wanted && c.take_photo()) {
        count++;
    }
    return count;
}

int songs(Player& p, int wanted) {
    int count = 0;
    while (count < wanted && p.play_song()) {
        count++;
    }
    return count;
}`,
      write: cpp`class Phone : public Camera, public Player {
public:
    bool take_photo() override { return use(3); }
    bool play_song() override { return use(2); }
    int battery() const { return battery_; }

private:
    bool use(int energy) {
        if (energy > battery_) {
            return false;
        }
        battery_ -= energy;
        return true;
    }

    int battery_ = 10;
};`,
      main: cpp`Phone p;
int a = photos(p, 1), b = songs(p, 9);
std::cout << a << " " << b << " " << p.battery() << "\n";`,
      hint: 'A private helper `use(energy)` does the work for both.',
      shows: '1 3 1',
      again: { swap: [['photos(p, 1)', 'photos(p, 9)']], shows: '3 0 1' },
    }),
    fnTask('expert', 'Tested without a clock', {
      prompt: 'Code that asks the real clock is hard to test. So `greeting` takes an interface `Clock` with `int hour() const`. It returns `good morning` before 12, `good evening` from 18 on, and otherwise `hello`. Write `Clock`, `greeting`, and a `FakeClock`, whose hour you can set by its constructor and by `set(hour)`.',
      headers: ['string', 'type_traits'],
      write: cpp`class Clock {
public:
    virtual ~Clock() = default;
    virtual int hour() const = 0;
};

class FakeClock : public Clock {
public:
    explicit FakeClock(int hour) : hour_(hour) {}

    int hour() const override { return hour_; }
    void set(int hour) { hour_ = hour; }

private:
    int hour_;
};

std::string greeting(const Clock& clock) {
    int h = clock.hour();
    return h < 12 ? "good morning" : h >= 18 ? "good evening" : "hello";
}`,
      main: cpp`FakeClock clock(9);
std::cout << greeting(clock) << "\n";
clock.set(12);
std::cout << greeting(clock) << "\n";
clock.set(18);
std::cout << greeting(clock) << "\n";`,
      hint: 'Two classes and a function. `greeting` takes a `const Clock&`, and not a `FakeClock`.',
      shows: 'good morning\nhello\ngood evening',
      calls: [['std::is_abstract_v<Clock>', true], ['greeting(FakeClock(17))', '"hello"'], ['greeting(FakeClock(0))', '"good morning"']],
    }),
    fnTask('expert', 'A source of numbers', {
      prompt: 'The interface `Source` has `bool next(int& n)`: it puts the next number into `n` and returns `true`, or returns `false` at the end. Write `Range(from, to)`, which gives all numbers from `from` to `to`, both included, `Only(source, test)`, which lets through only what passes a test (`std::function<bool(int)>`), and `First(source, count)`, which ends after `count` numbers, and then takes nothing more from its source. `Only` and `First` keep their source by reference. `total` adds up a source.',
      headers: ['functional', 'utility'],
      above: cpp`struct Source {
    virtual ~Source() = default;
    virtual bool next(int& n) = 0;
};

int total(Source& s) {
    int sum = 0, n = 0;
    while (s.next(n)) {
        sum += n;
    }
    return sum;
}`,
      write: cpp`class Range : public Source {
public:
    Range(int from, int to) : at_(from), to_(to) {}

    bool next(int& n) override {
        if (at_ > to_) {
            return false;
        }
        n = at_++;
        return true;
    }

private:
    int at_, to_;
};

class Only : public Source {
public:
    Only(Source& source, std::function<bool(int)> test) : source_(source), test_(std::move(test)) {}

    bool next(int& n) override {
        while (source_.next(n)) {
            if (test_(n)) {
                return true;
            }
        }
        return false;
    }

private:
    Source& source_;
    std::function<bool(int)> test_;
};

class First : public Source {
public:
    First(Source& source, int count) : source_(source), left_(count) {}

    bool next(int& n) override {
        if (left_ <= 0) {
            return false;
        }
        left_--;
        return source_.next(n);
    }

private:
    Source& source_;
    int left_;
};`,
      main: cpp`Range all(1, 100);
Only even(all, [](int n) { return n % 2 == 0; });
First three(even, 3);
std::cout << total(three) << " " << total(even) << "\n";`,
      hint: '`Only::next` asks its source until a number passes. `First::next` counts down, and asks its source only if something is left.',
      shows: '12 2538',
      tests: [['Range(3, 1) is empty', isTrue('[&]() -> bool { Range r(3, 1); int n = 0; return !r.next(n) && total(r) == 0; }()')]],
    }),
  ],
  questions: [
    mc('What does `= 0` mean in `virtual double area() const = 0;`?', ['There is no body here, derived classes must write one', 'The area is 0', 'The function returns 0', 'The function is deleted'], 0, 'This is called pure virtual.'),
    mc('What is an abstract class?', ['One you can\'t make objects of', 'One without a name', 'One that is hard to understand', 'One without members'], 0, 'It has at least one pure virtual function.', fnFails('abstract', 'struct Shape { virtual double area() const = 0; };', 'Shape s;')),
    mc('What happens if a derived class leaves out one of the promised functions?', ['It is abstract as well', 'It gets an empty one', 'It returns 0', 'Nothing'], 0, 'You can\'t make objects of it then.'),
    mc('What is an interface?', ['A class that only promises functions', 'A screen', 'A class with only private members', 'A file'], 0, 'It says what something can do, and not how.'),
    mc('What is good about a function that takes a `Switchable&`?', ['It works with devices that are invented later', 'It is private', 'It needs no arguments', 'It copies the device'], 0, 'It doesn\'t have to be changed.'),
    mc('May an abstract class have members and a constructor?', ['Yes, derived classes use them', 'No', 'Only members', 'Only if it is empty'], 0, 'It may hold everything that is the same for all.'),
    mc('What does `class Phone : public Camera, public Player` mean?', ['A phone can do what both interfaces promise', 'A phone has two names', 'It is an error', 'A phone is either one or the other'], 0, 'It must keep all the promises of both.'),
    mc('Why does a test use a `FakeClock`?', ['So that it can decide what time it is', 'It is cheaper', 'The real clock is wrong', 'To save memory'], 0, 'A test must give the same result each time.'),
    qShort('What stands at the end of a pure virtual function, instead of a body? Write both signs, with a space between.', '= 0', '`virtual void on() = 0;`'),
  ],
})
