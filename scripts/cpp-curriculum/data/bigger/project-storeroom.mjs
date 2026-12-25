// Templates, exceptions and bigger programs side quest (easy): The storeroom. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fails, fnGives, fnProgram, fnTask, makeProject, mc, snippet, throws } from '../_builders.mjs'

const H = ['map', 'stdexcept', 'string']
const ERRORS = cpp`class StoreError : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};`
const STORE = cpp`class Storeroom {
public:
    void put(const std::string& item, int number) {
        if (number <= 0) {
            throw StoreError("the number must be above 0");
        }
        items_[item] += number;
    }

    void take(const std::string& item, int number) {
        if (count(item) < number) {
            throw StoreError("only " + std::to_string(count(item)) + " " + item);
        }
        items_[item] -= number;
    }

    int count(const std::string& item) const {
        auto it = items_.find(item);
        return it == items_.end() ? 0 : it->second;
    }

    const std::map<std::string, int>& items() const { return items_; }

private:
    std::map<std::string, int> items_;
};`
const BASE = `${ERRORS}\n\n${STORE}`

export default makeProject('easy', {
  id: 'proj_storeroom',
  title: 'The storeroom',
  paragraphs: [
    'A school kitchen keeps account of what is in its storeroom. Things are put in and taken out, and nobody may take more than there is:',
    '```text\nput apples 20\ntake apples 5\ntake apples 99\n! only 15 apples\n```',
    'The class `Storeroom` watches over the rules. If one is broken, it throws a `StoreError`, and its contents stay as they are. The main program decides what to do: here, it shows the text and goes on with the next line.',
  ],
  sandboxCode: fnProgram(BASE, cpp`Storeroom s;
s.put("apples", 20);
s.take("apples", 5);
try {
    s.take("apples", 99);
} catch (const StoreError& e) {
    std::cout << "! " << e.what() << "\n";
}
std::cout << s.count("apples") << "\n";`, H),
  sandboxSnippets: [
    snippet('Nobody catches it', fnProgram(BASE, cpp`// Shows an error: there are no pears.
Storeroom s;
s.take("pears", 1);`, H)),
  ],
  challenges: [
    fnTask('easy', 'What is still there', {
      prompt: 'Write `show`, which shows all items with their number, a line for each: `apples: 20`. Items of which there are 0 are left out.',
      headers: H,
      above: BASE,
      write: cpp`void show(const Storeroom& s) {
    for (const auto& [item, number] : s.items()) {
        if (number > 0) {
            std::cout << item << ": " << number << "\n";
        }
    }
}`,
      main: cpp`Storeroom s;
s.put("pears", 3);
s.put("apples", 20);
s.put("flour", 1);
s.take("flour", 1);
show(s);`,
      hint: 'Go through `s.items()`, a map from the name to the number.',
      shows: 'apples: 20\npears: 3',
      again: { swap: [['"pears", 3', '"plums", 7']], shows: 'apples: 20\nplums: 7' },
    }),
    fnTask('easy', 'Try to take', {
      prompt: 'Write `try_take(s, item, number)`, which takes something out and returns `true`. If there isn\'t enough, it returns `false` instead of throwing.',
      headers: H,
      above: BASE,
      write: cpp`bool try_take(Storeroom& s, const std::string& item, int number) {
    try {
        s.take(item, number);
        return true;
    } catch (const StoreError&) {
        return false;
    }
}`,
      main: cpp`Storeroom s;
s.put("eggs", 10);
std::cout << std::boolalpha << try_take(s, "eggs", 6) << " " << try_take(s, "eggs", 6) << " " << s.count("eggs") << "\n";`,
      hint: 'Call `take` in a `try` block.',
      shows: 'true false 4',
      tests: [after('Storeroom s', 'bool a = try_take(s, "x", 1)', '!a && s.count("x") == 0')],
    }),
    fnTask('medium', 'From one room to the other', {
      prompt: 'Write `move_items(from, to, item, number)`, which takes something out of one storeroom and puts it into another. If anything goes wrong, both stay as they were, and the exception flies on. Think also of a number of 0 or less: `put` refuses it, `take` doesn\'t.',
      headers: H,
      above: BASE,
      write: cpp`void move_items(Storeroom& from, Storeroom& to, const std::string& item, int number) {
    from.take(item, number);
    try {
        to.put(item, number);
    } catch (...) {
        from.take(item, -number);
        throw;
    }
}`,
      main: cpp`Storeroom a, b;
a.put("rice", 10);
move_items(a, b, "rice", 4);
std::cout << a.count("rice") << " " << b.count("rice") << "\n";
try {
    move_items(a, b, "rice", -3);
} catch (const StoreError& e) {
    std::cout << e.what() << ", " << a.count("rice") << " " << b.count("rice") << "\n";
}`,
      hint: 'Check the number yourself first, and throw a `StoreError`. Or undo `take`, if `put` throws.',
      shows: '6 4\nthe number must be above 0, 6 4',
      tests: [after('Storeroom a, b; a.put("x", 1)', 'try { move_items(a, b, "x", 2); } catch (const StoreError&) {}', 'a.count("x") == 1 && b.count("x") == 0')],
    }),
    fnTask('medium', 'All for one recipe', {
      prompt: 'Write `cook(s, recipe)`. A recipe is a map from the item to the number needed. Either everything is taken out, or, if anything is missing, nothing at all, and a `StoreError` is thrown that names **everything** that is missing, in the order of the map: `missing: 2 eggs, 1 milk`.',
      headers: H,
      above: `${BASE}\n\nusing Recipe = std::map<std::string, int>;`,
      write: cpp`void cook(Storeroom& s, const Recipe& recipe) {
    std::string missing;
    for (const auto& [item, number] : recipe) {
        if (s.count(item) < number) {
            missing += (missing.empty() ? "" : ", ") + std::to_string(number - s.count(item)) + " " + item;
        }
    }
    if (!missing.empty()) {
        throw StoreError("missing: " + missing);
    }
    for (const auto& [item, number] : recipe) {
        s.take(item, number);
    }
}`,
      main: cpp`Storeroom s;
s.put("eggs", 4);
s.put("flour", 5);
Recipe pancakes = {{"eggs", 3}, {"flour", 1}, {"milk", 1}};
try {
    cook(s, pancakes);
} catch (const StoreError& e) {
    std::cout << e.what() << "\n";
}
s.put("milk", 1);
cook(s, pancakes);
std::cout << s.count("eggs") << s.count("flour") << s.count("milk") << "\n";`,
      hint: 'Two loops: the first only looks and collects what is missing, and the second takes.',
      shows: 'missing: 1 milk\n140',
      tests: [throws('[] { Storeroom s; cook(s, {{"x", 1}}); return 0; }()', 'StoreError'), after('Storeroom s; s.put("a", 9)', 'try { cook(s, {{"a", 1}, {"b", 1}}); } catch (const StoreError&) {}', 's.count("a") == 9')],
    }),
    fnTask('hard', 'Any kind of label', {
      prompt: 'Until now, items are texts. Make a class template `Counter<T>` of it, which counts things of any type that can be a key of a map: `add(thing, number = 1)`, `count(thing)`, `total()`, and `most()`, which returns the thing there is most of (the first in the order of the map if there are several), or throws a `std::logic_error` if it is empty.',
      headers: H,
      write: cpp`template <class T>
class Counter {
public:
    void add(const T& thing, int number = 1) { counts_[thing] += number; }

    int count(const T& thing) const {
        auto it = counts_.find(thing);
        return it == counts_.end() ? 0 : it->second;
    }

    int total() const {
        int sum = 0;
        for (const auto& [thing, number] : counts_) {
            sum += number;
        }
        return sum;
    }

    const T& most() const {
        if (counts_.empty()) {
            throw std::logic_error("nothing counted yet");
        }
        auto best = counts_.begin();
        for (auto it = counts_.begin(); it != counts_.end(); ++it) {
            if (it->second > best->second) {
                best = it;
            }
        }
        return best->first;
    }

private:
    std::map<T, int> counts_;
};`,
      main: cpp`Counter<char> letters;
for (char c : std::string("banana")) {
    letters.add(c);
}
Counter<std::string> stock;
stock.add("tea", 5);
std::cout << letters.most() << letters.count('a') << " " << letters.total() << " " << stock.count("tea") << "\n";`,
      hint: 'Inside, there is a `std::map<T, int>`. A parameter with a default value: `int number = 1`.',
      shows: 'a3 6 5',
      tests: [throws('Counter<int>().most()', 'std::logic_error'), after('Counter<int> c', 'c.add(9); c.add(2)', 'c.most() == 2 && c.count(5) == 0')],
    }),
    fnTask('expert', 'The storeroom\'s book', {
      prompt: 'Read lines until the input ends: `put apples 20`, `take apples 5`, `count apples`. `count` shows the number. If something goes wrong, show `line 3: ` and the reason, and go on: the text of the `StoreError`, or `I don\'t understand` for an unknown command, a missing or wrong number, or something more behind it. An empty line counts, but does nothing.',
      headers: [...H, 'sstream'],
      starter: fnProgram(BASE, '', [...H, 'sstream']),
      answer: fnProgram(`${BASE}\n\n${cpp`void run(Storeroom& s, const std::string& line) {
    std::istringstream in(line);
    std::string command, item, rest;
    int number = 0;
    if (!(in >> command)) {
        return;
    }
    bool counting = command == "count";
    if (!counting && command != "put" && command != "take") {
        throw StoreError("I don't understand");
    }
    if (!(in >> item) || (!counting && !(in >> number)) || in >> rest) {
        throw StoreError("I don't understand");
    }
    if (counting) {
        std::cout << s.count(item) << "\n";
    } else if (command == "put") {
        s.put(item, number);
    } else {
        s.take(item, number);
    }
}`}`, cpp`Storeroom s;
std::string line;
int number = 0;
while (std::getline(std::cin, line)) {
    number++;
    try {
        run(s, line);
    } catch (const StoreError& e) {
        std::cout << "line " << number << ": " << e.what() << "\n";
    }
}`, [...H, 'sstream']),
      hint: 'A function for a single line throws if anything is wrong. The loop around it needs only one `try`.',
      input: 'put apples 20\ntake apples 99\n\ntake apples five\ntake apples 5\ncount apples\neat apples\n',
      shows: 'line 2: only 20 apples\nline 4: I don\'t understand\n15\nline 7: I don\'t understand',
      again: { input: 'count tea\nput tea 0\nput tea 5 6\nput\n', shows: '0\nline 2: the number must be above 0\nline 3: I don\'t understand\nline 4: I don\'t understand' },
    }),
  ],
  questions: [
    mc('Who decides what happens after a `StoreError`?', ['The one who catches it', 'The class Storeroom', 'The compiler', 'Nobody'], 0, 'The class only reports it.'),
    mc('Why does `take` check before it changes something?', ['So that everything stays as it was if it throws', 'It is faster', 'Because of the map', 'It makes no difference'], 0, 'First check, then change.'),
    mc('What happens with `s.take("pears", 1)` without a `try`?', ['The program stops with an error', 'Nothing', 'There are -1 pears', 'It asks again'], 0, 'Nobody catches the exception.', fails('uncaught', 'throw std::runtime_error("only 0 pears");', ['stdexcept'])),
    mc('What does `count("x")` give for an item that was never there?', ['0', 'An exception', '-1', 'An empty text'], 0, 'That is nothing unexpected.', fnGives('0', BASE, 'Storeroom s;\nstd::cout << s.count("x");', H)),
    mc('Why does `StoreError` derive from `std::runtime_error`?', ['It gets the text, and fits catch (const std::exception&)', 'It must', 'It is shorter to type', 'So that it can\'t be caught'], 0, 'Two advantages at no cost.'),
    mc('What do you need `Counter<T>` for, instead of a class for texts?', ['One class counts letters, numbers and texts', 'It counts faster', 'It has no map', 'It can\'t throw'], 0, 'The type stays open.'),
  ],
})
