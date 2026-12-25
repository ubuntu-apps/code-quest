// Templates, exceptions and bigger programs: One function for all types. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const LARGER = cpp`template <class T>
T larger(const T& a, const T& b) {
    return a > b ? a : b;
}`
export default makeTopic({
  id: 'template_functions',
  title: 'One function for all types',
  paragraphs: [
    'You want the larger of two numbers. And the larger of two `double`s, and the later of two texts. The code is the same each time, and only the type is different. So leave the type open:',
    fnExample(LARGER, cpp`std::cout << larger(3, 7) << " " << larger(2.5, 1.5) << " " << larger<std::string>("ant", "bee") << "\n";`, ['string']),
    'This is a **template**: a pattern from which the compiler makes functions. `template <class T>` says "T stands for a type". When you call `larger(3, 7)`, the compiler sees two `int`s and makes a version with `int` in place of `T`. You can also write the type yourself: `larger<double>(3, 2.5)`.',
    'You have used templates all along: `std::vector<int>`, `std::max` and `std::make_unique<Dog>` are some.',
    'A template works with every type that can do what the body asks for. Here that is `>`. If you call it with a type that has no `>`, the compiler reports an error, and it points **into** the template. Then look at your call first.',
    'Take such parameters by `const T&`. You don\'t know how large a `T` will be.',
    'A short form for simple cases is `auto` as the type of a parameter: `void show(const auto& x)`. It is a template too.',
  ],
  sandboxCode: fnProgram(cpp`template <class T>
void show_all(const std::vector<T>& values) {
    for (const T& v : values) {
        std::cout << "[" << v << "] ";
    }
    std::cout << "\n";
}`, cpp`show_all(std::vector<int>{1, 2, 3});
show_all(std::vector<std::string>{"tea", "milk"});`, ['string', 'vector']),
  sandboxSnippets: [
    snippet('Two different types', fnProgram(LARGER, cpp`// Shows an error: is T an int or a double?
std::cout << larger(3, 2.5) << "\n";`)),
    snippet('Say it yourself', fnProgram(LARGER, 'std::cout << larger<double>(3, 2.5) << "\\n";')),
    snippet('Short, with auto', fnProgram(cpp`void show(const auto& x) {
    std::cout << "<" << x << ">\n";
}`, 'show(5);\nshow("text");\nshow(2.5);')),
  ],
  readMore: CPPREF('language/function_template', 'cppreference: function templates'),
  challenges: [
    fnTask('easy', 'The smaller one', {
      prompt: 'Write a template `smaller`, which returns the smaller of two values of the same type.',
      headers: ['string'],
      write: cpp`template <class T>
T smaller(const T& a, const T& b) {
    return b < a ? b : a;
}`,
      main: 'std::cout << smaller(3, 7) << " " << smaller(2.5, 1.5) << " " << smaller<std::string>("bee", "ant") << "\\n";',
      hint: 'Above the function stands `template <class T>`.',
      shows: '3 1.5 ant',
      calls: [['smaller(-1, -2)', -2], ["smaller('x', 'c')", "'c'"]],
    }),
    fnTask('easy', 'Three become one', {
      prompt: 'Here stand three functions that differ only in the type. Replace them by **one** template.',
      headers: ['string'],
      starter: fnProgram(cpp`int twice(int x) {
    return x + x;
}

double twice(double x) {
    return x + x;
}

std::string twice(const std::string& x) {
    return x + x;
}`, 'std::cout << twice(21) << " " << twice(1.5) << " " << twice(std::string("ha")) << "\\n";', ['string']),
      answer: fnProgram(cpp`template <class T>
T twice(const T& x) {
    return x + x;
}`, 'std::cout << twice(21) << " " << twice(1.5) << " " << twice(std::string("ha")) << "\\n";', ['string']),
      hint: '`T twice(const T& x)`, with `template <class T>` above it.',
      shows: '42 3 haha',
      calls: [['twice(5L)', 10]],
      tests: [['There is a template', matches('template\\s*<')], ['No function only for double', avoids('double twice')]],
    }),
    fnTask('easy', 'Is it in there?', {
      prompt: 'Write a template `contains`, which returns whether a vector contains a value.',
      headers: ['string', 'vector'],
      write: cpp`template <class T>
bool contains(const std::vector<T>& values, const T& wanted) {
    for (const T& v : values) {
        if (v == wanted) {
            return true;
        }
    }
    return false;
}`,
      main: cpp`std::vector<int> numbers = {3, 5, 8};
std::vector<std::string> words = {"tea", "milk"};
std::cout << std::boolalpha << contains(numbers, 5) << " " << contains(words, std::string("jam")) << "\n";`,
      hint: 'The parameters are `const std::vector<T>& values` and `const T& wanted`.',
      shows: 'true false',
      calls: [["contains(std::vector<char>{'a'}, 'a')", true], ['contains(std::vector<int>{}, 1)', false]],
    }),
    fnTask('medium', 'Swap two', {
      prompt: 'Write a template `swap_them`, which swaps the values of two variables. For large values it should move instead of copying.',
      headers: ['string', 'utility'],
      write: cpp`template <class T>
