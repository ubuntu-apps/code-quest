// Templates, exceptions and bigger programs: Classes with an open type. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const BOX = cpp`template <class T>
class Box {
public:
    explicit Box(const T& content) : content_(content) {}

    const T& look() const { return content_; }
    void put(const T& content) { content_ = content; }

private:
    T content_;
};`
export default makeTopic({
  id: 'template_classes',
  title: 'Classes with an open type',
  paragraphs: [
    'What works for functions works for classes. A box can hold a number, a text or a cat:',
    fnExample(BOX, cpp`Box<int> number(5);
Box<std::string> word("tea");
number.put(7);
std::cout << number.look() << " " << word.look() << "\n";`, ['string']),
    'In the class, `T` is a type like any other. From outside, the type stands in angle brackets: `Box<int>`. `Box<int>` and `Box<std::string>` are two different classes that have nothing to do with each other.',
    'If the constructor gives the type away, you may leave it out: `Box number(5);` is a `Box<int>`. But `Box word("tea");` wouldn\'t hold a `std::string`. If you write the type, everybody can see it.',
    'A template can also have a **number** as a parameter. `std::array<int, 3>` is an example, and here is one of your own:',
    fnExample(cpp`template <class T, int Size>
struct Row {
    T values[Size] = {};
    int size() const { return Size; }
};`, cpp`Row<double, 4> r;
r.values[2] = 1.5;
std::cout << r.size() << " " << r.values[2] << " " << r.values[3] << "\n";`),
    'Templates stand completely in the header, with all bodies. The compiler needs the whole pattern at the place where it makes a class from it.',
  ],
  sandboxCode: fnProgram(cpp`template <class A, class B>
struct Pair {
    A first;
    B second;
};

template <class A, class B>
void show(const Pair<A, B>& p) {
    std::cout << p.first << " | " << p.second << "\n";
}`, cpp`show(Pair<std::string, int>{"Ann", 9});
show(Pair<int, double>{1, 2.5});`, ['string']),
  sandboxSnippets: [
    snippet('Two different classes', fnProgram(BOX, cpp`// Shows an error: a Box<double> is not a Box<int>.
Box<int> a(5);
Box<double> b(2.5);
a = b;`)),
    snippet('A box in a box', fnProgram(BOX, cpp`Box<Box<int>> b(Box<int>(42));
std::cout << b.look().look() << "\n";`)),
  ],
  readMore: CPPREF('language/class_template', 'cppreference: class templates'),
  challenges: [
    fnTask('easy', 'A pair of any kind', {
      prompt: 'Write a struct template `Both` with two members of the same type, `left` and `right`, and a function `swapped()`, which returns a new one with the two swapped.',
      headers: ['string'],
      write: cpp`template <class T>
struct Both {
    T left, right;

    Both swapped() const { return {right, left}; }
};`,
      main: cpp`Both<int> b = {1, 2};
Both<std::string> s = Both<std::string>{"a", "b"}.swapped();
std::cout << b.swapped().left << " " << s.left << s.right << "\n";`,
      hint: 'Inside the class, `Both` is enough as a type, without `<T>`.',
      shows: '2 ba',
      calls: [["Both<char>{'x', 'y'}.swapped().right", "'x'"]],
    }),
    fnTask('easy', 'How many so far?', {
      prompt: 'Write a class template `Average` with `add(value)` and `get()`, which returns the average of all values as a `double`, or 0 if there are none. It should work with `int` and `double`.',
      write: cpp`template <class T>
class Average {
public:
    void add(const T& value) {
        sum_ += value;
        count_++;
    }

    double get() const {
        return count_ == 0 ? 0 : static_cast<double>(sum_) / count_;
    }

private:
    T sum_ = {};
    int count_ = 0;
};`,
      main: cpp`Average<int> a;
a.add(1);
a.add(2);
Average<double> b;
b.add(0.5);
std::cout << a.get() << " " << b.get() << " " << Average<int>().get() << "\n";`,
      hint: '`T sum_ = {};` begins with 0 for numbers. Divide as `double`.',
      shows: '1.5 0.5 0',
      typedOk: true,
    }),
    fnTask('easy', 'A number as a parameter', {
      prompt: 'Write a struct template `Dice` with the number of sides as a parameter: `Dice<6>`. `sides()` returns this number, and `is_possible(n)` whether `n` can be thrown, that is, from 1 up to it.',
      write: cpp`template <int Sides>
struct Dice {
    int sides() const { return Sides; }
    bool is_possible(int n) const { return n >= 1 && n <= Sides; }
};`,
      main: cpp`Dice<6> normal;
