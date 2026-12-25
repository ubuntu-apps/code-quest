// Templates, exceptions and bigger programs: What a type must be able to do. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const NUMBER = cpp`template <class T>
concept Number = std::integral<T> || std::floating_point<T>;`
const HAS_AREA = cpp`template <class T>
concept HasArea = requires(const T& t) {
    t.area();
};`
export default makeTopic({
  id: 'concepts',
  title: 'What a type must be able to do',
  paragraphs: [
    'A template takes any type, and if one doesn\'t fit, you get a long error message from deep inside. It is better to say at the top what you need. That is what a **concept** does:',
    fnExample(cpp`template <std::integral T>
bool is_even(T n) {
    return n % 2 == 0;
}`, cpp`std::cout << std::boolalpha << is_even(4) << " " << is_even(7L) << "\n";`, ['concepts']),
    '`std::integral` stands in place of `class`, and allows only whole numbers. With `is_even(2.5)`, the compiler says right at the call: *constraints not satisfied*.',
    'In the header `<concepts>`, many are ready: `std::integral`, `std::floating_point`, `std::same_as<int>`, `std::convertible_to<double>`, `std::totally_ordered` (can do `<` and `==`), and `std::invocable<int>` (can be called with an `int`).',
    'You can write your own. Either from others, with `&&` and `||`, or with `requires`: in it stand expressions that must compile.',
    fnExample(`${NUMBER}\n\n${HAS_AREA}\n\n${cpp`struct Square {
    double side = 0;
    double area() const { return side * side; }
};

void report(const HasArea auto& shape) {
    std::cout << "area " << shape.area() << "\n";
}`}`, 'report(Square{3});\nstd::cout << std::boolalpha << Number<int> << " " << HasArea<int> << "\\n";', ['concepts']),
    'A concept is a question to a type that is answered with `true` or `false`. This is like an interface, but without a base class: `Square` knows nothing of `HasArea`, and it is all settled before the program runs.',
  ],
  sandboxCode: fnProgram(`${NUMBER}\n\n${cpp`template <Number T>
T square(T x) {
    return x * x;
}

void describe(const Number auto& x) {
    std::cout << x << " is a number\n";
}

void describe(const auto& x) {
    std::cout << x << " is something else\n";
}`}`, 'std::cout << square(5) << " " << square(1.5) << "\\n";\ndescribe(42);\ndescribe("tea");', ['concepts']),
  sandboxSnippets: [
    snippet('Not allowed', fnProgram(cpp`template <std::integral T>
bool is_even(T n) {
    return n % 2 == 0;
}`, cpp`// Shows an error: 2.5 isn't a whole number.
std::cout << is_even(2.5) << "\n";`, ['concepts'])),
    snippet('Ask in the program', fnProgram(cpp`template <class T>
void what(const T&) {
    if constexpr (std::integral<T>) {
        std::cout << "whole number\n";
    } else if constexpr (std::floating_point<T>) {
        std::cout << "decimal number\n";
    } else {
        std::cout << "no number\n";
    }
}`, 'what(1);\nwhat(1.5);\nwhat("one");', ['concepts'])),
  ],
  readMore: CPPREF('language/constraints', 'cppreference: constraints and concepts'),
  challenges: [
    fnTask('easy', 'Only whole numbers', {
      prompt: 'Write a template `digit_sum`, which adds up the digits of a whole number of any whole type (0 or more). Other types aren\'t allowed: use `std::integral`.',
      headers: ['concepts'],
      write: cpp`template <std::integral T>
int digit_sum(T n) {
    int sum = 0;
    while (n > 0) {
        sum += static_cast<int>(n % 10);
        n /= 10;
    }
    return sum;
}`,
      main: 'std::cout << digit_sum(1234) << " " << digit_sum(99999999999LL) << "\\n";',
      hint: '`template <std::integral T>`. The loop takes away the last digit each time.',
      shows: '10 99',
      calls: [['digit_sum(0)', 0]],
      tests: [['Uses std::integral', matches('std::integral')]],
    }),
    fnTask('easy', 'Your first concept', {
      prompt: 'Write a concept `Number`, which allows whole numbers and decimal numbers, and with it a template `half`, which returns half of a number as a `double`.',
      headers: ['concepts', 'string'],
      write: cpp`template <class T>
concept Number = std::integral<T> || std::floating_point<T>;

