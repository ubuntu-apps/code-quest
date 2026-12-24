// Memory and smart pointers: Trees. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const H = ['memory', 'vector']
const NODE = cpp`struct Node {
    int value = 0;
    std::unique_ptr<Node> left;
    std::unique_ptr<Node> right;
};

using Tree = std::unique_ptr<Node>;`
const INSERT = cpp`void insert(Tree& tree, int value) {
    if (!tree) {
        tree = std::make_unique<Node>(value);
    } else if (value < tree->value) {
        insert(tree->left, value);
    } else if (value > tree->value) {
        insert(tree->right, value);
    }
}`
const MAKE = cpp`Tree make_tree(const std::vector<int>& values) {
    Tree tree;
    for (int v : values) {
        insert(tree, v);
    }
    return tree;
}`
const ABOVE = `${NODE}\n\n${INSERT}\n\n${MAKE}`

export default makeTopic({
  id: 'trees',
  title: 'Trees',
  paragraphs: [
    'If a node may have two that come after it, you get a **tree**. It grows downwards: at the top is the **root**, and at the very bottom are the **leaves**.',
    '```text\n        8\n      /   \\\n     3     10\n    / \\      \\\n   1   6      14\n```',
    'This is a **search tree**: everything on the left of a node is smaller, everything on the right is larger. If you look for 6, you go left at the 8, right at the 3, and there it is. With each step, you leave out about half of the rest. `std::map` and `std::set` work like this inside.',
    'Each part of a tree is a tree again. That is why functions that call themselves fit so well: do something for the node, and leave the left and the right part to the same function. An empty tree ends it.',
    fnExample(`${NODE}\n\n${cpp`void show(const Tree& tree) {
    if (tree) {
        show(tree->left);
        std::cout << tree->value << " ";
        show(tree->right);
    }
}`}`, cpp`Tree root = std::make_unique<Node>(8);
root->left = std::make_unique<Node>(3);
root->right = std::make_unique<Node>(10);
root->left->right = std::make_unique<Node>(6);
show(root);
std::cout << "\n";`, ['memory']),
    'First left, then the node, then right: this shows a search tree **in order**.',
    '`using Tree = std::unique_ptr<Node>;` gives the type a short name. In the challenges, `insert` and `make_tree` are ready for you. The tree above is `make_tree({8, 3, 10, 1, 6, 14})`.',
  ],
  sandboxCode: fnProgram(`${ABOVE}\n\n${cpp`void draw(const Tree& tree, int depth = 0) {
    if (tree) {
        draw(tree->right, depth + 1);
        for (int i = 0; i < depth; i++) {
            std::cout << "    ";
        }
        std::cout << tree->value << "\n";
        draw(tree->left, depth + 1);
    }
}`}`, cpp`draw(make_tree({8, 3, 10, 1, 6, 14}));`, H),
  sandboxSnippets: [
    snippet('A tree that is a list', fnProgram(ABOVE, cpp`// If the values come in order, every node has only a right part.
Tree t = make_tree({1, 2, 3, 4});
std::cout << t->right->right->right->value << "\n";`, H)),
    snippet('Any number of children', fnProgram(cpp`struct Person {
    std::string name;
    std::vector<std::unique_ptr<Person>> children;
};

int count(const Person& p) {
    int n = 1;
    for (const auto& c : p.children) {
        n += count(*c);
    }
    return n;
}`, cpp`Person ann = {"Ann", {}};
ann.children.push_back(std::make_unique<Person>("Ben"));
ann.children.push_back(std::make_unique<Person>("Kim"));
ann.children[0]->children.push_back(std::make_unique<Person>("Zoe"));
std::cout << count(ann) << "\n";`, ['memory', 'string', 'vector'])),
  ],
  readMore: CPPREF('container/set', 'cppreference: std::set'),
  challenges: [
    fnTask('easy', 'Count the nodes', {
      prompt: 'Write `count`, which returns how many nodes a tree has. An empty tree has 0. Any other has 1, plus those on the left, plus those on the right.',
      headers: H,
      above: ABOVE,
      write: cpp`int count(const Tree& tree) {
    if (!tree) {
        return 0;
    }
    return 1 + count(tree->left) + count(tree->right);
}`,
      main: cpp`std::cout << count(make_tree({8, 3, 10, 1, 6, 14})) << "\n";`,
      hint: 'First the empty tree: `if (!tree) { return 0; }`. Then the function calls itself twice.',
      shows: '6',
      calls: [['count(nullptr)', 0], ['count(make_tree({5}))', 1]],
    }),
    fnTask('easy', 'Add them up', {
      prompt: 'Write `sum`, which adds up all values of a tree.',
      headers: H,
      above: ABOVE,
      write: cpp`int sum(const Tree& tree) {
    return tree ? tree->value + sum(tree->left) + sum(tree->right) : 0;
}`,
      main: cpp`std::cout << sum(make_tree({8, 3, 10})) << "\n";`,
      hint: 'Like `count`, but with `tree->value` in place of the 1.',
      shows: '21',
      calls: [['sum(nullptr)', 0], ['sum(make_tree({-5, 5, 7}))', 7]],
    }),
    fnTask('easy', 'As far left as possible', {
      prompt: 'In a search tree, the smallest value is the one furthest to the left. Write `smallest` for a tree that is never empty.',
      headers: H,
      above: ABOVE,
      write: cpp`int smallest(const Tree& tree) {
    const Node* n = tree.get();
    while (n->left) {
        n = n->left.get();
    }
    return n->value;
}`,
      main: cpp`std::cout << smallest(make_tree({8, 3, 10, 1, 6})) << "\n";`,
      hint: 'As long as there is something on the left, go there.',
      shows: '1',
      calls: [['smallest(make_tree({5, 9}))', 5]],
    }),
    fnTask('medium', 'Look for it', {
      prompt: 'Write `contains` for a search tree. At each node you know which way to go, so never look at both sides.',
      headers: H,
      above: ABOVE,
      write: cpp`bool contains(const Tree& tree, int wanted) {
    const Node* n = tree.get();
    while (n && n->value != wanted) {
        n = wanted < n->value ? n->left.get() : n->right.get();
    }
    return n != nullptr;
}`,
      main: cpp`Tree t = make_tree({8, 3, 10, 1, 6, 14});
std::cout << std::boolalpha << contains(t, 6) << " " << contains(t, 7) << "\n";`,
      hint: 'Smaller: go left. Larger: go right. Stop when you have found it, or when there is nothing more.',
      shows: 'true false',
      calls: [['contains(nullptr, 1)', false], ['contains(make_tree({8, 3, 10}), 10)', true], ['contains(make_tree({8, 3, 10}), 8)', true]],
    }),
    fnTask('medium', 'How high?', {
      prompt: 'Write `height`, which returns how many levels a tree has. An empty one has 0, and a single node 1.',
      headers: ['algorithm', 'memory', 'vector'],
      above: ABOVE,
      write: cpp`int height(const Tree& tree) {
    if (!tree) {
        return 0;
    }
    return 1 + std::max(height(tree->left), height(tree->right));
}`,
      main: cpp`std::cout << height(make_tree({8, 3, 10, 1, 6, 7})) << "\n";`,
      hint: 'One more than the higher of the two parts.',
      shows: '4',
      calls: [['height(nullptr)', 0], ['height(make_tree({5}))', 1], ['height(make_tree({1, 2, 3}))', 3]],
    }),
    fnTask('medium', 'All in order', {
      prompt: 'Write `collect`, which adds all values of a search tree to the caller\'s vector, from small to large.',
      headers: H,
      above: ABOVE,
      write: cpp`void collect(const Tree& tree, std::vector<int>& into) {
    if (tree) {
        collect(tree->left, into);
        into.push_back(tree->value);
        collect(tree->right, into);
    }
}`,
      main: cpp`std::vector<int> v;
collect(make_tree({8, 3, 10, 1, 6}), v);
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'First everything on the left, then the node itself, then everything on the right.',
      shows: '1 3 6 8 10',
      tests: [after('std::vector<int> v = {5}', 'collect(nullptr, v)', 'v.size() == 1')],
    }),
    fnTask('hard', 'A family', {
      prompt: 'A person may have any number of children. Write `add_child`, which adds a child and returns a reference to it, and `generations`, which returns how many generations there are (1 for somebody without children).',
      headers: ['algorithm', 'memory', 'string', 'vector'],
      above: cpp`struct Person {
    std::string name;
    std::vector<std::unique_ptr<Person>> children;
};`,
      write: cpp`Person& add_child(Person& parent, const std::string& name) {
    parent.children.push_back(std::make_unique<Person>(name));
    return *parent.children.back();
}

int generations(const Person& p) {
    int deepest = 0;
    for (const auto& c : p.children) {
        deepest = std::max(deepest, generations(*c));
    }
    return 1 + deepest;
}`,
      main: cpp`Person ann = {"Ann", {}};
Person& ben = add_child(ann, "Ben");
add_child(ann, "Kim");
add_child(ben, "Zoe");
std::cout << generations(ann) << " " << ann.children[0]->children[0]->name << "\n";`,
      hint: '`return *parent.children.back();`. This reference stays right, even if the vector grows, because the persons themselves lie on the heap.',
      shows: '3 Zoe',
      tests: [after('Person p = {"p", {}}', 'Person& c = add_child(p, "c"); for (int i = 0; i < 50; i++) { add_child(p, "x"); }', 'c.name == "c" && generations(p) == 2 && generations(c) == 1')],
    }),
    fnTask('hard', 'Is it a search tree?', {
      prompt: 'Write `is_search_tree`, which checks any tree: is everything on the left of each node smaller, and everything on the right larger? Looking only at the direct children isn\'t enough. Hand down the limits between which a part must lie, as pointers: `const int* low, const int* high`. `nullptr` means no limit.',
      headers: H,
      above: ABOVE,
      write: cpp`bool is_search_tree(const Tree& tree, const int* low = nullptr, const int* high = nullptr) {
    if (!tree) {
        return true;
    }
    if ((low && tree->value <= *low) || (high && tree->value >= *high)) {
        return false;
    }
    return is_search_tree(tree->left, low, &tree->value) && is_search_tree(tree->right, &tree->value, high);
}`,
      main: cpp`Tree t = make_tree({8, 3, 10, 6});
std::cout << std::boolalpha << is_search_tree(t) << " ";
t->left->right->value = 9;
std::cout << is_search_tree(t) << "\n";`,
      hint: 'On the left, the node itself is the new upper limit: `is_search_tree(tree->left, low, &tree->value)`. On the right, it is the lower one.',
      shows: 'true false',
      calls: [['is_search_tree(nullptr)', true]],
      tests: [after('Tree t = make_tree({5, 2, 8})', 't->right->value = 5', '!is_search_tree(t)')],
    }),
    fnTask('expert', 'Level by level', {
      prompt: 'Write `levels`, which returns the values level by level, from top to bottom and from left to right. A queue with pointers to the nodes that still have their turn does it.',
      headers: ['memory', 'queue', 'vector'],
      above: ABOVE,
      write: cpp`std::vector<int> levels(const Tree& tree) {
    std::vector<int> result;
    std::queue<const Node*> open;
    open.push(tree.get());
    while (!open.empty()) {
        const Node* n = open.front();
        open.pop();
        if (n) {
            result.push_back(n->value);
            open.push(n->left.get());
            open.push(n->right.get());
        }
    }
    return result;
}`,
      main: cpp`for (int n : levels(make_tree({8, 3, 10, 1, 6, 14}))) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Take a node out of the queue, note its value, and put in its left and its right one. Leave out the empty ones.',
      shows: '8 3 10 1 6 14',
      calls: [['levels(nullptr).empty()', true], ['levels(make_tree({2, 3, 1}))', 'std::vector<int>{2, 1, 3}']],
    }),
    fnTask('expert', 'Out of the tree', {
      prompt: 'Write `remove`, which removes a value from a search tree, if it is there. If the node has at most one part below it, that part moves up. If it has two, it gets the smallest value from its right part, and this value is then removed over there.',
      headers: ['memory', 'utility', 'vector'],
      above: ABOVE,
      write: cpp`void remove(Tree& tree, int value) {
    if (!tree) {
        return;
    }
    if (value < tree->value) {
        remove(tree->left, value);
    } else if (value > tree->value) {
        remove(tree->right, value);
    } else if (!tree->left) {
        tree = std::move(tree->right);
    } else if (!tree->right) {
        tree = std::move(tree->left);
    } else {
        const Node* next = tree->right.get();
        while (next->left) {
            next = next->left.get();
        }
        tree->value = next->value;
        remove(tree->right, tree->value);
    }
}

void show(const Tree& tree) {
    if (tree) {
        show(tree->left);
        std::cout << tree->value << " ";
        show(tree->right);
    }
}`,
      main: cpp`Tree t = make_tree({8, 3, 10, 1, 6, 14});
remove(t, 8);
remove(t, 1);
remove(t, 99);
show(t);
std::cout << "| " << t->value << "\n";`,
      hint: 'First find the node. Then three cases: nothing on the left, nothing on the right, or both. `show` for the output shows left, node, right.',
      shows: '3 6 10 14 | 10',
      tests: [after('Tree t = make_tree({5})', 'remove(t, 5); remove(t, 5)', 't == nullptr'), after('Tree t = make_tree({5, 2, 9, 7})', 'remove(t, 5)', 't->value == 7 && t->right->value == 9 && !t->right->left')],
    }),
  ],
  questions: [
    mc('What is at the top of a tree?', ['The root', 'A leaf', 'The smallest value', 'The end'], 0, 'In programs, trees grow downwards.'),
    mc('What is a leaf?', ['A node with nothing below it', 'The top node', 'A node with two children', 'An empty tree'], 0, 'At the very bottom.'),
    mc('Where are the smaller values in a search tree?', ['On the left of each node', 'On the right', 'At the top', 'Anywhere'], 0, 'And the larger ones on the right.'),
    mc('Why is looking for something so fast?', ['Each step leaves out about half of the rest', 'All values are visited', 'The tree is sorted by age', 'It isn\'t'], 0, 'With a million values, about 20 steps are enough.'),
    mc('In which order does this show a search tree?\n```\nshow(tree->left);\nstd::cout << tree->value;\nshow(tree->right);\n```', ['From small to large', 'From large to small', 'Level by level', 'By chance'], 0, 'Left, node, right.', fnGives('368', `${ABOVE}\n\nvoid show(const Tree& t) { if (t) { show(t->left); std::cout << t->value; show(t->right); } }`, 'show(make_tree({6, 3, 8}));', H)),
    mc('Why do functions that call themselves fit trees?', ['Each part of a tree is a tree again', 'They are shorter', 'Loops are forbidden', 'Trees are small'], 0, 'The empty tree ends it.'),
    mc('What happens if you insert 1, 2, 3, 4 in this order?', ['Every node has only a right part, like a list', 'The tree is perfectly balanced', 'An error', 'Only 4 stays'], 0, 'Then the search is slow. `std::set` avoids that.'),
    mc('What does `height` give for a single node, if an empty tree has 0?', ['1', '0', '2', '-1'], 0, '1 plus the higher of two empty parts.'),
    qShort('What is the top node of a tree called?', 'root', 'Everything else is below it.'),
  ],
})
