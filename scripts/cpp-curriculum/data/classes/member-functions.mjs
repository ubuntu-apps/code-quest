// Structs and classes: Objects that can do things. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'member_functions',
  title: 'Objects that can do things',
  paragraphs: [
    'You have long been using functions that belong to an object: `text.size()`, `v.push_back(3)`. Your own types can have such **member functions** too. They stand inside the struct:',
    fnExample(cpp`struct Rectangle {
    double width = 0;
    double height = 0;

    double area() const {
        return width * height;
    }

    void grow(double factor) {
        width *= factor;
        height *= factor;
    }
};`, cpp`Rectangle r = {2, 3};
std::cout << r.area() << "\n";
r.grow(2);
std::cout << r.area() << "\n";`),
    'Inside, you write `width` without a dot: it is the width of the object for which the function was called. `a.area()` uses the width of `a`, and `b.area()` that of `b`.',
    'The `const` after the brackets is a promise: **this function doesn\'t change the object**. Write it for every member function that only looks. Without it, you couldn\'t call the function for a `const Rectangle&`.',
    'What is better about `r.area()` than about `area(r)`? The type and all it can do stand in one place. Whoever uses it finds everything there.',
    'Member functions may call one another, also without a dot, and their order inside the struct doesn\'t matter.',
  ],
  sandboxCode: fnProgram(cpp`struct Counter {
    int value = 0;

    void up() {
        value++;
    }

    void reset() {
        value = 0;
    }
};`, cpp`Counter visitors, orders;
visitors.up();
visitors.up();
orders.up();
std::cout << visitors.value << " " << orders.value << "\n";`),
  sandboxSnippets: [
    snippet('Functions call each other', fnProgram(cpp`struct Circle {
    double radius = 1;

    void show() const {
        std::cout << "radius " << radius << ", area " << area() << "\n";
    }

    double area() const {
        return 3.14159 * radius * radius;
    }
};`, cpp`Circle c = {10};
c.show();`)),
    snippet('The broken promise', fnProgram(cpp`// Shows an error: a const function may not change the object.
struct Counter {
    int value = 0;

    void up() const {
        value++;
    }
};`, cpp`Counter c;
c.up();`)),
    snippet('Const is missing', fnProgram(cpp`// Shows an error: value_twice doesn't promise to leave the object alone.
struct Counter {
    int value = 0;
    int value_twice() { return value * 2; }
};

void show(const Counter& c) {
    std::cout << c.value_twice() << "\n";
}`, 'show({5});')),
  ],
  readMore: CPPREF('language/member_functions', 'cppreference: member functions'),
  challenges: [
    fnTask('easy', 'Around the garden', {
      prompt: 'Add a member function `around` that returns the length of the fence around the rectangle: two widths and two heights. It changes nothing, so it is `const`.',
      starter: fnProgram(cpp`struct Rectangle {
    double width = 0;
    double height = 0;

    // Write around here
};`, cpp`Rectangle garden = {4.5, 10};
std::cout << garden.around() << "\n";`),
      answer: fnProgram(cpp`struct Rectangle {
    double width = 0;
    double height = 0;

    double around() const {
        return 2 * (width + height);
    }
};`, cpp`Rectangle garden = {4.5, 10};
std::cout << garden.around() << "\n";`),
      hint: '`double around() const { return ...; }`, with `width` and `height` and no dots.',
      shows: '29',
      calls: [['static_cast<const Rectangle&>(Rectangle{1, 2}).around()', 6]],
    }),
    fnTask('easy', 'Up and down', {
      prompt: 'Write a struct `Counter` with a member `value` (0) and the functions `up`, which adds 1, and `down`, which takes 1 away but never goes below 0.',
      write: cpp`struct Counter {
    int value = 0;

    void up() {
        value++;
    }

    void down() {
        if (value > 0) {
            value--;
        }
    }
};`,
      main: cpp`Counter c;
c.up();
c.up();
c.down();
std::cout << c.value << "\n";`,
      hint: 'Both are `void` and not `const`, because they change the object.',
      shows: '1',
      tests: [after('Counter c', 'c.down()', 'c.value == 0'), after('Counter c = {5}', 'c.down()', 'c.value == 4')],
    }),
    fnTask('easy', 'Two dogs', {
      prompt: 'Write a struct `Dog` with a `name` and a member function `bark`, which shows `Rex: Woof!`, with the dog\'s own name.',
      headers: ['string'],
      write: cpp`struct Dog {
    std::string name;

    void bark() const {
        std::cout << name << ": Woof!\n";
    }
};`,
      main: cpp`Dog a = {"Rex"}, b = {"Bella"};
b.bark();
a.bark();`,
      hint: 'In `bark`, `name` is the name of the dog that barks.',
      shows: 'Bella: Woof!\nRex: Woof!',
      again: { swap: [['"Rex"', '"Max"']], shows: 'Bella: Woof!\nMax: Woof!' },
    }),
    fnTask('medium', 'From function to member', {
      prompt: 'Turn both functions into member functions of `Account`, and change `main` accordingly: `a.deposit(50)` and `a.can_pay(120)`.',
      starter: fnProgram(cpp`struct Account {
    double money = 0;
};

void deposit(Account& a, double amount) {
    a.money += amount;
}

bool can_pay(const Account& a, double amount) {
    return amount <= a.money;
}`, cpp`Account a = {100};
deposit(a, 50);
std::cout << a.money << " " << std::boolalpha << can_pay(a, 120) << "\n";`),
      answer: fnProgram(cpp`struct Account {
    double money = 0;

    void deposit(double amount) {
        money += amount;
    }

    bool can_pay(double amount) const {
        return amount <= money;
    }
};`, cpp`Account a = {100};
a.deposit(50);
std::cout << a.money << " " << std::boolalpha << a.can_pay(120) << "\n";`),
      hint: 'The parameter `Account& a` disappears, and so does `a.` inside. The `const` moves behind the brackets.',
      shows: '150 true',
      calls: [['static_cast<const Account&>(Account{5}).can_pay(6)', false], ['Account{5}.can_pay(5)', true]],
      tests: [after('Account a', 'a.deposit(2)', 'a.money == 2')],
    }),
    fnTask('medium', 'A stopwatch', {
      prompt: 'Write a struct `Watch` with `seconds` (0) and three functions: `tick(n)` adds n seconds, `minutes()` returns the full minutes, and `text()` returns a text such as `"2:05"`, with two digits for the seconds.',
      headers: ['string'],
      write: cpp`struct Watch {
    int seconds = 0;

    void tick(int n) {
        seconds += n;
    }

    int minutes() const {
        return seconds / 60;
    }

    std::string text() const {
        int rest = seconds % 60;
        return std::to_string(minutes()) + (rest < 10 ? ":0" : ":") + std::to_string(rest);
    }
};`,
      main: cpp`Watch w;
w.tick(100);
w.tick(25);
std::cout << w.text() << "\n";`,
      hint: '`text()` can call `minutes()`. For fewer than 10 seconds, a 0 goes in front.',
      shows: '2:05',
      calls: [['Watch{59}.text()', '"0:59"'], ['Watch{60}.text()', '"1:00"'], ['Watch{3599}.minutes()', 59]],
    }),
    fnTask('medium', 'The missing const', {
      prompt: '`show` takes the song by `const` reference, and therefore it doesn\'t compile. Repair `Song`, not `show`.',
      starter: fnProgram(cpp`struct Song {
    std::string title;
    int seconds = 0;

    bool is_long() {
        return seconds > 300;
    }
};

void show(const Song& s) {
    std::cout << s.title << (s.is_long() ? " (long)" : "") << "\n";
}`, cpp`show({"Bohemian Rhapsody", 355});
show({"Yesterday", 125});`, ['string']),
      answer: fnProgram(cpp`struct Song {
    std::string title;
    int seconds = 0;

    bool is_long() const {
        return seconds > 300;
    }
};

void show(const Song& s) {
    std::cout << s.title << (s.is_long() ? " (long)" : "") << "\n";
}`, cpp`show({"Bohemian Rhapsody", 355});
show({"Yesterday", 125});`, ['string']),
      hint: 'The function only looks, so it should promise that: `bool is_long() const`.',
      shows: 'Bohemian Rhapsody (long)\nYesterday',
      again: { swap: [['"Yesterday", 125', '"One", 447']], shows: 'Bohemian Rhapsody (long)\nOne (long)' },
      calls: [['static_cast<const Song&>(Song{"a", 300}).is_long()', false]],
    }),
    fnTask('hard', 'A dice cup', {
      prompt: 'Write a struct `Cup` with a `std::vector<int> dice` and these functions: `add(n)` puts a die with this number in, `sum()` returns the sum, `highest()` returns the highest number (0 if empty), and `all_equal()` returns whether all dice show the same (also true for none).',
      headers: ['vector'],
      write: cpp`struct Cup {
    std::vector<int> dice;

    void add(int n) {
        dice.push_back(n);
    }

    int sum() const {
        int result = 0;
        for (int d : dice) {
            result += d;
        }
        return result;
    }

    int highest() const {
        int best = 0;
        for (int d : dice) {
            if (d > best) {
                best = d;
            }
        }
        return best;
    }

    bool all_equal() const {
        for (int d : dice) {
            if (d != dice[0]) {
                return false;
            }
        }
        return true;
    }
};`,
      main: cpp`Cup cup;
cup.add(4);
cup.add(6);
cup.add(4);
std::cout << cup.sum() << " " << cup.highest() << " " << std::boolalpha << cup.all_equal() << "\n";`,
      hint: 'All but `add` are `const`. For `all_equal`, compare each die with the first one.',
      shows: '14 6 false',
      calls: [['Cup{}.sum()', 0], ['Cup{}.highest()', 0], ['Cup{}.all_equal()', true], ['Cup{{5, 5}}.all_equal()', true]],
    }),
    fnTask('hard', 'The robot', {
      prompt: 'Write a struct `Robot` with `x`, `y` (both 0) and `direction` (`\'N\'`). `right()` turns it clockwise (N, E, S, W, N). `forward(n)` moves it: N raises `y`, S lowers it, E raises `x`, W lowers it. `obey(text)` works through a text in which `R` means turn right and `F` one step forward.',
      headers: ['string'],
      write: cpp`struct Robot {
    int x = 0;
    int y = 0;
    char direction = 'N';

    void right() {
        const std::string order = "NESW";
        direction = order[(order.find(direction) + 1) % 4];
    }

    void forward(int n) {
        switch (direction) {
            case 'N': y += n; break;
            case 'S': y -= n; break;
            case 'E': x += n; break;
            case 'W': x -= n; break;
        }
    }

    void obey(const std::string& text) {
        for (char c : text) {
            if (c == 'R') {
                right();
            } else if (c == 'F') {
                forward(1);
            }
        }
    }
};`,
      main: cpp`Robot r;
r.obey("FFRFFFRF");
std::cout << r.x << " " << r.y << " " << r.direction << "\n";`,
      hint: 'For `right`, use a `switch`, or look up the place in `"NESW"` and take the next one with `% 4`. `obey` calls the other two.',
      shows: '3 1 S',
      tests: [after('Robot r', 'r.obey("RRRR")', "r.direction == 'N' && r.x == 0"), after('Robot r', 'r.obey("RRRF")', "r.x == -1 && r.direction == 'W'"), after('Robot r', 'r.forward(7)', 'r.y == 7')],
    }),
    fnTask('expert', 'Chained calls', {
      prompt: 'If a member function returns the object itself, calls can be chained: `p.line("a").line("b")`. Inside, the object is called `*this`. Write a struct `Page` with a `text`, and `line(s)` and `gap()`, which add a line or an empty line to the text and return `Page&`.',
      headers: ['string'],
      write: cpp`struct Page {
    std::string text;

    Page& line(const std::string& s) {
        text += s + "\n";
        return *this;
    }

    Page& gap() {
        text += "\n";
        return *this;
    }
};`,
      main: cpp`Page p;
p.line("Dear Ana,").gap().line("see you soon!");
std::cout << p.text;`,
      hint: 'The type of the answer is `Page&`, and both functions end with `return *this;`.',
      shows: 'Dear Ana,\n\nsee you soon!',
      tests: [after('Page p', 'p.line("a").line("b").gap()', 'p.text == "a\\nb\\n\\n"')],
    }),
    fnTask('expert', 'The vending machine', {
      prompt: 'Write a struct `Machine` with `price` (150 cents), `stock` (2 bottles) and `credit` (0). `insert(cents)` adds money. `buy()` gives out a bottle if there is one and the credit is enough. It then returns the change, sets the credit to 0 and lowers the stock. Otherwise it returns -1 and changes nothing. `cancel()` returns the credit and sets it to 0.',
      write: cpp`struct Machine {
    int price = 150;
    int stock = 2;
    int credit = 0;

    void insert(int cents) {
        credit += cents;
    }

    int buy() {
        if (stock == 0 || credit < price) {
            return -1;
        }
        stock--;
        credit -= price;
        return cancel();
    }

    int cancel() {
        int back = credit;
        credit = 0;
        return back;
    }
};`,
      main: cpp`Machine m;
m.insert(100);
std::cout << m.buy() << "\n";
m.insert(100);
std::cout << m.buy() << " " << m.stock << "\n";`,
      hint: 'Keep the credit in a variable before you set it to 0, or it is gone. `buy()` can use `cancel()` for the change.',
      shows: '-1\n50 1',
      tests: [after('Machine m = {100, 0, 500}', 'int back = m.buy()', 'back == -1 && m.credit == 500'), after('Machine m = {100, 1, 100}', 'int back = m.buy()', 'back == 0 && m.stock == 0 && m.credit == 0'), after('Machine m = {100, 1, 70}', 'int back = m.cancel()', 'back == 70 && m.credit == 0 && m.stock == 1')],
    }),
  ],
  questions: [
    mc('What is a member function?', ['A function that belongs to an object, such as text.size()', 'A function in main', 'A function without a name', 'A variable'], 0, 'It stands inside the struct.'),
    mc('In `r.area()`, whose `width` does the function use?', ['That of r', 'That of the first object', 'That of all together', 'A new one'], 0, 'The object before the dot.', fnGives('6', 'struct R { int width = 1; int area() const { return width * 2; } };', 'R a = {5}, r = {3}; std::cout << r.area();')),
    mc('What does `const` after the brackets promise?', ['The function doesn\'t change the object', 'The answer is always the same', 'The function has no parameters', 'The object can\'t be copied'], 0, 'Write it for all functions that only look.'),
    mc('What happens if a `const` member function does `value++`?', ['It doesn\'t compile', 'The value grows', 'It is ignored', 'The program stops while running'], 0, 'The compiler watches over the promise.', fnFails('const', 'struct C { int value = 0; void up() const { value++; } };', 'C c; c.up();')),
    mc('Which call is right for `struct Counter { int value = 0; void up() { value++; } };`?', ['Counter c; c.up();', 'up(c);', 'Counter.up();', 'c.up;'], 0, 'First an object, then the call with a dot and brackets.'),
    mc('Two counters `a` and `b`: after `a.up()`, what is `b.value`?', ['0', '1', '2', 'It depends on a'], 0, 'Each object has its own members.', fnGives('0', 'struct C { int value = 0; void up() { value++; } };', 'C a, b; a.up(); std::cout << b.value;')),
    mc('May `text()` call `minutes()` if that stands further down in the struct?', ['Yes, the order inside doesn\'t matter', 'No', 'Only with a dot', 'Only if both are const'], 0, 'The whole struct is known inside its functions.'),
    mc('What is `*this`?', ['The object for which the function was called', 'The first member', 'A copy of the struct', 'A mistake'], 0, 'Return it as a reference to chain calls.'),
    qShort('Which word after the brackets says that a member function only looks?', 'const', '`double area() const`'),
  ],
})
