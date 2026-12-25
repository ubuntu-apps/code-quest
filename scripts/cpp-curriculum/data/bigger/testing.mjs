// Templates, exceptions and bigger programs: Tests that find mistakes. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fails, fnExample, fnGives, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const CHECK = cpp`int failed = 0;

void check(const std::string& what, bool fine) {
    if (!fine) {
        failed++;
        std::cout << "WRONG: " << what << "\n";
    }
}`
export default makeTopic({
  id: 'testing',
  title: 'Tests that find mistakes',
  paragraphs: [
    'The larger a program gets, the more easily you break something with a change, and don\'t notice. **Tests** notice. They are small programs that call your functions and compare the results:',
    fnExample(`${CHECK}\n\n${cpp`int days_in(int month) {
    return month == 2 ? 28 : month == 4 || month == 6 || month == 9 ? 30 : 31;
}`}`, cpp`check("January", days_in(1) == 31);
check("February", days_in(2) == 28);
check("November", days_in(11) == 30);
std::cout << failed << " failed\n";`, ['string']),
    'Good tests ask at the **edges**: 0, 1, empty, the first, the last, one too many. In the middle, almost everything works. If you find a mistake, first write a test that shows it. Then repair it. So it can never come back unnoticed.',
    '`assert(condition)` from `<cassert>` stops the program if a condition isn\'t true. It says: "If this isn\'t so, I have made a mistake." It is for mistakes of the **programmer**. For wrong input from outside, use exceptions.',
    'How do you find a mistake? Not by staring at it:',
    '1. **Repeat it.** Find the smallest input with which it happens.\n2. **Halve it.** Show the values in the middle of the way. Are they still right there? Then it is behind that point, otherwise before it.\n3. **Suppose something**, and check just that. Change only one thing at a time.\n4. **Test it**, and everything else too.',
    'Functions that take something and return something are easy to test. Those that read input, show something and change ten things aren\'t. So tests make your programs better even before they find anything.',
  ],
  sandboxCode: fnProgram(`${CHECK}\n\n${cpp`// The middle one of three numbers. Is it right?
int middle(int a, int b, int c) {
    if (a <= b && b <= c) {
        return b;
    }
    if (b <= a && a <= c) {
        return a;
    }
    return c;
}`}`, cpp`check("1 2 3", middle(1, 2, 3) == 2);
check("2 1 3", middle(2, 1, 3) == 2);
check("1 3 2", middle(1, 3, 2) == 2);
check("3 2 1", middle(3, 2, 1) == 2);
check("5 5 5", middle(5, 5, 5) == 5);
std::cout << failed << " failed\n";`, ['string']),
  sandboxSnippets: [
    snippet('assert', fnProgram(cpp`double average(const std::vector<int>& numbers) {
    assert(!numbers.empty());
    double sum = 0;
    for (int n : numbers) {
        sum += n;
    }
    return sum / numbers.size();
}`, cpp`std::cout << average({1, 2}) << "\n";
// Shows an error: the assert isn't true.
std::cout << average({}) << "\n";`, ['cassert', 'vector'])),
  ],
  readMore: CPPREF('error/assert', 'cppreference: assert'),
  challenges: [
    fnTask('easy', 'Your own test helper', {
      prompt: 'Write a template `check_equal(what, result, expected)`, which returns `true` if the two are equal. Otherwise it shows, for example, `twice(3): 5 instead of 6` and returns `false`.',
      headers: ['string'],
      write: cpp`template <class A, class B>
bool check_equal(const std::string& what, const A& result, const B& expected) {
    if (result == expected) {
        return true;
    }
    std::cout << what << ": " << result << " instead of " << expected << "\n";
    return false;
}`,
      main: cpp`check_equal("twice(3)", 5, 6);
