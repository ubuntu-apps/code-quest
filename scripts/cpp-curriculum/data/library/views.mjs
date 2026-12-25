// The standard library: Step by step with views. Lesson, Try-it snippets, challenges and quiz.
import { avoids, cpp, CPPREF, exampleWith, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const RV = ['ranges', 'vector']
const RSV = ['ranges', 'string', 'vector']
export default makeTopic({
  id: 'views',
  title: 'Step by step with views',
  paragraphs: [
    'Often you want several steps, one after the other: take only the good ones, change each, use the first three. With **views** you write it just like that, with a `|` between the steps:',
    exampleWith(RV, cpp`std::vector<int> v = {5, 12, 8, 21, 3, 30};
auto large = v | std::views::filter([](int n) { return n > 6; })
               | std::views::transform([](int n) { return n * 10; })
               | std::views::take(3);
for (int n : large) {
    std::cout << n << " ";
}
std::cout << "\n";`),
    '`filter` lets through what passes a test. `transform` changes each value. `take(3)` stops after three, `drop(3)` skips three, and `reverse` begins at the end. They live in the header `<ranges>`.',
    'A view **copies nothing**. It only describes how to look at the vector, and works when the loop asks for the next value. The vector itself stays as it is.',
    '`std::views::iota(1, 6)` gives the numbers 1 to 5 without any vector. `keys` and `values` show one half of a map.',
    exampleWith(['map', 'ranges', 'string'], cpp`std::map<std::string, int> ages = {{"Kim", 9}, {"Ana", 11}};
for (const std::string& name : ages | std::views::keys) {
    std::cout << name << " ";
}
std::cout << "\n";`),
    'If you need a real vector in the end, fill one with a loop and `push_back`. A view must not live longer than the vector it looks at.',
    'Do you know the pipe from R, or `filter` and `map` from JavaScript? This is the same idea.',
  ],
  sandboxCode: programWith(RSV, cpp`std::vector<std::string> words = {"tea", "coffee", "milk", "chocolate"};
auto sizes = words | std::views::filter([](const std::string& w) { return w.size() > 3; })
                   | std::views::transform([](const std::string& w) { return w.size(); });
for (std::size_t n : sizes) {
    std::cout << n << " ";
}
std::cout << "\n";`),
  sandboxSnippets: [
    snippet('Numbers from nowhere', programWith(['ranges'], cpp`for (int n : std::views::iota(1, 11) | std::views::reverse) {
    std::cout << n << " ";
}
std::cout << "\n";`)),
    snippet('Not the first', programWith(RSV, cpp`std::vector<std::string> v = {"a", "b", "c"};
std::cout << v.front();
for (const std::string& s : v | std::views::drop(1)) {
    std::cout << ", " << s;
}
std::cout << "\n";`)),
    snippet('Looks at the real thing', programWith(RV, cpp`std::vector<int> v = {1, 2, 3};
auto view = v | std::views::transform([](int n) { return n * 2; });
v[0] = 100;
std::cout << *view.begin() << "\n";`)),
  ],
  readMore: CPPREF('ranges', 'cppreference: ranges'),
  challenges: [
    inMain('easy', 'Only the even ones', {
      prompt: 'Show the even numbers of `v` with a space after each. Use `std::views::filter`, so that the loop has no `if`.',
      headers: RV,
      given: cpp`std::vector<int> v = {5, 12, 8, 21, 30};`,
      add: cpp`for (int n : v | std::views::filter([](int n) { return n % 2 == 0; })) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: '`for (int n : v | std::views::filter([](int n) { return n % 2 == 0; }))`',
      shows: '12 8 30',
      again: { swap: [['{5, 12, 8, 21, 30}', '{1, 3, 0}']], shows: '0' },
      tests: [['Uses filter', uses('views::filter')]],
    }),
    inMain('easy', 'From the back', {
      prompt: 'Show all names from last to first, one per line, with `std::views::reverse`.',
      headers: RSV,
      given: cpp`std::vector<std::string> names = {"Ana", "Ben", "Kim"};`,
      add: cpp`for (const std::string& name : names | std::views::reverse) {
    std::cout << name << "\n";
}`,
      hint: '`names | std::views::reverse`',
      shows: 'Kim\nBen\nAna',
      again: { swap: [['"Kim"', '"Zoe"']], shows: 'Zoe\nBen\nAna' },
      tests: [['Uses reverse', uses('views::reverse')]],
    }),
    inMain('easy', 'The first three', {
      prompt: 'Show the first three values with a space after each, or all, if there are fewer. `take` takes care of that by itself.',
      headers: RV,
      given: cpp`std::vector<int> v = {9, 8, 7, 6, 5};`,
      add: cpp`for (int n : v | std::views::take(3)) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: '`v | std::views::take(3)`',
      shows: '9 8 7',
      again: { swap: [['{9, 8, 7, 6, 5}', '{1, 2}']], shows: '1 2' },
    }),
    inMain('medium', 'Prices with tax', {
      prompt: 'Show the prices above 10, each with 20 percent added, with a space after each. Use `filter` and then `transform`.',
      headers: RV,
      given: cpp`std::vector<double> prices = {5, 20, 10, 50};`,
      add: cpp`for (double p : prices | std::views::filter([](double p) { return p > 10; })
                       | std::views::transform([](double p) { return p * 1.2; })) {
    std::cout << p << " ";
}
std::cout << "\n";`,
      hint: 'Two steps, joined with `|`. First filter, then change.',
      shows: '24 60',
      again: { swap: [['{5, 20, 10, 50}', '{100}']], shows: '120' },
      tests: [['Uses filter and transform', uses('views::transform')]],
    }),
    fnTask('medium', 'With commas', {
      prompt: 'Write `list_text`, which joins texts with `", "`. The first one stands alone, and the others come with a comma in front: `drop(1)` skips the first. An empty vector gives an empty text.',
      headers: RSV,
      write: cpp`std::string list_text(const std::vector<std::string>& items) {
    if (items.empty()) {
        return "";
    }
    std::string text = items.front();
    for (const std::string& s : items | std::views::drop(1)) {
        text += ", " + s;
    }
    return text;
}`,
      main: cpp`std::cout << list_text({"tea", "milk", "jam"}) << "\n";`,
      hint: 'Deal with the empty vector first. Then begin with `items.front()`.',
      shows: 'tea, milk, jam',
      calls: [['list_text({})', '""'], ['list_text({"a"})', '"a"']],
    }),
    fnTask('medium', 'The value of the stock', {
      prompt: 'Write `total_count`, which adds up all values of a map from names to counts, with `std::views::values`.',
      headers: ['map', 'ranges', 'string'],
      write: cpp`int total_count(const std::map<std::string, int>& stock) {
    int sum = 0;
    for (int n : stock | std::views::values) {
        sum += n;
    }
    return sum;
}`,
      main: cpp`std::cout << total_count({{"tea", 5}, {"milk", 12}}) << "\n";`,
      hint: '`for (int n : stock | std::views::values)`',
      shows: '17',
      calls: [['total_count({})', 0], ['total_count({{"a", -1}, {"b", 4}})', 3]],
      tests: [['Uses values', uses('views::values')]],
    }),
    fnTask('hard', 'The sum of the squares', {
      prompt: 'Write `odd_squares`, which adds up the squares of all odd numbers from 1 to `n`. Begin with `std::views::iota`, and use no `if`. For `n` below 1 it is 0.',
      headers: ['ranges'],
      write: cpp`int odd_squares(int n) {
    int sum = 0;
    for (int square : std::views::iota(1, n < 1 ? 1 : n + 1)
             | std::views::filter([](int i) { return i % 2 == 1; })
             | std::views::transform([](int i) { return i * i; })) {
        sum += square;
    }
    return sum;
}`,
      main: cpp`std::cout << odd_squares(5) << "\n";`,
      hint: '`std::views::iota(1, n + 1)` goes from 1 to n. The end must never be before the start.',
      shows: '35',
      calls: [['odd_squares(1)', 1], ['odd_squares(0)', 0], ['odd_squares(-5)', 0], ['odd_squares(6)', 35]],
      tests: [['Uses iota', uses('views::iota')], ['Without if', avoids('if (')]],
    }),
    fnTask('hard', 'Page by page', {
      prompt: 'Write `page`, which returns the entries of one page of a long list: page 1 has the first `size` entries, page 2 the next ones. A page that doesn\'t exist is empty. Use `drop` and `take`. Pages count from 1.',
      headers: RSV,
      write: cpp`std::vector<std::string> page(const std::vector<std::string>& list, int number, int size) {
    std::vector<std::string> result;
    for (const std::string& s : list | std::views::drop((number - 1) * size) | std::views::take(size)) {
        result.push_back(s);
    }
    return result;
}`,
      main: cpp`for (const std::string& s : page({"a", "b", "c", "d", "e"}, 2, 2)) {
    std::cout << s << " ";
}
std::cout << "\n";`,
      hint: 'Skip `(number - 1) * size` entries, then take `size`.',
      shows: 'c d',
      calls: [['page({"a", "b", "c"}, 2, 2)', 'std::vector<std::string>{"c"}'], ['page({"a"}, 5, 10).empty()', true], ['page({"a", "b"}, 1, 9).size()', 2]],
    }),
    fnTask('expert', 'The best names', {
      prompt: 'Write `winners`, which returns the names of the first `n` players with more than 0 points, the most points first. Sort a copy, then use `filter`, `take` and `transform`.',
      headers: ['algorithm', 'functional', 'ranges', 'string', 'vector'],
      above: cpp`struct Player {
    std::string name;
    int points = 0;
};`,
      write: cpp`std::vector<std::string> winners(std::vector<Player> players, int n) {
    std::ranges::stable_sort(players, std::greater{}, &Player::points);
    std::vector<std::string> names;
    for (const std::string& name : players
             | std::views::filter([](const Player& p) { return p.points > 0; })
             | std::views::take(n)
             | std::views::transform([](const Player& p) { return p.name; })) {
        names.push_back(name);
    }
    return names;
}`,
      main: cpp`for (const std::string& name : winners({{"Ana", 5}, {"Ben", 0}, {"Kim", 9}, {"Zoe", 7}}, 2)) {
    std::cout << name << "\n";
}`,
      hint: 'Take the vector by copy and sort it with `std::greater{}` and `&Player::points`. Then three steps with `|`.',
      shows: 'Kim\nZoe',
      calls: [['winners({}, 3).empty()', true], ['winners({{"a", 0}}, 3).empty()', true], ['winners({{"a", 1}, {"b", 2}}, 9)', 'std::vector<std::string>{"b", "a"}']],
    }),
    fnTask('expert', 'Only from there to here', {
      prompt: '`take_while` goes on as long as a test is true, and `drop_while` skips as long as it is true. Write `trimmed`, which removes the zeros at the start and at the end of a vector, but none in the middle.',
      headers: ['algorithm', 'ranges', 'vector'],
      write: cpp`std::vector<int> trimmed(const std::vector<int>& values) {
    auto zero = [](int n) { return n == 0; };
    std::vector<int> backwards;
    for (int n : values | std::views::reverse | std::views::drop_while(zero)) {
        backwards.push_back(n);
    }
    std::vector<int> result;
    for (int n : backwards | std::views::reverse | std::views::drop_while(zero)) {
        result.push_back(n);
    }
    return result;
}`,
      main: cpp`for (int n : trimmed({0, 0, 5, 0, 7, 0})) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: '`drop_while` works from the start. For the end, turn the vector round with `reverse`, skip the zeros, and turn it back.',
      shows: '5 0 7',
      calls: [['trimmed({}).empty()', true], ['trimmed({0, 0}).empty()', true], ['trimmed({1, 0, 2})', 'std::vector<int>{1, 0, 2}'], ['trimmed({0, 3})', 'std::vector<int>{3}']],
    }),
  ],
  questions: [
    mc('What does `v | std::views::filter(test)` do?', ['It shows only the values that pass the test', 'It removes values from v', 'It sorts v', 'It counts values'], 0, 'The vector itself stays as it is.', gives('3 2', cpp`std::vector<int> v = {1, 5, 9};
int n = 0;
for (int x : v | std::views::filter([](int x) { return x > 3; })) { n += x > 0; }
std::cout << v.size() << " " << n;`, RV)),
    mc('What does the sign `|` do here?', ['It sends the values on to the next step', 'It means "or"', 'It draws a line', 'It divides'], 0, 'Read it from left to right.'),
    mc('Which numbers does `std::views::iota(1, 4)` give?', ['1 2 3', '1 2 3 4', '4', '1 4'], 0, 'The end isn\'t included.', gives('123', cpp`for (int n : std::views::iota(1, 4)) { std::cout << n; }`, ['ranges'])),
    mc('What does `v | std::views::drop(2)` skip?', ['The first two values', 'The last two values', 'All twos', 'Every second value'], 0, 'And `take(2)` keeps only the first two.', gives('78', cpp`std::vector<int> v = {5, 6, 7, 8};
for (int n : v | std::views::drop(2)) { std::cout << n; }`, RV)),
    mc('Does a view copy the values?', ['No, it only looks at them', 'Yes, always', 'Only small ones', 'Only with filter'], 0, 'So it must not live longer than the vector.'),
    mc('What does this show?\n```\nfor (int n : std::views::iota(1, 4)\n         | std::views::transform([](int n) { return n * n; })) {\n    std::cout << n;\n}\n```', ['149', '123', '14916', '6'], 0, 'The squares of 1, 2 and 3.', gives('149', cpp`for (int n : std::views::iota(1, 4) | std::views::transform([](int n) { return n * n; })) { std::cout << n; }`, ['ranges'])),
    mc('What does `m | std::views::keys` show of a map?', ['Only the keys', 'Only the values', 'The size', 'The first entry'], 0, 'And `values` the other half.'),
    mc('Does the order of the steps matter?', ['Yes: take(3) before filter isn\'t the same as after it', 'No', 'Only for texts', 'Only with reverse'], 0, 'Before, you would look at the first three values only.'),
    qShort('Which view changes every value? Write only its name, without `std::views::`.', 'transform', 'JavaScript calls it `map`.'),
  ],
})
