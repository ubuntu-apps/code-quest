// Structs and classes: Objects that work together. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const SV = ['string', 'vector']
export default makeTopic({
  id: 'classes_together',
  title: 'Objects that work together',
  paragraphs: [
    'Real programs consist of several classes. The most important question is: which object **has** which others? A car has an engine, a playlist has songs, a shop has goods. Then one is a member of the other.',
    fnExample(cpp`struct Song {
    std::string title;
    int seconds = 0;
};

class Playlist {
public:
    void add(const Song& song) {
        songs_.push_back(song);
    }

    int seconds() const {
        int sum = 0;
        for (const Song& s : songs_) {
            sum += s.seconds;
        }
        return sum;
    }

private:
    std::vector<Song> songs_;
};`, cpp`Playlist party;
party.add({"Yesterday", 125});
party.add({"Imagine", 183});
std::cout << party.seconds() << "\n";`, SV),
    'Each object does what it knows best. The song knows its length, the playlist adds them up. `main` doesn\'t need to know that there is a vector inside.',
    'Such a class can be changed inside without anybody noticing. You could keep the sum in a member instead of adding up every time, and `main` would stay the same.',
    '**static** members belong to the class itself and not to a single object. All objects share them. They suit counters and constants:',
    fnExample(cpp`class Ticket {
public:
    static constexpr int PRICE = 12;

    Ticket() : number_(++last_) {}

    int number() const { return number_; }

private:
    inline static int last_ = 0;
    int number_;
};`, cpp`Ticket a, b, c;
std::cout << c.number() << " tickets cost " << c.number() * Ticket::PRICE << "\n";`),
    '`static constexpr` makes a constant of the class. `inline static` makes a shared variable with a start value. From outside you write the name of the class and two colons.',
    'To find the classes for a task, write it down in a few sentences. The **nouns** (shop, customer, order) often become classes, the **verbs** (order, pay, send) their functions.',
  ],
  sandboxCode: fnProgram(cpp`class Tank {
public:
    void fill(double litres) { litres_ += litres; }

    bool use(double litres) {
        if (litres > litres_) {
            return false;
        }
        litres_ -= litres;
        return true;
    }

    double litres() const { return litres_; }

private:
    double litres_ = 0;
};

class Car {
public:
    void refuel(double litres) { tank_.fill(litres); }

    bool drive(double km) {
        return tank_.use(km * 0.07);
    }

    double litres() const { return tank_.litres(); }

private:
    Tank tank_;
};`, cpp`Car car;
car.refuel(10);
std::cout << std::boolalpha << car.drive(100) << " " << car.drive(100) << "\n";
std::cout << car.litres() << " litres left\n";`),
  sandboxSnippets: [
    snippet('Shared by all', fnProgram(cpp`class Visitor {
public:
    Visitor() { count_++; }
    static int count() { return count_; }

private:
    inline static int count_ = 0;
};`, cpp`Visitor a, b;
std::cout << Visitor::count() << "\n";
Visitor c;
std::cout << Visitor::count() << "\n";`)),
    snippet('Only through the front door', fnProgram(cpp`// Shows an error: the engine is private.
class Engine {
public:
    void start() { std::cout << "brumm\n"; }
};

class Car {
    Engine engine_;
};`, cpp`Car car;
car.engine_.start();`)),
  ],
  readMore: CPPREF('language/static', 'cppreference: static members'),
  challenges: [
    fnTask('easy', 'A person has an address', {
      prompt: 'Write the member function `label` of `Person`. It returns name and city, like `Ana, Lima`.',
      starter: fnProgram(cpp`struct Address {
    std::string street;
    std::string city;
};

struct Person {
    std::string name;
    Address address;

    // Write label here
};`, cpp`Person p = {"Ana", {"Main Street 5", "Lima"}};
std::cout << p.label() << "\n";`, ['string']),
      answer: fnProgram(cpp`struct Address {
    std::string street;
    std::string city;
};

struct Person {
    std::string name;
    Address address;

    std::string label() const {
        return name + ", " + address.city;
    }
};`, cpp`Person p = {"Ana", {"Main Street 5", "Lima"}};
std::cout << p.label() << "\n";`, ['string']),
      hint: 'The city is a member of the member: `address.city`.',
      shows: 'Ana, Lima',
      calls: [['Person{"B", {"", "Oslo"}}.label()', '"B, Oslo"']],
    }),
    fnTask('easy', 'A constant of the class', {
      prompt: 'Give the class `Bus` a public constant `SEATS` with the value 50, which belongs to the class itself.',
      starter: fnProgram(cpp`class Bus {
public:
    // Write SEATS here

    int free(int people) const { return SEATS - people; }
};`, cpp`Bus b;
std::cout << Bus::SEATS << " " << b.free(12) << "\n";`),
      answer: fnProgram(cpp`class Bus {
public:
    static constexpr int SEATS = 50;

    int free(int people) const { return SEATS - people; }
};`, cpp`Bus b;
std::cout << Bus::SEATS << " " << b.free(12) << "\n";`),
      hint: '`static constexpr int SEATS = 50;`',
      shows: '50 38',
      calls: [['Bus::SEATS', 50]],
    }),
    fnTask('easy', 'How long is the playlist?', {
      prompt: 'Write a class `Playlist` with `add(song)`, `size()` and `seconds()`, the length of all songs together.',
      headers: SV,
      above: cpp`struct Song {
    std::string title;
    int seconds = 0;
};`,
      write: cpp`class Playlist {
public:
    void add(const Song& song) {
        songs_.push_back(song);
    }

    int size() const {
        return static_cast<int>(songs_.size());
    }

    int seconds() const {
        int sum = 0;
        for (const Song& s : songs_) {
            sum += s.seconds;
        }
        return sum;
    }

private:
    std::vector<Song> songs_;
};`,
      main: cpp`Playlist p;
p.add({"Yesterday", 125});
p.add({"Imagine", 183});
std::cout << p.size() << " songs, " << p.seconds() << " s\n";`,
      hint: 'A private `std::vector<Song> songs_;`.',
      shows: '2 songs, 308 s',
      calls: [['Playlist{}.seconds()', 0], ['Playlist{}.size()', 0]],
    }),
    fnTask('medium', 'Numbered tickets', {
      prompt: 'Write a class `Ticket`. Every new ticket gets the next number by itself: 1, 2, 3 and so on. `number()` returns its number, and `Ticket::sold()` how many were made in all.',
      write: cpp`class Ticket {
public:
    Ticket() : number_(++last_) {}

    int number() const {
        return number_;
    }

    static int sold() {
        return last_;
    }

private:
    inline static int last_ = 0;
    int number_;
};`,
      main: cpp`Ticket a, b, c;
std::cout << a.number() << " " << c.number() << " " << Ticket::sold() << "\n";`,
      hint: 'A shared `inline static int last_ = 0;`. The constructor raises it and takes the new value: `number_(++last_)`.',
      shows: '1 3 3',
      tests: [after('int before = Ticket::sold()', 'Ticket t; Ticket u', 'Ticket::sold() == before + 2 && u.number() == t.number() + 1')],
    }),
    fnTask('medium', 'The two teams', {
      prompt: 'Write a class `Team` with a constructor for a name, `score()`, which adds a goal, `goals()` and `name()`. Then write a class `Match` with a constructor for two names, `goal_home()`, `goal_guest()`, and `text()`, which returns `"Lions 2 : 1 Bears"`.',
      headers: ['string'],
      write: cpp`class Team {
public:
    explicit Team(const std::string& name) : name_(name) {}

    void score() { goals_++; }
    int goals() const { return goals_; }
    const std::string& name() const { return name_; }

private:
    std::string name_;
    int goals_ = 0;
};

class Match {
public:
    Match(const std::string& home, const std::string& guest) : home_(home), guest_(guest) {}

    void goal_home() { home_.score(); }
    void goal_guest() { guest_.score(); }

    std::string text() const {
        return home_.name() + " " + std::to_string(home_.goals()) + " : "
            + std::to_string(guest_.goals()) + " " + guest_.name();
    }

private:
    Team home_;
    Team guest_;
};`,
      main: cpp`Match m("Lions", "Bears");
m.goal_home();
m.goal_guest();
m.goal_home();
std::cout << m.text() << "\n";`,
      hint: '`Match` has two private members of the type `Team`. Its constructor passes the names on: `home_(home), guest_(guest)`.',
      shows: 'Lions 2 : 1 Bears',
      calls: [['Match("A", "B").text()', '"A 0 : 0 B"'], ['Team("X").goals()', 0]],
    }),
    fnTask('medium', 'Look it up', {
      prompt: 'Write a class `Phonebook` with `add(name, number)` and `number_of(name)`, which returns the number as a text, or `"unknown"`. If a name is added again, its number is replaced.',
      headers: SV,
      write: cpp`class Phonebook {
public:
    void add(const std::string& name, const std::string& number) {
        for (Entry& e : entries_) {
            if (e.name == name) {
                e.number = number;
                return;
            }
        }
        entries_.push_back({name, number});
    }

    std::string number_of(const std::string& name) const {
        for (const Entry& e : entries_) {
            if (e.name == name) {
                return e.number;
            }
        }
        return "unknown";
    }

private:
    struct Entry {
        std::string name;
        std::string number;
    };

    std::vector<Entry> entries_;
};`,
      main: cpp`Phonebook book;
book.add("Ana", "555-1");
book.add("Ana", "555-2");
std::cout << book.number_of("Ana") << " " << book.number_of("Ben") << "\n";`,
      hint: 'A small struct for one entry can stand inside the class, under `private:`, since nobody else needs it.',
      shows: '555-2 unknown',
      tests: [after('Phonebook b', 'b.add("x", "1"); b.add("y", "2"); b.add("x", "3")', 'b.number_of("y") == "2" && b.number_of("x") == "3"')],
    }),
    fnTask('hard', 'The shopping basket', {
      prompt: 'Write a class `Basket` for the given `Product`. `add(product, count)` puts it in; if it is already there (same name), only the count grows. `total()` returns the price of everything. From 50 on, it is 10 percent less. `lines()` returns how many different products there are.',
      headers: SV,
      above: cpp`struct Product {
    std::string name;
    double price = 0;
};`,
      write: cpp`class Basket {
public:
    void add(const Product& product, int count) {
        for (Line& line : lines_) {
            if (line.product.name == product.name) {
                line.count += count;
                return;
            }
        }
        lines_.push_back({product, count});
    }

    double total() const {
        double sum = 0;
        for (const Line& line : lines_) {
            sum += line.product.price * line.count;
        }
        return sum >= 50 ? sum * 0.9 : sum;
    }

    int lines() const {
        return static_cast<int>(lines_.size());
    }

private:
    struct Line {
        Product product;
        int count = 0;
    };

    std::vector<Line> lines_;
};`,
      main: cpp`Product tea = {"tea", 2.5}, pot = {"pot", 45};
Basket b;
b.add(tea, 1);
b.add(tea, 1);
std::cout << b.total() << " " << b.lines() << "\n";
b.add(pot, 1);
std::cout << b.total() << "\n";`,
      hint: 'A `Line` has a `Product` and a count. In `add`, look for the name first, with a `Line&` in the loop.',
      shows: '5 1\n45',
      calls: [['Basket{}.total()', 0]],
      tests: [after('Basket b', 'b.add({"a", 49}, 1)', 'b.total() == 49'), after('Basket b', 'b.add({"a", 10}, 5)', 'b.total() == 45')],
    }),
    fnTask('hard', 'A library', {
      prompt: 'Write a class `Library` with `add(title)`, `lend(title, reader)`, `give_back(title)` and `reader_of(title)`. Every title exists once. `lend` works only if the book is there and nobody has it; `give_back` only if somebody has it. Both return whether it worked. `reader_of` returns the reader, or an empty text.',
      headers: SV,
      write: cpp`class Library {
public:
    void add(const std::string& title) {
        books_.push_back({title, ""});
    }

    bool lend(const std::string& title, const std::string& reader) {
        int i = find(title);
        if (i == -1 || !books_[i].reader.empty()) {
            return false;
        }
        books_[i].reader = reader;
        return true;
    }

    bool give_back(const std::string& title) {
        int i = find(title);
        if (i == -1 || books_[i].reader.empty()) {
            return false;
        }
        books_[i].reader = "";
        return true;
    }

    std::string reader_of(const std::string& title) const {
        int i = find(title);
        return i == -1 ? "" : books_[i].reader;
    }

private:
    struct Book {
        std::string title;
        std::string reader;
    };

    int find(const std::string& title) const {
        for (std::size_t i = 0; i < books_.size(); i++) {
            if (books_[i].title == title) {
                return static_cast<int>(i);
            }
        }
        return -1;
    }

    std::vector<Book> books_;
};`,
      main: cpp`Library lib;
lib.add("Emma");
std::cout << std::boolalpha << lib.lend("Emma", "Ana") << " " << lib.lend("Emma", "Ben") << " " << lib.lend("Dracula", "Ben") << "\n";
std::cout << lib.reader_of("Emma") << " " << lib.give_back("Emma") << " " << lib.lend("Emma", "Ben") << "\n";`,
      hint: 'A private helper `find(title)` returns the index or -1. All the others use it. A book without a reader has an empty text there.',
      shows: 'true false false\nAna true true',
      calls: [['Library{}.give_back("x")', false], ['Library{}.reader_of("x")', '""']],
      tests: [after('Library l', 'l.add("a"); l.lend("a", "r"); l.give_back("a"); bool again = l.give_back("a")', '!again && l.reader_of("a") == ""')],
    }),
    fnTask('expert', 'A bank with transfers', {
      prompt: 'Write a class `Bank`. `open(owner)` opens an account and returns its number: 1, 2, 3 and so on. `deposit(number, cents)`, `transfer(from, to, cents)` and `balance(number)` work with these numbers. The first two return `false` and change nothing if a number doesn\'t exist, if the amount isn\'t above 0, or if there isn\'t enough money. `balance` returns -1 for an unknown number.',
      headers: SV,
      write: cpp`class Bank {
public:
    int open(const std::string& owner) {
        accounts_.push_back({owner, 0});
        return static_cast<int>(accounts_.size());
    }

    bool deposit(int number, int cents) {
        if (!exists(number) || cents <= 0) {
            return false;
        }
        accounts_[number - 1].cents += cents;
        return true;
    }

    bool transfer(int from, int to, int cents) {
        if (!exists(from) || !exists(to) || cents <= 0 || balance(from) < cents) {
            return false;
        }
        accounts_[from - 1].cents -= cents;
        accounts_[to - 1].cents += cents;
        return true;
    }

    int balance(int number) const {
        return exists(number) ? accounts_[number - 1].cents : -1;
    }

private:
    struct Account {
        std::string owner;
        int cents = 0;
    };

    bool exists(int number) const {
        return number >= 1 && number <= static_cast<int>(accounts_.size());
    }

    std::vector<Account> accounts_;
};`,
      main: cpp`Bank bank;
int ana = bank.open("Ana"), ben = bank.open("Ben");
bank.deposit(ana, 1000);
std::cout << std::boolalpha << bank.transfer(ana, ben, 300) << " " << bank.transfer(ben, ana, 301) << "\n";
std::cout << bank.balance(ana) << " " << bank.balance(ben) << " " << bank.balance(9) << "\n";`,
      hint: 'Account `n` stands at the index `n - 1`. A private `exists(number)` keeps the check in one place.',
      shows: 'true false\n700 300 -1',
      tests: [after('Bank b; int a = b.open("a")', 'bool ok = b.deposit(a, 0) || b.deposit(0, 5) || b.deposit(2, 5)', '!ok && b.balance(a) == 0'), after('Bank b; int a = b.open("a"); b.deposit(a, 10)', 'bool ok = b.transfer(a, a, 10)', 'ok && b.balance(a) == 10')],
    }),
    fnTask('expert', 'Change it inside', {
      prompt: '`Average` adds up all values at every call, which is slow for many. Change only the **inside**: keep the sum in a member, so that `value()` has no loop any more. The vector goes, and nothing changes for `main`.',
      starter: fnProgram(cpp`class Average {
public:
    void add(double x) {
        values_.push_back(x);
    }

    double value() const {
        double sum = 0;
        for (double x : values_) {
            sum += x;
        }
        return values_.empty() ? 0 : sum / values_.size();
    }

private:
    std::vector<double> values_;
};`, cpp`Average a;
a.add(4);
a.add(5);
std::cout << a.value() << "\n";`, ['vector']),
      answer: fnProgram(cpp`class Average {
public:
    void add(double x) {
        sum_ += x;
        count_++;
    }

    double value() const {
        return count_ == 0 ? 0 : sum_ / count_;
    }

private:
    double sum_ = 0;
    int count_ = 0;
};`, cpp`Average a;
a.add(4);
a.add(5);
std::cout << a.value() << "\n";`, ['vector']),
      hint: 'Two members, the sum and the count, are all you need.',
      shows: '4.5',
      calls: [['Average{}.value()', 0]],
      tests: [after('Average a', 'a.add(-1); a.add(-2); a.add(-6)', 'a.value() == -3'), ['No loop and no vector member', matches('^(?:(?!\\bfor\\b|\\bwhile\\b|std::vector<)[\\s\\S])*$')]],
    }),
  ],
  questions: [
    mc('A playlist has songs. How do you write that?', ['The class Playlist has a member std::vector<Song>', 'Song is a function of Playlist', 'Playlist is a member of Song', 'With a loop'], 0, '"Has" becomes a member.'),
    mc('What is special about a `static` member?', ['It belongs to the class, and all objects share it', 'It can\'t be changed', 'It is always private', 'It is faster'], 0, 'There is only one of it.', fnGives('2', 'class A { public: A() { n++; } inline static int n = 0; };', 'A a, b; std::cout << A::n;')),
    mc('How do you use the constant `PRICE` of the class `Ticket` from outside?', ['Ticket::PRICE', 'Ticket.PRICE', 'PRICE', 'PRICE(Ticket)'], 0, 'The class and two colons.'),
    mc('What is good about a private vector in a class?', ['You can change the inside later, and the rest of the program stays the same', 'It is sorted', 'It can\'t get empty', 'It has no size'], 0, 'The others only know the public functions.'),
    mc('Which words of a description often become classes?', ['The nouns', 'The verbs', 'The numbers', 'The first ones'], 0, 'The verbs often become functions.'),
    mc('A car has a private `Tank tank_`. Can `main` write `car.tank_.fill(5)`?', ['No, main must use a function of the car', 'Yes', 'Only once', 'Only if the tank is empty'], 0, 'The car decides what can be done with its tank.', fnFails('private', 'class T { public: void fill(int) {} };\nclass C { T tank_; };', 'C car; car.tank_.fill(5);')),
    mc('Where does a struct belong that only one class needs?', ['Inside this class, under private', 'In main', 'In every file', 'Nowhere'], 0, 'As with the entries of the phonebook.'),
    mc('What does `home_(home), guest_(guest)` do if both members are of the type `Team`?', ['It calls the constructor of Team for each', 'It copies two texts', 'It compares the teams', 'It is a mistake'], 0, 'The initializer list makes the members.'),
    qShort('Three `Ticket` objects each raise a shared counter from 0 by 1. What is its value then?', '3', 'All share the same one.'),
  ],
})
