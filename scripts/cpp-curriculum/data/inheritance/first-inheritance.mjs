// Inheritance and polymorphism: Building on a class. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const ANIMAL = cpp`struct Animal {
    std::string name;
    int energy = 10;

    explicit Animal(const std::string& n) : name(n) {}

    void eat() { energy += 5; }
};`
export default makeTopic({
  id: 'first_inheritance',
  title: 'Building on a class',
  paragraphs: [
    'A dog is an animal. A bird is an animal too. Both have a name and get hungry, but only the bird flies. With **inheritance**, you write what they share only once:',
    fnExample(`${ANIMAL}\n\n${cpp`struct Bird : public Animal {
    explicit Bird(const std::string& n) : Animal(n) {}

    void fly() { energy -= 3; }
};`}`, cpp`Bird tweety("Tweety");
tweety.eat();
tweety.fly();
std::cout << tweety.name << " " << tweety.energy << "\n";`, S),
    '`struct Bird : public Animal` says "a bird **is an** animal". `Animal` is the **base class**, and `Bird` is **derived** from it. A bird has everything an animal has, and `fly` on top.',
    'The base part is built first. So the constructor of `Bird` calls the one of `Animal` in the list after the colon: `: Animal(n)`.',
    'A function that takes an `Animal&` also accepts a `Bird`, since a bird is an animal. Not the other way round: not every animal can fly.',
    'In a `class`, private members of the base are hidden from derived classes too. What they should be able to use is marked `protected:`, but the rest of the program still can\'t. The word `public` in `: public Animal` means that everybody may know that a bird is an animal. You almost always want that.',
    'Use inheritance only if the sentence "a … is a …" is really true. A car is not an engine. It **has** an engine, and that is a member.',
  ],
  sandboxCode: fnProgram(cpp`class Account {
public:
    explicit Account(int money) : money_(money) {}

    int money() const { return money_; }
    void pay_in(int amount) { money_ += amount; }

protected:
    int money_;
};

class SavingsAccount : public Account {
public:
    using Account::Account;

    void add_interest(int percent) { money_ += money_ * percent / 100; }
};`, cpp`SavingsAccount a(200);
a.pay_in(100);
a.add_interest(10);
std::cout << a.money() << "\n";`),
  sandboxSnippets: [
    snippet('A function for all animals', fnProgram(`${ANIMAL}\n\n${cpp`struct Dog : public Animal {
    Dog() : Animal("Rex") {}
};

void feed(Animal& a) {
    a.eat();
    std::cout << a.name << " " << a.energy << "\n";
}`}`, cpp`Dog rex;
Animal somebody("Somebody");
feed(rex);
feed(somebody);`, S)),
    snippet('Not every animal flies', fnProgram(`${ANIMAL}\n\n${cpp`struct Bird : public Animal {
    using Animal::Animal;
    void fly() { energy -= 3; }
};`}`, cpp`// Shows an error: an Animal has no function fly.
Animal a("Rex");
a.fly();`, S)),
  ],
  readMore: CPPREF('language/derived_class', 'cppreference: derived classes'),
  challenges: [
    fnTask('easy', 'A cat', {
      prompt: 'Write a struct `Cat` that is derived from `Animal`, with a constructor for the name and a function `purr()`, which shows `Mia purrs`.',
      headers: S,
      above: ANIMAL,
      write: cpp`struct Cat : public Animal {
    explicit Cat(const std::string& n) : Animal(n) {}

    void purr() const {
        std::cout << name << " purrs\n";
    }
};`,
      main: cpp`Cat mia("Mia");
mia.purr();
mia.eat();
std::cout << mia.energy << "\n";`,
      hint: '`struct Cat : public Animal`, and `explicit Cat(const std::string& n) : Animal(n) {}`.',
      shows: 'Mia purrs\n15',
      again: { swap: [['"Mia"', '"Tom"']], shows: 'Tom purrs\n15' },
    }),
    fnTask('easy', 'An electric car', {
      prompt: 'Every `Car` has `km`. Derive `ElectricCar` with one more member, `int battery = 100;`, and a function `trip(int distance)`, which adds to the kilometres and takes 1 from the battery for every 4 km.',
      above: cpp`struct Car {
    int km = 0;
};`,
      write: cpp`struct ElectricCar : public Car {
    int battery = 100;

    void trip(int distance) {
        km += distance;
        battery -= distance / 4;
    }
};`,
      main: cpp`ElectricCar c;
