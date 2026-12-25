// Structs and classes: Constructors. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'constructors',
  title: 'Constructors',
  paragraphs: [
    'With private members, `{"Ana", 100}` no longer works: nobody outside can reach them. So the class needs a function that gives a new object its first values. It is called a **constructor**. It has the same name as the class, and no type in front.',
    fnExample(cpp`class Account {
public:
    Account(const std::string& owner, double money)
        : owner_(owner), money_(money) {}

    void show() const {
        std::cout << owner_ << ": " << money_ << "\n";
    }

private:
    std::string owner_;
    double money_ = 0;
};`, cpp`Account a("Ana", 100);
a.show();`, S),
    'Behind the colon stands the **initializer list**: `owner_(owner)` gives the member `owner_` the value of the parameter. The body `{}` may stay empty. It is the place for everything else, such as checks.',
    fnExample(cpp`class Age {
public:
    explicit Age(int years) : years_(years) {
        if (years_ < 0) {
            years_ = 0;
        }
    }

    int years() const { return years_; }

private:
    int years_;
};`, cpp`Age a(-5);
std::cout << a.years() << "\n";`),
    'So an object is complete and right from its first moment. There is no way to forget something: `Account a;` doesn\'t compile here, because the constructor wants a name.',
    'A class may have several constructors with different parameters, or default values. A constructor without parameters is called for `Account a;`. If you write any constructor yourself, C++ no longer gives you that one for free. `Account() = default;` brings it back.',
    'Write `explicit` before a constructor with **one** parameter. Otherwise C++ would silently make an `Age` out of any number.',
    'The members are filled in the order in which they stand in the class. Write the initializer list in the same order, to avoid surprises.',
  ],
  sandboxCode: fnProgram(cpp`class Timer {
public:
    explicit Timer(int minutes, int seconds = 0) : seconds_(minutes * 60 + seconds) {}

    int seconds() const { return seconds_; }

private:
    int seconds_;
};`, cpp`Timer egg(6);
Timer tea(3, 30);
std::cout << egg.seconds() << " " << tea.seconds() << "\n";`),
  sandboxSnippets: [
    snippet('When does it run?', fnProgram(cpp`class Loud {
public:
    explicit Loud(const std::string& name) {
        std::cout << "making " << name << "\n";
    }
};`, cpp`std::cout << "start\n";
Loud a("one");
Loud b("two");
std::cout << "end\n";`, S)),
    snippet('Two constructors', fnProgram(cpp`class Point {
public:
    Point() : x_(0), y_(0) {}
    Point(int x, int y) : x_(x), y_(y) {}
    void show() const { std::cout << x_ << " " << y_ << "\n"; }

private:
    int x_, y_;
};`, cpp`Point a;
Point b(3, 4);
a.show();
b.show();`)),
    snippet('Something is missing', fnProgram(cpp`// Shows an error: the constructor wants a number.
class Timer {
public:
    explicit Timer(int minutes) : minutes_(minutes) {}
    int minutes() const { return minutes_; }

private:
    int minutes_;
};`, cpp`Timer t;
std::cout << t.minutes() << "\n";`)),
  ],
  readMore: CPPREF('language/constructor', 'cppreference: constructors'),
  challenges: [
    fnTask('easy', 'A dog with a name', {
      prompt: 'Write the constructor of `Dog`. It takes a name and puts it into `name_`.',
      starter: fnProgram(cpp`class Dog {
public:
    // Write the constructor here

    void bark() const {
        std::cout << name_ << ": Woof!\n";
    }

private:
    std::string name_;
};`, cpp`Dog rex("Rex");
rex.bark();`, S),
      answer: fnProgram(cpp`class Dog {
public:
    explicit Dog(const std::string& name) : name_(name) {}

    void bark() const {
        std::cout << name_ << ": Woof!\n";
    }

private:
    std::string name_;
};`, cpp`Dog rex("Rex");
rex.bark();`, S),
      hint: '`explicit Dog(const std::string& name) : name_(name) {}`',
      shows: 'Rex: Woof!',
      again: { swap: [['"Rex"', '"Bella"']], shows: 'Bella: Woof!' },
    }),
    fnTask('easy', 'Two values', {
      prompt: 'Write a class `Rectangle` with a constructor for width and height (`double`), and `area()`.',
      write: cpp`class Rectangle {
public:
    Rectangle(double width, double height) : width_(width), height_(height) {}

    double area() const {
        return width_ * height_;
    }

private:
    double width_;
    double height_;
};`,
      main: cpp`Rectangle r(4.5, 10);
std::cout << r.area() << "\n";`,
      hint: '`Rectangle(double width, double height) : width_(width), height_(height) {}`',
      shows: '45',
      calls: [['Rectangle(2, 3).area()', 6]],
    }),
    fnTask('easy', 'The type too many', {
      prompt: 'This constructor has two mistakes: a constructor has no type, and the initializer list begins with another sign. Repair it.',
      starter: fnProgram(cpp`class Ticket {
public:
    void Ticket(int number) = number_(number) {}

    int number() const { return number_; }

private:
    int number_;
};`, cpp`Ticket t(42);
std::cout << t.number() << "\n";`),
      answer: fnProgram(cpp`class Ticket {
public:
    explicit Ticket(int number) : number_(number) {}

    int number() const { return number_; }

private:
    int number_;
};`, cpp`Ticket t(42);
std::cout << t.number() << "\n";`),
      hint: 'Without `void`, and with a colon instead of the `=`.',
      shows: '42',
      calls: [['Ticket(7).number()', 7]],
    }),
    fnTask('medium', 'Only sensible values', {
      prompt: 'Write a class `Percent` with a constructor for a whole number and `value()`. Below 0 it becomes 0, and above 100 it becomes 100.',
      write: cpp`class Percent {
public:
    explicit Percent(int value) : value_(value) {
        if (value_ < 0) {
            value_ = 0;
        }
        if (value_ > 100) {
            value_ = 100;
        }
    }

    int value() const {
        return value_;
    }

private:
    int value_;
};`,
      main: cpp`std::cout << Percent(50).value() << " " << Percent(-3).value() << " " << Percent(250).value() << "\n";`,
      hint: 'Take the value in the list, and correct it in the body.',
      shows: '50 0 100',
      calls: [['Percent(100).value()', 100], ['Percent(0).value()', 0], ['Percent(101).value()', 100]],
    }),
    fnTask('medium', 'With or without', {
      prompt: 'Write a class `Player` that can be made in three ways: `Player()` is called `"Guest"` and has 3 lives, `Player("Ana")` has 3 lives, and `Player("Ana", 5)` has 5. `text()` returns a text such as `"Ana (3)"`. Default values make one constructor enough.',
      headers: S,
      write: cpp`class Player {
public:
    explicit Player(const std::string& name = "Guest", int lives = 3) : name_(name), lives_(lives) {}

    std::string text() const {
        return name_ + " (" + std::to_string(lives_) + ")";
    }

private:
    std::string name_;
    int lives_;
};`,
      main: cpp`Player a, b("Ana"), c("Ben", 5);
std::cout << a.text() << "\n" << b.text() << "\n" << c.text() << "\n";`,
      hint: '`explicit Player(const std::string& name = "Guest", int lives = 3)`',
      shows: 'Guest (3)\nAna (3)\nBen (5)',
      calls: [['Player("X", 0).text()', '"X (0)"']],
    }),
    fnTask('medium', 'Time in one number', {
      prompt: 'Write a class `Time`. The constructor takes hours and minutes, but only one private number is kept: the minutes since midnight. `hours()` and `minutes()` work them out again. `Time(8, 75)` is 9:15, and `Time(25, 0)` is 1:00.',
      write: cpp`class Time {
public:
    Time(int hours, int minutes) : total_((hours * 60 + minutes) % (24 * 60)) {}

    int hours() const {
        return total_ / 60;
    }

    int minutes() const {
        return total_ % 60;
    }

private:
    int total_;
};`,
      main: cpp`Time t(8, 75);
std::cout << t.hours() << " " << t.minutes() << "\n";`,
      hint: 'In the list you may calculate: `total_((hours * 60 + minutes) % (24 * 60))`.',
      shows: '9 15',
      calls: [['Time(25, 0).hours()', 1], ['Time(23, 60).hours()', 0], ['Time(12, 34).minutes()', 34]],
    }),
    fnTask('hard', 'A board of any size', {
      prompt: 'Write a class `Board` whose constructor takes rows and columns and makes a board of dots. `set(row, column, sign)` puts a sign in, and ignores cells that don\'t exist. `text()` returns all rows, each with a line end.',
      headers: ['string', 'vector'],
      write: cpp`class Board {
public:
    Board(int rows, int columns) : cells_(rows, std::string(columns, '.')) {}

    void set(int row, int column, char sign) {
        if (row >= 0 && row < static_cast<int>(cells_.size())
            && column >= 0 && column < static_cast<int>(cells_[row].size())) {
            cells_[row][column] = sign;
        }
    }

    std::string text() const {
        std::string result;
        for (const std::string& row : cells_) {
            result += row + "\n";
        }
        return result;
    }

private:
    std::vector<std::string> cells_;
};`,
      main: cpp`Board b(2, 3);
b.set(0, 1, 'x');
b.set(9, 9, 'x');
std::cout << b.text();`,
      hint: "Members are made in the list, vectors too: `cells_(rows, std::string(columns, '.'))`.",
      shows: '.x.\n...',
      calls: [['Board(1, 1).text()', '".\\n"'], ['Board(0, 5).text()', '""']],
      tests: [after('Board b(1, 2)', "b.set(0, -1, 'x'); b.set(0, 2, 'x'); b.set(0, 1, 'o')", 'b.text() == ".o\\n"')],
    }),
    fnTask('hard', 'From a text', {
      prompt: 'Write a class `Date` with two constructors: one for day, month and year, and one for a text such as `"24.12.2026"`. `text()` returns it as `"2026-12-24"`, with two digits for month and day.',
      headers: ['sstream', 'string'],
      write: cpp`class Date {
public:
    Date(int day, int month, int year) : day_(day), month_(month), year_(year) {}

    explicit Date(const std::string& text) {
        std::istringstream in(text);
        char dot = ' ';
        in >> day_ >> dot >> month_ >> dot >> year_;
    }

    std::string text() const {
        return std::to_string(year_) + "-" + two_digits(month_) + "-" + two_digits(day_);
    }

private:
    static std::string two_digits(int n) {
        return (n < 10 ? "0" : "") + std::to_string(n);
    }

    int day_ = 1;
    int month_ = 1;
    int year_ = 2000;
};`,
      main: cpp`Date a(5, 3, 2026), b("24.12.2026");
std::cout << a.text() << "\n" << b.text() << "\n";`,
      hint: 'The second constructor reads from a `std::istringstream` right into the members. A private helper can add the 0.',
      shows: '2026-03-05\n2026-12-24',
      calls: [['Date("1.10.1999").text()', '"1999-10-01"'], ['Date(31, 1, 2000).text()', '"2000-01-31"']],
    }),
    fnTask('expert', 'One helps the other', {
      prompt: 'A constructor can call another one in its list: `Colour() : Colour(0, 0, 0) {}`. Write `Colour` for red, green and blue (each limited to 0 to 255) with that constructor for black, and one more for a single number, a grey with three equal parts. `hex()` returns a text such as `"#ff8000"`.',
      headers: ['algorithm', 'string'],
      write: cpp`class Colour {
public:
    Colour(int red, int green, int blue) : red_(limit(red)), green_(limit(green)), blue_(limit(blue)) {}
    Colour() : Colour(0, 0, 0) {}
    explicit Colour(int grey) : Colour(grey, grey, grey) {}

    std::string hex() const {
        return "#" + part(red_) + part(green_) + part(blue_);
    }

private:
    static int limit(int n) {
        return std::clamp(n, 0, 255);
    }

    static std::string part(int n) {
        const std::string digits = "0123456789abcdef";
        return std::string(1, digits[n / 16]) + digits[n % 16];
    }

    int red_;
    int green_;
    int blue_;
};`,
      main: cpp`std::cout << Colour(255, 128, 0).hex() << " " << Colour().hex() << " " << Colour(204).hex() << "\n";`,
      hint: 'A number from 0 to 255 has two hex digits: look up `n / 16` and `n % 16` in `"0123456789abcdef"`. `std::clamp(n, 0, 255)` limits a number.',
      shows: '#ff8000 #000000 #cccccc',
      calls: [['Colour(-5, 300, 16).hex()', '"#00ff10"'], ['Colour(1).hex()', '"#010101"']],
      tests: [['One constructor calls another', matches('Colour\\s*\\([^)]*\\)\\s*:\\s*Colour\\s*\\(')]],
    }),
    fnTask('expert', 'The deck of cards', {
      prompt: 'Write a class `Deck`. The constructor makes all 52 cards as texts, such as `"7H"`: first the ranks 2 to 9, T, J, Q, K, A of the suit C, then those of D, H and S. `draw()` takes the last card off and returns it (an empty text if none is left). `size()` returns how many are left. `cut(n)` moves the first n cards to the end; an n below 0 or above the size changes nothing.',
      headers: ['algorithm', 'string', 'vector'],
      write: cpp`class Deck {
public:
    Deck() {
        for (char suit : std::string("CDHS")) {
            for (char rank : std::string("23456789TJQKA")) {
                cards_.push_back(std::string(1, rank) + suit);
            }
        }
    }

    std::string draw() {
        if (cards_.empty()) {
            return "";
        }
        std::string card = cards_.back();
        cards_.pop_back();
        return card;
    }

    void cut(int n) {
        if (n >= 0 && n <= size()) {
            std::rotate(cards_.begin(), cards_.begin() + n, cards_.end());
        }
    }

    int size() const {
        return static_cast<int>(cards_.size());
    }

private:
    std::vector<std::string> cards_;
};`,
      main: cpp`Deck d;
std::cout << d.draw() << " " << d.draw() << " " << d.size() << "\n";
d.cut(1);
std::cout << d.draw() << "\n";`,
      hint: 'Two loops in the body of the constructor. For `cut`, use `std::rotate(cards_.begin(), cards_.begin() + n, cards_.end());`, or erase the first card and add it at the end, n times.',
      shows: 'AS KS 50\n2C',
      calls: [['Deck{}.size()', 52]],
      tests: [after('Deck d', 'd.cut(13)', 'd.draw() == "AC"'), after('Deck d', 'd.cut(-1); d.cut(53)', 'd.draw() == "AS"'), after('Deck d; for (int i = 0; i < 52; i++) d.draw()', 'std::string c = d.draw()', 'c == "" && d.size() == 0')],
    }),
  ],
  questions: [
    mc('What is a constructor for?', ['It gives a new object its first values', 'It deletes an object', 'It copies a class', 'It shows an object'], 0, 'It runs when the object is made.'),
    mc('What is the constructor of the class `Dog` called?', ['Dog', 'new_dog', 'constructor', 'make'], 0, 'The same name as the class, and no type in front.'),
    mc('What does `: name_(name)` do?', ['It gives the member name_ the value of the parameter', 'It calls a function name_', 'It compares both', 'It makes name_ public'], 0, 'That is the initializer list.'),
    mc('Why does `Dog d;` not compile if there is only `Dog(const std::string& name)`?', ['The constructor needs a name', 'd is too short', 'Dogs need two names', 'It does compile'], 0, 'So nobody can forget it.', fnFails('no matching constructor', 'class Dog { public: explicit Dog(int n) : n_(n) {} int n_; };', 'Dog d;')),
    mc('What does this show?\n```\nclass A {\npublic:\n    A() { std::cout << "x"; }\n};\nint main() { A a, b; }\n```', ['xx', 'x', 'Nothing', 'ab'], 0, 'The constructor runs for each object.', fnGives('xx', 'class A { public: A() { std::cout << "x"; } };', 'A a, b;')),
    mc('What does `explicit` prevent?', ['That C++ silently turns a number into an object', 'That the class is copied', 'That the constructor is called twice', 'That members change'], 0, 'Use it for constructors with one parameter.'),
    mc('What does `Account() = default;` do?', ['It brings back the constructor without parameters', 'It deletes the account', 'It sets all members to 0', 'It is a mistake'], 0, 'It disappears once you write a constructor of your own.'),
    mc('In which order are the members filled?', ['In the order in which they stand in the class', 'In the order of the list', 'In the order of the alphabet', 'In any order'], 0, 'Keep both in the same order.'),
    qShort('Which sign begins the initializer list?', ':', 'After the brackets of the parameters.'),
  ],
})
