// Inheritance and polymorphism: One of several. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const VS = ['string', 'variant']
const SHAPES = cpp`struct Circle {
    double radius = 0;
};

struct Rectangle {
    double width = 0, height = 0;
};

using Shape = std::variant<Circle, Rectangle>;`
const EITHER = cpp`template <class... Functions>
struct overloaded : Functions... {
    using Functions::operator()...;
};`
export default makeTopic({
  id: 'variants',
  title: 'One of several',
  paragraphs: [
    'A setting is a number **or** a text. An answer is a result **or** an error message. If you know all the possibilities in advance, there is a way without base classes: `std::variant`. It always holds exactly one value, of one of its types:',
    exampleWith(VS, cpp`std::variant<int, std::string> v = 42;
std::cout << std::get<int>(v) << "\n";
v = "hello";
std::cout << std::holds_alternative<int>(v) << " " << std::get<std::string>(v) << "\n";`),
    '`std::holds_alternative<int>(v)` asks which type it holds just now. `std::get<int>(v)` gives the value, and throws an error if it is another type. `std::get_if<int>(&v)` gives a pointer, or `nullptr`, just like `dynamic_cast`.',
    'Best of all is `std::visit`: it calls a function with the value, whatever type it has. With a small helper, you write one lambda for each type. If you forget one, the compiler tells you:',
    fnExample(`${EITHER}\n\n${SHAPES}\n\n${cpp`double area(const Shape& s) {
    return std::visit(overloaded{
        [](const Circle& c) { return 3.14 * c.radius * c.radius; },
        [](const Rectangle& r) { return r.width * r.height; },
    }, s);
}`}`, cpp`std::cout << area(Circle{10}) << " " << area(Rectangle{2, 3}) << "\n";`, ['variant']),
    'You don\'t have to understand the three lines of `overloaded`: they make one function out of several. In the challenges they are ready.',
    'When which? With a **variant**, new functions are easy, but a new type changes all of them. With **virtual functions**, new types are easy, but a new function changes all classes. A variant needs no pointers and no heap: a `std::vector<Shape>` simply holds the values.',
  ],
  sandboxCode: fnProgram(`${EITHER}\n\n${SHAPES}`, cpp`std::vector<Shape> all = {Circle{1}, Rectangle{2, 3}, Circle{2}};
for (const Shape& s : all) {
    std::visit(overloaded{
        [](const Circle& c) { std::cout << "circle " << c.radius << "\n"; },
        [](const Rectangle& r) { std::cout << "rectangle " << r.width << " x " << r.height << "\n"; },
    }, s);
}`, ['variant', 'vector']),
  sandboxSnippets: [
    snippet('The same for all types', programWith(VS, cpp`std::variant<int, double, std::string> v = 2.5;
std::visit([](const auto& value) { std::cout << value << "\n"; }, v);
v = "text";
std::visit([](const auto& value) { std::cout << value << "\n"; }, v);`)),
    snippet('The wrong type', programWith(VS, cpp`// Shows an error: v holds an int just now.
std::variant<int, std::string> v = 42;
std::cout << std::get<std::string>(v) << "\n";`)),
  ],
  readMore: CPPREF('utility/variant', 'cppreference: std::variant'),
  challenges: [
    inMain('easy', 'Number or text', {
      prompt: 'Read a word. If it begins with a digit, put it into `v` as a whole number (`std::stoi`), otherwise as a text. Then show `number 5` or `text tea`, depending on what `v` holds.',
      headers: VS,
      starter: cpp`std::variant<int, std::string> v;
std::string word;
std::cin >> word;
`,
      answer: cpp`std::variant<int, std::string> v;
std::string word;
std::cin >> word;
if (word[0] >= '0' && word[0] <= '9') {
    v = std::stoi(word);
} else {
    v = word;
}
if (std::holds_alternative<int>(v)) {
    std::cout << "number " << std::get<int>(v) << "\n";
} else {
    std::cout << "text " << std::get<std::string>(v) << "\n";
}`,
      hint: '`v = std::stoi(word);` or `v = word;`. Then ask with `std::holds_alternative<int>(v)`.',
      input: '5\n',
      shows: 'number 5',
      again: [{ input: 'tea\n', shows: 'text tea' }, { input: '007\n', shows: 'number 7' }],
    }),
    fnTask('easy', 'Add up the numbers', {
      prompt: 'Write `sum_numbers`, which adds up all numbers in a list of `Value`, and leaves out the texts. `std::get_if<int>(&v)` gives a pointer or `nullptr`.',
      headers: ['string', 'variant', 'vector'],
      above: 'using Value = std::variant<int, std::string>;',
      write: cpp`int sum_numbers(const std::vector<Value>& values) {
    int sum = 0;
    for (const Value& v : values) {
        if (const int* n = std::get_if<int>(&v)) {
            sum += *n;
        }
    }
    return sum;
}`,
      main: cpp`std::cout << sum_numbers({5, "tea", 7, "3"}) << "\n";`,
      hint: '`if (const int* n = std::get_if<int>(&v))`, and then `*n`.',
      shows: '12',
      calls: [['sum_numbers({})', 0], ['sum_numbers({"a"})', 0]],
    }),
    fnTask('easy', 'The perimeter', {
      prompt: 'Write `perimeter` with `std::visit`: for a circle 6.28 times the radius, for a rectangle twice the sum of both sides. `overloaded` is ready.',
      headers: ['variant'],
      above: `${EITHER}\n\n${SHAPES}`,
      write: cpp`double perimeter(const Shape& s) {
    return std::visit(overloaded{
        [](const Circle& c) { return 6.28 * c.radius; },
        [](const Rectangle& r) { return 2 * (r.width + r.height); },
    }, s);
}`,
      main: cpp`std::cout << perimeter(Circle{10}) << " " << perimeter(Rectangle{2, 3}) << "\n";`,
      hint: 'Like `area` in the lesson, with two other formulas.',
      shows: '62.8 10',
      calls: [['perimeter(Circle{0})', 0], ['perimeter(Rectangle{1, 1})', 4]],
    }),
    fnTask('medium', 'Result or error', {
      prompt: 'Write `divide`, which returns a `Result`: the quotient as `int`, or an `Error` with the text `division by zero`. Then `show` prints `= 5` or `! division by zero`.',
      headers: VS,
      above: `${EITHER}\n\n${cpp`struct Error {
    std::string text;
};

using Result = std::variant<int, Error>;`}`,
      write: cpp`Result divide(int a, int b) {
    if (b == 0) {
        return Error{"division by zero"};
    }
    return a / b;
}

void show(const Result& r) {
    std::visit(overloaded{
        [](int n) { std::cout << "= " << n << "\n"; },
        [](const Error& e) { std::cout << "! " << e.text << "\n"; },
    }, r);
}`,
      main: cpp`show(divide(20, 4));
show(divide(1, 0));`,
      hint: '`return Error{"division by zero"};`. A `std::optional` could only say **that** something is missing, and this one also says why.',
      shows: '= 5\n! division by zero',
      again: { swap: [['20, 4', '9, 3']], shows: '= 3\n! division by zero' },
    }),
    fnTask('medium', 'What happened?', {
      prompt: 'A window receives events: a `Click` at x and y, a `Key` with a character, or `Close`. Write `describe`, which returns `click 3,4`, `key a` or `close`.',
      headers: VS,
      above: `${EITHER}\n\n${cpp`struct Click {
    int x = 0, y = 0;
};

struct Key {
    char character = ' ';
};

struct Close {};

using Event = std::variant<Click, Key, Close>;`}`,
      write: cpp`std::string describe(const Event& e) {
    return std::visit(overloaded{
        [](const Click& c) { return "click " + std::to_string(c.x) + "," + std::to_string(c.y); },
        [](const Key& k) { return std::string("key ") + k.character; },
        [](const Close&) { return std::string("close"); },
    }, e);
}`,
      main: cpp`std::cout << describe(Click{3, 4}) << "\n" << describe(Key{'a'}) << "\n" << describe(Close{}) << "\n";`,
      hint: 'All three lambdas must return the same type, `std::string`. `"close"` alone is a text in quotes, so write `std::string("close")`.',
      shows: 'click 3,4\nkey a\nclose',
      calls: [['describe(Click{-1, 0})', '"click -1,0"']],
    }),
    fnTask('medium', 'Twice as large', {
      prompt: 'Write `grow`, which makes a shape larger by a factor. `std::visit` can also change the value, if the lambdas take references.',
      headers: ['variant'],
      above: `${EITHER}\n\n${SHAPES}`,
      write: cpp`void grow(Shape& s, double factor) {
    std::visit(overloaded{
        [factor](Circle& c) { c.radius *= factor; },
        [factor](Rectangle& r) {
            r.width *= factor;
            r.height *= factor;
        },
    }, s);
}`,
      main: cpp`Shape a = Circle{2}, b = Rectangle{1, 3};
grow(a, 2);
grow(b, 0.5);
std::cout << std::get<Circle>(a).radius << " " << std::get<Rectangle>(b).height << "\n";`,
      hint: 'The lambdas capture `factor`, and take `Circle& c` without `const`.',
      shows: '4 1.5',
      typedOk: true,
    }),
    fnTask('hard', 'Settings from a text', {
      prompt: 'Write `parse`, which turns a text into a `Value`: `true` and `false` become `bool`, texts of digits only (with one `-` in front if wanted) an `int`, and everything else stays a `std::string`. Texts have at most 9 digits.',
      headers: ['algorithm', 'cctype', 'string', 'variant'],
      above: 'using Value = std::variant<bool, int, std::string>;',
      write: cpp`Value parse(const std::string& text) {
    if (text == "true" || text == "false") {
        return text == "true";
    }
    std::string digits = text.starts_with('-') ? text.substr(1) : text;
    if (!digits.empty() && std::ranges::all_of(digits, [](char c) { return std::isdigit(c); })) {
        return std::stoi(text);
    }
    return text;
}`,
      main: cpp`for (std::string text : {"true", "-12", "12b", "blue"}) {
    std::visit([](const auto& v) { std::cout << v << " "; }, parse(text));
    std::cout << parse(text).index() << "\n";
}`,
      hint: '`index()` tells which type it is: 0 for `bool`, 1 for `int`, 2 for `std::string`.',
      shows: '1 0\n-12 1\n12b 2\nblue 2',
      calls: [['parse("").index()', 2], ['parse("-").index()', 2], ['parse("False").index()', 2], ['std::get<int>(parse("0"))', 0]],
    }),
    fnTask('hard', 'A small stack machine', {
      prompt: 'A program is a list of instructions: `Push{n}` puts a number on a stack, `Add` and `Multiply` take two off and put the result on. Write `run`, which returns the number on top at the end, or nothing (`std::nullopt`) if there are too few numbers for an instruction or at the end.',
      headers: ['optional', 'variant', 'vector'],
      above: cpp`struct Push {
    int n = 0;
};

struct Add {};
struct Multiply {};

using Instruction = std::variant<Push, Add, Multiply>;`,
      write: cpp`std::optional<int> run(const std::vector<Instruction>& program) {
    std::vector<int> stack;
    for (const Instruction& i : program) {
        if (auto* push = std::get_if<Push>(&i)) {
            stack.push_back(push->n);
            continue;
        }
        if (stack.size() < 2) {
            return std::nullopt;
        }
        int b = stack.back();
        stack.pop_back();
        int a = stack.back();
        stack.back() = std::holds_alternative<Add>(i) ? a + b : a * b;
    }
    if (stack.empty()) {
        return std::nullopt;
    }
    return stack.back();
}`,
      main: cpp`std::cout << run({Push{2}, Push{3}, Add{}, Push{4}, Multiply{}}).value_or(-1) << "\n";`,
      hint: 'Deal with `Push` first. The other two both need at least two numbers.',
      shows: '20',
      calls: [['run({}).has_value()', false], ['run({Push{1}, Add{}}).has_value()', false], ['run({Push{7}}).value()', 7]],
    }),
    fnTask('expert', 'A tree of folders', {
      prompt: 'An `Entry` is a `File` with a size, or a `Folder` with entries. Because a folder contains entries, the types refer to each other. That works, since a `std::vector` may hold a type that isn\'t finished yet. Write `total`, which returns the size of an entry with everything in it, and `deepest`, which returns how deep the tree is (a file or an empty folder is 1).',
      headers: ['algorithm', 'string', 'variant', 'vector'],
      above: cpp`struct Entry;

struct File {
    int size = 0;
};

struct Folder {
    std::vector<Entry> entries;
};

struct Entry {
    std::string name;
    std::variant<File, Folder> content;
};`,
      write: cpp`int total(const Entry& e) {
    if (auto* file = std::get_if<File>(&e.content)) {
        return file->size;
    }
    int sum = 0;
    for (const Entry& inner : std::get<Folder>(e.content).entries) {
        sum += total(inner);
    }
    return sum;
}

int deepest(const Entry& e) {
    int inside = 0;
    if (auto* folder = std::get_if<Folder>(&e.content)) {
        for (const Entry& inner : folder->entries) {
            inside = std::max(inside, deepest(inner));
        }
    }
    return 1 + inside;
}`,
      main: cpp`Entry root = {"root", Folder{{
    {"a.txt", File{10}},
    {"photos", Folder{{{"cat.jpg", File{300}}}}},
}}};
std::cout << total(root) << " " << deepest(root) << "\n";`,
      hint: 'Both functions call themselves for the entries of a folder. `std::get_if<File>(&e.content)` tells which of the two it is.',
      shows: '310 3',
      calls: [['total(Entry{"x", Folder{}})', 0], ['deepest(Entry{"x", Folder{}})', 1], ['deepest(Entry{"x", File{5}})', 1]],
    }),
    fnTask('expert', 'What fits together', {
      prompt: '`std::visit` can take several variants, and then calls the function for the pair. Write `beats`, which returns whether the first choice beats the second: rock beats scissors, scissors beat paper, paper beats rock. For everything else, one lambda with `const auto&` twice is enough.',
      headers: ['variant'],
      above: `${EITHER}\n\n${cpp`struct Rock {};
struct Paper {};
struct Scissors {};

using Choice = std::variant<Rock, Paper, Scissors>;`}`,
      write: cpp`bool beats(const Choice& a, const Choice& b) {
    return std::visit(overloaded{
        [](const Rock&, const Scissors&) { return true; },
        [](const Scissors&, const Paper&) { return true; },
        [](const Paper&, const Rock&) { return true; },
        [](const auto&, const auto&) { return false; },
    }, a, b);
}`,
      main: cpp`std::cout << std::boolalpha << beats(Rock{}, Scissors{}) << " " << beats(Rock{}, Paper{}) << "\n";`,
      hint: 'Four lambdas with two parameters each, and at the end of `std::visit` both variants: `, a, b)`.',
      shows: 'true false',
      calls: [['beats(Paper{}, Rock{})', true], ['beats(Scissors{}, Paper{})', true], ['beats(Paper{}, Paper{})', false], ['beats(Scissors{}, Rock{})', false]],
    }),
  ],
  questions: [
    mc('How many values does a `std::variant<int, std::string>` hold?', ['Exactly one: an int or a text', 'Two', 'None or one', 'As many as you like'], 0, 'Which one can change.'),
    mc('What does `std::holds_alternative<int>(v)` ask?', ['Whether v holds an int just now', 'Whether v could hold an int', 'The value', 'The number of types'], 0, 'It returns a `bool`.', gives('1', 'std::variant<int, std::string> v = 42;\nstd::cout << std::holds_alternative<int>(v);', VS)),
    mc('What does `std::get_if<int>(&v)` give if v holds a text?', ['nullptr', '0', 'An error', 'The text'], 0, 'So it goes well into an `if`.'),
    mc('What does `std::visit(f, v)` do?', ['It calls f with the value that v holds', 'It opens v', 'It counts the types', 'It copies v'], 0, 'For each type, a version of f must exist.', fnGives('42', '', 'std::variant<int, std::string> v = 42;\nstd::visit([](const auto& x) { std::cout << x; }, v);', VS)),
    mc('What happens if you forget a type in `overloaded`?', ['The compiler reports an error', 'It is left out', 'The program stops', 'The first lambda is taken'], 0, 'That is a great help when you add a type.', fnFails('', `${EITHER}\nusing V = std::variant<int, std::string>;`, 'V v = 1;\nstd::visit(overloaded{[](int) {}}, v);', VS)),
    mc('What is easy with virtual functions, and harder with a variant?', ['Adding a new type', 'Adding a new function', 'Showing a value', 'Copying'], 0, 'With a variant, every `std::visit` must learn the new type.'),
    mc('What is easy with a variant?', ['Adding a new function', 'Adding a type in another file', 'Hiding the types', 'Deriving from it'], 0, 'The types stay as they are.'),
    mc('What does a `std::vector<Shape>` hold, if Shape is a variant?', ['The values themselves, without pointers', 'Pointers to the base', 'Only circles', 'Nothing'], 0, 'No heap and no virtual functions.'),
    qShort('Which function of `std::` calls the right version for the type that is in a variant?', 'visit', '`std::visit(f, v)`'),
  ],
})
