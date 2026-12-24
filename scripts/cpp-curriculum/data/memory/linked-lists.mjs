// Memory and smart pointers: Lists made of links. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const MU = ['memory', 'utility']
const NODE = cpp`struct Node {
    int value = 0;
    std::unique_ptr<Node> next;
};`
const MAKE = cpp`std::unique_ptr<Node> make_list(const std::vector<int>& values) {
    std::unique_ptr<Node> first;
    for (std::size_t i = values.size(); i > 0; i--) {
        first = std::make_unique<Node>(values[i - 1], std::move(first));
    }
    return first;
}`
const SHOW = cpp`void show(const Node* first) {
    for (const Node* n = first; n; n = n->next.get()) {
        std::cout << n->value << " ";
    }
    std::cout << "\n";
}`
const ABOVE = `${NODE}\n\n${MAKE}\n\n${SHOW}`
const H = ['memory', 'utility', 'vector']
const list = (values) => `make_list({${values}})`

export default makeTopic({
  id: 'linked_lists',
  title: 'Lists made of links',
  paragraphs: [
    'In a vector, all elements lie side by side. In a **linked list**, each element lies somewhere, and knows where the next one is, like the stations of a treasure hunt:',
    '```text\nfirst -> [3|*] -> [7|*] -> [9|nullptr]\n```',
    'Each part is called a **node**. It holds a value, and it owns the next node:',
    fnExample(NODE, cpp`auto first = std::make_unique<Node>(3);
first->next = std::make_unique<Node>(7);
first->next->next = std::make_unique<Node>(9);
for (const Node* n = first.get(); n; n = n->next.get()) {
    std::cout << n->value << " ";
}
std::cout << "\n";`, ['memory']),
    'For **walking** along the list, you take an ordinary pointer from `get()`. It only looks and owns nothing. For **changing** the list, you move ownership with `std::move`.',
    'Putting something in at the front is easy, and nothing else has to move: the new node takes over the old first one, and becomes the first itself.',
    'When the first node goes, it gives back the next one, which gives back the next, and so on. The whole list tidies itself up.',
    'In everyday life you should take a `std::vector`, which is almost always faster. But whoever has built a list understands trees, and much of what the library does inside.',
    'In the challenges, `make_list` and `show` are ready for you.',
  ],
  sandboxCode: fnProgram(ABOVE, cpp`auto first = make_list({7, 9});
show(first.get());
first = std::make_unique<Node>(3, std::move(first));
show(first.get());
first = std::move(first->next);
show(first.get());`, H),
  sandboxSnippets: [
    snippet('Put one in the middle', fnProgram(ABOVE, cpp`auto first = make_list({1, 3});
Node* one = first.get();
one->next = std::make_unique<Node>(2, std::move(one->next));
show(first.get());`, H)),
    snippet('The library has one too', fnProgram('', cpp`std::list<int> l = {3, 7, 9};
l.push_front(1);
l.remove(7);
for (int n : l) {
    std::cout << n << " ";
}
std::cout << "\n";`, ['list'])),
  ],
  readMore: CPPREF('container/list', 'cppreference: std::list'),
  challenges: [
    fnTask('easy', 'How long?', {
      prompt: 'Write `length`, which returns how many nodes a list has. It takes an ordinary pointer to the first node, which may be `nullptr`.',
      headers: H,
      above: ABOVE,
      write: cpp`int length(const Node* first) {
    int count = 0;
    for (const Node* n = first; n; n = n->next.get()) {
        count++;
    }
    return count;
}`,
      main: cpp`auto l = make_list({3, 7, 9});
std::cout << length(l.get()) << "\n";`,
      hint: 'The same loop as in `show`, but it counts.',
      shows: '3',
      calls: [['length(nullptr)', 0], [`length(${list('5')}.get())`, 1]],
    }),
    fnTask('easy', 'Is it in there?', {
      prompt: 'Write `contains`, which returns whether a value is in the list.',
      headers: H,
      above: ABOVE,
      write: cpp`bool contains(const Node* first, int wanted) {
    for (const Node* n = first; n; n = n->next.get()) {
        if (n->value == wanted) {
            return true;
        }
    }
    return false;
}`,
      main: cpp`auto l = make_list({3, 7, 9});
std::cout << std::boolalpha << contains(l.get(), 7) << " " << contains(l.get(), 4) << "\n";`,
      hint: 'Return `true` as soon as you find it, and `false` only after the loop.',
      shows: 'true false',
      calls: [['contains(nullptr, 0)', false], [`contains(${list('1, 2')}.get(), 2)`, true]],
    }),
    fnTask('easy', 'In front', {
      prompt: 'Write `push_front`, which puts a new value at the front of the caller\'s list.',
      headers: H,
      above: ABOVE,
      write: cpp`void push_front(std::unique_ptr<Node>& first, int value) {
    first = std::make_unique<Node>(value, std::move(first));
}`,
      main: cpp`std::unique_ptr<Node> l;
push_front(l, 9);
push_front(l, 7);
push_front(l, 3);
show(l.get());`,
      hint: 'The new node takes over the old first one: `std::make_unique<Node>(value, std::move(first))`.',
      shows: '3 7 9',
      again: { swap: [['push_front(l, 7)', 'push_front(l, 0)']], shows: '3 0 9' },
    }),
    fnTask('medium', 'Take the first', {
      prompt: 'Write `pop_front`, which removes the first node and returns its value, or 0 for an empty list.',
      headers: H,
      above: ABOVE,
      write: cpp`int pop_front(std::unique_ptr<Node>& first) {
    if (!first) {
        return 0;
    }
    int value = first->value;
    first = std::move(first->next);
    return value;
}`,
      main: cpp`auto l = make_list({3, 7, 9});
std::cout << pop_front(l) << " ";
show(l.get());`,
      hint: 'Remember the value first. Then the second node becomes the first.',
      shows: '3 7 9',
      tests: [after(`auto l = ${list('5')}`, 'pop_front(l)', 'l == nullptr && pop_front(l) == 0')],
    }),
    fnTask('medium', 'At the end', {
      prompt: 'Write `push_back`, which adds a value at the end of the caller\'s list. The list may be empty.',
      headers: H,
      above: ABOVE,
      write: cpp`void push_back(std::unique_ptr<Node>& first, int value) {
    if (!first) {
        first = std::make_unique<Node>(value);
        return;
    }
    Node* last = first.get();
    while (last->next) {
        last = last->next.get();
    }
    last->next = std::make_unique<Node>(value);
}`,
      main: cpp`std::unique_ptr<Node> l;
push_back(l, 3);
push_back(l, 7);
push_back(l, 9);
show(l.get());`,
      hint: 'An empty list gets its first node. Otherwise walk to the last node, the one whose `next` is empty.',
      shows: '3 7 9',
      again: { swap: [['push_back(l, 9)', 'push_back(l, 1)']], shows: '3 7 1' },
    }),
    fnTask('medium', 'The one in the middle', {
      prompt: 'Write `middle`, which returns a pointer to the node in the middle, without counting first. A slow pointer takes one step, while a fast one takes two. When the fast one is at the end, the slow one is in the middle. With an even number of nodes, take the second of the two in the middle. For an empty list, return `nullptr`.',
      headers: H,
      above: ABOVE,
      write: cpp`const Node* middle(const Node* first) {
    const Node* slow = first;
    const Node* fast = first;
    while (fast && fast->next) {
        slow = slow->next.get();
        fast = fast->next->next.get();
    }
    return slow;
}`,
      main: cpp`auto l = make_list({1, 2, 3, 4, 5});
std::cout << middle(l.get())->value << "\n";`,
      hint: 'Go on as long as `fast` and `fast->next` exist.',
      shows: '3',
      calls: [['middle(nullptr) == nullptr', true], [`middle(${list('1, 2, 3, 4')}.get())->value`, 3], [`middle(${list('8')}.get())->value`, 8]],
    }),
    fnTask('hard', 'Turn it round', {
      prompt: 'Write `reverse`, which turns the order of the caller\'s list round, without making new nodes. Take them off one by one, and put each at the front of a second list.',
      headers: H,
      above: ABOVE,
      write: cpp`void reverse(std::unique_ptr<Node>& first) {
    std::unique_ptr<Node> done;
    while (first) {
        auto rest = std::move(first->next);
        first->next = std::move(done);
        done = std::move(first);
        first = std::move(rest);
    }
    first = std::move(done);
}`,
      main: cpp`auto l = make_list({1, 2, 3, 4});
reverse(l);
show(l.get());`,
      hint: 'In every round: put the rest aside, hang what is done behind the node, and then this node is the new start of what is done.',
      shows: '4 3 2 1',
      tests: [
        after('std::unique_ptr<Node> l', 'reverse(l)', 'l == nullptr'),
        after(`auto l = ${list('1, 2')}; const Node* one = l.get()`, 'reverse(l)', 'l->value == 2 && l->next.get() == one && !one->next'),
      ],
    }),
    fnTask('hard', 'Remove all of them', {
      prompt: 'Write `remove_all`, which removes every node with a certain value. The trick: walk with a pointer to the **owner** of a node, `std::unique_ptr<Node>* at = &first;`. Then the first node is no special case.',
      headers: H,
      above: ABOVE,
      write: cpp`void remove_all(std::unique_ptr<Node>& first, int value) {
    std::unique_ptr<Node>* at = &first;
    while (*at) {
        if ((*at)->value == value) {
            *at = std::move((*at)->next);
        } else {
            at = &(*at)->next;
        }
    }
}`,
      main: cpp`auto l = make_list({5, 1, 5, 5, 2, 5});
remove_all(l, 5);
show(l.get());`,
      hint: '`*at` owns the current node. Either it takes over the next one, `*at = std::move((*at)->next);`, or you go on: `at = &(*at)->next;`. After removing, don\'t go on, because a new node is there now.',
      shows: '1 2',
      tests: [after(`auto l = ${list('5, 5')}`, 'remove_all(l, 5); remove_all(l, 5)', 'l == nullptr'), after(`auto l = ${list('1, 2')}`, 'remove_all(l, 9)', 'l->next->value == 2')],
    }),
    fnTask('expert', 'Into its place', {
      prompt: 'Write `insert_sorted`, which puts a value into a list that is in order, so that it stays in order. Then write `sort_list`, which returns a new, sorted list with the values of an unsorted one.',
      headers: H,
      above: ABOVE,
      write: cpp`void insert_sorted(std::unique_ptr<Node>& first, int value) {
    std::unique_ptr<Node>* at = &first;
    while (*at && (*at)->value < value) {
        at = &(*at)->next;
    }
    *at = std::make_unique<Node>(value, std::move(*at));
}

std::unique_ptr<Node> sort_list(const Node* first) {
    std::unique_ptr<Node> sorted;
    for (const Node* n = first; n; n = n->next.get()) {
        insert_sorted(sorted, n->value);
    }
    return sorted;
}`,
      main: cpp`auto l = make_list({5, 1, 4, 1, 9});
show(sort_list(l.get()).get());`,
      hint: 'Walk with a pointer to the owner until the next value isn\'t smaller. There, the new node takes over the rest of the list.',
      shows: '1 1 4 5 9',
      calls: [['sort_list(nullptr) == nullptr', true]],
      tests: [after(`auto l = ${list('2, 4')}`, 'insert_sorted(l, 1); insert_sorted(l, 9); insert_sorted(l, 3)', 'l->value == 1 && l->next->next->value == 3 && l->next->next->next->next->value == 9')],
    }),
    fnTask('expert', 'Two become one', {
      prompt: 'Write `merge`, which takes over two lists that are in order, and returns one list with all their nodes in order. Make no new nodes. If two values are equal, the one from the first list comes first.',
      headers: H,
      above: ABOVE,
      write: cpp`std::unique_ptr<Node> merge(std::unique_ptr<Node> a, std::unique_ptr<Node> b) {
    std::unique_ptr<Node> first;
    std::unique_ptr<Node>* end = &first;
    while (a && b) {
        auto& smaller = b->value < a->value ? b : a;
        auto rest = std::move(smaller->next);
        *end = std::move(smaller);
        smaller = std::move(rest);
        end = &(*end)->next;
    }
    *end = std::move(a ? a : b);
    return first;
}`,
      main: cpp`auto l = merge(make_list({1, 4, 9}), make_list({2, 3, 10, 11}));
show(l.get());`,
      hint: 'Remember the place where the next node belongs: `std::unique_ptr<Node>* end = &first;`. Always move the smaller of the two first nodes there. When one list is empty, hang the rest of the other one on.',
      shows: '1 2 3 4 9 10 11',
      calls: [['merge(nullptr, nullptr) == nullptr', true], [`merge(nullptr, ${list('5')})->value`, 5], [`merge(${list('5')}, nullptr)->value`, 5]],
      tests: [after(`auto a = ${list('1')}, b = ${list('1')}; const Node* pa = a.get(); const Node* pb = b.get()`, 'auto l = merge(std::move(a), std::move(b))', 'l.get() == pa && l->next.get() == pb')],
    }),
  ],
  questions: [
    mc('What does a node of a linked list hold?', ['A value, and the way to the next node', 'Only a value', 'All values', 'Only the size'], 0, 'The last one has an empty `next`.'),
    mc('How do you recognise the end of the list?', ['next is empty', 'The value is 0', 'The size is 1', 'It is the largest value'], 0, 'So the loop goes on as long as there is a node.'),
    mc('Why is `get()` used for walking along?', ['An ordinary pointer looks without taking ownership', 'It is faster', 'It copies the nodes', 'It ends the list'], 0, 'Moving the owners would take the list apart.'),
    mc('What does this do?\n```\nfirst = std::move(first->next);\n```', ['It removes the first node', 'It removes the last node', 'It turns the list round', 'It empties the list'], 0, 'The second node becomes the first, and the old one is given back.', fnGives('7', NODE, 'auto first = std::make_unique<Node>(3, std::make_unique<Node>(7));\nfirst = std::move(first->next);\nstd::cout << first->value;', MU)),
    mc('What is easier with a linked list than with a vector?', ['Putting something in at the front', 'Reading the 500th element', 'Sorting', 'Counting the elements'], 0, 'In a vector, all others would have to move.'),
    mc('What is easier with a vector?', ['Reading the 500th element', 'Putting something in at the front', 'Nothing', 'Walking backwards never works'], 0, 'In a list, you must walk there step by step.'),
    mc('Who gives the nodes back at the end?', ['Each node gives back the next, by its unique_ptr', 'You, with delete', 'Nobody', 'The function show'], 0, 'The whole list tidies itself up.'),
    mc('What should you use in everyday life?', ['std::vector', 'A list of your own', 'Single variables', 'new and delete'], 0, 'It is almost always faster, and the library has tested it.'),
    qShort('What is one part of a linked list called?', 'node', 'Each one knows the next.'),
  ],
})
