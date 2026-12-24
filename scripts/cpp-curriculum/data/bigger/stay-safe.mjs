// Templates, exceptions and bigger programs: Safe when something fails. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, cpp, fails, fnExample, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet, throws } from '../_builders.mjs'

const X = ['stdexcept', 'string']
const LAMP = cpp`struct Lamp {
    bool on = false;
};

class LightOn {
public:
    explicit LightOn(Lamp& lamp) : lamp_(lamp) { lamp_.on = true; }
    ~LightOn() { lamp_.on = false; }
    LightOn(const LightOn&) = delete;
    LightOn& operator=(const LightOn&) = delete;

private:
    Lamp& lamp_;
};`
export default makeTopic({
  id: 'stay_safe',
  title: 'Safe when something fails',
  paragraphs: [
    'An exception can fly out of almost any line. What was begun then stays half done: the lamp stays on, the memory is never given back, and one list already has the new entry, while the other doesn\'t. Two habits protect you.',
    '**First: let a destructor clean up.** When an exception leaves a block, all its objects end, just as at a normal end. So their destructors run in any case:',
    fnExample(LAMP, cpp`Lamp lamp;
try {
    LightOn light(lamp);
    std::cout << lamp.on << "\n";
    throw std::runtime_error("the bulb is hot");
} catch (const std::runtime_error&) {
    std::cout << lamp.on << "\n";
}`, ['stdexcept']),
    'This is why `std::vector`, `std::string` and `std::unique_ptr` never lose memory. A bare `new` with a `delete` at the end would: if something throws in between, the `delete` is skipped.',
    '**Second: first do everything that can fail, and only then change something.** Prepare the new state in a copy, and swap it in at the end. `std::swap` and moving don\'t fail. Then either everything has worked, or nothing has changed. This is called the **strong guarantee**.',
    '```cpp\nvoid add_all(std::vector<int>& numbers, const std::vector<std::string>& texts) {\n    std::vector<int> next = numbers;\n    for (const std::string& t : texts) {\n        next.push_back(std::stoi(t)); // may throw\n    }\n    std::swap(numbers, next); // can\'t fail\n}\n```',
    '`noexcept` behind a function promises that it never throws: `void swap(Bag& other) noexcept`. If it does all the same, the program ends at once. Destructors promise it by themselves, so never throw from one.',
  ],
  sandboxCode: fnProgram(cpp`struct Guard {
    std::string name;
    ~Guard() { std::cout << name << " cleaned up\n"; }
};

void work(bool fail) {
    Guard a{"first"};
    Guard b{"second"};
    if (fail) {
        throw std::runtime_error("oh");
    }
    std::cout << "worked\n";
}`, cpp`for (bool fail : {false, true}) {
    try {
        work(fail);
    } catch (const std::runtime_error& e) {
        std::cout << "caught: " << e.what() << "\n";
    }
}`, X),
  sandboxSnippets: [
    snippet('The delete is skipped', fnProgram(cpp`void work() {
    int* numbers = new int[100];
    throw std::runtime_error("oh");
    delete[] numbers;
}`, cpp`// Shows an error: the memory is never given back.
try {
    work();
} catch (const std::runtime_error&) {
    std::cout << "caught\n";
}`, ['stdexcept'])),
    snippet('A broken promise', fnProgram(cpp`void careful(const std::string& text) noexcept {
    std::cout << std::stoi(text) << "\n";
}`, cpp`// Shows an error: noexcept was a promise.
try {
    careful("5");
    careful("tea");
} catch (const std::exception&) {
    std::cout << "never reached\n";
}`, X)),
  ],
  readMore: { label: 'C++ Core Guidelines: error handling', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-errors', source: 'isocpp.github.io' },
  challenges: [
    fnTask('easy', 'Close the door', {
      prompt: 'Write a class `OpenDoor`, whose constructor takes a `Door&` and opens it, and whose destructor closes it. So the door is closed in any case, whatever happens. Forbid copying.',
      headers: ['stdexcept', 'type_traits'],
      above: cpp`struct Door {
    bool open = false;
};`,
      write: cpp`class OpenDoor {
public:
    explicit OpenDoor(Door& door) : door_(door) { door_.open = true; }
    ~OpenDoor() { door_.open = false; }
    OpenDoor(const OpenDoor&) = delete;
    OpenDoor& operator=(const OpenDoor&) = delete;

private:
    Door& door_;
};`,
      main: cpp`Door door;
try {
    OpenDoor o(door);
    std::cout << std::boolalpha << door.open << "\n";
    throw std::runtime_error("a gust of wind");
} catch (const std::runtime_error& e) {
    std::cout << e.what() << ", " << door.open << "\n";
}`,
      hint: 'Like `LightOn` in the lesson, with a reference as its member.',
      shows: 'true\na gust of wind, false',
      calls: [['std::is_copy_constructible_v<OpenDoor>', false]],
    }),
    fnTask('easy', 'No bare new', {
      prompt: '`average` loses its memory if a text isn\'t a number. Repair it: use a `std::vector<double>` instead of `new` and `delete`.',
      headers: [...X, 'vector'],
      starter: fnProgram(cpp`double average(const std::vector<std::string>& texts) {
    double* numbers = new double[texts.size()];
    double sum = 0;
    for (std::size_t i = 0; i < texts.size(); i++) {
        numbers[i] = std::stod(texts[i]);
        sum += numbers[i];
    }
    delete[] numbers;
    return sum / texts.size();
}`, cpp`std::cout << average({"1", "2.5", "4"}) << "\n";
try {
    average({"1", "tea"});
} catch (const std::invalid_argument&) {
    std::cout << "not a number\n";
}`, [...X, 'vector']),
      answer: fnProgram(cpp`double average(const std::vector<std::string>& texts) {
    std::vector<double> numbers(texts.size());
    double sum = 0;
    for (std::size_t i = 0; i < texts.size(); i++) {
        numbers[i] = std::stod(texts[i]);
        sum += numbers[i];
    }
    return sum / texts.size();
}`, cpp`std::cout << average({"1", "2.5", "4"}) << "\n";
try {
    average({"1", "tea"});
} catch (const std::invalid_argument&) {
    std::cout << "not a number\n";
}`, [...X, 'vector']),
      hint: '`std::vector<double> numbers(texts.size());`, and the `delete[]` goes away.',
      shows: '2.5\nnot a number',
      calls: [['average({"3"})', 3]],
      tests: [['Without new', avoids('new ')]],
    }),
    fnTask('easy', 'First check, then change', {
      prompt: '`transfer` takes the money away before it finds out that there is an unknown name. Repair it, so that nothing is changed if it throws. `at` throws a `std::out_of_range` if a name is missing.',
      headers: ['map', ...X],
      starter: fnProgram(cpp`using Accounts = std::map<std::string, int>;

void transfer(Accounts& a, const std::string& from, const std::string& to, int amount) {
    a.at(from) -= amount;
    a.at(to) += amount;
}`, cpp`Accounts a = {{"Ann", 50}, {"Ben", 10}};
transfer(a, "Ann", "Ben", 20);
try {
    transfer(a, "Ann", "Bne", 20);
} catch (const std::out_of_range&) {
    std::cout << "unknown name\n";
}
std::cout << a["Ann"] << " " << a["Ben"] << "\n";`, ['map', ...X]),
      answer: fnProgram(cpp`using Accounts = std::map<std::string, int>;

void transfer(Accounts& a, const std::string& from, const std::string& to, int amount) {
    int& source = a.at(from);
    int& target = a.at(to);
    source -= amount;
    target += amount;
}`, cpp`Accounts a = {{"Ann", 50}, {"Ben", 10}};
transfer(a, "Ann", "Ben", 20);
try {
    transfer(a, "Ann", "Bne", 20);
} catch (const std::out_of_range&) {
    std::cout << "unknown name\n";
}
std::cout << a["Ann"] << " " << a["Ben"] << "\n";`, ['map', ...X]),
      hint: 'Get both as references first: `int& target = a.at(to);`. After that, nothing can go wrong any more.',
      shows: 'unknown name\n30 30',
      tests: [after('Accounts b = {{"x", 5}}', 'try { transfer(b, "x", "y", 5); } catch (const std::out_of_range&) {}', 'b.at("x") == 5')],
    }),
    fnTask('medium', 'All or nothing', {
      prompt: 'Write `add_all`, which appends the numbers from a list of texts to a vector. If one of the texts isn\'t a number, the exception of `std::stoi` flies on, and the vector is unchanged.',
      headers: [...X, 'utility', 'vector'],
      write: cpp`void add_all(std::vector<int>& numbers, const std::vector<std::string>& texts) {
    std::vector<int> next = numbers;
    for (const std::string& t : texts) {
        next.push_back(std::stoi(t));
    }
    std::swap(numbers, next);
}`,
      main: cpp`std::vector<int> numbers = {1};
add_all(numbers, {"2", "3"});
try {
    add_all(numbers, {"4", "tea"});
} catch (const std::invalid_argument&) {
    std::cout << "nothing added\n";
}
std::cout << numbers.size() << "\n";`,
      hint: 'Work on a copy, and swap at the end.',
      shows: 'nothing added\n3',
      tests: [throws('[] { std::vector<int> v; add_all(v, {"x"}); return 0; }()', 'std::invalid_argument'), after('std::vector<int> v = {7}', 'add_all(v, {"8"})', 'v == std::vector<int>({7, 8})')],
    }),
    fnTask('medium', 'Only for a while', {
      prompt: 'Write a class template `Temporarily<T>`, whose constructor takes a variable by reference and a new value. It sets the new value, and its destructor restores the old one.',
      headers: ['stdexcept', 'string', 'utility'],
      write: cpp`template <class T>
class Temporarily {
public:
    Temporarily(T& variable, const T& value) : variable_(variable), old_(variable) { variable_ = value; }
    ~Temporarily() { variable_ = std::move(old_); }
    Temporarily(const Temporarily&) = delete;
    Temporarily& operator=(const Temporarily&) = delete;

private:
    T& variable_;
    T old_;
};`,
      main: cpp`std::string colour = "black";
try {
    Temporarily<std::string> t(colour, "red");
    std::cout << colour << "\n";
    throw std::runtime_error("oh");
} catch (const std::runtime_error&) {
    std::cout << colour << "\n";
}`,
      hint: 'A reference to the variable and a copy of the old value as members.',
      shows: 'red\nblack',
      tests: [after('int n = 1, seen = 0', '{ Temporarily<int> a(n, 2); { Temporarily<int> b(n, 3); seen = n; } seen = seen * 10 + n; }', 'seen == 32 && n == 1')],
    }),
    fnTask('medium', 'Give the seats back', {
      prompt: 'Write `Reservation` for a cinema with a number of free seats. The constructor takes the hall and a number, and takes the seats, or throws a `std::runtime_error` if there are too few. If the reservation ends without `confirm()`, the seats are given back. After `confirm()`, they stay taken. Forbid copying.',
      headers: ['stdexcept'],
      above: cpp`struct Hall {
    int free = 0;
};`,
      write: cpp`class Reservation {
public:
    Reservation(Hall& hall, int seats) : hall_(hall), seats_(seats) {
        if (hall.free < seats) {
            throw std::runtime_error("too few seats");
        }
        hall.free -= seats;
    }

    ~Reservation() {
        if (!confirmed_) {
            hall_.free += seats_;
        }
    }

    Reservation(const Reservation&) = delete;
    Reservation& operator=(const Reservation&) = delete;

    void confirm() { confirmed_ = true; }

private:
    Hall& hall_;
    int seats_;
    bool confirmed_ = false;
};`,
      main: cpp`Hall hall{10};
{
    Reservation r(hall, 4);
    r.confirm();
}
try {
    Reservation r(hall, 5);
    std::cout << hall.free << "\n";
    throw std::runtime_error("the card was refused");
} catch (const std::runtime_error& e) {
    std::cout << e.what() << ", " << hall.free << "\n";
}`,
      hint: 'If a constructor throws, the object never existed, so its destructor doesn\'t run either. That is just right here.',
      shows: '1\nthe card was refused, 6',
      tests: [after('Hall h{2}', 'try { Reservation r(h, 3); } catch (const std::runtime_error&) {}', 'h.free == 2')],
    }),
    fnTask('hard', 'Two lists, one truth', {
      prompt: 'Write a class `Members` with `add(name, mail)`. It keeps two maps, from the name to the mail and from the mail to the name. An empty name or mail, or one that is taken already, throws a `std::invalid_argument`. After an exception, both maps must be as before. `mail_of(name)` and `name_of(mail)` return an empty text if there is nothing, and `size()` the number.',
      headers: ['map', ...X],
      write: cpp`class Members {
public:
    void add(const std::string& name, const std::string& mail) {
        if (name.empty() || mail.empty()) {
            throw std::invalid_argument("name and mail are needed");
        }
        if (mails_.contains(name) || names_.contains(mail)) {
            throw std::invalid_argument("already taken");
        }
        auto it = mails_.insert({name, mail}).first;
        try {
            names_.insert({mail, name});
        } catch (...) {
            mails_.erase(it);
            throw;
        }
    }

    std::string mail_of(const std::string& name) const { return find(mails_, name); }
    std::string name_of(const std::string& mail) const { return find(names_, mail); }
    int size() const { return static_cast<int>(mails_.size()); }

private:
    static std::string find(const std::map<std::string, std::string>& map, const std::string& key) {
        auto it = map.find(key);
        return it == map.end() ? "" : it->second;
    }

    std::map<std::string, std::string> mails_, names_;
};`,
      main: cpp`Members m;
m.add("Ann", "ann@home");
try {
    m.add("Ben", "ann@home");
} catch (const std::invalid_argument& e) {
    std::cout << "no\n";
}
std::cout << m.size() << " " << m.name_of("ann@home") << " [" << m.mail_of("Ben") << "]\n";`,
      hint: 'Check everything before the first change. To be exact, even the second `insert` could fail, if the memory runs out. Then the first must be undone.',
      shows: 'no\n1 Ann []',
      tests: [after('Members m; m.add("a", "1")', 'try { m.add("a", "2"); } catch (const std::invalid_argument&) {}', 'm.name_of("2") == "" && m.mail_of("a") == "1"')],
    }),
    fnTask('hard', 'Try out a change', {
      prompt: 'Write a function template `change(value, f)`: it calls `f` with a **copy** of the value (by reference). If `f` returns normally, the copy becomes the new value. If it throws, the value stays, and `change` returns `false`, otherwise `true`. Use it to write `buy_all`, which takes the prices of all things in a list from a wallet, one after another. `Wallet::pay` throws if there isn\'t enough. Either all are paid or none.',
      headers: ['stdexcept', 'utility', 'vector'],
      above: cpp`class Wallet {
public:
    explicit Wallet(int money) : money_(money) {}

    void pay(int price) {
        if (price > money_) {
            throw std::runtime_error("not enough");
        }
        money_ -= price;
    }

    int money() const { return money_; }

private:
    int money_;
};`,
      write: cpp`template <class T, class F>
bool change(T& value, F f) {
    T copy = value;
    try {
        f(copy);
    } catch (...) {
        return false;
    }
    value = std::move(copy);
    return true;
}

bool buy_all(Wallet& w, const std::vector<int>& prices) {
    return change(w, [&prices](Wallet& w) {
        for (int p : prices) {
            w.pay(p);
        }
    });
}`,
      main: cpp`Wallet w(20);
std::cout << std::boolalpha << buy_all(w, {5, 6}) << " " << w.money() << " " << buy_all(w, {5, 6}) << " " << w.money() << "\n";`,
      hint: 'Within `change`: copy, `f(copy)` in a `try`, and then `value = std::move(copy)`.',
      shows: 'true 9 false 9',
      tests: [after('std::vector<int> v = {1}', 'bool a = change(v, [](std::vector<int>& x) { x.push_back(2); }), b = change(v, [](std::vector<int>& x) { x.clear(); throw 1; })', 'a && !b && v.size() == 2')],
    }),
    fnTask('expert', 'Undo everything', {
      prompt: 'Write a class `Transaction`. `then(action, undo)` carries out the action, and remembers how it is undone. `commit()` means that all is well. If the transaction ends without it, all that was done is undone, in reverse order. If an action throws, its own undo isn\'t remembered. Forbid copying. Exceptions fly on.',
      headers: ['functional', 'stdexcept', 'string', 'vector'],
      write: cpp`class Transaction {
public:
    Transaction() = default;
    Transaction(const Transaction&) = delete;
    Transaction& operator=(const Transaction&) = delete;

    ~Transaction() {
        while (!undos_.empty()) {
            undos_.back()();
            undos_.pop_back();
        }
    }

    void then(const std::function<void()>& action, const std::function<void()>& undo) {
        undos_.push_back(undo);
        try {
            action();
        } catch (...) {
            undos_.pop_back();
            throw;
        }
    }

    void commit() { undos_.clear(); }

private:
    std::vector<std::function<void()>> undos_;
};`,
      main: cpp`std::string text = "a";
try {
    Transaction t;
    t.then([&]() { text += "b"; }, [&]() { text.pop_back(); });
    t.then([&]() { text += "c"; }, [&]() { text.pop_back(); });
    std::cout << text << "\n";
    t.then([]() { throw std::runtime_error("no"); }, [&]() { text = "?"; });
    t.commit();
} catch (const std::runtime_error&) {
    std::cout << text << "\n";
}`,
      hint: 'Very careful: `push_back` can fail as well, if the memory runs out. If you put the undo in **before** the action and take it out again if that throws, nothing can get lost.',
      shows: 'abc\na',
      tests: [after('int n = 0', '{ Transaction t; t.then([&]() { n += 5; }, [&]() { n -= 5; }); t.commit(); }', 'n == 5'), after('std::string s', '{ Transaction t; t.then([] {}, [&]() { s += "1"; }); t.then([] {}, [&]() { s += "2"; }); }', 's == "21"')],
    }),
    fnTask('expert', 'Copy and swap', {
      prompt: 'Write a class `Names` that manages its own memory: `std::string* data` with `new[]`, and a size. It has a constructor for a `std::initializer_list<std::string>`, a copy constructor, `swap(other)` with `noexcept`, a destructor, `size()` and `operator[]`. Write **one** assignment operator with a parameter **by value**: `Names& operator=(Names other)`, which only swaps. If copying fails, the exception flies before anything is changed. That is the trick called *copy and swap*.',
      headers: ['algorithm', 'initializer_list', 'string', 'utility'],
      write: cpp`class Names {
public:
    Names(std::initializer_list<std::string> names) : data_(new std::string[names.size()]), size_(names.size()) {
        std::ranges::copy(names, data_);
    }

    Names(const Names& other) : data_(new std::string[other.size_]), size_(other.size_) {
        std::copy(other.data_, other.data_ + size_, data_);
    }

    Names& operator=(Names other) {
        swap(other);
        return *this;
    }

    ~Names() { delete[] data_; }

    void swap(Names& other) noexcept {
        std::swap(data_, other.data_);
        std::swap(size_, other.size_);
    }

    int size() const { return static_cast<int>(size_); }
    std::string& operator[](int i) { return data_[i]; }

private:
    std::string* data_;
    std::size_t size_;
};`,
      main: cpp`Names a = {"Ann", "Ben"}, b = {"Kim"};
b = a;
b[0] = "Lea";
const Names& same = b;
b = same;
std::cout << a[0] << " " << b[0] << " " << b.size() << "\n";`,
      hint: 'The parameter of `operator=` is already a copy. After swapping, it holds the old memory, and takes it with it when it ends.',
      shows: 'Ann Lea 2',
      tests: [after('Names a = {"x"}, b = {"y", "z"}', 'a.swap(b)', 'a.size() == 2 && b[0] == "x"'), ['swap is noexcept', after('Names a = {"x"}, b = {"y"}', '(void)a[0]', 'noexcept(a.swap(b))')[1]]],
    }),
  ],
  questions: [
    mc('What happens to the objects of a block when an exception leaves it?', ['They end, and their destructors run', 'They stay forever', 'They are copied', 'Nothing'], 0, 'Just as at a normal end.', fnGives('bye caught', 'struct D { ~D() { std::cout << "bye "; } };', 'try {\n    D d;\n    throw 1;\n} catch (int) {\n    std::cout << "caught";\n}')),
    mc('Why is `new` with a `delete` at the end dangerous?', ['If something throws in between, the delete is skipped', 'It is slow', 'delete can throw', 'new is forbidden'], 0, 'A vector or a smart pointer cleans up in any case.', fails('leak', 'int* p = new int(1);\ntry {\n    throw 1;\n    delete p;\n} catch (int) {\n}\np = nullptr;')),
    mc('What does the strong guarantee mean?', ['Either everything has worked, or nothing has changed', 'Nothing is ever thrown', 'The program can\'t stop', 'All values are positive'], 0, 'The caller can simply go on.'),
    mc('How do you reach it most easily?', ['Change a copy, and swap it in at the end', 'With many ifs', 'With delete', 'With a second program'], 0, '`std::swap` doesn\'t fail.'),
    mc('What does `noexcept` promise?', ['That the function never throws', 'That it is fast', 'That it is const', 'That it catches everything'], 0, 'If it does all the same, the program ends at once.', fails('uncaught', 'auto f = []() noexcept {\n    std::string s = "tea";\n    return std::stoi(s);\n};\ntry {\n    f();\n} catch (...) {\n}', ['string'])),
    mc('A constructor throws. Does the destructor of this object run?', ['No, for the object never existed', 'Yes', 'Twice', 'Only with virtual'], 0, 'But members that were finished do end.', fnGives('caught', 'struct A { A() { throw 1; } ~A() { std::cout << "bye "; } };', 'try {\n    A a;\n} catch (int) {\n    std::cout << "caught";\n}')),
    mc('What should you never do in a destructor?', ['Throw an exception', 'Give memory back', 'Close a file', 'Show something'], 0, 'It would end the program.'),
    mc('In which order do you write a function that checks and changes?', ['First check everything, then change', 'First change, then check', 'It doesn\'t matter', 'Alternately'], 0, 'Then nothing stays half done.'),
    qShort('Which word behind a function promises that it doesn\'t throw?', 'noexcept', '`void swap(Bag& other) noexcept`'),
  ],
})