Dice<20> large;
std::cout << normal.sides() << " " << large.sides() << " " << std::boolalpha << normal.is_possible(7) << large.is_possible(7) << "\n";`,
      hint: '`template <int Sides>`, and then `Sides` is a constant.',
      shows: '6 20 falsetrue',
      calls: [['Dice<6>().is_possible(0)', false], ['Dice<2>().is_possible(2)', true]],
    }),
    fnTask('medium', 'A stack for all', {
      prompt: 'Write a class template `Stack` with `push(value)`, `pop()`, which removes the top one and returns it, or nothing if it is empty (`std::optional<T>`), and `size()`.',
      headers: ['memory', 'optional', 'string', 'utility', 'vector'],
      write: cpp`template <class T>
class Stack {
public:
    void push(T value) { values_.push_back(std::move(value)); }

    std::optional<T> pop() {
        if (values_.empty()) {
            return std::nullopt;
        }
        std::optional<T> top = std::move(values_.back());
        values_.pop_back();
        return top;
    }

    int size() const { return static_cast<int>(values_.size()); }

private:
    std::vector<T> values_;
};`,
      main: cpp`Stack<std::string> s;
s.push("a");
s.push("b");
std::cout << s.pop().value() << s.pop().value() << " " << std::boolalpha << s.pop().has_value() << "\n";`,
      hint: 'Use a `std::vector<T>` as a member. If you take the parameter by value and move it, even a `Stack<std::unique_ptr<int>>` works.',
      shows: 'ba false',
      tests: [after('Stack<std::unique_ptr<int>> s', 's.push(std::make_unique<int>(5))', '**s.pop() == 5 && s.size() == 0')],
    }),
    fnTask('medium', 'From A to B', {
      prompt: 'Write a class template `Range` with a lowest and a highest value of any type. `contains(x)` tells whether `x` lies in it (both ends belong to it), `clamp(x)` returns `x`, or the nearest end if it lies outside, and `overlaps(other)` tells whether two ranges have something in common.',
      headers: ['string'],
      write: cpp`template <class T>
class Range {
public:
    Range(const T& low, const T& high) : low_(low), high_(high) {}

    bool contains(const T& x) const { return !(x < low_) && !(high_ < x); }

    T clamp(const T& x) const { return x < low_ ? low_ : high_ < x ? high_ : x; }

    bool overlaps(const Range& other) const { return !(high_ < other.low_) && !(other.high_ < low_); }

private:
    T low_, high_;
};`,
      main: cpp`Range<int> r(1, 10);
std::cout << std::boolalpha << r.contains(10) << " " << r.clamp(99) << " " << r.overlaps(Range<int>(10, 20)) << " "
          << Range<std::string>("b", "d").contains("cat") << "\n";`,
      hint: 'Two ranges overlap if neither ends before the other begins.',
      shows: 'true 10 true true',
      calls: [['Range<double>(0, 1).clamp(-3)', 0], ['Range<int>(1, 2).overlaps(Range<int>(3, 4))', false], ['Range<int>(1, 9).overlaps(Range<int>(3, 4))', true]],
    }),
    fnTask('medium', 'The last few', {
      prompt: 'Write a class template `Recent`, with a type and a number as parameters: `Recent<std::string, 3>` keeps the last 3 values. `add(value)` puts one in, and if there are too many, the oldest goes. `all()` returns them as a vector, the oldest first.',
      headers: ['deque', 'string', 'vector'],
      write: cpp`template <class T, int Size>
class Recent {
public:
    void add(const T& value) {
        values_.push_back(value);
        if (static_cast<int>(values_.size()) > Size) {
            values_.pop_front();
        }
    }

    std::vector<T> all() const { return {values_.begin(), values_.end()}; }

private:
    std::deque<T> values_;
};`,
      main: cpp`Recent<std::string, 2> pages;
for (std::string p : {"home", "news", "shop"}) {
    pages.add(p);
}
for (const std::string& p : pages.all()) {
    std::cout << p << " ";
}
std::cout << "\n";`,
      hint: 'A `std::deque` can take away in front: `pop_front()`.',
      shows: 'news shop',
      tests: [after('Recent<int, 1> r', 'r.add(1); r.add(2)', 'r.all() == std::vector<int>({2})')],
    }),
    fnTask('hard', 'A grid', {
      prompt: 'Write a class template `Grid` with a constructor for width, height and the value for all cells. `at(x, y)` gives a reference to a cell (in a second version for `const`), and throws a `std::out_of_range` with any text if the place doesn\'t exist. `width()` and `height()` return the size, and `count(value)` tells how many cells have a value. Throwing is the topic of the stage after next: `throw std::out_of_range("no such cell");`.',
      headers: ['algorithm', 'stdexcept', 'vector'],
      write: cpp`template <class T>
