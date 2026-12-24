// Inheritance and polymorphism: Parts instead of parents. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const F = ['functional']
const MOVES = cpp`struct Movement {
    virtual ~Movement() = default;
    virtual int distance(int seconds) const = 0;
};

struct Walking : public Movement {
    int distance(int seconds) const override { return seconds; }
};

struct Flying : public Movement {
    int distance(int seconds) const override { return 10 * seconds; }
};`
export default makeTopic({
  id: 'parts',
  title: 'Parts instead of parents',
  paragraphs: [
    'A robot walks. Another one flies. A third one walks and has an arm, a fourth one flies and has an arm … If you derive a class for each mixture, you soon have dozens. Better: a robot **has** a way to move, and it can be changed:',
    fnExample(`${MOVES}\n\n${cpp`class Robot {
public:
    explicit Robot(std::unique_ptr<Movement> m) : movement_(std::move(m)) {}

    void change(std::unique_ptr<Movement> m) { movement_ = std::move(m); }
    int distance(int seconds) const { return movement_->distance(seconds); }

private:
    std::unique_ptr<Movement> movement_;
};`}`, cpp`Robot r(std::make_unique<Walking>());
std::cout << r.distance(5) << " ";
r.change(std::make_unique<Flying>());
std::cout << r.distance(5) << "\n";`, ['memory', 'utility']),
    'This is called **composition**: large things are put together from small ones. The behaviour can even change while the program runs, which a derived class can\'t do.',
    'If the part is just one function, you need no classes for it. A `std::function` holds any function that fits, also a lambda:',
    fnExample(cpp`struct Shop {
    std::function<double(double)> discount = [](double price) { return price; };

    double price(double p) const { return discount(p); }
};`, cpp`Shop shop;
std::cout << shop.price(10) << " ";
shop.discount = [](double p) { return p * 0.5; };
std::cout << shop.price(10) << "\n";`, F),
    'A rule of thumb: derive if something **is** a kind of the other and is used in its place. In all other cases, make it a member.',
  ],
  sandboxCode: fnProgram(cpp`struct Button {
    std::string label;
    std::function<void()> on_click;
};`, cpp`int count = 0;
Button plus = {"+", [&count]() { count++; }};
Button show = {"show", [&count]() { std::cout << count << "\n"; }};
plus.on_click();
plus.on_click();
show.on_click();`, ['functional', 'string']),
  sandboxSnippets: [
    snippet('An empty std::function', fnProgram('', cpp`// Shows an error: there is no function in it.
std::function<int(int)> f;
std::cout << f(5) << "\n";`, F)),
    snippet('Ask first', fnProgram('', cpp`std::function<int(int)> f;
std::cout << (f ? "there" : "empty") << "\n";
f = [](int n) { return n + 1; };
if (f) {
    std::cout << f(5) << "\n";
}`, F)),
  ],
  readMore: CPPREF('utility/functional/function', 'cppreference: std::function'),
  challenges: [
    fnTask('easy', 'A button', {
      prompt: 'Write a struct `Button` with a `std::function<void()> on_click` and a function `click()`, which calls it, if there is one.',
      headers: F,
      write: cpp`struct Button {
    std::function<void()> on_click;

    void click() const {
        if (on_click) {
            on_click();
        }
    }
};`,
      main: cpp`Button a, b;
a.on_click = []() { std::cout << "hello\n"; };
a.click();
b.click();
a.click();`,
      hint: '`if (on_click) { on_click(); }`',
      shows: 'hello\nhello',
      again: { swap: [['"hello\\n"', '"hi\\n"']], shows: 'hi\nhi' },
    }),
    fnTask('easy', 'Another mood', {
      prompt: 'A `Pet` has a mood, and speaks accordingly. Write `Pet` with a constructor for a `std::unique_ptr<Mood>`, with `feel(mood)`, which changes it, and `speak()`, which returns the word of the mood.',
      headers: ['memory', 'string', 'utility'],
      above: cpp`struct Mood {
    virtual ~Mood() = default;
    virtual std::string word() const = 0;
};

struct Happy : public Mood {
    std::string word() const override { return "purr"; }
};

struct Angry : public Mood {
    std::string word() const override { return "hiss"; }
};`,
      write: cpp`class Pet {
public:
    explicit Pet(std::unique_ptr<Mood> mood) : mood_(std::move(mood)) {}

    void feel(std::unique_ptr<Mood> mood) { mood_ = std::move(mood); }
    std::string speak() const { return mood_->word(); }

private:
    std::unique_ptr<Mood> mood_;
};`,
      main: cpp`Pet mia(std::make_unique<Happy>());
std::cout << mia.speak() << " ";
mia.feel(std::make_unique<Angry>());
std::cout << mia.speak() << "\n";`,
      hint: 'Both functions take the pointer by value and move it into the member, as `Robot` does.',
      shows: 'purr hiss',
      again: { swap: [['"hiss"', '"grrr"']], shows: 'purr grrr' },
    }),
    fnTask('easy', 'Put together', {
      prompt: 'Write a struct `Computer` that is put together from a `Screen`, a `Keyboard` and a memory in GB (`int memory`). `describe()` returns, for example, `27 inch, 102 keys, 16 GB`.',
      headers: ['string'],
      above: cpp`struct Screen {
    int inches = 0;
};

struct Keyboard {
    int keys = 0;
};`,
      write: cpp`struct Computer {
    Screen screen;
    Keyboard keyboard;
    int memory = 0;

    std::string describe() const {
        return std::to_string(screen.inches) + " inch, " + std::to_string(keyboard.keys) + " keys, " + std::to_string(memory) + " GB";
    }
};`,
      main: cpp`Computer c = {{27}, {102}, 16};
std::cout << c.describe() << "\n";`,
      hint: 'Three members in the order screen, keyboard, memory. Then you can fill it with curly brackets.',
      shows: '27 inch, 102 keys, 16 GB',
      calls: [['Computer{{13}, {80}, 8}.describe()', '"13 inch, 80 keys, 8 GB"']],
    }),
    fnTask('medium', 'Discounts to choose from', {
      prompt: 'Write `percent_off(p)`, which returns a function that takes `p` percent off a price, and `minus(amount)`, which returns one that takes off a fixed amount, but never goes below 0. Then `best_price` returns the lowest price that any discount of a vector gives, or the price itself if there are none.',
      headers: ['algorithm', 'functional', 'vector'],
      above: 'using Discount = std::function<double(double)>;',
      write: cpp`Discount percent_off(double p) {
    return [p](double price) { return price * (100 - p) / 100; };
}

Discount minus(double amount) {
    return [amount](double price) { return std::max(0.0, price - amount); };
}

double best_price(double price, const std::vector<Discount>& discounts) {
    double best = price;
    for (const Discount& d : discounts) {
        best = std::min(best, d(price));
    }
    return best;
}`,
      main: cpp`std::vector<Discount> all = {percent_off(20), minus(5)};
std::cout << best_price(10, all) << " " << best_price(100, all) << "\n";`,
      hint: 'The lambdas capture `p` and `amount` as copies. `best_price` calls each with the price: `d(price)`.',
      shows: '5 80',
      calls: [['best_price(7, {})', 7], ['minus(5)(3)', 0], ['percent_off(50)(9)', 4.5]],
    }),
    fnTask('medium', 'Who is next?', {
      prompt: 'Write a class `Queue` with `add(name, age)` and `next()`, which removes and returns the name of who has their turn, or an empty text. The constructor gets a rule: `std::function<bool(const Person&, const Person&)>`, which says whether the first comes before the second. If the rule prefers nobody, whoever came first has their turn.',
      headers: ['algorithm', 'functional', 'string', 'utility', 'vector'],
      above: cpp`struct Person {
    std::string name;
    int age = 0;
};

using Rule = std::function<bool(const Person&, const Person&)>;`,
      write: cpp`class Queue {
public:
    explicit Queue(Rule rule) : rule_(std::move(rule)) {}

    void add(const std::string& name, int age) {
        people_.push_back({name, age});
    }

    std::string next() {
        if (people_.empty()) {
            return "";
        }
        auto it = std::ranges::min_element(people_, rule_);
        std::string name = it->name;
        people_.erase(it);
        return name;
    }

private:
    Rule rule_;
    std::vector<Person> people_;
};`,
      main: cpp`Queue children_first([](const Person& a, const Person& b) { return a.age < 12 && b.age >= 12; });
for (auto [name, age] : std::vector<Person>{{"Ann", 40}, {"Ben", 9}, {"Kim", 7}}) {
    children_first.add(name, age);
}
std::cout << children_first.next() << " " << children_first.next() << " " << children_first.next() << "\n";`,
      hint: '`std::ranges::min_element(people_, rule_)` returns the place of the first one that nobody comes before. Or search yourself: a person is better if `rule_(p, best)`.',
      shows: 'Ben Kim Ann',
      tests: [after('Queue q([](const Person&, const Person&) { return false; })', 'q.add("a", 1); q.add("b", 2)', 'q.next() == "a" && q.next() == "b" && q.next() == ""')],
    }),
    fnTask('medium', 'A pipeline', {
      prompt: 'Write a class `Pipeline` with `then(step)`, which adds a function from text to text and returns the pipeline itself, so that calls can be chained, and `run(text)`, which sends a text through all steps.',
      headers: ['algorithm', 'functional', 'string', 'utility', 'vector'],
      above: 'using Step = std::function<std::string(const std::string&)>;',
      write: cpp`class Pipeline {
public:
    Pipeline& then(Step step) {
        steps_.push_back(std::move(step));
        return *this;
    }

    std::string run(std::string text) const {
        for (const Step& s : steps_) {
            text = s(text);
        }
        return text;
    }

private:
    std::vector<Step> steps_;
};`,
      main: cpp`Pipeline p;
p.then([](const std::string& s) { return s + "!"; })
 .then([](const std::string& s) { return std::string(s.rbegin(), s.rend()); });
std::cout << p.run("abc") << "\n";`,
      hint: '`then` returns `Pipeline&`, and its last line is `return *this;`.',
      shows: '!cba',
      calls: [['Pipeline{}.run("x")', '"x"']],
    }),
    fnTask('hard', 'Heroes from parts', {
      prompt: 'Write `Hero` with a name, a `std::unique_ptr<Weapon>` and `std::unique_ptr<Armour>`, both of which may be empty. `attack(other)` takes away as many `health` points (100 at first) as the own weapon gives, or 1 without a weapon, minus the protection of the other\'s armour, but at least 1. `alive()` is true above 0. Write the parts as well: `Sword` (20), `Bow` (12), `Shield` (8).',
      headers: ['algorithm', 'memory', 'string', 'utility'],
      above: cpp`struct Weapon {
    virtual ~Weapon() = default;
    virtual int power() const = 0;
};

struct Armour {
    virtual ~Armour() = default;
    virtual int protection() const = 0;
};`,
      write: cpp`struct Sword : public Weapon {
    int power() const override { return 20; }
};

struct Bow : public Weapon {
    int power() const override { return 12; }
};

struct Shield : public Armour {
    int protection() const override { return 8; }
};

struct Hero {
    std::string name;
    std::unique_ptr<Weapon> weapon;
    std::unique_ptr<Armour> armour;
    int health = 100;

    void attack(Hero& other) const {
        int power = weapon ? weapon->power() : 1;
        int protection = other.armour ? other.armour->protection() : 0;
        other.health -= std::max(1, power - protection);
    }

    bool alive() const { return health > 0; }
};`,
      main: cpp`Hero ann = {"Ann", std::make_unique<Sword>(), nullptr};
Hero ben = {"Ben", std::make_unique<Bow>(), std::make_unique<Shield>()};
while (ann.alive() && ben.alive()) {
    ann.attack(ben);
    ben.attack(ann);
}
std::cout << ann.health << " " << ben.health << "\n";`,
      hint: 'The members in this order: `name`, `weapon`, `armour`, `health`. Check both pointers before you use them.',
      shows: '-8 -8',
      tests: [after('Hero a = {"a", nullptr, nullptr}, b = {"b", nullptr, std::make_unique<Shield>()}', 'a.attack(b)', 'b.health == 99 && b.alive()')],
    }),
    fnTask('hard', 'The clock rings', {
      prompt: 'Write a class `Timer` with `after(seconds, action)`, which remembers an action (`std::function<void()>`), and `pass(seconds)`, which lets time go by: all actions whose time has come are called once, in the order of their times. For equal times, the one that was added first comes first. An action may add new ones itself, whose time counts from the moment at which the action was due.',
      headers: ['functional', 'map', 'utility'],
      write: cpp`class Timer {
public:
    void after(int seconds, std::function<void()> action) {
        actions_.insert({now_ + seconds, std::move(action)});
    }

    void pass(int seconds) {
        int end = now_ + seconds;
        while (!actions_.empty() && actions_.begin()->first <= end) {
            now_ = actions_.begin()->first;
            auto action = std::move(actions_.begin()->second);
            actions_.erase(actions_.begin());
            action();
        }
        now_ = end;
    }

private:
    int now_ = 0;
    std::multimap<int, std::function<void()>> actions_;
};`,
      main: cpp`Timer t;
t.after(10, []() { std::cout << "ten "; });
t.after(3, [&t]() {
    std::cout << "three ";
    t.after(4, []() { std::cout << "seven "; });
});
t.pass(2);
std::cout << "| ";
t.pass(6);
std::cout << "| ";
t.pass(100);
std::cout << "\n";`,
      hint: 'A `std::multimap<int, std::function<void()>>` is a map that may have a key several times, and stays sorted by time. Take the first one out **before** you call it, since it may change the map.',
      shows: '| three seven | ten',
      tests: [after('Timer t; std::string s', 't.after(1, [&s]() { s += "a"; }); t.after(1, [&s]() { s += "b"; }); t.pass(1); t.pass(9)', 's == "ab"')],
    }),
    fnTask('expert', 'Dressed one over the other', {
      prompt: 'A `Drink` has a price and a description. An `Extra` is a drink too, and wraps another one that it owns. Write `Coffee` (2, `coffee`), and the extras `Milk` (0.5, `coffee + milk`) and `Syrup` with a flavour (0.75, `coffee + vanilla`). Extras can be put around extras. This is called the **decorator** pattern.',
      headers: ['memory', 'string', 'utility'],
      above: cpp`struct Drink {
    virtual ~Drink() = default;
    virtual double price() const = 0;
    virtual std::string name() const = 0;
};`,
      write: cpp`struct Coffee : public Drink {
    double price() const override { return 2; }
    std::string name() const override { return "coffee"; }
};

class Extra : public Drink {
public:
    Extra(std::unique_ptr<Drink> inner, double price, const std::string& name)
        : inner_(std::move(inner)), price_(price), name_(name) {}

    double price() const override { return inner_->price() + price_; }
    std::string name() const override { return inner_->name() + " + " + name_; }

private:
    std::unique_ptr<Drink> inner_;
    double price_;
    std::string name_;
};

struct Milk : public Extra {
    explicit Milk(std::unique_ptr<Drink> inner) : Extra(std::move(inner), 0.5, "milk") {}
};

struct Syrup : public Extra {
    Syrup(std::unique_ptr<Drink> inner, const std::string& flavour) : Extra(std::move(inner), 0.75, flavour) {}
};`,
      main: cpp`std::unique_ptr<Drink> d = std::make_unique<Coffee>();
d = std::make_unique<Milk>(std::move(d));
d = std::make_unique<Syrup>(std::move(d), "vanilla");
std::cout << d->name() << ": " << d->price() << "\n";`,
      hint: 'An extra asks the drink inside, and adds its own: `inner_->price() + 0.5`.',
      shows: 'coffee + milk + vanilla: 3.25',
      calls: [['Milk(std::make_unique<Milk>(std::make_unique<Coffee>())).price()', 3]],
    }),
    fnTask('expert', 'Remember instead of calculating', {
      prompt: 'The interface `Dictionary` has `std::string look_up(word)`. Write `Cached`, which is a `Dictionary` too, and keeps another one by reference. It asks that one only for words it hasn\'t seen yet. `hits()` returns how often it knew the answer itself. Whoever uses a dictionary doesn\'t notice the difference. This is called a **proxy**.',
      headers: ['map', 'string'],
      above: cpp`class Dictionary {
public:
    virtual ~Dictionary() = default;
    virtual std::string look_up(const std::string& word) = 0;
};

class Slow : public Dictionary {
public:
    int asked = 0;

    std::string look_up(const std::string& word) override {
        asked++;
        return word + " in Spanish";
    }
};`,
      write: cpp`class Cached : public Dictionary {
public:
    explicit Cached(Dictionary& source) : source_(source) {}

    std::string look_up(const std::string& word) override {
        auto it = known_.find(word);
        if (it != known_.end()) {
            hits_++;
            return it->second;
        }
        return known_[word] = source_.look_up(word);
    }

    int hits() const { return hits_; }

private:
    Dictionary& source_;
    std::map<std::string, std::string> known_;
    int hits_ = 0;
};`,
      main: cpp`Slow slow;
Cached cached(slow);
Dictionary& d = cached;
d.look_up("dog");
d.look_up("cat");
std::cout << d.look_up("dog") << ", asked " << slow.asked << ", hits " << cached.hits() << "\n";`,
      hint: 'A `std::map` from the word to its answer, and a `Dictionary&` as a member.',
      shows: 'dog in Spanish, asked 2, hits 1',
      tests: [after('Slow s; Cached a(s), b(a)', 'b.look_up("x"); b.look_up("x")', 's.asked == 1 && a.hits() == 0 && b.hits() == 1')],
    }),
  ],
  questions: [
    mc('What does "composition" mean?', ['Putting something together from parts that are members', 'Deriving from many classes', 'Writing music', 'Copying objects'], 0, 'A robot **has** a way to move.'),
    mc('What can a changeable part do that a derived class can\'t?', ['Be exchanged while the program runs', 'Have members', 'Have functions', 'Be private'], 0, 'An object can\'t change its class.'),
    mc('What does a `std::function<int(int)>` hold?', ['Any function that takes an int and returns one', 'Only lambdas', 'A number', 'A class'], 0, 'Or nothing at all.', fnGives('6', '', 'std::function<int(int)> f = [](int n) { return n + 1; };\nstd::cout << f(5);', F)),
    mc('How do you ask whether a `std::function` f is empty?', ['if (f)', 'if (f())', 'if (f == 0.0)', 'f.size()'], 0, 'Calling an empty one is a mistake.'),
    mc('When should you derive?', ['If it is a kind of the other, and is used in its place', 'Always', 'To save typing', 'If it has the other as a part'], 0, 'Otherwise, make it a member.'),
    mc('What does a decorator do?', ['It wraps an object of the same interface and adds something', 'It paints the window', 'It deletes members', 'It sorts a list'], 0, 'Like milk in the coffee.'),
    mc('What is a proxy good for?', ['It stands in for another object, and may, for example, remember answers', 'It copies classes', 'It makes functions virtual', 'It replaces main'], 0, 'The user doesn\'t notice the difference.'),
    mc('Four ways to move, five tools. How many small classes do you need with composition?', ['9', '20', '4', '1'], 0, '4 + 5. With a class for each mixture, it would be 4 · 5 = 20.'),
    qShort('Which type of `std::` can hold any function that fits, also a lambda? Write it without `std::`.', 'function', '`std::function<void()>`'),
  ],
})
