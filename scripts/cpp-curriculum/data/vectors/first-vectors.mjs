// Text and vectors: Your first vector. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fails, gives, inMain, makeTopic, matches, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const V = ['vector']
const VS = ['string', 'vector']
export default makeTopic({
  id: 'first_vectors',
  title: 'Your first vector',
  paragraphs: [
    'A `std::vector` is a list of values of the same type, one after the other, under one name. It needs `#include <vector>`. What kind of values it holds stands between `<` and `>`.',
    exampleWith(V, cpp`std::vector<int> points = {12, 7, 20};
std::cout << points[0] << "\n";
std::cout << points.size() << "\n";`),
    'Each value has an **index**, and it starts at 0, just as in a text. The first is `points[0]`, the last `points[points.size() - 1]`. `points.front()` and `points.back()` give the same two.',
    'You can change a value: `points[1] = 9;`. And a vector can grow: `push_back` adds something at the end.',
    exampleWith(VS, cpp`std::vector<std::string> names;
names.push_back("Ana");
names.push_back("Ben");
std::cout << names.size() << " names, the last is " << names.back() << "\n";`),
    '`std::vector<int> days(7);` makes seven zeros, and `std::vector<int> days(7, 100);` seven times 100. Notice the round brackets: with curly ones, `{7, 100}`, you get a list of the two numbers.',
    'An index outside the vector is a mistake, and one of the most common. In plain C++ anything could happen then. CodeQuest checks every index and shows you the line. The check that always works, everywhere, is `points.at(5)`: it stops the program with a clear message.',
    'An empty vector has no first value. Ask `names.empty()` before you use `front()` or `back()`.',
  ],
  sandboxCode: programWith(V, cpp`std::vector<int> points = {12, 7, 20};
points[1] = 9;
points.push_back(33);
std::cout << points.size() << " values, first " << points.front() << ", last " << points.back() << "\n";`),
  sandboxSnippets: [
    snippet('Round or curly', programWith(V, cpp`std::vector<int> a(3, 8);
std::vector<int> b{3, 8};
std::cout << a.size() << " " << b.size() << "\n";`)),
    snippet('Is it empty?', programWith(V, cpp`std::vector<double> prices;
if (prices.empty()) {
    std::cout << "Nothing here yet\n";
}
prices.push_back(2.5);
std::cout << prices.size() << "\n";`)),
    snippet('Outside the vector', programWith(V, cpp`// Shows an error: three values have the indexes 0, 1 and 2.
std::vector<int> points = {12, 7, 20};
std::cout << points[3] << "\n";`)),
    snippet('Empty', programWith(V, cpp`// Shows an error: an empty vector has no last value.
std::vector<int> points;
std::cout << points.back() << "\n";`)),
  ],
  readMore: CPPREF('container/vector', 'cppreference: std::vector'),
  challenges: [
    inMain('easy', 'Three temperatures', {
      prompt: 'Make a vector of `int` called `degrees` with 18, 21 and 16. Then show how many there are and the second one, with a space between.',
      headers: V,
      add: cpp`std::vector<int> degrees = {18, 21, 16};
std::cout << degrees.size() << " " << degrees[1] << "\n";`,
      hint: '`std::vector<int> degrees = {18, 21, 16};`. The second value has the index 1.',
      shows: '3 21',
      tests: [['Makes the vector degrees', matches('std::vector<int>\\s+degrees\\b')], ['Uses size()', uses('.size()')]],
      typedOk: true,
    }),
    inMain('easy', 'First and last', {
      prompt: 'Show the first and the last value of `points`, with a space between. It should work for a vector of any length.',
      headers: V,
      given: cpp`std::vector<int> points = {12, 7, 20, 5};`,
      add: cpp`std::cout << points.front() << " " << points.back() << "\n";`,
      hint: '`points.front()` and `points.back()`',
      shows: '12 5',
      again: { swap: [['{12, 7, 20, 5}', '{8, 1}']], shows: '8 1' },
    }),
    inMain('easy', 'One more', {
      prompt: 'Add `"Kim"` at the end of `names`, then show the size.',
      headers: VS,
      given: cpp`std::vector<std::string> names = {"Ana", "Ben"};`,
      add: cpp`names.push_back("Kim");
std::cout << names.size() << "\n";`,
      hint: '`names.push_back("Kim");`',
      shows: '3',
      again: { swap: [['{"Ana", "Ben"}', '{}']], shows: '1' },
      tests: [['Adds Kim', matches('push_back\\s*\\(\\s*"Kim"\\s*\\)|emplace_back\\s*\\(\\s*"Kim"\\s*\\)')]],
    }),
    inMain('medium', 'A mistake at the end', {
      prompt: 'This looks one place too far. Repair it, so that it shows the last value.',
      headers: V,
      starter: cpp`std::vector<int> days = {31, 28, 31, 30};
std::cout << days[days.size()] << "\n";`,
      answer: cpp`std::vector<int> days = {31, 28, 31, 30};
std::cout << days[days.size() - 1] << "\n";`,
      hint: 'Counting starts at 0, so the last index is `days.size() - 1`.',
      shows: '30',
      again: { swap: [['31, 30}', '29}']], shows: '29' },
    }),
    inMain('medium', 'Swap first and last', {
      prompt: 'Swap the first and the last value of `v`. Then show the first and the last one, with a space between.',
      headers: V,
      given: cpp`std::vector<int> v = {1, 2, 3, 4};`,
      add: cpp`std::swap(v.front(), v.back());
std::cout << v.front() << " " << v.back() << "\n";`,
      hint: 'Use a helper variable, or `std::swap(v.front(), v.back());`.',
      shows: '4 1',
      again: { swap: [['{1, 2, 3, 4}', '{7, 8}']], shows: '8 7' },
    }),
    inMain('medium', 'A week of zeros', {
      prompt: 'Make a vector `steps` with 7 zeros. Read an index and a number, and put the number there. Then show `steps[0]` and that place, with a space between.',
      headers: V,
      add: cpp`std::vector<int> steps(7);
int day = 0, count = 0;
std::cin >> day >> count;
steps[day] = count;
std::cout << steps[0] << " " << steps[day] << "\n";`,
      hint: '`std::vector<int> steps(7);` with round brackets.',
      input: '3 9500\n',
      shows: '0 9500',
      again: { input: '0 12\n', shows: '12 12' },
    }),
    inMain('hard', 'Read until the end', {
      prompt: 'Read numbers until the input ends and keep them in a vector. Then show how many there were and the last one, like `4 numbers, last 9`. If there were none, show `nothing`.',
      headers: V,
      add: cpp`std::vector<int> numbers;
int n = 0;
while (std::cin >> n) {
    numbers.push_back(n);
}
if (numbers.empty()) {
    std::cout << "nothing\n";
} else {
    std::cout << numbers.size() << " numbers, last " << numbers.back() << "\n";
}`,
      hint: 'Start with an empty vector, and `push_back` in the loop. Ask `numbers.empty()` before `back()`.',
      input: '5 3 8 9\n',
      shows: '4 numbers, last 9',
      again: [{ input: '', shows: 'nothing' }, { input: '-1\n', shows: '1 numbers, last -1' }],
    }),
    inMain('hard', 'A safe look', {
      prompt: 'Read an index and show the value at that place. If the vector has no such index, show `no such place`. The index may be negative.',
      headers: V,
      given: cpp`std::vector<int> v = {10, 20, 30};
int i = 0;
std::cin >> i;`,
      add: cpp`if (i >= 0 && i < static_cast<int>(v.size())) {
    std::cout << v[i] << "\n";
} else {
    std::cout << "no such place\n";
}`,
      hint: 'The index is fine if `i >= 0 && i < static_cast<int>(v.size())`. The `static_cast` turns the size into an `int`, so that both sides have the same type.',
      input: '2\n',
      shows: '30',
      again: [{ input: '3\n', shows: 'no such place' }, { input: '-1\n', shows: 'no such place' }, { input: '0\n', shows: '10' }],
    }),
    inMain('expert', 'The name of the day', {
      prompt: 'Read a number from 1 (Monday) to 7 and show the name of the day after it: 7 gives `Monday`. Use the vector, no `if` and no `switch`.',
      headers: VS,
      given: cpp`std::vector<std::string> days = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"};
int today = 0;
std::cin >> today;`,
      add: cpp`std::cout << days[today % 7] << "\n";`,
      hint: 'Day 1 has the index 0, so the day after it has the index 1. For 7 it must be 0 again: `today % 7`.',
      input: '7\n',
      shows: 'Monday',
      again: [{ input: '1\n', shows: 'Tuesday' }, { input: '6\n', shows: 'Sunday' }],
      tests: [['Without if', matches('^(?:(?!\\bif\\b|\\bswitch\\b)[\\s\\S])*$')]],
    }),
    inMain('expert', 'The last three', {
      prompt: 'Read numbers until the input ends and keep only the last three: when a fourth comes, the oldest one goes. Show them with a space after each. `v.erase(v.begin())` removes the first value.',
      headers: V,
      add: cpp`std::vector<int> v;
int n = 0;
while (std::cin >> n) {
    v.push_back(n);
    if (v.size() > 3) {
        v.erase(v.begin());
    }
}
for (int value : v) {
    std::cout << value << " ";
}
std::cout << "\n";`,
      hint: 'After each `push_back`: if there are more than 3, erase the first one. A `for (int value : v)` loop shows them, just as with the letters of a text.',
      input: '4 8 15 16 23\n',
      shows: '15 16 23',
      again: [{ input: '1 2\n', shows: '1 2' }, { input: '9 9 9 1\n', shows: '9 9 1' }],
    }),
  ],
  questions: [
    mc('What is `std::vector<int>`?', ['A list of whole numbers that can grow', 'One whole number', 'A function', 'A text'], 0, 'Between `<` and `>` stands the type of the values.'),
    mc('What does `v[1]` give in `std::vector<int> v = {5, 6, 7};`?', ['6', '5', '7', '1'], 0, 'The index starts at 0.', gives('6', cpp`std::vector<int> v = {5, 6, 7};
std::cout << v[1];`, V)),
    mc('What does `v.push_back(9)` do?', ['It adds 9 at the end', 'It adds 9 at the start', 'It removes the 9', 'It moves everything 9 places'], 0, 'The size grows by 1.', gives('3 9', cpp`std::vector<int> v = {1, 2};
v.push_back(9);
std::cout << v.size() << " " << v.back();`, V)),
    mc('Which index does the last value of `v` have?', ['v.size() - 1', 'v.size()', '-1', 'v.back()'], 0, '`v.back()` is the value itself.'),
    mc('What does `std::vector<int> v(5);` make?', ['Five zeros', 'One 5', 'An empty vector', 'The numbers 1 to 5'], 0, 'With round brackets it is the size.', gives('5 0', cpp`std::vector<int> v(5);
std::cout << v.size() << " " << v[4];`, V)),
    mc('And `std::vector<int> v{5};`?', ['One value, the 5', 'Five zeros', 'Five fives', 'An error'], 0, 'Curly brackets hold the values themselves.', gives('1 5', cpp`std::vector<int> v{5};
std::cout << v.size() << " " << v[0];`, V)),
    mc('What should you check before `v.back()`?', ['That v isn\'t empty', 'That v is sorted', 'That v has more than 10 values', 'Nothing'], 0, '`v.empty()` tells you.', fails('library', cpp`std::vector<int> v;
std::cout << v.back();`, V)),
    mc('Can one vector hold numbers and texts mixed?', ['No, all values have the same type', 'Yes', 'Only if the numbers come first', 'Only two of them'], 0, 'It is the type between `<` and `>`.'),
    qShort('Which function tells how many values a vector has? Write only its name.', 'size', 'As with a `std::string`.'),
  ],
})
