// Inheritance and polymorphism: Objects that work together. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnExample, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const OBS = cpp`struct Observer {
    virtual ~Observer() = default;
    virtual void changed(int value) = 0;
};

class Number {
public:
    void watch(Observer& o) { observers_.push_back(&o); }

    void set(int value) {
        value_ = value;
        for (Observer* o : observers_) {
            o->changed(value_);
        }
    }

private:
    int value_ = 0;
    std::vector<Observer*> observers_;
};`
export default makeTopic({
  id: 'working_together',
  title: 'Objects that work together',
  paragraphs: [
    'Some problems come up again and again, and good solutions for them have names. They are called **design patterns**. You know a few already: the composite (a group is a shape itself), the decorator (milk in the coffee), the visitor. Here come two more.',
    '**Observer.** When a number changes, a chart, a text and an alarm should notice. The number doesn\'t need to know any of them. It only keeps a list of `Observer`s and tells them all:',
    fnExample(`${OBS}\n\n${cpp`struct Alarm : public Observer {
    void changed(int value) override {
        if (value > 100) {
            std::cout << "too hot: " << value << "\n";
        }
    }
};`}`, cpp`Number temperature;
Alarm alarm;
temperature.watch(alarm);
temperature.set(80);
temperature.set(120);`, ['vector']),
    '**State.** A door is open, closed or locked, and the same button does something else each time. Instead of many `if`s, each state becomes a class of its own, and each function returns the **next** state. The door only hands on what it is asked.',
    'An `enum class` with a `switch` is often enough. State classes pay off when every state has many functions or data of its own.',
    'Don\'t look for a place to use a pattern. Write simple code first. The names are useful for talking about it, and for recognising what others have built.',
  ],
  sandboxCode: fnProgram(cpp`struct State {
    virtual ~State() = default;
    virtual std::string name() const = 0;
    virtual std::unique_ptr<State> press() const = 0;
};

struct Off : public State {
    std::string name() const override { return "off"; }
    std::unique_ptr<State> press() const override;
};

struct On : public State {
    std::string name() const override { return "on"; }
    std::unique_ptr<State> press() const override { return std::make_unique<Off>(); }
};

std::unique_ptr<State> Off::press() const { return std::make_unique<On>(); }`, cpp`std::unique_ptr<State> lamp = std::make_unique<Off>();
for (int i = 0; i < 3; i++) {
    lamp = lamp->press();
    std::cout << lamp->name() << "\n";
}`, ['memory', 'string']),
  sandboxSnippets: [
    snippet('Observers as functions', fnProgram(cpp`class Number {
public:
    void watch(std::function<void(int)> f) { watchers_.push_back(f); }

    void set(int value) {
        for (const auto& f : watchers_) {
            f(value);
        }
    }

private:
    std::vector<std::function<void(int)>> watchers_;
};`, cpp`Number n;
int largest = 0;
n.watch([](int v) { std::cout << "now " << v << "\n"; });
n.watch([&largest](int v) { largest = std::max(largest, v); });
n.set(5);
n.set(3);
std::cout << "largest " << largest << "\n";`, ['algorithm', 'functional', 'vector'])),
  ],
  readMore: { label: 'C++ Core Guidelines: class hierarchies', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-class', source: 'isocpp.github.io' },
  challenges: [
    fnTask('easy', 'Somebody who watches', {
      prompt: 'Write `Sum`, an `Observer` that adds up all values it hears of, in a public member `total`.',
      headers: ['vector'],
      above: OBS,
      write: cpp`struct Sum : public Observer {
    int total = 0;
    void changed(int value) override { total += value; }
};`,
      main: cpp`Number n;
