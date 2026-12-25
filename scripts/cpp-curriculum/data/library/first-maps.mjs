// The standard library: Looking things up. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, exampleWith, fails, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const MS = ['map', 'string']
export default makeTopic({
  id: 'first_maps',
  title: 'Looking things up',
  paragraphs: [
    'In a vector, you find a value by its number. Often you want to find it by a **name**: the price of a tea, the phone number of Ana. A `std::map` does that. It keeps pairs of a **key** and a **value**.',
    exampleWith(MS, cpp`std::map<std::string, double> prices = {{"tea", 2.5}, {"cake", 3.5}};
prices["coffee"] = 3.2;
prices["tea"] = 2.6;
std::cout << prices["tea"] << "\n";
std::cout << prices.size() << " things\n";`),
    'Between `<` and `>` stand the type of the key and the type of the value. Every key exists **once**: `prices["tea"] = 2.6` replaces the old price.',
    'Watch out: `prices["milk"]` **makes** a new entry with the value 0, if there is no milk yet, even if you only wanted to look. So ask first:',
    exampleWith(MS, cpp`std::map<std::string, double> prices = {{"tea", 2.5}};
if (prices.contains("milk")) {
    std::cout << prices["milk"] << "\n";
} else {
    std::cout << "no milk\n";
}
std::cout << prices.size() << "\n";`),
    '`prices.at("milk")` never makes anything new. If the key is missing, it stops the program with an error. And it is the way to look something up in a `const` map, where `[]` isn\'t allowed.',
    '`prices.erase("tea")` removes an entry. If there is none, nothing happens.',
    'A map is quick: even with a million entries it needs only about 20 steps to find one.',
  ],
  sandboxCode: programWith(MS, cpp`std::map<std::string, std::string> capitals = {
    {"Peru", "Lima"},
    {"Norway", "Oslo"},
};
capitals["Kenya"] = "Nairobi";
std::cout << capitals["Kenya"] << "\n";
std::cout << std::boolalpha << capitals.contains("Spain") << "\n";`),
  sandboxSnippets: [
    snippet('Made by looking', programWith(MS, cpp`std::map<std::string, int> ages = {{"Ana", 11}};
std::cout << ages.size() << "\n";
std::cout << ages["Ben"] << "\n";
std::cout << ages.size() << "\n";`)),
    snippet('Numbers as keys', programWith(MS, cpp`std::map<int, std::string> rooms = {{101, "Ana"}, {205, "Ben"}};
rooms.erase(101);
std::cout << rooms.size() << " " << rooms[205] << "\n";`)),
    snippet('at() is strict', programWith(MS, cpp`// Shows an error: there is no Ben.
std::map<std::string, int> ages = {{"Ana", 11}};
std::cout << ages.at("Ben") << "\n";`)),
  ],
  readMore: CPPREF('container/map', 'cppreference: std::map'),
  challenges: [
    inMain('easy', 'Three ages', {
      prompt: 'Make a map `ages` from names to whole numbers with Ana 11 and Ben 14. Add Kim with 9. Then show Ben\'s age and the size, with a space between.',
      headers: MS,
      add: cpp`std::map<std::string, int> ages = {{"Ana", 11}, {"Ben", 14}};
ages["Kim"] = 9;
std::cout << ages["Ben"] << " " << ages.size() << "\n";`,
      hint: '`std::map<std::string, int> ages = {{"Ana", 11}, {"Ben", 14}};`',
      shows: '14 3',
      typedOk: true,
    }),
    inMain('easy', 'What does it cost?', {
      prompt: 'Read a word and show its price, or `not on the menu`.',
      headers: MS,
      given: cpp`std::map<std::string, double> menu = {{"tea", 2.5}, {"cake", 3.5}, {"soup", 5}};
std::string wish;
std::cin >> wish;`,
      add: cpp`if (menu.contains(wish)) {
    std::cout << menu[wish] << "\n";
} else {
    std::cout << "not on the menu\n";
}`,
      hint: 'Ask `menu.contains(wish)` first.',
      input: 'cake\n',
      shows: '3.5',
      again: [{ input: 'pizza\n', shows: 'not on the menu' }, { input: 'soup\n', shows: '5' }],
    }),
    inMain('easy', 'The price goes up', {
      prompt: 'The tea gets 0.5 dearer, and the soup goes off the menu. Then show the price of the tea and the size of the menu, with a space between.',
      headers: MS,
      given: cpp`std::map<std::string, double> menu = {{"tea", 2.5}, {"cake", 3.5}, {"soup", 5}};`,
      add: cpp`menu["tea"] += 0.5;
menu.erase("soup");
std::cout << menu["tea"] << " " << menu.size() << "\n";`,
      hint: '`menu["tea"] += 0.5;` and `menu.erase("soup");`',
      shows: '3 2',
      again: { swap: [['{"tea", 2.5}', '{"tea", 4}']], shows: '4.5 2' },
    }),
    fnTask('medium', 'A safe look', {
      prompt: 'Write `price_of`, which returns the price of an article from a `const` map, or -1 if it isn\'t there.',
      headers: MS,
      write: cpp`double price_of(const std::map<std::string, double>& prices, const std::string& name) {
    if (!prices.contains(name)) {
        return -1;
    }
    return prices.at(name);
}`,
      main: cpp`std::map<std::string, double> prices = {{"tea", 2.5}};
std::cout << price_of(prices, "tea") << " " << price_of(prices, "milk") << "\n";`,
      hint: 'With a `const` map, `[]` isn\'t allowed. Use `prices.at(name)`.',
      shows: '2.5 -1',
      calls: [['price_of({}, "x")', -1], ['price_of({{"a", 1}, {"b", 2}}, "b")', 2]],
    }),
    fnTask('medium', 'Looking makes entries', {
      prompt: '`is_free` should only look, but every question makes a new entry. That is why the program shows `true 3`. Repair it, so that it shows `true 2`.',
      headers: MS,
      starter: `#include <iostream>
#include <map>
#include <string>

${cpp`bool is_free(std::map<int, std::string>& rooms, int number) {
    return rooms[number] == "";
}

int main() {
    std::map<int, std::string> rooms = {{101, "Ana"}, {102, "Ben"}};
    std::cout << std::boolalpha << is_free(rooms, 103) << " " << rooms.size() << "\n";
}`}`,
      answer: `#include <iostream>
#include <map>
#include <string>

${cpp`bool is_free(const std::map<int, std::string>& rooms, int number) {
    return !rooms.contains(number);
}

int main() {
    std::map<int, std::string> rooms = {{101, "Ana"}, {102, "Ben"}};
    std::cout << std::boolalpha << is_free(rooms, 103) << " " << rooms.size() << "\n";
}`}`,
      hint: 'A room is free if the map has no such key. With a `const` map, the mistake couldn\'t even have happened.',
      shows: 'true 2',
      tests: [after('std::map<int, std::string> m = {{1, "x"}}', 'bool a = is_free(m, 1), b = is_free(m, 2)', '!a && b && m.size() == 1')],
    }),
    inMain('medium', 'The small dictionary', {
      prompt: 'Read words until the input ends, and show the translation of each on its own line. For an unknown word, show the word itself with a question mark: `horse?`.',
      headers: MS,
      given: cpp`std::map<std::string, std::string> spanish = {{"dog", "perro"}, {"cat", "gato"}, {"bird", "ave"}};`,
      add: cpp`std::string word;
while (std::cin >> word) {
    if (spanish.contains(word)) {
        std::cout << spanish[word] << "\n";
    } else {
        std::cout << word << "?\n";
    }
}`,
      hint: 'A loop with `std::cin >> word`, and in it the question `spanish.contains(word)`.',
      input: 'cat horse dog\n',
      shows: 'gato\nhorse?\nperro',
      again: { input: 'bird\n', shows: 'ave' },
    }),
    fnTask('hard', 'Points for each player', {
      prompt: 'Write `add_points`, which adds points to a player in the caller\'s map. Unknown players begin at 0. Nobody falls below 0.',
      headers: MS,
      write: cpp`void add_points(std::map<std::string, int>& points, const std::string& name, int amount) {
    points[name] += amount;
    if (points[name] < 0) {
        points[name] = 0;
    }
}`,
      main: cpp`std::map<std::string, int> points;
add_points(points, "Ana", 5);
add_points(points, "Ana", 3);
add_points(points, "Ben", -2);
std::cout << points["Ana"] << " " << points["Ben"] << "\n";`,
      hint: 'Here it is handy that `points[name]` makes a new entry with 0.',
      shows: '8 0',
      tests: [after('std::map<std::string, int> m = {{"a", 5}}', 'add_points(m, "a", -9); add_points(m, "b", 1)', 'm["a"] == 0 && m["b"] == 1')],
    }),
    fnTask('hard', 'Roman numbers', {
      prompt: 'Write `roman_value`, which returns the value of a Roman number of capital letters. A letter that stands before a larger one is taken away: IX is 9. Use a map from `char` to `int`: I 1, V 5, X 10, L 50, C 100, D 500, M 1000.',
      headers: MS,
      write: cpp`int roman_value(const std::string& text) {
    const std::map<char, int> values = {{'I', 1}, {'V', 5}, {'X', 10}, {'L', 50}, {'C', 100}, {'D', 500}, {'M', 1000}};
    int sum = 0;
    for (std::size_t i = 0; i < text.size(); i++) {
        int value = values.at(text[i]);
        if (i + 1 < text.size() && value < values.at(text[i + 1])) {
            sum -= value;
        } else {
            sum += value;
        }
    }
    return sum;
}`,
      main: cpp`std::cout << roman_value("XIV") << "\n";`,
      hint: 'Go through the letters by index. If there is a next one and its value is larger, subtract, otherwise add.',
      shows: '14',
      calls: [['roman_value("MCMXCIX")', 1999], ['roman_value("III")', 3], ['roman_value("")', 0], ['roman_value("MMXXVI")', 2026]],
    }),
    inMain('expert', 'The bank of commands', {
      prompt: 'Read commands until the input ends: `put ana 50`, `take ana 20` and `show ana`. `show` gives `ana: 30`, or `ana: no account`. `take` for too much money or without an account gives `not possible` and changes nothing. Looking must not open an account.',
      headers: MS,
      add: cpp`std::map<std::string, int> money;
std::string command, name;
while (std::cin >> command >> name) {
    if (command == "show") {
        if (money.contains(name)) {
            std::cout << name << ": " << money[name] << "\n";
        } else {
            std::cout << name << ": no account\n";
        }
        continue;
    }
    int amount = 0;
    std::cin >> amount;
    if (command == "put") {
        money[name] += amount;
    } else if (money.contains(name) && money[name] >= amount) {
        money[name] -= amount;
    } else {
        std::cout << "not possible\n";
    }
}`,
      hint: 'Command and name always come. The amount is read only for `put` and `take`. Before you look with `[]`, ask `contains`.',
      input: 'put ana 50\ntake ana 20\nshow ana\ntake ben 5\nshow ben\ntake ana 31\nshow ana\n',
      shows: 'ana: 30\nnot possible\nben: no account\nnot possible\nana: 30',
      again: { input: 'show x\nput x 1\nput x 2\nshow x\n', shows: 'x: no account\nx: 3' },
    }),
    fnTask('expert', 'The other way round', {
      prompt: 'Write `invert`, which swaps keys and values of a map from names to rooms: the result leads from a room to the name. If several people have the same room, keep the first in the alphabet. `for (const auto& [name, room] : rooms)` goes through all entries, in the order of the keys.',
      headers: MS,
      write: cpp`std::map<int, std::string> invert(const std::map<std::string, int>& rooms) {
    std::map<int, std::string> result;
    for (const auto& [name, room] : rooms) {
        if (!result.contains(room)) {
            result[room] = name;
        }
    }
    return result;
}`,
      main: cpp`std::map<int, std::string> who = invert({{"Ben", 7}, {"Ana", 7}, {"Kim", 9}});
std::cout << who[7] << " " << who[9] << " " << who.size() << "\n";`,
      hint: 'A map is always in the order of its keys, so the first in the alphabet comes first. Only write if the room isn\'t there yet.',
      shows: 'Ana Kim 2',
      calls: [['invert({}).size()', 0], ['invert({{"a", 1}, {"b", 2}}).at(2)', '"b"']],
    }),
  ],
  questions: [
    mc('What does a `std::map<std::string, int>` keep?', ['Pairs of a text and a whole number', 'A list of texts', 'Two vectors', 'Only numbers'], 0, 'The text is the key, the number the value.'),
    mc('What happens at `m["x"] = 2;` if "x" is already in the map?', ['The old value is replaced', 'There are two entries for "x"', 'An error', 'Nothing'], 0, 'Every key exists once.', gives('1 2', cpp`std::map<std::string, int> m = {{"x", 1}};
m["x"] = 2;
std::cout << m.size() << " " << m["x"];`, MS)),
    mc('What does `std::cout << m["y"];` do if there is no "y"?', ['It makes an entry with 0 and shows 0', 'It shows an error', 'It shows nothing', 'It shows "y"'], 0, 'That is why you should ask `contains` first.', gives('0 1', cpp`std::map<std::string, int> m;
std::cout << m["y"] << " " << m.size();`, MS)),
    mc('What does `m.at("y")` do if there is no "y"?', ['It stops the program with an error', 'It gives 0', 'It makes an entry', 'It gives -1'], 0, 'It never makes anything new.', fails('uncaught', cpp`std::map<std::string, int> m;
std::cout << m.at("y");`, MS)),
    mc('How do you ask whether a key is there?', ['m.contains("x")', 'm["x"]', 'm.has("x")', 'm == "x"'], 0, 'It only looks, and gives a `bool`.'),
    mc('How do you look something up in a `const` map?', ['With at()', 'With []', 'With push_back', 'Not at all'], 0, '`[]` could make an entry, so it isn\'t allowed there.'),
    mc('What does `m.erase("x")` do if there is no "x"?', ['Nothing', 'An error', 'It makes one', 'It clears the map'], 0, 'It is safe to call.', gives('1', cpp`std::map<std::string, int> m = {{"a", 1}};
m.erase("x");
std::cout << m.size();`, MS)),
    mc('When is a map better than a vector?', ['When you look things up by name', 'When the order of adding matters', 'When you need only a list', 'Always'], 0, 'By number, a vector is simpler and faster.'),
    qShort('What is the first part of an entry called, by which you find the value?', 'key', 'Key and value.'),
  ],
})