c.trip(40);
c.trip(20);
std::cout << c.km << " " << c.battery << "\n";`,
      hint: 'You use `km` as if it were your own member.',
      shows: '60 85',
      again: { swap: [['trip(20)', 'trip(100)']], shows: '140 65' },
    }),
    fnTask('easy', 'For every shape', {
      prompt: '`Circle` and `Square` are both derived from `Shape`. Write **one** function `paint`, which works for both: it sets the colour of a shape.',
      headers: S,
      above: cpp`struct Shape {
    std::string colour = "white";
};

struct Circle : public Shape {
    double radius = 1;
};

struct Square : public Shape {
    double side = 1;
};`,
      write: cpp`void paint(Shape& s, const std::string& colour) {
    s.colour = colour;
}`,
      main: cpp`Circle c;
Square q;
paint(c, "red");
paint(q, "blue");
std::cout << c.colour << " " << q.colour << "\n";`,
      hint: 'The parameter is a `Shape&`. Without the `&`, only a copy would be painted.',
      shows: 'red blue',
      again: { swap: [['"red"', '"green"']], shows: 'green blue' },
    }),
    fnTask('medium', 'Protected', {
      prompt: 'The class `Counter` keeps its number private, so `StepCounter` doesn\'t compile. Repair `Counter`, so that derived classes may use the number, but nobody else.',
      starter: fnProgram(cpp`class Counter {
public:
    int value() const { return value_; }
    void up() { value_++; }

private:
    int value_ = 0;
};

class StepCounter : public Counter {
public:
    void up_by(int step) { value_ += step; }
};`, cpp`StepCounter c;
c.up();
c.up_by(10);
std::cout << c.value() << "\n";`),
      answer: fnProgram(cpp`class Counter {
public:
    int value() const { return value_; }
    void up() { value_++; }

protected:
    int value_ = 0;
};

class StepCounter : public Counter {
public:
    void up_by(int step) { value_ += step; }
};`, cpp`StepCounter c;
c.up();
c.up_by(10);
std::cout << c.value() << "\n";`),
      hint: 'There is a third word besides `public:` and `private:`.',
      shows: '11',
      again: { swap: [['up_by(10)', 'up_by(5)']], shows: '6' },
      tests: [['Uses protected', matches('protected\\s*:')]],
    }),
    fnTask('medium', 'Two arguments, one of them passed on', {
      prompt: 'Write a class `Student`, derived from `Person`, with a constructor for a name and a school. `introduce()` returns, for example, `Ann goes to North School`. The name is private in `Person`, but there is a function `name()`.',
      headers: S,
      above: cpp`class Person {
public:
    explicit Person(const std::string& name) : name_(name) {}

    const std::string& name() const { return name_; }

private:
    std::string name_;
};`,
      write: cpp`class Student : public Person {
public:
    Student(const std::string& name, const std::string& school) : Person(name), school_(school) {}

    std::string introduce() const {
        return name() + " goes to " + school_;
    }

private:
    std::string school_;
};`,
      main: cpp`Student ann("Ann", "North School");
std::cout << ann.introduce() << "\n";`,
      hint: 'In the list after the colon stand first `Person(name)`, and then `school_(school)`.',
      shows: 'Ann goes to North School',
      calls: [['Student("a", "b").introduce()', '"a goes to b"'], ['Student("a", "b").name()', '"a"']],
    }),
    fnTask('medium', 'A list that adds up', {
      prompt: 'Write a class `Basket`, derived from `List`, with `add(name, price)`, which adds a name to the list and the price to a sum, and with `total()`. The functions of `List` stay usable.',
      headers: ['string', 'vector'],
      above: cpp`class List {
public:
    void add(const std::string& name) { names_.push_back(name); }
    int size() const { return static_cast<int>(names_.size()); }

private:
    std::vector<std::string> names_;
};`,
      write: cpp`class Basket : public List {
public:
    void add(const std::string& name, double price) {
        List::add(name);
        total_ += price;
    }

    double total() const {
        return total_;
    }

private:
    double total_ = 0;
};`,
      main: cpp`Basket b;
