// Memory and smart pointers: How long things live. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const LOUD = cpp`struct Loud {
    std::string name;

    explicit Loud(const std::string& n) : name(n) {
        std::cout << "hello " << name << "\n";
    }

    ~Loud() {
        std::cout << "bye " << name << "\n";
    }
};`
export default makeTopic({
  id: 'lifetimes',
  title: 'How long things live',
  paragraphs: [
    'A variable lives from the line where it is made to the closing bracket `}` of its block. In C++ an object can notice its end: a **destructor** is a function that runs by itself at that moment. It is named like the class, with a `~` in front.',
    fnExample(LOUD, cpp`Loud a("Ann");
{
    Loud b("Ben");
    std::cout << "inside\n";
}
std::cout << "outside\n";`, ['string']),
    'If several objects end at the same time, they go **in the opposite order**: what was made last goes first.',
    'This is one of the best ideas of C++. Whoever takes something, gives it back in the destructor: a file is closed, a door is locked, memory is returned. Nobody can forget it, not even with an early `return`.',
    'Strings and vectors do just that. Their characters and elements lie in a larger part of the memory, the **heap**, and their destructors give it back.',
    'The other side of it: a pointer or a reference to something that has ended is worthless. It is called **dangling**. This is the most common trap:',
    fnExample(cpp`std::string make_name() {
    std::string name = "Ann";
    return name;
}`, cpp`std::cout << make_name() << "\n";`, ['string']),
    'It is right like this. With `std::string&` as the return type, it would be a reference to a variable that has just ended. So return **values**, and not addresses of your own variables.',
  ],
  sandboxCode: fnProgram(LOUD, cpp`Loud first("one");
Loud second("two");
for (int i = 0; i < 2; i++) {
    Loud inner("inner " + std::to_string(i));
}
std::cout << "end\n";`, ['string']),
  sandboxSnippets: [
    snippet('In a vector', fnProgram(cpp`struct Counted {
    static inline int alive = 0;

    Counted() { alive++; }
    Counted(const Counted&) { alive++; }
    ~Counted() { alive--; }
};`, cpp`std::vector<Counted> v(5);
std::cout << Counted::alive << "\n";
v.pop_back();
std::cout << Counted::alive << "\n";
v.clear();
std::cout << Counted::alive << "\n";`, ['vector'])),
    snippet('Too late', fnProgram('', cpp`// Shows an error: n has ended, and p still points there.
