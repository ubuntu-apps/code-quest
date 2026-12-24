// Structs and classes: Classes and secrets. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const V = ['vector']
export default makeTopic({
  id: 'classes_private',
  title: 'Classes and secrets',
  paragraphs: [
    'In a struct, everybody can change every member. That can go wrong: `account.money = -500;` makes no sense, but nobody prevents it. A **class** can close the door.',
    fnExample(cpp`class Account {
public:
    void deposit(double amount) {
        if (amount > 0) {
            money_ += amount;
        }
    }

    double money() const {
        return money_;
    }

private:
    double money_ = 0;
};`, cpp`Account a;
a.deposit(50);
a.deposit(-500);
std::cout << a.money() << "\n";`),
    'What stands under `public:` can be used by everybody. What stands under `private:` can only be used by the class\'s own functions. `a.money_ = 1000000;` in `main` doesn\'t compile.',
    'So there is only one way to the money: through functions that check. If it is ever wrong, the mistake must be inside the class. That is called **encapsulation**.',
    'Many programmers mark private members with an underscore at the end, such as `money_`. So the function can be called `money()`, and in the code you see at once what is a member.',
    'A function that only gives out a value, like `money()`, is called a **getter**. One that sets it, like `set_name`, is a **setter**, and it should check the new value. Don\'t write them for everything, only for what others really need.',
    'By the way: `struct` and `class` are nearly the same in C++. In a struct everything is public if nothing is said, in a class everything is private. Use a struct for simple data, and a class when rules must be kept.',
  ],
  sandboxCode: fnProgram(cpp`class Thermostat {
public:
    void set(int degrees) {
        if (degrees >= 5 && degrees <= 30) {
            degrees_ = degrees;
        }
    }

    int degrees() const {
        return degrees_;
    }

private:
    int degrees_ = 20;
};`, cpp`Thermostat t;
t.set(23);
t.set(500);
std::cout << t.degrees() << "\n";`),
  sandboxSnippets: [
    snippet('The closed door', fnProgram(cpp`// Shows an error: degrees_ is private.
class Thermostat {
public:
    int degrees() const { return degrees_; }

private:
    int degrees_ = 20;
};`, cpp`Thermostat t;
t.degrees_ = 500;
std::cout << t.degrees() << "\n";`)),
    snippet('public is missing', fnProgram(cpp`// Shows an error: without public, everything in a class is private.
class Greeter {
    void hello() const { std::cout << "Hello\n"; }
};`, cpp`Greeter g;
g.hello();`)),
    snippet('Private helpers', fnProgram(cpp`class Dice {
public:
    int next() {
        shake();
        return state_ % 6 + 1;
    }

private:
    void shake() { state_ = (state_ * 73 + 41) % 1009; }
    int state_ = 7;
};`, cpp`Dice d;
for (int i = 0; i < 10; i++) {
    std::cout << d.next() << " ";
}
std::cout << "\n";`)),
  ],
  readMore: CPPREF('language/access', 'cppreference: access specifiers'),
  challenges: [
    fnTask('easy', 'A safe counter', {
      prompt: 'Write a class `Counter`. Its private number `value_` begins at 0. Public are `up()`, which adds 1, and `value()`, which returns the number.',
      write: cpp`class Counter {
public:
    void up() {
        value_++;
    }

    int value() const {
        return value_;
    }

private:
    int value_ = 0;
};`,
      main: cpp`Counter c;
c.up();
c.up();
std::cout << c.value() << "\n";`,
      hint: 'First `public:` with the two functions, then `private:` with `int value_ = 0;`. `value()` is `const`.',
      shows: '2',
      calls: [['Counter{}.value()', 0]],
      tests: [['The number is private', matches('private\\s*:[\\s\\S]*int\\s+value_')]],
    }),
    fnTask('easy', 'Open the door', {
      prompt: 'This doesn\'t compile, because one word is missing in the class. Add it, so that the function can be used, but not the member.',
      starter: fnProgram(cpp`class Lamp {
    void toggle() {
        on_ = !on_;
    }

    bool is_on() const {
        return on_;
    }

private:
    bool on_ = false;
};`, cpp`Lamp lamp;
lamp.toggle();
std::cout << std::boolalpha << lamp.is_on() << "\n";`),
      answer: fnProgram(cpp`class Lamp {
public:
    void toggle() {
        on_ = !on_;
    }

    bool is_on() const {
        return on_;
    }

private:
    bool on_ = false;
};`, cpp`Lamp lamp;
lamp.toggle();
std::cout << std::boolalpha << lamp.is_on() << "\n";`),
      hint: 'Without a word, everything in a class is private. `public:` belongs before the functions.',
      shows: 'true',
      tests: [after('Lamp l', 'l.toggle(); l.toggle()', '!l.is_on()'), ['The member stays private', matches('private\\s*:\\s*bool\\s+on_')]],
    }),
    fnTask('easy', 'No back door', {
      prompt: '`main` changes the private member. Use the function `add` instead, for the same result.',
      starter: fnProgram(cpp`class Score {
public:
    void add(int points) {
        if (points > 0) {
            points_ += points;
        }
    }

    int points() const {
        return points_;
    }

private:
    int points_ = 0;
};`, cpp`Score s;
s.points_ += 10;
s.points_ += 5;
std::cout << s.points() << "\n";`),
      answer: fnProgram(cpp`class Score {
public:
    void add(int points) {
        if (points > 0) {
            points_ += points;
        }
    }

    int points() const {
        return points_;
    }

private:
    int points_ = 0;
};`, cpp`Score s;
s.add(10);
s.add(5);
std::cout << s.points() << "\n";`),
      hint: '`s.add(10);`',
      shows: '15',
      again: { swap: [['points_ += points;', 'points_ += points * 2;']], shows: '30' },
      tests: [['points_ stays private', matches('private\\s*:\\s*int\\s+points_')]],
    }),
    fnTask('medium', 'The heating', {
      prompt: 'Write a class `Thermostat` that begins at 20 degrees. `set(degrees)` takes only values from 5 to 30. Others are ignored, and it returns whether the value was taken. `degrees()` returns the current one.',
      write: cpp`class Thermostat {
public:
    bool set(int degrees) {
        if (degrees < 5 || degrees > 30) {
            return false;
        }
        degrees_ = degrees;
        return true;
    }

    int degrees() const {
        return degrees_;
    }

private:
    int degrees_ = 20;
};`,
      main: cpp`Thermostat t;
std::cout << std::boolalpha << t.set(25) << " " << t.set(99) << " " << t.degrees() << "\n";`,
      hint: '`bool set(int degrees)` checks first and returns `false`, or takes the value and returns `true`.',
      shows: 'true false 25',
      tests: [after('Thermostat t', 'bool ok = t.set(5) && t.set(30)', 'ok && t.degrees() == 30'), after('Thermostat t', 'bool ok = t.set(4)', '!ok && t.degrees() == 20'), ['The degrees are private', matches('private\\s*:[\\s\\S]*int\\s+\\w+')]],
    }),
    fnTask('medium', 'The account', {
      prompt: 'Write a class `Account`. `deposit(amount)` takes only amounts above 0. `withdraw(amount)` takes money away only if the amount is above 0 and there is enough. Both return whether it worked. `money()` returns what is there, at first 0.',
      write: cpp`class Account {
public:
    bool deposit(double amount) {
        if (amount <= 0) {
            return false;
        }
        money_ += amount;
        return true;
    }

    bool withdraw(double amount) {
        if (amount <= 0 || amount > money_) {
            return false;
        }
        money_ -= amount;
        return true;
    }

    double money() const {
        return money_;
    }

private:
    double money_ = 0;
};`,
      main: cpp`Account a;
a.deposit(100);
std::cout << std::boolalpha << a.withdraw(30) << " " << a.withdraw(80) << " " << a.money() << "\n";`,
      hint: 'Both functions deal with the bad cases first and return `false`.',
      shows: 'true false 70',
      tests: [after('Account a', 'bool ok = a.deposit(-5)', '!ok && a.money() == 0'), after('Account a', 'a.deposit(10); bool ok = a.withdraw(-5)', '!ok && a.money() == 10'), after('Account a', 'a.deposit(10); bool ok = a.withdraw(10)', 'ok && a.money() == 0'), ['The money is private', matches('private\\s*:[\\s\\S]*double\\s+\\w+')]],
    }),
    fnTask('medium', 'The password', {
      prompt: 'Write a class `Login` with the private password `"swordfish"`. `check(text)` returns whether it is right. After three wrong tries in a row, the login is locked: `check` then always returns `false`. `locked()` tells whether that is so. A right try sets the count of wrong ones back to 0.',
      headers: ['string'],
      write: cpp`class Login {
public:
    bool check(const std::string& text) {
        if (locked()) {
            return false;
        }
        if (text == password_) {
            wrong_ = 0;
            return true;
        }
        wrong_++;
        return false;
    }

    bool locked() const {
        return wrong_ >= 3;
    }

private:
    std::string password_ = "swordfish";
    int wrong_ = 0;
};`,
      main: cpp`Login login;
std::cout << std::boolalpha << login.check("tea") << " " << login.check("swordfish") << "\n";
login.check("a");
login.check("b");
login.check("c");
std::cout << login.locked() << " " << login.check("swordfish") << "\n";`,
      hint: 'A second private member counts the wrong tries. `locked()` is true from 3 on, and `check` asks that first.',
      shows: 'false true\ntrue false',
      tests: [after('Login l', 'l.check("a"); l.check("b"); l.check("swordfish"); l.check("c"); l.check("d")', '!l.locked()')],
    }),
    fnTask('hard', 'The best scores', {
      prompt: 'Write a class `Scores` that keeps only the three best results. `add(points)` puts one in, `best()` returns a vector with the results from large to small (at most three).',
      headers: ['algorithm', 'functional', 'vector'],
      write: cpp`class Scores {
public:
    void add(int points) {
        list_.push_back(points);
        std::sort(list_.begin(), list_.end(), std::greater{});
        if (list_.size() > 3) {
            list_.pop_back();
        }
    }

    const std::vector<int>& best() const {
        return list_;
    }

private:
    std::vector<int> list_;
};`,
      main: cpp`Scores s;
for (int points : {40, 95, 10, 71}) {
    s.add(points);
}
for (int points : s.best()) {
    std::cout << points << " ";
}
std::cout << "\n";`,
      hint: 'Add it to a private vector, sort that from large to small, and take the last one away if there are more than three.',
      shows: '95 71 40',
      calls: [['Scores{}.best().empty()', true]],
      tests: [after('Scores s', 's.add(5); s.add(5)', 's.best() == std::vector<int>{5, 5}'), after('Scores s', 's.add(1); s.add(2); s.add(3); s.add(0)', 's.best() == std::vector<int>{3, 2, 1}')],
    }),
    fnTask('hard', 'A queue with numbers', {
      prompt: 'At the office you take a number. Write a class `Office`: `take_number()` returns 1, 2, 3 and so on. `call_next()` returns the number that is served next, or 0 if nobody is waiting. `waiting()` returns how many are waiting.',
      write: cpp`class Office {
public:
    int take_number() {
        given_++;
        return given_;
    }

    int call_next() {
        if (waiting() == 0) {
            return 0;
        }
        called_++;
        return called_;
    }

    int waiting() const {
        return given_ - called_;
    }

private:
    int given_ = 0;
    int called_ = 0;
};`,
      main: cpp`Office o;
o.take_number();
o.take_number();
std::cout << o.take_number() << " " << o.call_next() << " " << o.waiting() << "\n";`,
      hint: 'Two private numbers are enough: the last one given out, and the last one called.',
      shows: '3 1 2',
      calls: [['Office{}.call_next()', 0], ['Office{}.waiting()', 0]],
      tests: [after('Office o', 'o.take_number(); o.call_next(); int n = o.call_next(); int m = o.take_number()', 'n == 0 && m == 2 && o.waiting() == 1')],
    }),
    fnTask('expert', 'The average, always up to date', {
      prompt: 'Write a class `Average` that doesn\'t keep the values themselves: `add(x)` takes one in, `remove(x)` takes an earlier one out again, `count()` returns how many there are, and `value()` the average, or 0 if there are none.',
      write: cpp`class Average {
public:
    void add(double x) {
        sum_ += x;
        count_++;
    }

    void remove(double x) {
        if (count_ > 0) {
            sum_ -= x;
            count_--;
        }
    }

    int count() const {
        return count_;
    }

    double value() const {
        return count_ == 0 ? 0 : sum_ / count_;
    }

private:
    double sum_ = 0;
    int count_ = 0;
};`,
      main: cpp`Average a;
a.add(10);
a.add(20);
a.add(90);
a.remove(90);
std::cout << a.value() << " " << a.count() << "\n";`,
      hint: 'The sum and the count tell you everything. Keep both private. If the count is 0, `remove` does nothing.',
      shows: '15 2',
      calls: [['Average{}.value()', 0]],
      tests: [after('Average a', 'a.add(3); a.remove(3); a.remove(3)', 'a.count() == 0 && a.value() == 0'), after('Average a', 'a.add(-1); a.add(2)', 'a.value() == 0.5'), ['No vector', matches('^(?:(?!std::vector)[\\s\\S])*$')]],
    }),
    fnTask('expert', 'Undo and redo', {
      prompt: 'Write a class `Editor` with a text. `type(s)` adds s at the end. `undo()` takes the last typing back, and `redo()` brings it back again. After new typing, nothing can be redone. Both return whether there was something to do. `text()` returns the text.',
      headers: ['string', 'vector'],
      write: cpp`class Editor {
public:
    void type(const std::string& s) {
        before_.push_back(text_);
        text_ += s;
        after_.clear();
    }

    bool undo() {
        return step(before_, after_);
    }

    bool redo() {
        return step(after_, before_);
    }

    const std::string& text() const {
        return text_;
    }

private:
    // Takes the last text of one list, and keeps the present one in the other
    bool step(std::vector<std::string>& from, std::vector<std::string>& to) {
        if (from.empty()) {
            return false;
        }
        to.push_back(text_);
        text_ = from.back();
        from.pop_back();
        return true;
    }

    std::string text_;
    std::vector<std::string> before_;
    std::vector<std::string> after_;
};`,
      main: cpp`Editor e;
e.type("Hello");
e.type(" World");
e.undo();
std::cout << e.text() << "\n";
e.redo();
std::cout << e.text() << "\n";`,
      hint: 'Two private vectors with earlier texts: one for undo, one for redo. Before each change, the present text goes into the other one. New typing clears the redo list.',
      shows: 'Hello\nHello World',
      calls: [['Editor{}.undo()', false], ['Editor{}.redo()', false]],
      tests: [after('Editor e', 'e.type("a"); e.undo(); e.type("b"); bool ok = e.redo()', '!ok && e.text() == "b"'), after('Editor e', 'e.type("a"); e.type("b"); e.undo(); e.undo(); e.redo()', 'e.text() == "a"')],
    }),
  ],
  questions: [
    mc('Who can use a private member?', ['Only the functions of the class', 'Everybody', 'Only main', 'Nobody'], 0, 'Everyone else goes through the public functions.'),
    mc('What is the point of private members?', ['Values can only be changed by functions that check', 'The program gets faster', 'They need less memory', 'They are shorter to write'], 0, 'If something is wrong, the mistake must be in the class.'),
    mc('What happens with `a.money_ = 5;` in `main`, if `money_` is private?', ['It doesn\'t compile', 'It is ignored', 'The program stops while running', 'It works'], 0, 'The compiler guards the door.', fnFails('private', 'class A { int money_ = 0; };', 'A a; a.money_ = 5;')),
    mc('What is the difference between struct and class in C++?', ['In a struct members are public by default, in a class private', 'A struct has no functions', 'A class can\'t be copied', 'There are no structs in C++'], 0, 'Otherwise they are the same.'),
    mc('What is a getter?', ['A function that gives out a private value', 'A private member', 'A function that changes a value', 'A loop'], 0, 'Such as `double money() const`.'),
    mc('What should a setter do?', ['Check the new value first', 'Always take the new value', 'Show the value', 'Return the old class'], 0, 'Otherwise the member might as well be public.'),
    mc('Why does this not compile?\n```\nclass A { void hi() {} };\nint main() { A a; a.hi(); }\n```', ['hi is private, since public: is missing', 'hi is empty', 'A is too short', 'main comes too late'], 0, 'In a class, everything is private until `public:`.', fnFails('private', 'class A { void hi() {} };', 'A a; a.hi();')),
    mc('What does the underscore in `money_` do?', ['Nothing for the compiler: it is a habit to mark private members', 'It makes the member private', 'It makes it constant', 'It hides the value'], 0, 'It helps people who read the code.', fnGives('3', 'class A { public: int money_ = 3; };', 'A a; std::cout << a.money_;')),
    qShort('Which word opens the part of a class that everybody may use? Write it without the colon.', 'public', 'Followed by a colon.'),
  ],
})
