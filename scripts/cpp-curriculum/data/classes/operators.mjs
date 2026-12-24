// Structs and classes: Teaching C++ your signs. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const POINT = cpp`struct Point {
    int x = 0;
    int y = 0;
};`
export default makeTopic({
  id: 'operators',
  title: 'Teaching C++ your signs',
  paragraphs: [
    '`a + b` works for numbers and for texts. It can work for your own types too, if you tell C++ what it means. The function for it is called `operator+`:',
    fnExample(`${POINT}\n\n${cpp`Point operator+(const Point& a, const Point& b) {
    return {a.x + b.x, a.y + b.y};
}`}`, cpp`Point p = Point{1, 2} + Point{10, 20};
std::cout << p.x << " " << p.y << "\n";`),
    '**Comparing** is easiest. One line in the struct makes `==` and `!=` compare all members: `bool operator==(const Point&) const = default;`. And with `auto operator<=>(const Version&) const = default;` you get `<`, `>`, `<=` and `>=` as well. They compare member by member, from the top.',
    '**Showing** needs `operator<<`. It gets the stream and the object, and returns the stream, so that more can follow:',
    fnExample(`${POINT}\n\n${cpp`std::ostream& operator<<(std::ostream& out, const Point& p) {
    return out << "(" << p.x << ", " << p.y << ")";
}`}`, cpp`Point p = {3, 4};
std::cout << "At " << p << "\n";`),
    'Inside, write to `out`, not to `std::cout`. Then it works with every stream, for example with a `std::ostringstream`.',
    '`+=` changes the left object, so it stands inside the struct and returns `*this`:',
    fnExample(cpp`struct Money {
    int cents = 0;

    Money& operator+=(const Money& other) {
        cents += other.cents;
        return *this;
    }
};`, cpp`Money m = {250};
m += {120};
std::cout << m.cents << "\n";`),
    'Only use signs whose meaning is clear. `point + point` is, but what would `student + student` be? Then a function with a good name is better.',
  ],
  sandboxCode: fnProgram(cpp`struct Point {
    int x = 0;
    int y = 0;

    bool operator==(const Point&) const = default;
};

std::ostream& operator<<(std::ostream& out, const Point& p) {
    return out << "(" << p.x << ", " << p.y << ")";
}`, cpp`Point a = {1, 2}, b = {1, 2};
std::cout << a << (a == b ? " equals " : " differs from ") << b << "\n";`),
  sandboxSnippets: [
    snippet('Which version is newer?', fnProgram(cpp`struct Version {
    int major = 0;
    int minor = 0;

    auto operator<=>(const Version&) const = default;
};`, cpp`Version a = {2, 10}, b = {3, 1};
std::cout << std::boolalpha << (a < b) << " " << (a == b) << "\n";`, ['compare'])),
    snippet('Your own index', fnProgram(cpp`class Week {
public:
    int& operator[](int day) { return steps_[day]; }

private:
    std::vector<int> steps_ = std::vector<int>(7, 0);
};`, cpp`Week w;
w[2] = 9500;
std::cout << w[2] << " " << w[3] << "\n";`, ['vector'])),
    snippet('Not taught', fnProgram(`// Shows an error: nobody has said what + means here.\n${POINT}`, cpp`Point p = Point{1, 2} + Point{3, 4};
std::cout << p.x << "\n";`)),
  ],
  readMore: CPPREF('language/operators', 'cppreference: operator overloading'),
  challenges: [
    fnTask('easy', 'Adding points', {
      prompt: 'Write `operator+` and `operator-` for points: x and y each on their own.',
      above: POINT,
      write: cpp`Point operator+(const Point& a, const Point& b) {
    return {a.x + b.x, a.y + b.y};
}

Point operator-(const Point& a, const Point& b) {
    return {a.x - b.x, a.y - b.y};
}`,
      main: cpp`Point a = {5, 7}, b = {1, 2};
