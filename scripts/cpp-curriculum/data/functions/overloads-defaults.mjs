// Functions and references: Same name, other parameters. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'overloads_defaults',
  title: 'Same name, other parameters',
  paragraphs: [
    'In C++, several functions may have the **same name** if their parameters are different. This is called **overloading**. The compiler picks the one that fits the call.',
    fnExample(cpp`void show(int n) {
    std::cout << "number " << n << "\n";
}

void show(const std::string& text) {
    std::cout << "text " << text << "\n";
}`, cpp`show(42);
show("hello");`, S),
    'The number of parameters or their types must differ. Another type of the answer alone isn\'t enough. Use the same name only for functions that do the same job for different things.',
    '**Default values** save arguments. If the call leaves one out, the value behind `=` is used:',
    fnExample(cpp`void line(int width = 20, char sign = '-') {
    std::cout << std::string(width, sign) << "\n";
}`, cpp`line();
line(5);
line(5, '*');`, S),
    'Parameters with a default value stand at the end, and in the call you can leave out only the last ones. `line(\'*\')` wouldn\'t do what you hope: the character would become the width.',
    'If you declare the function above `main`, the default value belongs in the declaration, and only there.',
    'What to take? Default values if the function does the same with fewer details. Overloading if it has to work differently.',
  ],
  sandboxCode: fnProgram(cpp`int area(int side) {
    return side * side;
}

int area(int width, int height) {
    return width * height;
}`, cpp`std::cout << area(5) << "\n";
std::cout << area(5, 3) << "\n";`),
  sandboxSnippets: [
    snippet('int or double', fnProgram(cpp`void kind(int n) { std::cout << n << " is an int\n"; }
void kind(double x) { std::cout << x << " is a double\n"; }`, cpp`kind(3);
kind(3.5);
kind(6 / 4);`)),
    snippet('A default value', fnProgram(cpp`double with_tax(double price, double percent = 19) {
    return price * (100 + percent) / 100;
}`, cpp`std::cout << with_tax(100) << "\n";
std::cout << with_tax(100, 7) << "\n";`)),
    snippet('Only the answer differs', fnProgram(cpp`// Shows an error: the parameters are the same.
int half(int n) { return n / 2; }
double half(int n) { return n / 2.0; }`, cpp`std::cout << half(5) << "\n";`)),
  ],
  readMore: CPPREF('language/default_arguments', 'cppreference: default arguments'),
  challenges: [
    fnTask('easy', 'Two or three', {
      prompt: '`add` for two numbers is there. Write another `add` that adds three.',
      above: cpp`int add(int a, int b) {
    return a + b;
}`,
      write: cpp`int add(int a, int b, int c) {
    return a + b + c;
}`,
      main: cpp`std::cout << add(1, 2) << " " << add(1, 2, 3) << "\n";`,
      hint: 'The same name, but three parameters.',
      shows: '3 6',
      calls: [['add(10, 20, 30)', 60], ['add(10, 20)', 30]],
    }),
    fnTask('easy', 'A polite default', {
      prompt: 'Write `greet`, which takes a name and a greeting. Without a second argument, the greeting is `Hello`.',
      headers: S,
      write: cpp`void greet(const std::string& name, const std::string& greeting = "Hello") {
    std::cout << greeting << ", " << name << "!\n";
}`,
      main: cpp`greet("Ana");
greet("Ben", "Good evening");`,
      hint: 'The second parameter is `const std::string& greeting = "Hello"`.',
      shows: 'Hello, Ana!\nGood evening, Ben!',
      again: { swap: [['greet("Ana")', 'greet("Eva")'], ['"Good evening"', '"Bye"']], shows: 'Hello, Eva!\nBye, Ben!' },
    }),
    fnTask('easy', 'The default at the end', {
      prompt: 'Parameters with a default value must come last. Change the order in `show_price`, and in the call with two arguments, so that the program shows the output below.\n\n```text\nTea: 2 euros\nTea: 2 dollars\n```',
      headers: S,
      starter: fnProgram(cpp`void show_price(const std::string& item, const std::string& money = "euros", int price) {
    std::cout << item << ": " << price << " " << money << "\n";
}`, cpp`show_price("Tea", 2);
show_price("Tea", "dollars", 2);`, S),
      answer: fnProgram(cpp`void show_price(const std::string& item, int price, const std::string& money = "euros") {
    std::cout << item << ": " << price << " " << money << "\n";
}`, cpp`show_price("Tea", 2);
show_price("Tea", 2, "dollars");`, S),
      hint: 'First `item`, then `price`, then `money` with its default.',
      shows: 'Tea: 2 euros\nTea: 2 dollars',
      again: { swap: [['show_price("Tea", 2);', 'show_price("Nut", 5);']], shows: 'Nut: 5 euros\nTea: 2 dollars' },
    }),
    fnTask('medium', 'Larger of any kind', {
      prompt: 'Write `larger` twice: for two whole numbers (it returns the larger one), and for two texts (it returns the longer one, or the first if they are equally long).',
      headers: S,
      write: cpp`int larger(int a, int b) {
    return a > b ? a : b;
}

std::string larger(const std::string& a, const std::string& b) {
    return b.size() > a.size() ? b : a;
}`,
      main: cpp`std::string x = "tea", y = "coffee";
std::cout << larger(4, 9) << " " << larger(x, y) << "\n";`,
      hint: 'The first one has the type `int`, the second `std::string` with two `const std::string&` parameters.',
      shows: '9 coffee',
      calls: [['larger(-1, -5)', -1], ['larger(std::string("cat"), std::string("dog"))', '"cat"']],
    }),
    fnTask('medium', 'A line of any kind', {
      prompt: 'Write one function `line` with two default values, so that all three calls work: 10 places wide with `-`, if nothing else is said.',
      headers: S,
      write: cpp`void line(int width = 10, char sign = '-') {
    std::cout << std::string(width, sign) << "\n";
}`,
      main: cpp`line();
line(4);
line(6, '=');`,
      hint: '`int width = 10, char sign = \'-\'`',
      shows: '----------\n----\n======',
      again: { swap: [["line(6, '=')", "line(3, '.')"]], shows: '----------\n----\n...' },
    }),
    fnTask('medium', 'Count in steps', {
      prompt: 'Write `sum_up`, which adds the numbers from `first` to `last` in steps of `step`. The step is 1 if it isn\'t given: `sum_up(1, 4)` is 10, and `sum_up(1, 7, 3)` is 1 + 4 + 7.',
      write: cpp`int sum_up(int first, int last, int step = 1) {
    int sum = 0;
    for (int i = first; i <= last; i += step) {
        sum += i;
    }
    return sum;
}`,
      main: cpp`std::cout << sum_up(1, 4) << " " << sum_up(1, 7, 3) << "\n";`,
      hint: 'A `for` loop with `i += step`, and `int step = 1` as the last parameter.',
      shows: '10 12',
      calls: [['sum_up(5, 5)', 5], ['sum_up(6, 5)', 0], ['sum_up(0, 100, 25)', 250]],
    }),
    fnTask('hard', 'Time in two ways', {
      prompt: 'Write `to_seconds` twice: once with minutes and seconds as two numbers, and once with a text such as `"4:05"`. The second one should use the first. `std::stoi("05")` turns a text into a number, and `text.find(\':\')` gives the index of the colon.',
      headers: S,
      write: cpp`int to_seconds(int minutes, int seconds) {
    return minutes * 60 + seconds;
}

int to_seconds(const std::string& text) {
    std::size_t colon = text.find(':');
    return to_seconds(std::stoi(text.substr(0, colon)), std::stoi(text.substr(colon + 1)));
}`,
      main: cpp`std::cout << to_seconds(4, 5) << " " << to_seconds("12:30") << "\n";`,
      hint: 'Before the colon: `text.substr(0, colon)`. After it: `text.substr(colon + 1)`. Turn both into numbers and call the first function.',
      shows: '245 750',
      calls: [['to_seconds("0:59")', 59], ['to_seconds("100:00")', 6000], ['to_seconds(0, 7)', 7]],
    }),
    fnTask('hard', 'Pad it', {
      prompt: 'Write `pad`, which returns a text filled up to a width. It takes a text, the width, and a character that is a space if not given. Texts that are long enough stay as they are. A second `pad` takes a whole number instead of the text and fills **in front**, with zeros if nothing else is said.',
      headers: S,
      write: cpp`std::string pad(const std::string& text, std::size_t width, char fill = ' ') {
    std::string result = text;
    while (result.size() < width) {
        result += fill;
    }
    return result;
}

std::string pad(int number, std::size_t width, char fill = '0') {
    std::string result = std::to_string(number);
    while (result.size() < width) {
        result = fill + result;
    }
    return result;
}`,
      main: cpp`std::cout << "[" << pad("tea", 6) << "]\n";
std::cout << "[" << pad(42, 6) << "]\n";`,
      hint: 'Both add characters `while (result.size() < width)`: the first at the end with `+=`, the second in front with `fill + result`.',
      shows: '[tea   ]\n[000042]',
      calls: [["pad(\"tea\", 5, '.')", '"tea.."'], ['pad("coffee", 3)', '"coffee"'], ["pad(7, 3, ' ')", '"  7"'], ['pad(12345, 2)', '"12345"']],
    }),
    fnTask('expert', 'One that fits all', {
      prompt: 'Three calls show a list entry, but there are three functions with nearly the same code. Replace them by a single function `entry` with default values. The output stays the same.',
      headers: S,
      starter: fnProgram(cpp`void entry(const std::string& text) {
    std::cout << "- " << text << "\n";
}

void entry(const std::string& text, char sign) {
    std::cout << sign << " " << text << "\n";
}

void entry(const std::string& text, char sign, int indent) {
    std::cout << std::string(indent, ' ') << sign << " " << text << "\n";
}`, cpp`entry("Fruit");
entry("Apples", '+', 2);
entry("Bread", '*');`, S),
      answer: fnProgram(cpp`void entry(const std::string& text, char sign = '-', int indent = 0) {
    std::cout << std::string(indent, ' ') << sign << " " << text << "\n";
}`, cpp`entry("Fruit");
entry("Apples", '+', 2);
entry("Bread", '*');`, S),
      hint: 'Keep only the third one. The sign is `\'-\'` and the indent 0, if not given.',
      shows: '- Fruit\n  + Apples\n* Bread',
      again: { swap: [['entry("Fruit");', 'entry("Nuts");']], shows: '- Nuts\n  + Apples\n* Bread' },
      tests: [['There is only one function entry', matches('^(?:(?!void\\s+entry)[\\s\\S])*void\\s+entry(?:(?!void\\s+entry)[\\s\\S])*$')]],
    }),
    fnTask('expert', 'Distances', {
      prompt: 'Write `distance` for two points on a line (two `double`) and for two points on a map (four `double`: x1, y1, x2, y2). On the map it is the square root of the squared differences added up. Both are never negative.',
      headers: ['cmath'],
      write: cpp`double distance(double a, double b) {
    return std::abs(a - b);
}

double distance(double x1, double y1, double x2, double y2) {
    double across = distance(x1, x2);
    double up = distance(y1, y2);
    return std::sqrt(across * across + up * up);
}`,
      main: cpp`std::cout << distance(3, 10) << " " << distance(0, 0, 3, 4) << "\n";`,
      hint: 'On the line: `std::abs(a - b)`. On the map: work out both differences, square them, add them and take `std::sqrt`.',
      shows: '7 5',
      calls: [['distance(-2.5, 1)', 3.5], ['distance(1, 1, 1, 1)', 0], ['distance(-1, -1, 4, 11)', 13]],
    }),
  ],
  questions: [
    mc('When may two functions have the same name?', ['When their parameters differ', 'Never', 'When their answers have different types', 'Always'], 0, 'The compiler picks by the arguments of the call.'),
    mc('What does this show?\n```\nvoid f(int n) { std::cout << "A"; }\nvoid f(double x) { std::cout << "B"; }\nint main() { f(2.0); f(2); }\n```', ['BA', 'AB', 'AA', 'BB'], 0, '2.0 is a `double`, 2 an `int`.', fnGives('BA', 'void f(int n) { std::cout << "A"; }\nvoid f(double x) { std::cout << "B"; }', 'f(2.0); f(2);')),
    mc('What does this show?\n```\nint f(int a, int b = 10) { return a + b; }\nint main() { std::cout << f(1) << " " << f(1, 2); }\n```', ['11 3', '1 3', '11 11', 'An error'], 0, 'Without a second argument, `b` is 10.', fnGives('11 3', 'int f(int a, int b = 10) { return a + b; }', 'std::cout << f(1) << " " << f(1, 2);')),
    mc('Where do parameters with a default value stand?', ['At the end', 'At the start', 'Anywhere', 'Alone'], 0, 'Only the last arguments of a call can be left out.', fnFails('missing default argument', 'int f(int a = 1, int b) { return a + b; }', 'std::cout << f(1, 2);')),
    mc('Why does this not compile?\n```\nint half(int n) { return n / 2; }\ndouble half(int n) { return n / 2.0; }\n```', ['Only the type of the answer differs', 'half is a bad name', 'double isn\'t allowed', 'It does compile'], 0, 'From the call, the compiler couldn\'t tell which one you mean.', fnFails('differ only in their return type', 'int half(int n) { return n / 2; }\ndouble half(int n) { return n / 2.0; }', 'std::cout << half(5);')),
    mc('How many ways are there to call `void f(int a = 1, int b = 2)`?', ['3: with none, one or two arguments', '1', '2', '4'], 0, '`f()`, `f(5)` and `f(5, 6)`.'),
    mc('In `f(5)` with `void f(int a = 1, int b = 2)`, what is `b`?', ['2', '5', '1', 'Nothing'], 0, 'The 5 goes to the first parameter.', fnGives('52', 'void f(int a = 1, int b = 2) { std::cout << a << b; }', 'f(5);')),
    mc('What suits "draw a line, usually 20 wide"?', ['A default value', 'Overloading with two different functions', 'A global variable', 'Two programs'], 0, 'It is the same job with one detail left out.'),
    qShort('What is it called when several functions share a name?', 'overloading', 'The parameters tell them apart.'),
  ],
})