check_equal("name", std::string("Ann"), "Ann");
check_equal("half", 0.5, 0.25);`,
      hint: 'Two types, so that a `std::string` can be compared with a text in quotes.',
      shows: 'twice(3): 5 instead of 6\nhalf: 0.5 instead of 0.25',
      calls: [["check_equal(\"x\", 'a', 'a')", true], ['check_equal("x", 1, 2)', false]],
    }),
    fnTask('easy', 'At the edge', {
      prompt: '`grade` should give `A` from 90, `B` from 75, `C` from 60, and otherwise `D`. The tests at the edges find two mistakes. Repair the function.',
      headers: ['string'],
      starter: fnProgram(`${CHECK}\n\n${cpp`char grade(int points) {
    if (points > 90) {
        return 'A';
    }
    if (points >= 75) {
        return 'B';
    }
    if (points >= 65) {
        return 'C';
    }
    return 'D';
}`}`, cpp`check("90", grade(90) == 'A');
check("89", grade(89) == 'B');
check("75", grade(75) == 'B');
check("74", grade(74) == 'C');
check("60", grade(60) == 'C');
check("59", grade(59) == 'D');
std::cout << failed << " failed\n";`, ['string']),
      answer: fnProgram(`${CHECK}\n\n${cpp`char grade(int points) {
    if (points >= 90) {
        return 'A';
    }
    if (points >= 75) {
        return 'B';
    }
    if (points >= 60) {
        return 'C';
    }
    return 'D';
}`}`, cpp`check("90", grade(90) == 'A');
check("89", grade(89) == 'B');
check("75", grade(75) == 'B');
check("74", grade(74) == 'C');
check("60", grade(60) == 'C');
check("59", grade(59) == 'D');
std::cout << failed << " failed\n";`, ['string']),
      hint: 'Run it: the tests name the numbers at which it goes wrong.',
      shows: '0 failed',
      calls: [["grade(100)", "'A'"], ["grade(0)", "'D'"], ["grade(62)", "'C'"]],
      typedOk: true,
    }),
    fnTask('easy', 'What must be true', {
      prompt: 'Write `largest`, which returns the largest number of a vector. An empty vector is a mistake of the caller: say so with an `assert` in the first line.',
      headers: ['cassert', 'vector'],
      write: cpp`int largest(const std::vector<int>& numbers) {
    assert(!numbers.empty());
    int best = numbers[0];
    for (int n : numbers) {
        if (n > best) {
            best = n;
        }
    }
    return best;
}`,
      main: 'std::cout << largest({3, 9, 2}) << "\\n";',
      hint: '`assert(!numbers.empty());`',
      shows: '9',
      calls: [['largest({-5, -2})', -2]],
      tests: [['Has an assert', matches('assert\\s*\\(')]],
    }),
    fnTask('medium', 'Three mistakes', {
      prompt: '`count_words` should return how many words a text has. They are separated by one or more spaces, and there may be spaces at both ends as well. Below there are tests. The function has several mistakes. Repair it until all tests pass.',
      headers: ['string'],
      starter: fnProgram(`${CHECK}\n\n${cpp`int count_words(const std::string& text) {
    int count = 1;
    for (char c : text) {
        if (c == ' ') {
            count++;
        }
    }
    return count;
}`}`, cpp`check("two words", count_words("hello you") == 2);
check("one word", count_words("hello") == 1);
check("empty", count_words("") == 0);
check("two spaces", count_words("a  b") == 2);
check("at the start", count_words(" a") == 1);
check("at the end", count_words("a ") == 1);
check("only spaces", count_words("   ") == 0);
std::cout << failed << " failed\n";`, ['string']),
      answer: fnProgram(`${CHECK}\n\n${cpp`int count_words(const std::string& text) {
    int count = 0;
    char before = ' ';
    for (char c : text) {
        if (c != ' ' && before == ' ') {
            count++;
        }
        before = c;
    }
    return count;
}`}`, cpp`check("two words", count_words("hello you") == 2);
check("one word", count_words("hello") == 1);
check("empty", count_words("") == 0);
check("two spaces", count_words("a  b") == 2);
check("at the start", count_words(" a") == 1);
check("at the end", count_words("a ") == 1);
check("only spaces", count_words("   ") == 0);
std::cout << failed << " failed\n";`, ['string']),
      hint: 'Don\'t count the spaces, but the **beginnings** of words: a letter with a space in front of it, or at the very start.',
      shows: '0 failed',
      calls: [['count_words("  a bb   c ")', 3], ['count_words("x")', 1]],
      typedOk: true,
    }),
    fnTask('medium', 'Halve the way', {
      prompt: 'The price for a group should be: 12 for each person, for 10 people or more 10 % off all, and then 5 for the guide on top. `price(10)` gives 113 when it works. The result is wrong, though. Show the values in between, find the mistake, and repair it. Leave the three steps as functions of their own.',
      starter: fnProgram(cpp`double tickets(int people) {
    return 12.0 * people;
}