void swap_them(T& a, T& b) {
    T old = std::move(a);
    a = std::move(b);
    b = std::move(old);
}`,
      main: cpp`int a = 1, b = 2;
swap_them(a, b);
std::string s = "left", t = "right";
swap_them(s, t);
std::cout << a << b << " " << s << " " << t << "\n";`,
      hint: 'References without `const`, and `std::move` three times.',
      shows: '21 right left',
      tests: [after('double x = 0.5, y = 2', 'swap_them(x, y)', 'x == 2 && y == 0.5')],
    }),
    fnTask('medium', 'Everything joined', {
      prompt: 'Write a template `join`, which makes a text from all values of a vector, with a separator in between: `join(numbers, ", ")` gives `1, 2, 3`. It should work with everything that `<<` can show, so use a `std::ostringstream`.',
      headers: ['sstream', 'string', 'vector'],
      write: cpp`template <class T>
std::string join(const std::vector<T>& values, const std::string& separator) {
    std::ostringstream out;
    bool first = true;
    for (const T& v : values) {
        if (!first) {
            out << separator;
        }
        out << v;
        first = false;
    }
    return out.str();
}`,
      main: cpp`std::cout << join(std::vector<int>{1, 2, 3}, ", ") << "\n";
std::cout << join(std::vector<std::string>{"a", "b"}, "-") << "\n";`,
      hint: '`out << v` works like `std::cout << v`, and at the end `out.str()` gives the text.',
      shows: '1, 2, 3\na-b',
      calls: [['join(std::vector<double>{2.5}, "+")', '"2.5"'], ['join(std::vector<int>{}, "+")', '""']],
    }),
    fnTask('medium', 'Count what fits', {
      prompt: 'Write a template with **two** types: `count_that(values, test)` returns how many values of a vector pass a test. The test is any function or lambda, so its type is left open as well: `template <class T, class Test>`.',
      headers: ['string', 'vector'],
      write: cpp`template <class T, class Test>
int count_that(const std::vector<T>& values, Test test) {
    int count = 0;
    for (const T& v : values) {
        if (test(v)) {
            count++;
        }
    }
    return count;
}`,
      main: cpp`std::vector<int> numbers = {1, 2, 3, 4, 5};
std::vector<std::string> words = {"tea", "coffee"};
std::cout << count_that(numbers, [](int n) { return n > 2; }) << " "
          << count_that(words, [](const std::string& s) { return s.size() > 3; }) << "\n";`,
      hint: 'Call the parameter like a function: `test(v)`.',
      shows: '3 1',
      calls: [['count_that(std::vector<int>{}, [](int) { return true; })', 0]],
    }),
    fnTask('hard', 'Turn all into something else', {
      prompt: 'Write a template `transform_all(values, f)`, which calls `f` with each value, and returns a vector with the results. The results may have another type. `auto` as the return type and `std::vector<decltype(f(values[0]))>` for the vector help: `decltype(...)` is the type that this expression would have.',
      headers: ['string', 'vector'],
      write: cpp`template <class T, class F>
auto transform_all(const std::vector<T>& values, F f) {
    std::vector<decltype(f(values[0]))> result;
    for (const T& v : values) {
        result.push_back(f(v));
    }
    return result;
}`,
      main: cpp`std::vector<std::string> words = {"tea", "coffee"};
for (std::size_t n : transform_all(words, [](const std::string& s) { return s.size(); })) {
    std::cout << n << " ";
}
for (const std::string& s : transform_all(std::vector<int>{1, 2}, [](int n) { return "no. " + std::to_string(n); })) {
    std::cout << s << " ";
}
std::cout << "\n";`,
      hint: '`decltype` doesn\'t run anything. It only asks for the type. After that it is a simple loop with `push_back(f(v))`.',
      shows: '3 6 no. 1 no. 2',
      calls: [['transform_all(std::vector<int>{2, 3}, [](int n) { return n * 0.5; })[1]', 1.5], ['transform_all(std::vector<int>{}, [](int n) { return n; }).empty()', true]],
    }),
    fnTask('hard', 'The best by any measure', {
      prompt: 'Write a template `best_by(values, measure)`, which returns the value of a vector for which `measure(value)` is the largest. If there are several, the first one counts. If the vector is empty, return nothing, so the return type is `std::optional<T>`. `measure` should be called only once for each value.',
      headers: ['optional', 'string', 'vector'],
      write: cpp`template <class T, class Measure>
std::optional<T> best_by(const std::vector<T>& values, Measure measure) {
    if (values.empty()) {
        return std::nullopt;
    }
    std::size_t best = 0;
    auto most = measure(values[0]);
    for (std::size_t i = 1; i < values.size(); i++) {
        auto now = measure(values[i]);
        if (now > most) {
            most = now;
            best = i;
        }
    }
    return values[best];
}`,
      main: cpp`std::vector<std::string> words = {"tea", "coffee", "juice", "cookie"};
