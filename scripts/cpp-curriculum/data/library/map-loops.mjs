// The standard library: Going through a map. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fnGives, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const MS = ['map', 'string']
export default makeTopic({
  id: 'map_loops',
  title: 'Going through a map',
  paragraphs: [
    'A range-based `for` goes through all entries of a map. Each one is a pair, and you unpack it right away into two names:',
    exampleWith(MS, cpp`std::map<std::string, int> ages = {{"Kim", 9}, {"Ana", 11}, {"Ben", 14}};
for (const auto& [name, age] : ages) {
    std::cout << name << " is " << age << "\n";
}`),
    'Look at the order: a map is always **sorted by its keys**, no matter how you filled it. `auto` lets the compiler find the type itself, which would be long here.',
    'To change the values on the way, leave out the `const`: `for (auto& [name, age] : ages) { age++; }`. The keys can\'t be changed.',
    '**Counting** is the classic job for a map. `count[word]++` works right away, because a missing entry begins at 0:',
    exampleWith(MS, cpp`std::map<std::string, int> count;
for (std::string word : {"tea", "milk", "tea"}) {
    count[word]++;
}
for (const auto& [word, n] : count) {
    std::cout << word << " " << n << "\n";
}`),
    '**Grouping** goes the same way. The value is then a vector: `std::map<int, std::vector<std::string>> by_length;` and `by_length[word.size()].push_back(word);`.',
    'Do you want the entry with the largest value? Then go through all of them, as in a vector. The map only helps with the keys.',
  ],
  sandboxCode: programWith(['map', 'string', 'vector'], cpp`std::vector<std::string> words = {"tea", "milk", "bread", "nuts", "jam"};
std::map<int, std::vector<std::string>> by_length;
for (const std::string& word : words) {
    by_length[word.size()].push_back(word);
}
for (const auto& [length, list] : by_length) {
    std::cout << length << ":";
    for (const std::string& word : list) {
        std::cout << " " << word;
    }
    std::cout << "\n";
}`),
  sandboxSnippets: [
    snippet('Everybody gets older', programWith(MS, cpp`std::map<std::string, int> ages = {{"Kim", 9}, {"Ana", 11}};
for (auto& [name, age] : ages) {
    age++;
}
std::cout << ages["Ana"] << " " << ages["Kim"] << "\n";`)),
    snippet('Count the letters', programWith(MS, cpp`std::map<char, int> count;
for (char c : std::string("banana")) {
    count[c]++;
}
for (const auto& [letter, n] : count) {
    std::cout << letter << n << " ";
}
std::cout << "\n";`)),
    snippet('Not the keys', programWith(MS, cpp`// Shows an error: the keys of a map can't be changed.
std::map<std::string, int> ages = {{"Kim", 9}};
for (auto& [name, age] : ages) {
    name = "Kimmy";
}`)),
  ],
  readMore: CPPREF('container/map/operator_at', 'cppreference: map::operator[]'),
  challenges: [
    inMain('easy', 'The menu', {
      prompt: 'Show all entries like `cake: 3.5`, one per line.',
      headers: MS,
      given: cpp`std::map<std::string, double> menu = {{"tea", 2.5}, {"cake", 3.5}, {"soup", 5}};`,
      add: cpp`for (const auto& [name, price] : menu) {
    std::cout << name << ": " << price << "\n";
}`,
      hint: '`for (const auto& [name, price] : menu)`',
      shows: 'cake: 3.5\nsoup: 5\ntea: 2.5',
      again: { swap: [['{"soup", 5}', '{"apple", 1}']], shows: 'apple: 1\ncake: 3.5\ntea: 2.5' },
    }),
    inMain('easy', 'Count the words', {
      prompt: 'Read words until the input ends, and show how often each one came, like `tea 2`, in the order of the alphabet.',
      headers: MS,
      add: cpp`std::map<std::string, int> count;
std::string word;
while (std::cin >> word) {
    count[word]++;
}
for (const auto& [w, n] : count) {
    std::cout << w << " " << n << "\n";
}`,
      hint: '`count[word]++;` in the first loop, and a second loop to show them.',
      input: 'tea milk tea bread\n',
      shows: 'bread 1\nmilk 1\ntea 2',
      again: { input: 'a a a\n', shows: 'a 3' },
    }),
    inMain('easy', 'Everything ten percent off', {
      prompt: 'Lower all prices by 10 percent, in the map itself. The loop that shows them is ready.',
      headers: MS,
      starter: cpp`std::map<std::string, double> menu = {{"tea", 2}, {"cake", 4}};
// Lower the prices here

for (const auto& [name, price] : menu) {
    std::cout << name << " " << price << "\n";
}`,
      answer: cpp`std::map<std::string, double> menu = {{"tea", 2}, {"cake", 4}};
for (auto& [name, price] : menu) {
    price *= 0.9;
}

for (const auto& [name, price] : menu) {
    std::cout << name << " " << price << "\n";
}`,
      hint: '`for (auto& [name, price] : menu)`, without `const`.',
      shows: 'cake 3.6\ntea 1.8',
      again: { swap: [['{"tea", 2}', '{"tea", 10}']], shows: 'cake 3.6\ntea 9' },
    }),
    fnTask('medium', 'The total value', {
      prompt: 'Write `stock_value`. It takes two maps, the counts and the prices of articles, and returns what the stock is worth. Articles without a price count as 0.',
      headers: MS,
      write: cpp`double stock_value(const std::map<std::string, int>& counts, const std::map<std::string, double>& prices) {
    double sum = 0;
    for (const auto& [name, count] : counts) {
        if (prices.contains(name)) {
            sum += count * prices.at(name);
        }
    }
    return sum;
}`,
      main: cpp`std::cout << stock_value({{"tea", 10}, {"milk", 4}, {"nuts", 2}}, {{"tea", 2.5}, {"nuts", 3}}) << "\n";`,
      hint: 'Go through the counts, and look up the price of each with `contains` and `at`.',
      shows: '31',
      calls: [['stock_value({}, {})', 0], ['stock_value({{"a", 2}}, {{"b", 5}})', 0]],
    }),
    fnTask('medium', 'The most common word', {
      prompt: 'Write `most_common`, which returns the key with the largest count. If several are equal, take the first in the alphabet. For an empty map, return an empty text.',
      headers: MS,
      write: cpp`std::string most_common(const std::map<std::string, int>& count) {
    std::string best;
    int most = 0;
    for (const auto& [word, n] : count) {
        if (n > most) {
            most = n;
            best = word;
        }
    }
    return best;
}`,
      main: cpp`std::cout << most_common({{"tea", 2}, {"milk", 5}, {"nuts", 5}}) << "\n";`,
      hint: 'Like the largest value of a vector. The map is in order, so with `>` the first in the alphabet stays.',
      shows: 'milk',
      calls: [['most_common({})', '""'], ['most_common({{"x", 1}})', '"x"']],
    }),
    fnTask('medium', 'Who sits in which class?', {
      prompt: 'Write `by_class`. It takes a map from names to classes (such as `"5a"`) and returns a map from each class to a vector of its names.',
      headers: ['map', 'string', 'vector'],
      write: cpp`std::map<std::string, std::vector<std::string>> by_class(const std::map<std::string, std::string>& pupils) {
    std::map<std::string, std::vector<std::string>> result;
    for (const auto& [name, group] : pupils) {
        result[group].push_back(name);
    }
    return result;
}`,
      main: cpp`for (const auto& [group, names] : by_class({{"Kim", "5b"}, {"Ana", "5a"}, {"Ben", "5b"}})) {
    std::cout << group << " " << names.size() << " " << names[0] << "\n";
}`,
      hint: '`result[group].push_back(name);` makes the empty vector by itself when the class is new.',
      shows: '5a 1 Ana\n5b 2 Ben',
      calls: [['by_class({}).size()', 0], ['by_class({{"b", "x"}, {"a", "x"}}).at("x")', 'std::vector<std::string>{"a", "b"}']],
    }),
    fnTask('hard', 'Two shops together', {
      prompt: 'Write `merge_stock`, which adds the counts of two maps. Articles whose total is 0 are left out.',
      headers: MS,
      write: cpp`std::map<std::string, int> merge_stock(const std::map<std::string, int>& a, const std::map<std::string, int>& b) {
    std::map<std::string, int> total = a;
    for (const auto& [name, count] : b) {
        total[name] += count;
    }
    std::map<std::string, int> result;
    for (const auto& [name, count] : total) {
        if (count != 0) {
            result[name] = count;
        }
    }
    return result;
}`,
      main: cpp`for (const auto& [name, count] : merge_stock({{"tea", 5}, {"milk", 2}}, {{"tea", 3}, {"nuts", 0}})) {
    std::cout << name << " " << count << "\n";
}`,
      hint: 'Start with a copy of the first one, and add the second with `+=`. Then take over only the counts that aren\'t 0.',
      shows: 'milk 2\ntea 8',
      calls: [['merge_stock({}, {}).size()', 0], ['merge_stock({{"a", 1}}, {{"a", -1}}).size()', 0], ['merge_stock({}, {{"z", 4}}).at("z")', 4]],
    }),
    inMain('hard', 'The averages', {
      prompt: 'Read lines with a name and a mark until the input ends: `ana 8`. Show the average for each name, like `ana 8.5`, in the order of the alphabet. The value of the map can be a vector.',
      headers: ['map', 'string', 'vector'],
      add: cpp`std::map<std::string, std::vector<int>> marks;
std::string name;
int mark = 0;
while (std::cin >> name >> mark) {
    marks[name].push_back(mark);
}
for (const auto& [who, list] : marks) {
    double sum = 0;
    for (int m : list) {
        sum += m;
    }
    std::cout << who << " " << sum / list.size() << "\n";
}`,
      hint: '`std::map<std::string, std::vector<int>> marks;` and `marks[name].push_back(mark);`. No vector in it is ever empty.',
      input: 'kim 7\nana 8\nana 9\n',
      shows: 'ana 8.5\nkim 7',
      again: { input: 'x 1\nx 2\nx 6\n', shows: 'x 3' },
    }),
    fnTask('expert', 'The top list', {
      prompt: 'Write `top`, which returns the names with the `n` largest counts, the largest first. Equal counts come in the order of the alphabet. A map from a count to the names with it helps: go through it from the back with `rbegin()` and `rend()`, or collect everything and sort.',
      headers: ['algorithm', 'functional', 'map', 'string', 'vector'],
      write: cpp`std::vector<std::string> top(const std::map<std::string, int>& count, std::size_t n) {
    std::map<int, std::vector<std::string>, std::greater<int>> by_count;
    for (const auto& [name, c] : count) {
        by_count[c].push_back(name);
    }
    std::vector<std::string> result;
    for (const auto& [c, names] : by_count) {
        for (const std::string& name : names) {
            if (result.size() < n) {
                result.push_back(name);
            }
        }
    }
    return result;
}`,
      main: cpp`for (const std::string& name : top({{"tea", 5}, {"milk", 2}, {"nuts", 9}, {"jam", 5}}, 3)) {
    std::cout << name << "\n";
}`,
      hint: 'With `std::map<int, std::vector<std::string>, std::greater<int>>`, the largest keys come first. Within a count, the names are already in order.',
      shows: 'nuts\njam\ntea',
      calls: [['top({}, 5).size()', 0], ['top({{"a", 1}}, 0).size()', 0], ['top({{"b", 1}, {"a", 1}}, 1)', 'std::vector<std::string>{"a"}']],
    }),
    fnTask('expert', 'Which words are anagrams?', {
      prompt: 'Write `anagram_groups`, which returns how many groups of at least two words consist of the same letters: `tea`, `eat` and `ate` are one group. Two words belong together if they are equal after sorting their letters, so the sorted word is a good key.',
      headers: ['algorithm', 'map', 'string', 'vector'],
      write: cpp`int anagram_groups(const std::vector<std::string>& words) {
    std::map<std::string, int> count;
    for (const std::string& word : words) {
        std::string key = word;
        std::sort(key.begin(), key.end());
        count[key]++;
    }
    int groups = 0;
    for (const auto& [key, n] : count) {
        if (n >= 2) {
            groups++;
        }
    }
    return groups;
}`,
      main: cpp`std::cout << anagram_groups({"tea", "tan", "eat", "nat", "cup", "ate"}) << "\n";`,
      hint: 'Copy the word, sort the copy, and count with it as the key. Then count the entries with 2 or more.',
      shows: '2',
      calls: [['anagram_groups({})', 0], ['anagram_groups({"a", "b"})', 0], ['anagram_groups({"ab", "ba"})', 1]],
    }),
  ],
  questions: [
    mc('In which order does a loop go through a `std::map`?', ['Sorted by the keys', 'As they were added', 'Sorted by the values', 'Any order'], 0, 'A map is always sorted.', gives('abc', cpp`std::map<char, int> m = {{'c', 1}, {'a', 2}, {'b', 3}};
for (const auto& [k, v] : m) { std::cout << k; }`, MS)),
    mc('What do `[name, age]` stand for in `for (const auto& [name, age] : ages)`?', ['Key and value of the entry', 'Two maps', 'The first two entries', 'A vector'], 0, 'The pair is unpacked into two names.'),
    mc('Why does `count[word]++` work for a new word?', ['A missing entry is made with 0', 'word is a number', 'It gives an error', 'The map has all words'], 0, 'Then it is raised to 1.', gives('1', cpp`std::map<std::string, int> count;
count["x"]++;
std::cout << count["x"];`, MS)),
    mc('How do you change all values in the loop?', ['for (auto& [k, v] : m)', 'for (const auto& [k, v] : m)', 'for (auto [k, v] : m)', 'for (m : k, v)'], 0, 'With `&` and without `const`.'),
    mc('What does `auto` do?', ['The compiler finds the type itself', 'It makes a copy', 'It makes the program faster', 'It means "any type at any time"'], 0, 'The type is fixed, you just don\'t have to write it.'),
    mc('What suits "all names of each class"?', ['std::map<std::string, std::vector<std::string>>', 'std::map<std::string, std::string>', 'std::vector<int>', 'std::map<int, int>'], 0, 'Every class leads to a list of names.'),
    mc('Can the loop change the keys?', ['No, they are always const', 'Yes', 'Only with auto&', 'Only numbers'], 0, 'Otherwise the order of the map would break.'),
    mc('How do you find the key with the largest value?', ['Go through all entries', 'm.back()', 'm.at(largest)', 'It is always the last'], 0, 'The map is sorted by keys, not by values.', fnGives('b', 'void nothing() {}', cpp`std::map<std::string, int> m = {{"a", 1}, {"b", 9}, {"c", 3}};
std::string best; int most = 0;
for (const auto& [k, v] : m) { if (v > most) { most = v; best = k; } }
std::cout << best;`, MS)),
    qShort('Which word lets the compiler find a type by itself?', 'auto', '`auto x = 5;`'),
  ],
})