template <Number T>
double half(T x) {
    return x / 2.0;
}`,
      main: 'std::cout << half(5) << " " << half(1.5) << " " << std::boolalpha << Number<std::string> << "\\n";',
      hint: '`concept Number = std::integral<T> || std::floating_point<T>;`, with `template <class T>` above it.',
      shows: '2.5 0.75 false',
      calls: [['Number<long>', true], ['Number<float>', true], ['Number<int*>', false]],
    }),
    fnTask('easy', 'Can it speak?', {
      prompt: 'Write a concept `CanSpeak`, which is true for types with a function `speak()`. Use `requires`.',
      headers: ['string'],
      above: cpp`struct Dog {
    std::string speak() const { return "woof"; }
};

struct Stone {};`,
      write: cpp`template <class T>
concept CanSpeak = requires(const T& t) {
    t.speak();
};`,
      main: 'std::cout << std::boolalpha << CanSpeak<Dog> << " " << CanSpeak<Stone> << " " << CanSpeak<int> << "\\n";',
      hint: '`requires(const T& t) { t.speak(); };`',
      shows: 'true false false',
      typedOk: true,
    }),
    fnTask('medium', 'Two versions', {
      prompt: 'Write `to_text` twice: for numbers it returns `std::to_string(x)`, and for everything that can be converted into a `std::string` the text in quotation marks: `"tea"`. Use the concepts `std::integral` and `std::convertible_to<std::string>`.',
      headers: ['concepts', 'string'],
      write: cpp`template <std::integral T>
std::string to_text(T x) {
    return std::to_string(x);
}

