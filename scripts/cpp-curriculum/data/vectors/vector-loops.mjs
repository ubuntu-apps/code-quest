// Text and vectors: Loops over vectors. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const V = ['vector']
const VS = ['string', 'vector']
export default makeTopic({
  id: 'vector_loops',
  title: 'Loops over vectors',
  paragraphs: [
    'A vector and a loop belong together. The range-based `for` goes through all values, whatever their number:',
    exampleWith(V, cpp`std::vector<int> points = {12, 7, 20};
int sum = 0;
for (int p : points) {
    sum += p;
}
std::cout << sum << "\n";`),
    'As with texts, `p` is a copy. To change the values in the vector, write `int& p`:',
    exampleWith(V, cpp`std::vector<int> prices = {10, 20, 30};
for (int& p : prices) {
    p += 5;
}
std::cout << prices[0] << " " << prices[2] << "\n";`),
    'For texts, use `const std::string& name`: it looks without copying. The rule is the same as for parameters.',
    'When you need the position too, count: `for (std::size_t i = 0; i < v.size(); i++)`.',
    exampleWith(VS, cpp`std::vector<std::string> names = {"Ana", "Ben"};
for (std::size_t i = 0; i < names.size(); i++) {
    std::cout << i + 1 << ". " << names[i] << "\n";
}`),
    'A trap when counting down: `std::size_t` has no negative numbers. `i >= 0` is always true, so the loop would never end. Count the steps instead, and use `v[v.size() - 1 - i]`.',
    'Don\'t `push_back` to a vector while a range-based `for` goes through it. The values may move to another place in memory, and the loop would read where nothing is any more. CodeQuest shows an error.',
  ],
  sandboxCode: programWith(VS, cpp`std::vector<std::string> fruits = {"apple", "pear", "plum"};
for (const std::string& fruit : fruits) {
    std::cout << fruit << " has " << fruit.size() << " letters\n";
}`),
  sandboxSnippets: [
    snippet('Copy or real one', programWith(V, cpp`std::vector<int> v = {1, 2, 3};
for (int n : v) { n *= 10; }
std::cout << v[0] << "\n";
for (int& n : v) { n *= 10; }
std::cout << v[0] << "\n";`)),
    snippet('Two vectors together', programWith(VS, cpp`std::vector<std::string> names = {"Tea", "Coffee"};
std::vector<double> prices = {2.5, 3.2};
for (std::size_t i = 0; i < names.size(); i++) {
    std::cout << names[i] << ": " << prices[i] << "\n";
}`)),
    snippet('Growing on the way', programWith(V, cpp`// Shows an error: the vector moves while the loop reads it.
std::vector<int> v = {1, 2, 3};
for (int n : v) {
    v.push_back(n * 10);
}
std::cout << v.size() << "\n";`)),
  ],
  readMore: CPPREF('language/range-for', 'cppreference: range-based for'),
  challenges: [
    inMain('easy', 'One per line', {
      prompt: 'Show every name on its own line.',
      headers: VS,
      given: cpp`std::vector<std::string> names = {"Ana", "Ben", "Kim"};`,
      add: cpp`for (const std::string& name : names) {
    std::cout << name << "\n";
}`,
      hint: '`for (const std::string& name : names)`',
      shows: 'Ana\nBen\nKim',
      again: { swap: [['{"Ana", "Ben", "Kim"}', '{"Eva"}']], shows: 'Eva' },
    }),
    inMain('easy', 'All together', {
      prompt: 'Show the sum of all prices.',
      headers: V,
      given: cpp`std::vector<double> prices = {2.5, 4, 1.25};`,
      add: cpp`double sum = 0;
for (double price : prices) {
    sum += price;
}
std::cout << sum << "\n";`,
      hint: 'A `double sum = 0;` before the loop.',
      shows: '7.75',
      again: { swap: [['{2.5, 4, 1.25}', '{}']], shows: '0' },
    }),
    inMain('easy', 'Nothing gets doubled', {
      prompt: 'This should double every value, but the vector stays as it was. Add one character.',
      headers: V,
      starter: cpp`std::vector<int> v = {4, 5, 6};
for (int n : v) {
    n *= 2;
}
std::cout << v[0] << " " << v[1] << " " << v[2] << "\n";`,
      answer: cpp`std::vector<int> v = {4, 5, 6};
for (int& n : v) {
    n *= 2;
}
std::cout << v[0] << " " << v[1] << " " << v[2] << "\n";`,
      hint: '`int& n` is the real value.',
      shows: '8 10 12',
      again: { swap: [['{4, 5, 6}', '{0, -1, 7}']], shows: '0 -2 14' },
    }),
    inMain('medium', 'With numbers in front', {
      prompt: 'Show the tasks with a number, starting at 1:\n\n```text\n1. shop\n2. cook\n3. rest\n```',
      headers: VS,
      given: cpp`std::vector<std::string> tasks = {"shop", "cook", "rest"};`,
      add: cpp`for (std::size_t i = 0; i < tasks.size(); i++) {
    std::cout << i + 1 << ". " << tasks[i] << "\n";
}`,
      hint: 'You need the index here. Show `i + 1`.',
      shows: '1. shop\n2. cook\n3. rest',
      again: { swap: [['{"shop", "cook", "rest"}', '{"sleep"}']], shows: '1. sleep' },
    }),
    inMain('medium', 'With commas', {
      prompt: 'Show the values with a comma and a space between them, and none at the end: `3, 1, 4`. An empty vector gives an empty line.',
      headers: V,
      given: cpp`std::vector<int> v = {3, 1, 4};`,
      add: cpp`for (std::size_t i = 0; i < v.size(); i++) {
    if (i > 0) {
        std::cout << ", ";
    }
    std::cout << v[i];
}
std::cout << "\n";`,
      hint: 'Show the comma **before** each value, except the first.',
      shows: '3, 1, 4',
      again: [{ swap: [['{3, 1, 4}', '{8}']], shows: '8' }, { swap: [['{3, 1, 4}', '{}']], shows: '' }],
    }),
    inMain('medium', 'Backwards', {
      prompt: 'Show the values from last to first, with a space after each. This version never ends, because `i` can\'t get negative. Repair it.',
      headers: V,
      starter: cpp`std::vector<int> v = {1, 2, 3, 4};
for (std::size_t i = v.size() - 1; i >= 0; i--) {
    std::cout << v[i] << " ";
}
std::cout << "\n";`,
      answer: cpp`std::vector<int> v = {1, 2, 3, 4};
for (std::size_t i = 0; i < v.size(); i++) {
    std::cout << v[v.size() - 1 - i] << " ";
}
std::cout << "\n";`,
      hint: 'Count up as usual, but show `v[v.size() - 1 - i]`.',
      shows: '4 3 2 1',
      again: [{ swap: [['{1, 2, 3, 4}', '{7}']], shows: '7' }, { swap: [['{1, 2, 3, 4}', '{}']], shows: '' }],
    }),
    inMain('hard', 'Up or down', {
      prompt: 'Show for each value from the second on how much it changed since the one before, with a `+` for a rise: `+3 -5 0`, with a space after each.',
      headers: V,
      given: cpp`std::vector<int> v = {10, 13, 8, 8};`,
      add: cpp`for (std::size_t i = 1; i < v.size(); i++) {
    int change = v[i] - v[i - 1];
    if (change > 0) {
        std::cout << "+";
    }
    std::cout << change << " ";
}
std::cout << "\n";`,
      hint: 'Start at index 1 and compare `v[i]` with `v[i - 1]`.',
      shows: '+3 -5 0',
      again: { swap: [['{10, 13, 8, 8}', '{5}']], shows: '' },
    }),
    inMain('hard', 'Two lists, one bill', {
      prompt: 'Three vectors belong together: name, count and price. Show a line for each and the total:\n\n```text\n2 x Tea = 5\n1 x Cake = 3.5\nTotal: 8.5\n```',
      headers: VS,
      given: cpp`std::vector<std::string> names = {"Tea", "Cake"};
std::vector<int> counts = {2, 1};
std::vector<double> prices = {2.5, 3.5};`,
      add: cpp`double total = 0;
for (std::size_t i = 0; i < names.size(); i++) {
    double cost = counts[i] * prices[i];
    std::cout << counts[i] << " x " << names[i] << " = " << cost << "\n";
    total += cost;
}
std::cout << "Total: " << total << "\n";`,
      hint: 'One index for all three: `names[i]`, `counts[i]` and `prices[i]`.',
      shows: '2 x Tea = 5\n1 x Cake = 3.5\nTotal: 8.5',
      again: { swap: [['{2, 1}', '{0, 3}']], shows: '0 x Tea = 0\n3 x Cake = 10.5\nTotal: 10.5' },
    }),
    inMain('expert', 'A bar chart', {
      prompt: 'Show the values as standing bars of `#`, the highest value deciding the height. After each column comes a space:\n\n```text\n  #\n# #\n# # #\n```\n\nHere the values are 2, 3 and 1. Values are 0 or more, and spaces at the end of a line don\'t matter.',
      headers: V,
      given: cpp`std::vector<int> v = {2, 3, 1};`,
      add: cpp`int highest = 0;
for (int n : v) {
    if (n > highest) {
        highest = n;
    }
}
for (int level = highest; level > 0; level--) {
    for (int n : v) {
        std::cout << (n >= level ? "# " : "  ");
    }
    std::cout << "\n";
}`,
      hint: 'Find the highest value first. Then go down from it, level by level. A column has a `#` in this row if its value is at least the level.',
      shows: '  #\n# #\n# # #',
      again: { swap: [['{2, 3, 1}', '{1, 0, 2}']], shows: '    #\n#   #' },
    }),
    inMain('expert', 'The moving average', {
      prompt: 'Read numbers until the input ends. Show the average of every three neighbours, each on its own line: for 3 6 9 6, `6` and `7`. With fewer than three numbers, show `too few`.',
      headers: V,
      add: cpp`std::vector<double> v;
double n = 0;
while (std::cin >> n) {
    v.push_back(n);
}
if (v.size() < 3) {
    std::cout << "too few\n";
}
for (std::size_t i = 2; i < v.size(); i++) {
    std::cout << (v[i - 2] + v[i - 1] + v[i]) / 3 << "\n";
}`,
      hint: 'Collect all numbers first. Then start at index 2 and take `v[i - 2]`, `v[i - 1]` and `v[i]`.',
      input: '3 6 9 6\n',
      shows: '6\n7',
      again: [{ input: '1 2\n', shows: 'too few' }, { input: '1 1 1\n', shows: '1' }],
    }),
  ],
  questions: [
    mc('What does `for (int n : v)` do?', ['It goes through all values of v', 'It looks for n in v', 'It counts from 0 to n', 'It adds n to v'], 0, 'From the first to the last.'),
    mc('How do you change the values in the vector?', ['for (int& n : v)', 'for (int n : v)', 'for (const int& n : v)', 'You can\'t'], 0, 'With `&`, `n` is the value itself.', gives('10', cpp`std::vector<int> v = {5};
for (int& n : v) { n *= 2; }
std::cout << v[0];`, V)),
    mc('What suits a vector of long texts that you only read?', ['for (const std::string& s : v)', 'for (std::string s : v)', 'for (std::string& s : v)', 'for (char s : v)'], 0, 'No copies, and no danger of changes.'),
    mc('Why does `for (std::size_t i = v.size() - 1; i >= 0; i--)` never end?', ['std::size_t can\'t be negative, so i >= 0 is always true', 'v is empty', 'i-- isn\'t allowed', 'It does end'], 0, 'After 0 comes a huge number.'),
    mc('What happens when you `push_back` to the vector that a range-based `for` is going through?', ['The values may move, and the loop reads the wrong memory', 'It is always fine', 'The loop starts again', 'The new values are skipped'], 0, 'Collect the new values in a second vector instead.'),
    mc('What does this show?\n```\nstd::vector<int> v = {4, 5, 6};\nfor (std::size_t i = 1; i < v.size(); i++) {\n    std::cout << v[i] - v[i - 1];\n}\n```', ['11', '111', '456', '22'], 0, 'Two differences for three values.', gives('11', cpp`std::vector<int> v = {4, 5, 6};
for (std::size_t i = 1; i < v.size(); i++) {
    std::cout << v[i] - v[i - 1];
}`, V)),
    mc('How often does the loop run for an empty vector?', ['Never', 'Once', 'Without end', 'It gives an error'], 0, 'There is nothing to go through.', gives('ok', cpp`std::vector<int> v;
for (int n : v) { std::cout << n; }
std::cout << "ok";`, V)),
    mc('When do you need an index?', ['When the position matters, or two vectors belong together', 'Always', 'When the values are texts', 'When you only add up'], 0, 'Otherwise the range-based `for` is simpler and safer.'),
    qShort('Which sign after `int` lets the loop change the real values?', '&', '`int& n` is a reference.'),
  ],
})
