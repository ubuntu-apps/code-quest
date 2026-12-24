// Text and vectors: Insert, remove, reorder. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, exampleWith, fails, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const V = ['vector']
const VS = ['string', 'vector']
export default makeTopic({
  id: 'changing_vectors',
  title: 'Insert, remove, reorder',
  paragraphs: [
    'You know `push_back`. Its opposite is `pop_back()`, which removes the last value. Both are very fast.',
    'In the middle or at the start, `insert` and `erase` do the work. They want a place, and you write it as `v.begin() + i`: "i steps after the start".',
    exampleWith(V, cpp`std::vector<int> v = {10, 20, 30};
v.insert(v.begin() + 1, 15);
v.erase(v.begin());
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`),
    'All values behind the place move by one, so for very long vectors this takes time. That is why adding at the end is the usual way.',
    '`v.clear()` removes everything. `v.resize(5)` makes the size 5: it cuts off or fills up with zeros. With `a = b` a vector takes over all values of another one, as its own copy.',
    '**Removing several values** in a loop is tricky: after `erase`, the next value has moved to the same index. So go on only if you removed nothing:',
    exampleWith(V, cpp`std::vector<int> v = {1, 2, 2, 3};
std::size_t i = 0;
while (i < v.size()) {
    if (v[i] == 2) {
        v.erase(v.begin() + i);
    } else {
        i++;
    }
}
std::cout << v.size() << "\n";`),
    'There is a short form for this: `std::erase(v, 2);` removes all values that are 2.',
    'Adding or removing may move the values to another place in memory. References to them, and places from `begin()`, are no longer good after that. Fetch them again.',
  ],
  sandboxCode: programWith(VS, cpp`std::vector<std::string> queue = {"Ana", "Ben", "Kim"};
queue.erase(queue.begin());
queue.push_back("Eva");
queue.insert(queue.begin(), "Doctor");
for (const std::string& name : queue) {
    std::cout << name << "\n";
}`),
  sandboxSnippets: [
    snippet('The last goes', programWith(V, cpp`std::vector<int> v = {1, 2, 3};
v.pop_back();
v.pop_back();
std::cout << v.size() << " " << v.back() << "\n";`)),
    snippet('Its own copy', programWith(V, cpp`std::vector<int> a = {1, 2, 3};
std::vector<int> b = a;
b[0] = 99;
std::cout << a[0] << " " << b[0] << "\n";`)),
    snippet('Erase all', programWith(V, cpp`std::vector<int> v = {5, 0, 7, 0};
std::erase(v, 0);
std::cout << v.size() << "\n";`)),
    snippet('A reference too old', programWith(V, cpp`// Shows an error: the values have moved, and first leads to the old place.
std::vector<int> v = {1, 2, 3};
int& first = v[0];
v.push_back(4);
std::cout << first << "\n";`)),
  ],
  readMore: CPPREF('container/vector/erase', 'cppreference: vector::erase'),
  challenges: [
    inMain('easy', 'Undo', {
      prompt: 'Remove the last two values. Then show the size and the last value, with a space between.',
      headers: V,
      given: cpp`std::vector<int> v = {4, 8, 15, 16, 23};`,
      add: cpp`v.pop_back();
v.pop_back();
std::cout << v.size() << " " << v.back() << "\n";`,
      hint: '`v.pop_back();` twice.',
      shows: '3 15',
      again: { swap: [['{4, 8, 15, 16, 23}', '{1, 2, 3}']], shows: '1 1' },
    }),
    inMain('easy', 'Who is next?', {
      prompt: 'The first person in the queue has been served. Remove them, and show who is first now.',
      headers: VS,
      given: cpp`std::vector<std::string> queue = {"Ana", "Ben", "Kim"};`,
      add: cpp`queue.erase(queue.begin());
std::cout << queue.front() << "\n";`,
      hint: '`queue.erase(queue.begin());`',
      shows: 'Ben',
      again: { swap: [['"Ben"', '"Zoe"']], shows: 'Zoe' },
    }),
    inMain('easy', 'Squeezed in', {
      prompt: 'Insert `35` between 30 and 40. The place is the index 3. Then show all values with a space after each.',
      headers: V,
      given: cpp`std::vector<int> v = {10, 20, 30, 40};`,
      add: cpp`v.insert(v.begin() + 3, 35);
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: '`v.insert(v.begin() + 3, 35);`',
      shows: '10 20 30 35 40',
      again: { swap: [['{10, 20, 30, 40}', '{1, 2, 3}']], shows: '1 2 3 35' },
    }),
    fnTask('medium', 'Remove by index', {
      prompt: 'Write `remove_at`, which removes the value at an index from the caller\'s vector and returns `true`. If there is no such index (it may be negative), it changes nothing and returns `false`.',
      headers: V,
      write: cpp`bool remove_at(std::vector<int>& values, int index) {
    if (index < 0 || index >= static_cast<int>(values.size())) {
        return false;
    }
    values.erase(values.begin() + index);
    return true;
}`,
      main: cpp`std::vector<int> v = {5, 6, 7};
std::cout << std::boolalpha << remove_at(v, 1) << " " << remove_at(v, 9) << " " << v.size() << "\n";`,
      hint: 'First the bad indexes: `return false;`. Then `values.erase(values.begin() + index);`.',
      shows: 'true false 2',
      tests: [after('std::vector<int> v = {5, 6, 7}', 'bool ok = remove_at(v, 1)', 'ok && v == std::vector<int>{5, 7}'), after('std::vector<int> v = {5}', 'bool ok = remove_at(v, -1)', '!ok && v.size() == 1'), after('std::vector<int> v = {5}', 'bool ok = remove_at(v, 1)', '!ok && v.size() == 1')],
    }),
    fnTask('medium', 'One is left over', {
      prompt: '`remove_zeros` should remove all zeros, but when two stand side by side, one stays. Repair it.',
      starter: `#include <iostream>
#include <vector>

${cpp`void remove_zeros(std::vector<int>& v) {
    for (std::size_t i = 0; i < v.size(); i++) {
        if (v[i] == 0) {
            v.erase(v.begin() + i);
        }
    }
}

int main() {
    std::vector<int> v = {5, 0, 0, 7};
    remove_zeros(v);
    std::cout << v.size() << "\n";
}`}`,
      answer: `#include <iostream>
#include <vector>

${cpp`void remove_zeros(std::vector<int>& v) {
    std::size_t i = 0;
    while (i < v.size()) {
        if (v[i] == 0) {
            v.erase(v.begin() + i);
        } else {
            i++;
        }
    }
}

int main() {
    std::vector<int> v = {5, 0, 0, 7};
    remove_zeros(v);
    std::cout << v.size() << "\n";
}`}`,
      hint: 'After `erase`, the next value stands at the same index. Go on with `i++` only if nothing was removed.',
      shows: '2',
      tests: [after('std::vector<int> v = {0, 0, 0}', 'remove_zeros(v)', 'v.empty()'), after('std::vector<int> v = {1, 0, 0, 0, 2}', 'remove_zeros(v)', 'v == std::vector<int>{1, 2}')],
    }),
    fnTask('medium', 'Once round', {
      prompt: 'Write `rotate`, which moves the first value of the caller\'s vector to the end: {1, 2, 3} becomes {2, 3, 1}. An empty vector stays empty.',
      headers: V,
      write: cpp`void rotate(std::vector<int>& values) {
    if (values.empty()) {
        return;
    }
    int first = values.front();
    values.erase(values.begin());
    values.push_back(first);
}`,
      main: cpp`std::vector<int> v = {1, 2, 3};
rotate(v);
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Keep the first value in an `int`, erase it, then `push_back`.',
      shows: '2 3 1',
      tests: [after('std::vector<int> v', 'rotate(v)', 'v.empty()'), after('std::vector<int> v = {7}', 'rotate(v)', 'v == std::vector<int>{7}')],
    }),
    fnTask('hard', 'In its right place', {
      prompt: 'Write `insert_sorted`, which puts a number into a vector that is in order, so that it stays in order.',
      headers: V,
      write: cpp`void insert_sorted(std::vector<int>& values, int n) {
    std::size_t i = 0;
    while (i < values.size() && values[i] < n) {
        i++;
    }
    values.insert(values.begin() + i, n);
}`,
      main: cpp`std::vector<int> v;
int n = 0;
while (std::cin >> n) {
    insert_sorted(v, n);
}
for (int value : v) {
    std::cout << value << " ";
}
std::cout << "\n";`,
      hint: 'Go on while `i < values.size() && values[i] < n`. That is the place to insert, even if it is the end.',
      input: '5 1 9 3\n',
      shows: '1 3 5 9',
      again: { input: '2 2 1\n', shows: '1 2 2' },
      tests: [after('std::vector<int> v = {1, 3}', 'insert_sorted(v, 9)', 'v == std::vector<int>{1, 3, 9}'), after('std::vector<int> v', 'insert_sorted(v, 4)', 'v == std::vector<int>{4}')],
    }),
    fnTask('hard', 'No neighbours alike', {
      prompt: 'Write `collapse`, which removes repeated neighbours from the caller\'s vector: {1, 1, 2, 2, 2, 1} becomes {1, 2, 1}. Building a new vector and taking it over at the end is fine.',
      headers: V,
      write: cpp`void collapse(std::vector<int>& values) {
    std::vector<int> result;
    for (int n : values) {
        if (result.empty() || result.back() != n) {
            result.push_back(n);
        }
    }
    values = result;
}`,
      main: cpp`std::vector<int> v = {1, 1, 2, 2, 2, 1};
collapse(v);
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Add a value if the new vector is empty or its last value is a different one. Then `values = result;`.',
      shows: '1 2 1',
      tests: [after('std::vector<int> v', 'collapse(v)', 'v.empty()'), after('std::vector<int> v = {4, 4, 4}', 'collapse(v)', 'v == std::vector<int>{4}'), after('std::vector<int> v = {1, 2, 3}', 'collapse(v)', 'v == std::vector<int>{1, 2, 3}')],
    }),
    inMain('expert', 'The counting-out game', {
      prompt: 'Children stand in a circle, numbered from 1. Read how many there are and a number `k`. Count from child 1: every `k`-th child leaves, and counting goes on with the next. Show the children in the order in which they leave, with a space after each. For `5 2`: `2 4 1 5 3`.',
      headers: V,
      add: cpp`int count = 0, k = 0;
std::cin >> count >> k;
std::vector<int> circle;
for (int i = 1; i <= count; i++) {
    circle.push_back(i);
}
std::size_t place = 0;
while (!circle.empty()) {
    place = (place + k - 1) % circle.size();
    std::cout << circle[place] << " ";
    circle.erase(circle.begin() + place);
}
std::cout << "\n";`,
      hint: 'Fill a vector with 1 to count. The next to leave stands at `(place + k - 1) % circle.size()`. After `erase`, counting goes on from the same index.',
      input: '5 2\n',
      shows: '2 4 1 5 3',
      again: [{ input: '3 1\n', shows: '1 2 3' }, { input: '4 10\n', shows: '2 3 1 4' }],
    }),
    inMain('expert', 'A to-do list', {
      prompt: 'Read commands until the input ends. `add shop` puts a task at the end, `first call` one at the start, `done 2` removes task number 2 (counted from 1), and `list` shows all with their numbers, or `all done`. For a number that doesn\'t exist, show `no task 9`. Tasks are single words.',
      headers: VS,
      add: cpp`std::vector<std::string> tasks;
std::string command;
while (std::cin >> command) {
    if (command == "add" || command == "first") {
        std::string task;
        std::cin >> task;
        tasks.insert(command == "add" ? tasks.end() : tasks.begin(), task);
    } else if (command == "done") {
        int number = 0;
        std::cin >> number;
        if (number < 1 || number > static_cast<int>(tasks.size())) {
            std::cout << "no task " << number << "\n";
        } else {
            tasks.erase(tasks.begin() + number - 1);
        }
    } else if (command == "list") {
        if (tasks.empty()) {
            std::cout << "all done\n";
        }
        for (std::size_t i = 0; i < tasks.size(); i++) {
            std::cout << i + 1 << " " << tasks[i] << "\n";
        }
    }
}`,
      hint: 'Read the command first, then in each branch what belongs to it. Task `number` has the index `number - 1`. Check the number before you erase.',
      input: 'add shop\nadd cook\nfirst call\nlist\ndone 2\ndone 9\nlist\n',
      shows: '1 call\n2 shop\n3 cook\nno task 9\n1 call\n2 cook',
      again: { input: 'list\nadd a\ndone 0\ndone 1\nlist\n', shows: 'all done\nno task 0\nall done' },
    }),
  ],
  questions: [
    mc('What does `v.pop_back()` do?', ['It removes the last value', 'It shows the last value', 'It removes the first value', 'It adds a value'], 0, 'The opposite of `push_back`.', gives('2 6', cpp`std::vector<int> v = {5, 6, 7};
v.pop_back();
std::cout << v.size() << " " << v.back();`, V)),
    mc('What does `v.erase(v.begin() + 1)` remove from {5, 6, 7}?', ['6', '5', '7', 'All of them'], 0, 'One step after the start is the index 1.', gives('57', cpp`std::vector<int> v = {5, 6, 7};
v.erase(v.begin() + 1);
for (int n : v) { std::cout << n; }`, V)),
    mc('Why is inserting at the start of a long vector slow?', ['All other values have to move', 'The start is hard to find', 'It needs two copies of the text', 'It isn\'t'], 0, 'At the end, nothing has to move.'),
    mc('After `b = a;` you change `b[0]`. What happens to `a`?', ['Nothing, b is a copy', 'a[0] changes too', 'a gets empty', 'An error'], 0, 'Each has its own values.', gives('1', cpp`std::vector<int> a = {1, 2};
std::vector<int> b = a;
b[0] = 9;
std::cout << a[0];`, V)),
    mc('Why do you skip a value if you `erase` in a loop with `i++`?', ['The next value has moved to index i', 'erase removes two values', 'i++ counts twice', 'You don\'t'], 0, 'Go on only if nothing was removed.'),
    mc('What does `v.clear()` do?', ['It removes all values', 'It sets all values to 0', 'It removes the zeros', 'It deletes the variable'], 0, 'Afterwards the size is 0.', gives('0', cpp`std::vector<int> v = {1, 2};
v.clear();
std::cout << v.size();`, V)),
    mc('What does `std::erase(v, 0)` do?', ['It removes all values that are 0', 'It removes the first value', 'It removes the value at index 0', 'It sets all to 0'], 0, 'Not to be confused with `v.erase(...)`, which wants a place.', gives('2', cpp`std::vector<int> v = {0, 5, 0, 6};
std::erase(v, 0);
std::cout << v.size();`, V)),
    mc('What becomes of a reference to `v[0]` after `push_back`?', ['It may lead nowhere, since the values may have moved', 'It leads to the new value', 'It stays good for ever', 'It becomes 0'], 0, 'Fetch it again after every change of the size.', fails('freed', cpp`std::vector<int> v = {1};
int& r = v[0];
v.push_back(2);
std::cout << r;`, V)),
    qShort('What is the size of a vector with 4 values after `insert` and two `pop_back`?', '3', '4 + 1 - 2.'),
  ],
})