class Grid {
public:
    Grid(int width, int height, const T& value) : width_(width), height_(height), cells_(width * height, value) {}

    T& at(int x, int y) { return cells_[place(x, y)]; }
    const T& at(int x, int y) const { return cells_[place(x, y)]; }

    int width() const { return width_; }
    int height() const { return height_; }

    int count(const T& value) const {
        return static_cast<int>(std::ranges::count(cells_, value));
    }

private:
    int place(int x, int y) const {
        if (x < 0 || x >= width_ || y < 0 || y >= height_) {
            throw std::out_of_range("no such cell");
        }
        return y * width_ + x;
    }

    int width_, height_;
    std::vector<T> cells_;
};`,
      main: cpp`Grid<char> g(4, 2, '.');
g.at(1, 0) = '#';
g.at(3, 1) = '#';
for (int y = 0; y < g.height(); y++) {
    for (int x = 0; x < g.width(); x++) {
        std::cout << g.at(x, y);
    }
    std::cout << "\n";
}
std::cout << g.count('.') << "\n";`,
      hint: 'One `std::vector<T>` with `width * height` cells is enough: the cell (x, y) stands at `y * width_ + x`. Work that out in one private function, which also checks.',
      shows: '.#..\n...#\n6',
      tests: [["g.at(4, 0) of a 4 x 2 grid throws", after('const Grid<int> g(4, 2, 0); bool thrown = false', 'try { (void)g.at(4, 0); } catch (const std::out_of_range&) { thrown = true; }', 'thrown')[1]], after('Grid<int> g(2, 3, 5)', 'g.at(1, 2)++', 'g.at(1, 2) == 6 && g.count(5) == 5')],
    }),
    fnTask('hard', 'Remember results', {
      prompt: 'Write a class template `Memo` with the types `Key` and `Value`. The constructor gets a function from `Key` to `Value`. `get(key)` returns its result, but calls the function only once for each key. `clear()` forgets everything.',
      headers: ['functional', 'map', 'string', 'utility'],
      write: cpp`template <class Key, class Value>
class Memo {
public:
    explicit Memo(std::function<Value(const Key&)> f) : f_(std::move(f)) {}

    const Value& get(const Key& key) {
        auto it = known_.find(key);
        if (it == known_.end()) {
            it = known_.insert({key, f_(key)}).first;
        }
        return it->second;
    }

    void clear() { known_.clear(); }

private:
    std::function<Value(const Key&)> f_;
    std::map<Key, Value> known_;
};`,
      main: cpp`int calls = 0;
Memo<int, int> square([&calls](int n) { calls++; return n * n; });
std::cout << square.get(9) << " " << square.get(9) << " " << square.get(2) << " " << calls << "\n";`,
      hint: 'The members are a `std::function<Value(const Key&)>` and a `std::map<Key, Value>`.',
      shows: '81 81 4 2',
      tests: [after('int calls = 0; Memo<std::string, std::size_t> m([&calls](const std::string& s) { calls++; return s.size(); })', 'm.get("abc"); m.clear(); m.get("abc")', 'calls == 2 && m.get("abc") == 3')],
    }),
    fnTask('expert', 'The largest on top', {
      prompt: 'Write a class template `Heap`, a queue in which the largest value always has its turn. `push(value)` and `pop()` (returns and removes the largest) take only about as many steps as the number of values can be halved. Idea: a tree in a vector, in which the children of place `i` stand at `2 * i + 1` and `2 * i + 2`, and no child is larger than its parent. `pop` is only called if there is something. `empty()` tells whether there is. Don\'t use `std::priority_queue` or the heap functions of the library.',
      headers: ['string', 'utility', 'vector'],
      write: cpp`template <class T>
class Heap {
public:
    bool empty() const { return values_.empty(); }

    void push(const T& value) {
        values_.push_back(value);
        std::size_t i = values_.size() - 1;
        while (i > 0 && values_[(i - 1) / 2] < values_[i]) {
            std::swap(values_[i], values_[(i - 1) / 2]);
            i = (i - 1) / 2;
        }
    }

    T pop() {
        T top = values_[0];
        values_[0] = values_.back();
        values_.pop_back();
        std::size_t i = 0;
        while (true) {
            std::size_t largest = i;
            for (std::size_t child : {2 * i + 1, 2 * i + 2}) {
                if (child < values_.size() && values_[largest] < values_[child]) {
                    largest = child;
                }
            }
            if (largest == i) {
                return top;
            }
            std::swap(values_[i], values_[largest]);
            i = largest;
        }
    }

private:
    std::vector<T> values_;
};`,
      main: cpp`Heap<int> h;
