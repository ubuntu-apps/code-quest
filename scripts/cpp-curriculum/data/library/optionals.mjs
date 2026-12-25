// The standard library: Perhaps a value. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fails, fnExample, fnGives, fnProgram, fnTask, gives, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const O = ['optional']
export default makeTopic({
  id: 'optionals',
  title: 'Perhaps a value',
  paragraphs: [
    'What should a search return if it finds nothing? -1 works for an index. But what if -1 could be a real answer, such as a temperature? A `std::optional<int>` holds **an `int` or nothing**, and says so openly.',
    fnExample(cpp`std::optional<int> first_negative(const std::vector<int>& values) {
    for (int n : values) {
        if (n < 0) {
            return n;
        }
    }
    return std::nullopt;
}`, cpp`std::optional<int> found = first_negative({4, 7, -3, 9});
if (found) {
    std::cout << "found " << *found << "\n";
} else {
    std::cout << "none\n";
}`, ['optional', 'vector']),
    'You return a value as usual, or `std::nullopt` for "nothing". The caller asks with `if (found)`, and gets the value with a star: `*found`.',
    '`found.value_or(0)` gives the value, or the one in brackets if there is none. That often saves the `if`.',
    'A star on an empty optional is a mistake, just as with an index outside. CodeQuest stops the program. `found.value()` checks everywhere, and throws an error if there is nothing.',
    'Two values that belong together for a moment can go into a `std::pair` (from `<utility>`), such as a minimum and a maximum. You unpack it right away:',
    fnExample(cpp`std::pair<int, int> split(int minutes) {
    return {minutes / 60, minutes % 60};
}`, cpp`auto [hours, rest] = split(135);
std::cout << hours << " h " << rest << " min\n";`, ['utility']),
    'Without unpacking, the two are called `first` and `second`. That says little, so for everything longer-lived, a struct with good names is better.',
  ],
  sandboxCode: fnProgram(cpp`std::optional<int> to_number(const std::string& text) {
    if (text.empty()) {
        return std::nullopt;
    }
    for (char c : text) {
        if (!std::isdigit(c)) {
            return std::nullopt;
        }
    }
    return std::stoi(text);
}`, cpp`std::cout << to_number("42").value_or(-1) << "\n";
std::cout << to_number("tea").value_or(-1) << "\n";
std::cout << std::boolalpha << to_number("").has_value() << "\n";`, ['cctype', 'optional', 'string']),
  sandboxSnippets: [
    snippet('A member that may be missing', fnProgram(cpp`struct Person {
    std::string name;
    std::optional<std::string> phone;
};

void show(const Person& p) {
    std::cout << p.name << ": " << p.phone.value_or("no phone") << "\n";
}`, cpp`show({"Ana", "555-1"});
show({"Ben", std::nullopt});`, ['optional', 'string'])),
    snippet('Nothing in it', programWith(O, cpp`// Shows an error: the optional is empty.
std::optional<int> n;
std::cout << *n << "\n";`)),
  ],
  readMore: CPPREF('utility/optional', 'cppreference: std::optional'),
  challenges: [
    fnTask('easy', 'Divide, if possible', {
      prompt: 'Write `divide`, which returns the quotient of two `double`, or nothing if the second one is 0.',
      headers: O,
      write: cpp`std::optional<double> divide(double a, double b) {
    if (b == 0) {
        return std::nullopt;
    }
    return a / b;
}`,
      main: cpp`std::cout << divide(9, 2).value_or(-1) << " " << divide(9, 0).value_or(-1) << "\n";`,
      hint: 'The type of the answer is `std::optional<double>`. "Nothing" is `std::nullopt`.',
      shows: '4.5 -1',
      calls: [['divide(1, 0).has_value()', false], ['divide(0, 5).value()', 0]],
    }),
    fnTask('easy', 'Show it or not', {
      prompt: 'Write `show`, which shows an optional number, or `unknown` if there is none.',
      headers: O,
      write: cpp`void show(std::optional<int> n) {
    if (n) {
        std::cout << *n << "\n";
    } else {
        std::cout << "unknown\n";
    }
}`,
      main: cpp`show(42);
show(std::nullopt);
show(0);`,
      hint: '`if (n)` asks whether there is a value, and `*n` is the value.',
      shows: '42\nunknown\n0',
      again: { swap: [['show(42)', 'show(-1)']], shows: '-1\nunknown\n0' },
    }),
    fnTask('easy', 'Two answers', {
      prompt: 'Write `min_max`, which returns the smaller and the larger of two whole numbers as a `std::pair`.',
      headers: ['utility'],
      write: cpp`std::pair<int, int> min_max(int a, int b) {
    if (a < b) {
        return {a, b};
    }
    return {b, a};
}`,
      main: cpp`auto [low, high] = min_max(9, 4);
std::cout << low << " " << high << "\n";`,
      hint: 'The type is `std::pair<int, int>`, and you return `{a, b}` or `{b, a}`.',
      shows: '4 9',
      calls: [['min_max(1, 2).first', 1], ['min_max(5, 5).second', 5]],
    }),
    fnTask('medium', 'The largest, if there is one', {
      prompt: 'Write `largest`, which returns the largest value of a vector, or nothing for an empty one.',
      headers: ['optional', 'vector'],
      write: cpp`std::optional<int> largest(const std::vector<int>& values) {
    std::optional<int> best;
    for (int n : values) {
        if (!best || n > *best) {
            best = n;
        }
    }
    return best;
}`,
      main: cpp`std::cout << largest({-5, -2, -9}).value_or(0) << " " << std::boolalpha << largest({}).has_value() << "\n";`,
      hint: 'Start with an empty `std::optional<int> best;`. A value is better if there is none yet (`!best`) or if it is larger than `*best`.',
      shows: '-2 false',
      calls: [['largest({7}).value()', 7], ['largest({1, 3, 2}) == 3', true]],
    }),
    fnTask('medium', 'Is that a number?', {
      prompt: 'Write `to_number`, which turns a text into a whole number, or returns nothing if it isn\'t one. Allowed are digits, with one `-` in front. Texts have at most 9 digits.',
      headers: ['cctype', 'optional', 'string'],
      write: cpp`std::optional<int> to_number(const std::string& text) {
    std::size_t start = text.starts_with('-') ? 1 : 0;
    if (text.size() == start) {
        return std::nullopt;
    }
    for (std::size_t i = start; i < text.size(); i++) {
        if (!std::isdigit(text[i])) {
            return std::nullopt;
        }
    }
    return std::stoi(text);
}`,
      main: cpp`std::cout << to_number("-42").value_or(0) << " " << std::boolalpha << to_number("4x").has_value() << "\n";`,
      hint: 'If the text starts with `-`, check from index 1 on. There must be at least one digit. Then `std::stoi` does the rest.',
      shows: '-42 false',
      calls: [['to_number("").has_value()', false], ['to_number("-").has_value()', false], ['to_number("0") == 0', true], ['to_number("1-2").has_value()', false], ['to_number("--5").has_value()', false]],
    }),
    fnTask('medium', 'In a map', {
      prompt: 'Write `look_up`, which returns the value for a key of a map, or nothing. `prices.find(name)` returns an iterator, just as in a vector. Its entry has the parts `first` (the key) and `second` (the value).',
      headers: ['map', 'optional', 'string'],
      write: cpp`std::optional<double> look_up(const std::map<std::string, double>& prices, const std::string& name) {
    auto it = prices.find(name);
    if (it == prices.end()) {
        return std::nullopt;
    }
    return it->second;
}`,
      main: cpp`std::map<std::string, double> prices = {{"tea", 2.5}};
std::cout << look_up(prices, "tea").value_or(0) << " " << look_up(prices, "milk").value_or(0) << "\n";`,
      hint: 'Compare with `prices.end()`. The value is `it->second`.',
      shows: '2.5 0',
      calls: [['look_up({}, "x").has_value()', false], ['look_up({{"x", 0}}, "x").has_value()', true]],
    }),
    fnTask('hard', 'Sum of two', {
      prompt: 'Write `find_pair`, which looks for two different places in a vector whose values add up to `sum`, and returns the two indexes as a `std::pair`, the smaller one first. If there are none, return nothing. If there are several pairs, take the one with the smallest first index, then the smallest second.',
      headers: ['optional', 'utility', 'vector'],
      write: cpp`std::optional<std::pair<int, int>> find_pair(const std::vector<int>& values, int sum) {
    int size = static_cast<int>(values.size());
    for (int i = 0; i < size; i++) {
        for (int j = i + 1; j < size; j++) {
            if (values[i] + values[j] == sum) {
                return std::pair{i, j};
            }
        }
    }
    return std::nullopt;
}`,
      main: cpp`if (auto found = find_pair({8, 3, 5, 7}, 12)) {
    auto [i, j] = *found;
    std::cout << i << " and " << j << "\n";
}`,
      hint: 'Two loops, the inner one from `i + 1`. The type is `std::optional<std::pair<int, int>>`, and you return `std::pair{i, j}`.',
      shows: '2 and 3',
      calls: [['find_pair({1, 2}, 9).has_value()', false], ['find_pair({5}, 10).has_value()', false], ['find_pair({5, 5}, 10).value().second', 1], ['find_pair({1, 4, 3, 2}, 5).value().second', 1]],
    }),
    fnTask('hard', 'Read a setting', {
      prompt: 'Write `setting`, which looks for a line `name=value` in a text with several lines, and returns the value for a name (perhaps an empty one). If there is no such line, return nothing.',
      headers: ['optional', 'sstream', 'string'],
      write: cpp`std::optional<std::string> setting(const std::string& text, const std::string& name) {
    std::istringstream in(text);
    std::string line;
    while (std::getline(in, line)) {
        if (line.starts_with(name + "=")) {
            return line.substr(name.size() + 1);
        }
    }
    return std::nullopt;
}`,
      main: cpp`std::string text = "colour=blue\nsize=12\nnote=\n";
std::cout << setting(text, "size").value_or("?") << " " << setting(text, "font").value_or("?") << "\n";`,
      hint: 'Go through the lines with a string stream. The line must start with `name + "="`.',
      shows: '12 ?',
      calls: [['setting("a=1\\nab=2", "ab").value()', '"2"'], ['setting("note=", "note").has_value()', true], ['setting("", "a").has_value()', false], ['setting("x=a=b", "x").value()', '"a=b"']],
    }),
    fnTask('expert', 'Both or nothing', {
      prompt: 'Write `parse_time`, which turns a text such as `"8:05"` into minutes since midnight, or returns nothing if it isn\'t a time: exactly one colon, only digits around it (1 or 2 before, exactly 2 after), hours up to 23, minutes up to 59.',
      headers: ['cctype', 'optional', 'string'],
      write: cpp`std::optional<int> number_part(const std::string& text) {
    if (text.empty() || text.size() > 2) {
        return std::nullopt;
    }
    for (char c : text) {
        if (!std::isdigit(c)) {
            return std::nullopt;
        }
    }
    return std::stoi(text);
}

std::optional<int> parse_time(const std::string& text) {
    std::size_t colon = text.find(':');
    if (colon == std::string::npos || text.size() - colon != 3) {
        return std::nullopt;
    }
    auto hours = number_part(text.substr(0, colon));
    auto minutes = number_part(text.substr(colon + 1));
    if (!hours || !minutes || *hours > 23 || *minutes > 59) {
        return std::nullopt;
    }
    return *hours * 60 + *minutes;
}`,
      main: cpp`std::cout << parse_time("8:05").value_or(-1) << " " << parse_time("25:00").value_or(-1) << "\n";`,
      hint: 'A helper turns a part of one or two digits into an optional number. The time exists only if both parts do.',
      shows: '485 -1',
      calls: [['parse_time("23:59") == 1439', true], ['parse_time("8:5").has_value()', false], ['parse_time("0800").has_value()', false], ['parse_time(":30").has_value()', false], ['parse_time("1:2:3").has_value()', false], ['parse_time("00:00") == 0', true], ['parse_time("-1:00").has_value()', false], ['parse_time("8:60").has_value()', false]],
    }),
    fnTask('expert', 'The cheapest offer', {
      prompt: 'Each offer has a shop and perhaps a price. Write `cheapest`, which returns the offer with the lowest price, or nothing if no offer has a price. The first one wins if two are equal.',
      headers: ['optional', 'string', 'vector'],
      above: cpp`struct Offer {
    std::string shop;
    std::optional<double> price;
};`,
      write: cpp`std::optional<Offer> cheapest(const std::vector<Offer>& offers) {
    std::optional<Offer> best;
    for (const Offer& o : offers) {
        if (o.price && (!best || *o.price < *best->price)) {
            best = o;
        }
    }
    return best;
}`,
      main: cpp`auto best = cheapest({{"North", 12.5}, {"South", std::nullopt}, {"West", 9.9}});
std::cout << (best ? best->shop : "none") << "\n";`,
      hint: 'Skip offers without a price. An offer is better if there is no best one yet, or if `*o.price < *best->price`.',
      shows: 'West',
      calls: [['cheapest({}).has_value()', false], ['cheapest({{"a", std::nullopt}}).has_value()', false], ['cheapest({{"a", 1}, {"b", 1}}).value().shop', '"a"']],
    }),
  ],
  questions: [
    mc('What does a `std::optional<int>` hold?', ['An int or nothing', 'Always an int', 'Two ints', 'A list'], 0, 'And everyone sees that there may be nothing.'),
    mc('What do you return for "nothing"?', ['std::nullopt', '-1', 'nothing', '""'], 0, 'From the header `<optional>`.'),
    mc('What does `found.value_or(7)` give if `found` is empty?', ['7', '0', 'An error', 'nothing'], 0, 'Otherwise it gives the value itself.', gives('7', 'std::optional<int> f;\nstd::cout << f.value_or(7);', O)),
    mc('How do you ask whether there is a value?', ['if (found)', 'if (found == 0)', 'if (*found)', 'if (found.size())'], 0, 'Or with `found.has_value()`.'),
    mc('What does `if (n)` answer for `std::optional<int> n = 0;`?', ['true, for there is a value', 'false, since it is 0', 'An error', '0'], 0, 'The question is only whether there is something.', gives('yes', 'std::optional<int> n = 0;\nif (n) { std::cout << "yes"; }', O)),
    mc('What happens with `*n` if `n` is empty?', ['It is a mistake, and CodeQuest stops the program', 'It gives 0', 'It gives nothing', 'It makes a value'], 0, 'Ask first.', fails('library', 'std::optional<int> n;\nstd::cout << *n;', O)),
    mc('What is `p.second` in `std::pair<int, int> p = {4, 9};`?', ['9', '4', '2', '13'], 0, 'The two parts are `first` and `second`.', gives('9', 'std::pair<int, int> p = {4, 9};\nstd::cout << p.second;', ['utility'])),
    mc('When is a struct better than a pair?', ['When the parts deserve good names', 'Never', 'When both have the same type', 'When there are fewer than two'], 0, '`first` and `second` say little.'),
    qShort('Which sign before an optional gives its value?', '*', '`*found`', fnGives('5', 'std::optional<int> f() { return 5; }', 'std::cout << *f();', O)),
  ],
})