std::cout << best_by(words, [](const std::string& s) { return s.size(); }).value() << "\n";`,
      hint: 'Remember the place of the best one and its measure, `auto most = measure(values[0]);`.',
      shows: 'coffee',
      calls: [['best_by(std::vector<int>{3, -9, 5}, [](int n) { return n * n; }).value()', -9], ['best_by(std::vector<int>{}, [](int n) { return n; }).has_value()', false]],
      tests: [['measure is called once for each value', after('int calls = 0', 'best_by(std::vector<int>{1, 2, 3}, [&calls](int n) { calls++; return n; })', 'calls == 3')[1]]],
    }),
    fnTask('expert', 'As many as you like', {
      prompt: 'A template can take any number of parameters: `template <class... Ts>` and `const Ts&... values`. With `(expression, ...)`, the expression is repeated for each. Write `show_line`, which shows all its values with a space **between** them and a line break at the end, and `total`, which adds up all its values: `(values + ...)`.',
      headers: ['string'],
      write: cpp`template <class... Ts>
void show_line(const Ts&... values) {
    bool first = true;
    ((std::cout << (first ? "" : " ") << values, first = false), ...);
    std::cout << "\n";
}

template <class... Ts>
auto total(const Ts&... values) {
    return (values + ...);
}`,
      main: cpp`show_line("Ann", 9, 1.5);
show_line();
show_line(total(1, 2, 3), total(0.5, 1));`,
      hint: 'In the brackets, two things can be done for each value, separated by a comma: show it, and set `first` to `false`.',
      shows: 'Ann 9 1.5\n\n6 1.5',
      calls: [['total(5)', 5], ['total(std::string("a"), std::string("b"))', '"ab"']],
    }),
    fnTask('expert', 'Sort it yourself', {
      prompt: 'Write a template `sort_by(values, before)`, which sorts a vector of any type. `before(a, b)` says whether `a` has to come before `b`. Values of which neither comes before the other must keep their order. Write the sorting yourself, without `std::sort` or the like: an insertion sort is enough.',
      headers: ['string', 'utility', 'vector'],
      write: cpp`template <class T, class Before>
void sort_by(std::vector<T>& values, Before before) {
    for (std::size_t i = 1; i < values.size(); i++) {
        T current = std::move(values[i]);
        std::size_t at = i;
        while (at > 0 && before(current, values[at - 1])) {
            values[at] = std::move(values[at - 1]);
            at--;
        }
        values[at] = std::move(current);
    }
}`,
      main: cpp`std::vector<std::string> words = {"pear", "fig", "apple", "kiwi"};
sort_by(words, [](const std::string& a, const std::string& b) { return a.size() < b.size(); });
for (const std::string& w : words) {
    std::cout << w << " ";
}
std::cout << "\n";`,
      hint: 'Take one value after the other out, push the ones before it to the right as long as it belongs in front of them, and put it into the gap.',
      shows: 'fig pear kiwi apple',
      tests: [after('std::vector<int> v = {3, 1, 2}', 'sort_by(v, [](int a, int b) { return a > b; })', 'v == std::vector<int>({3, 2, 1})'), after('std::vector<int> v', 'sort_by(v, [](int a, int b) { return a < b; })', 'v.empty()'), ['Without a ready-made sort', avoids('sort(')]],
    }),
  ],
  questions: [
    mc('What is a template?', ['A pattern from which the compiler makes functions or classes', 'A finished program', 'A file with colours', 'A kind of loop'], 0, 'The type is still open in it.'),
    mc('What does `T` stand for in `template <class T>`?', ['A type', 'A number', 'A text', 'True'], 0, 'It is filled in at the call.'),
    mc('How does the compiler find out T in `larger(3, 7)`?', ['From the types of the values', 'It asks you', 'It is always int', 'From the name'], 0, 'Two `int`s, so T is `int`.', fnGives('7', LARGER, 'std::cout << larger(3, 7);')),
    mc('Why does `larger(3, 2.5)` not compile?', ['T would have to be int and double at the same time', 'Numbers aren\'t allowed', '3 is too small', 'A template needs three values'], 0, '`larger<double>(3, 2.5)` settles it.', fnFails('no matching function', LARGER, 'std::cout << larger(3, 2.5);')),
    mc('With which types does `larger` work?', ['With all that can do >', 'With all types', 'Only with numbers', 'Only with int'], 0, 'The body decides.', fnFails('invalid operands', `struct P { int x = 0; };\n${LARGER}`, 'larger(P{}, P{});')),
    mc('Which of these is a template of the standard library?', ['std::vector', 'std::cout', 'int', 'main'], 0, 'That is why it is written `std::vector<int>`.'),
    mc('Why `const T&` for the parameters?', ['A T may be large, and shouldn\'t be copied', 'It is a must', 'So that they can be changed', 'It is shorter'], 0, 'You don\'t know which type will come.'),
    mc('What is `void show(const auto& x)`?', ['A template too, in a short form', 'A mistake', 'A function for int', 'A class'], 0, 'Each call may have another type.', fnGives('5a', 'void show(const auto& x) { std::cout << x; }', "show(5);\nshow('a');")),
    qShort('With which word does the line above a function begin that leaves a type open?', 'template', '`template <class T>`'),
  ],
})
