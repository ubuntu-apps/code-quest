// The standard library: Asking and counting. Lesson, Try-it snippets, challenges and quiz.
import { avoids, cpp, CPPREF, exampleWith, fails, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const AV = ['algorithm', 'vector']
const ASV = ['algorithm', 'string', 'vector']
const noLoop = ['Without a loop of your own', avoids('for (')]
export default makeTopic({
  id: 'algorithms_find',
  title: 'Asking and counting',
  paragraphs: [
    'You have written the loops for searching and counting many times. The library has them ready in `<algorithm>`. You only say **what** you want, with a lambda.',
    exampleWith(AV, cpp`std::vector<int> ages = {9, 14, 11, 17};
std::cout << std::ranges::count_if(ages, [](int a) { return a >= 12; }) << "\n";
std::cout << std::boolalpha;
std::cout << std::ranges::any_of(ages, [](int a) { return a > 16; }) << "\n";
std::cout << std::ranges::all_of(ages, [](int a) { return a > 9; }) << "\n";`),
    '`any_of`: is there at least one? `all_of`: does it hold for all? `none_of`: for none? To count one certain value, `std::ranges::count(v, 5)` is enough.',
    '`std::ranges::find` and `find_if` don\'t return the value, but its **place**, called an **iterator**. If nothing was found, it is `v.end()`, the place just after the last value. A star in front, `*it`, gives the value there:',
    exampleWith(AV, cpp`std::vector<int> v = {5, 8, 12, 7};
auto it = std::ranges::find_if(v, [](int n) { return n > 6; });
if (it != v.end()) {
    std::cout << *it << " at index " << it - v.begin() << "\n";
}`),
    '**Always compare with `end()` first.** At `end()` there is no value, and `*it` would read outside the vector.',
    '`std::ranges::max(v)` and `min(v)` give the largest and smallest value, `max_element` its place. The vector must not be empty.',
    'You will also see the older form with two places: `std::count_if(v.begin(), v.end(), test)`. It does the same, and can work on a part of the vector.',
  ],
  sandboxCode: programWith(ASV, cpp`std::vector<std::string> words = {"tea", "coffee", "milk"};
auto it = std::ranges::find(words, "coffee");
if (it == words.end()) {
    std::cout << "not there\n";
} else {
    std::cout << "at index " << it - words.begin() << "\n";
    *it = "cocoa";
}
std::cout << words[1] << "\n";`),
  sandboxSnippets: [
    snippet('Largest and its place', programWith(AV, cpp`std::vector<int> v = {5, 12, 8};
std::cout << std::ranges::max(v) << "\n";
auto it = std::ranges::max_element(v);
std::cout << *it << " at " << it - v.begin() << "\n";`)),
    snippet('Empty lists', programWith(AV, cpp`std::vector<int> none;
auto positive = [](int n) { return n > 0; };
std::cout << std::boolalpha << std::ranges::any_of(none, positive) << " ";
std::cout << std::ranges::all_of(none, positive) << "\n";`)),
    snippet('Not checked', programWith(AV, cpp`// Shows an error: 9 isn't there, so it is end(), and there is no value.
std::vector<int> v = {5, 8};
auto it = std::ranges::find(v, 9);
std::cout << *it << "\n";`)),
  ],
  readMore: CPPREF('algorithm', 'cppreference: algorithms'),
  challenges: [
    inMain('easy', 'How many are cold?', {
      prompt: 'Show how many degrees are below 0, with `std::ranges::count_if`.',
      headers: AV,
      given: cpp`std::vector<int> degrees = {3, -2, 0, -7, 5};`,
      add: cpp`std::cout << std::ranges::count_if(degrees, [](int d) { return d < 0; }) << "\n";`,
      hint: '`std::ranges::count_if(degrees, [](int d) { return d < 0; })`',
      shows: '2',
      again: { swap: [['{3, -2, 0, -7, 5}', '{1}']], shows: '0' },
      tests: [noLoop],
    }),
    inMain('easy', 'Any and all', {
      prompt: 'Show two answers with a space between, as `true` or `false`: Is there a mark below 5? Are all marks at least 4?',
      headers: AV,
      given: cpp`std::vector<int> marks = {8, 4, 9};`,
      add: cpp`std::cout << std::boolalpha << std::ranges::any_of(marks, [](int m) { return m < 5; }) << " "
          << std::ranges::all_of(marks, [](int m) { return m >= 4; }) << "\n";`,
      hint: '`std::ranges::any_of` and `std::ranges::all_of`, each with a lambda. And don\'t forget `std::boolalpha`.',
      shows: 'true true',
      again: [{ swap: [['{8, 4, 9}', '{3, 9}']], shows: 'true false' }, { swap: [['{8, 4, 9}', '{9}']], shows: 'false true' }],
      tests: [noLoop],
    }),
    inMain('easy', 'Coldest and warmest', {
      prompt: 'Show the smallest and the largest value, with a space between, without a loop.',
      headers: AV,
      given: cpp`std::vector<int> degrees = {18, 21, 16, 19};`,
      add: cpp`std::cout << std::ranges::min(degrees) << " " << std::ranges::max(degrees) << "\n";`,
      hint: '`std::ranges::min(degrees)`',
      shows: '16 21',
      again: { swap: [['{18, 21, 16, 19}', '{-5}']], shows: '-5 -5' },
      tests: [noLoop],
    }),
    fnTask('medium', 'The index of a word', {
      prompt: 'Write `index_of`, which returns the index of a text in a vector, or -1. Use `std::ranges::find`.',
      headers: ASV,
      write: cpp`int index_of(const std::vector<std::string>& list, const std::string& wanted) {
    auto it = std::ranges::find(list, wanted);
    if (it == list.end()) {
        return -1;
    }
    return static_cast<int>(it - list.begin());
}`,
      main: cpp`std::cout << index_of({"tea", "coffee", "milk"}, "milk") << "\n";`,
      hint: 'If `it` is `list.end()`, it isn\'t there. Otherwise the index is `it - list.begin()`.',
      shows: '2',
      calls: [['index_of({"a"}, "b")', -1], ['index_of({}, "b")', -1], ['index_of({"b", "b"}, "b")', 0]],
      tests: [noLoop],
    }),
    fnTask('medium', 'The first long word', {
      prompt: 'Write `first_longer`, which returns the first text with more than `length` characters, or an empty text if there is none.',
      headers: ASV,
      write: cpp`std::string first_longer(const std::vector<std::string>& list, std::size_t length) {
    auto it = std::ranges::find_if(list, [length](const std::string& s) { return s.size() > length; });
    return it == list.end() ? "" : *it;
}`,
      main: cpp`std::cout << first_longer({"tea", "coffee", "chocolate"}, 4) << "\n";`,
      hint: 'The lambda must capture `length`. Check for `list.end()` before you write `*it`.',
      shows: 'coffee',
      calls: [['first_longer({"a", "b"}, 1)', '""'], ['first_longer({}, 0)', '""'], ['first_longer({"a", "bb"}, 1)', '"bb"']],
      tests: [noLoop],
    }),
    fnTask('medium', 'A good password', {
      prompt: 'Write `is_strong`: a password is strong if it has at least 8 characters, any digit, any capital letter, and no space. A text can be searched just like a vector.',
      headers: ['algorithm', 'cctype', 'string'],
      write: cpp`bool is_strong(const std::string& password) {
    return password.size() >= 8
        && std::ranges::any_of(password, [](char c) { return std::isdigit(c); })
        && std::ranges::any_of(password, [](char c) { return std::isupper(c); })
        && std::ranges::none_of(password, [](char c) { return c == ' '; });
}`,
      main: cpp`std::cout << std::boolalpha << is_strong("Tea4Everyone") << " " << is_strong("tea") << "\n";`,
      hint: 'Four conditions with `&&`: the size, twice `any_of`, once `none_of`.',
      shows: 'true false',
      calls: [['is_strong("teaforeveryone1")', false], ['is_strong("Teaforeveryone")', false], ['is_strong("Tea 4 Everyone")', false], ['is_strong("ABCDEFG8")', true]],
      tests: [noLoop],
    }),
    fnTask('hard', 'Find the student', {
      prompt: 'Write `points_of`, which returns the points of the student with a certain name, or -1, and `best_name`, which returns the name with the most points (the list is never empty). `std::ranges::max_element` may be told which member counts, just like the sort: `std::ranges::max_element(group, {}, &Student::points)`.',
      headers: ASV,
      above: cpp`struct Student {
    std::string name;
    int points = 0;
};`,
      write: cpp`int points_of(const std::vector<Student>& group, const std::string& name) {
    auto it = std::ranges::find(group, name, &Student::name);
    return it == group.end() ? -1 : it->points;
}

std::string best_name(const std::vector<Student>& group) {
    return std::ranges::max_element(group, {}, &Student::points)->name;
}`,
      main: cpp`std::vector<Student> group = {{"Ana", 71}, {"Ben", 88}, {"Kim", 64}};
std::cout << points_of(group, "Kim") << " " << points_of(group, "Zoe") << " " << best_name(group) << "\n";`,
      hint: 'With an iterator, you reach a member by an arrow: `it->points` is short for `(*it).points`.',
      shows: '64 -1 Ben',
      calls: [['best_name({{"a", 1}, {"b", 1}})', '"a"'], ['points_of({}, "x")', -1]],
      tests: [noLoop],
    }),
    fnTask('hard', 'Is it a prime?', {
      prompt: 'Write `is_prime` without a loop. `std::views::iota(2, n)` stands for all numbers from 2 up to, but not including, `n`, and can be given to `none_of` like a vector. It needs `<ranges>`.',
      headers: ['algorithm', 'ranges'],
      write: cpp`bool is_prime(int n) {
    return n >= 2 && std::ranges::none_of(std::views::iota(2, n), [n](int d) { return n % d == 0; });
}`,
      main: cpp`std::cout << std::boolalpha << is_prime(97) << " " << is_prime(91) << "\n";`,
      hint: 'A number is prime if none of the numbers from 2 to n - 1 divides it. Deal with everything below 2 first.',
      shows: 'true false',
      calls: [['is_prime(2)', true], ['is_prime(1)', false], ['is_prime(0)', false], ['is_prime(9)', false], ['is_prime(-7)', false]],
      tests: [noLoop],
    }),
    fnTask('expert', 'Balanced?', {
      prompt: 'Write `same_count`, which returns whether two tests are true for equally many values of a vector: for example as many even as odd ones. The caller hands over both tests.',
      headers: AV,
      write: cpp`bool same_count(const std::vector<int>& values, auto first, auto second) {
    return std::ranges::count_if(values, first) == std::ranges::count_if(values, second);
}`,
      main: cpp`auto even = [](int n) { return n % 2 == 0; };
auto odd = [](int n) { return n % 2 != 0; };
std::cout << std::boolalpha << same_count({1, 2, 3, 4}, even, odd) << " " << same_count({1, 2, 3}, even, odd) << "\n";`,
      hint: 'The parameters `auto first, auto second` can be handed on to `count_if`.',
      shows: 'true false',
      calls: [['same_count({}, [](int) { return true; }, [](int) { return false; })', true]],
      tests: [noLoop],
    }),
    fnTask('expert', 'A mistake in the order', {
      prompt: 'Write `first_drop`, which returns the index of the first value that is smaller than the one before it, or -1 if the vector goes up all the way. `std::ranges::is_sorted_until` returns the place where the order ends.',
      headers: AV,
      write: cpp`int first_drop(const std::vector<int>& values) {
    auto it = std::ranges::is_sorted_until(values);
    return it == values.end() ? -1 : static_cast<int>(it - values.begin());
}`,
      main: cpp`std::cout << first_drop({1, 3, 7, 6, 9}) << "\n";`,
      hint: 'It returns `end()` if everything is in order.',
      shows: '3',
      calls: [['first_drop({})', -1], ['first_drop({1, 1, 2})', -1], ['first_drop({2, 1})', 1]],
      tests: [noLoop],
    }),
  ],
  questions: [
    mc('What does `std::ranges::count_if(v, test)` return?', ['For how many values the test is true', 'Whether any value passes', 'The first value that passes', 'The sum'], 0, 'The test is usually a lambda.', gives('2', cpp`std::vector<int> v = {1, 5, 9};
std::cout << std::ranges::count_if(v, [](int n) { return n > 3; });`, AV)),
    mc('What does `std::ranges::find` return if nothing was found?', ['v.end()', '-1', '0', 'false'], 0, 'Compare with it before you use the answer.'),
    mc('What is `v.end()`?', ['The place just after the last value', 'The last value', 'The size', 'The largest value'], 0, 'There is no value there.', fails('heap', cpp`std::vector<int> v = {1};
std::cout << *v.end();`, ['vector'])),
    mc('How do you get the value at the iterator `it`?', ['*it', 'it', 'it[]', '&it'], 0, 'The star leads to the value.', gives('7', cpp`std::vector<int> v = {7, 8};
auto it = v.begin();
std::cout << *it;`, ['vector'])),
    mc('How do you get the index from an iterator?', ['it - v.begin()', 'it + v.begin()', '*it', 'it.index()'], 0, 'The number of steps from the start.'),
    mc('What does `all_of` give for an empty vector?', ['true', 'false', 'An error', '0'], 0, 'There is no value that breaks the rule.', gives('1', cpp`std::vector<int> v;
std::cout << std::ranges::all_of(v, [](int) { return false; });`, AV)),
    mc('What is `it->name`?', ['The member name of the object at the place it', 'A comparison', 'A new name', 'A mistake'], 0, 'Short for `(*it).name`.'),
    mc('What is good about these ready functions?', ['Their names say what is meant, and they are tested', 'They work without a vector', 'They are shorter than any loop', 'They change the vector'], 0, 'Whoever reads `any_of` knows at once what it is about.'),
    qShort('Which of `any_of`, `all_of` and `none_of` answers "is there at least one"?', 'any_of', 'At least one is enough.'),
  ],
})