b.add("tea", 2.5);
b.add("milk", 1.25);
std::cout << b.size() << " " << b.total() << "\n";`,
      hint: 'Your `add` hides that of the base. You still reach it by its full name: `List::add(name);`.',
      shows: '2 3.75',
      calls: [['Basket{}.total()', 0]],
    }),
    fnTask('hard', 'Three storeys', {
      prompt: 'Write `Vehicle` with a constructor for the top speed, and `hours(km)`, which returns how long a trip takes (`double`). Derive `Bike` with a fixed top speed of 20. Derive `CargoBike` from `Bike`, with a constructor for a load in kg. For every 10 kg, it is 1 km/h slower, but never slower than 5.',
      headers: ['algorithm'],
      write: cpp`class Vehicle {
public:
    explicit Vehicle(int speed) : speed_(speed) {}

    double hours(double km) const {
        return km / speed_;
    }

protected:
    int speed_;
};

class Bike : public Vehicle {
public:
    Bike() : Vehicle(20) {}
};

class CargoBike : public Bike {
public:
    explicit CargoBike(int load) {
        speed_ = std::max(5, speed_ - load / 10);
    }
};`,
      main: cpp`std::cout << Vehicle(100).hours(50) << " " << Bike().hours(50) << " " << CargoBike(100).hours(50) << "\n";`,
      hint: 'The speed is `protected`. If you don\'t name a base constructor, the one without arguments is taken, so `CargoBike` begins with 20.',
      shows: '0.5 2.5 5',
      calls: [['CargoBike(0).hours(20)', 1], ['CargoBike(900).hours(10)', 2]],
    }),
    fnTask('hard', 'Is a, or has a?', {
      prompt: 'Somebody has derived `Car` from `Engine`. But a car isn\'t an engine. Rewrite `Car`, so that it **has** an engine as a private member. `start()` of the car needs fuel: it starts the engine only if `fuel > 0`, and returns whether it is running. `running()` tells whether the engine is on.',
      headers: ['type_traits'],
      starter: fnProgram(cpp`class Engine {
public:
    void start() { on_ = true; }
    bool on() const { return on_; }

private:
    bool on_ = false;
};

class Car : public Engine {
public:
    explicit Car(int fuel) : fuel_(fuel) {}

private:
    int fuel_;
};`, cpp`Car full(10), empty(0);
std::cout << std::boolalpha << full.start() << " " << empty.start() << " " << full.running() << "\n";`, ['type_traits']),
      answer: fnProgram(cpp`class Engine {
public:
    void start() { on_ = true; }
    bool on() const { return on_; }

private:
    bool on_ = false;
};

class Car {
public:
    explicit Car(int fuel) : fuel_(fuel) {}

    bool start() {
        if (fuel_ > 0) {
            engine_.start();
        }
        return running();
    }

    bool running() const {
        return engine_.on();
    }

private:
    Engine engine_;
    int fuel_;
};`, cpp`Car full(10), empty(0);
std::cout << std::boolalpha << full.start() << " " << empty.start() << " " << full.running() << "\n";`, ['type_traits']),
      hint: 'Take away `: public Engine`, and add `Engine engine_;`. The car hands on what is needed.',
      shows: 'true false true',
      calls: [['std::is_base_of_v<Engine, Car>', false], ['Car(5).running()', false]],
    }),
    fnTask('expert', 'What is cut off', {
      prompt: 'If you copy a `Dog` into an `Animal`, only the animal part is copied, and the rest is cut off. This is called **slicing**. Write `count_named`, which counts how many animals of a vector have a certain name. The vector must hold pointers, `std::vector<const Animal*>`, so that nothing is cut off. Empty pointers are left out.',
      headers: ['string', 'vector'],
      above: `${ANIMAL}\n\n${cpp`struct Dog : public Animal {
    using Animal::Animal;
    int tricks = 0;
};`}`,
      write: cpp`int count_named(const std::vector<const Animal*>& all, const std::string& name) {
    int count = 0;
    for (const Animal* a : all) {
        if (a && a->name == name) {
            count++;
        }
    }
    return count;
}`,
      main: cpp`Dog rex("Rex");
