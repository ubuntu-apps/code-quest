// Text and vectors: Vectors and functions. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const V = ['vector']
const VS = ['string', 'vector']
const byConstRef = (name) => ['Takes the vector by const reference', matches(`\\b${name}\\s*\\(\\s*const\\s+std::vector<[^&]*&`)]
export default makeTopic({
  id: 'vector_functions',
  title: 'Vectors and functions',
  paragraphs: [
    'Vectors can be parameters and answers of functions. The three ways to take them are the ones you know from texts.',
    '**Only looking**: `const std::vector<int>&`. No copy is made, and nothing can change.',
    fnExample(cpp`int total(const std::vector<int>& values) {
    int sum = 0;
    for (int n : values) {
        sum += n;
    }
    return sum;
}`, cpp`std::vector<int> points = {12, 7, 20};
std::cout << total(points) << "\n";
std::cout << total({1, 2, 3}) << "\n";`, V),
    '**Changing the caller\'s vector**: `std::vector<int>&`, without `const`.',
    fnExample(cpp`void add_bonus(std::vector<int>& values, int bonus) {
    for (int& n : values) {
        n += bonus;
    }
}`, cpp`std::vector<int> points = {12, 7};
add_bonus(points, 100);
std::cout << points[0] << " " << points[1] << "\n";`, V),
    '**Making a new one**: build it in the function and return it. C++ hands it over without copying all the values.',
    fnExample(cpp`std::vector<int> squares(int count) {
    std::vector<int> result;
    for (int i = 1; i <= count; i++) {
        result.push_back(i * i);
    }
    return result;
}`, cpp`for (int n : squares(5)) {
    std::cout << n << " ";
}
std::cout << "\n";`, V),
    'Two vectors can be compared with `==`: they are equal if they have the same values in the same order.',
    'Always think of the empty vector. What should `largest({})` give? There is no good answer, so either say that the caller must not do this, or return a value that has been agreed on.',
  ],
  sandboxCode: fnProgram(cpp`void show(const std::vector<int>& values) {
    for (int n : values) {
        std::cout << n << " ";
    }
    std::cout << "\n";
}`, cpp`show({3, 1, 4});
show({});
show({7});`, V),
  sandboxSnippets: [
    snippet('Only the even ones', fnProgram(cpp`std::vector<int> evens(const std::vector<int>& values) {
    std::vector<int> result;
    for (int n : values) {
        if (n % 2 == 0) {
            result.push_back(n);
        }
    }
    return result;
}`, cpp`std::cout << evens({1, 2, 3, 4, 6}).size() << "\n";`, V)),
    snippet('Equal?', fnProgram('// Nothing here', cpp`std::vector<int> a = {1, 2}, b = {1, 2}, c = {2, 1};
std::cout << std::boolalpha << (a == b) << " " << (a == c) << "\n";`, V)),
    snippet('const protects', fnProgram(cpp`// Shows an error: values is const.
void clear_all(const std::vector<int>& values) {
    values.clear();
}`, 'clear_all({1, 2});', V)),
  ],
  readMore: CPPREF('container/vector', 'cppreference: std::vector'),
  challenges: [
    fnTask('easy', 'Show them all', {
      prompt: 'Write `show`, which takes a vector of `int` by `const` reference and shows the values with a space after each, then ends the line.',
      headers: V,
      write: cpp`void show(const std::vector<int>& values) {
    for (int n : values) {
        std::cout << n << " ";
    }
    std::cout << "\n";
}`,
      main: cpp`show({3, 1, 4});
show({10, 20});`,
      hint: '`void show(const std::vector<int>& values)`',
      shows: '3 1 4\n10 20',
      again: { swap: [['{10, 20}', '{7}']], shows: '3 1 4\n7' },
      tests: [byConstRef('show')],
    }),
    fnTask('easy', 'The total', {
      prompt: 'Write `total`, which returns the sum of a vector of `int`.',
      headers: V,
      write: cpp`int total(const std::vector<int>& values) {
    int sum = 0;
    for (int n : values) {
        sum += n;
    }
    return sum;
}`,
      main: cpp`std::cout << total({12, 7, 20}) << "\n";`,
      hint: 'A sum that starts at 0, a loop, and `return sum;`.',
      shows: '39',
      calls: [['total({})', 0], ['total({-5, 5, 1})', 1]],
      tests: [byConstRef('total')],
    }),
    fnTask('easy', 'All to zero', {
      prompt: 'Write `reset`, which sets every value of the caller\'s vector to 0. The size stays.',
      headers: V,
      write: cpp`void reset(std::vector<int>& values) {
    for (int& n : values) {
        n = 0;
    }
}`,
      main: cpp`std::vector<int> v = {5, 6, 7};
reset(v);
std::cout << v.size() << ": " << v[0] << v[1] << v[2] << "\n";`,
      hint: 'You need `&` twice: at the parameter and in the loop.',
      shows: '3: 000',
      tests: [after('std::vector<int> v = {1, 2}', 'reset(v)', 'v == std::vector<int>{0, 0}')],
    }),
    fnTask('medium', 'The average', {
      prompt: 'Write `average`, which returns the average of a vector of `int` as a `double`, or 0 if it is empty.',
      headers: V,
      write: cpp`double average(const std::vector<int>& values) {
    if (values.empty()) {
        return 0;
    }
    double sum = 0;
    for (int n : values) {
        sum += n;
    }
    return sum / values.size();
}`,
      main: cpp`std::cout << average({7, 8}) << "\n";`,
      hint: 'First the empty vector. With `double sum`, dividing keeps the decimals.',
      shows: '7.5',
      calls: [['average({})', 0], ['average({-1, -2, -6})', -3], ['average({5})', 5]],
      tests: [byConstRef('average')],
    }),
    fnTask('medium', 'From here to there', {
      prompt: 'Write `range`, which returns a vector with all whole numbers from `first` to `last`. If `first` is larger, it is empty.',
      headers: V,
      write: cpp`std::vector<int> range(int first, int last) {
    std::vector<int> result;
    for (int i = first; i <= last; i++) {
        result.push_back(i);
    }
    return result;
}`,
      main: cpp`for (int n : range(3, 6)) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Start with an empty `std::vector<int> result;`, fill it with `push_back` and return it.',
      shows: '3 4 5 6',
      calls: [['range(1, 3)', 'std::vector<int>{1, 2, 3}'], ['range(2, 1).empty()', true], ['range(-1, -1)', 'std::vector<int>{-1}']],
    }),
    fnTask('medium', 'Only the good ones', {
      prompt: 'Write `at_least`, which takes a vector and a limit and returns a new vector with all values that aren\'t below the limit, in the same order.',
      headers: V,
      write: cpp`std::vector<int> at_least(const std::vector<int>& values, int limit) {
    std::vector<int> result;
    for (int n : values) {
        if (n >= limit) {
            result.push_back(n);
        }
    }
    return result;
}`,
      main: cpp`for (int n : at_least({40, 72, 50, 91}, 50)) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Go through the values and `push_back` those with `n >= limit`.',
      shows: '72 50 91',
      calls: [['at_least({1, 2}, 5).empty()', true], ['at_least({5, 4, 5}, 5)', 'std::vector<int>{5, 5}']],
      tests: [byConstRef('at_least')],
    }),
    fnTask('hard', 'The other way round', {
      prompt: 'Write `reverse`, which turns the caller\'s vector round by swapping values. Don\'t make a second vector.',
      headers: V,
      write: cpp`void reverse(std::vector<int>& values) {
    for (std::size_t i = 0; i < values.size() / 2; i++) {
        std::swap(values[i], values[values.size() - 1 - i]);
    }
}`,
      main: cpp`std::vector<int> v = {1, 2, 3, 4, 5};
reverse(v);
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Swap `values[i]` with `values[values.size() - 1 - i]`, but only up to the middle. Otherwise you swap everything back.',
      shows: '5 4 3 2 1',
      tests: [after('std::vector<int> v = {1, 2}', 'reverse(v)', 'v == std::vector<int>{2, 1}'), after('std::vector<int> v', 'reverse(v)', 'v.empty()'), after('std::vector<int> v = {1, 2, 3, 4}', 'reverse(v)', 'v == std::vector<int>{4, 3, 2, 1}')],
    }),
    fnTask('hard', 'Running total', {
      prompt: 'Write `running_total`, which returns a new vector: each value is the sum of all values up to that place. {3, 1, 4} gives {3, 4, 8}.',
      headers: V,
      write: cpp`std::vector<int> running_total(const std::vector<int>& values) {
    std::vector<int> result;
    int sum = 0;
    for (int n : values) {
        sum += n;
        result.push_back(sum);
    }
    return result;
}`,
      main: cpp`for (int n : running_total({3, 1, 4})) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Keep a sum, and add it to the new vector after each value.',
      shows: '3 4 8',
      calls: [['running_total({})', 'std::vector<int>{}'], ['running_total({5, -5, 2})', 'std::vector<int>{5, 0, 2}']],
      tests: [byConstRef('running_total')],
    }),
    fnTask('expert', 'Join two sorted lists', {
      prompt: 'Write `merge`, which takes two vectors that are already in order, and returns one with all values, in order too. Go through both at the same time.',
      headers: V,
      write: cpp`std::vector<int> merge(const std::vector<int>& a, const std::vector<int>& b) {
    std::vector<int> result;
    std::size_t i = 0, j = 0;
    while (i < a.size() || j < b.size()) {
        if (j == b.size() || (i < a.size() && a[i] <= b[j])) {
            result.push_back(a[i]);
            i++;
        } else {
            result.push_back(b[j]);
            j++;
        }
    }
    return result;
}`,
      main: cpp`for (int n : merge({1, 4, 9}, {2, 3, 10, 11})) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Two indexes, `i` and `j`. Take from `a` if `b` is used up, or if `a` still has values and `a[i] <= b[j]`. Otherwise take from `b`.',
      shows: '1 2 3 4 9 10 11',
      calls: [['merge({}, {5})', 'std::vector<int>{5}'], ['merge({5}, {})', 'std::vector<int>{5}'], ['merge({2, 2}, {2})', 'std::vector<int>{2, 2, 2}'], ['merge({}, {}).empty()', true]],
    }),
    fnTask('expert', 'Every one only once', {
      prompt: 'Write `contains` (is a text in a vector of texts?) and `unique`, which returns the texts without repeats, in the order in which they first came.',
      headers: VS,
      write: cpp`bool contains(const std::vector<std::string>& list, const std::string& wanted) {
    for (const std::string& s : list) {
        if (s == wanted) {
            return true;
        }
    }
    return false;
}

std::vector<std::string> unique(const std::vector<std::string>& list) {
    std::vector<std::string> result;
    for (const std::string& s : list) {
        if (!contains(result, s)) {
            result.push_back(s);
        }
    }
    return result;
}`,
      main: cpp`std::vector<std::string> words = {"tea", "milk", "tea", "bread", "milk"};
for (const std::string& word : unique(words)) {
    std::cout << word << "\n";
}`,
      hint: 'In `unique`, add a text only if `!contains(result, s)`.',
      shows: 'tea\nmilk\nbread',
      calls: [['contains({"a", "b"}, "b")', true], ['contains({}, "b")', false], ['unique({"a", "a"}).size()', 1], ['unique({}).empty()', true]],
    }),
  ],
  questions: [
    mc('Which parameter suits a function that only adds up the values?', ['const std::vector<int>& v', 'std::vector<int> v', 'std::vector<int>& v', 'int v'], 0, 'No copy, no changes.'),
    mc('What happens with `void f(std::vector<int> v) { v.push_back(1); }`?', ['Only the copy grows', 'The caller\'s vector grows', 'It doesn\'t compile', 'v gets empty'], 0, 'The `&` is missing.', fnGives('0', 'void f(std::vector<int> v) { v.push_back(1); }', cpp`std::vector<int> a;
f(a);
std::cout << a.size();`, V)),
    mc('How does a function give back many values?', ['It returns a std::vector', 'With several return lines', 'With void', 'It can\'t'], 0, 'The type is, for example, `std::vector<int>`.'),
    mc('What does `std::vector<int>{1, 2} == std::vector<int>{2, 1}` give?', ['false', 'true', 'An error', '2'], 0, 'The order counts.', fnGives('0', 'void nothing() {}', 'std::cout << (std::vector<int>{1, 2} == std::vector<int>{2, 1});', V)),
    mc('When you turn a vector round by swapping, how far does the loop go?', ['To the middle', 'To the end', 'To the second to last', 'To the third'], 0, 'After the middle, everything would be swapped back.'),
    mc('Why check `values.empty()` in `average`?', ['Otherwise you divide by 0', 'Otherwise it is slow', 'An empty vector doesn\'t exist', 'To save memory'], 0, 'The size of an empty vector is 0.'),
    mc('Can you call `int total(const std::vector<int>& v)` as `total({1, 2, 3})`?', ['Yes', 'No, only with a variable', 'Only with push_back', 'Only with one value'], 0, 'The list becomes a vector for the time of the call.', fnGives('3', 'int count(const std::vector<int>& v) { return static_cast<int>(v.size()); }', 'std::cout << count({1, 2, 3});', V)),
    mc('To change all values of the caller\'s vector in a loop, where do you need `&`?', ['At the parameter and in the for', 'Only at the parameter', 'Only in the for', 'Nowhere'], 0, 'Without either one, you change copies.'),
    qShort('Which word makes sure that a function can\'t change its vector?', 'const', 'As in `const std::vector<int>& v`.'),
  ],
})
