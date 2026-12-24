// Text and vectors side quest (easy): A shopping list. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, gives, makeProject, mc, snippet } from '../_builders.mjs'

const VS = ['string', 'vector']
const SHOW = cpp`void show_list(const std::vector<std::string>& items) {
    if (items.empty()) {
        std::cout << "The list is empty\n";
    }
    for (std::size_t i = 0; i < items.size(); i++) {
        std::cout << i + 1 << ". " << items[i] << "\n";
    }
}`
const FIND = cpp`int find_item(const std::vector<std::string>& items, const std::string& name) {
    for (std::size_t i = 0; i < items.size(); i++) {
        if (items[i] == name) {
            return static_cast<int>(i);
        }
    }
    return -1;
}`
export default makeProject('easy', {
  id: 'proj_shopping',
  title: 'A shopping list',
  paragraphs: [
    'Make a shopping list that obeys commands:',
    '```text\nadd green apples\nadd milk\nbought milk\nshow\n1. green apples\n```',
    'The list is a `std::vector<std::string>`. Each command gets a function of its own: show, find, add and remove. The functions that change the list take it by reference, the others by `const` reference.',
    'Names may have several words, so read the command with `>>` and the rest of the line with `std::getline(std::cin >> std::ws, name)`.',
    'Build and test the pieces first. The last task puts them together.',
  ],
  sandboxCode: fnProgram(SHOW, cpp`std::vector<std::string> items;
show_list(items);
items.push_back("tea");
items.push_back("green apples");
show_list(items);`, VS),
  sandboxSnippets: [
    snippet('Command and rest', fnProgram(cpp`void obey(const std::string& command, const std::string& rest) {
    std::cout << command << " -> " << rest << "\n";
}`, cpp`std::string command, rest;
while (std::cin >> command) {
    std::getline(std::cin >> std::ws, rest);
    obey(command, rest);
}`, ['string'])),
  ],
  challenges: [
    fnTask('easy', 'Show the list', {
      prompt: 'Write `show_list`, which shows the items with numbers from 1 on: `1. tea`. For an empty list it shows `The list is empty`.',
      headers: VS,
      write: SHOW,
      main: cpp`show_list({"tea", "green apples"});`,
      hint: 'You need the index here. The number is `i + 1`.',
      shows: '1. tea\n2. green apples',
      again: [{ swap: [['{"tea", "green apples"}', '{}']], shows: 'The list is empty' }, { swap: [['{"tea", "green apples"}', '{"nuts"}']], shows: '1. nuts' }],
    }),
    fnTask('easy', 'Find an item', {
      prompt: 'Write `find_item`, which returns the index of an item, or -1 if it isn\'t on the list.',
      headers: VS,
      write: FIND,
      main: cpp`std::cout << find_item({"tea", "milk"}, "milk") << "\n";`,
      hint: 'Return the index as an `int` as soon as it is found, and -1 after the loop.',
      shows: '1',
      calls: [['find_item({"tea"}, "nuts")', -1], ['find_item({}, "tea")', -1], ['find_item({"a", "a"}, "a")', 0]],
    }),
    fnTask('medium', 'No doubles', {
      prompt: 'Write `add_item`, which puts an item at the end and returns `true`. If it is already on the list, it changes nothing and returns `false`.',
      headers: VS,
      above: FIND,
      write: cpp`bool add_item(std::vector<std::string>& items, const std::string& name) {
    if (find_item(items, name) != -1) {
        return false;
    }
    items.push_back(name);
    return true;
}`,
      main: cpp`std::vector<std::string> items = {"tea"};
std::cout << std::boolalpha << add_item(items, "milk") << " " << add_item(items, "tea") << " " << items.size() << "\n";`,
      hint: 'Use `find_item`. The list is taken by reference, without `const`.',
      shows: 'true false 2',
      tests: [after('std::vector<std::string> v', 'bool ok = add_item(v, "x")', 'ok && v.size() == 1 && v[0] == "x"')],
    }),
    fnTask('medium', 'Bought!', {
      prompt: 'Write `remove_item`, which takes an item off the list and returns `true`, or `false` if it wasn\'t there. The order of the others stays.',
      headers: VS,
      above: FIND,
      write: cpp`bool remove_item(std::vector<std::string>& items, const std::string& name) {
    int place = find_item(items, name);
    if (place == -1) {
        return false;
    }
    items.erase(items.begin() + place);
    return true;
}`,
      main: cpp`std::vector<std::string> items = {"tea", "milk", "nuts"};
std::cout << std::boolalpha << remove_item(items, "milk") << " " << items[1] << "\n";`,
      hint: 'Keep the answer of `find_item`. If it isn\'t -1: `items.erase(items.begin() + place);`.',
      shows: 'true nuts',
      tests: [after('std::vector<std::string> v = {"a"}', 'bool ok = remove_item(v, "b")', '!ok && v.size() == 1'), after('std::vector<std::string> v = {"a"}', 'bool ok = remove_item(v, "a")', 'ok && v.empty()')],
    }),
    fnTask('hard', 'In one line', {
      prompt: 'Write `list_text`, which returns the list as a sentence: `"nothing"`, `"tea"`, `"tea and milk"` or `"tea, milk and nuts"`.',
      headers: VS,
      write: cpp`std::string list_text(const std::vector<std::string>& items) {
    if (items.empty()) {
        return "nothing";
    }
    std::string text = items[0];
    for (std::size_t i = 1; i < items.size(); i++) {
        text += i == items.size() - 1 ? " and " : ", ";
        text += items[i];
    }
    return text;
}`,
      main: cpp`std::cout << "Buy " << list_text({"tea", "milk", "nuts"}) << "\n";`,
      hint: 'Begin with the first item. Before each other one comes `", "`, but before the last one `" and "`.',
      shows: 'Buy tea, milk and nuts',
      calls: [['list_text({})', '"nothing"'], ['list_text({"tea"})', '"tea"'], ['list_text({"tea", "milk"})', '"tea and milk"']],
    }),
    fnTask('expert', 'The whole program', {
      prompt: 'Read commands until the input ends: `add name`, `bought name` and `show`. For an item that is already there, show `Already there: name`, and for one that isn\'t, `Not there: name`. An unknown command gives `Unknown: command`, and the rest of its line is ignored. `show` stands alone on its line and uses the numbers from before, or `The list is empty`.',
      headers: VS,
      starter: fnProgram(`${FIND}\n\n${SHOW}`, '', VS),
      answer: fnProgram(`${FIND}\n\n${SHOW}`, cpp`std::vector<std::string> items;
std::string command, name;
while (std::cin >> command) {
    if (command == "show") {
        show_list(items);
        continue;
    }
    std::getline(std::cin >> std::ws, name);
    int place = find_item(items, name);
    if (command == "add") {
        if (place == -1) {
            items.push_back(name);
        } else {
            std::cout << "Already there: " << name << "\n";
        }
    } else if (command == "bought") {
        if (place == -1) {
            std::cout << "Not there: " << name << "\n";
        } else {
            items.erase(items.begin() + place);
        }
    } else {
        std::cout << "Unknown: " << command << "\n";
    }
}`, VS),
      hint: 'Deal with `show` first, because it has no name. For all others, read the rest of the line, and look for the item once.',
      input: 'show\nadd green apples\nadd milk\nadd milk\nbought tea\nbought milk\neat green apples\nshow\n',
      shows: 'The list is empty\nAlready there: milk\nNot there: tea\nUnknown: eat\n1. green apples',
      again: { input: 'add a\nadd b\nbought a\nshow\n', shows: '1. b' },
    }),
  ],
  questions: [
    mc('Why does `show_list` take a `const std::vector<std::string>&`?', ['It only looks at the list and needs no copy', 'It changes the list', 'Vectors can\'t be copied', 'It returns the list'], 0, 'The functions that change it leave out the `const`.'),
    mc('Why does `add_item` return a `bool`?', ['So that the caller knows whether something was added', 'Because it is void', 'To count the items', 'Every function must'], 0, 'The caller can then show a message, or not.'),
    mc('Which item has the number 1 on the screen?', ['items[0]', 'items[1]', 'items.back()', 'items.size()'], 0, 'People count from 1, vectors from 0.'),
    mc('Why does `items.erase(items.begin() + place)` need a check first?', ['place may be -1', 'erase is slow', 'begin() may be missing', 'It doesn\'t'], 0, '-1 would lie before the start.'),
    mc('Why is the rest of the line read with `std::getline`?', ['Names may have several words', 'It is faster', '>> can\'t read texts', 'It adds a line'], 0, '`>>` would stop at "green".'),
    mc('What does this show?\n```\nstd::vector<std::string> v = {"a", "b", "c"};\nv.erase(v.begin() + 1);\nstd::cout << v[1];\n```', ['c', 'b', 'a', 'An error'], 0, 'c moves up to the index 1.', gives('c', cpp`std::vector<std::string> v = {"a", "b", "c"};
v.erase(v.begin() + 1);
std::cout << v[1];`, VS)),
  ],
})
