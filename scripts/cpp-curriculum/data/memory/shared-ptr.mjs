// Memory and smart pointers: Several owners. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, exampleWith, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const M = ['memory']
const MS = ['memory', 'string']
export default makeTopic({
  id: 'shared_pointers',
  title: 'Several owners',
  paragraphs: [
    'Sometimes there isn\'t one clear owner. Two players use the same map, and it should stay as long as **anyone** needs it. That is what `std::shared_ptr` is for. It may be copied, and it counts its owners:',
    exampleWith(M, cpp`auto a = std::make_shared<int>(5);
std::cout << a.use_count() << "\n";
{
    auto b = a;
    *b = 8;
    std::cout << a.use_count() << "\n";
}
std::cout << a.use_count() << " " << *a << "\n";`),
    'A copy of the pointer is **not** a copy of the object. `a` and `b` are the same number. The last owner to go gives the object back.',
    'There is one trap. If two objects own **each other**, the count never gets to 0, and neither is ever given back:',
    '```text\nAnn --owns--> Ben\nBen --owns--> Ann\n```',
    'One of the two must only look, without owning. That is `std::weak_ptr`. It doesn\'t count, and it notices when the object is gone. To use the object, call `lock()`, which gives you a `std::shared_ptr`, or an empty one:',
    exampleWith(M, cpp`std::weak_ptr<int> w;
{
    auto p = std::make_shared<int>(5);
    w = p;
    if (auto q = w.lock()) {
        std::cout << *q << "\n";
    }
}
std::cout << (w.lock() ? "there" : "gone") << "\n";`),
    'Which one is right? Take a normal variable first. If it must be on the heap, take `std::unique_ptr`. Only if there really are several owners, take `std::shared_ptr`. It is rarer than beginners think.',
  ],
  sandboxCode: fnProgram(cpp`struct Map {
    std::string name;

    explicit Map(const std::string& n) : name(n) {}
    ~Map() { std::cout << name << " is put away\n"; }
};

struct Player {
    std::string name;
    std::shared_ptr<Map> map;
};`, cpp`Player ann = {"Ann", std::make_shared<Map>("Island")};
{
    Player ben = {"Ben", ann.map};
    std::cout << ben.map->name << " " << ben.map.use_count() << "\n";
}
std::cout << ann.map.use_count() << "\n";
ann.map.reset();
std::cout << "end\n";`, MS),
  sandboxSnippets: [
    snippet('A circle', fnProgram(cpp`struct Person {
    std::shared_ptr<Person> best;
};`, cpp`// Shows an error: they own each other, so nobody is ever given back.
auto ann = std::make_shared<Person>();
auto ben = std::make_shared<Person>();
ann->best = ben;
ben->best = ann;`, M)),
    snippet('Broken with weak_ptr', fnProgram(cpp`struct Person {
    std::string name;
    std::weak_ptr<Person> best;
};`, cpp`auto ann = std::make_shared<Person>("Ann");
auto ben = std::make_shared<Person>("Ben");
ann->best = ben;
ben->best = ann;
if (auto p = ann->best.lock()) {
    std::cout << p->name << "\n";
}`, MS)),
  ],
  readMore: CPPREF('memory/shared_ptr', 'cppreference: std::shared_ptr'),
  challenges: [
    inMain('easy', 'Share it', {
      prompt: 'Make a second owner `b` of the same number, and set the number to 9 through `b`. The last line shows the number through `a`, and how many owners there are.',
      headers: M,
      starter: cpp`auto a = std::make_shared<int>(1);
// Your two lines here

std::cout << *a << " " << a.use_count() << "\n";`,
      answer: cpp`auto a = std::make_shared<int>(1);
auto b = a;
*b = 9;

std::cout << *a << " " << a.use_count() << "\n";`,
      hint: '`auto b = a;` is all it takes.',
      shows: '9 2',
      typedOk: true,
    }),
    fnTask('easy', 'Count along', {
      prompt: 'Write `owners`, which returns how many owners a number has, or 0 for an empty pointer. Take the pointer by `const &`. A copy would count too.',
      headers: M,
      write: cpp`long owners(const std::shared_ptr<int>& p) {
    return p.use_count();
}`,
      main: cpp`auto a = std::make_shared<int>(1);
auto b = a;
auto c = b;
b.reset();
std::cout << owners(a) << " " << owners(b) << "\n";`,
      hint: '`p.use_count()` is 0 for an empty pointer by itself. Its type is `long`.',
      shows: '2 0',
      calls: [['owners(std::make_shared<int>(5))', 1]],
    }),
    inMain('easy', 'Still there?', {
      prompt: 'Read a word. If it is `keep`, the object stays, otherwise it goes: `p.reset()`. Then ask the `std::weak_ptr` w, and show the number, or `gone`.',
      headers: MS,
      starter: cpp`auto p = std::make_shared<int>(42);
std::weak_ptr<int> w = p;
std::string word;
std::cin >> word;
`,
      answer: cpp`auto p = std::make_shared<int>(42);
std::weak_ptr<int> w = p;
std::string word;
std::cin >> word;
if (word != "keep") {
    p.reset();
}
if (auto q = w.lock()) {
    std::cout << *q << "\n";
} else {
    std::cout << "gone\n";
}`,
      hint: '`if (auto q = w.lock())` gives you a real owner for the block, if the object is still there.',
      input: 'keep\n',
      shows: '42',
      again: { input: 'drop\n', shows: 'gone' },
    }),
    fnTask('medium', 'One account for two', {
      prompt: 'Two people share a bank account. Write a class `Person` with a constructor for a `std::shared_ptr<Account>`, with `pay(amount)`, which takes money off, and `balance()`.',
      headers: ['memory', 'utility'],
      above: cpp`struct Account {
    int money = 0;
};`,
      write: cpp`class Person {
public:
    explicit Person(std::shared_ptr<Account> account) : account_(std::move(account)) {}

    void pay(int amount) {
        account_->money -= amount;
    }

    int balance() const {
        return account_->money;
    }

private:
    std::shared_ptr<Account> account_;
};`,
      main: cpp`auto account = std::make_shared<Account>(100);
Person ann(account), ben(account);
ann.pay(30);
ben.pay(20);
std::cout << ann.balance() << " " << account.use_count() << "\n";`,
      hint: 'The member is a `std::shared_ptr<Account>`. Both persons then hold the same account.',
      shows: '50 3',
      tests: [after('auto a = std::make_shared<Account>(5); Person p(a)', 'a.reset(); p.pay(1)', 'p.balance() == 4')],
    }),
    fnTask('medium', 'Break the circle', {
      prompt: 'Ann and Ben own each other, so their memory is never given back. Repair the struct with a `std::weak_ptr`, and `best_name`, which now has to use `lock()`. Without a friend, or if they are gone, it returns `nobody`.',
      headers: MS,
      starter: fnProgram(cpp`struct Person {
    std::string name;
    std::shared_ptr<Person> best;
};

std::string best_name(const Person& p) {
    return p.best ? p.best->name : "nobody";
}`, cpp`auto ann = std::make_shared<Person>("Ann");
auto ben = std::make_shared<Person>("Ben");
ann->best = ben;
ben->best = ann;
std::cout << best_name(*ann) << "\n";
ben.reset();
std::cout << best_name(*ann) << "\n";`, MS),
      answer: fnProgram(cpp`struct Person {
    std::string name;
    std::weak_ptr<Person> best;
};

std::string best_name(const Person& p) {
    auto best = p.best.lock();
    return best ? best->name : "nobody";
}`, cpp`auto ann = std::make_shared<Person>("Ann");
auto ben = std::make_shared<Person>("Ben");
ann->best = ben;
ben->best = ann;
std::cout << best_name(*ann) << "\n";
ben.reset();
std::cout << best_name(*ann) << "\n";`, MS),
      hint: '`std::weak_ptr<Person> best;`, and in the function `auto best = p.best.lock();`.',
      shows: 'Ben\nnobody',
      calls: [['best_name(Person{"x"})', '"nobody"']],
    }),
    fnTask('medium', 'A real copy', {
      prompt: 'If you copy a `std::shared_ptr`, both show the same picture. Write `duplicate`, which returns a pointer to a **new** picture with the same content, or an empty pointer for an empty one.',
      headers: ['memory', 'vector'],
      above: cpp`struct Picture {
    std::vector<int> pixels;
};`,
      write: cpp`std::shared_ptr<Picture> duplicate(const std::shared_ptr<Picture>& p) {
    if (!p) {
        return nullptr;
    }
    return std::make_shared<Picture>(*p);
}`,
      main: cpp`auto a = std::make_shared<Picture>(std::vector<int>{1, 2});
auto b = duplicate(a);
b->pixels[0] = 9;
std::cout << a->pixels[0] << " " << b->pixels[0] << " " << a.use_count() << "\n";`,
      hint: '`std::make_shared<Picture>(*p)` makes a new object as a copy of the old one.',
      shows: '1 9 1',
      calls: [['duplicate(nullptr) == nullptr', true]],
    }),
    fnTask('hard', 'Load each one only once', {
      prompt: 'Write a class `Store` with `get(name)`, which returns a `std::shared_ptr<Image>`. If the image is still used somewhere, you get the same one. Otherwise it is loaded anew: `std::make_shared<Image>(name)`. The store itself must not keep the images alive, so its map holds `std::weak_ptr`.',
      headers: ['map', 'memory', 'string'],
      above: cpp`struct Image {
    static inline int loaded = 0;
    std::string name;

    explicit Image(const std::string& n) : name(n) { loaded++; }
};`,
      write: cpp`class Store {
public:
    std::shared_ptr<Image> get(const std::string& name) {
        if (auto image = images_[name].lock()) {
            return image;
        }
        auto image = std::make_shared<Image>(name);
        images_[name] = image;
        return image;
    }

private:
    std::map<std::string, std::weak_ptr<Image>> images_;
};`,
      main: cpp`Store store;
auto a = store.get("cat");
auto b = store.get("cat");
std::cout << std::boolalpha << (a == b) << " " << Image::loaded << "\n";
a.reset();
b.reset();
a = store.get("cat");
std::cout << Image::loaded << "\n";`,
      hint: '`images_[name].lock()` is empty if there is no entry yet, or if the image is gone. In both cases, make a new one and remember it.',
      shows: 'true 1\n2',
      tests: [after('Store s; auto x = s.get("a"); auto y = s.get("b")', 'x->name += "!"', 'x != y && s.get("a") == x')],
    }),
    fnTask('hard', 'Who follows whom?', {
      prompt: 'Write a class `Channel` with `follow(user)`, which remembers a `std::shared_ptr<User>` without owning it, and `send(text)`, which adds the text to the inbox of every user who still exists. It returns how many got it, and forgets those who are gone. `followers()` returns how many are remembered.',
      headers: ['memory', 'string', 'vector'],
      above: cpp`struct User {
    std::vector<std::string> inbox;
};`,
      write: cpp`class Channel {
public:
    void follow(const std::shared_ptr<User>& user) {
        users_.push_back(user);
    }

    int send(const std::string& text) {
        std::erase_if(users_, [](const std::weak_ptr<User>& u) { return u.expired(); });
        for (const auto& u : users_) {
            if (auto user = u.lock()) {
                user->inbox.push_back(text);
            }
        }
        return followers();
    }

    int followers() const {
        return static_cast<int>(users_.size());
    }

private:
    std::vector<std::weak_ptr<User>> users_;
};`,
      main: cpp`Channel c;
auto ann = std::make_shared<User>();
auto ben = std::make_shared<User>();
c.follow(ann);
c.follow(ben);
ben.reset();
std::cout << c.followers() << " " << c.send("hi") << " " << ann->inbox[0] << " " << c.followers() << "\n";`,
      hint: '`u.expired()` tells whether the object of a `std::weak_ptr` is gone. Remove those with `std::erase_if` first.',
      shows: '2 1 hi 1',
      calls: [['Channel{}.send("x")', 0]],
    }),
    fnTask('expert', 'A class that hands itself on', {
      prompt: 'Sometimes an object needs a `std::shared_ptr` to **itself**. If its class is written as `class Node : public std::enable_shared_from_this<Node>`, then `shared_from_this()` gives one, which belongs to the same owners. Write `Node` with a public `name`, `add_child(name)`, which returns the new child as `std::shared_ptr<Node>`, and `path()`, which returns, for example, `root/docs/letters`. A child knows its parent only by a `std::weak_ptr`.',
      headers: ['memory', 'string', 'vector'],
      write: cpp`class Node : public std::enable_shared_from_this<Node> {
public:
    std::string name;

    explicit Node(const std::string& n) : name(n) {}

    std::shared_ptr<Node> add_child(const std::string& child_name) {
        auto child = std::make_shared<Node>(child_name);
        child->parent_ = shared_from_this();
        children_.push_back(child);
        return child;
    }

    std::string path() const {
        auto parent = parent_.lock();
        return parent ? parent->path() + "/" + name : name;
    }

private:
    std::weak_ptr<Node> parent_;
    std::vector<std::shared_ptr<Node>> children_;
};`,
      main: cpp`auto root = std::make_shared<Node>("root");
auto letters = root->add_child("docs")->add_child("letters");
std::cout << letters->path() << "\n";`,
      hint: 'The parent owns its children in a vector of `std::shared_ptr`. The child gets `child->parent_ = shared_from_this();`.',
      shows: 'root/docs/letters',
      tests: [after('auto r = std::make_shared<Node>("r"); auto c = r->add_child("c")', 'r.reset()', 'c->path() == "c"')],
    }),
    fnTask('expert', 'Shared until somebody writes', {
      prompt: 'Copying a long text takes time, and often nobody changes the copy. Write a class `Text`: copies share the same `std::string`. Only when one of them is changed by `add(more)`, and it isn\'t the only owner, it first makes a real copy. `str()` returns the text by `const &`, and `shares_with(other)` tells whether both use the same one.',
      headers: MS,
      write: cpp`class Text {
public:
    explicit Text(const std::string& text) : text_(std::make_shared<std::string>(text)) {}

    void add(const std::string& more) {
        if (text_.use_count() > 1) {
            text_ = std::make_shared<std::string>(*text_);
        }
        *text_ += more;
    }

    const std::string& str() const {
        return *text_;
    }

    bool shares_with(const Text& other) const {
        return text_ == other.text_;
    }

private:
    std::shared_ptr<std::string> text_;
};`,
      main: cpp`Text a("hello");
Text b = a;
std::cout << std::boolalpha << a.shares_with(b) << " ";
b.add(" you");
std::cout << a.shares_with(b) << " " << a.str() << " | " << b.str() << "\n";`,
      hint: 'The normal copy of the class copies the `std::shared_ptr`, which is just right. In `add`, look at `use_count()` first.',
      shows: 'true false hello | hello you',
      tests: [after('Text a("x"); const std::string* before = &a.str()', 'a.add("y")', '&a.str() == before && a.str() == "xy"')],
    }),
  ],
  questions: [
    mc('When does a `std::shared_ptr` give its object back?', ['When the last owner is gone', 'When the first owner is gone', 'Never', 'After each use'], 0, 'It counts its owners.', fnGives('ab', 'struct D { ~D() { std::cout << "b"; } };', '{\n    auto p = std::make_shared<D>();\n    auto q = p;\n    p.reset();\n    std::cout << "a";\n}', M)),
    mc('What does this show?\n```\nauto a = std::make_shared<int>(1);\nauto b = a;\n*b = 5;\nstd::cout << *a;\n```', ['5', '1', '6', 'An error'], 0, 'Both point to the same number.', gives('5', 'auto a = std::make_shared<int>(1);\nauto b = a;\n*b = 5;\nstd::cout << *a;', M)),
    mc('What happens if two objects own each other?', ['They are never given back', 'They are given back twice', 'The compiler repairs it', 'Nothing special'], 0, 'The count never gets to 0.', fnFails('leak', 'struct P { std::shared_ptr<P> best; };', 'auto a = std::make_shared<P>();\nauto b = std::make_shared<P>();\na->best = b;\nb->best = a;', M)),
    mc('What does a `std::weak_ptr` do?', ['It looks at an object without owning it', 'It owns half of it', 'It copies it', 'It deletes it'], 0, 'And it notices when the object is gone.'),
    mc('How do you use the object of a `std::weak_ptr` w?', ['With w.lock(), and a check for empty', 'With *w', 'With w->', 'With w.get()'], 0, '`lock()` gives a `std::shared_ptr`, perhaps an empty one.'),
    mc('Which pointer should you take first, if you need the heap?', ['std::unique_ptr', 'std::shared_ptr', 'std::weak_ptr', 'new'], 0, 'One clear owner is the simplest.'),
    mc('How many owners?\n```\nauto a = std::make_shared<int>(1);\nauto b = a;\nstd::weak_ptr<int> w = a;\nstd::cout << a.use_count();\n```', ['2', '3', '1', '0'], 0, 'The weak one doesn\'t count.', gives('2', 'auto a = std::make_shared<int>(1);\nauto b = a;\nstd::weak_ptr<int> w = a;\nstd::cout << a.use_count();', M)),
    mc('How do you make a real copy of the object that p points to?', ['std::make_shared<Picture>(*p)', 'auto q = p;', 'p.copy()', 'p.reset()'], 0, '`auto q = p;` copies only the pointer.'),
    qShort('Which smart pointer counts its owners? Write its name without `std::`.', 'shared_ptr', 'You make it with `std::make_shared`.'),
  ],
})