int* p = nullptr;
{
    int n = 5;
    p = &n;
}
std::cout << *p << "\n";`)),
  ],
  readMore: CPPREF('language/destructor', 'cppreference: destructors'),
  challenges: [
    fnTask('easy', 'Say goodbye', {
      prompt: 'Add a destructor to `Guest` that shows `bye Ann` with the name of the guest.',
      headers: ['string'],
      starter: fnProgram(cpp`struct Guest {
    std::string name;

    // Your destructor here
};`, cpp`Guest ann = {"Ann"};
std::cout << "party\n";`, ['string']),
      answer: fnProgram(cpp`struct Guest {
    std::string name;

    ~Guest() {
        std::cout << "bye " << name << "\n";
    }
};`, cpp`Guest ann = {"Ann"};
std::cout << "party\n";`, ['string']),
      hint: '`~Guest() { ... }`, without a type and without parameters.',
      shows: 'party\nbye Ann',
      again: { swap: [['"Ann"', '"Kim"']], shows: 'party\nbye Kim' },
    }),
    fnTask('easy', 'Sooner, please', {
      prompt: '`Light` goes off only at the end of the program. Put a block with `{ }` around two of the lines in `main`, so that it goes off before `goodnight`.',
      starter: fnProgram(cpp`struct Light {
    Light() { std::cout << "on\n"; }
    ~Light() { std::cout << "off\n"; }
};`, cpp`Light lamp;
std::cout << "reading\n";
std::cout << "goodnight\n";`),
      answer: fnProgram(cpp`struct Light {
    Light() { std::cout << "on\n"; }
    ~Light() { std::cout << "off\n"; }
};`, cpp`{
    Light lamp;
    std::cout << "reading\n";
}
std::cout << "goodnight\n";`),
      hint: 'The lamp lives to the closing bracket of its block.',
      shows: 'on\nreading\noff\ngoodnight',
      typedOk: true,
    }),
    fnTask('easy', 'Gone too early', {
      prompt: '`longest` returns a reference to its own variable, which has ended by then. Repair it, so that it returns a value.',
      headers: ['string', 'vector'],
      starter: fnProgram(cpp`std::string& longest(const std::vector<std::string>& words) {
    std::string best;
    for (const std::string& w : words) {
        if (w.size() > best.size()) {
            best = w;
        }
    }
    return best;
}`, cpp`std::cout << longest({"tea", "coffee", "milk"}) << "\n";`, ['string', 'vector']),
      answer: fnProgram(cpp`std::string longest(const std::vector<std::string>& words) {
    std::string best;
    for (const std::string& w : words) {
        if (w.size() > best.size()) {
            best = w;
        }
    }
    return best;
}`, cpp`std::cout << longest({"tea", "coffee", "milk"}) << "\n";`, ['string', 'vector']),
      hint: 'Take away the `&` in the type of the answer.',
      shows: 'coffee',
      again: { swap: [['"tea"', '"lemonade"']], shows: 'lemonade' },
    }),
    fnTask('medium', 'How many are alive?', {
      prompt: 'A `static inline` member exists only once, for the whole class. Write a struct `Bird` that counts in `Bird::alive` how many birds there are. A copy is a new bird as well, so there is a second constructor: `Bird(const Bird&)`.',
      headers: ['vector'],
      write: cpp`struct Bird {
    static inline int alive = 0;

    Bird() { alive++; }
    Bird(const Bird&) { alive++; }
    ~Bird() { alive--; }
};`,
      main: cpp`Bird a;
{
    Bird b = a;
    std::cout << Bird::alive << " ";
}
std::vector<Bird> swarm(10);
std::cout << Bird::alive << " ";
swarm.clear();
std::cout << Bird::alive << "\n";`,
      hint: 'Both constructors do `alive++`, and the destructor `alive--`.',
      shows: '2 11 1',
      tests: [after('int before = Bird::alive', '{ Bird x; Bird y = x; }', 'Bird::alive == before')],
    }),
    fnTask('medium', 'Put it back afterwards', {
      prompt: 'Write a class `Restore`. Its constructor gets an `int&` and remembers the value. Its destructor writes that value back. So a change holds only for the block. It keeps the variable as a reference member: `int& target_;`.',
      write: cpp`class Restore {
public:
    explicit Restore(int& target) : target_(target), old_(target) {}

    ~Restore() {
        target_ = old_;
    }

private:
    int& target_;
    int old_;
};`,
      main: cpp`int volume = 5;
{
    Restore r(volume);
    volume = 11;
    std::cout << volume << "\n";
}
std::cout << volume << "\n";`,
      hint: 'A reference member must be set in the list after the colon: `: target_(target), old_(target)`.',
      shows: '11\n5',
      again: { swap: [['volume = 5', 'volume = 3']], shows: '11\n3' },
    }),
    fnTask('medium', 'Tags that close themselves', {
      prompt: 'Write a class `Tag`. Its constructor gets a name and shows `<b>`, its destructor shows `</b>`, both without a new line. Because the last one ends first, everything is closed in the right order.',
      headers: ['string'],
      write: cpp`class Tag {
public:
    explicit Tag(const std::string& name) : name_(name) {
        std::cout << "<" << name_ << ">";
    }

    ~Tag() {
        std::cout << "</" << name_ << ">";
    }

private:
    std::string name_;
};`,
      main: cpp`{
    Tag page("p");
    std::cout << "Hello ";
    {
        Tag bold("b");
        std::cout << "you";
    }
}
std::cout << "\n";`,
      hint: 'Keep the name in a private member, so that the destructor still knows it.',
      shows: '<p>Hello <b>you</b></p>',
      again: { swap: [['"b"', '"i"']], shows: '<p>Hello <i>you</i></p>' },
    }),
    fnTask('hard', 'In and out', {
      prompt: 'Write a class `Trace` that helps to follow a program. Its constructor shows `> name`, its destructor `< name`, each on a line of its own. In front stand two spaces for every `Trace` that is alive already. A static member counts them.',
      headers: ['string'],
      starter: fnProgram(cpp`// Write the class here

