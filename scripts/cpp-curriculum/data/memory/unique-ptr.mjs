// Memory and smart pointers: One owner. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, cpp, CPPREF, exampleWith, fails, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, programWith, qShort, snippet } from '../_builders.mjs'

const M = ['memory']
const MS = ['memory', 'string']
export default makeTopic({
  id: 'unique_pointers',
  title: 'One owner',
  paragraphs: [
    'Sometimes an object must live longer than the block in which it was made, or you only know while the program runs whether you need it. Then it goes on the **heap**, a large part of the memory from which you can get pieces at any time.',
    'But every piece must be given back, exactly once. In old programs people did that by hand, with `new` and `delete`, and it is easy to forget one, or to do it twice. Modern C++ has **smart pointers** for it. A `std::unique_ptr` **owns** its object, and gives it back by itself in its destructor:',
    exampleWith(['memory'], cpp`std::unique_ptr<int> p = std::make_unique<int>(42);
*p += 1;
std::cout << *p << "\n";`),
    '`std::make_unique<int>(42)` makes an `int` with the value 42 on the heap. For classes, the arguments go to the constructor. You use it with `*` and `->`, as with every pointer.',
    'It is called *unique* because there is only **one** owner. You can\'t copy it. An empty one is `nullptr`, and you ask with `if (p)`. `p.reset()` gives the object back at once.',
    fnExample(cpp`struct Dog {
    std::string name;

    explicit Dog(const std::string& n) : name(n) {}
    ~Dog() { std::cout << name << " runs home\n"; }
};`, cpp`auto rex = std::make_unique<Dog>("Rex");
std::cout << rex->name << " is here\n";
rex.reset();
std::cout << std::boolalpha << (rex == nullptr) << "\n";`, MS),
    'Functions that only want to **use** the object take a reference, `const Dog&`, or an ordinary pointer, which you get from `rex.get()`. Such a pointer doesn\'t own anything, and must never outlive the owner.',
    'The rule for all of this quest: **never write `new` and `delete` yourself.** CodeQuest checks that no memory is left over, but your own computer doesn\'t.',
  ],
  sandboxCode: fnProgram(cpp`struct Robot {
    std::string name;
    int energy = 100;

    explicit Robot(const std::string& n) : name(n) {}
    ~Robot() { std::cout << name << " is taken apart\n"; }
};

void work(Robot& r) {
    r.energy -= 30;
}`, cpp`auto r = std::make_unique<Robot>("R2");
work(*r);
std::cout << r->name << " has " << r->energy << "\n";
r = std::make_unique<Robot>("C3");
std::cout << "end\n";`, MS),
  sandboxSnippets: [
    snippet('No copies', programWith(M, cpp`// Shows an error: a unique_ptr can't be copied.
auto a = std::make_unique<int>(5);
auto b = a;
std::cout << *b << "\n";`)),
    snippet('By hand, and forgotten', programWith([], cpp`// Shows an error: nobody gives the memory back.
int* p = new int(5);
std::cout << *p << "\n";`)),
  ],
  readMore: CPPREF('memory/unique_ptr', 'cppreference: std::unique_ptr'),
  challenges: [
    inMain('easy', 'On the heap', {
      prompt: 'Make a `std::unique_ptr<int>` named `score` with the value 10, double the value, and show it.',
      headers: M,
      add: cpp`auto score = std::make_unique<int>(10);
*score *= 2;
std::cout << *score << "\n";`,
      hint: '`auto score = std::make_unique<int>(10);`. The value is `*score`.',
      shows: '20',
      tests: [['Uses make_unique', matches('make_unique\\s*<\\s*int')]],
      typedOk: true,
    }),
    inMain('easy', 'Never by hand', {
      prompt: 'Here the memory is never given back, and CodeQuest complains. Use `std::make_unique` instead of `new`.',
      headers: MS,
      starter: cpp`std::string* name = new std::string("Ann");
std::cout << *name << " " << name->size() << "\n";`,
      answer: cpp`auto name = std::make_unique<std::string>("Ann");
std::cout << *name << " " << name->size() << "\n";`,
      hint: '`auto name = std::make_unique<std::string>("Ann");`. The second line stays.',
      shows: 'Ann 3',
      again: { swap: [['"Ann"', '"Robert"']], shows: 'Robert 6' },
      tests: [['Without new', avoids('new ')]],
    }),
    inMain('easy', 'Is there one?', {
      prompt: 'Read a number. If it is positive, make a `std::unique_ptr<int>` with it. After that, show the value, or `empty` if there is nothing. The `if` at the end asks the pointer, not the number.',
      headers: M,
      starter: cpp`int n = 0;
std::cin >> n;
std::unique_ptr<int> p;
`,
      answer: cpp`int n = 0;
std::cin >> n;
std::unique_ptr<int> p;
if (n > 0) {
    p = std::make_unique<int>(n);
}
if (p) {
    std::cout << *p << "\n";
} else {
    std::cout << "empty\n";
}`,
      hint: 'A new `std::unique_ptr` is empty. Fill it with `p = std::make_unique<int>(n);`.',
      input: '5\n',
      shows: '5',
      again: { input: '-1\n', shows: 'empty' },
    }),
    fnTask('medium', 'Only to look at', {
      prompt: 'Write `describe`, which takes a `Pet` by constant reference and shows `Rex, 4`. In `main`, the pet lies in a `std::unique_ptr`. Hand over the object, not the pointer.',
      headers: MS,
      above: cpp`struct Pet {
    std::string name;
    int age = 0;
};`,
      write: cpp`void describe(const Pet& p) {
    std::cout << p.name << ", " << p.age << "\n";
}`,
      main: cpp`auto rex = std::make_unique<Pet>("Rex", 4);
describe(*rex);`,
      hint: '`*rex` is the object itself.',
      shows: 'Rex, 4',
      again: { swap: [['"Rex", 4', '"Bo", 1']], shows: 'Bo, 1' },
    }),
    fnTask('medium', 'Made when needed', {
      prompt: 'Loading a map takes long, so it should happen only when somebody looks at it. Write a class `Level` with `map()`, which makes the `Map` at the first call, and returns a reference to it. Every later call returns the same one. `is_loaded()` tells whether there is one.',
      headers: M,
      above: cpp`struct Map {
    static inline int loaded = 0;
    int size = 50;

    Map() { loaded++; }
};`,
      write: cpp`class Level {
public:
    Map& map() {
        if (!map_) {
            map_ = std::make_unique<Map>();
        }
        return *map_;
    }

    bool is_loaded() const {
        return map_ != nullptr;
    }

private:
    std::unique_ptr<Map> map_;
};`,
      main: cpp`Level level;
std::cout << std::boolalpha << level.is_loaded() << " ";
level.map().size = 80;
std::cout << level.map().size << " " << Map::loaded << "\n";`,
      hint: 'A private `std::unique_ptr<Map> map_;` is empty at first. `map()` fills it if needed, and returns `*map_`.',
      shows: 'false 80 1',
      tests: [after('int before = Map::loaded', '{ Level a; (void)a.is_loaded(); }', 'Map::loaded == before')],
    }),
    fnTask('medium', 'A factory', {
      prompt: 'Write `make_shape`, which returns a `std::unique_ptr<Shape>`: for `"square"` one with 4 corners, for `"triangle"` with 3, and an empty one for everything else. You may return a `unique_ptr` from a function.',
      headers: MS,
      above: cpp`struct Shape {
    std::string name;
    int corners = 0;
};`,
      write: cpp`std::unique_ptr<Shape> make_shape(const std::string& name) {
    if (name == "square") {
        return std::make_unique<Shape>(name, 4);
    }
    if (name == "triangle") {
        return std::make_unique<Shape>(name, 3);
    }
    return nullptr;
}`,
      main: cpp`auto s = make_shape("triangle");
std::cout << s->corners << " " << std::boolalpha << (make_shape("cloud") == nullptr) << "\n";`,
      hint: '`return std::make_unique<Shape>(name, 4);`, and at the end `return nullptr;`.',
      shows: '3 true',
      calls: [['make_shape("square")->corners', 4], ['make_shape("square")->name', '"square"'], ['make_shape("") == nullptr', true]],
    }),
    fnTask('hard', 'A slot for one tool', {
      prompt: 'Write a class `Hand` that holds at most one `Tool`. `take(name)` makes a new one, and the old one is thrown away. `drop()` empties the hand. `holding()` returns the name, or an empty text.',
      headers: MS,
      above: cpp`struct Tool {
    std::string name;

    explicit Tool(const std::string& n) : name(n) {}
    ~Tool() { std::cout << "[" << name << " gone]"; }
};`,
      write: cpp`class Hand {
public:
    void take(const std::string& name) {
        tool_ = std::make_unique<Tool>(name);
    }

    void drop() {
        tool_.reset();
    }

    std::string holding() const {
        return tool_ ? tool_->name : "";
    }

private:
    std::unique_ptr<Tool> tool_;
};`,
      main: cpp`Hand h;
h.take("hammer");
h.take("saw");
std::cout << " " << h.holding() << " ";
h.drop();
std::cout << " " << h.holding() << ".\n";`,
      hint: 'A new value for the `unique_ptr` gives back the old object by itself. `reset()` empties it.',
      shows: '[hammer gone] saw [saw gone] .',
      calls: [['Hand{}.holding()', '""']],
    }),
    fnTask('hard', 'A box for many', {
      prompt: '`std::make_unique<int[]>(n)` makes `n` numbers, all 0, whose count you only know while the program runs. You use them with `[i]`. Write a class `Row` with a constructor for the size, with `set(i, value)`, `get(i)`, and `size()`. A wrong index does nothing in `set`, and gives 0 in `get`.',
      headers: M,
      write: cpp`class Row {
public:
    explicit Row(int size) : size_(size), values_(std::make_unique<int[]>(size)) {}

    void set(int i, int value) {
        if (i >= 0 && i < size_) {
            values_[i] = value;
        }
    }

    int get(int i) const {
        return i >= 0 && i < size_ ? values_[i] : 0;
    }

    int size() const {
        return size_;
    }

private:
    int size_;
    std::unique_ptr<int[]> values_;
};`,
      main: cpp`Row r(3);
r.set(1, 7);
r.set(3, 9);
std::cout << r.get(0) << " " << r.get(1) << " " << r.get(3) << " " << r.size() << "\n";`,
      hint: 'The member is a `std::unique_ptr<int[]> values_;`. It doesn\'t know its size, so keep that too.',
      shows: '0 7 0 3',
      tests: [after('Row r(2)', 'r.set(-1, 5); r.set(1, 6)', 'r.get(-1) == 0 && r.get(1) == 6 && r.get(0) == 0')],
    }),
    fnTask('expert', 'A stack from single parts', {
      prompt: 'Write a class `Pile` for whole numbers, without a vector. Each `Node` holds a value and owns the one below. `push(n)`, `pop()`, which removes the top one and returns its value, or 0 if there is none, and `size()`. To move the ownership on, use `std::move(top_)`: after it, `top_` is empty.',
      headers: ['memory', 'utility'],
      write: cpp`class Pile {
public:
    void push(int n) {
        auto node = std::make_unique<Node>();
        node->value = n;
        node->below = std::move(top_);
        top_ = std::move(node);
        size_++;
    }

    int pop() {
        if (!top_) {
            return 0;
        }
        int value = top_->value;
        top_ = std::move(top_->below);
        size_--;
        return value;
    }

    int size() const {
        return size_;
    }

private:
    struct Node {
        int value = 0;
        std::unique_ptr<Node> below;
    };

    std::unique_ptr<Node> top_;
    int size_ = 0;
};`,
      main: cpp`Pile p;
p.push(1);
p.push(2);
p.push(3);
int a = p.pop(), b = p.pop();
std::cout << a << " " << b << " " << p.size() << "\n";`,
      hint: 'A new node gets the old top below it: `node->below = std::move(top_);`. When you remove, the one below becomes the top.',
      shows: '3 2 1',
      tests: [after('Pile p', 'p.pop(); p.push(5)', 'p.pop() == 5 && p.pop() == 0 && p.size() == 0')],
    }),
    fnTask('expert', 'What is hidden inside', {
      prompt: 'Write a class `Box` that holds a text, and perhaps another box: `Box(text)`, `put_in(text)`, which puts a new box into the innermost one, and `show()`, which returns, for example, `red(blue(green))`.',
      headers: MS,
      write: cpp`class Box {
public:
    explicit Box(const std::string& text) : text_(text) {}

    void put_in(const std::string& text) {
        if (inner_) {
            inner_->put_in(text);
        } else {
            inner_ = std::make_unique<Box>(text);
        }
    }

    std::string show() const {
        return inner_ ? text_ + "(" + inner_->show() + ")" : text_;
    }

private:
    std::string text_;
    std::unique_ptr<Box> inner_;
};`,
      main: cpp`Box b("red");
b.put_in("blue");
b.put_in("green");
std::cout << b.show() << "\n";`,
      hint: 'Both functions call themselves for the box inside. A class can\'t contain itself, but it can hold a `std::unique_ptr` to one of its own kind.',
      shows: 'red(blue(green))',
      calls: [['Box("a").show()', '"a"']],
    }),
  ],
  questions: [
    mc('What does a `std::unique_ptr` do in its destructor?', ['It gives its object back', 'It copies the object', 'Nothing', 'It shows the object'], 0, 'So no memory is left over.', fnGives('ab', 'struct D { ~D() { std::cout << "b"; } };', '{ auto p = std::make_unique<D>(); std::cout << "a"; }', M)),
    mc('How do you make one with the value 5?', ['std::make_unique<int>(5)', 'std::unique_ptr<int> = 5', 'new unique(5)', 'std::make_int(5)'], 0, 'With `auto p = ...` in front.'),
    mc('Why can\'t it be copied?', ['There must be only one owner', 'It is too large', 'The heap is full', 'You can copy it'], 0, 'Otherwise the object would be given back twice.', fails('deleted', 'auto a = std::make_unique<int>(5);\nauto b = a;\nstd::cout << *b;', M)),
    mc('What is the heap?', ['A part of the memory from which you can get pieces at any time', 'A sorted list', 'The memory of a function', 'The hard disk'], 0, 'Every piece must be given back once.'),
    mc('What does `p.reset()` do?', ['It gives the object back at once, and p is empty', 'It sets the value to 0', 'It makes a new object', 'It copies p'], 0, 'After that, `p == nullptr`.', gives('1', 'auto p = std::make_unique<int>(5);\np.reset();\nstd::cout << (p == nullptr);', M)),
    mc('A function should only read the object. What does it take?', ['const Dog&', 'std::unique_ptr<Dog>', 'Dog**', 'new Dog'], 0, 'It doesn\'t need to know who owns the dog.'),
    mc('What is wrong with `int* p = new int(5);` at the end of the program?', ['Nobody gives the memory back', 'Nothing', 'p is a copy', '5 is too small'], 0, 'With `std::make_unique` that can\'t happen.', fnFails('leak', '', 'int* p = new int(5);\nstd::cout << *p;')),
    mc('What is `p.get()`?', ['An ordinary pointer that doesn\'t own anything', 'A copy of the object', 'The value', 'The next object'], 0, 'It must not outlive the owner.'),
    qShort('Which header has `std::unique_ptr`? Write it without the brackets.', 'memory', '`#include <memory>`'),
  ],
})
