// Structs and classes: Structs and functions. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const TIME = cpp`struct Time {
    int hours = 0;
    int minutes = 0;
};`
const POINT = cpp`struct Point {
    double x = 0;
    double y = 0;
};`
const ACCOUNT = cpp`struct Account {
    std::string owner;
    double money = 0;
};`
export default makeTopic({
  id: 'structs_functions',
  title: 'Structs and functions',
  paragraphs: [
    'Objects can be parameters and answers of functions, like any other value. The rules for references are the same as before.',
    '**Only looking** needs a `const` reference:',
    fnExample(`${TIME}\n\n${cpp`int in_minutes(const Time& t) {
    return t.hours * 60 + t.minutes;
}`}`, cpp`std::cout << in_minutes({2, 15}) << "\n";`),
    '**Changing** the caller\'s object needs a reference without `const`:',
    fnExample(`${TIME}\n\n${cpp`void add_minutes(Time& t, int minutes) {
    int all = t.hours * 60 + t.minutes + minutes;
    t.hours = all / 60 % 24;
    t.minutes = all % 60;
}`}`, cpp`Time train = {23, 50};
add_minutes(train, 25);
std::cout << train.hours << ":" << train.minutes << "\n";`),
    'And a function can **return** an object. That is the simplest way to give back several values at once:',
    fnExample(cpp`struct Range {
    int low = 0;
    int high = 0;
};

Range around(int middle, int distance) {
    return {middle - distance, middle + distance};
}`, cpp`Range r = around(50, 5);
std::cout << r.low << " to " << r.high << "\n";`),
    'After `return`, the values in curly brackets are enough, because the type is known.',
    'You can\'t compare two objects with `==` just like that, and `std::cout << r` doesn\'t work either. C++ doesn\'t know how your type should look. Write a function for it. Later in this quest you will teach C++ both.',
  ],
  sandboxCode: fnProgram(`${POINT}\n\n${cpp`Point middle(const Point& a, const Point& b) {
    return {(a.x + b.x) / 2, (a.y + b.y) / 2};
}`}`, cpp`Point m = middle({0, 0}, {10, 4});
std::cout << m.x << " " << m.y << "\n";`),
  sandboxSnippets: [
    snippet('Unpack an object', fnProgram(cpp`struct Result {
    int whole = 0;
    int rest = 0;
};

Result divide(int a, int b) {
    return {a / b, a % b};
}`, cpp`auto [whole, rest] = divide(17, 5);
std::cout << whole << " rest " << rest << "\n";`)),
    snippet('Not shown by itself', fnProgram(`// Shows an error: C++ doesn't know how to show a Time.\n${TIME}`, cpp`Time t = {8, 30};
std::cout << t << "\n";`)),
  ],
  readMore: CPPREF('language/structured_binding', 'cppreference: structured bindings'),
  challenges: [
    fnTask('easy', 'Show a time', {
      prompt: 'Write `show`, which takes a `Time` by `const` reference and shows it with two digits each: `08:05`.',
      headers: ['iomanip'],
      above: TIME,
      write: cpp`void show(const Time& t) {
    std::cout << std::setfill('0') << std::setw(2) << t.hours << ":" << std::setw(2) << t.minutes << "\n";
}`,
      main: cpp`show({8, 5});
show({23, 59});`,
      hint: "`std::setfill('0')` once, and `std::setw(2)` before each number.",
      shows: '08:05\n23:59',
      again: { swap: [['{23, 59}', '{0, 0}']], shows: '08:05\n00:00' },
    }),
    fnTask('easy', 'The area', {
      prompt: 'Write `area`, which takes a `Rectangle` and returns its area.',
      above: cpp`struct Rectangle {
    double width = 0;
    double height = 0;
};`,
      write: cpp`double area(const Rectangle& r) {
    return r.width * r.height;
}`,
      main: cpp`Rectangle garden = {4.5, 10};
std::cout << area(garden) << "\n";`,
      hint: '`double area(const Rectangle& r)`',
      shows: '45',
      calls: [['area({2, 3})', 6], ['area({})', 0]],
    }),
    fnTask('easy', 'The deposit gets lost', {
      prompt: '`deposit` should change the account, but nothing arrives. Add one character.',
      starter: fnProgram(`${ACCOUNT}\n\n${cpp`void deposit(Account a, double amount) {
    a.money += amount;
}`}`, cpp`Account ana = {"Ana", 100};
deposit(ana, 50);
std::cout << ana.money << "\n";`, S),
      answer: fnProgram(`${ACCOUNT}\n\n${cpp`void deposit(Account& a, double amount) {
    a.money += amount;
}`}`, cpp`Account ana = {"Ana", 100};
deposit(ana, 50);
std::cout << ana.money << "\n";`, S),
      hint: 'Without `&`, the function works on a copy.',
      shows: '150',
      tests: [after('Account a = {"x", 1}', 'deposit(a, 2)', 'a.money == 3')],
    }),
    fnTask('medium', 'Make a time', {
      prompt: 'Write `to_time`, which turns a number of minutes (0 or more) into a `Time`: 135 minutes are 2 hours and 15 minutes.',
      above: TIME,
      write: cpp`Time to_time(int minutes) {
    return {minutes / 60, minutes % 60};
}`,
      main: cpp`Time t = to_time(135);
