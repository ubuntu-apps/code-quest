// Text and vectors: Putting things in order. Lesson, Try-it snippets, challenges and quiz.
import { after, avoids, cpp, CPPREF, exampleWith, fnExample, fnGives, fnProgram, fnTask, gives, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const V = ['vector']
const VS = ['string', 'vector']
const byHand = ['Sorts by hand', avoids('std::sort')]
export default makeTopic({
  id: 'sorting',
  title: 'Putting things in order',
  paragraphs: [
    'A sorted list is easier to read, and faster to search. C++ can sort for you with one line:',
    exampleWith(['algorithm', 'vector'], cpp`std::vector<int> v = {5, 2, 9, 1};
std::sort(v.begin(), v.end());
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`),
    '`std::sort` comes from `<algorithm>` and wants a start and an end. It is very fast, and works for texts too, in the order of the alphabet.',
    'Still, every programmer should have written a sort once. **Selection sort** is easy to understand: find the smallest value and swap it to the front. Then do the same with the rest.',
    fnExample(cpp`void selection_sort(std::vector<int>& v) {
    for (std::size_t start = 0; start < v.size(); start++) {
        std::size_t smallest = start;
        for (std::size_t i = start + 1; i < v.size(); i++) {
            if (v[i] < v[smallest]) {
                smallest = i;
            }
        }
        std::swap(v[start], v[smallest]);
    }
}`, cpp`std::vector<int> v = {5, 2, 9, 1};
selection_sort(v);
std::cout << v[0] << v[1] << v[2] << v[3] << "\n";`, V),
    '**Insertion sort** works as you sort playing cards: take one after the other, and move it to the left until it fits. If the list is nearly in order already, it is very quick.',
    'Both compare nearly every value with every other one. For 10 values that is nothing, but for a million it would take hours, and `std::sort` needs less than a second. So: write your own to learn, and use the ready one in real programs.',
    'Once a list is in order, many questions become simple: the smallest is at the front, the largest at the back, equal ones stand side by side, and the **median** is in the middle.',
  ],
  sandboxCode: fnProgram(cpp`void show(const std::vector<std::string>& list) {
    for (const std::string& s : list) {
        std::cout << s << " ";
    }
    std::cout << "\n";
}`, cpp`std::vector<std::string> names = {"Kim", "Ana", "Zoe", "Ben"};
std::sort(names.begin(), names.end());
show(names);`, ['algorithm', 'string', 'vector']),
  sandboxSnippets: [
    snippet('Watch it work', fnProgram(cpp`void show(const std::vector<int>& v) {
    for (int n : v) {
        std::cout << n << " ";
    }
    std::cout << "\n";
}`, cpp`std::vector<int> v = {4, 3, 1, 2};
for (std::size_t start = 0; start < v.size(); start++) {
    std::size_t smallest = start;
    for (std::size_t i = start + 1; i < v.size(); i++) {
        if (v[i] < v[smallest]) {
            smallest = i;
        }
    }
    std::swap(v[start], v[smallest]);
    show(v);
}`, V)),
    snippet('The other way round', programWith(['algorithm', 'vector'], cpp`std::vector<int> v = {5, 2, 9};
std::sort(v.rbegin(), v.rend());
std::cout << v[0] << " " << v[1] << " " << v[2] << "\n";`)),
    snippet('Capital letters first', programWith(['algorithm', 'string', 'vector'], cpp`std::vector<std::string> v = {"banana", "Cherry", "apple"};
std::sort(v.begin(), v.end());
std::cout << v[0] << " " << v[1] << " " << v[2] << "\n";`)),
  ],
  readMore: CPPREF('algorithm/sort', 'cppreference: std::sort'),
  challenges: [
    fnTask('easy', 'With one line', {
      prompt: 'Write `in_order`, which takes a vector of `int` by `const` reference and returns a sorted copy. The caller\'s vector stays as it is.',
      headers: ['algorithm', 'vector'],
      write: cpp`std::vector<int> in_order(const std::vector<int>& values) {
    std::vector<int> result = values;
    std::sort(result.begin(), result.end());
    return result;
}`,
      main: cpp`std::vector<int> v = {5, 2, 9};
for (int n : in_order(v)) {
    std::cout << n << " ";
}
std::cout << "\n" << v[0] << "\n";`,
      hint: 'Copy first, then `std::sort(result.begin(), result.end());`.',
      shows: '2 5 9\n5',
      calls: [['in_order({3, 1, 2, 1})', 'std::vector<int>{1, 1, 2, 3}'], ['in_order({}).empty()', true]],
    }),
    fnTask('easy', 'Where is the smallest?', {
      prompt: 'Write `smallest_from`, which returns the index of the smallest value from index `start` on. If two are equal, the first one counts. This is the heart of selection sort.',
      headers: V,
      write: cpp`std::size_t smallest_from(const std::vector<int>& v, std::size_t start) {
    std::size_t smallest = start;
    for (std::size_t i = start + 1; i < v.size(); i++) {
        if (v[i] < v[smallest]) {
            smallest = i;
        }
    }
    return smallest;
}`,
      main: cpp`std::cout << smallest_from({1, 9, 4, 6}, 1) << "\n";`,
      hint: 'Like the search for the largest, but with `<`, and starting at `start`.',
      shows: '2',
      calls: [['smallest_from({1, 9, 4, 6}, 0)', 0], ['smallest_from({1, 9, 4, 6}, 3)', 3], ['smallest_from({5, 2, 2}, 0)', 1]],
    }),
    fnTask('easy', 'First and last in the alphabet', {
      prompt: 'Read words until the input ends. Show the first and the last one in the order of the alphabet, each on its own line. There is at least one.',
      headers: ['algorithm', 'string', 'vector'],
      starter: programWith(['algorithm', 'string', 'vector'], cpp`std::vector<std::string> words;
`),
      answer: programWith(['algorithm', 'string', 'vector'], cpp`std::vector<std::string> words;
std::string word;
while (std::cin >> word) {
    words.push_back(word);
}
std::sort(words.begin(), words.end());
std::cout << words.front() << "\n" << words.back() << "\n";`),
      hint: 'Collect them in the vector, sort it, and show `front()` and `back()`.',
      input: 'pear apple plum fig\n',
      shows: 'apple\nplum',
      again: { input: 'tea\n', shows: 'tea\ntea' },
    }),
    fnTask('medium', 'Selection sort', {
      prompt: 'Write `selection_sort` yourself: for every place from the start, find the smallest of the rest and swap it there.',
      headers: V,
      write: cpp`void selection_sort(std::vector<int>& v) {
    for (std::size_t start = 0; start < v.size(); start++) {
        std::size_t smallest = start;
        for (std::size_t i = start + 1; i < v.size(); i++) {
            if (v[i] < v[smallest]) {
                smallest = i;
            }
        }
        std::swap(v[start], v[smallest]);
    }
}`,
      main: cpp`std::vector<int> v = {5, 2, 9, 1, 5};
selection_sort(v);
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'Two loops. The inner one finds the index of the smallest, and after it comes `std::swap(v[start], v[smallest]);`.',
      shows: '1 2 5 5 9',
      tests: [after('std::vector<int> v = {3, 2, 1, 0}', 'selection_sort(v)', 'v == std::vector<int>{0, 1, 2, 3}'), after('std::vector<int> v', 'selection_sort(v)', 'v.empty()'), byHand],
    }),
    fnTask('medium', 'The median', {
      prompt: 'Write `median`, which returns the middle value of the sorted numbers. With an even count, it is the average of the two in the middle. The vector is never empty and must not be changed.',
      headers: ['algorithm', 'vector'],
      write: cpp`double median(std::vector<int> values) {
    std::sort(values.begin(), values.end());
    std::size_t middle = values.size() / 2;
    if (values.size() % 2 == 1) {
        return values[middle];
    }
    return (values[middle - 1] + values[middle]) / 2.0;
}`,
      main: cpp`std::cout << median({9, 1, 5}) << " " << median({4, 1, 3, 2}) << "\n";`,
      hint: 'You need a sorted copy, so take the parameter **by copy** and sort it. The middle is `size() / 2`, and for an even count also the one before.',
      shows: '5 2.5',
      calls: [['median({7})', 7], ['median({1, 2})', 1.5], ['median({5, 5, 1, 1, 3})', 3]],
    }),
    fnTask('medium', 'The three best', {
      prompt: 'Write `top_three`, which returns the three largest values, the largest first. With fewer than three values, return all of them, also the largest first.',
      headers: ['algorithm', 'vector'],
      write: cpp`std::vector<int> top_three(std::vector<int> values) {
    std::sort(values.rbegin(), values.rend());
    if (values.size() > 3) {
        values.resize(3);
    }
    return values;
}`,
      main: cpp`for (int n : top_three({40, 95, 71, 88, 60})) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: '`std::sort(values.rbegin(), values.rend());` sorts from large to small. Then `values.resize(3);`, but only if there are more.',
      shows: '95 88 71',
      calls: [['top_three({1, 2})', 'std::vector<int>{2, 1}'], ['top_three({})', 'std::vector<int>{}'], ['top_three({5, 5, 5, 5})', 'std::vector<int>{5, 5, 5}']],
    }),
    fnTask('hard', 'Insertion sort', {
      prompt: 'Write `insertion_sort`: take one value after the other, from index 1 on, and swap it to the left as long as its left neighbour is larger.',
      headers: V,
      write: cpp`void insertion_sort(std::vector<int>& v) {
    for (std::size_t i = 1; i < v.size(); i++) {
        for (std::size_t j = i; j > 0 && v[j - 1] > v[j]; j--) {
            std::swap(v[j - 1], v[j]);
        }
    }
}`,
      main: cpp`std::vector<int> v = {5, 2, 9, 1, 5};
insertion_sort(v);
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: 'The inner loop begins at `j = i` and goes on while `j > 0 && v[j - 1] > v[j]`. Check `j > 0` first, so that you never look at index -1.',
      shows: '1 2 5 5 9',
      tests: [after('std::vector<int> v = {4, 3, 2, 1}', 'insertion_sort(v)', 'v == std::vector<int>{1, 2, 3, 4}'), after('std::vector<int> v', 'insertion_sort(v)', 'v.empty()'), byHand],
    }),
    fnTask('hard', 'Two lists stay together', {
      prompt: 'Write `sort_by_points`, which sorts the points from large to small and moves the names along, so that every name keeps its points. Both vectors have the same size.',
      headers: VS,
      write: cpp`void sort_by_points(std::vector<std::string>& names, std::vector<int>& points) {
    for (std::size_t start = 0; start < points.size(); start++) {
        std::size_t best = start;
        for (std::size_t i = start + 1; i < points.size(); i++) {
            if (points[i] > points[best]) {
                best = i;
            }
        }
        std::swap(points[start], points[best]);
        std::swap(names[start], names[best]);
    }
}`,
      main: cpp`std::vector<std::string> names = {"Ana", "Ben", "Kim"};
std::vector<int> points = {71, 88, 64};
sort_by_points(names, points);
for (std::size_t i = 0; i < names.size(); i++) {
    std::cout << names[i] << " " << points[i] << "\n";
}`,
      hint: 'Selection sort with the largest first. Whenever you swap two points, swap the names at the same indexes too. (With structs, in the next quest, this gets much easier.)',
      shows: 'Ben 88\nAna 71\nKim 64',
      tests: [after('std::vector<std::string> n = {"a", "b", "c"}; std::vector<int> p = {1, 2, 3}', 'sort_by_points(n, p)', 'n[0] == "c" && n[1] == "b" && p[2] == 1')],
    }),
    fnTask('expert', 'The same letters', {
      prompt: 'Two words are anagrams if they have the same letters in another order, such as `listen` and `Silent`. Write `is_anagram`. Small and capital letters count as the same, and spaces don\'t count.',
      headers: ['algorithm', 'cctype', 'string'],
      write: cpp`std::string sorted_letters(const std::string& text) {
    std::string letters;
    for (char c : text) {
        if (c != ' ') {
            letters += static_cast<char>(std::tolower(c));
        }
    }
    std::sort(letters.begin(), letters.end());
    return letters;
}

bool is_anagram(const std::string& a, const std::string& b) {
    return sorted_letters(a) == sorted_letters(b);
}`,
      main: cpp`std::cout << std::boolalpha << is_anagram("listen", "Silent") << "\n";`,
      hint: 'A string can be sorted just like a vector. After sorting, the letters of anagrams are equal.',
      shows: 'true',
      calls: [['is_anagram("Dormitory", "dirty room")', true], ['is_anagram("aab", "abb")', false], ['is_anagram("", " ")', true], ['is_anagram("tea", "team")', false]],
    }),
    fnTask('expert', 'The most common value', {
      prompt: 'Write `most_common`, which returns the value that comes most often. If several come equally often, return the smallest of them. The vector is never empty. Sorting it first puts equal values side by side.',
      headers: ['algorithm', 'vector'],
      write: cpp`int most_common(std::vector<int> values) {
    std::sort(values.begin(), values.end());
    int best = values[0], most = 0, run = 0;
    for (std::size_t i = 0; i < values.size(); i++) {
        if (i > 0 && values[i] == values[i - 1]) {
            run++;
        } else {
            run = 1;
        }
        if (run > most) {
            most = run;
            best = values[i];
        }
    }
    return best;
}`,
      main: cpp`std::cout << most_common({4, 7, 4, 9, 7, 4}) << "\n";`,
      hint: 'After sorting, count how long each run of equal values is. A longer run than all before is the new best. With `>`, the smallest value wins when runs are equal.',
      shows: '4',
      calls: [['most_common({3})', 3], ['most_common({5, 1, 5, 1})', 1], ['most_common({-2, -2, 0})', -2], ['most_common({9, 8, 8})', 8]],
    }),
  ],
  questions: [
    mc('What does `std::sort(v.begin(), v.end())` do?', ['It puts the values of v in order', 'It returns a sorted copy', 'It shows the values in order', 'It turns v round'], 0, 'The vector itself is changed.', gives('125', cpp`std::vector<int> v = {5, 1, 2};
std::sort(v.begin(), v.end());
for (int n : v) { std::cout << n; }`, ['algorithm', 'vector'])),
    mc('Which header do you need for `std::sort`?', ['<algorithm>', '<vector>', '<sort>', '<cmath>'], 0, 'Many more ready functions live there.'),
    mc('How does selection sort work?', ['It finds the smallest of the rest and swaps it to the front', 'It swaps all neighbours once', 'It throws the values away and adds new ones', 'It looks in the middle first'], 0, 'Place after place, from the start.'),
    mc('{4, 3, 1, 2} after the **first** round of selection sort?', ['{1, 3, 4, 2}', '{1, 2, 3, 4}', '{3, 4, 1, 2}', '{1, 4, 3, 2}'], 0, 'The 1 and the 4 have changed places.'),
    mc('When is insertion sort especially quick?', ['When the list is nearly in order', 'When the list is long and mixed', 'When all numbers are negative', 'Never'], 0, 'Then nearly nothing has to move.'),
    mc('Why use `std::sort` in real programs?', ['It is tested and much faster for long lists', 'It is the only one that works', 'It needs no header', 'It keeps the old order as well'], 0, 'Writing your own is for learning.'),
    mc('In a sorted vector, where is the largest value?', ['v.back()', 'v.front()', 'v[v.size()]', 'In the middle'], 0, 'And the smallest is at the front.'),
    mc('What order does sorting give {"b", "A", "a"}?', ['A a b', 'a A b', 'a b A', 'b a A'], 0, 'Capital letters come before the small ones.', fnGives('Aab', 'void nothing() {}', cpp`std::vector<std::string> v = {"b", "A", "a"};
std::sort(v.begin(), v.end());
std::cout << v[0] << v[1] << v[2];`, ['algorithm', 'string', 'vector'])),
    qShort('What is the median of 8, 1 and 3?', '3', 'In order: 1, 3, 8. The middle one counts.'),
  ],
})