std::string to_text(const std::convertible_to<std::string> auto& x) {
    return "\"" + std::string(x) + "\"";
}`,
      main: 'std::cout << to_text(42) << " " << to_text("tea") << " " << to_text(std::string("milk")) << "\\n";',
      hint: 'The compiler chooses the version whose concept fits. A quotation mark in a text is written `\\"`.',
      shows: '42 "tea" "milk"',
      calls: [['to_text(-5)', '"-5"'], ['to_text(std::string())', '"\\"\\""']],
    }),
    fnTask('medium', 'Different ways, one name', {
      prompt: 'Write `size_of(x)` with `if constexpr`: for types with a function `size()`, it returns that size as an `int`, for whole numbers the number of digits (0 has one, and a minus sign doesn\'t count), and for all others 1. The concept `HasSize` is ready.',
      headers: ['concepts', 'string', 'vector'],
      above: cpp`template <class T>
concept HasSize = requires(const T& t) {
    t.size();
};`,
      write: cpp`template <class T>
int size_of(const T& x) {
    if constexpr (HasSize<T>) {
        return static_cast<int>(x.size());
    } else if constexpr (std::integral<T>) {
        int digits = 1;
        for (T rest = x / 10; rest != 0; rest /= 10) {
            digits++;
        }
        return digits;
    } else {
        return 1;
    }
}`,
      main: 'std::cout << size_of(std::string("tea")) << " " << size_of(1234) << " " << size_of(2.5) << "\\n";',
      hint: 'With `if constexpr`, only the branch that fits is compiled at all. With a normal `if`, `x.size()` would be an error for an `int`.',
      shows: '3 4 1',
      calls: [['size_of(0)', 1], ['size_of(-120)', 3], ['size_of(std::vector<int>{1, 2})', 2]],
    }),
    fnTask('medium', 'The total area', {
      prompt: 'Write a concept `Shape` for types with a function `area()` whose result can be converted to `double`: `{ t.area() } -> std::convertible_to<double>;`. Then write `total_area`, a template that takes a vector of such shapes.',
      headers: ['concepts', 'string', 'vector'],
      above: cpp`struct Square {
    int side = 0;
    int area() const { return side * side; }
};

struct Strange {
    std::string area() const { return "large"; }
};`,
      write: cpp`template <class T>
concept Shape = requires(const T& t) {
    { t.area() } -> std::convertible_to<double>;
};

template <Shape T>
double total_area(const std::vector<T>& shapes) {
    double sum = 0;
    for (const T& s : shapes) {
        sum += s.area();
    }
    return sum;
}`,
      main: 'std::cout << total_area(std::vector<Square>{{2}, {3}}) << " " << std::boolalpha << Shape<Square> << " " << Shape<Strange> << "\\n";',
      hint: 'The part `{ expression } -> concept;` stands inside `requires(const T& t) { ... }`.',
      shows: '13 true false',
      calls: [['total_area(std::vector<Square>{})', 0], ['Shape<int>', false]],
    }),
    fnTask('hard', 'Everything you can go through', {
      prompt: 'Write `sum_of`, which adds up the numbers of anything that you can go through with a `for` loop: a vector, a set, a deque. Use the concept `std::ranges::range` from `<ranges>`. An empty one gives 0. The type of the sum is that of the elements: `std::ranges::range_value_t<R>`.',
      headers: ['ranges', 'set', 'vector'],
      write: cpp`template <std::ranges::range R>
auto sum_of(const R& values) {
    std::ranges::range_value_t<R> sum = {};
    for (const auto& v : values) {
        sum += v;
    }
    return sum;
}`,
      main: 'std::cout << sum_of(std::vector<double>{0.5, 1.5, 0.25}) << " " << sum_of(std::set<int>{5, 5, 7}) << "\\n";',
      hint: '`template <std::ranges::range R>`, and the parameter is `const R& values`.',
      shows: '2.25 12',
      calls: [['sum_of(std::vector<int>{})', 0], ['std::ranges::range<int>', false]],
    }),
    fnTask('hard', 'What can be a key?', {
      prompt: 'Write a concept `Key`: a type that can be copied (`std::copyable`) and ordered (`std::totally_ordered`). With it, write a class template `SmallMap<K, V>`, which keeps pairs in a vector that is sorted by key: `set(key, value)` inserts or replaces, `get(key)` returns a `std::optional<V>`, and `keys()` a vector of all keys in order.',
      headers: ['algorithm', 'concepts', 'optional', 'string', 'utility', 'vector'],
      write: cpp`template <class T>
concept Key = std::copyable<T> && std::totally_ordered<T>;

template <Key K, class V>
class SmallMap {
public:
    void set(const K& key, const V& value) {
        std::size_t at = place(key);
        if (at < entries_.size() && entries_[at].first == key) {
            entries_[at].second = value;
        } else {
            entries_.insert(entries_.begin() + static_cast<int>(at), {key, value});
        }
    }

    std::optional<V> get(const K& key) const {
        std::size_t at = place(key);
        if (at < entries_.size() && entries_[at].first == key) {
            return entries_[at].second;
        }
        return std::nullopt;
    }

    std::vector<K> keys() const {
        std::vector<K> all;
        for (const auto& [key, value] : entries_) {
            all.push_back(key);
        }
        return all;
    }

private:
    // The first place whose key isn't smaller
    std::size_t place(const K& key) const {
        std::size_t at = 0;
        while (at < entries_.size() && entries_[at].first < key) {
            at++;
        }
        return at;
    }

    std::vector<std::pair<K, V>> entries_;
};`,
      main: cpp`SmallMap<std::string, int> ages;
ages.set("Kim", 7);
ages.set("Ann", 9);
ages.set("Kim", 8);
for (const std::string& name : ages.keys()) {
    std::cout << name << " " << ages.get(name).value() << "\n";
}`,
      hint: 'A private function that finds the first place whose key isn\'t smaller helps with both `set` and `get`.',
      shows: 'Ann 9\nKim 8',
      calls: [['Key<int>', true], ['Key<std::optional<std::string>>', true], ['Key<std::nullptr_t>', false], ['SmallMap<int, int>().get(1).has_value()', false]],
    }),
    fnTask('expert', 'Something to add up', {
      prompt: 'Write a concept `Addable` for types whose values can be added so that the same type comes out: `{ a + b } -> std::same_as<T>;`. With it, write `fold(values)`, which adds up a vector, and `power(x, n)`, which adds `x` to itself `n` times (n at least 1) with as few additions as possible: only about twice as many as `n` can be halved. `Counted` counts the additions.',
      headers: ['concepts', 'string', 'vector'],
      above: cpp`struct Counted {
    int n = 0;
    inline static int additions = 0;

    Counted operator+(const Counted& other) const {
        additions++;
        return {n + other.n};
    }
};`,
      write: cpp`template <class T>
concept Addable = requires(const T& a, const T& b) {
    { a + b } -> std::same_as<T>;
};

template <Addable T>
T fold(const std::vector<T>& values) {
    T sum = {};
    for (const T& v : values) {
        sum = sum + v;
    }
    return sum;
}

template <Addable T>
T power(const T& x, int n) {
    if (n == 1) {
        return x;
    }
    T half = power(x, n / 2);
    T both = half + half;
    return n % 2 == 0 ? both : both + x;
}`,
      main: cpp`std::cout << fold(std::vector<int>{1, 2, 3}) << " " << power(std::string("ab"), 3) << " ";
std::cout << power(Counted{1}, 1000).n << " " << std::boolalpha << (Counted::additions < 20) << "\n";`,
      hint: '1000 times x is twice 500 times x. For an odd number, one more x is added: `power(x, n / 2)` calls itself.',
      shows: '6 ababab 1000 true',
      calls: [['Addable<std::vector<int>>', false], ['Addable<double>', true], ['power(7, 1)', 7], ['power(3, 13)', 39]],
    }),
    fnTask('expert', 'Plug it together', {
      prompt: 'Write a concept `Sensor` for types with a `read()` that gives something convertible to `double`, and a `name()` that gives something convertible to `std::string`. Then write a class template `Station<S...>`, which takes any number of sensors: `Station station(Heat{}, Wind{});`. `report()` returns one text with `name=value;` for each sensor, with the values shown as `<<` shows them. Store the sensors in a `std::tuple<S...>`, and go through them with `std::apply`.',
      headers: ['concepts', 'sstream', 'string', 'tuple'],
      above: cpp`struct Heat {
    double read() const { return 21.5; }
    std::string name() const { return "heat"; }
};

struct Wind {
    int read() const { return 3; }
    const char* name() const { return "wind"; }
};`,
      write: cpp`template <class T>
concept Sensor = requires(const T& s) {
    { s.read() } -> std::convertible_to<double>;
    { s.name() } -> std::convertible_to<std::string>;
};

template <Sensor... S>
class Station {
public:
    explicit Station(const S&... sensors) : sensors_(sensors...) {}

    std::string report() const {
        std::ostringstream out;
        std::apply([&out](const auto&... s) { ((out << s.name() << "=" << s.read() << ";"), ...); }, sensors_);
        return out.str();
    }

private:
    std::tuple<S...> sensors_;
};`,
      main: 'Station station(Heat{}, Wind{});\nstd::cout << station.report() << " " << std::boolalpha << Sensor<Heat> << Sensor<int> << "\\n";',
      hint: '`std::apply(f, tuple)` calls `f` with all elements as parameters. So `f` is a lambda with `const auto&... s`, and `((out << s.name() << ...), ...)` repeats for each.',
      shows: 'heat=21.5;wind=3; truefalse',
      calls: [['Station(Wind{}).report()', '"wind=3;"'], ['Station(Wind{}, Wind{}, Heat{}).report()', '"wind=3;wind=3;heat=21.5;"']],
    }),
  ],
  questions: [
    mc('What is a concept?', ['A question to a type, answered with true or false', 'A base class', 'A plan on paper', 'A variable'], 0, 'It says what a template needs.'),
    mc('What does `template <std::integral T>` allow?', ['Only whole number types', 'All types', 'Only int', 'Only positive numbers'], 0, 'Also `long` and `char`.', fnGives('1', 'template <std::integral T> bool even(T n) { return n % 2 == 0; }', 'std::cout << even(4L);', ['concepts'])),
    mc('What is better with a concept?', ['The error stands at the call, and says what is missing', 'The program runs faster', 'All types are allowed', 'The code is shorter'], 0, 'Instead of deep inside the template.', fnFails('no matching function', 'template <std::integral T> bool even(T n) { return n % 2 == 0; }', 'std::cout << even(2.5);', ['concepts'])),
    mc('What stands in `requires(const T& t) { t.area(); }`?', ['An expression that must compile', 'A call that is carried out', 'A test at run time', 'A new function'], 0, 'Nothing of it runs.'),
    mc('Does a class have to derive from something to fit a concept?', ['No, it only has to be able to do it', 'Yes, from the concept', 'Yes, from std::concept', 'Only structs'], 0, 'That is the difference from an interface.'),
    mc('What does `if constexpr` do?', ['It compiles only the branch that fits', 'It is a faster loop', 'It asks the user', 'The same as if'], 0, 'So the other branch may contain what this type can\'t do.'),
    mc('What does `std::totally_ordered<T>` ask?', ['Whether T can do <, ==, and the like', 'Whether T is a number', 'Whether a vector is sorted', 'Whether T is a text'], 0, 'Numbers and texts both can.', fnGives('1', '', 'std::cout << std::totally_ordered<std::string>;', ['concepts', 'string'])),
    mc('What does `Number<int>` give, if Number is a concept?', ['true or false', 'A number', 'A type', '0'], 0, 'You can show it like any `bool`.'),
    qShort('Which word lists, in a concept, the expressions that must work?', 'requires', '`requires(const T& t) { t.speak(); }`'),
  ],
})
