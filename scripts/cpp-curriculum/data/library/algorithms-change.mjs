// The standard library: Sorting and changing. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, cpp, CPPREF, exampleWith, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const AV = ['algorithm', 'vector']
const ASV = ['algorithm', 'string', 'vector']
const noLoop = ['Without a loop of your own', avoids('for (')]
export default makeTopic({
  id: 'algorithms_change',
  title: 'Sorting and changing',
  paragraphs: [
    'Sorting by your own rule needs one lambda. It gets two values and says whether the first belongs **before** the second:',
    exampleWith(ASV, cpp`std::vector<std::string> words = {"coffee", "tea", "milk"};
std::ranges::sort(words, [](const std::string& a, const std::string& b) {
    return a.size() < b.size();
});
for (const std::string& w : words) {
    std::cout << w << " ";
}
std::cout << "\n";`),
    'Use `<` or `>` for this, never `<=`. For two equal values, neither belongs before the other, so the answer must be `false`.',
    '`std::ranges::transform` sends every value through a function and writes the answers somewhere, here back into the same vector:',
    exampleWith(AV, cpp`std::vector<int> v = {1, 2, 3};
std::ranges::transform(v, v.begin(), [](int n) { return n * n; });
std::cout << v[0] << " " << v[1] << " " << v[2] << "\n";`),
    '`std::accumulate` from `<numeric>` adds everything up, beginning with a start value: `std::accumulate(v.begin(), v.end(), 0)`. For decimals, start with `0.0`, otherwise it calculates in whole numbers.',
    '`std::erase_if(v, test)` removes everything for which the test is true. That is much easier than the loop with `erase` that you wrote before.',
    'And some short ones: `std::ranges::reverse(v)` turns the order round, `std::ranges::fill(v, 0)` sets everything to 0, `std::ranges::replace(v, 1, 9)` makes each 1 a 9.',
  ],
  sandboxCode: programWith(['algorithm', 'numeric', 'vector'], cpp`std::vector<int> v = {5, 12, 8, 21, 3};
std::erase_if(v, [](int n) { return n < 6; });
std::ranges::sort(v, [](int a, int b) { return a > b; });
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\nsum " << std::accumulate(v.begin(), v.end(), 0) << "\n";`),
  sandboxSnippets: [
    snippet('Start with 0 or 0.0', programWith(['numeric', 'vector'], cpp`std::vector<double> v = {0.5, 0.5, 1.5};
std::cout << std::accumulate(v.begin(), v.end(), 0) << "\n";
std::cout << std::accumulate(v.begin(), v.end(), 0.0) << "\n";`)),
    snippet('Two rules', programWith(ASV, cpp`std::vector<std::string> v = {"milk", "tea", "jam", "egg"};
std::ranges::sort(v, [](const std::string& a, const std::string& b) {
    if (a.size() != b.size()) {
        return a.size() < b.size();
    }
    return a < b;
});
for (const std::string& s : v) {
    std::cout << s << " ";
}
std::cout << "\n";`)),
    snippet('A text too', programWith(['algorithm', 'string'], cpp`std::string s = "stressed";
std::ranges::reverse(s);
std::cout << s << "\n";`)),
  ],
  readMore: CPPREF('algorithm/ranges/transform', 'cppreference: std::ranges::transform'),
  challenges: [
    inMain('easy', 'By length', {
      prompt: 'Sort the words by their length, the longest first. They are shown afterwards.',
      headers: ASV,
      starter: cpp`std::vector<std::string> words = {"tea", "coffee", "milk"};
// Sort here

for (const std::string& w : words) {
    std::cout << w << " ";
}
std::cout << "\n";`,
      answer: cpp`std::vector<std::string> words = {"tea", "coffee", "milk"};
std::ranges::sort(words, [](const std::string& a, const std::string& b) { return a.size() > b.size(); });

for (const std::string& w : words) {
    std::cout << w << " ";
}
std::cout << "\n";`,
      hint: 'The lambda returns `a.size() > b.size()`.',
      shows: 'coffee milk tea',
      again: { swap: [['"milk"', '"chocolate"']], shows: 'chocolate coffee tea' },
    }),
    inMain('easy', 'Add it up', {
      prompt: 'Show the sum of all prices, without a loop. Watch the start value.',
      headers: ['numeric', 'vector'],
      given: cpp`std::vector<double> prices = {2.5, 0.75, 3};`,
      add: cpp`std::cout << std::accumulate(prices.begin(), prices.end(), 0.0) << "\n";`,
      hint: '`std::accumulate(prices.begin(), prices.end(), 0.0)`',
      shows: '6.25',
      again: { swap: [['{2.5, 0.75, 3}', '{0.5, 0.25}']], shows: '0.75' },
      tests: [noLoop],
    }),
    inMain('easy', 'Away with the zeros', {
      prompt: 'Remove all values that are 0 or less, with `std::erase_if`. Then show the size.',
      headers: ['vector'],
      given: cpp`std::vector<int> v = {5, 0, -3, 8, 0, 1};`,
      add: cpp`std::erase_if(v, [](int n) { return n <= 0; });
std::cout << v.size() << "\n";`,
      hint: '`std::erase_if(v, [](int n) { return n <= 0; });`',
      shows: '3',
      again: { swap: [['{5, 0, -3, 8, 0, 1}', '{0, 0}']], shows: '0' },
      tests: [noLoop],
    }),
    fnTask('medium', 'In capital letters', {
      prompt: 'Write `upper`, which returns a text in capital letters, with `std::ranges::transform`. The answer of `std::toupper` is an `int`, so turn it into a `char`.',
      headers: ['algorithm', 'cctype', 'string'],
      write: cpp`std::string upper(std::string text) {
    std::ranges::transform(text, text.begin(), [](char c) { return static_cast<char>(std::toupper(c)); });
    return text;
}`,
      main: cpp`std::cout << upper("hello you") << "\n";`,
      hint: 'Take the text by copy, change the copy, and return it.',
      shows: 'HELLO YOU',
      calls: [['upper("")', '""'], ['upper("a1B")', '"A1B"']],
      tests: [noLoop],
    }),
    fnTask('medium', 'From words to lengths', {
      prompt: 'Write `lengths`, which returns a vector with the length of every word. Make a result vector of the right size first, and let `std::ranges::transform` fill it.',
      headers: ASV,
      write: cpp`std::vector<int> lengths(const std::vector<std::string>& words) {
    std::vector<int> result(words.size());
    std::ranges::transform(words, result.begin(), [](const std::string& w) { return static_cast<int>(w.size()); });
    return result;
}`,
      main: cpp`std::vector<int> v = lengths({"tea", "coffee", "a"});
std::cout << v[0] << " " << v[1] << " " << v[2] << "\n";`,
      hint: '`std::vector<int> result(words.size());` and then `std::ranges::transform(words, result.begin(), ...)`.',
      shows: '3 6 1',
      calls: [['lengths({}).empty()', true], ['lengths({"", "ab"})', 'std::vector<int>{0, 2}']],
      tests: [noLoop],
    }),
    fnTask('medium', 'A palindrome', {
      prompt: 'Write `is_palindrome`, which returns whether a text reads the same from both ends. Only letters count, small and capital ones as the same: `Never odd or even`. Use `std::erase_if` and `std::ranges::reverse`.',
      headers: ['algorithm', 'cctype', 'string'],
      write: cpp`bool is_palindrome(std::string text) {
    std::erase_if(text, [](char c) { return !std::isalpha(c); });
    std::ranges::transform(text, text.begin(), [](char c) { return static_cast<char>(std::tolower(c)); });
    std::string backwards = text;
    std::ranges::reverse(backwards);
    return text == backwards;
}`,
      main: cpp`std::cout << std::boolalpha << is_palindrome("Never odd or even") << "\n";`,
      hint: 'Remove what isn\'t a letter, make small letters, turn a copy round, and compare.',
      shows: 'true',
      calls: [['is_palindrome("hello")', false], ['is_palindrome("")', true], ['is_palindrome("Was it a car or a cat I saw?")', true]],
      tests: [noLoop],
    }),
    fnTask('hard', 'By points, then by name', {
      prompt: 'Write `rank`, which sorts the caller\'s list: most points first, and with equal points by the alphabet.',
      headers: ASV,
      above: cpp`struct Player {
    std::string name;
    int points = 0;
};`,
      write: cpp`void rank(std::vector<Player>& players) {
    std::ranges::sort(players, [](const Player& a, const Player& b) {
        if (a.points != b.points) {
            return a.points > b.points;
        }
        return a.name < b.name;
    });
}`,
      main: cpp`std::vector<Player> players = {{"Kim", 5}, {"Ben", 9}, {"Ana", 5}};
rank(players);
for (const Player& p : players) {
    std::cout << p.name << " " << p.points << "\n";
}`,
      hint: 'If the points differ, they decide. Otherwise the names do.',
      shows: 'Ben 9\nAna 5\nKim 5',
      tests: [after('std::vector<Player> v = {{"b", 1}, {"a", 1}, {"c", 1}}', 'rank(v)', 'v[0].name == "a" && v[2].name == "c"')],
    }),
    fnTask('hard', 'Everything multiplied', {
      prompt: '`std::accumulate` takes a function as a fourth argument, which joins the result so far with the next value. Write `product`, which returns the product of all values (1 for none), and `joined`, which joins texts with `-`.',
      headers: ['numeric', 'string', 'vector'],
      write: cpp`int product(const std::vector<int>& values) {
    return std::accumulate(values.begin(), values.end(), 1, [](int a, int b) { return a * b; });
}

std::string joined(const std::vector<std::string>& texts) {
    return std::accumulate(texts.begin(), texts.end(), std::string(), [](const std::string& so_far, const std::string& next) {
        return so_far.empty() ? next : so_far + "-" + next;
    });
}`,
      main: cpp`std::cout << product({2, 3, 7}) << " " << joined({"a", "b", "c"}) << "\n";`,
      hint: 'The start value of `product` is 1. For texts, start with `std::string()`, and put the `-` only if there is something already.',
      shows: '42 a-b-c',
      calls: [['product({})', 1], ['product({5, 0})', 0], ['joined({})', '""'], ['joined({"x"})', '"x"']],
      tests: [noLoop],
    }),
    fnTask('expert', 'Without the best and the worst', {
      prompt: 'Judges give marks. The lowest and the highest one don\'t count (one of each). Write `fair_average`, which returns the average of the rest. With fewer than three marks, return 0. No loops.',
      headers: ['algorithm', 'numeric', 'vector'],
      write: cpp`double fair_average(std::vector<double> marks) {
    if (marks.size() < 3) {
        return 0;
    }
    std::ranges::sort(marks);
    return std::accumulate(marks.begin() + 1, marks.end() - 1, 0.0) / (marks.size() - 2);
}`,
      main: cpp`std::cout << fair_average({9, 7.5, 8.5, 2, 8}) << "\n";`,
      hint: 'Sort a copy. Then add up from `marks.begin() + 1` to `marks.end() - 1`.',
      shows: '8',
      calls: [['fair_average({1, 2})', 0], ['fair_average({5, 5, 5})', 5], ['fair_average({10, 1, 4})', 4]],
      tests: [noLoop],
    }),
    fnTask('expert', 'The nearest numbers', {
      prompt: 'Write `nearest`, which returns the `k` values that are nearest to a number, the nearest first. If two are equally far away, the smaller one comes first. If there are fewer than `k`, return all of them.',
      headers: ['algorithm', 'cstdlib', 'vector'],
      write: cpp`std::vector<int> nearest(std::vector<int> values, int to, std::size_t k) {
    std::ranges::sort(values, [to](int a, int b) {
        int from_a = std::abs(a - to), from_b = std::abs(b - to);
        return from_a != from_b ? from_a < from_b : a < b;
    });
    if (values.size() > k) {
        values.resize(k);
    }
    return values;
}`,
      main: cpp`for (int n : nearest({1, 20, 9, 12, 15}, 10, 3)) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Sort by `std::abs(a - to)`. The lambda captures `to`. Then keep only the first `k` with `resize`.',
      shows: '9 12 15',
      calls: [['nearest({8, 12}, 10, 1)', 'std::vector<int>{8}'], ['nearest({}, 1, 5).empty()', true], ['nearest({3, 1, 2}, 0, 9)', 'std::vector<int>{1, 2, 3}'], ['nearest({3}, 0, 0).empty()', true]],
    }),
  ],
  questions: [
    mc('What does the lambda for `std::ranges::sort` answer?', ['Whether the first value belongs before the second', 'Which value is larger', 'Whether both are equal', 'The new order'], 0, 'A `bool` for each pair.', gives('931', cpp`std::vector<int> v = {3, 9, 1};
std::ranges::sort(v, [](int a, int b) { return a > b; });
for (int n : v) { std::cout << n; }`, AV)),
    mc('Why `<` and not `<=` in it?', ['For equal values the answer must be false', '<= is slower', '<= sorts backwards', 'It makes no difference'], 0, 'Neither of two equal values belongs before the other.'),
    mc('What does `std::accumulate(v.begin(), v.end(), 0)` do with {0.5, 0.5}?', ['It gives 0, since it calculates in whole numbers', 'It gives 1', 'It gives 0.5', 'An error'], 0, 'The start value sets the type. Take `0.0`.', gives('0', cpp`std::vector<double> v = {0.5, 0.5};
std::cout << std::accumulate(v.begin(), v.end(), 0);`, ['numeric', 'vector'])),
    mc('What does `std::erase_if(v, test)` do?', ['It removes all values for which the test is true', 'It removes the first one', 'It keeps those for which the test is true', 'It empties v'], 0, 'No loop, and no trouble with the index.'),
    mc('What does `std::ranges::transform(v, v.begin(), f)` do?', ['It replaces every value by f(value)', 'It sorts v by f', 'It counts', 'It shows all values'], 0, 'The answers are written back from the start on.', gives('246', cpp`std::vector<int> v = {1, 2, 3};
std::ranges::transform(v, v.begin(), [](int n) { return n * 2; });
for (int n : v) { std::cout << n; }`, AV)),
    mc('Which start value fits a product?', ['1', '0', '10', 'The first value twice'], 0, 'With 0, everything would become 0.'),
    mc('How do you sort by points, and by name if they are equal?', ['Compare the points if they differ, otherwise the names', 'Sort only by name', 'Add both', 'That isn\'t possible'], 0, 'An `if` in the lambda.'),
    mc('Do these functions work with a `std::string` too?', ['Yes, it is a row of characters', 'No', 'Only sort', 'Only with capital letters'], 0, 'For example `std::ranges::reverse(text)`.', gives('abc', cpp`std::string s = "cab";
std::ranges::sort(s);
std::cout << s;`, ['algorithm', 'string'])),
    qShort('Which header has `std::accumulate`? Write it without the brackets.', 'numeric', '`#include <numeric>`'),
  ],
})