double discount(double sum, int people) {
    return people > 10 ? sum * 0.9 : sum;
}

double with_guide(double sum) {
    return sum + 5;
}

double price(int people) {
    return discount(with_guide(tickets(people)), people);
}`, 'std::cout << price(1) << " " << price(10) << " " << price(20) << "\\n";'),
      answer: fnProgram(cpp`double tickets(int people) {
    return 12.0 * people;
}

double discount(double sum, int people) {
    return people >= 10 ? sum * 0.9 : sum;
}

double with_guide(double sum) {
    return sum + 5;
}

double price(int people) {
    return with_guide(discount(tickets(people), people));
}`, 'std::cout << price(1) << " " << price(10) << " " << price(20) << "\\n";'),
      hint: 'There are two mistakes: one at an edge, and one in the order.',
      shows: '17 113 221',
      calls: [['price(9)', 113], ['tickets(2)', 24], ['with_guide(1)', 6]],
    }),
    fnTask('medium', 'Does it throw?', {
      prompt: 'Tests also check that errors are reported. Write a template `throws<E>(f)`, which calls `f` and returns `true` if an exception of the type `E` flies, and otherwise `false`, for no exception and for one of another type.',
      headers: ['stdexcept', 'string'],
      write: cpp`template <class E, class F>
bool throws(F f) {
    try {
        f();
    } catch (const E&) {
        return true;
    } catch (...) {
        return false;
    }
    return false;
}`,
      main: cpp`// (void) says: we don't need the result.
std::cout << std::boolalpha << throws<std::invalid_argument>([]() { (void)std::stoi("tea"); }) << " "
          << throws<std::out_of_range>([]() { (void)std::stoi("tea"); }) << " "
          << throws<std::exception>([]() { (void)std::stoi("5"); }) << "\n";`,
      hint: 'Two types: `template <class E, class F>`. `E` is written at the call, and `F` is found by the compiler. Two `catch` blocks.',
      shows: 'true false false',
      calls: [['throws<int>([]() { throw 5; })', true], ['throws<std::logic_error>([]() { throw 5; })', false]],
    }),
    fnTask('hard', 'Compare with a simple one', {
      prompt: 'You have a clever function and want to know whether it is right. Write a second one that is slow, but surely right, and compare both with very many inputs. `fast_gcd` has a mistake for some inputs. Write `slow_gcd(a, b)`, which tries out all numbers from the smaller one down (a and b are from 1), and `first_difference(f, g, limit)`, which returns the first pair `{a, b}` with `a` and `b` from 1 to `limit` for which two functions give different results, or `{0, 0}`. Go through `a` in the outer loop and `b` in the inner one.',
      headers: ['algorithm', 'functional', 'utility'],
      above: cpp`int fast_gcd(int a, int b) {
    while (b > 1) {
        int rest = a % b;
        a = b;
        b = rest;
    }
    return b == 1 ? 1 : a;
}

int broken_gcd(int a, int b) {
    return a % b == 0 ? b : fast_gcd(b, a % b) + (a == 7 && b == 5);
}

using Function = std::function<int(int, int)>;`,
      write: cpp`int slow_gcd(int a, int b) {
    int n = std::min(a, b);
    while (a % n != 0 || b % n != 0) {
        n--;
    }
    return n;
}

std::pair<int, int> first_difference(const Function& f, const Function& g, int limit) {
    for (int a = 1; a <= limit; a++) {
        for (int b = 1; b <= limit; b++) {
            if (f(a, b) != g(a, b)) {
                return {a, b};
            }
        }
    }
    return {0, 0};
}`,
      main: cpp`auto [a, b] = first_difference(slow_gcd, fast_gcd, 60);