std::cout << t.hours << " h " << t.minutes << " min\n";`,
      hint: 'The type of the answer is `Time`. `return {minutes / 60, minutes % 60};`',
      shows: '2 h 15 min',
      calls: [['to_time(59).hours', 0], ['to_time(59).minutes', 59], ['to_time(600).hours', 10], ['to_time(600).minutes', 0]],
    }),
    fnTask('medium', 'Send money', {
      prompt: 'Write `transfer`, which moves money from one account to another and returns `true`. If there isn\'t enough money, or the amount isn\'t above 0, it changes nothing and returns `false`.',
      headers: S,
      above: ACCOUNT,
      write: cpp`bool transfer(Account& from, Account& to, double amount) {
    if (amount <= 0 || amount > from.money) {
        return false;
    }
    from.money -= amount;
    to.money += amount;
    return true;
}`,
      main: cpp`Account ana = {"Ana", 100}, ben = {"Ben", 20};
std::cout << std::boolalpha << transfer(ana, ben, 30) << " " << transfer(ben, ana, 500) << "\n";
std::cout << ana.money << " " << ben.money << "\n";`,
      hint: 'Both accounts change, so both parameters are `Account&`. Deal with the bad cases first.',
      shows: 'true false\n70 50',
      tests: [after('Account a = {"a", 10}, b', 'bool ok = transfer(a, b, 10)', 'ok && a.money == 0 && b.money == 10'), after('Account a = {"a", 10}, b = {"b", 5}', 'bool ok = transfer(a, b, -3)', '!ok && a.money == 10 && b.money == 5')],
    }),
    fnTask('medium', 'The distance', {
      prompt: 'Write `distance`, which returns the distance between two points: the square root of the squared differences added up.',
      headers: ['cmath'],
      above: POINT,
      write: cpp`double distance(const Point& a, const Point& b) {
    double across = a.x - b.x;
    double up = a.y - b.y;
    return std::sqrt(across * across + up * up);
}`,
      main: cpp`std::cout << distance({1, 1}, {4, 5}) << "\n";`,
      hint: 'Work out both differences, square them, add them and take `std::sqrt`.',
      shows: '5',
      calls: [['distance({0, 0}, {0, 0})', 0], ['distance({-1, 0}, {1, 0})', 2]],
    }),
    fnTask('hard', 'Smallest and largest at once', {
      prompt: 'Write a struct `Range` with `low` and `high` (whole numbers, 0) and a function `range_of`, which returns the smallest and the largest value of a vector. An empty vector gives two zeros.',
      headers: ['vector'],
      write: cpp`struct Range {
    int low = 0;
    int high = 0;
};

Range range_of(const std::vector<int>& values) {
    if (values.empty()) {
        return {};
    }
    Range r = {values[0], values[0]};
    for (int n : values) {
        if (n < r.low) {
            r.low = n;
        }
        if (n > r.high) {
            r.high = n;
        }
    }
    return r;
}`,
      main: cpp`Range r = range_of({5, 9, 2, 7});
std::cout << r.low << " to " << r.high << "\n";`,
      hint: 'Start with the first value for both. `return {};` gives a `Range` with the start values.',
      shows: '2 to 9',
      calls: [['range_of({}).high', 0], ['range_of({-3}).low', -3], ['range_of({-3, -8}).high', -3], ['range_of({-3, -8}).low', -8]],
    }),
    fnTask('hard', 'The next day', {
      prompt: 'Write `next_day`, which returns the day after a date. `days_in` is ready and gives the length of a month.',
      above: cpp`struct Date {
    int day = 1;
    int month = 1;
    int year = 2000;
};

int days_in(int month, int year) {
    if (month == 2) {
        bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
        return leap ? 29 : 28;
    }
    return month == 4 || month == 6 || month == 9 || month == 11 ? 30 : 31;
}`,
      write: cpp`Date next_day(Date d) {
    d.day++;
    if (d.day > days_in(d.month, d.year)) {
        d.day = 1;
        d.month++;
    }
    if (d.month > 12) {
        d.month = 1;
        d.year++;
    }
    return d;
}`,
      main: cpp`Date d = next_day({31, 12, 2026});
std::cout << d.day << "." << d.month << "." << d.year << "\n";`,
      hint: 'Take the date **by copy**, change the copy and return it. If the day gets too large, it is 1 and the month goes on. The same for month and year.',
      shows: '1.1.2027',
      calls: [['next_day({28, 2, 2024}).day', 29], ['next_day({28, 2, 2023}).month', 3], ['next_day({30, 4, 2020}).day', 1], ['next_day({5, 5, 2020}).day', 6]],
    }),
    fnTask('expert', 'Do they overlap?', {
      prompt: 'An appointment has a `start` and an `end` in minutes since midnight. Write `overlap`, which returns whether two appointments overlap (if one ends when the other begins, they don\'t), and `common`, which returns the time they share as an `Appointment`, or `{0, 0}` if there is none.',
      above: cpp`struct Appointment {
    int start = 0;
    int end = 0;
};`,
      headers: ['algorithm'],
      write: cpp`bool overlap(const Appointment& a, const Appointment& b) {
    return a.start < b.end && b.start < a.end;
}

