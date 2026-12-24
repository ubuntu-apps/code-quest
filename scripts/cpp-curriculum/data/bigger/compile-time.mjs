// Templates, exceptions and bigger programs: The compiler does the sums. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const SQUARE = cpp`constexpr int square(int n) {
    return n * n;
}`
const T = (label, condition) => [label, matches(condition)]
export default makeTopic({
  id: 'compile_time',
  title: 'The compiler does the sums',
  paragraphs: [
    'Some values are fixed before the program runs: the number of seconds in a week, a table of squares. The compiler can work them out, and even check them. For this there is `constexpr`:',
    fnExample(SQUARE, cpp`constexpr int side = 12;
constexpr int area = square(side);
int cells[area] = {};
std::cout << area << " " << std::size(cells) << "\n";`),
    'A `constexpr` **variable** must be known while compiling, and never changes. A `constexpr` **function** can be used for that. But you can also call it with values that only come while the program runs, just like any other function.',
    'In contrast, `const` only says "I won\'t change it": `const int n = read_number();` is fine, `constexpr` there is not.',
    '`static_assert(condition, "text")` is a check while compiling. If the condition is false, there is no program. This tests your functions without running anything:',
    '```cpp\nstatic_assert(square(5) == 25);\nstatic_assert(sizeof(int) == 4, "this program needs an int with 4 bytes");\n```',
    'In a `constexpr` function you can use loops, `if`, and variables, and also `std::array`. What it can\'t do is read input or show something. And a mistake, such as an index outside or an overflow, is found by the compiler right away.',
  ],
  sandboxCode: fnProgram(cpp`constexpr std::array<int, 10> make_squares() {
    std::array<int, 10> table = {};
    for (int i = 0; i < 10; i++) {
        table[i] = i * i;
    }
    return table;
}

