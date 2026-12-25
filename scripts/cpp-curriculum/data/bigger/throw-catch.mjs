// Templates, exceptions and bigger programs: Throw and catch. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, exampleWith, fails, fnExample, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, mc, qShort, snippet, throws } from '../_builders.mjs'

const X = ['stdexcept', 'string']
const SQUARE_SIDE = cpp`double price_each(double total, int people) {
    if (people <= 0) {
        throw std::invalid_argument("nobody is there");
    }
    return total / people;
}`
export default makeTopic({
  id: 'throw_catch',
  title: 'Throw and catch',
  paragraphs: [
    'What should a function do if it can\'t keep its promise? Returning 0 would be a lie. It can **throw an exception**: it stops at once, and says why.',
    fnExample(SQUARE_SIDE, cpp`try {
    std::cout << price_each(30, 4) << "\n";
    std::cout << price_each(30, 0) << "\n";
    std::cout << "this is never shown\n";
} catch (const std::invalid_argument& e) {
    std::cout << "Sorry: " << e.what() << "\n";
}
std::cout << "and on it goes\n";`, X),
    '`throw` leaves the function, and also the function that called it, and so on, until it comes to a `try` with a fitting `catch`. The rest of the `try` block is skipped. After the `catch` block, the program goes on normally.',
    'If nobody catches the exception, the program stops with an error. That is better than going on with wrong numbers.',
    'The header `<stdexcept>` brings types that are ready: `std::invalid_argument` (a value that makes no sense), `std::out_of_range` (outside of what there is), and `std::runtime_error` (something went wrong). `e.what()` gives the text.',
    'The library throws too: `std::stoi("abc")` throws a `std::invalid_argument`, and `v.at(99)` a `std::out_of_range`.',
    exampleWith(['string'], cpp`std::string text = "12x";
try {
    std::cout << std::stoi(text) << "\n";
    std::cout << std::stoi("x12") << "\n";
} catch (const std::exception& e) {
    std::cout << "not a number\n";
}`),
    '`std::exception` is the base of them all, so `catch (const std::exception& e)` catches every one. Always catch by `const &`.',
    'Exceptions are for the unexpected. That a search finds nothing is normal: return a `std::optional` there.',
  ],
  sandboxCode: fnProgram(SQUARE_SIDE, cpp`for (int people : {2, 0, 5}) {
    try {
        std::cout << price_each(20, people) << "\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "Sorry: " << e.what() << "\n";
    }
}`, X),
  sandboxSnippets: [
    snippet('Nobody catches it', fnProgram(SQUARE_SIDE, cpp`// Shows an error: there is no try around it.
std::cout << price_each(30, 0) << "\n";`, X)),
    snippet('Through several functions', fnProgram(cpp`void inner() {
    std::cout << "inner\n";
    throw std::runtime_error("something broke");
}

void middle() {
    inner();
    std::cout << "never shown\n";
}`, cpp`try {
    middle();
} catch (const std::runtime_error& e) {
    std::cout << "main hears: " << e.what() << "\n";
}`, ['stdexcept'])),
  ],
  readMore: CPPREF('language/try', 'cppreference: try and catch'),
  challenges: [
    inMain('easy', 'Not a number', {
      prompt: 'Read a word and show twice its value as a whole number. If `std::stoi` can\'t make a number of it, show `not a number` instead.',
      headers: X,
      starter: cpp`std::string word;
std::cin >> word;
std::cout << 2 * std::stoi(word) << "\n";`,
      answer: cpp`std::string word;
std::cin >> word;
try {
    std::cout << 2 * std::stoi(word) << "\n";
} catch (const std::invalid_argument&) {
    std::cout << "not a number\n";
}`,
      hint: 'Put the last line into `try { ... }`, and behind it `catch (const std::invalid_argument&) { ... }`.',
      input: '21\n',
      shows: '42',
      again: [{ input: 'tea\n', shows: 'not a number' }, { input: '-4\n', shows: '-8' }],
    }),
    fnTask('easy', 'No negative ages', {
      prompt: 'Write `check_age`, which returns the age unchanged, but throws a `std::invalid_argument` with the text `no such age` if it is below 0 or above 130.',
      headers: X,
      write: cpp`int check_age(int age) {
    if (age < 0 || age > 130) {
        throw std::invalid_argument("no such age");
    }
    return age;
}`,
      main: cpp`try {
    std::cout << check_age(9) << "\n";
    std::cout << check_age(200) << "\n";
} catch (const std::invalid_argument& e) {
    std::cout << e.what() << "\n";
}`,
      hint: '`throw std::invalid_argument("no such age");`',
      shows: '9\nno such age',
      calls: [['check_age(0)', 0], ['check_age(130)', 130]],
      tests: [throws('check_age(-1)', 'std::invalid_argument'), throws('check_age(131)', 'std::invalid_argument')],
    }),
    fnTask('easy', 'The letter at a place', {
      prompt: 'Write `letter(text, place)`, which returns the character at a place, or `?` if the place doesn\'t exist. Use `text.at(place)`, which throws a `std::out_of_range`, and catch it.',
      headers: X,
      write: cpp`char letter(const std::string& text, int place) {
    try {
        return text.at(place);
    } catch (const std::out_of_range&) {
        return '?';
    }
}`,
      main: 'std::cout << letter("tea", 1) << letter("tea", 7) << "\\n";',
      hint: 'You can also `return` from inside `try` and `catch`.',
      shows: 'e?',
      calls: [["letter(\"tea\", -1)", "'?'"], ["letter(\"\", 0)", "'?'"], ["letter(\"x\", 0)", "'x'"]],
    }),
    fnTask('medium', 'Withdraw money', {
      prompt: 'Write a class `Account` with `deposit(amount)`, `withdraw(amount)` and `balance()`. Amounts of 0 or less throw a `std::invalid_argument`, and withdrawing more than there is throws a `std::runtime_error`. In both cases, the balance must not change.',
      headers: ['stdexcept'],
      write: cpp`class Account {
public:
    void deposit(int amount) {
        check(amount);
        balance_ += amount;
    }

    void withdraw(int amount) {
        check(amount);
        if (amount > balance_) {
            throw std::runtime_error("not enough money");
        }
        balance_ -= amount;
    }

    int balance() const { return balance_; }

private:
    static void check(int amount) {
        if (amount <= 0) {
            throw std::invalid_argument("the amount must be above 0");
        }
    }

    int balance_ = 0;
};`,
      main: cpp`Account a;
a.deposit(100);
for (int amount : {30, 500, -5}) {
    try {
        a.withdraw(amount);
        std::cout << "fine\n";
    } catch (const std::invalid_argument&) {
        std::cout << "wrong amount\n";
    } catch (const std::runtime_error&) {
        std::cout << "not enough\n";
    }
}
std::cout << a.balance() << "\n";`,
      hint: 'Check first, and change the balance only after that. A private function for the first check serves both.',
      shows: 'fine\nnot enough\nwrong amount\n70',
      tests: [after('Account a; a.deposit(5)', 'try { a.withdraw(6); } catch (const std::runtime_error&) {}', 'a.balance() == 5'), ['deposit(0) throws', after('Account a; bool thrown = false', 'try { a.deposit(0); } catch (const std::invalid_argument&) { thrown = true; }', 'thrown')[1]]],
    }),
    fnTask('medium', 'Leave out the bad ones', {
      prompt: 'Write `sum_of`, which adds up all texts of a vector that are whole numbers. Texts with which `std::stoi` can\'t do anything, or whose number is too large for an `int`, are left out.',
      headers: [...X, 'vector'],
      write: cpp`int sum_of(const std::vector<std::string>& texts) {
    int sum = 0;
    for (const std::string& t : texts) {
        try {
            sum += std::stoi(t);
        } catch (const std::exception&) {
            // Not a number: leave it out
        }
    }
    return sum;
}`,
      main: 'std::cout << sum_of({"5", "tea", "7", "99999999999"}) << "\\n";',
      hint: 'The `try` stands **inside** the loop, so the loop goes on after a mistake. Too large a number throws `std::out_of_range`, so catch the base of both.',
      shows: '12',
      calls: [['sum_of({})', 0], ['sum_of({"", "-3"})', -3]],
    }),
    fnTask('medium', 'Try it again', {
      prompt: 'Write a template `try_again(f, times)`, which calls a function and returns its result. If it throws a `std::runtime_error`, it is called again, at most `times` times in all. If the last try fails too, its exception flies on to the caller: `throw;` inside a `catch` throws the same one again.',
      headers: X,
      write: cpp`template <class F>
auto try_again(F f, int times) {
    while (true) {
        try {
            return f();
        } catch (const std::runtime_error&) {
            times--;
            if (times <= 0) {
                throw;
            }
        }
    }
}`,
      main: cpp`int calls = 0;
auto shaky = [&calls]() {
    calls++;
    if (calls < 3) {
        throw std::runtime_error("no connection");
    }
    return "done";
};
std::cout << try_again(shaky, 5) << " after " << calls << "\n";`,
      hint: 'An endless loop with `try { return f(); }` in it. In the `catch`, count down, and `throw;` when it is enough.',
      shows: 'done after 3',
      tests: [throws('try_again([]() -> int { throw std::runtime_error("x"); }, 2)', 'std::runtime_error'), ['It tries exactly as often as allowed', after('int n = 0', 'try { try_again([&n]() -> int { n++; throw std::runtime_error("x"); }, 4); } catch (const std::runtime_error&) {}', 'n == 4')[1]]],
    }),
    fnTask('hard', 'Read a date', {
      prompt: 'Write `parse_date`, which makes a `Date` from a text such as `24.12.2026`. If something is wrong, throw a `std::invalid_argument` with one of these texts: `needs two dots`, `not a number`, `no such month` or `no such day`, checked in this order. Every month has 31 days here, to keep it simple. Each part must consist of digits only, at most 4 of them.',
      headers: ['algorithm', 'cctype', ...X],
      above: cpp`struct Date {
    int day = 0, month = 0, year = 0;
};`,
      write: cpp`int parse_number(const std::string& text) {
    if (text.empty() || text.size() > 4 || !std::ranges::all_of(text, [](char c) { return std::isdigit(c); })) {
        throw std::invalid_argument("not a number");
    }
    return std::stoi(text);
}

Date parse_date(const std::string& text) {
    std::size_t first = text.find('.'), second = text.rfind('.');
    if (std::ranges::count(text, '.') != 2) {
        throw std::invalid_argument("needs two dots");
    }
    Date d;
    d.day = parse_number(text.substr(0, first));
    d.month = parse_number(text.substr(first + 1, second - first - 1));
    d.year = parse_number(text.substr(second + 1));
    if (d.month < 1 || d.month > 12) {
        throw std::invalid_argument("no such month");
    }
    if (d.day < 1 || d.day > 31) {
        throw std::invalid_argument("no such day");
    }
    return d;
}`,
      main: cpp`for (std::string text : {"24.12.2026", "24.12", "a.1.2026", "1.13.2026", "32.1.2026"}) {
    try {
        Date d = parse_date(text);
        std::cout << d.year << "/" << d.month << "/" << d.day << "\n";
    } catch (const std::invalid_argument& e) {
        std::cout << text << ": " << e.what() << "\n";
    }
}`,
      hint: 'A function of its own for a single number throws `not a number`. `parse_date` doesn\'t have to do anything for it: the exception flies through.',
      shows: '2026/12/24\n24.12: needs two dots\na.1.2026: not a number\n1.13.2026: no such month\n32.1.2026: no such day',
      tests: [throws('parse_date("")', 'std::invalid_argument'), throws('parse_date("1..2")', 'std::invalid_argument'), throws('parse_date("-1.2.3")', 'std::invalid_argument'), ['parse_date("5.6.7") is right', after('int unused = 0; (void)unused', 'Date d = parse_date("5.6.7")', 'd.day == 5 && d.month == 6 && d.year == 7')[1]]],
    }),
    fnTask('hard', 'A calculator that never gives up', {
      prompt: 'Write `calculate(line)` for lines such as `8 / 2`: a number, a sign (`+ - * /`) and a number, with spaces in between. It throws a `std::invalid_argument` with `I don\'t understand` if the line isn\'t like that or something follows, and with `unknown sign` for another sign, and a `std::runtime_error` with `division by zero`. The main program is ready.',
      headers: ['sstream', ...X],
      write: cpp`int calculate(const std::string& line) {
    std::istringstream in(line);
    int a = 0, b = 0;
    char sign = ' ';
    std::string rest;
    if (!(in >> a >> sign >> b) || in >> rest) {
        throw std::invalid_argument("I don't understand");
    }
    switch (sign) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/':
            if (b == 0) {
                throw std::runtime_error("division by zero");
            }
            return a / b;
        default: throw std::invalid_argument("unknown sign");
    }
}`,
      main: cpp`std::string line;
while (std::getline(std::cin, line)) {
    try {
        std::cout << calculate(line) << "\n";
    } catch (const std::exception& e) {
        std::cout << "! " << e.what() << "\n";
    }
}`,
      hint: 'A `std::istringstream` tells whether reading worked: `if (!(in >> a >> sign >> b))`.',
      input: '8 / 2\n1 / 0\ntea\n2 ? 3\n2 + 3 4\n6 * 7\n',
      shows: '4\n! division by zero\n! I don\'t understand\n! unknown sign\n! I don\'t understand\n42',
      again: { input: '5 - 9\n\n5 -\n', shows: '-4\n! I don\'t understand\n! I don\'t understand' },
      tests: [throws('calculate("1 / 0")', 'std::runtime_error'), throws('calculate("x")', 'std::invalid_argument')],
    }),
    fnTask('expert', 'All mistakes at once', {
      prompt: 'Write `read_all(texts)`, which makes a vector of numbers from texts. If some aren\'t whole numbers, it shouldn\'t stop at the first, but go through all, and then throw **one** `std::invalid_argument` that names them all: `not numbers: tea, 5x`. Note that `std::stoi("5x")` gives 5 without an error. With a second parameter, `std::stoi(t, &used)` stores in `std::size_t used` how many characters it has used.',
      headers: [...X, 'vector'],
      write: cpp`std::vector<int> read_all(const std::vector<std::string>& texts) {
    std::vector<int> numbers;
    std::string bad;
    for (const std::string& t : texts) {
        std::size_t used = 0;
        int n = 0;
        try {
            n = std::stoi(t, &used);
        } catch (const std::exception&) {
            used = 0;
        }
        if (used == 0 || used != t.size()) {
            bad += (bad.empty() ? "" : ", ") + t;
        } else {
            numbers.push_back(n);
        }
    }
    if (!bad.empty()) {
        throw std::invalid_argument("not numbers: " + bad);
    }
    return numbers;
}`,
      main: cpp`std::cout << read_all({"1", "22"}).size() << "\n";
try {
    read_all({"1", "tea", "5x", "7"});
} catch (const std::invalid_argument& e) {
    std::cout << e.what() << "\n";
}`,
      hint: 'Collect the bad ones in a text. Only after the loop, decide whether to throw.',
      shows: '2\nnot numbers: tea, 5x',
      calls: [['read_all({}).empty()', true], ['read_all({"-3"})[0]', -3]],
      tests: [throws('read_all({"99999999999"})', 'std::invalid_argument'), throws('read_all({"1 "})', 'std::invalid_argument')],
    }),
    fnTask('expert', 'Undo what was begun', {
      prompt: 'A `Trip` consists of steps. Each has `go()`, which may throw, and `back()`, which undoes it. Write `run(steps)`: it does all steps in order. If one throws, all steps **before** it are undone in reverse order, and the exception flies on to the caller. The failed step itself isn\'t undone.',
      headers: ['functional', ...X, 'vector'],
      above: cpp`struct Step {
    std::function<void()> go, back;
};`,
      write: cpp`void run(const std::vector<Step>& steps) {
    std::size_t done = 0;
    try {
        for (const Step& s : steps) {
            s.go();
            done++;
        }
    } catch (...) {
        while (done > 0) {
            done--;
            steps[done].back();
        }
        throw;
    }
}`,
      main: cpp`auto say = [](const std::string& text) { return [text]() { std::cout << text << " "; }; };
try {
    run({{say("hotel"), say("-hotel")},
         {say("train"), say("-train")},
         {[]() { throw std::runtime_error("no tickets"); }, say("-show")},
         {say("dinner"), say("-dinner")}});
} catch (const std::runtime_error& e) {
    std::cout << e.what() << "\n";
}`,
      hint: '`catch (...)` catches everything, whatever it is. Count how many steps are done, go back from there, and end with `throw;`.',
      shows: 'hotel train -train -hotel no tickets',
      tests: [after('int n = 0; auto plus = [&n]() { n++; }; auto minus = [&n]() { n--; }', 'run({{plus, minus}, {plus, minus}})', 'n == 2'), ['It undoes for any kind of exception', after('int n = 0; bool caught = false', 'try { run({{[&n]() { n++; }, [&n]() { n--; }}, {[]() { throw 5; }, []() {}}}); } catch (int) { caught = true; }', 'caught && n == 0')[1]]],
    }),
  ],
  questions: [
    mc('What does `throw` do?', ['It leaves the function, and everything that called it, until a fitting catch', 'It deletes a variable', 'It shows a message', 'It ends a loop'], 0, 'And carries along what went wrong.'),
    mc('What happens to the rest of a `try` block after an exception?', ['It is skipped', 'It is carried out afterwards', 'It is repeated', 'It is carried out first'], 0, 'The program goes on behind the `catch`.', gives('ac', "try {\n    std::cout << 'a';\n    throw 1;\n} catch (int) {\n}\nstd::cout << 'c';")),
    mc('What happens if nobody catches the exception?', ['The program stops with an error', 'Nothing', 'It goes on in the next line', 'main starts again'], 0, 'Better than going on with wrong numbers.', fails('uncaught', 'throw std::runtime_error("oh");', ['stdexcept'])),
    mc('What does `e.what()` give?', ['The text that says what happened', 'The line', 'The type', 'true'], 0, 'It was given to the constructor.', gives('oh', 'try {\n    throw std::runtime_error("oh");\n} catch (const std::exception& e) {\n    std::cout << e.what();\n}', ['stdexcept'])),
    mc('Which `catch` fits all exceptions of the library?', ['catch (const std::exception& e)', 'catch (int e)', 'catch (std::string e)', 'catch ()'], 0, 'It is their common base.'),
    mc('What does `std::stoi("abc")` do?', ['It throws a std::invalid_argument', 'It gives 0', 'It gives -1', 'It asks again'], 0, 'No digit at the beginning.', gives('no', 'try {\n    std::cout << std::stoi("abc");\n} catch (const std::invalid_argument&) {\n    std::cout << "no";\n}', X)),
    mc('What does `throw;` do inside a `catch`?', ['It throws the same exception again', 'It ends the program', 'It forgets the exception', 'Nothing'], 0, 'So that the caller can deal with it as well.', fnGives('ab', 'void f() { try { throw 1; } catch (int) { std::cout << "a"; throw; } }', 'try { f(); } catch (int) { std::cout << "b"; }')),
    mc('A search finds nothing. What fits best?', ['Return an empty std::optional', 'Throw an exception', 'Return -99', 'End the program'], 0, 'That is normal, and nothing unexpected.'),
    qShort('In which block do you put code that may throw, before the `catch`?', 'try', '`try { ... } catch (...) { ... }`'),
  ],
})