std::cout << a << " " << b << "\n";
auto [c, d] = first_difference(slow_gcd, broken_gcd, 60);
std::cout << c << " " << d << "\n";`,
      hint: 'The greatest common divisor is the largest number that divides both. It is at most the smaller of the two.',
      shows: '0 0\n7 5',
      calls: [['slow_gcd(12, 18)', 6], ['slow_gcd(5, 7)', 1], ['first_difference(slow_gcd, broken_gcd, 6).first', 0]],
    }),
    fnTask('hard', 'The smallest that fails', {
      prompt: 'Halve it, automatically: write `first_bad(low, high, is_bad)`. At `low` all is still well, and at `high` it is bad. In between, it turns from good to bad exactly once. Return the first bad number, and call `is_bad` as rarely as possible: at most about 20 times for a million numbers.',
      headers: ['functional'],
      write: cpp`int first_bad(int low, int high, const std::function<bool(int)>& is_bad) {
    while (high - low > 1) {
        int middle = low + (high - low) / 2;
        if (is_bad(middle)) {
            high = middle;
        } else {
            low = middle;
        }
    }
    return high;
}`,
      main: cpp`int calls = 0;
int bad = first_bad(0, 1000000, [&calls](int version) {
    calls++;
    return version >= 777777;
});
std::cout << bad << " " << std::boolalpha << (calls <= 21) << "\n";`,
      hint: 'Ask in the middle. If it is bad there, it is the new end, and otherwise the new beginning. When both are next to each other, you have it. This is how programmers find the version in which a mistake came in.',
      shows: '777777 true',
      calls: [['first_bad(0, 1, [](int) { return true; })', 1], ['first_bad(5, 9, [](int n) { return n >= 9; })', 9], ['first_bad(5, 9, [](int n) { return n >= 6; })', 6]],
    }),
    fnTask('expert', 'A small test framework', {
      prompt: 'Write a class `Tests` with `add(name, f)`, where `f` is a function without a result, and `run()`, which carries out all in the order in which they were added, and shows a line for each: `ok name` or `FAILED name: reason`. A test has failed if an exception flies: the reason is `what()`, or `unknown error` if it isn\'t a `std::exception`. The other tests go on. At the end stands `2 of 3 passed`, and `run()` returns whether all passed. Then write a function `expect(condition, what)`, which throws a `std::runtime_error` with the text `what` if the condition is false.',
      headers: ['functional', 'stdexcept', 'string', 'utility', 'vector'],
      write: cpp`void expect(bool condition, const std::string& what) {
    if (!condition) {
        throw std::runtime_error(what);
    }
}

class Tests {
public:
    void add(const std::string& name, std::function<void()> f) {
        tests_.push_back({name, std::move(f)});
    }

    bool run() const {
        std::size_t good = 0;
        for (const auto& [name, f] : tests_) {
            try {
                f();
                std::cout << "ok " << name << "\n";
                good++;
            } catch (const std::exception& e) {
                std::cout << "FAILED " << name << ": " << e.what() << "\n";
            } catch (...) {
                std::cout << "FAILED " << name << ": unknown error\n";
            }
        }
        std::cout << good << " of " << tests_.size() << " passed\n";
        return good == tests_.size();
    }

private:
    std::vector<std::pair<std::string, std::function<void()>>> tests_;
};`,
      main: cpp`Tests t;
t.add("sums", []() { expect(1 + 1 == 2, "1 + 1 is not 2"); });
t.add("texts", []() { expect(std::string("a") + "b" == "ba", "wrong order"); });
t.add("odd", []() { throw 5; });
std::cout << std::boolalpha << t.run() << "\n";`,
      hint: 'In the loop: `try { f(); ... } catch (const std::exception& e) { ... } catch (...) { ... }`.',
      shows: 'ok sums\nFAILED texts: wrong order\nFAILED odd: unknown error\n1 of 3 passed\nfalse',
      calls: [['Tests().run()', true]],
    }),
    fnTask('expert', 'Tests that find it', {
      prompt: 'Now you write the tests. `sort3` should bring three numbers into order. There are a right version and four broken ones, which you can see. Write `is_right(f)`, which tries out a function and returns `true` only if it is right for **all** inputs you can think of: so `true` for the good one, and `false` for each of the broken ones.',
      headers: ['algorithm', 'array', 'functional', 'utility'],
      above: cpp`using Three = std::array<int, 3>;

