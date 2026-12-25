// Text and vectors: Counting with a vector. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, exampleWith, fnProgram, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const V = ['vector']
const CSV = ['cctype', 'string', 'vector']
export default makeTopic({
  id: 'counting_vectors',
  title: 'Counting with a vector',
  paragraphs: [
    'How often was each number of a die thrown? You could make six variables. Much better: one vector, in which the **index** is the thing you count.',
    exampleWith(V, cpp`std::vector<int> throws = {3, 6, 3, 1, 3};
std::vector<int> count(7, 0);
for (int t : throws) {
    count[t]++;
}
std::cout << "3 came " << count[3] << " times\n";`),
    'The vector has 7 places, although a die has only 6 sides, so that `count[6]` exists. Place 0 simply stays unused.',
    'The same works for letters, because every `char` has a number, and the letters follow one another. `c - \'a\'` is 0 for a, 1 for b, up to 25 for z:',
    exampleWith(['string', 'vector'], cpp`std::vector<int> count(26, 0);
for (char c : std::string("banana")) {
    count[c - 'a']++;
}
std::cout << count['a' - 'a'] << " a, " << count['n' - 'a'] << " n\n";`),
    'Back from the number to the letter: `static_cast<char>(\'a\' + i)`. In the same way, a digit such as `\'7\'` becomes the number 7 with `c - \'0\'`.',
    'First make sure that the character really is a letter: `std::islower(c)`. For a space, `c - \'a\'` would be negative and lead outside the vector.',
    'A vector of `bool` answers "have I seen this before?": `std::vector<bool> seen(100, false);`.',
    'This trick is very fast, since every value is looked at only once. It fits if the things you count are small whole numbers. For words, there is the map, which you will meet later.',
  ],
  sandboxCode: fnProgram(cpp`std::vector<int> letter_counts(const std::string& text) {
    std::vector<int> count(26, 0);
    for (char c : text) {
        if (std::isalpha(c)) {
            count[std::tolower(c) - 'a']++;
        }
    }
    return count;
}`, cpp`std::vector<int> count = letter_counts("Hello World");
for (int i = 0; i < 26; i++) {
    if (count[i] > 0) {
        std::cout << static_cast<char>('a' + i) << " " << std::string(count[i], '#') << "\n";
    }
}`, CSV),
  sandboxSnippets: [
    snippet('Seen before?', programWith(V, cpp`std::vector<bool> seen(10, false);
for (int n : {3, 7, 3}) {
    if (seen[n]) {
        std::cout << n << " again\n";
    }
    seen[n] = true;
}`)),
    snippet('Letters are numbers', programWith([], cpp`char c = 'c';
std::cout << c - 'a' << "\n";
std::cout << static_cast<char>(c + 1) << "\n";
std::cout << '7' - '0' << "\n";`)),
    snippet('One place too few', programWith(V, cpp`// Shows an error: a vector of size 6 ends at the index 5.
std::vector<int> count(6, 0);
int thrown = 6;
count[thrown]++;
std::cout << count[thrown] << "\n";`)),
  ],
  readMore: CPPREF('string/byte/isalpha', 'cppreference: std::isalpha'),
  challenges: [
    inMain('easy', 'Count the throws', {
      prompt: 'Read throws of a die (1 to 6) until the input ends. Show how often each number came: `1: 2` and so on, six lines.',
      headers: V,
      add: cpp`std::vector<int> count(7, 0);
int thrown = 0;
while (std::cin >> thrown) {
    count[thrown]++;
}
for (int i = 1; i <= 6; i++) {
    std::cout << i << ": " << count[i] << "\n";
}`,
      hint: '`std::vector<int> count(7, 0);` and in the loop `count[thrown]++;`.',
      input: '3 6 3 1 3\n',
      shows: '1: 1\n2: 0\n3: 3\n4: 0\n5: 0\n6: 1',
      again: { input: '6\n', shows: '1: 0\n2: 0\n3: 0\n4: 0\n5: 0\n6: 1' },
    }),
    fnTask('easy', 'The number of a letter', {
      prompt: 'Write `place_of`, which returns the place of a small letter in the alphabet: 1 for `a`, 26 for `z`.',
      write: cpp`int place_of(char letter) {
    return letter - 'a' + 1;
}`,
      main: cpp`std::cout << place_of('c') << "\n";`,
      hint: "`letter - 'a'` is 0 for a. Add 1.",
      shows: '3',
      calls: [["place_of('a')", 1], ["place_of('z')", 26]],
    }),
    fnTask('easy', 'And back again', {
      prompt: 'Write `letter_at`, which returns the small letter at a place in the alphabet, from 1 to 26, as a `char`.',
      write: cpp`char letter_at(int place) {
    return static_cast<char>('a' + place - 1);
}`,
      main: cpp`std::cout << letter_at(3) << "\n";`,
      hint: "Calculate `'a' + place - 1`, and turn it into a `char` with `static_cast<char>(...)`.",
      shows: 'c',
      calls: [['letter_at(1)', "'a'"], ['letter_at(26)', "'z'"]],
    }),
    fnTask('medium', 'All the letters', {
      prompt: 'Write `letter_counts`, which returns a vector of 26 counts, for a to z. Capital letters count as small ones, and everything else is left out.',
      headers: CSV,
      write: cpp`std::vector<int> letter_counts(const std::string& text) {
    std::vector<int> count(26, 0);
    for (char c : text) {
        if (std::isalpha(c)) {
            count[std::tolower(c) - 'a']++;
        }
    }
    return count;
}`,
      main: cpp`std::vector<int> count = letter_counts("Anna and Ben!");
std::cout << count[0] << " a, " << count['n' - 'a'] << " n\n";`,
      hint: "Ask `std::isalpha(c)` first. The index is `std::tolower(c) - 'a'`.",
      shows: '3 a, 4 n',
      calls: [['letter_counts("").size()', 26], ['letter_counts("zZ9 z")[25]', 3], ['letter_counts("...")[0]', 0]],
    }),
    fnTask('medium', 'Any repeats?', {
      prompt: 'Write `has_repeats`, which returns whether a number comes more than once. All numbers lie between 0 and 99. Go through the vector only once, with a vector of `bool`.',
      headers: V,
      write: cpp`bool has_repeats(const std::vector<int>& values) {
    std::vector<bool> seen(100, false);
    for (int n : values) {
        if (seen[n]) {
            return true;
        }
        seen[n] = true;
    }
    return false;
}`,
      main: cpp`std::cout << std::boolalpha << has_repeats({4, 8, 15, 8}) << "\n";`,
      hint: 'If `seen[n]` is already true, it is a repeat. Otherwise set it to true.',
      shows: 'true',
      calls: [['has_repeats({0, 99, 1})', false], ['has_repeats({99, 99})', true], ['has_repeats({})', false]],
    }),
    fnTask('medium', 'Does it use every letter?', {
      prompt: 'A pangram uses every letter of the alphabet at least once. Write `is_pangram`. Small and capital letters count the same.',
      headers: CSV,
      write: cpp`bool is_pangram(const std::string& text) {
    std::vector<bool> seen(26, false);
    for (char c : text) {
        if (std::isalpha(c)) {
            seen[std::tolower(c) - 'a'] = true;
        }
    }
    for (bool s : seen) {
        if (!s) {
            return false;
        }
    }
    return true;
}`,
      main: cpp`std::cout << std::boolalpha << is_pangram("The quick brown fox jumps over the lazy dog") << "\n";`,
      hint: 'Mark every letter you see in a vector of 26 `bool`. Afterwards, none may be false.',
      shows: 'true',
      calls: [['is_pangram("hello")', false], ['is_pangram("")', false], ['is_pangram("ABCDEFGHIJKLMNOPQRSTUVWXYZ")', true], ['is_pangram("abcdefghijklmnopqrstuvwxy")', false]],
    }),
    fnTask('hard', 'The secret writing of Caesar', {
      prompt: 'Write `caesar`, which moves every letter on by some places in the alphabet. After z comes a again. Small letters stay small, capital ones capital, and everything else stays as it is. The shift is between 0 and 25.',
      headers: ['cctype', 'string'],
      write: cpp`std::string caesar(const std::string& text, int shift) {
    std::string result;
    for (char c : text) {
        if (std::islower(c)) {
            result += static_cast<char>('a' + (c - 'a' + shift) % 26);
        } else if (std::isupper(c)) {
            result += static_cast<char>('A' + (c - 'A' + shift) % 26);
        } else {
            result += c;
        }
    }
    return result;
}`,
      main: cpp`std::cout << caesar("Hello, xyz!", 3) << "\n";
std::cout << caesar(caesar("Tea", 5), 21) << "\n";`,
      hint: "Turn the letter into 0 to 25, add the shift, take `% 26`, and go back: `'a' + (c - 'a' + shift) % 26`.",
      shows: 'Khoor, abc!\nTea',
      calls: [['caesar("abc", 0)', '"abc"'], ['caesar("Zz", 1)', '"Aa"'], ['caesar("", 9)', '""']],
    }),
    fnTask('hard', 'The first that stands alone', {
      prompt: 'Write `first_single`, which returns the first letter that comes only once in a word of small letters, or `?` if there is none: in `"teepot"` it is `p`.',
      headers: ['string', 'vector'],
      write: cpp`char first_single(const std::string& word) {
    std::vector<int> count(26, 0);
    for (char c : word) {
        count[c - 'a']++;
    }
    for (char c : word) {
        if (count[c - 'a'] == 1) {
            return c;
        }
    }
    return '?';
}`,
      main: cpp`std::cout << first_single("teepot") << "\n";`,
      hint: 'Go through the word twice: first count, then look for the first letter whose count is 1.',
      shows: 'p',
      calls: [['first_single("aabb")', "'?'"], ['first_single("")', "'?'"], ['first_single("x")', "'x'"], ['first_single("noon")', "'?'"]],
    }),
    fnTask('expert', 'The sieve', {
      prompt: 'Write `primes_up_to`, which returns all prime numbers up to a limit, with the sieve of Eratosthenes. Mark all numbers as possible. Then take each number from 2 on: if it isn\'t crossed out, it is prime, and you cross out all its multiples.',
      headers: V,
      write: cpp`std::vector<int> primes_up_to(int limit) {
    std::vector<int> primes;
    std::vector<bool> crossed(limit + 1, false);
    for (int n = 2; n <= limit; n++) {
        if (crossed[n]) {
            continue;
        }
        primes.push_back(n);
        for (int m = 2 * n; m <= limit; m += n) {
            crossed[m] = true;
        }
    }
    return primes;
}`,
      main: cpp`for (int p : primes_up_to(30)) {
    std::cout << p << " ";
}
std::cout << "\n";`,
      hint: 'A `std::vector<bool> crossed(limit + 1, false);`. The multiples of `n` are `2 * n`, `3 * n` and so on: a loop with `m += n`. The limit is 0 or more.',
      shows: '2 3 5 7 11 13 17 19 23 29',
      calls: [['primes_up_to(1).empty()', true], ['primes_up_to(0).empty()', true], ['primes_up_to(2)', 'std::vector<int>{2}'], ['primes_up_to(1000).size()', 168]],
    }),
    fnTask('expert', 'Counting sort', {
      prompt: 'If all numbers are small, you can sort without comparing. Write `counting_sort` for numbers from 0 to 100: count how often each comes, then write them back in order into the caller\'s vector.',
      headers: V,
      write: cpp`void counting_sort(std::vector<int>& values) {
    std::vector<int> count(101, 0);
    for (int n : values) {
        count[n]++;
    }
    values.clear();
    for (int n = 0; n <= 100; n++) {
        for (int i = 0; i < count[n]; i++) {
            values.push_back(n);
        }
    }
}`,
      main: cpp`std::vector<int> marks = {71, 100, 0, 71, 45};
counting_sort(marks);
for (int m : marks) {
    std::cout << m << " ";
}
std::cout << "\n";`,
      hint: 'After counting, clear the vector. Then add every number from 0 to 100 as often as it was counted.',
      shows: '0 45 71 71 100',
      tests: [after('std::vector<int> v = {3, 1, 3, 2}', 'counting_sort(v)', 'v == std::vector<int>{1, 2, 3, 3}'), after('std::vector<int> v', 'counting_sort(v)', 'v.empty()')],
    }),
  ],
  questions: [
    mc('Why has the vector for a die 7 places?', ['So that the index 6 exists', 'A die has 7 sides', 'It is a mistake', 'Vectors need an odd size'], 0, 'Place 0 stays unused.'),
    mc("What is `'d' - 'a'`?", ['3', '4', "'c'", '0'], 0, 'a is 0, b is 1, c is 2, d is 3.', gives('3', "std::cout << 'd' - 'a';")),
    mc("What does `static_cast<char>('a' + 4)` give?", ["'e'", "'d'", '101', "'4'"], 0, 'Four letters after a.', gives('e', "std::cout << static_cast<char>('a' + 4);")),
    mc("What does `'7' - '0'` give?", ['7', '70', "'7'", '0'], 0, 'The digits follow one another too.', gives('7', "std::cout << '7' - '0';")),
    mc('What would happen with a space and `count[c - \'a\']`?', ['The index is negative, so it lies outside', 'It counts as a', 'It counts as z', 'Nothing'], 0, 'Ask first whether it is a letter.'),
    mc('What is `std::vector<bool> seen(100, false);` good for?', ['Remembering which numbers up to 99 have come', 'Counting up to 100', 'Sorting', 'Keeping 100 texts'], 0, 'One yes or no for each number.'),
    mc('When does counting by index NOT fit?', ['When you count words', 'When you count throws of a die', 'When you count letters', 'When you count marks from 0 to 100'], 0, 'A word is no small whole number.'),
    mc('What does this show?\n```\nstd::vector<int> count(4, 0);\nfor (int n : {1, 3, 1}) { count[n]++; }\nfor (int c : count) { std::cout << c; }\n```', ['0201', '2010', '113', '0211'], 0, 'No 0, two times 1, no 2, one 3.', gives('0201', cpp`std::vector<int> count(4, 0);
for (int n : {1, 3, 1}) { count[n]++; }
for (int c : count) { std::cout << c; }`, V)),
    qShort('How many places does a vector need for the counts of all small English letters?', '26', 'From a to z.'),
  ],
})
