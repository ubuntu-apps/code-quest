// Memory and smart pointers: Pointers to objects. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const SV = ['string', 'vector']
const PLAYER = cpp`struct Player {
    std::string name;
    int points = 0;
};`
export default makeTopic({
  id: 'pointers_objects',
  title: 'Pointers to objects',
  paragraphs: [
    'If a pointer points to an object, you reach its members by an **arrow**: `p->name` is short for `(*p).name`.',
    fnExample(PLAYER, cpp`Player ann = {"Ann", 10};
Player* p = &ann;
p->points += 5;
std::cout << p->name << " " << ann.points << "\n";`, ['string']),
    'This is good for finding something. A function can return a pointer to the **real** object in a vector, which you can then change, or `nullptr` if there is none:',
    fnExample(`${PLAYER}\n\n${cpp`Player* find_player(std::vector<Player>& all, const std::string& name) {
    for (Player& p : all) {
        if (p.name == name) {
            return &p;
        }
    }
    return nullptr;
}`}`, cpp`std::vector<Player> all = {{"Ann", 10}, {"Ben", 7}};
if (Player* p = find_player(all, "Ben")) {
    p->points = 100;
}
std::cout << all[1].points << "\n";`, SV),
    'Note `Player& p` in the loop. Without the `&`, `p` would be a copy that is gone after the loop, and so the pointer would point to something that no longer exists.',
    'An object can also hold pointers to others, such as a person to their best friend. It doesn\'t own them. It only knows where they are.',
    '**Careful with vectors:** when a vector grows, it may move all its elements to a larger place. Pointers to its elements are worthless after that. So use such a pointer at once, and don\'t keep it over a `push_back`.',
    'In a member function, `this` is a pointer to the object itself. `this->points` is the same as `points`.',
  ],
  sandboxCode: fnProgram(cpp`struct Person {
    std::string name;
    Person* friend_of = nullptr;
};`, cpp`Person ann = {"Ann"}, ben = {"Ben"}, kim = {"Kim"};
ann.friend_of = &ben;
ben.friend_of = &kim;
for (Person* p = &ann; p; p = p->friend_of) {
    std::cout << p->name << "\n";
}`, ['string']),
  sandboxSnippets: [
    snippet('A pointer that is too old', fnProgram('', cpp`// Shows an error: the vector has moved, and p still points to the old place.
std::vector<int> v = {1, 2, 3};
int* p = &v[0];
for (int i = 0; i < 100; i++) {
    v.push_back(i);
}
std::cout << *p << "\n";`, ['vector'])),
    snippet('The same object?', fnProgram(cpp`struct Box {
    int size = 0;

    bool is_me(const Box& other) const {
        return this == &other;
    }
};`, cpp`Box a, b;
std::cout << std::boolalpha << a.is_me(a) << " " << a.is_me(b) << "\n";`)),
  ],
  readMore: CPPREF('language/operator_member_access', 'cppreference: member access'),
  challenges: [
    fnTask('easy', 'One more birthday', {
      prompt: 'Write `birthday`, which takes a pointer to a person and makes them a year older. For `nullptr`, it does nothing.',
      headers: ['string'],
      above: cpp`struct Person {
    std::string name;
    int age = 0;
};`,
      write: cpp`void birthday(Person* p) {
    if (p) {
        p->age++;
    }
}`,
      main: cpp`Person ann = {"Ann", 9};
birthday(&ann);
birthday(nullptr);
std::cout << ann.age << "\n";`,
      hint: '`p->age++;`, but only if `p` points to somebody.',
      shows: '10',
      again: { swap: [['9}', '40}']], shows: '41' },
    }),
    fnTask('easy', 'Show the friend', {
      prompt: 'Write `show`, which shows a person and their friend like this: `Ann likes Ben`, or `Ann` alone if there is no friend.',
      headers: ['string'],
      above: cpp`struct Person {
    std::string name;
    const Person* best = nullptr;
};`,
      write: cpp`void show(const Person& p) {
    std::cout << p.name;
    if (p.best) {
        std::cout << " likes " << p.best->name;
    }
    std::cout << "\n";
}`,
      main: cpp`Person ben = {"Ben"};
Person ann = {"Ann", &ben};
show(ann);
show(ben);`,
      hint: '`p` is a reference, so `p.best`. And `best` is a pointer, so `p.best->name`.',
      shows: 'Ann likes Ben\nBen',
      again: { swap: [['"Ben"', '"Kim"']], shows: 'Ann likes Kim\nKim' },
    }),
    fnTask('easy', 'The copy is the problem', {
      prompt: '`find_product` returns the address of a copy, which is gone after the loop. Repair it with a single sign, so that the price in the vector changes.',
      headers: SV,
      starter: fnProgram(cpp`struct Product {
    std::string name;
    int price = 0;
};

Product* find_product(std::vector<Product>& all, const std::string& name) {
    for (Product p : all) {
        if (p.name == name) {
            return &p;
        }
    }
    return nullptr;
}`, cpp`std::vector<Product> all = {{"tea", 2}, {"cake", 4}};
find_product(all, "cake")->price = 3;
std::cout << all[1].price << "\n";`, SV),
      answer: fnProgram(cpp`struct Product {
    std::string name;
    int price = 0;
};

Product* find_product(std::vector<Product>& all, const std::string& name) {
    for (Product& p : all) {
        if (p.name == name) {
            return &p;
        }
    }
    return nullptr;
}`, cpp`std::vector<Product> all = {{"tea", 2}, {"cake", 4}};
find_product(all, "cake")->price = 3;
std::cout << all[1].price << "\n";`, SV),
      hint: '`for (Product& p : all)`',
      shows: '3',
      again: { swap: [['price = 3', 'price = 9']], shows: '9' },
    }),
    fnTask('medium', 'Give points', {
      prompt: 'Write `find_player`, which returns a pointer to the player with that name, or `nullptr`. Then write `give`, which adds points and returns whether the player exists.',
      headers: SV,
      above: PLAYER,
      write: cpp`Player* find_player(std::vector<Player>& all, const std::string& name) {
    for (Player& p : all) {
        if (p.name == name) {
            return &p;
        }
    }
    return nullptr;
}

bool give(std::vector<Player>& all, const std::string& name, int points) {
    Player* p = find_player(all, name);
    if (!p) {
        return false;
    }
    p->points += points;
    return true;
}`,
      main: cpp`std::vector<Player> all = {{"Ann", 10}, {"Ben", 7}};
std::cout << std::boolalpha << give(all, "Ben", 5) << " " << give(all, "Zoe", 5) << " " << all[1].points << "\n";`,
      hint: 'The loop needs `Player&`. `give` uses the first function, and checks for `nullptr`.',
      shows: 'true false 12',
      tests: [after('std::vector<Player> v = {{"a", 1}}', 'give(v, "a", -3)', 'v[0].points == -2 && find_player(v, "b") == nullptr && find_player(v, "a") == &v[0]')],
    }),
    fnTask('medium', 'The best, if there is one', {
      prompt: 'Write `best`, which returns a pointer to the player with the most points, or `nullptr` for an empty vector. It only reads, so everything is `const`. The first one wins if two are equal.',
      headers: SV,
      above: PLAYER,
      write: cpp`const Player* best(const std::vector<Player>& all) {
    const Player* top = nullptr;
    for (const Player& p : all) {
        if (!top || p.points > top->points) {
            top = &p;
        }
    }
    return top;
}`,
      main: cpp`std::vector<Player> all = {{"Ann", 10}, {"Ben", 17}, {"Kim", 3}};
std::cout << best(all)->name << "\n";`,
      hint: 'Start with `nullptr`. A player is better if there is no best one yet, or if they have more points.',
      shows: 'Ben',
      calls: [['best({}) == nullptr', true]],
      tests: [after('std::vector<Player> v = {{"a", -5}, {"b", -5}}', 'best(v)', 'best(v) == &v[0]')],
    }),
    fnTask('medium', 'Along the chain', {
      prompt: 'Everybody has at most one boss, and the top one has none. Write `levels`, which returns how many bosses there are above a person.',
      headers: ['string'],
      above: cpp`struct Worker {
    std::string name;
    const Worker* boss = nullptr;
};`,
      write: cpp`int levels(const Worker& w) {
    int count = 0;
    for (const Worker* p = w.boss; p; p = p->boss) {
        count++;
    }
    return count;
}`,
      main: cpp`Worker ann = {"Ann"};
Worker ben = {"Ben", &ann};
Worker kim = {"Kim", &ben};
std::cout << levels(ann) << " " << levels(ben) << " " << levels(kim) << "\n";`,
      hint: 'A loop with a pointer: start at `w.boss`, and go on to `p->boss`, as long as there is one.',
      shows: '0 1 2',
      again: { swap: [['{"Kim", &ben}', '{"Kim", &ann}']], shows: '0 1 1' },
    }),
    fnTask('hard', 'After the vector grows', {
      prompt: 'Write a class `Contacts` with `add(name, phone)` and `set_favourite(name)`, and `favourite()`, which returns a pointer to the name of the favourite, or `nullptr`. If the class kept a pointer to an element, it would be worthless after the next `add`. So keep the **index**.',
      headers: SV,
      write: cpp`class Contacts {
public:
    void add(const std::string& name, const std::string& phone) {
        names_.push_back(name);
        phones_.push_back(phone);
    }

    void set_favourite(const std::string& name) {
        for (std::size_t i = 0; i < names_.size(); i++) {
            if (names_[i] == name) {
                favourite_ = static_cast<int>(i);
            }
        }
    }

    const std::string* favourite() const {
        return favourite_ < 0 ? nullptr : &names_[favourite_];
    }

private:
    std::vector<std::string> names_;
    std::vector<std::string> phones_;
    int favourite_ = -1;
};`,
      main: cpp`Contacts c;
c.add("Ann", "1");
c.set_favourite("Ann");
for (int i = 0; i < 50; i++) {
    c.add("P" + std::to_string(i), "0");
}
std::cout << *c.favourite() << "\n";`,
      hint: 'Keep `int favourite_ = -1;`. Only `favourite()` makes an address out of it: `&names_[favourite_]`.',
      shows: 'Ann',
      tests: [after('Contacts c', 'c.add("a", "1"); c.set_favourite("b")', 'c.favourite() == nullptr')],
    }),
    fnTask('hard', 'Sort without moving', {
      prompt: 'Write `ranking`, which returns pointers to all players, the most points first. The vector itself stays as it is, and nothing is copied. For equal points, keep the order.',
      headers: ['algorithm', 'string', 'vector'],
      above: PLAYER,
      write: cpp`std::vector<const Player*> ranking(const std::vector<Player>& all) {
    std::vector<const Player*> result;
    for (const Player& p : all) {
        result.push_back(&p);
    }
    std::ranges::stable_sort(result, [](const Player* a, const Player* b) { return a->points > b->points; });
    return result;
}`,
      main: cpp`std::vector<Player> all = {{"Ann", 10}, {"Ben", 17}, {"Kim", 12}};
for (const Player* p : ranking(all)) {
    std::cout << p->name << " ";
}
std::cout << all[0].name << "\n";`,
      hint: 'Collect the addresses in a vector. The lambda for `stable_sort` gets two pointers, and compares `a->points` with `b->points`.',
      shows: 'Ben Kim Ann Ann',
      calls: [['ranking({}).empty()', true]],
      tests: [after('std::vector<Player> v = {{"a", 1}, {"b", 1}}', 'ranking(v)', 'ranking(v)[0] == &v[0]')],
    }),
    fnTask('expert', 'Round in a circle?', {
      prompt: 'In a treasure hunt, each place points to the next one. By mistake, somebody may have built a circle. Write `has_circle`, which returns whether you would walk for ever. The trick: a slow pointer takes one step at a time, a fast one takes two. In a circle, the fast one catches up with the slow one.',
      above: cpp`struct Place {
    int number = 0;
    const Place* next = nullptr;
};`,
      write: cpp`bool has_circle(const Place* start) {
    const Place* slow = start;
    const Place* fast = start;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            return true;
        }
    }
    return false;
}`,
      main: cpp`Place a = {1}, b = {2}, c = {3};
a.next = &b;
b.next = &c;
std::cout << std::boolalpha << has_circle(&a) << " ";
c.next = &b;
std::cout << has_circle(&a) << "\n";`,
      hint: 'Before two steps, check `fast` and `fast->next`. If one of them is `nullptr`, there is an end, so no circle.',
      shows: 'false true',
      calls: [['has_circle(nullptr)', false]],
      tests: [after('Place p', 'p.next = &p', 'has_circle(&p)')],
    }),
    fnTask('expert', 'One after the other, please', {
      prompt: 'A member function that returns `*this` gives back the object itself. Then calls can be chained: `t.forward(3).right().forward(1)`. Write a class `Turtle` that starts at (0, 0) and looks to the right (x grows). It has `forward(steps)`, `right()`, which turns it (right, down, left, up; downwards, y grows), and `x()` and `y()`.',
      write: cpp`class Turtle {
public:
    Turtle& forward(int steps) {
        x_ += dx_ * steps;
        y_ += dy_ * steps;
        return *this;
    }

    Turtle& right() {
        int old = dx_;
        dx_ = -dy_;
        dy_ = old;
        return *this;
    }

    int x() const { return x_; }
    int y() const { return y_; }

private:
    int x_ = 0, y_ = 0;
    int dx_ = 1, dy_ = 0;
};`,
      main: cpp`Turtle t;
t.forward(3).right().forward(1).right().forward(5);
std::cout << t.x() << " " << t.y() << "\n";`,
      hint: 'The type of the answer is `Turtle&`, and the last line is `return *this;`. For a turn to the right, the new `dx` is `-dy`, and the new `dy` is the old `dx`.',
      shows: '-2 1',
      tests: [after('Turtle t', 't.right().right().right().forward(4)', 't.x() == 0 && t.y() == -4'), after('Turtle t', 't.forward(1)', '&t.forward(0) == &t')],
    }),
  ],
  questions: [
    mc('What is `p->name` short for?', ['(*p).name', 'p.name', '&p.name', '*p.name'], 0, 'First to the object, then to its member.', fnGives('Ann', PLAYER, 'Player a = {"Ann", 1};\nPlayer* p = &a;\nstd::cout << (*p).name;', ['string'])),
    mc('What does a search function often return if it finds nothing?', ['nullptr', 'A new object', '0.0', 'The first element'], 0, 'So the caller must ask.'),
    mc('Why does a loop that returns `&p` need `Player& p`?', ['Otherwise p is a copy that is gone afterwards', 'To type less', 'So that nothing changes', 'It doesn\'t need it'], 0, 'You want the address of the real object.'),
    mc('What may happen to a pointer to `v[0]` after `v.push_back(x)`?', ['It may be worthless, because the vector has moved', 'It points to x', 'It becomes nullptr by itself', 'Nothing, ever'], 0, 'An index stays right.', fnFails('freed', '', 'std::vector<int> v = {1};\nint* p = &v[0];\nfor (int i = 0; i < 50; i++) { v.push_back(i); }\nstd::cout << *p;', ['vector'])),
    mc('What is `this`?', ['A pointer to the object whose function is running', 'The class', 'A copy of the object', 'The first parameter'], 0, '`*this` is the object itself.'),
    mc('What does `const Player* p` promise?', ['The player is not changed through p', 'p never changes its target', 'The player never changes at all', 'p is never nullptr'], 0, 'p itself may point to another player later.', fnFails('const', PLAYER, 'Player a = {"Ann", 1};\nconst Player* p = &a;\np->points = 5;', ['string'])),
    mc('What does `for (Person* p = &ann; p; p = p->friend_of)` do?', ['It follows the chain of friends to its end', 'It never ends', 'It visits only Ann', 'It counts from 0'], 0, 'At the end stands `nullptr`.'),
    mc('Two players are equal in all members. Is `&a == &b` true?', ['No, they lie in different places', 'Yes', 'Only for const', 'Only in a vector'], 0, 'Here the addresses are compared.', fnGives('0', PLAYER, 'Player a = {"Ann", 1}, b = {"Ann", 1};\nstd::cout << (&a == &b);', ['string'])),
    qShort('Which two signs lead from a pointer to a member?', '->', '`p->points`'),
  ],
})
