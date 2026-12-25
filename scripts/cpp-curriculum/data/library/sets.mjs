// The standard library: Sets. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fnExample, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const SS = ['set', 'string']
export default makeTopic({
  id: 'sets',
  title: 'Each only once',
  paragraphs: [
    'A `std::set` is a collection in which every value exists only once. It is like a map with keys and no values, and it is sorted too.',
    exampleWith(SS, cpp`std::set<std::string> guests = {"Kim", "Ana"};
guests.insert("Ben");
guests.insert("Ana");
std::cout << guests.size() << "\n";
for (const std::string& g : guests) {
    std::cout << g << " ";
}
std::cout << "\n";`),
    'The second `"Ana"` changed nothing. `insert` even tells you whether something was new: `guests.insert("Ana").second` is `false`.',
    'You ask with `contains`, and remove with `erase`, as in a map. There is no index: `guests[0]` doesn\'t exist.',
    'A vector becomes a set in one line, and so you get rid of all repeats: `std::set<int> once(v.begin(), v.end());`.',
    fnExample(cpp`std::size_t different(const std::vector<int>& v) {
    return std::set<int>(v.begin(), v.end()).size();
}`, cpp`std::cout << different({3, 1, 3, 3, 1}) << "\n";`, ['set', 'vector']),
    'Sets answer questions such as: What do two lists have in common? What is missing? Have I been here before?',
    'Your own structs can be in a set too, if C++ can compare them with `<`. The line `auto operator<=>(const Point&) const = default;` is enough.',
  ],
  sandboxCode: programWith(['set'], cpp`std::set<int> seen;
for (int n : {4, 7, 4, 9, 7}) {
    if (seen.insert(n).second) {
        std::cout << n << " is new\n";
    } else {
        std::cout << n << " was here before\n";
    }
}`),
  sandboxSnippets: [
    snippet('In common', programWith(SS, cpp`std::set<std::string> ana = {"tea", "cake", "soup"}, ben = {"soup", "tea"};
for (const std::string& s : ana) {
    if (ben.contains(s)) {
        std::cout << s << "\n";
    }
}`)),
    snippet('Smallest and largest', programWith(['set'], cpp`std::set<int> s = {5, 2, 9};
std::cout << *s.begin() << " " << *s.rbegin() << "\n";`)),
    snippet('No index', programWith(['set'], cpp`// Shows an error: a set has no index.
std::set<int> s = {5, 2, 9};
std::cout << s[0] << "\n";`)),
  ],
  readMore: CPPREF('container/set', 'cppreference: std::set'),
  challenges: [
    inMain('easy', 'How many different ones?', {
      prompt: 'Read whole numbers until the input ends, and show how many **different** ones there were.',
      headers: ['set'],
      add: cpp`std::set<int> numbers;
int n = 0;
while (std::cin >> n) {
    numbers.insert(n);
}
std::cout << numbers.size() << "\n";`,
      hint: 'Insert everything into a `std::set<int>`. Repeats disappear by themselves.',
      input: '4 7 4 9 7\n',
      shows: '3',
      again: [{ input: '', shows: '0' }, { input: '1 1 1\n', shows: '1' }],
    }),
    inMain('easy', 'Is there a seat?', {
      prompt: 'The set holds the seats that are taken. Read a seat number and show `taken` or `free`.',
      headers: ['set'],
      given: cpp`std::set<int> taken = {3, 7, 8, 12};
int seat = 0;
std::cin >> seat;`,
      add: cpp`std::cout << (taken.contains(seat) ? "taken" : "free") << "\n";`,
      hint: '`taken.contains(seat)`',
      input: '7\n',
      shows: 'taken',
      again: { input: '9\n', shows: 'free' },
    }),
    inMain('easy', 'Sorted, without repeats', {
      prompt: 'Show the words in the order of the alphabet, each only once, one per line. A set can be made right from the vector.',
      headers: ['set', 'string', 'vector'],
      given: cpp`std::vector<std::string> words = {"tea", "milk", "tea", "bread"};`,
      add: cpp`std::set<std::string> once(words.begin(), words.end());
for (const std::string& word : once) {
    std::cout << word << "\n";
}`,
      hint: '`std::set<std::string> once(words.begin(), words.end());`',
      shows: 'bread\nmilk\ntea',
      again: { swap: [['"milk"', '"bread"']], shows: 'bread\ntea' },
    }),
    fnTask('medium', 'In common', {
      prompt: 'Write `in_both`, which returns the set of all values that are in both sets.',
      headers: SS,
      write: cpp`std::set<std::string> in_both(const std::set<std::string>& a, const std::set<std::string>& b) {
    std::set<std::string> result;
    for (const std::string& s : a) {
        if (b.contains(s)) {
            result.insert(s);
        }
    }
    return result;
}`,
      main: cpp`for (const std::string& s : in_both({"tea", "cake", "soup"}, {"soup", "tea", "nuts"})) {
    std::cout << s << "\n";
}`,
      hint: 'Go through the first set, and insert what `b.contains` too.',
      shows: 'soup\ntea',
      calls: [['in_both({}, {"a"}).empty()', true], ['in_both({"a"}, {"b"}).empty()', true], ['in_both({"a", "b"}, {"b"}).size()', 1]],
    }),
    fnTask('medium', 'What is missing?', {
      prompt: 'Write `missing`, which returns what is needed for a recipe, but isn\'t in the kitchen.',
      headers: SS,
      write: cpp`std::set<std::string> missing(const std::set<std::string>& needed, const std::set<std::string>& kitchen) {
    std::set<std::string> result = needed;
    for (const std::string& s : kitchen) {
        result.erase(s);
    }
    return result;
}`,
      main: cpp`for (const std::string& s : missing({"flour", "eggs", "milk"}, {"milk", "salt"})) {
    std::cout << s << "\n";
}`,
      hint: 'Take a copy of the needed things, and erase everything the kitchen has. `erase` does nothing if it isn\'t there.',
      shows: 'eggs\nflour',
      calls: [['missing({"a"}, {"a"}).empty()', true], ['missing({}, {"a"}).empty()', true], ['missing({"a", "b"}, {}).size()', 2]],
    }),
    fnTask('medium', 'The first repeat', {
      prompt: 'Write `first_repeat`, which returns the first number that has come before, or -1 if there is none. In {5, 1, 4, 1, 5} it is 1.',
      headers: ['set', 'vector'],
      write: cpp`int first_repeat(const std::vector<int>& values) {
    std::set<int> seen;
    for (int n : values) {
        if (!seen.insert(n).second) {
            return n;
        }
    }
    return -1;
}`,
      main: cpp`std::cout << first_repeat({5, 1, 4, 1, 5}) << "\n";`,
      hint: 'Keep all numbers you have seen in a set. `seen.insert(n).second` is `false` if it was there already.',
      shows: '1',
      calls: [['first_repeat({1, 2, 3})', -1], ['first_repeat({})', -1], ['first_repeat({7, 7})', 7]],
    }),
    fnTask('hard', 'Where has the robot been?', {
      prompt: 'A robot starts at (0, 0) and follows a text of `U`, `D`, `L` and `R` (y up and down, x left and right). Write `places`, which returns how many different places it has visited, the start included. Teach `Point` to be in a set.',
      headers: ['compare', 'set', 'string'],
      write: cpp`struct Point {
    int x = 0;
    int y = 0;

    auto operator<=>(const Point&) const = default;
};

std::size_t places(const std::string& way) {
    Point p;
    std::set<Point> visited = {p};
    for (char c : way) {
        switch (c) {
            case 'U': p.y++; break;
            case 'D': p.y--; break;
            case 'L': p.x--; break;
            case 'R': p.x++; break;
        }
        visited.insert(p);
    }
    return visited.size();
}`,
      main: cpp`std::cout << places("RRULDD") << "\n";`,
      hint: 'A `std::set<Point>` needs `<` for points: `auto operator<=>(const Point&) const = default;`. Insert the place after each step.',
      shows: '6',
      calls: [['places("")', 1], ['places("LRLRLR")', 2], ['places("URDL")', 4]],
    }),
    fnTask('hard', 'The lottery', {
      prompt: 'Write `is_valid`, which returns whether a ticket has exactly 6 different numbers from 1 to 49, and `hits`, which returns how many numbers of the ticket were drawn.',
      headers: ['set', 'vector'],
      write: cpp`bool is_valid(const std::vector<int>& ticket) {
    std::set<int> numbers(ticket.begin(), ticket.end());
    return ticket.size() == 6 && numbers.size() == 6 && *numbers.begin() >= 1 && *numbers.rbegin() <= 49;
}

int hits(const std::vector<int>& ticket, const std::set<int>& drawn) {
    int count = 0;
    for (int n : ticket) {
        if (drawn.contains(n)) {
            count++;
        }
    }
    return count;
}`,
      main: cpp`std::vector<int> ticket = {3, 11, 17, 28, 33, 49};
std::cout << std::boolalpha << is_valid(ticket) << " " << hits(ticket, {1, 11, 28, 30, 33, 40}) << "\n";`,
      hint: 'Make a set of the ticket. If it has 6 values too, there is no repeat. A loop can check the range of each number.',
      shows: 'true 3',
      calls: [['is_valid({1, 2, 3, 4, 5, 5})', false], ['is_valid({1, 2, 3, 4, 5})', false], ['is_valid({0, 2, 3, 4, 5, 6})', false], ['is_valid({1, 2, 3, 4, 5, 50})', false], ['hits({1, 2}, {})', 0]],
    }),
    fnTask('expert', 'The word chain', {
      prompt: 'Write `is_chain`, which checks a word chain: every word begins with the last letter of the one before, and no word comes twice. All words have at least one letter, all of them small.',
      headers: ['set', 'string', 'vector'],
      write: cpp`bool is_chain(const std::vector<std::string>& words) {
    std::set<std::string> used;
    char last = '\0';
    for (const std::string& word : words) {
        if (!used.insert(word).second) {
            return false;
        }
        if (last != '\0' && word.front() != last) {
            return false;
        }
        last = word.back();
    }
    return true;
}`,
      main: cpp`std::cout << std::boolalpha << is_chain({"tea", "apple", "egg", "goat"}) << "\n";`,
      hint: 'Two reasons for `false`: the word is in the set already, or its first letter isn\'t the last one of the word before. For the first word, there is no word before.',
      shows: 'true',
      calls: [['is_chain({"tea", "ant", "tea"})', false], ['is_chain({"tea", "milk"})', false], ['is_chain({})', true], ['is_chain({"x"})', true]],
    }),
    fnTask('expert', 'The longest run', {
      prompt: 'Write `longest_run`, which returns how many numbers follow one another without a gap at most, no matter in which order they stand: {10, 4, 20, 1, 3, 2} has 1, 2, 3, 4, so 4. A set brings them in order.',
      headers: ['set', 'vector'],
      write: cpp`int longest_run(const std::vector<int>& values) {
    std::set<int> sorted(values.begin(), values.end());
    int longest = 0, run = 0, before = 0;
    for (int n : sorted) {
        run = run > 0 && n == before + 1 ? run + 1 : 1;
        before = n;
        if (run > longest) {
            longest = run;
        }
    }
    return longest;
}`,
      main: cpp`std::cout << longest_run({10, 4, 20, 1, 3, 2}) << "\n";`,
      hint: 'Go through the set, and compare each number with the one before. If it is exactly 1 larger, the run goes on, otherwise it begins again at 1.',
      shows: '4',
      calls: [['longest_run({})', 0], ['longest_run({5})', 1], ['longest_run({1, 2, 2, 3})', 3], ['longest_run({-1, 0, 1})', 3], ['longest_run({1, 3, 5})', 1]],
    }),
  ],
  questions: [
    mc('What is special about a `std::set`?', ['Every value exists only once', 'It has an index', 'It keeps the order of adding', 'It holds only numbers'], 0, 'And it is sorted.', gives('2', cpp`std::set<int> s = {1, 2, 2, 1};
std::cout << s.size();`, ['set'])),
    mc('What does `s.insert(5)` do if 5 is in it already?', ['Nothing', 'It adds a second 5', 'An error', 'It removes the 5'], 0, 'And `.second` of its answer is `false`.'),
    mc('How do you remove repeats from a vector `v`?', ['std::set<int> once(v.begin(), v.end());', 'v.unique();', 'v.erase();', 'std::set<int> once = v;'], 0, 'The set takes only one of each.', gives('3', cpp`std::vector<int> v = {5, 5, 1, 2};
std::set<int> once(v.begin(), v.end());
std::cout << once.size();`, ['set', 'vector'])),
    mc('What does `s[0]` give for a set?', ['It doesn\'t compile', 'The smallest value', 'The first one added', '0'], 0, 'A set has no index.'),
    mc('In which order does a loop go through {3, 1, 2} in a set?', ['1 2 3', '3 1 2', '3 2 1', 'Any'], 0, 'Sorted, from small to large.', gives('123', cpp`std::set<int> s = {3, 1, 2};
for (int n : s) { std::cout << n; }`, ['set'])),
    mc('What must your own struct have to be in a set?', ['C++ must be able to compare it with <', 'A name', 'A constructor', 'Nothing'], 0, '`<=>` with `= default` is enough.'),
    mc('Which question suits a set best?', ['Have I seen this before?', 'What is the fifth value?', 'How often did it come?', 'What was added last?'], 0, 'For "how often", take a map.'),
    mc('What does `a` minus `b` mean for two sets?', ['All values of a that aren\'t in b', 'The sizes subtracted', 'All values of both', 'The smallest value'], 0, 'As in "what is missing?".'),
    qShort('Which function asks whether a value is in a set? Write only its name.', 'contains', '`s.contains(5)`'),
  ],
})
