// The standard library: Functions on the spot. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fails, fnExample, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, matches, mc, programWith, qShort, snippet } from '../_builders.mjs'

const V = ['vector']
export default makeTopic({
  id: 'lambdas',
  title: 'Functions on the spot',
  paragraphs: [
    'Sometimes you need a tiny function in just one place. A **lambda** is a function without a name that you write right there:',
    exampleWith([], cpp`auto twice = [](int n) { return n * 2; };
std::cout << twice(21) << "\n";`),
    'It begins with `[]`. Then come the parameters in round brackets and the body in curly ones, as in every function. The type of the answer is found by itself. Kept in a variable with `auto`, you call it like a function.',
    'The strength of lambdas: you can **hand them to other functions**. This one shows all numbers that pass a test, and the caller says which test:',
    fnExample(cpp`void show_if(const std::vector<int>& values, auto test) {
    for (int n : values) {
        if (test(n)) {
            std::cout << n << " ";
        }
    }
    std::cout << "\n";
}`, cpp`std::vector<int> v = {5, 12, 8, 21};
show_if(v, [](int n) { return n > 7; });
show_if(v, [](int n) { return n % 2 == 1; });`, V),
    'A lambda doesn\'t see the variables around it, unless you put them into the square brackets. That is called **capturing**. `[limit]` takes a copy, and `[&count]` takes the real variable, which may then be changed:',
    exampleWith(V, cpp`int limit = 10, count = 0;
auto check = [limit, &count](int n) {
    if (n > limit) {
        count++;
    }
};
check(5);
check(50);
check(11);
std::cout << count << "\n";`),
    '`[=]` takes copies of everything needed, `[&]` references to everything. Writing the names is clearer.',
    'Never keep a lambda with a reference longer than the variable lives. It would point to nothing.',
  ],
  sandboxCode: fnProgram(cpp`int count_if_ok(const std::vector<int>& values, auto ok) {
    int count = 0;
    for (int n : values) {
        if (ok(n)) {
            count++;
        }
    }
    return count;
}`, cpp`std::vector<int> ages = {9, 11, 14, 17, 18, 40};
int limit = 14;
std::cout << count_if_ok(ages, [limit](int n) { return n >= limit; }) << "\n";
std::cout << count_if_ok(ages, [](int n) { return n % 2 == 0; }) << "\n";`, V),
  sandboxSnippets: [
    snippet('Two parameters', programWith([], cpp`auto longer = [](const std::string& a, const std::string& b) {
    return a.size() > b.size();
};
std::cout << std::boolalpha << longer("coffee", "tea") << "\n";`).replace('<iostream>', '<iostream>\n#include <string>')),
    snippet('Copy or real one', programWith([], cpp`int n = 1;
auto copy = [n]() { return n; };
auto real = [&n]() { return n; };
n = 99;
std::cout << copy() << " " << real() << "\n";`)),
    snippet('Not captured', programWith([], cpp`// Shows an error: the lambda doesn't know limit.
int limit = 10;
auto large = [](int n) { return n > limit; };
std::cout << large(5) << "\n";`)),
  ],
  readMore: CPPREF('language/lambda', 'cppreference: lambda expressions'),
  challenges: [
    inMain('easy', 'Squared', {
      prompt: 'Make a lambda `square`, which returns the square of a whole number, and show `square(9)`.',
      add: cpp`auto square = [](int n) { return n * n; };
std::cout << square(9) << "\n";`,
      hint: '`auto square = [](int n) { return n * n; };` with a semicolon at the end.',
      shows: '81',
      tests: [['square is a lambda', matches('auto\\s+square\\s*=\\s*\\[')]],
      typedOk: true,
    }),
    inMain('easy', 'Two of them', {
      prompt: 'Make a lambda `area` for two `double`, and show the area of 2.5 by 4.',
      add: cpp`auto area = [](double w, double h) { return w * h; };
std::cout << area(2.5, 4) << "\n";`,
      hint: 'Two parameters, with a comma between.',
      shows: '10',
      tests: [['area is a lambda', matches('auto\\s+area\\s*=\\s*\\[')]],
      typedOk: true,
    }),
    inMain('easy', 'What is limit?', {
      prompt: 'The lambda doesn\'t know `limit`. Let it take a copy.',
      starter: cpp`int limit = 18;
auto allowed = [](int age) { return age >= limit; };
std::cout << std::boolalpha << allowed(17) << " " << allowed(18) << "\n";`,
      answer: cpp`int limit = 18;
auto allowed = [limit](int age) { return age >= limit; };
std::cout << std::boolalpha << allowed(17) << " " << allowed(18) << "\n";`,
      hint: 'Write `limit` into the square brackets.',
      shows: 'false true',
      again: { swap: [['limit = 18', 'limit = 16']], shows: 'true true' },
    }),
    fnTask('medium', 'Choose the test', {
      prompt: 'Write `count_where`, which takes a vector of `int` and a test (`auto test`), and returns for how many values the test is true.',
      headers: V,
      write: cpp`int count_where(const std::vector<int>& values, auto test) {
    int count = 0;
    for (int n : values) {
        if (test(n)) {
            count++;
        }
    }
    return count;
}`,
      main: cpp`std::vector<int> v = {5, 12, 8, 21};
std::cout << count_where(v, [](int n) { return n > 7; }) << "\n";`,
      hint: 'Call the parameter like a function: `if (test(n))`.',
      shows: '3',
      calls: [['count_where({1, 2, 3}, [](int n) { return n % 2 == 0; })', 1], ['count_where({}, [](int) { return true; })', 0]],
    }),
    fnTask('medium', 'Change every value', {
      prompt: 'Write `change_all`, which takes the caller\'s vector and a function, and replaces every value by the answer of the function.',
      headers: V,
      write: cpp`void change_all(std::vector<int>& values, auto change) {
    for (int& n : values) {
        n = change(n);
    }
}`,
      main: cpp`std::vector<int> v = {1, 2, 3};
change_all(v, [](int n) { return n * 10; });
change_all(v, [](int n) { return n + 1; });
std::cout << v[0] << " " << v[1] << " " << v[2] << "\n";`,
      hint: '`for (int& n : values)` and `n = change(n);`.',
      shows: '11 21 31',
      again: { swap: [['n * 10', 'n * n']], shows: '2 5 10' },
    }),
    inMain('medium', 'Count along', {
      prompt: 'Write a lambda `add` that adds a number to `sum`. For that, it must take the real variable, not a copy.',
      given: cpp`int sum = 0;`,
      starter: cpp`int sum = 0;
// Make the lambda add here

add(5);
add(20);
std::cout << sum << "\n";`,
      answer: cpp`int sum = 0;
auto add = [&sum](int n) { sum += n; };

add(5);
add(20);
std::cout << sum << "\n";`,
      hint: '`[&sum]` takes the variable by reference.',
      shows: '25',
      again: { swap: [['add(20)', 'add(-3)']], shows: '2' },
    }),
    fnTask('hard', 'The best by your rule', {
      prompt: 'Write `best_by`, which takes a vector of texts (never empty) and a function that gives every text a number. It returns the text with the largest number, the first one if several are equal.',
      headers: ['algorithm', 'string', 'vector'],
      write: cpp`std::string best_by(const std::vector<std::string>& texts, auto score) {
    std::string best = texts[0];
    for (const std::string& t : texts) {
        if (score(t) > score(best)) {
            best = t;
        }
    }
    return best;
}`,
      main: cpp`std::vector<std::string> v = {"tea", "banana", "coffee"};
std::cout << best_by(v, [](const std::string& s) { return s.size(); }) << "\n";
std::cout << best_by(v, [](const std::string& s) { return std::count(s.begin(), s.end(), 'e'); }) << "\n";`,
      hint: 'Like the search for the largest, but compare `score(t)` with `score(best)`.',
      shows: 'banana\ncoffee',
      calls: [['best_by({"a", "b"}, [](const std::string&) { return 1; })', '"a"'], ['best_by({"x", "yy"}, [](const std::string& s) { return -static_cast<int>(s.size()); })', '"x"']],
    }),
    fnTask('hard', 'A function that makes functions', {
      prompt: 'Write `multiplier`, which takes a number and returns a lambda that multiplies by it. The type of the answer is `auto`. The lambda must take the number as a copy, because the parameter is gone afterwards.',
      write: cpp`auto multiplier(int factor) {
    return [factor](int n) { return n * factor; };
}`,
      main: cpp`auto triple = multiplier(3);
auto negate = multiplier(-1);
std::cout << triple(14) << " " << negate(5) << "\n";`,
      hint: '`return [factor](int n) { return n * factor; };`',
      shows: '42 -5',
      calls: [['multiplier(10)(7)', 70], ['multiplier(0)(7)', 0]],
    }),
    fnTask('expert', 'One after the other', {
      prompt: 'Write `chain`, which takes two functions `f` and `g`, and returns one that first applies `f` and then `g`: `chain(f, g)(x)` is `g(f(x))`.',
      write: cpp`auto chain(auto f, auto g) {
    return [f, g](auto x) { return g(f(x)); };
}`,
      main: cpp`auto add_one = [](int n) { return n + 1; };
auto twice = [](int n) { return n * 2; };
std::cout << chain(add_one, twice)(5) << " " << chain(twice, add_one)(5) << "\n";`,
      hint: 'The lambda captures both functions as copies: `[f, g]`. Its parameter may be `auto` too.',
      shows: '12 11',
      calls: [['chain([](int n) { return n * n; }, [](int n) { return n - 1; })(4)', 15]],
    }),
    fnTask('expert', 'A list of actions', {
      prompt: '`std::function<int(int)>` (from `<functional>`) is a type for every function that takes an `int` and returns one. So functions can stand in a vector. Write a class `Steps` with `add(f)` and `run(n)`, which sends a number through all functions in turn.',
      headers: ['functional', 'vector'],
      write: cpp`class Steps {
public:
    void add(const std::function<int(int)>& f) {
        steps_.push_back(f);
    }

    int run(int n) const {
        for (const auto& step : steps_) {
            n = step(n);
        }
        return n;
    }

private:
    std::vector<std::function<int(int)>> steps_;
};`,
      main: cpp`Steps s;
int bonus = 100;
s.add([](int n) { return n * 2; });
s.add([bonus](int n) { return n + bonus; });
std::cout << s.run(5) << " " << s.run(0) << "\n";`,
      hint: 'The private member is a `std::vector<std::function<int(int)>>`. In `run`, a loop calls each one with the answer of the one before.',
      shows: '110 100',
      calls: [['Steps{}.run(7)', 7]],
    }),
  ],
  questions: [
    mc('What is a lambda?', ['A function without a name, written on the spot', 'A Greek vector', 'A class', 'A loop'], 0, 'You can keep it in a variable or hand it on.'),
    mc('What does this show?\n```\nauto f = [](int a, int b) { return a - b; };\nstd::cout << f(7, 2);\n```', ['5', '9', '-5', 'An error'], 0, 'It is called like any function.', gives('5', 'auto f = [](int a, int b) { return a - b; };\nstd::cout << f(7, 2);')),
    mc('What do the square brackets hold?', ['The variables from outside that the lambda may use', 'The parameters', 'The index', 'The answer'], 0, 'This is called capturing.', fails('capture', 'int x = 5;\nauto f = []() { return x; };\nstd::cout << f();')),
    mc('What is the difference between `[n]` and `[&n]`?', ['A copy, or the real variable', 'None', 'A number, or a text', 'One is faster'], 0, 'With `&`, the lambda can change it.'),
    mc('What does this show?\n```\nint n = 1;\nauto f = [n]() { return n; };\nn = 5;\nstd::cout << f();\n```', ['1', '5', '0', 'An error'], 0, 'The copy was made when the lambda was made.', gives('1', 'int n = 1;\nauto f = [n]() { return n; };\nn = 5;\nstd::cout << f();')),
    mc('What does the parameter `auto test` allow?', ['The caller can hand over any fitting function', 'The function tests itself', 'It takes only numbers', 'It has no type'], 0, 'For example a lambda.', fnGives('2', 'int count(const std::vector<int>& v, auto test) { int c = 0; for (int n : v) { if (test(n)) { c++; } } return c; }', 'std::cout << count({1, 5, 9}, [](int n) { return n > 3; });', V)),
    mc('Why should `multiplier` capture its parameter as a copy?', ['The parameter is gone when the function has ended', 'Copies are faster', 'References don\'t work with numbers', 'It makes no difference'], 0, 'A reference would point to nothing.'),
    mc('Which lambda tells whether a number is even?', ['[](int n) { return n % 2 == 0; }', '[](int n) { n % 2 == 0; }', '(int n) { return n / 2; }', '[n % 2 == 0]'], 0, 'Don\'t forget the `return`.'),
    qShort('How does a lambda begin if it captures nothing? Write the two characters.', '[]', 'Then come the round brackets.'),
  ],
})