Point sum = a + b, difference = a - b;
std::cout << sum.x << " " << sum.y << "\n" << difference.x << " " << difference.y << "\n";`,
      hint: '`Point operator+(const Point& a, const Point& b)`',
      shows: '6 9\n4 5',
      calls: [['(Point{1, 1} + Point{2, 3} + Point{4, 5}).y', 9], ['(Point{1, 1} - Point{2, 3}).x', -1]],
    }),
    fnTask('easy', 'Are they equal?', {
      prompt: 'Add one line to the struct, so that two colours can be compared with `==` and `!=`.',
      starter: fnProgram(cpp`struct Colour {
    int red = 0;
    int green = 0;
    int blue = 0;
};`, cpp`Colour a = {255, 0, 0}, b = {255, 0, 0}, c;
std::cout << std::boolalpha << (a == b) << " " << (a != c) << "\n";`),
      answer: fnProgram(cpp`struct Colour {
    int red = 0;
    int green = 0;
    int blue = 0;

    bool operator==(const Colour&) const = default;
};`, cpp`Colour a = {255, 0, 0}, b = {255, 0, 0}, c;
std::cout << std::boolalpha << (a == b) << " " << (a != c) << "\n";`),
      hint: '`bool operator==(const Colour&) const = default;`',
      shows: 'true true',
      calls: [['Colour{1, 2, 3} == Colour{1, 2, 4}', false], ['Colour{1, 2, 3} == Colour{1, 2, 3}', true]],
    }),
    fnTask('easy', 'Show a point', {
      prompt: 'Write `operator<<` for `Point`, so that it is shown as `(3, 4)`.',
      headers: ['sstream'],
      above: POINT,
      write: cpp`std::ostream& operator<<(std::ostream& out, const Point& p) {
    return out << "(" << p.x << ", " << p.y << ")";
}`,
      main: cpp`Point a = {3, 4}, b = {0, -1};
std::cout << a << " to " << b << "\n";`,
      hint: 'The type of the answer is `std::ostream&`. Write into `out` and return it.',
      shows: '(3, 4) to (0, -1)',
      tests: [after('std::ostringstream out', 'out << Point{1, 2} << "!"', 'out.str() == "(1, 2)!"')],
    }),
    fnTask('medium', 'Which version is newer?', {
      prompt: 'Write a struct `Version` with `major`, `minor` and `patch` (all 0), so that versions can be compared with all signs. `2.10.0` is newer than `2.9.5`.',
      headers: ['compare'],
      write: cpp`struct Version {
    int major = 0;
    int minor = 0;
    int patch = 0;

    auto operator<=>(const Version&) const = default;
};`,
      main: cpp`Version a = {2, 9, 5}, b = {2, 10, 0};
std::cout << std::boolalpha << (a < b) << " " << (a == b) << " " << (a >= b) << "\n";`,
      hint: '`auto operator<=>(const Version&) const = default;`. The order of the members decides.',
      shows: 'true false false',
      calls: [['Version{1, 0, 0} > Version{0, 99, 99}', true], ['Version{1, 2, 3} <= Version{1, 2, 3}', true], ['Version{1, 2, 3} < Version{1, 2, 3}', false]],
    }),
    fnTask('medium', 'Money', {
      prompt: 'Write a struct `Money` with `cents` (0), `operator+` and `operator<<`, which shows two decimals: 1205 cents are `12.05`. The amounts are never negative.',
      headers: ['sstream'],
      write: cpp`struct Money {
    int cents = 0;
};

Money operator+(const Money& a, const Money& b) {
    return {a.cents + b.cents};
}

std::ostream& operator<<(std::ostream& out, const Money& m) {
    int rest = m.cents % 100;
    return out << m.cents / 100 << (rest < 10 ? ".0" : ".") << rest;
}`,
      main: cpp`Money tea = {250}, cake = {955};
std::cout << tea + cake << "\n";`,
      hint: 'Show `cents / 100`, a dot, and `cents % 100`, with a 0 in front for fewer than 10.',
      shows: '12.05',
      tests: [after('std::ostringstream out', 'out << Money{5} << " " << Money{100}', 'out.str() == "0.05 1.00"')],
    }),
    fnTask('medium', 'Three times a recipe', {
      prompt: 'Write `operator*` for a `Recipe` and a whole number: all amounts get larger. Write it for both orders, so that `cake * 3` and `3 * cake` work.',
      above: cpp`struct Recipe {
    int flour = 0;
    int eggs = 0;
};`,
      write: cpp`Recipe operator*(const Recipe& r, int times) {
    return {r.flour * times, r.eggs * times};
}

Recipe operator*(int times, const Recipe& r) {
    return r * times;
}`,
      main: cpp`Recipe cake = {250, 2};