Three good(Three t) {
    std::ranges::sort(t);
    return t;
}

Three broken1(Three t) { return t; }

Three broken2(Three t) {
    if (t[0] > t[1]) std::swap(t[0], t[1]);
    if (t[1] > t[2]) std::swap(t[1], t[2]);
    return t;
}

Three broken3(Three t) {
    std::ranges::sort(t);
    if (t[0] == t[1]) t[1]++;
    return t;
}

Three broken4(Three t) {
    std::ranges::sort(t);
    if (t[0] < 0) std::swap(t[0], t[2]);
    return t;
}`,
      write: cpp`bool is_right(const std::function<Three(Three)>& f) {
    for (int a = -2; a <= 2; a++) {
        for (int b = -2; b <= 2; b++) {
            for (int c = -2; c <= 2; c++) {
                Three expected = {a, b, c};
                std::ranges::sort(expected);
                if (f({a, b, c}) != expected) {
                    return false;
                }
            }
        }
    }
    return true;
}`,
      main: 'std::cout << std::boolalpha << is_right(good) << is_right(broken1) << is_right(broken2) << is_right(broken3) << is_right(broken4) << "\\n";',
      hint: 'Small numbers are enough, if you try **all** triples from -2 to 2: there are equal ones, negative ones and all orders among them.',
      shows: 'truefalsefalsefalsefalse',
      tests: [['Finds one that turns the order around', isTrue('!is_right([](Three t) { std::ranges::sort(t, std::greater<int>()); return t; })')], ['Finds one that loses a number', isTrue('!is_right([](Three t) { std::ranges::sort(t); if (t[0] != t[1]) t[1] = t[2]; return t; })')]],
      typedOk: true,
    }),
  ],
  questions: [
    mc('What does a test do?', ['It calls a function and compares the result with the expected one', 'It makes the program faster', 'It deletes mistakes', 'It writes the function'], 0, 'And reports if they differ.'),
    mc('Which input finds mistakes most often?', ['The ones at the edges: 0, 1, empty, the last one', 'Some in the middle', 'Very large ones only', 'Always the same'], 0, 'In the middle, almost everything works.'),
    mc('What does `assert(n > 0)` do if n is 0?', ['It stops the program and shows the condition', 'It sets n to 1', 'It returns false', 'Nothing'], 0, 'It is for mistakes of the programmer.', fails('assert', 'int n = 0;\nassert(n > 0);', ['cassert'])),
    mc('Input from a user is wrong. What fits?', ['An exception or a message', 'assert', 'Nothing', 'delete'], 0, 'That isn\'t a mistake of the programmer, and can happen any time.'),
    mc('You have found a mistake. What do you do first?', ['Write a test that shows it', 'Write everything anew', 'Change five places at once', 'Leave it'], 0, 'Then you see when it is really gone.'),
    mc('How do you find the place of a mistake quickly?', ['Look at values in the middle of the way, and halve again and again', 'Read from the beginning', 'Try something at random', 'Wait'], 0, 'With 1000 steps, 10 looks are enough.'),
    mc('Which function is easiest to test?', ['One that takes values and returns a result', 'One that reads from the keyboard and shows something', 'main', 'One that changes ten variables'], 0, 'So keep working out and showing apart.'),
    mc('What is shown last after `check("a", 1 < 2); check("b", 2 < 1); std::cout << failed;` with the function from the lesson?', ['1', '0', '2', 'b'], 0, 'Only the second check is wrong.', fnGives('WRONG: b\n1', CHECK, 'check("a", 1 < 2);\ncheck("b", 2 < 1);\nstd::cout << failed;', ['string'])),
    qShort('Which word from `<cassert>` stops the program if a condition isn\'t true?', 'assert', '`assert(!numbers.empty());`'),
  ],
})