Appointment common(const Appointment& a, const Appointment& b) {
    if (!overlap(a, b)) {
        return {0, 0};
    }
    return {std::max(a.start, b.start), std::min(a.end, b.end)};
}`,
      main: cpp`Appointment a = {600, 660}, b = {630, 720};
Appointment c = common(a, b);
std::cout << std::boolalpha << overlap(a, b) << " " << c.start << " " << c.end << "\n";`,
      hint: 'They overlap if each begins before the other ends. The common part goes from the later start to the earlier end: `std::max` and `std::min`.',
      shows: 'true 630 660',
      calls: [['overlap({0, 10}, {10, 20})', false], ['overlap({0, 100}, {20, 30})', true], ['common({0, 100}, {20, 30}).end', 30], ['common({0, 10}, {10, 20}).end', 0], ['overlap({50, 60}, {0, 51})', true]],
    }),
    fnTask('expert', 'Exact fractions again', {
      prompt: 'Two results no longer need references. Write a struct `Fraction` with `top` (0) and `bottom` (1), and `add`, which returns the reduced sum of two fractions. The bottoms are above 0. `gcd` is ready.',
      above: cpp`int gcd(int a, int b) {
    while (b != 0) {
        int rest = a % b;
        a = b;
        b = rest;
    }
    return a < 0 ? -a : a;
}`,
      write: cpp`struct Fraction {
    int top = 0;
    int bottom = 1;
};

Fraction add(const Fraction& a, const Fraction& b) {
    int top = a.top * b.bottom + b.top * a.bottom;
    int bottom = a.bottom * b.bottom;
    int divisor = gcd(top, bottom);
    return {top / divisor, bottom / divisor};
}`,
      main: cpp`Fraction f = add({1, 2}, {1, 3});
std::cout << f.top << "/" << f.bottom << "\n";`,
      hint: 'a/b + c/d = (a*d + c*b) / (b*d). Then divide both by their `gcd`.',
      shows: '5/6',
      calls: [['add({1, 4}, {1, 4}).bottom', 2], ['add({1, 2}, {-1, 2}).top', 0], ['add({1, 2}, {-1, 2}).bottom', 1], ['add({}, {-3, 6}).top', -1]],
    }),
  ],
  questions: [
    mc('Which parameter suits a function that only reads a `Book`?', ['const Book& b', 'Book& b', 'Book b', 'book'], 0, 'No copy and no changes.'),
    mc('How can a function give back two numbers most clearly?', ['It returns a struct with two members', 'It has two return lines', 'It uses a global variable', 'It can\'t'], 0, 'The members even have names.'),
    mc('What does `return {3, 4};` do in a function of the type `Point`?', ['It returns a Point with these values', 'It returns 3 and forgets 4', 'It returns a vector', 'It is a mistake'], 0, 'The type is known from the first line of the function.', fnGives('4', 'struct Point { int x = 0; int y = 0; };\nPoint f() { return {3, 4}; }', 'std::cout << f().y;')),
    mc('Does `std::cout << b;` work for a `Book b`?', ['No, C++ doesn\'t know how to show it', 'Yes, it shows all members', 'Yes, it shows the title', 'Only for small structs'], 0, 'Show the members yourself, or teach C++ (later in this quest).', fnFails('invalid operands', 'struct Book { int pages = 0; };', 'Book b; std::cout << b;')),
    mc('What does this show?\n```\nstruct P { int x = 0; };\nvoid f(P p) { p.x = 9; }\nint main() { P a; f(a); std::cout << a.x; }\n```', ['0', '9', 'An error', 'Nothing'], 0, 'The function changed a copy.', fnGives('0', 'struct P { int x = 0; };\nvoid f(P p) { p.x = 9; }', 'P a; f(a); std::cout << a.x;')),
    mc('When is taking an object by copy just right?', ['When the function changes it and returns the new one', 'Always', 'Never', 'When it is very large'], 0, 'As in `next_day`.'),
    mc('What does `auto [a, b] = f();` do?', ['It unpacks the members of the answer into two variables', 'It makes a vector', 'It calls f twice', 'It compares a and b'], 0, 'Handy for functions with several results.', fnGives('12', 'struct R { int x = 1; int y = 2; };\nR f() { return {}; }', 'auto [a, b] = f(); std::cout << a << b;')),
    mc('Can you write `if (a == b)` for two objects of your own struct right away?', ['No, not without teaching C++ how', 'Yes', 'Only if they have one member', 'Only with const'], 0, 'You will see how in this quest.', fnFails('invalid operands', 'struct P { int x = 0; };', 'P a, b; std::cout << (a == b);')),
    qShort('Which sign makes sure that `void f(Book b)` changes the caller\'s book? Write only the sign.', '&', '`void f(Book& b)`'),
  ],
})
