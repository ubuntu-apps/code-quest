// Templates, exceptions and bigger programs: Errors of your own. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, isTrue, makeTopic, mc, qShort, snippet, throws } from '../_builders.mjs'

const X = ['stdexcept', 'string']
const ERRORS = cpp`class ShopError : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};

class SoldOut : public ShopError {
public:
    explicit SoldOut(const std::string& item) : ShopError("sold out: " + item), item_(item) {}
    const std::string& item() const { return item_; }

private:
    std::string item_;
};`
const caught = (label, call, type, check) => [label, isTrue(`[&]() -> bool { try { (void)(${call}); } catch (const ${type}& e) { return ${check}; } return false; }()`)]
export default makeTopic({
  id: 'own_errors',
  title: 'Errors of your own',
  paragraphs: [
    'A text says what went wrong, but only to people. If the program is to react differently to different errors, they need **types** of their own. Derive them from one that is there:',
    fnExample(ERRORS, cpp`try {
    throw SoldOut("tea");
} catch (const SoldOut& e) {
    std::cout << e.what() << ", ordering more " << e.item() << "\n";
}`, X),
    'Your exception can carry anything along that helps: the item, the line, the amount that is missing. `std::runtime_error` looks after the text, which you hand to its constructor.',
    'Several `catch` blocks are tried **from top to bottom**, and the first that fits is taken. A base fits for all that is derived from it. So the special ones come first, and the general ones last:',
    '```cpp\ntry {\n    buy();\n} catch (const SoldOut& e) {\n    // only this one\n} catch (const ShopError& e) {\n    // any other error of the shop\n} catch (const std::exception& e) {\n    // everything else\n}\n```',
    'A common base for all errors of a part of the program, such as `ShopError`, lets the caller choose how exact they want to be.',
    'Always catch by `const &`. With `catch (ShopError e)`, only the base part would be copied, and the item would be lost.',
    'Sometimes one error should become another. Someone who wants to load a game isn\'t helped by "stoi: no conversion". Catch it, and throw one that makes sense there.',
  ],
  sandboxCode: fnProgram(ERRORS, cpp`for (int i = 0; i < 3; i++) {
    try {
        if (i == 0) {
            throw SoldOut("tea");
        }
        if (i == 1) {
            throw ShopError("closed today");
        }
        throw std::out_of_range("place 7");
    } catch (const SoldOut& e) {
        std::cout << "order " << e.item() << "\n";
    } catch (const ShopError& e) {
        std::cout << "shop: " << e.what() << "\n";
    } catch (const std::exception& e) {
        std::cout << "other: " << e.what() << "\n";
    }
}`, X),
  sandboxSnippets: [
    snippet('The wrong order', fnProgram(ERRORS, cpp`// Shows an error: the second catch could never be reached.
try {
    throw SoldOut("tea");
} catch (const ShopError& e) {
    std::cout << "general\n";
} catch (const SoldOut& e) {
    std::cout << "special\n";
}`, X)),
    snippet('Nobody catches it', fnProgram(ERRORS, cpp`// Shows an error with the type and the text.
throw SoldOut("tea");`, X)),
  ],
  readMore: CPPREF('error/exception', 'cppreference: std::exception'),
  challenges: [
    fnTask('easy', 'Your first own error', {
      prompt: 'Write a class `NoSuchName`, derived from `std::runtime_error`, whose constructor takes a name and makes the text `there is no Ann` from it.',
      headers: X,
      write: cpp`class NoSuchName : public std::runtime_error {
public:
    explicit NoSuchName(const std::string& name) : std::runtime_error("there is no " + name) {}
};`,
      main: cpp`try {
    throw NoSuchName("Ann");
} catch (const NoSuchName& e) {
    std::cout << e.what() << "\n";
}`,
      hint: 'The initializer list calls the constructor of the base: `: std::runtime_error("there is no " + name)`.',
      shows: 'there is no Ann',
      again: { swap: [['"Ann"', '"Kim"']], shows: 'there is no Kim' },
    }),
    fnTask('easy', 'The right order', {
      prompt: 'Here the general `catch` stands first and takes everything. Put them in the right order.',
      headers: X,
      starter: fnProgram(ERRORS, cpp`std::string item;
std::cin >> item;
try {
    if (item == "tea") {
        throw SoldOut(item);
    }
    throw ShopError("closed");
} catch (const std::exception& e) {
    std::cout << "something: " << e.what() << "\n";
} catch (const ShopError& e) {
    std::cout << "shop: " << e.what() << "\n";
} catch (const SoldOut& e) {
    std::cout << "order " << e.item() << "\n";
}`, X),
      answer: fnProgram(ERRORS, cpp`std::string item;
std::cin >> item;
try {
    if (item == "tea") {
        throw SoldOut(item);
    }
    throw ShopError("closed");
} catch (const SoldOut& e) {
    std::cout << "order " << e.item() << "\n";
} catch (const ShopError& e) {
    std::cout << "shop: " << e.what() << "\n";
} catch (const std::exception& e) {
    std::cout << "something: " << e.what() << "\n";
}`, X),
      hint: 'The most special one goes to the top.',
      input: 'tea\n',
      shows: 'order tea',
      again: { input: 'jam\n', shows: 'shop: closed' },
    }),
    fnTask('easy', 'How much is missing?', {
      prompt: 'Write `NotEnough`, derived from `std::runtime_error`, with a constructor for the missing amount (`int`) and a function `missing()`. Its text is `not enough money`. Then write `pay(money, price)`, which returns the change, or throws a `NotEnough`.',
      headers: X,
      write: cpp`class NotEnough : public std::runtime_error {
public:
    explicit NotEnough(int missing) : std::runtime_error("not enough money"), missing_(missing) {}
    int missing() const { return missing_; }

private:
    int missing_;
};

int pay(int money, int price) {
    if (money < price) {
        throw NotEnough(price - money);
    }
    return money - price;
}`,
      main: cpp`std::cout << pay(10, 8) << "\n";
try {
    pay(10, 25);
} catch (const NotEnough& e) {
    std::cout << e.what() << ", " << e.missing() << " are missing\n";
}`,
      hint: 'A member `missing_`, as with every class. `pay` throws `NotEnough(price - money)`.',
      shows: '2\nnot enough money, 15 are missing',
      calls: [['pay(5, 5)', 0]],
      tests: [caught('pay(0, 7) says that 7 are missing', 'pay(0, 7)', 'NotEnough', 'e.missing() == 7')],
    }),
    fnTask('medium', 'A family of errors', {
      prompt: 'Write the errors for logging in: `LoginError`, derived from `std::runtime_error`, and from that `UnknownUser` (`unknown user: Ann`) and `WrongPassword` (`wrong password, 2 tries left`), which has a function `left()`. Their constructors take the name and the number of tries. Then write `advice`, which takes a function, calls it, and returns `sign up` for an unknown user, `try again` for a wrong password with tries left, `wait` for one without, `ask for help` for any other `LoginError`, and `ok` if nothing is thrown. Other exceptions fly on.',
      headers: ['functional', ...X],
      write: cpp`class LoginError : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};

class UnknownUser : public LoginError {
public:
    explicit UnknownUser(const std::string& name) : LoginError("unknown user: " + name) {}
};

class WrongPassword : public LoginError {
public:
    explicit WrongPassword(int left) : LoginError("wrong password, " + std::to_string(left) + " tries left"), left_(left) {}
    int left() const { return left_; }

private:
    int left_;
};

std::string advice(const std::function<void()>& login) {
    try {
        login();
    } catch (const UnknownUser&) {
        return "sign up";
    } catch (const WrongPassword& e) {
        return e.left() > 0 ? "try again" : "wait";
    } catch (const LoginError&) {
        return "ask for help";
    }
    return "ok";
}`,
      main: cpp`std::cout << advice([]() { throw UnknownUser("Ann"); }) << ", " << advice([]() { throw WrongPassword(0); }) << ", "
          << advice([]() { throw LoginError("closed"); }) << ", " << advice([]() {}) << "\n";
std::cout << WrongPassword(2).what() << "\n";`,
      hint: 'Two `catch` blocks for the special ones, and then one for `LoginError`.',
      shows: 'sign up, wait, ask for help, ok\nwrong password, 2 tries left',
      calls: [['advice([]() { throw WrongPassword(1); })', '"try again"']],
      tests: [throws('advice([]() { throw std::runtime_error("other"); })', 'std::runtime_error')],
    }),
    fnTask('medium', 'Say where', {
      prompt: 'Write `BadLine`, derived from `std::runtime_error`, which carries the number of a line: its text is `line 3: not a number`, and `line()` gives the number. The constructor takes the number and the reason. Then write `read_numbers(text)`, which reads one whole number per line and throws a `BadLine` for the first line that isn\'t one (`not a number`). `is_number` is ready.',
      headers: ['algorithm', 'cctype', 'sstream', ...X, 'vector'],
      above: cpp`bool is_number(const std::string& s) {
    return !s.empty() && s.size() < 10 && std::ranges::all_of(s, [](char c) { return std::isdigit(c); });
}`,
      write: cpp`class BadLine : public std::runtime_error {
public:
    BadLine(int line, const std::string& reason)
        : std::runtime_error("line " + std::to_string(line) + ": " + reason), line_(line) {}

    int line() const { return line_; }

private:
    int line_;
};

std::vector<int> read_numbers(const std::string& text) {
    std::vector<int> numbers;
    std::istringstream in(text);
    std::string line;
    int number = 0;
    while (std::getline(in, line)) {
        number++;
        if (!is_number(line)) {
            throw BadLine(number, "not a number");
        }
        numbers.push_back(std::stoi(line));
    }
    return numbers;
}`,
      main: cpp`std::cout << read_numbers("5\n7\n").size() << "\n";
try {
    read_numbers("5\n7\ntea\n9\n");
} catch (const BadLine& e) {
    std::cout << e.what() << " (" << e.line() << ")\n";
}`,
      hint: 'Count the lines while reading with `std::getline(in, line)`.',
      shows: '2\nline 3: not a number (3)',
      calls: [['read_numbers("").size()', 0]],
      tests: [caught('An empty first line is line 1', 'read_numbers("\\n5\\n")', 'BadLine', 'e.line() == 1')],
    }),
    fnTask('medium', 'Another error for the caller', {
      prompt: 'Write `load_score(entries, name)`, which looks up a text in a map and returns it as a number. The map throws `std::out_of_range` if the name is missing (`at`), and `std::stoi` throws if the text is no number. The caller should see neither, but only a `LoadError` (is ready) with `no score for Ann` or `broken score for Ann`.',
      headers: ['map', ...X],
      above: cpp`class LoadError : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};

using Entries = std::map<std::string, std::string>;`,
      write: cpp`int load_score(const Entries& entries, const std::string& name) {
    auto it = entries.find(name);
    if (it == entries.end()) {
        throw LoadError("no score for " + name);
    }
    try {
        return std::stoi(it->second);
    } catch (const std::exception&) {
        throw LoadError("broken score for " + name);
    }
}`,
      main: cpp`Entries e = {{"Ann", "42"}, {"Ben", "??"}};
for (std::string name : {"Ann", "Ben", "Kim"}) {
    try {
        std::cout << load_score(e, name) << "\n";
    } catch (const LoadError& error) {
        std::cout << error.what() << "\n";
    }
}`,
      hint: '`std::stoi` can throw `std::out_of_range` too, for numbers that are too large. So keep the two places apart.',
      shows: '42\nbroken score for Ben\nno score for Kim',
      tests: [caught('A number that is too large is broken', 'load_score({{"x", "99999999999"}}, "x")', 'LoadError', 'std::string(e.what()) == "broken score for x"')],
    }),
    fnTask('hard', 'Orders with checks', {
      prompt: 'Write `Shop` with `stock(item, number, price)` and `order(item, number, money)`, which returns the change. It throws, in this order: `UnknownItem` (with `item()`), `SoldOut` (with `left()`, the number that is still there), `NotEnough` (with `missing()`). All are derived from `ShopError`. If something is thrown, the stock stays unchanged. Their texts are up to you.',
      headers: ['map', ...X],
      above: cpp`class ShopError : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};`,
      write: cpp`class UnknownItem : public ShopError {
public:
    explicit UnknownItem(const std::string& item) : ShopError("unknown item: " + item), item_(item) {}
    const std::string& item() const { return item_; }

private:
    std::string item_;
};

class SoldOut : public ShopError {
public:
    explicit SoldOut(int left) : ShopError("only " + std::to_string(left) + " left"), left_(left) {}
    int left() const { return left_; }

private:
    int left_;
};

class NotEnough : public ShopError {
public:
    explicit NotEnough(int missing) : ShopError(std::to_string(missing) + " missing"), missing_(missing) {}
    int missing() const { return missing_; }

private:
    int missing_;
};

class Shop {
public:
    void stock(const std::string& item, int number, int price) {
        goods_[item] = {number, price};
    }

    int order(const std::string& item, int number, int money) {
        auto it = goods_.find(item);
        if (it == goods_.end()) {
            throw UnknownItem(item);
        }
        auto& [left, price] = it->second;
        if (left < number) {
            throw SoldOut(left);
        }
        if (money < number * price) {
            throw NotEnough(number * price - money);
        }
        left -= number;
        return money - number * price;
    }

private:
    struct Goods {
        int number = 0, price = 0;
    };

    std::map<std::string, Goods> goods_;
};`,
      main: cpp`Shop shop;
shop.stock("tea", 3, 5);
std::cout << shop.order("tea", 2, 20) << "\n";
try {
    shop.order("tea", 2, 20);
} catch (const SoldOut& e) {
    std::cout << "only " << e.left() << "\n";
}
try {
    shop.order("tea", 1, 2);
} catch (const NotEnough& e) {
    std::cout << e.missing() << " more, please\n";
}
try {
    shop.order("jam", 1, 9);
} catch (const ShopError&) {
    std::cout << "sorry\n";
}`,
      hint: 'First all the checks, and only then change the stock.',
      shows: '10\nonly 1\n3 more, please\nsorry',
      tests: [caught('UnknownItem carries the item', 'Shop().order("x", 1, 1)', 'UnknownItem', 'e.item() == "x"')],
    }),
    fnTask('hard', 'Collect the path', {
      prompt: 'If an error comes from deep inside, it helps to know the path. Write `ConfigError`, derived from `std::exception`, with a constructor for the reason, a function `inside(name)`, which puts a name in front of the path, and `what()`: for the reason `not a number` and the path from `game` over `player` to `age`, the text is `game.player.age: not a number`. Without a path, it is only the reason. `what()` must return a `const char*` that stays valid, so keep the finished text in a member. Then write `with(name, f)`, which calls `f`, adds the name to a `ConfigError` that flies through, and lets it fly on.',
      headers: ['exception', 'functional', 'string'],
      write: cpp`class ConfigError : public std::exception {
public:
    explicit ConfigError(const std::string& reason) : reason_(reason), text_(reason) {}

    void inside(const std::string& name) {
        path_ = path_.empty() ? name : name + "." + path_;
        text_ = path_ + ": " + reason_;
    }

    const char* what() const noexcept override { return text_.c_str(); }

private:
    std::string reason_, path_, text_;
};

void with(const std::string& name, const std::function<void()>& f) {
    try {
        f();
    } catch (ConfigError& e) {
        e.inside(name);
        throw;
    }
}`,
      main: cpp`try {
    with("game", []() {
        with("player", []() {
            with("age", []() { throw ConfigError("not a number"); });
        });
    });
} catch (const std::exception& e) {
    std::cout << e.what() << "\n";
}`,
      hint: 'Catch by `ConfigError&` **without** `const`, change the exception, and `throw;` sends on the very same object. The function in the class is `const char* what() const noexcept override`.',
      shows: 'game.player.age: not a number',
      calls: [['std::string(ConfigError("x").what())', '"x"']],
      tests: [throws('[] { with("a", []() { throw 5; }); return 0; }()', 'int')],
    }),
    fnTask('expert', 'Result or exception', {
      prompt: 'Write a class template `Result<T>`, which holds either a value or an exception (as a `std::exception_ptr`). `Result<T>::of(f)` calls a function, and stores what it returns, or what it throws (`std::current_exception()`). `ok()` tells which of the two it is. `get()` returns the value, or throws the stored exception again (`std::rethrow_exception(p)`). `get_or(other)` returns the value or the replacement, without throwing.',
      headers: ['exception', 'optional', ...X],
      write: cpp`template <class T>
class Result {
public:
    template <class F>
    static Result of(F f) {
        Result r;
        try {
            r.value_ = f();
        } catch (...) {
            r.error_ = std::current_exception();
        }
        return r;
    }

    bool ok() const { return value_.has_value(); }

    const T& get() const {
        if (!ok()) {
            std::rethrow_exception(error_);
        }
        return *value_;
    }

    T get_or(const T& other) const { return value_.value_or(other); }

private:
    std::optional<T> value_;
    std::exception_ptr error_;
};`,
      main: cpp`auto good = Result<int>::of([]() { return std::stoi("42"); });
auto bad = Result<int>::of([]() { return std::stoi("tea"); });
std::cout << std::boolalpha << good.ok() << " " << good.get() << " " << bad.ok() << " " << bad.get_or(-1) << "\n";
try {
    bad.get();
} catch (const std::invalid_argument&) {
    std::cout << "still the same error\n";
}`,
      hint: 'A `std::optional<T>` for the value and a `std::exception_ptr` for the error. `catch (...)` catches everything, and `std::current_exception()` keeps it.',
      shows: 'true 42 false -1\nstill the same error',
      tests: [throws('Result<std::string>::of([]() -> std::string { throw std::out_of_range("x"); }).get()', 'std::out_of_range')],
    }),
    fnTask('expert', 'A checked form', {
      prompt: 'Write a class `Form` for checking input. `need(field, condition, reason)` remembers an error if the condition is false, and returns the form itself. `check()` throws a `FormError` if there were any. It is derived from `std::runtime_error`, its text is `2 errors` (or `1 error`), and `errors()` returns a map from the field to the **first** reason for it. The number counts the fields. Then write `sign_up(name, age, mail)`: the name must not be empty (`missing`), the age must be from 6 to 120 (`must be 6 to 120`), and the mail must contain an `@` (`needs an @`). The fields are called `name`, `age` and `mail`.',
      headers: ['map', ...X],
      write: cpp`class FormError : public std::runtime_error {
public:
    explicit FormError(const std::map<std::string, std::string>& errors)
        : std::runtime_error(std::to_string(errors.size()) + (errors.size() == 1 ? " error" : " errors")), errors_(errors) {}

    const std::map<std::string, std::string>& errors() const { return errors_; }

private:
    std::map<std::string, std::string> errors_;
};

class Form {
public:
    Form& need(const std::string& field, bool condition, const std::string& reason) {
        if (!condition) {
            errors_.insert({field, reason});
        }
        return *this;
    }

    void check() const {
        if (!errors_.empty()) {
            throw FormError(errors_);
        }
    }

private:
    std::map<std::string, std::string> errors_;
};

void sign_up(const std::string& name, int age, const std::string& mail) {
    Form()
        .need("name", !name.empty(), "missing")
        .need("age", age >= 6 && age <= 120, "must be 6 to 120")
        .need("mail", mail.find('@') != std::string::npos, "needs an @")
        .check();
    std::cout << "welcome " << name << "\n";
}`,
      main: cpp`sign_up("Ann", 9, "ann@home");
try {
    sign_up("", 3, "b@c");
} catch (const FormError& e) {
    std::cout << e.what() << "\n";
    for (const auto& [field, reason] : e.errors()) {
        std::cout << field << ": " << reason << "\n";
    }
}`,
      hint: '`insert` on a map leaves an entry alone that is already there, so the first reason stays.',
      shows: 'welcome Ann\n2 errors\nage: must be 6 to 120\nname: missing',
      tests: [caught('One error is "1 error"', '[] { sign_up("x", 9, "none"); return 0; }()', 'FormError', 'std::string(e.what()) == "1 error" && e.errors().at("mail") == "needs an @"'), caught('The first reason stays', '[] { Form().need("a", false, "one").need("a", false, "two").check(); return 0; }()', 'FormError', 'e.errors().size() == 1 && e.errors().at("a") == "one"')],
    }),
  ],
  questions: [
    mc('Why exceptions with a type of your own?', ['So that the program can react differently to different errors', 'They are faster', 'They have no text', 'It is a must'], 0, 'A text only helps people.'),
    mc('What do you usually derive them from?', ['std::runtime_error', 'std::string', 'int', 'main'], 0, 'It looks after the text and fits `catch (const std::exception&)`.'),
    mc('In which order are `catch` blocks tried?', ['From top to bottom, and the first that fits is taken', 'From bottom to top', 'The best one is searched', 'All are carried out'], 0, 'So the special ones go to the top.', fnGives('base', 'struct A { virtual ~A() = default; };\nstruct B : public A {};', 'try {\n    throw B();\n} catch (const A&) {\n    std::cout << "base";\n} catch (...) {\n    std::cout << "all";\n}')),
    mc('Does `catch (const ShopError& e)` also catch a `SoldOut`, which is derived from it?', ['Yes', 'No', 'Only without const', 'Only in main'], 0, 'A SoldOut **is** a ShopError.', fnGives('sold out: tea', ERRORS, 'try {\n    throw SoldOut("tea");\n} catch (const ShopError& e) {\n    std::cout << e.what();\n}', X)),
    mc('Why catch by reference?', ['Otherwise only the base part would be copied', 'It is a must', 'So that it can be deleted', 'To save lines'], 0, 'This is the slicing that you know from objects.'),
    mc('What does `catch (...)` do?', ['It catches everything, whatever it is', 'Nothing', 'It catches three exceptions', 'It is a mistake'], 0, 'But then you don\'t know what it was.', fnGives('x', '', 'try {\n    throw 5;\n} catch (...) {\n    std::cout << "x";\n}')),
    mc('Why turn one exception into another?', ['The caller gets an error that makes sense to them', 'To hide mistakes', 'It is faster', 'Because there may be only one'], 0, '"no score for Ann" says more than "stoi: no conversion".'),
    mc('What is shown for `throw SoldOut("tea")` that nobody catches?', ['An error with its type and its text', 'Nothing', 'tea', '0'], 0, 'So a good text helps here too.', fnFails('uncaught', ERRORS, 'throw SoldOut("tea");', X)),
    qShort('Which function of an exception gives its text? Write it without brackets.', 'what', '`e.what()`'),
  ],
})