Recipe big = cake * 3, small = 1 * cake;
std::cout << big.flour << " " << big.eggs << " " << small.eggs << "\n";`,
      hint: 'Two functions with the parameters in different order. The second one can use the first: `return r * times;`.',
      shows: '750 6 2',
      calls: [['(0 * Recipe{5, 5}).flour', 0], ['(Recipe{1, 2} * 10).eggs', 20]],
    }),
    fnTask('hard', 'Add to it', {
      prompt: 'Write a struct `Time` with `minutes` (0), `operator+=` for a number of minutes, and `operator+`, which uses it. After 24 hours it begins again at 0. `operator<<` shows `8:05`.',
      write: cpp`struct Time {
    int minutes = 0;

    Time& operator+=(int more) {
        minutes = (minutes + more) % (24 * 60);
        return *this;
    }
};

Time operator+(Time t, int more) {
    t += more;
    return t;
}

std::ostream& operator<<(std::ostream& out, const Time& t) {
    int rest = t.minutes % 60;
    return out << t.minutes / 60 << (rest < 10 ? ":0" : ":") << rest;
}`,
      main: cpp`Time t = {23 * 60 + 50};
std::cout << t + 15 << " " << t << "\n";
t += 20;
std::cout << t << "\n";`,
      hint: '`Time& operator+=(int more)` stands in the struct and ends with `return *this;`. `operator+` takes the time by copy, changes the copy and returns it.',
      shows: '0:05 23:50\n0:10',
      calls: [['(Time{60} + 30).minutes', 90]],
      tests: [after('Time t', '(t += 5) += 5', 't.minutes == 10')],
    }),
    fnTask('hard', 'Exact fractions with signs', {
      prompt: 'Now fractions look as they should: write `+`, `*`, `==` and `<<` for `Fraction`. All results are reduced, and a whole number is shown without its bottom. `make` is ready and reduces.',
      headers: ['numeric'],
      above: cpp`struct Fraction {
    int top = 0;
    int bottom = 1;
};

Fraction make(int top, int bottom) {
    int divisor = std::gcd(top, bottom);
    return {top / divisor, bottom / divisor};
}`,
      write: cpp`Fraction operator+(const Fraction& a, const Fraction& b) {
    return make(a.top * b.bottom + b.top * a.bottom, a.bottom * b.bottom);
}

Fraction operator*(const Fraction& a, const Fraction& b) {
    return make(a.top * b.top, a.bottom * b.bottom);
}

bool operator==(const Fraction& a, const Fraction& b) {
    return a.top * b.bottom == b.top * a.bottom;
}

std::ostream& operator<<(std::ostream& out, const Fraction& f) {
    out << f.top;
    if (f.bottom != 1) {
        out << "/" << f.bottom;
    }
    return out;
}`,
      main: cpp`Fraction half = {1, 2}, third = {1, 3};
std::cout << half + third << " " << half * third << " " << half + half << "\n";
std::cout << std::boolalpha << (half == Fraction{2, 4}) << "\n";`,
      hint: 'Fractions are equal if `a.top * b.bottom == b.top * a.bottom`, so 1/2 equals 2/4.',
      shows: '5/6 1/6 1\ntrue',
      calls: [['Fraction{1, 2} + Fraction{1, 2} == Fraction{1, 1}', true], ['Fraction{1, 2} == Fraction{1, 3}', false], ['(Fraction{2, 3} * Fraction{3, 2}).bottom', 1]],
    }),
    fnTask('expert', 'A grid with an index', {
      prompt: 'Write a class `Grid` with a constructor for rows and columns, filled with zeros. `grid(r, c)` is a cell that can be read and changed: write `operator()` twice, once returning `int&`, and once `const`, returning `int`. The cells are kept in a single vector: cell (r, c) has the index r * columns + c.',
      headers: ['vector'],
      write: cpp`class Grid {
public:
    Grid(int rows, int columns) : columns_(columns), cells_(rows * columns, 0) {}

    int& operator()(int r, int c) {
        return cells_[r * columns_ + c];
    }

    int operator()(int r, int c) const {
        return cells_[r * columns_ + c];
    }

private:
    int columns_;
    std::vector<int> cells_;
};`,
      main: cpp`Grid g(2, 3);