Sum sum;
n.watch(sum);
n.set(5);
n.set(7);
std::cout << sum.total << "\n";`,
      hint: 'One member, and `void changed(int value) override`.',
      shows: '12',
      again: { swap: [['n.set(7)', 'n.set(-5)']], shows: '0' },
    }),
    fnTask('easy', 'Draw a bar', {
      prompt: 'Write `Bar`, an `Observer` that shows as many `#` as the value, in a line of its own. For 0 or less, the line is empty.',
      headers: ['vector'],
      above: OBS,
      write: cpp`struct Bar : public Observer {
    void changed(int value) override {
        for (int i = 0; i < value; i++) {
            std::cout << "#";
        }
        std::cout << "\n";
    }
};`,
      main: cpp`Number n;
Bar a, b;
n.watch(a);
n.set(3);
n.watch(b);
n.set(1);`,
      hint: 'A loop in `changed`. Two watchers both draw.',
      shows: '###\n#\n#',
      again: { swap: [['n.set(3)', 'n.set(5)']], shows: '#####\n#\n#' },
    }),
    fnTask('easy', 'A traffic light', {
      prompt: 'Here an `enum class` is enough. Write `next`, which returns the next colour: red, green, yellow, and red again.',
      headers: [],
      above: 'enum class Light { red, green, yellow };',
      write: cpp`Light next(Light l) {
    switch (l) {
        case Light::red: return Light::green;
        case Light::green: return Light::yellow;
        default: return Light::red;
    }
}`,
      main: cpp`Light l = Light::red;
int reds = 0;
for (int i = 0; i < 9; i++) {
    l = next(l);
    if (l == Light::red) {
        reds++;
    }
}
std::cout << reds << "\n";`,
      hint: 'A `switch` with a `return` for each colour.',
      shows: '3',
      calls: [['next(Light::green) == Light::yellow', true], ['next(Light::yellow) == Light::red', true]],
    }),
    fnTask('medium', 'Only if it really changed', {
      prompt: 'Write a class `Setting` with `watch(f)` for a `std::function<void(const std::string&)>`, with `set(text)` and `get()`. The watchers are only called if the new text is different from the old one. And they already see the new one with `get()`.',
      headers: ['functional', 'string', 'utility', 'vector'],
      write: cpp`class Setting {
public:
    void watch(std::function<void(const std::string&)> f) {
        watchers_.push_back(std::move(f));
    }

    void set(const std::string& text) {
        if (text == text_) {
            return;
        }
        text_ = text;
        for (const auto& f : watchers_) {
            f(text_);
        }
    }

    const std::string& get() const { return text_; }

private:
    std::string text_;
    std::vector<std::function<void(const std::string&)>> watchers_;
};`,
      main: cpp`Setting colour;
colour.watch([](const std::string& s) { std::cout << "now " << s << "\n"; });
colour.set("blue");
colour.set("blue");
colour.set("red");`,
      hint: 'First compare, then store, then tell the watchers.',
      shows: 'now blue\nnow red',
      tests: [after('Setting s; std::string seen', 's.watch([&](const std::string&) { seen = s.get(); }); s.set("x")', 'seen == "x"')],
    }),
    fnTask('medium', 'A door with a lock', {
      prompt: 'Write a class `Door` with an `enum class` inside. At first it is closed. `open()`, `close()`, `lock()` and `unlock()` return whether that was possible: only a closed door that isn\'t locked can be opened or locked, only an open one closed, only a locked one unlocked. `state()` returns `open`, `closed` or `locked`.',
      headers: ['string'],
      write: cpp`class Door {
public:
    bool open() { return change(State::closed, State::open); }
    bool close() { return change(State::open, State::closed); }
    bool lock() { return change(State::closed, State::locked); }
    bool unlock() { return change(State::locked, State::closed); }

    std::string state() const {
        switch (state_) {
            case State::open: return "open";
            case State::closed: return "closed";
            default: return "locked";
        }
    }

private:
    enum class State { open, closed, locked };

    bool change(State from, State to) {
        if (state_ != from) {
            return false;
        }
        state_ = to;
        return true;
    }

    State state_ = State::closed;
};`,
      main: cpp`Door d;
std::cout << std::boolalpha << d.lock() << " " << d.open() << " " << d.state() << " " << d.unlock() << " " << d.open() << " " << d.state() << "\n";`,
      hint: 'A private helper `change(from, to)` makes all four functions a single line.',
      shows: 'true false locked true true open',
      tests: [after('Door d', 'd.open()', '!d.lock() && !d.open() && d.close() && !d.close() && d.state() == "closed"')],
    }),
    fnTask('medium', 'The mediator', {
      prompt: 'In a chat, nobody writes to each other directly, but everything goes through the room. Write `Room` with `join(user)`, which remembers a `User&`, and `say(from, text)`, which gives the text to everybody but the sender. `User` has a name and an inbox.',
      headers: ['string', 'vector'],
      above: cpp`struct User {
    std::string name;
    std::vector<std::string> inbox;
};`,
      write: cpp`class Room {
public:
    void join(User& user) { users_.push_back(&user); }

    void say(const User& from, const std::string& text) {
        for (User* u : users_) {
            if (u != &from) {
                u->inbox.push_back(from.name + ": " + text);
            }
        }
    }

private:
    std::vector<User*> users_;
};`,
      main: cpp`User ann = {"Ann", {}}, ben = {"Ben", {}}, kim = {"Kim", {}};
Room room;
room.join(ann);
room.join(ben);
room.join(kim);
room.say(ann, "hi");
room.say(ben, "hello");
std::cout << ann.inbox.size() << ben.inbox.size() << kim.inbox.size() << " " << kim.inbox[1] << "\n";`,
      hint: 'The messages in the inbox look like `Ann: hi`. Compare the addresses to find the sender: `u != &from`.',
      shows: '112 Ben: hello',
      tests: [after('User a = {"x", {}}, b = {"x", {}}; Room r; r.join(a); r.join(b)', 'r.say(a, "q")', 'a.inbox.empty() && b.inbox.size() == 1')],
    }),
    fnTask('hard', 'States as classes', {
      prompt: 'Write the states of a music player as classes. `Stopped`: `play()` leads to `Playing`. `Playing`: `play()` leads to `Paused`, and `stop()` to `Stopped`. `Paused`: `play()` leads to `Playing`, and `stop()` to `Stopped`. If `stop()` or `play()` changes nothing, they return `nullptr`, as the base does. Then write `press`, which gets the current state and a text of `p` (play) and `s` (stop), and returns the name of the last state.',
      headers: ['memory', 'string'],
      above: cpp`struct State {
    virtual ~State() = default;
    virtual std::string name() const = 0;
    virtual std::unique_ptr<State> play() const { return nullptr; }
    virtual std::unique_ptr<State> stop() const { return nullptr; }
};`,
      write: cpp`struct Stopped : public State {
    std::string name() const override { return "stopped"; }
    std::unique_ptr<State> play() const override;
};

struct Playing : public State {
    std::string name() const override { return "playing"; }
    std::unique_ptr<State> play() const override;
    std::unique_ptr<State> stop() const override { return std::make_unique<Stopped>(); }
};

struct Paused : public State {
    std::string name() const override { return "paused"; }
    std::unique_ptr<State> play() const override { return std::make_unique<Playing>(); }
    std::unique_ptr<State> stop() const override { return std::make_unique<Stopped>(); }
};

std::unique_ptr<State> Stopped::play() const { return std::make_unique<Playing>(); }
std::unique_ptr<State> Playing::play() const { return std::make_unique<Paused>(); }

std::string press(std::unique_ptr<State> state, const std::string& buttons) {
    for (char b : buttons) {
        auto next = b == 'p' ? state->play() : state->stop();
        if (next) {
            state = std::move(next);
        }
    }
    return state->name();
}`,
      main: cpp`std::cout << press(std::make_unique<Stopped>(), "p") << " " << press(std::make_unique<Stopped>(), "pp") << " "
          << press(std::make_unique<Stopped>(), "ppps") << "\n";`,
      hint: 'A class can only make objects of classes that stand above it. So promise `play()` in `Stopped`, and write its body below all classes: `std::unique_ptr<State> Stopped::play() const { ... }`.',
      shows: 'playing paused stopped',
      calls: [['press(std::make_unique<Stopped>(), "ss")', '"stopped"'], ['press(std::make_unique<Paused>(), "p")', '"playing"'], ['press(std::make_unique<Paused>(), "")', '"paused"']],
    }),
    fnTask('hard', 'Do I know this one?', {
      prompt: 'Write a chain of responsibility: every `Handler` answers a question, or hands it on to the next one. `Handler` has `then(next)`, which appends the next handler (`Handler&`) and returns it, and `ask(question)`, which returns the first answer that isn\'t empty, or `I don\'t know`. Each derived class only writes `answer(question)`, which returns an empty text if it doesn\'t know. Write `Greeter` (answers `hello` to `hi`) and `Adder`, which answers `2+3` with `5` (two numbers of one digit).',
      headers: ['cctype', 'string'],
      write: cpp`class Handler {
public:
    virtual ~Handler() = default;

    Handler& then(Handler& next) {
        next_ = &next;
        return next;
    }

    std::string ask(const std::string& question) const {
        std::string a = answer(question);
        if (!a.empty()) {
            return a;
        }
        return next_ ? next_->ask(question) : "I don't know";
    }

protected:
    virtual std::string answer(const std::string& question) const = 0;

private:
    const Handler* next_ = nullptr;
};

class Greeter : public Handler {
protected:
    std::string answer(const std::string& question) const override {
        return question == "hi" ? "hello" : "";
    }
};

class Adder : public Handler {
protected:
    std::string answer(const std::string& q) const override {
        if (q.size() == 3 && std::isdigit(q[0]) && q[1] == '+' && std::isdigit(q[2])) {
            return std::to_string(q[0] - '0' + q[2] - '0');
        }
        return "";
    }
};`,
      main: cpp`Greeter greeter;
Adder adder;
greeter.then(adder);
std::cout << greeter.ask("hi") << ", " << greeter.ask("2+3") << ", " << greeter.ask("why?") << "\n";`,
      hint: 'The base does the handing on: ask yourself first, then `next_->ask(question)`, if there is a next one.',
      shows: 'hello, 5, I don\'t know',
      calls: [['Adder().ask("9+9")', '"18"'], ['Adder().ask("hi")', '"I don\'t know"']],
    }),
    fnTask('expert', 'Take it off the list', {
      prompt: 'If a watcher ends, nobody may call it any more. Write a class `Signal` with `connect(f)` for a `std::function<void(int)>`, which returns a `Connection`. As long as the connection lives, the function is called by `send(n)`. When it ends, the function is taken off. A connection can be moved, but not copied, and it may live longer than the signal. The idea: the connection owns the function by a `std::shared_ptr`, and the signal only holds `std::weak_ptr`.',
      headers: ['functional', 'memory', 'type_traits', 'utility', 'vector'],
      write: cpp`class Signal;

class Connection {
public:
    Connection(Connection&&) = default;
    Connection& operator=(Connection&&) = default;
    Connection(const Connection&) = delete;
    Connection& operator=(const Connection&) = delete;

private:
    friend class Signal;
    explicit Connection(std::shared_ptr<std::function<void(int)>> f) : f_(std::move(f)) {}

    std::shared_ptr<std::function<void(int)>> f_;
};

class Signal {
public:
    Connection connect(std::function<void(int)> f) {
        auto shared = std::make_shared<std::function<void(int)>>(std::move(f));
        functions_.push_back(shared);
        return Connection(std::move(shared));
    }

    void send(int n) {
        std::erase_if(functions_, [](const auto& f) { return f.expired(); });
        for (const auto& weak : functions_) {
            if (auto f = weak.lock()) {
                (*f)(n);
            }
        }
    }

private:
    std::vector<std::weak_ptr<std::function<void(int)>>> functions_;
};`,
      main: cpp`Signal s;
auto a = s.connect([](int n) { std::cout << "a" << n << " "; });
{
    auto b = s.connect([](int n) { std::cout << "b" << n << " "; });
    s.send(1);
}
s.send(2);
std::cout << "\n";`,
      hint: '`Connection` has only one member, the `std::shared_ptr`. `friend class Signal;` lets the signal use its private constructor. `send` first removes the expired ones.',
      shows: 'a1 b1 a2',
      calls: [['std::is_copy_constructible_v<Connection>', false], ['std::is_move_constructible_v<Connection>', true]],
      tests: [after('int sum = 0; Signal s; auto a = s.connect([&sum](int n) { sum += n; })', 'auto b = std::move(a); s.send(5)', 'sum == 5')],
    }),
    fnTask('expert', 'A vending machine', {
      prompt: 'Read commands until the input ends. `coin 50` puts in money. `take tea` buys something, if there is enough money and some left: tea costs 120, water 80, and there are 2 of each. Show `tea`, or `not enough money`, or `sold out`, or `no such thing`, which are checked in the order no such thing, sold out, not enough money. `back` gives back the money that is in it: `back 30`, or `back 0`. After a purchase, the rest stays in the machine.',
      headers: ['map', 'string'],
      starter: fnProgram('// Write your classes here', '', ['map', 'string']),
      answer: fnProgram(cpp`class Machine {
public:
    void coin(int value) { money_ += value; }

    std::string take(const std::string& name) {
        auto it = goods_.find(name);
        if (it == goods_.end()) {
            return "no such thing";
        }
        auto& [price, left] = it->second;
        if (left == 0) {
            return "sold out";
        }
        if (money_ < price) {
            return "not enough money";
        }
        money_ -= price;
        left--;
        return name;
    }

    int back() {
        int rest = money_;
        money_ = 0;
        return rest;
    }

private:
    struct Item {
        int price = 0, left = 0;
    };

    std::map<std::string, Item> goods_ = {{"tea", {120, 2}}, {"water", {80, 2}}};
    int money_ = 0;
};`, cpp`Machine m;
std::string command, name;
while (std::cin >> command) {
    if (command == "coin") {
        int value = 0;
        std::cin >> value;
        m.coin(value);
    } else if (command == "take") {
        std::cin >> name;
        std::cout << m.take(name) << "\n";
    } else {
        std::cout << "back " << m.back() << "\n";
    }
}`, ['map', 'string']),
      hint: 'A class `Machine` with a map from the name to price and number. The only state it needs is the money. Not everything needs a pattern!',
      input: 'take tea coin 200 take tea back coin 500 take tea take tea take cake back\n',
      shows: 'not enough money\ntea\nback 80\ntea\nsold out\nno such thing\nback 380',
      again: { input: 'coin 50 coin 50 take water take water back back\n', shows: 'water\nnot enough money\nback 20\nback 0' },
    }),
  ],
  questions: [
    mc('What is a design pattern?', ['A good solution, with a name, for a problem that comes up often', 'A colour for programs', 'A class of the library', 'A rule of the compiler'], 0, 'The names help when you talk about programs.'),
    mc('What does an observer do?', ['It is told when something changes', 'It asks all the time', 'It changes the number', 'It deletes watchers'], 0, 'The number only knows that somebody is watching.'),
    mc('What does the number know about its observers?', ['Only that they are Observers', 'Their class', 'Their members', 'Everything'], 0, 'So new kinds can be added at any time.'),
    mc('In the state pattern, what does `press()` return?', ['The next state', 'The old state', 'A number', 'true'], 0, 'The lamp then simply takes it over.', fnGives('on', 'struct S { virtual ~S() = default; virtual std::string name() const = 0; };\nstruct On : public S { std::string name() const override { return "on"; } };\nstruct Off : public S { std::string name() const override { return "off"; } std::unique_ptr<S> press() const { return std::make_unique<On>(); } };', 'Off off;\nstd::cout << off.press()->name();', ['memory', 'string'])),
    mc('When is an `enum class` with a `switch` enough?', ['If the states have hardly any data or functions of their own', 'Never', 'If there are no states', 'Only for traffic lights'], 0, 'Start simple.'),
    mc('What must happen if an observer ends before the number?', ['It must be taken off the list', 'Nothing', 'The number must end too', 'It must be copied'], 0, 'Otherwise the number would use a dead object.'),
    mc('What does a mediator like the chat room save?', ['Everybody having to know everybody else', 'Memory', 'The names', 'The messages'], 0, 'All only know the room.'),
    mc('What should you do first?', ['Write simple code, and use a pattern if it really helps', 'Choose as many patterns as possible', 'Write all patterns down', 'Avoid functions'], 0, 'A pattern without a problem only makes things harder.'),
    qShort('What is the pattern called in which objects are told about a change?', 'observer', 'The others are watched.'),
  ],
})