int factorial(int n) {
    Trace t("factorial " + std::to_string(n));
    return n < 2 ? 1 : n * factorial(n - 1);
}`, cpp`std::cout << factorial(2) << "\n";`, ['string']),
      answer: fnProgram(cpp`class Trace {
public:
    explicit Trace(const std::string& name) : name_(name) {
        std::cout << std::string(2 * depth_, ' ') << "> " << name_ << "\n";
        depth_++;
    }

    ~Trace() {
        depth_--;
        std::cout << std::string(2 * depth_, ' ') << "< " << name_ << "\n";
    }

private:
    static inline int depth_ = 0;
    std::string name_;
};

int factorial(int n) {
    Trace t("factorial " + std::to_string(n));
    return n < 2 ? 1 : n * factorial(n - 1);
}`, cpp`std::cout << factorial(2) << "\n";`, ['string']),
      hint: '`static inline int depth_ = 0;`. The constructor shows first and then counts up. The destructor counts down first. `std::string(4, \' \')` is a text of four spaces.',
      shows: '> factorial 2\n  > factorial 1\n  < factorial 1\n< factorial 2\n2',
      again: { swap: [['factorial(2) <<', 'factorial(1) <<']], shows: '> factorial 1\n< factorial 1\n1' },
    }),
    fnTask('hard', 'No copies, please', {
      prompt: 'Write a class `Seat` for a cinema with a static vector `free` of 3 `bool`. The constructor gets a number (0 to 2) and takes that seat, the destructor gives it back. A copy would give the same seat back twice, so forbid copying: `Seat(const Seat&) = delete;` and `Seat& operator=(const Seat&) = delete;`.',
      headers: ['type_traits', 'vector'],
      write: cpp`class Seat {
public:
    static inline std::vector<bool> free = {true, true, true};

    explicit Seat(int number) : number_(number) {
        free[number_] = false;
    }

    ~Seat() {
        free[number_] = true;
    }

    Seat(const Seat&) = delete;
    Seat& operator=(const Seat&) = delete;

private:
    int number_;
};`,
      main: cpp`{
    Seat mine(1);
    std::cout << std::boolalpha << Seat::free[0] << " " << Seat::free[1] << "\n";
}
std::cout << Seat::free[1] << "\n";`,
      hint: '`static inline std::vector<bool> free = {true, true, true};`. The two lines with `= delete` go into the public part.',
      shows: 'true false\ntrue',
      calls: [['std::is_copy_constructible_v<Seat>', false], ['std::is_copy_assignable_v<Seat>', false]],
    }),
    fnTask('expert', 'Do it at the end', {
      prompt: 'Write a class `AtEnd` that gets a function without parameters, and calls it in its destructor. With `cancel()`, it is not called. The type for any such function is `std::function<void()>`. Forbid copying.',
      headers: ['functional', 'type_traits'],
      write: cpp`class AtEnd {
public:
    explicit AtEnd(const std::function<void()>& action) : action_(action) {}

    ~AtEnd() {
        if (active_) {
            action_();
        }
    }

    AtEnd(const AtEnd&) = delete;
    AtEnd& operator=(const AtEnd&) = delete;

    void cancel() {
        active_ = false;
    }

private:
    std::function<void()> action_;
    bool active_ = true;
};`,
      main: cpp`{
    AtEnd a([]() { std::cout << "lock the door\n"; });
    AtEnd b([]() { std::cout << "never\n"; });
    b.cancel();
    std::cout << "working\n";
}
std::cout << "home\n";`,
      hint: 'Keep the function in a member and call it in the destructor: `action_();`. A `bool` remembers whether it was cancelled.',
      shows: 'working\nlock the door\nhome',
      calls: [['std::is_copy_constructible_v<AtEnd>', false]],
      tests: [after('int n = 0', '{ AtEnd a([&n]() { n = 5; }); }', 'n == 5')],
    }),
    fnTask('expert', 'Who told whom?', {
      prompt: 'Two objects that know each other must say goodbye. Write a class `Listener`, which gets a `Radio&` and signs on in its constructor, and signs off in its destructor. `Radio` has `send(text)`, which gives the text to all listeners that are alive. `Radio` is ready. A listener shows `Ann hears hi`. Forbid copying the listener.',
      headers: ['algorithm', 'string', 'vector'],
      above: cpp`class Listener;

class Radio {
public:
    void sign_on(Listener* l) { listeners_.push_back(l); }
    void sign_off(Listener* l) { std::erase(listeners_, l); }
    void send(const std::string& text) const;

private:
    std::vector<Listener*> listeners_;
};`,
      write: cpp`class Listener {
public:
    Listener(Radio& radio, const std::string& name) : radio_(radio), name_(name) {
        radio_.sign_on(this);
    }

    ~Listener() {
        radio_.sign_off(this);
    }

    Listener(const Listener&) = delete;
    Listener& operator=(const Listener&) = delete;

    void hear(const std::string& text) const {
        std::cout << name_ << " hears " << text << "\n";
    }

private:
    Radio& radio_;
    std::string name_;
};

void Radio::send(const std::string& text) const {
    for (const Listener* l : listeners_) {
        l->hear(text);
    }
}`,
      main: cpp`Radio radio;
Listener ann(radio, "Ann");
{
    Listener ben(radio, "Ben");
    radio.send("hi");
}
radio.send("news");`,
      hint: 'The constructor calls `radio_.sign_on(this);`, the destructor `radio_.sign_off(this);`. `Radio::send` goes through the pointers and calls a function `hear`. Write `send` after the class, because only then the compiler knows `Listener`.',
      shows: 'Ann hears hi\nBen hears hi\nAnn hears news',
      tests: [['Listeners can\'t be copied', isTrue('!std::is_copy_constructible_v<Listener>')]],
    }),
  ],
  questions: [
    mc('When does the destructor of a local variable run?', ['At the closing bracket of its block', 'When you call it', 'Only at the end of the program', 'Never'], 0, 'By itself, on every way out.'),
    mc('What is the destructor of `Box` called?', ['~Box', 'Box', 'delete_Box', '!Box'], 0, 'It has no parameters and no type.'),
    mc('What does this show?\n```\nLoud a("1");\nLoud b("2");\n```', ['hello 1, hello 2, bye 2, bye 1', 'hello 1, hello 2, bye 1, bye 2', 'hello 1, bye 1, hello 2, bye 2', 'hello 2, hello 1'], 0, 'What was made last goes first.', fnGives('hello 1\nhello 2\nbye 2\nbye 1', LOUD, 'Loud a("1");\nLoud b("2");', ['string'])),
    mc('What is good about giving things back in the destructor?', ['Nobody can forget it, even with an early return', 'It is faster', 'It saves variables', 'It works only once'], 0, 'Strings and vectors do it too.'),
    mc('What is a dangling pointer?', ['One that points to something that has ended', 'One that is nullptr', 'One that points to a vector', 'A very long one'], 0, 'Using it is a mistake.', fnFails('gone', '', 'int* p = nullptr;\n{ int n = 5; p = &n; }\nstd::cout << *p;')),
    mc('What is wrong with `int& f() { int n = 5; return n; }`?', ['n has ended when the caller uses it', 'Nothing', 'n must be const', 'A return is missing'], 0, 'Return the value: `int f()`.', fnFails('stack memory', 'int& f() { int n = 5; return n; }', 'std::cout << f();')),
    mc('What does `Seat(const Seat&) = delete;` do?', ['It forbids copying', 'It deletes a seat', 'It is the destructor', 'It makes a copy'], 0, 'The compiler then reports every attempt.', fnFails('deleted', 'struct S { S() {} S(const S&) = delete; };', 'S a;\nS b = a;')),
    mc('How often does a `static` member exist?', ['Once for the whole class', 'Once for each object', 'Never', 'Twice'], 0, 'You reach it by `Bird::alive`.'),
    qShort('Which sign stands before the name of a destructor?', '~', '`~Guest()`'),
  ],
})
