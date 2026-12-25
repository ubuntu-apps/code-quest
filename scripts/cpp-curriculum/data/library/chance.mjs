// The standard library: Dice and chance. Lesson, Try-it snippets, challenges and quiz.
import { block, cpp, CPPREF, exampleWith, fnExample, fnProgram, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const R = ['random']
export default makeTopic({
  id: 'chance',
  title: 'Dice and chance',
  paragraphs: [
    'Games need chance. The header `<random>` has two things for it: an **engine** that makes numbers which look random, and a **distribution** that turns them into what you need, such as 1 to 6.',
    exampleWith(R, cpp`std::mt19937 engine(42);
std::uniform_int_distribution<int> die(1, 6);
for (int i = 0; i < 10; i++) {
    std::cout << die(engine) << " ";
}
std::cout << "\n";`),
    'Both ends count: `die(1, 6)` gives 1, 2, 3, 4, 5 or 6, all equally often in the long run. `std::uniform_real_distribution<double>` does the same for decimals.',
    'The 42 is the **seed**. The numbers aren\'t really random, but calculated from it. The same seed gives the same numbers every time. That is a good thing for testing: you can repeat exactly what went wrong.',
    'For a real game, take the seed from `std::random_device`: `std::mt19937 engine(std::random_device{}());`. Then every game is different.',
    'Make the engine **once** and hand it on by reference: `int roll(std::mt19937& engine)`. A new engine with the same seed in every call would roll the same number each time.',
    fnExample(cpp`int roll(std::mt19937& engine) {
    return std::uniform_int_distribution<int>(1, 6)(engine);
}`, cpp`std::mt19937 engine(7);
int sum = 0;
for (int i = 0; i < 1000; i++) {
    sum += roll(engine);
}
std::cout << (sum > 3300 && sum < 3700 ? "looks fair" : "strange") << "\n";`, R),
    '`std::ranges::shuffle(cards, engine)` from `<algorithm>` puts a vector into a random order.',
  ],
  sandboxCode: programWith(['random', 'vector'], cpp`std::mt19937 engine(std::random_device{}());
std::uniform_int_distribution<int> die(1, 6);
std::vector<int> count(7, 0);
for (int i = 0; i < 6000; i++) {
    count[die(engine)]++;
}
for (int n = 1; n <= 6; n++) {
    std::cout << n << ": " << count[n] << "\n";
}`),
  sandboxSnippets: [
    snippet('Same seed, same numbers', programWith(R, cpp`std::mt19937 a(5), b(5), c(6);
std::cout << std::boolalpha << (a() == b()) << " " << (a() == c()) << "\n";`)),
    snippet('Shuffle', programWith(['algorithm', 'random', 'string', 'vector'], cpp`std::vector<std::string> names = {"Ana", "Ben", "Kim", "Zoe"};
std::mt19937 engine(std::random_device{}());
std::ranges::shuffle(names, engine);
for (const std::string& name : names) {
    std::cout << name << " ";
}
std::cout << "\n";`)),
    snippet('Always the same roll', fnProgram(cpp`int bad_roll() {
    std::mt19937 engine(42);
    return std::uniform_int_distribution<int>(1, 6)(engine);
}`, cpp`std::cout << bad_roll() << bad_roll() << bad_roll() << "\n";`, R)),
  ],
  readMore: CPPREF('numeric/random', 'cppreference: random numbers'),
  challenges: [
    fnTask('easy', 'A die', {
      prompt: 'Write `roll`, which returns a random number from 1 to 6 with the caller\'s engine.',
      headers: R,
      write: cpp`int roll(std::mt19937& engine) {
    std::uniform_int_distribution<int> die(1, 6);
    return die(engine);
}`,
      main: cpp`std::mt19937 engine(1);
int n = roll(engine);
std::cout << (n >= 1 && n <= 6 ? "ok" : "wrong") << "\n";`,
      hint: 'Make a `std::uniform_int_distribution<int> die(1, 6);` and return `die(engine)`.',
      shows: 'ok',
      tests: [
        ['1000 rolls lie between 1 and 6', block('std::mt19937 e(3); for (int i = 0; i < 1000; i++) { int n = roll(e); if (n < 1 || n > 6) return false; } return true;')],
        ['Every number comes', block('std::mt19937 e(3); int seen[7] = {}; for (int i = 0; i < 1000; i++) seen[roll(e)]++; for (int n = 1; n <= 6; n++) if (seen[n] < 80) return false; return true;')],
      ],
    }),
    fnTask('easy', 'Heads or tails', {
      prompt: 'Write `coin`, which returns `true` or `false` by chance, equally often.',
      headers: R,
      write: cpp`bool coin(std::mt19937& engine) {
    return std::uniform_int_distribution<int>(0, 1)(engine) == 1;
}`,
      main: cpp`std::mt19937 engine(1);
int heads = 0;
for (int i = 0; i < 1000; i++) {
    if (coin(engine)) {
        heads++;
    }
}
std::cout << (heads > 400 && heads < 600 ? "fair" : "not fair") << "\n";`,
      hint: 'Take a number from 0 to 1, and compare it with 1.',
      shows: 'fair',
    }),
    inMain('easy', 'Always the same', {
      prompt: 'This makes a new engine for every roll, so all rolls are equal. Move one line, so that the program shows `different`.',
      headers: R,
      starter: cpp`std::uniform_int_distribution<int> number(1, 1000000);
int first = 0, second = 0;
for (int i = 0; i < 2; i++) {
    std::mt19937 engine(42);
    first = second;
    second = number(engine);
}
std::cout << (first == second ? "the same" : "different") << "\n";`,
      answer: cpp`std::uniform_int_distribution<int> number(1, 1000000);
int first = 0, second = 0;
std::mt19937 engine(42);
for (int i = 0; i < 2; i++) {
    first = second;
    second = number(engine);
}
std::cout << (first == second ? "the same" : "different") << "\n";`,
      hint: 'The engine belongs before the loop.',
      shows: 'different',
      typedOk: true,
    }),
    fnTask('medium', 'Pick one', {
      prompt: 'Write `pick`, which returns a random element of a vector of texts that is never empty.',
      headers: ['random', 'string', 'vector'],
      write: cpp`std::string pick(const std::vector<std::string>& list, std::mt19937& engine) {
    std::uniform_int_distribution<std::size_t> index(0, list.size() - 1);
    return list[index(engine)];
}`,
      main: cpp`std::mt19937 engine(1);
std::cout << pick({"tea"}, engine) << "\n";`,
      hint: 'A random index from 0 to `list.size() - 1`. Both ends count, so mind the `- 1`.',
      shows: 'tea',
      tests: [['Every element comes', block('std::mt19937 e(3); int a = 0, b = 0, c = 0; for (int i = 0; i < 600; i++) { std::string s = pick({"a", "b", "c"}, e); if (s == "a") a++; else if (s == "b") b++; else if (s == "c") c++; } return a > 100 && b > 100 && c > 100 && a + b + c == 600;')]],
    }),
    fnTask('medium', 'A shuffled deck', {
      prompt: 'Write `deck`, which returns the numbers from 1 to `n` in a random order.',
      headers: ['algorithm', 'random', 'vector'],
      write: cpp`std::vector<int> deck(int n, std::mt19937& engine) {
    std::vector<int> cards;
    for (int i = 1; i <= n; i++) {
        cards.push_back(i);
    }
    std::ranges::shuffle(cards, engine);
    return cards;
}`,
      main: cpp`std::mt19937 engine(1);
std::cout << deck(52, engine).size() << "\n";`,
      hint: 'Fill a vector in order, then `std::ranges::shuffle(cards, engine);`.',
      shows: '52',
      tests: [
        ['Every number is there once', block('std::mt19937 e(3); auto d = deck(30, e); std::ranges::sort(d); for (int i = 0; i < 30; i++) if (d.at(i) != i + 1) return false; return d.size() == 30;')],
        ['The order changes', block('std::mt19937 e(3); return deck(30, e) != deck(30, e);')],
      ],
    }),
    fnTask('medium', 'Two dice', {
      prompt: 'Write `count_sum`, which rolls two dice `times` times and returns how often their sum was `sum`.',
      headers: R,
      write: cpp`int count_sum(int sum, int times, std::mt19937& engine) {
    std::uniform_int_distribution<int> die(1, 6);
    int count = 0;
    for (int i = 0; i < times; i++) {
        int first = die(engine), second = die(engine);
        if (first + second == sum) {
            count++;
        }
    }
    return count;
}`,
      main: cpp`std::mt19937 engine(1);
int seven = count_sum(7, 6000, engine), two = count_sum(2, 6000, engine);
std::cout << (seven > two ? "7 is more common" : "2 is more common") << "\n";`,
      hint: 'Roll twice in every round, and compare the sum. Don\'t use a number from 2 to 12: the sums aren\'t equally common.',
      shows: '7 is more common',
      tests: [
        ['The sum 13 never comes', block('std::mt19937 e(3); return count_sum(13, 500, e) == 0;')],
        ['The sum 7 comes about every sixth time', block('std::mt19937 e(3); int n = count_sum(7, 6000, e); return n > 850 && n < 1150;')],
      ],
    }),
    fnTask('hard', 'A password', {
      prompt: 'Write `password`, which returns a random text of `length` characters: only small letters and digits.',
      headers: ['random', 'string'],
      write: cpp`std::string password(int length, std::mt19937& engine) {
    const std::string signs = "abcdefghijklmnopqrstuvwxyz0123456789";
    std::uniform_int_distribution<std::size_t> index(0, signs.size() - 1);
    std::string result;
    for (int i = 0; i < length; i++) {
        result += signs[index(engine)];
    }
    return result;
}`,
      main: cpp`std::mt19937 engine(1);
std::cout << password(12, engine).size() << "\n";`,
      hint: 'Put all allowed signs in one text, and pick from it `length` times.',
      shows: '12',
      tests: [
        ['Only small letters and digits', block('std::mt19937 e(3); std::string s = password(500, e); for (char c : s) if (!((c >= 97 && c <= 122) || (c >= 48 && c <= 57))) return false; return s.size() == 500;')],
        ['a, z, 0 and 9 can come', block('std::mt19937 e(3); std::string s = password(2000, e); return s.find("a") != std::string::npos && s.find("z") != std::string::npos && s.find("0") != std::string::npos && s.find("9") != std::string::npos;')],
        ['password(0) is empty', block('std::mt19937 e(3); return password(0, e).empty();')],
      ],
    }),
    fnTask('hard', 'The lottery draw', {
      prompt: 'Write `draw`, which draws `count` **different** numbers from 1 to `highest` and returns them in order. `count` is never larger than `highest`.',
      headers: ['algorithm', 'random', 'set', 'vector'],
      write: cpp`std::vector<int> draw(int count, int highest, std::mt19937& engine) {
    std::uniform_int_distribution<int> number(1, highest);
    std::set<int> drawn;
    while (static_cast<int>(drawn.size()) < count) {
        drawn.insert(number(engine));
    }
    return {drawn.begin(), drawn.end()};
}`,
      main: cpp`std::mt19937 engine(1);
std::cout << draw(6, 49, engine).size() << "\n";`,
      hint: 'A set takes each number only once, and is in order. Draw until it has `count` numbers. Or shuffle all numbers and take the first ones.',
      shows: '6',
      tests: [
        ['All different, in order and in range', block('std::mt19937 e(3); for (int k = 0; k < 50; k++) { auto d = draw(6, 49, e); if (d.size() != 6 || d.front() < 1 || d.back() > 49) return false; for (int i = 1; i < 6; i++) if (d[i] <= d[i - 1]) return false; } return true;')],
        ['draw(5, 5) is 1 to 5', block('std::mt19937 e(3); return draw(5, 5, e) == std::vector<int>{1, 2, 3, 4, 5};')],
      ],
    }),
    fnTask('expert', 'A loaded die', {
      prompt: 'Write a class `LoadedDie` with a constructor for a seed. `roll()` gives 6 in half of all cases, and the numbers 1 to 5 equally often in the rest. The engine is a private member.',
      headers: R,
      write: cpp`class LoadedDie {
public:
    explicit LoadedDie(unsigned seed) : engine_(seed) {}

    int roll() {
        int n = std::uniform_int_distribution<int>(1, 10)(engine_);
        return n > 5 ? 6 : n;
    }

private:
    std::mt19937 engine_;
};`,
      main: cpp`LoadedDie die(1);
int sixes = 0;
for (int i = 0; i < 1000; i++) {
    if (die.roll() == 6) {
        sixes++;
    }
}
std::cout << (sixes > 430 && sixes < 570 ? "about half" : "not half") << "\n";`,
      hint: 'Roll from 1 to 10. Everything above 5 counts as a 6.',
      shows: 'about half',
      tests: [
        ['1 to 5 come equally often', block('LoadedDie d(4); int c[7] = {}; for (int i = 0; i < 5000; i++) { int n = d.roll(); if (n < 1 || n > 6) return false; c[n]++; } for (int n = 1; n < 6; n++) if (c[n] < 400 || c[n] > 600) return false; return true;')],
        ['The same seed gives the same rolls', block('LoadedDie a(9), b(9); for (int i = 0; i < 50; i++) if (a.roll() != b.roll()) return false; return true;')],
      ],
    }),
    fnTask('expert', 'Pi by throwing darts', {
      prompt: 'Throw random darts at a square from 0 to 1 in both directions. The share that lies less than 1 away from the corner (0, 0) is a quarter of pi. Write `estimate_pi`, which throws `darts` darts and returns 4 times that share.',
      headers: R,
      write: cpp`double estimate_pi(int darts, std::mt19937& engine) {
    std::uniform_real_distribution<double> place(0, 1);
    int hits = 0;
    for (int i = 0; i < darts; i++) {
        double x = place(engine), y = place(engine);
        if (x * x + y * y < 1) {
            hits++;
        }
    }
    return 4.0 * hits / darts;
}`,
      main: cpp`std::mt19937 engine(1);
double pi = estimate_pi(100000, engine);
std::cout << (pi > 3.1 && pi < 3.2 ? "close to pi" : "far off") << "\n";`,
      hint: '`std::uniform_real_distribution<double> place(0, 1);`. A dart hits if `x * x + y * y < 1`.',
      shows: 'close to pi',
      tests: [['Close to pi with another seed too', block('std::mt19937 e(12); double p = estimate_pi(50000, e); return p > 3.08 && p < 3.2;')]],
    }),
  ],
  questions: [
    mc('What does `std::uniform_int_distribution<int> d(1, 6);` give?', ['1 to 6, both included', '1 to 5', '0 to 6', 'Only 1 or 6'], 0, 'Each of them equally often.'),
    mc('What is the seed?', ['The number from which the engine calculates all others', 'The largest number', 'The first roll', 'The number of rolls'], 0, 'Same seed, same numbers.', gives('1', cpp`std::mt19937 a(5), b(5);
std::cout << (a() == b());`, R)),
    mc('What is good about a fixed seed?', ['You can repeat a run exactly, which helps with testing', 'The numbers are more random', 'It is faster', 'Nothing'], 0, 'For a real game, take `std::random_device`.'),
    mc('Why is the engine handed on by reference?', ['A copy would give the same numbers again', 'It is too small', 'To save typing', 'It is const'], 0, 'The engine changes with every number.'),
    mc('Why must the engine not be made in the loop with a fixed seed?', ['It would give the same first number every time', 'It would be too random', 'It doesn\'t compile', 'It costs money'], 0, 'Make it once, before the loop.'),
    mc('What does `std::ranges::shuffle(v, engine)` do?', ['It puts v into a random order', 'It sorts v', 'It picks one value', 'It fills v with random numbers'], 0, 'No value gets lost, and none is added.'),
    mc('Are all sums of two dice equally common?', ['No, 7 is the most common', 'Yes', 'No, 12 is the most common', 'No, 1 is the most common'], 0, 'There are six ways to make a 7, but only one to make a 2.'),
    mc('What should you use for decimals from 0 to 1?', ['std::uniform_real_distribution<double>', 'std::uniform_int_distribution<int>', 'std::sqrt', 'std::shuffle'], 0, 'The name says it: "real" numbers.'),
    qShort('Which header has the engines and distributions? Write it without the brackets.', 'random', '`#include <random>`'),
  ],
})
