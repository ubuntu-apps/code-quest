// The standard library: Queues and stacks. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fails, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'queues',
  title: 'Queues and stacks',
  paragraphs: [
    'At the baker\'s, whoever comes first is served first. That is a **queue**. With a pile of plates, you take the one you put down last. That is a **stack**. C++ has both.',
    exampleWith(['queue', 'string'], cpp`std::queue<std::string> line;
line.push("Ana");
line.push("Ben");
std::cout << line.front() << "\n";
line.pop();
std::cout << line.front() << "\n";`),
    '`push` puts something in, `front()` (for a stack: `top()`) shows what comes next, and `pop()` removes it. `pop()` returns nothing, so look first, then remove.',
    exampleWith(['stack'], cpp`std::stack<int> plates;
plates.push(1);
plates.push(2);
plates.push(3);
while (!plates.empty()) {
    std::cout << plates.top() << " ";
    plates.pop();
}
std::cout << "\n";`),
    'Always ask `empty()` before `front()`, `top()` or `pop()`.',
    'In a **priority queue**, the largest comes first, whenever it was put in: `std::priority_queue<int>` with `push`, `top` and `pop`. For the smallest first, write `std::priority_queue<int, std::vector<int>, std::greater<int>>`.',
    'A `std::deque` is like a vector that can also grow at the front, with `push_front` and `pop_front`.',
    'Stacks are the right tool for everything nested, such as brackets, and for "undo". Queues are for everything that is worked off in turn, and for searching in a maze, as you will see in the side quest.',
  ],
  sandboxCode: programWith(['compare', 'queue', 'string', 'vector'], cpp`struct Patient {
    int urgency = 0;
    std::string name;
    auto operator<=>(const Patient&) const = default;
};

std::priority_queue<Patient> waiting;
waiting.push({2, "Ana"});
waiting.push({9, "Ben"});
waiting.push({5, "Kim"});
while (!waiting.empty()) {
    std::cout << waiting.top().name << "\n";
    waiting.pop();
}`),
  sandboxSnippets: [
    snippet('Smallest first', programWith(['functional', 'queue', 'vector'], cpp`std::priority_queue<int, std::vector<int>, std::greater<int>> q;
for (int n : {5, 1, 8, 3}) {
    q.push(n);
}
std::cout << q.top() << "\n";`)),
    snippet('Both ends', programWith(['deque'], cpp`std::deque<int> d = {2, 3};
d.push_front(1);
d.push_back(4);
std::cout << d.front() << " " << d.back() << " " << d[1] << "\n";`)),
    snippet('An empty stack', programWith(['stack'], cpp`// Shows an error: there is nothing on the stack.
std::stack<int> s;
std::cout << s.top() << "\n";`)),
  ],
  readMore: CPPREF('container/queue', 'cppreference: std::queue'),
  challenges: [
    inMain('easy', 'Work it off', {
      prompt: 'Show all names of the queue in turn, each on its own line, and remove them, until the queue is empty.',
      headers: ['queue', 'string'],
      starter: cpp`std::queue<std::string> line;
line.push("Ana");
line.push("Ben");
line.push("Kim");
`,
      answer: cpp`std::queue<std::string> line;
line.push("Ana");
line.push("Ben");
line.push("Kim");
while (!line.empty()) {
    std::cout << line.front() << "\n";
    line.pop();
}`,
      hint: '`while (!line.empty())`, and in it `front()` and `pop()`.',
      shows: 'Ana\nBen\nKim',
      again: { swap: [['"Kim"', '"Zoe"']], shows: 'Ana\nBen\nZoe' },
    }),
    inMain('easy', 'The other way round', {
      prompt: 'Read whole numbers until the input ends, and show them in the opposite order, with a space after each. Use a stack.',
      headers: ['stack'],
      add: cpp`std::stack<int> s;
int n = 0;
while (std::cin >> n) {
    s.push(n);
}
while (!s.empty()) {
    std::cout << s.top() << " ";
    s.pop();
}
std::cout << "\n";`,
      hint: 'Push everything first. What came last lies on top.',
      input: '1 2 3\n',
      shows: '3 2 1',
      again: { input: '7\n', shows: '7' },
    }),
    inMain('easy', 'Look before you take', {
      prompt: '`pop()` gives nothing back, so this doesn\'t compile. Repair it, so that it shows `3`.',
      headers: ['stack'],
      starter: cpp`std::stack<int> s;
s.push(5);
s.push(3);
int n = s.pop();
std::cout << n << "\n";`,
      answer: cpp`std::stack<int> s;
s.push(5);
s.push(3);
int n = s.top();
s.pop();
std::cout << n << "\n";`,
      hint: 'First `int n = s.top();`, then `s.pop();`.',
      shows: '3',
      again: { swap: [['s.push(3)', 's.push(8)']], shows: '8' },
    }),
    fnTask('medium', 'The largest first', {
      prompt: 'Write `largest`, which returns the `k` largest values, from large to small, with a `std::priority_queue`. If there are fewer, return all.',
      headers: ['queue', 'vector'],
      write: cpp`std::vector<int> largest(const std::vector<int>& values, int k) {
    std::priority_queue<int> q;
    for (int n : values) {
        q.push(n);
    }
    std::vector<int> result;
    while (!q.empty() && static_cast<int>(result.size()) < k) {
        result.push_back(q.top());
        q.pop();
    }
    return result;
}`,
      main: cpp`for (int n : largest({5, 21, 8, 13}, 2)) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Put all values in. Then take `top()` as long as the queue isn\'t empty and you need more.',
      shows: '21 13',
      calls: [['largest({}, 3).empty()', true], ['largest({1, 2}, 5)', 'std::vector<int>{2, 1}'], ['largest({1, 2}, 0).empty()', true]],
    }),
    fnTask('medium', 'Do the brackets match?', {
      prompt: 'Write `is_balanced`, which checks the brackets `()`, `[]` and `{}` in a text. Every one must be closed by its partner, in the right order. All other characters are ignored.',
      headers: ['stack', 'string'],
      write: cpp`bool is_balanced(const std::string& text) {
    std::stack<char> expected;
    for (char c : text) {
        if (c == '(') {
            expected.push(')');
        } else if (c == '[') {
            expected.push(']');
        } else if (c == '{') {
            expected.push('}');
        } else if (c == ')' || c == ']' || c == '}') {
            if (expected.empty() || expected.top() != c) {
                return false;
            }
            expected.pop();
        }
    }
    return expected.empty();
}`,
      main: cpp`std::cout << std::boolalpha << is_balanced("f(a[1], {2})") << " " << is_balanced("(]") << "\n";`,
      hint: 'When one opens, push the bracket that must close it. When one closes, it must be the one on top. At the end, the stack must be empty.',
      shows: 'true false',
      calls: [['is_balanced("")', true], ['is_balanced("((")', false], ['is_balanced("))")', false], ['is_balanced("([)]")', false], ['is_balanced("{[()()]}")', true]],
    }),
    inMain('medium', 'At the office', {
      prompt: 'Read commands until the input ends. `come Ana` puts Ana at the end of the line. `next` shows who is served and removes them, or `nobody`. At the end, show how many are still waiting: `waiting: 1`.',
      headers: ['queue', 'string'],
      add: cpp`std::queue<std::string> line;
std::string command;
while (std::cin >> command) {
    if (command == "come") {
        std::string name;
        std::cin >> name;
        line.push(name);
    } else if (line.empty()) {
        std::cout << "nobody\n";
    } else {
        std::cout << line.front() << "\n";
        line.pop();
    }
}
std::cout << "waiting: " << line.size() << "\n";`,
      hint: 'Read a name only for `come`. For `next`, ask `line.empty()` first.',
      input: 'next come Ana come Ben next come Kim next\n',
      shows: 'nobody\nAna\nBen\nwaiting: 1',
      again: { input: 'come X\n', shows: 'waiting: 1' },
    }),
    fnTask('hard', 'Calculating with a stack', {
      prompt: 'In the notation `3 4 + 2 *`, the sign stands behind its two numbers: this is (3 + 4) * 2. Write `calculate` for such texts with whole numbers and `+`, `-`, `*`. Numbers go on a stack. A sign takes two off, and puts the result on. All texts are right, and have a space between the parts.',
      headers: ['sstream', 'stack', 'string'],
      write: cpp`int calculate(const std::string& text) {
    std::istringstream in(text);
    std::stack<int> s;
    std::string part;
    while (in >> part) {
        if (part != "+" && part != "-" && part != "*") {
            s.push(std::stoi(part));
            continue;
        }
        int b = s.top();
        s.pop();
        int a = s.top();
        s.pop();
        s.push(part == "+" ? a + b : part == "-" ? a - b : a * b);
    }
    return s.top();
}`,
      main: cpp`std::cout << calculate("3 4 + 2 *") << "\n";`,
      hint: 'Mind the order for `-`: the first one you take off is the **second** number.',
      shows: '14',
      calls: [['calculate("10 4 -")', 6], ['calculate("7")', 7], ['calculate("2 3 4 * +")', 14], ['calculate("-5 1 - 2 3 + *")', -30]],
    }),
    fnTask('hard', 'The last few', {
      prompt: 'Write a class `Recent` that remembers the last three texts. `add(text)` puts one at the front; if it is already there, it moves to the front instead. `list()` returns them, the newest first. A `std::deque` can grow at the front.',
      headers: ['algorithm', 'deque', 'string', 'vector'],
      write: cpp`class Recent {
public:
    void add(const std::string& text) {
        std::erase(items_, text);
        items_.push_front(text);
        if (items_.size() > 3) {
            items_.pop_back();
        }
    }

    std::vector<std::string> list() const {
        return {items_.begin(), items_.end()};
    }

private:
    std::deque<std::string> items_;
};`,
      main: cpp`Recent r;
for (std::string s : {"a", "b", "c", "a", "d"}) {
    r.add(s);
}
for (const std::string& s : r.list()) {
    std::cout << s << " ";
}
std::cout << "\n";`,
      hint: '`std::erase(items_, text);` removes it if it is there. Then `push_front`, and `pop_back` if there are more than three.',
      shows: 'd a c',
      calls: [['Recent{}.list().empty()', true]],
    }),
    fnTask('expert', 'How long does it take?', {
      prompt: 'Customers wait at a bank with several counters. The vector holds how many minutes each one needs, in the order of the queue. Everybody goes to the counter that is free first. Write `last_done`, which returns when the last one is finished. A priority queue with the smallest first can hold the times at which the counters get free.',
      headers: ['algorithm', 'functional', 'queue', 'vector'],
      write: cpp`int last_done(const std::vector<int>& customers, int counters) {
    std::priority_queue<int, std::vector<int>, std::greater<int>> free_at;
    for (int i = 0; i < counters; i++) {
        free_at.push(0);
    }
    int last = 0;
    for (int minutes : customers) {
        int done = free_at.top() + minutes;
        free_at.pop();
        free_at.push(done);
        last = std::max(last, done);
    }
    return last;
}`,
      main: cpp`std::cout << last_done({5, 3, 4, 2}, 2) << "\n";`,
      hint: 'Begin with a 0 for each counter. For every customer, take the smallest time off, add the minutes, and put it back.',
      shows: '7',
      calls: [['last_done({}, 3)', 0], ['last_done({5, 3, 4}, 1)', 12], ['last_done({5, 3, 4}, 9)', 5], ['last_done({1, 1, 1, 10}, 2)', 11]],
    }),
    fnTask('expert', 'The next larger one', {
      prompt: 'Write `next_larger`. For every value, it returns the next value to the right that is larger, or -1. {4, 5, 2, 25} gives {5, 25, 25, -1}. Go through the vector once, and keep on a stack the indexes that are still waiting for an answer.',
      headers: ['stack', 'vector'],
      write: cpp`std::vector<int> next_larger(const std::vector<int>& values) {
    std::vector<int> result(values.size(), -1);
    std::stack<std::size_t> waiting;
    for (std::size_t i = 0; i < values.size(); i++) {
        while (!waiting.empty() && values[waiting.top()] < values[i]) {
            result[waiting.top()] = values[i];
            waiting.pop();
        }
        waiting.push(i);
    }
    return result;
}`,
      main: cpp`for (int n : next_larger({4, 5, 2, 25})) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'A new value is the answer for all waiting ones that are smaller. They lie on top of the stack. Then the new index waits itself.',
      shows: '5 25 25 -1',
      calls: [['next_larger({}).empty()', true], ['next_larger({3, 2, 1})', 'std::vector<int>{-1, -1, -1}'], ['next_larger({1, 1, 2})', 'std::vector<int>{2, 2, -1}'], ['next_larger({1, 3, 2, 4})', 'std::vector<int>{3, 4, 4, -1}']],
    }),
  ],
  questions: [
    mc('Which one comes out first of a `std::queue`?', ['The one that was put in first', 'The one that was put in last', 'The largest', 'Any'], 0, 'As at the baker\'s.'),
    mc('Which one comes out first of a `std::stack`?', ['The one that was put in last', 'The one that was put in first', 'The largest', 'The smallest'], 0, 'As with a pile of plates.', gives('3', cpp`std::stack<int> s;
s.push(1); s.push(2); s.push(3);
std::cout << s.top();`, ['stack'])),
    mc('What does `pop()` return?', ['Nothing', 'The removed value', 'The size', 'true'], 0, 'Look with `front()` or `top()` first.'),
    mc('What does a `std::priority_queue<int>` give first?', ['The largest', 'The smallest', 'The first', 'The last'], 0, 'The order of putting in doesn\'t matter.', gives('9', cpp`std::priority_queue<int> q;
q.push(4); q.push(9); q.push(1);
std::cout << q.top();`, ['queue'])),
    mc('What should you ask before `top()`?', ['empty()', 'size() == 1', 'sorted()', 'Nothing'], 0, 'An empty stack has nothing on top.', fails('library', cpp`std::stack<int> s;
std::cout << s.top();`, ['stack'])),
    mc('What suits checking brackets?', ['A stack', 'A queue', 'A map', 'A priority queue'], 0, 'What was opened last must be closed first.'),
    mc('What suits an "undo" button?', ['A stack', 'A queue', 'A set', 'An optional'], 0, 'The last change is taken back first.'),
    mc('What can a `std::deque` do better than a vector?', ['Grow at the front', 'Sort itself', 'Hold different types', 'Look things up by name'], 0, 'With `push_front`.'),
    qShort('Which function shows the next one in a `std::queue`? Write only its name.', 'front', 'For a stack it is `top`.'),
  ],
})