g(1, 2) = 7;
g(0, 0) += 5;
const Grid& look = g;
std::cout << look(1, 2) << " " << look(0, 0) << " " << look(1, 1) << "\n";`,
      hint: '`int& operator()(int r, int c)` returns `cells_[r * columns_ + c]`. The second one has the same body, but `const` after the brackets, and returns an `int`.',
      shows: '7 5 0',
      tests: [after('Grid g(3, 3)', 'g(2, 0) = 1; g(1, 2) = 2', 'g(2, 0) == 1 && g(1, 2) == 2 && g(2, 2) == 0')],
    }),
    fnTask('expert', 'Sets of numbers', {
      prompt: 'Write a struct `Numbers` with a `std::vector<int> list`. `a + b` holds all numbers that are in a or in b (each once: first those of a, then the new ones of b), `a & b` those that are in both, in the order of a. The member function `has(n)` tells whether a number is in it. No list has repeats.',
      headers: ['vector'],
      write: cpp`struct Numbers {
    std::vector<int> list;

    bool has(int wanted) const {
        for (int n : list) {
            if (n == wanted) {
                return true;
            }
        }
        return false;
    }
};

Numbers operator+(const Numbers& a, const Numbers& b) {
    Numbers result = a;
    for (int n : b.list) {
        if (!a.has(n)) {
            result.list.push_back(n);
        }
    }
    return result;
}

Numbers operator&(const Numbers& a, const Numbers& b) {
    Numbers result;
    for (int n : a.list) {
        if (b.has(n)) {
            result.list.push_back(n);
        }
    }
    return result;
}`,
      main: cpp`Numbers a = {{1, 2, 3}}, b = {{3, 4}};
Numbers all = a + b, both = a & b;
for (int n : all.list) {
    std::cout << n << " ";
}
std::cout << "/ " << both.list.size() << "\n";`,
      hint: 'Start `+` with a copy of a, and add what a doesn\'t have. Start `&` with an empty one, and add what both have.',
      shows: '1 2 3 4 / 1',
      calls: [['(Numbers{{1, 2}} & Numbers{{3}}).list.empty()', true], ['(Numbers{} + Numbers{{5, 6}}).list', 'std::vector<int>{5, 6}'], ['(Numbers{{4, 3, 2}} & Numbers{{2, 4}}).list', 'std::vector<int>{4, 2}'], ['Numbers{{4}}.has(4)', true]],
    }),
  ],
  questions: [
    mc('What is the function for `a + b` called?', ['operator+', 'plus', 'add+', 'function+'], 0, 'The word `operator` and the sign.'),
    mc('What does `bool operator==(const P&) const = default;` do?', ['It compares all members', 'It always gives true', 'It compares only the first member', 'It copies the object'], 0, 'C++ writes the comparison for you.', fnGives('10', 'struct P { int x = 0; int y = 0; bool operator==(const P&) const = default; };', 'std::cout << (P{1, 2} == P{1, 2}) << (P{1, 2} == P{1, 3});')),
    mc('What does `operator<<` return?', ['The stream, so that more can follow', 'Nothing', 'The text', 'The object'], 0, 'That is why `std::cout << a << b` works.'),
    mc('Why write to `out` and not to `std::cout` in it?', ['So that it works with every stream', 'std::cout isn\'t allowed there', 'out is faster', 'It makes no difference'], 0, 'For example with a `std::ostringstream`.'),
    mc('What does `operator+=` return at the end?', ['*this', 'A copy', 'true', 'Nothing'], 0, 'The changed object itself, as a reference.'),
    mc('What does `<=>` with `= default` give you?', ['<, >, <= and >= (and ==)', 'Only <', 'Addition', 'Sorting'], 0, 'Member by member, from the top.'),
    mc('Which sign makes sense?', ['+ for two amounts of money', '+ for two students', '* for two dogs', '- for two names'], 0, 'If the meaning isn\'t clear, write a function with a name.'),
    mc('How is `a + b` with your own `operator+` worked out?', ['Like the call operator+(a, b)', 'Member by member, always', 'Like for numbers', 'It isn\'t'], 0, 'A sign is only a shorter way to write a call.', fnGives('7', 'struct P { int x = 0; };\nP operator+(const P& a, const P& b) { return {a.x + b.x}; }', 'std::cout << operator+(P{3}, P{4}).x;')),
    qShort('Which word stands before the sign in the name of such a function?', 'operator', '`operator+`, `operator==`, `operator<<`.'),
  ],
})