rex.tricks = 5;
Animal mia("Mia"), other("Rex");
std::cout << count_named({&rex, &mia, nullptr, &other}, "Rex") << "\n";`,
      hint: 'The address of a `Dog` fits into a `const Animal*`. Check each pointer before you use it.',
      shows: '2',
      calls: [['count_named({}, "x")', 0]],
    }),
    fnTask('expert', 'A stack that remembers', {
      prompt: 'Write a class `Pile` for whole numbers with `push(n)`, `pop()`, which removes the top one (nothing happens if empty), `top()`, which is only called if there is one, and `size()`. Derive `MaxPile`, which also has `max()`: the largest number in the pile, without searching for it. The trick: a second pile holds the largest number so far for each level.',
      headers: ['algorithm', 'vector'],
      write: cpp`class Pile {
public:
    void push(int n) { values_.push_back(n); }

    void pop() {
        if (!values_.empty()) {
            values_.pop_back();
        }
    }

    int top() const { return values_.back(); }
    int size() const { return static_cast<int>(values_.size()); }

private:
    std::vector<int> values_;
};

class MaxPile : public Pile {
public:
    void push(int n) {
        largest_.push(largest_.size() == 0 ? n : std::max(n, largest_.top()));
        Pile::push(n);
    }

    void pop() {
        largest_.pop();
        Pile::pop();
    }

    int max() const { return largest_.top(); }

private:
    Pile largest_;
};`,
      main: cpp`MaxPile p;
for (int n : {3, 9, 4}) {
    p.push(n);
}
std::cout << p.max() << " ";
p.pop();
p.pop();
std::cout << p.max() << " " << p.size() << "\n";`,
      hint: '`MaxPile` has a member of the type `Pile`. `push` puts the larger of the new number and the old maximum there. Call the functions of the base with `Pile::push(n);`.',
      shows: '9 3 1',
      tests: [after('MaxPile p', 'p.pop(); p.push(-5); p.push(-9)', 'p.max() == -5 && p.top() == -9 && p.size() == 2')],
    }),
  ],
  questions: [
    mc('What does `struct Bird : public Animal` say?', ['A bird is an animal', 'An animal is a bird', 'A bird has an animal', 'Both are the same'], 0, 'Animal is the base class.'),
    mc('What does a derived class get?', ['Everything the base has', 'Only the functions', 'Only the constructor', 'Nothing by itself'], 0, 'And you add what is new.'),
    mc('How does the constructor of `Cat` hand the name to its base?', [': Animal(n)', 'Animal.name = n', 'super(n)', 'base(n)'], 0, 'In the list after the colon.', fnGives('Mia', `${ANIMAL}\nstruct Cat : public Animal { Cat() : Animal("Mia") {} };`, 'std::cout << Cat().name;', S)),
    mc('Who may use a `protected` member?', ['The class itself and its derived classes', 'Everybody', 'Only the class itself', 'Nobody'], 0, 'For the rest of the program it is hidden.', fnFails('protected', 'class A { protected: int n = 5; };', 'A a;\nstd::cout << a.n;')),
    mc('A function takes `Animal&`. Can you give it a `Bird`?', ['Yes, a bird is an animal', 'No, never', 'Only as a copy', 'Only if it can fly'], 0, 'The other way round doesn\'t work.'),
    mc('Which sentence fits inheritance?', ['A bus is a vehicle', 'A bus has wheels', 'A bus needs fuel', 'A bus is late'], 0, 'Wheels and fuel would be members.'),
    mc('What happens with `Animal a = rex;`, if `rex` is a `Dog`?', ['Only the animal part is copied', 'a becomes a Dog', 'An error', 'rex is moved'], 0, 'The rest is cut off. This is called slicing.'),
    mc('A derived class has its own `add`. How does it call that of the base `List`?', ['List::add(name);', 'add(name);', 'base.add(name);', 'List.add(name);'], 0, 'With the full name. `add(name)` would be its own.'),
    qShort('What do you call the class that others are derived from: the ... class?', 'base', 'The other one is the derived class.'),
  ],
})