constexpr auto SQUARES = make_squares();
static_assert(SQUARES[9] == 81);`, cpp`for (int s : SQUARES) {
    std::cout << s << " ";
}
std::cout << "\n";`, ['array']),
  sandboxSnippets: [
    snippet('A check that fails', fnProgram(`${SQUARE}\n\n// Shows an error: the compiler has checked it.\nstatic_assert(square(5) == 24, "square is wrong");`, 'std::cout << square(5) << "\\n";')),
    snippet('Not known yet', fnProgram(SQUARE, cpp`int n = 0;
std::cin >> n;
// Shows an error: n only comes while the program runs.
constexpr int area = square(n);
std::cout << area << "\n";`)),
  ],
  readMore: CPPREF('language/constexpr', 'cppreference: constexpr'),
  challenges: [
    fnTask('easy', 'Seconds in a week', {
      prompt: 'Write a `constexpr` function `seconds(days)`, and with it a `constexpr` constant `WEEK`, the seconds in 7 days.',
      write: cpp`constexpr int seconds(int days) {
    return days * 24 * 60 * 60;
}

constexpr int WEEK = seconds(7);
static_assert(WEEK == 604800);`,
      main: 'std::cout << WEEK << " " << seconds(1) << "\\n";',
      hint: 'A day has 24 · 60 · 60 seconds.',
      shows: '604800 86400',
      calls: [['std::integral_constant<int, seconds(2)>::value', 172800]],
      tests: [T('WEEK is constexpr', 'constexpr\\s+(int|auto|long)\\s+WEEK')],
    }),
    fnTask('easy', 'The compiler as a tester', {
      prompt: '`is_leap` has a mistake: years divisible by 100 are only leap years if they are divisible by 400 as well. The checks below it find that. Repair the function, and leave the checks alone.',
      starter: fnProgram(cpp`constexpr bool is_leap(int year) {
    return year % 4 == 0;
}

static_assert(is_leap(2024));
static_assert(!is_leap(2023));
static_assert(!is_leap(1900), "1900 was no leap year");
static_assert(is_leap(2000));`, 'std::cout << std::boolalpha << is_leap(2100) << "\\n";'),
      answer: fnProgram(cpp`constexpr bool is_leap(int year) {
    return year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
}

static_assert(is_leap(2024));
static_assert(!is_leap(2023));
static_assert(!is_leap(1900), "1900 was no leap year");
static_assert(is_leap(2000));`, 'std::cout << std::boolalpha << is_leap(2100) << "\\n";'),
      hint: 'Divisible by 4, **and** either not by 100 or by 400.',
      shows: 'false',
      calls: [['is_leap(2028)', true], ['is_leap(2400)', true]],
      tests: [T('The checks are still there', 'static_assert\\(!is_leap\\(1900\\)')],
      typedOk: true,
    }),
    fnTask('easy', 'Add up to n', {
      prompt: 'Write a `constexpr` function `sum_to(n)` with a loop, which adds up all numbers from 1 to `n`. Check with a `static_assert` that `sum_to(100)` is 5050.',
      write: cpp`constexpr int sum_to(int n) {
    int sum = 0;
    for (int i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
}

static_assert(sum_to(100) == 5050);`,
      main: 'int n = 0;\nstd::cin >> n;\nstd::cout << sum_to(n) << "\\n";',
      hint: '`static_assert(sum_to(100) == 5050);` stands outside of all functions.',
      input: '4\n',
      shows: '10',
      again: { input: '10\n', shows: '55' },
      calls: [['std::integral_constant<int, sum_to(3)>::value', 6]],
      tests: [T('There is a static_assert', 'static_assert')],
    }),
    fnTask('medium', 'How many fit?', {
      prompt: 'Write a `constexpr` function `digits(n)` for the number of digits of a number from 0. Then write a template `Label<Max>` with a `static constexpr int WIDTH`: as many characters as the largest number `Max` has digits.',
      write: cpp`constexpr int digits(int n) {
    int count = 1;
    while (n >= 10) {
        n /= 10;
        count++;
    }
    return count;
}

template <int Max>
struct Label {
    static constexpr int WIDTH = digits(Max);
};`,
      main: 'std::cout << digits(0) << digits(999) << " " << Label<1000>::WIDTH << "\\n";',
      hint: '`static constexpr int WIDTH = digits(Max);` works, because the compiler can call `digits` itself.',
      shows: '13 4',
      calls: [['Label<9>::WIDTH', 1], ['std::integral_constant<int, digits(10)>::value', 2]],
    }),
    fnTask('medium', 'A table of primes', {
      prompt: 'Write a `constexpr` function `is_prime(n)`, and with it a `constexpr` function `make_table()`, which returns a `std::array<bool, 100>` that says for each number whether it is prime. The table itself is ready below, and is worked out by the compiler.',
      headers: ['array'],
      starter: fnProgram(cpp`// Write is_prime and make_table here

constexpr auto PRIME = make_table();`, cpp`for (int i = 0; i < 100; i++) {
    if (PRIME[i]) {
        std::cout << i << " ";
    }
}
std::cout << "\n";`, ['array']),
      answer: fnProgram(cpp`constexpr bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}

constexpr std::array<bool, 100> make_table() {
    std::array<bool, 100> table = {};
    for (int i = 0; i < 100; i++) {
        table[i] = is_prime(i);
    }
    return table;
}

constexpr auto PRIME = make_table();`, cpp`for (int i = 0; i < 100; i++) {
    if (PRIME[i]) {
        std::cout << i << " ";
    }
}
std::cout << "\n";`, ['array']),
      hint: 'A variable in a `constexpr` function gets a value at once: `std::array<bool, 100> table = {};`.',
      shows: '2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 59 61 67 71 73 79 83 89 97',
      calls: [['is_prime(7919)', true], ['is_prime(1)', false]],
      typedOk: true,
    }),
    fnTask('medium', 'The largest of a list', {
      prompt: 'Write a `constexpr` template `largest`, which returns the largest value of a `std::array<T, N>` with `N` at least 1. That `N` isn\'t 0 is checked by a `static_assert` in the function, with a text.',
      headers: ['array'],
      write: cpp`template <class T, std::size_t N>
constexpr T largest(const std::array<T, N>& values) {
    static_assert(N > 0, "an empty array has no largest value");
    T best = values[0];
    for (const T& v : values) {
        if (v > best) {
            best = v;
        }
    }
    return best;
}`,
      main: cpp`constexpr std::array<int, 4> numbers = {3, 9, 2, 7};
constexpr int most = largest(numbers);
std::cout << most << " " << largest(std::array<double, 2>{0.5, 0.25}) << "\n";`,
      hint: '`template <class T, std::size_t N>`, and the parameter is `const std::array<T, N>&`.',
      shows: '9 0.5',
      calls: [['largest(std::array<int, 1>{-5})', -5]],
      tests: [T('Checks N', 'static_assert\\s*\\(')],
    }),
    fnTask('hard', 'Colours as text', {
      prompt: 'Write a `constexpr` function `parse_colour(text)`, which makes a `Colour` from a text such as `#ff8000`. If the text has another length than 7, doesn\'t begin with `#`, or contains something other than `0` to `9` and `a` to `f`, it throws a `std::invalid_argument`. If the compiler works it out, a `throw` becomes an error while compiling, so a constant can never be wrong.',
      headers: ['stdexcept', 'string_view'],
      above: cpp`struct Colour {
    int red = 0, green = 0, blue = 0;
};`,
      write: cpp`constexpr int hex_digit(char c) {
    if (c >= '0' && c <= '9') {
        return c - '0';
    }
    if (c >= 'a' && c <= 'f') {
        return c - 'a' + 10;
    }
    throw std::invalid_argument("not a digit");
}

constexpr Colour parse_colour(std::string_view text) {
    if (text.size() != 7 || text[0] != '#') {
        throw std::invalid_argument("not a colour");
    }
    auto pair = [text](int at) { return 16 * hex_digit(text[at]) + hex_digit(text[at + 1]); };
    return {pair(1), pair(3), pair(5)};
}`,
      main: cpp`constexpr Colour ORANGE = parse_colour("#ff8000");
std::cout << ORANGE.red << " " << ORANGE.green << " " << ORANGE.blue << "\n";
try {
    parse_colour("orange");
} catch (const std::invalid_argument&) {
    std::cout << "not a colour\n";
}`,
      hint: 'A function for a single digit first. Two digits make `16 * first + second`.',
      shows: '255 128 0\nnot a colour',
      calls: [['parse_colour("#00000a").blue', 10], ['[] { try { parse_colour("#00000g"); } catch (const std::invalid_argument&) { return true; } return false; }()', true]],
    }),
    fnTask('hard', 'Recognize texts quickly', {
      prompt: 'A `switch` can\'t deal with texts, but it can with numbers that the compiler knows. Write a `constexpr` function `hash(text)`, which makes an `unsigned` from a text: begin with 5381, and for each character `c`, take `h * 33 + c`. Then write `run(command)` with a `switch (hash(command))` and `case hash("start"):`, which returns `starting`, `stopping` for `stop`, `helping` for `help`, and otherwise `?`.',
      headers: ['string', 'string_view'],
      write: cpp`constexpr unsigned hash(std::string_view text) {
    unsigned h = 5381;
    for (char c : text) {
        h = h * 33 + static_cast<unsigned char>(c);
    }
    return h;
}

std::string run(const std::string& command) {
    switch (hash(command)) {
        case hash("start"): return "starting";
        case hash("stop"): return "stopping";
        case hash("help"): return "helping";
        default: return "?";
    }
}`,
      main: 'std::string command;\nwhile (std::cin >> command) {\n    std::cout << run(command) << "\\n";\n}',
      hint: 'In each `case`, a value must stand that is known while compiling. `hash("start")` is, because `hash` is `constexpr`.',
      input: 'start help dance stop\n',
      shows: 'starting\nhelping\n?\nstopping',
      again: { input: 'stop star\n', shows: 'stopping\n?' },
      calls: [['hash("") == 5381u', true], ['hash("a") == 5381u * 33 + 97', true]],
      tests: [T('There is a switch with hash', 'case\\s+hash')],
    }),
    fnTask('expert', 'Unpack while compiling', {
      prompt: 'Write a `constexpr` template `sorted`, which returns a sorted copy of a `std::array<T, N>`, and a `constexpr` template `unique_count`, which counts how many **different** values there are in an array (also in an unsorted one). Check both with `static_assert`. In a `constexpr` function, `std::ranges::sort` works too.',
      headers: ['algorithm', 'array'],
      write: cpp`template <class T, std::size_t N>
constexpr std::array<T, N> sorted(std::array<T, N> values) {
    std::ranges::sort(values);
    return values;
}

template <class T, std::size_t N>
constexpr int unique_count(const std::array<T, N>& values) {
    std::array<T, N> s = sorted(values);
    int count = 0;
    for (std::size_t i = 0; i < N; i++) {
        if (i == 0 || s[i] != s[i - 1]) {
            count++;
        }
    }
    return count;
}

static_assert(sorted(std::array<int, 3>{3, 1, 2}) == std::array<int, 3>{1, 2, 3});
static_assert(unique_count(std::array<int, 5>{4, 1, 4, 4, 1}) == 2);`,
      main: cpp`constexpr std::array<int, 6> thrown = {6, 2, 6, 1, 2, 2};
constexpr auto in_order = sorted(thrown);
for (int n : in_order) {
    std::cout << n;
}
std::cout << " " << unique_count(thrown) << "\n";`,
      hint: 'Take the array by value: that is the copy you sort. After sorting, equal values stand side by side.',
      shows: '122266 3',
      calls: [['unique_count(std::array<char, 1>{\'x\'})', 1]],
      tests: [T('Checks with static_assert', 'static_assert\\s*\\(')],
    }),
    fnTask('expert', 'A shape made of types', {
      prompt: 'Write a class template `Matrix<Rows, Columns>` with a public `std::array<int, Rows * Columns> cells`, a `constexpr` function `at(r, c)`, which returns the value, and a `constexpr` operator `*` for multiplying: a `Matrix<R, N>` times a `Matrix<N, C>` gives a `Matrix<R, C>`. If the sizes don\'t fit together, it must not even compile. Reminder: the cell (r, c) of the result is the sum of `a(r, k) * b(k, c)` for all k.',
      headers: ['array'],
      write: cpp`template <int Rows, int Columns>
struct Matrix {
    std::array<int, Rows * Columns> cells = {};

    constexpr int at(int r, int c) const { return cells[r * Columns + c]; }
};

template <int R, int N, int C>
constexpr Matrix<R, C> operator*(const Matrix<R, N>& a, const Matrix<N, C>& b) {
    Matrix<R, C> result;
    for (int r = 0; r < R; r++) {
        for (int c = 0; c < C; c++) {
            int sum = 0;
            for (int k = 0; k < N; k++) {
                sum += a.at(r, k) * b.at(k, c);
            }
            result.cells[r * C + c] = sum;
        }
    }
    return result;
}`,
      main: cpp`constexpr Matrix<2, 3> a = {{1, 2, 3, 4, 5, 6}};
constexpr Matrix<3, 1> b = {{1, 0, 2}};
constexpr Matrix<2, 1> c = a * b;
static_assert(c.at(0, 0) == 7);
std::cout << c.at(0, 0) << " " << c.at(1, 0) << "\n";`,
      hint: 'The operator is a template of its own with **three** numbers. The middle one, `N`, stands in both types. So it only fits if they agree.',
      shows: '7 16',
      calls: [['(Matrix<1, 1>{{3}} * Matrix<1, 2>{{4, 5}}).at(0, 1)', 15], ['[]<class A, class B>(A a, B b) { return requires { a * b; }; }(Matrix<2, 3>{}, Matrix<2, 3>{})', false]],
    }),
  ],
  questions: [
    mc('When is a `constexpr` variable worked out?', ['While compiling', 'At the first use', 'At the end', 'When you ask'], 0, 'The finished value stands in the program.'),
    mc('What is the difference between `const` and `constexpr` for a variable?', ['A const may only be known while the program runs', 'There is none', 'const can be changed', 'constexpr is only for texts'], 0, '`const int n = read_number();` is fine.', fnFails('constant expression', '', 'int n = 0;\nstd::cin >> n;\nconstexpr int m = n;')),
    mc('What does `static_assert(square(5) == 25)` do if it is true?', ['Nothing', 'It shows true', 'It stops the program', 'It returns 25'], 0, 'A check that costs nothing.', fnGives('ok', `${SQUARE}\nstatic_assert(square(5) == 25);`, 'std::cout << "ok";')),
    mc('And if it is false?', ['The program isn\'t compiled', 'The program stops there', 'A warning', 'It is set to true'], 0, 'With your text as the message.', fnFails('static assertion failed', `${SQUARE}\nstatic_assert(square(5) == 24);`, 'std::cout << "ok";')),
    mc('Can a `constexpr` function also be called with input from the user?', ['Yes, then it runs like any other', 'No', 'Only with 0', 'Only once'], 0, 'It **can** be worked out early, but it doesn\'t have to be.'),
    mc('What can a `constexpr` function not do?', ['Read input', 'A loop', 'An if', 'Have variables'], 0, 'While compiling, nobody is there to type.'),
    mc('Why may `case hash("start"):` be written?', ['The compiler knows the value, because hash is constexpr', 'Any function is allowed there', 'hash is a word of the language', 'It may not'], 0, 'After `case`, a fixed value must stand.'),
    mc('What happens with a `throw` while the compiler works out a constant?', ['It becomes an error while compiling', 'It is ignored', 'The program stops later', 'The constant is 0'], 0, 'So a wrong constant never gets into the program.', fnFails('constant expression', 'constexpr int f(int n) { if (n < 0) throw 1; return n; }\nconstexpr int A = f(-1);', 'std::cout << A;')),
    qShort('Which word stands before a function that the compiler may already call?', 'constexpr', '`constexpr int square(int n)`'),
  ],
})