for (int n : {4, 9, 1, 7, 9, 3}) {
    h.push(n);
}
while (!h.empty()) {
    std::cout << h.pop() << " ";
}
std::cout << "\n";`,
      hint: '`push`: put it at the end, and swap it with its parent `(i - 1) / 2` as long as it is larger. `pop`: put the last one on top, and swap it with its larger child as long as that is larger.',
      shows: '9 9 7 4 3 1',
      tests: [
        ['50000 values come out in order', after('Heap<int> h; for (int i = 0; i < 50000; i++) h.push(i * 7919 % 50021)', 'int last = 1000000; bool fine = true; while (!h.empty()) { int n = h.pop(); fine = fine && n <= last; last = n; }', 'fine')[1]],
        after('Heap<std::string> h', 'h.push("a"); h.push("c"); h.push("b")', 'h.pop() == "c" && h.pop() == "b" && h.pop() == "a" && h.empty()'),
      ],
    }),
    fnTask('expert', 'Units that can\'t be mixed up', {
      prompt: 'A template can prevent mistakes without holding anything of its type. Write `Amount<Unit>` with a public `double value`. Two amounts of the same unit can be added and compared with `<`, and an amount can be multiplied by a `double` on the right. Metres plus seconds must **not** compile. `Metres` and `Seconds` are ready as labels. Then write `speed(way, time)`, which returns metres per second as a `double`.',
      above: cpp`struct Metres {};
struct Seconds {};`,
      headers: ['type_traits', 'utility'],
      write: cpp`template <class Unit>
struct Amount {
    double value = 0;

    Amount operator+(const Amount& other) const { return {value + other.value}; }
    bool operator<(const Amount& other) const { return value < other.value; }
    Amount operator*(double factor) const { return {value * factor}; }
};

double speed(const Amount<Metres>& way, const Amount<Seconds>& time) {
    return way.value / time.value;
}`,
      main: cpp`Amount<Metres> a{60}, b{40};
Amount<Seconds> t{10};
std::cout << (a + b).value << " " << (a * 0.5).value << " " << speed(a + b, t) << " " << std::boolalpha << (a < b) << "\n";`,
      hint: 'Inside the class, `Amount` means an amount of the same unit. That alone keeps the units apart.',
      shows: '100 30 10 false',
      calls: [['std::is_same_v<Amount<Metres>, Amount<Seconds>>', false], ['std::is_convertible_v<Amount<Metres>, Amount<Seconds>>', false], ['(Amount<Seconds>{1} + Amount<Seconds>{2}).value', 3]],
    }),
  ],
  questions: [
    mc('How do you make a box for a text from `template <class T> class Box`?', ['Box<std::string> b("tea");', 'Box b<std::string>;', 'std::string Box("tea");', 'Box.string b;'], 0, 'The type stands in angle brackets behind the name.'),
    mc('Are `Box<int>` and `Box<double>` the same class?', ['No, two different ones', 'Yes', 'Only if they hold the same', 'Yes, but with other names'], 0, 'You can\'t assign one to the other.', fnFails('no viable', BOX, 'Box<int> a(5);\nBox<double> b(2.5);\na = b;')),
    mc('What besides a type can be a parameter of a template?', ['A number', 'A file', 'A sentence', 'Nothing'], 0, 'Like the 3 in `std::array<int, 3>`.'),
    mc('Where do the bodies of a class template belong?', ['In the header', 'In a .cpp file', 'In main.cpp', 'Nowhere'], 0, 'The compiler needs the whole pattern.'),
    mc('What does `T sum_ = {};` give for T = int?', ['0', 'A random number', 'An error', '1'], 0, 'And an empty text for `std::string`.', fnGives('0', 'template <class T> struct A { T sum = {}; };', 'std::cout << A<int>().sum;')),
    mc('What does `Box<Box<int>>` hold?', ['A box that holds an int', 'Two ints', 'Nothing', 'An int'], 0, 'Templates can be nested.', fnGives('42', BOX, 'Box<Box<int>> b(Box<int>(42));\nstd::cout << b.look().look();')),
    mc('Which class of the library is a template with two types?', ['std::map', 'std::string', 'std::vector', 'std::ostringstream'], 0, 'One for the key and one for the value.'),
    mc('What is the use of `Amount<Metres>` if nothing of Metres is stored?', ['The compiler prevents that units are mixed up', 'It is faster', 'It saves memory', 'None'], 0, 'A mistake is found before the program runs.'),
    qShort('A `template <class T> class Stack`: write the type of a stack for `int`.', 'Stack<int>', 'The type comes in angle brackets.'),
  ],
})
