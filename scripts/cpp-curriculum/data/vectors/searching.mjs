// Text and vectors: Finding things. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const V = ['vector']
const VS = ['string', 'vector']
export default makeTopic({
  id: 'searching',
  title: 'Finding things',
  paragraphs: [
    'Is it in there? Where? Which is the largest? These questions come up all the time, and each has its pattern.',
    '**Where is it?** Return the index as soon as you find it, and -1 after the loop. An index is never negative, so -1 is a clear "not there".',
    fnExample(cpp`int find(const std::vector<int>& values, int wanted) {
    for (std::size_t i = 0; i < values.size(); i++) {
        if (values[i] == wanted) {
            return static_cast<int>(i);
        }
    }
    return -1;
}`, cpp`std::cout << find({8, 5, 9}, 9) << "\n";
std::cout << find({8, 5, 9}, 7) << "\n";`, V),
    '**Where is the largest?** It is often better to remember the index than the value. From the index you get the value, but not the other way round.',
    fnExample(cpp`std::size_t index_of_largest(const std::vector<int>& values) {
    std::size_t best = 0;
    for (std::size_t i = 1; i < values.size(); i++) {
        if (values[i] > values[best]) {
            best = i;
        }
    }
    return best;
}`, cpp`std::vector<int> points = {71, 88, 64};
std::size_t i = index_of_largest(points);
std::cout << "place " << i << ", value " << points[i] << "\n";`, V),
    'With `>`, the first of several equal ones wins, with `>=` the last.',
    'If a vector is **in order**, you can search much faster, like in a phone book: look in the middle, and throw away the half where it can\'t be. This is **binary search**. Among a million values it needs only about 20 looks.',
    'The library has these functions ready, as `std::find` and `std::binary_search`. You will use them in a later quest. Writing them yourself first shows you what they do.',
  ],
  sandboxCode: fnProgram(cpp`int count_of(const std::vector<int>& values, int wanted) {
    int count = 0;
    for (int n : values) {
        if (n == wanted) {
            count++;
        }
    }
    return count;
}`, cpp`std::cout << count_of({3, 1, 3, 3}, 3) << "\n";`, V),
  sandboxSnippets: [
    snippet('Binary search at work', fnProgram(cpp`int find_sorted(const std::vector<int>& values, int wanted) {
    int low = 0, high = static_cast<int>(values.size()) - 1;
    while (low <= high) {
        int middle = low + (high - low) / 2;
        std::cout << "look at " << middle << "\n";
        if (values[middle] == wanted) {
            return middle;
        }
        if (values[middle] < wanted) {
            low = middle + 1;
        } else {
            high = middle - 1;
        }
    }
    return -1;
}`, cpp`std::vector<int> v;
for (int i = 0; i < 1000; i++) {
    v.push_back(i * 3);
}
std::cout << find_sorted(v, 1200) << "\n";`, V)),
    snippet('Not found', fnProgram(cpp`// Shows an error: -1 is no index.
int find(const std::vector<int>& values, int wanted) {
    for (std::size_t i = 0; i < values.size(); i++) {
        if (values[i] == wanted) {
            return static_cast<int>(i);
        }
    }
    return -1;
}`, cpp`std::vector<int> v = {1, 2, 3};
std::cout << v[find(v, 9)] << "\n";`, V)),
  ],
  readMore: CPPREF('algorithm/find', 'cppreference: std::find'),
  challenges: [
    fnTask('easy', 'Is it in there?', {
      prompt: 'Write `contains`, which returns whether a number is in a vector of `int`.',
      headers: V,
      write: cpp`bool contains(const std::vector<int>& values, int wanted) {
    for (int n : values) {
        if (n == wanted) {
            return true;
        }
    }
    return false;
}`,
      main: cpp`std::cout << std::boolalpha << contains({4, 8, 15}, 8) << "\n";`,
      hint: '`return true;` in the loop, `return false;` after it.',
      shows: 'true',
      calls: [['contains({4, 8, 15}, 16)', false], ['contains({}, 0)', false], ['contains({1, 2, 3}, 3)', true]],
    }),
    fnTask('easy', 'How often?', {
      prompt: 'Write `count_of`, which returns how often a text is in a vector of texts.',
      headers: VS,
      write: cpp`int count_of(const std::vector<std::string>& list, const std::string& wanted) {
    int count = 0;
    for (const std::string& s : list) {
        if (s == wanted) {
            count++;
        }
    }
    return count;
}`,
      main: cpp`std::cout << count_of({"yes", "no", "yes"}, "yes") << "\n";`,
      hint: 'Here you must go through all of them, so there is no early `return`.',
      shows: '2',
      calls: [['count_of({"yes"}, "no")', 0], ['count_of({}, "x")', 0], ['count_of({"a", "a", "a"}, "a")', 3]],
    }),
    fnTask('easy', 'Where is it?', {
      prompt: 'Write `find`, which returns the index of the first match in a vector of `int`, or -1.',
      headers: V,
      write: cpp`int find(const std::vector<int>& values, int wanted) {
    for (std::size_t i = 0; i < values.size(); i++) {
        if (values[i] == wanted) {
            return static_cast<int>(i);
        }
    }
    return -1;
}`,
      main: cpp`std::cout << find({8, 5, 9, 5}, 5) << "\n";`,
      hint: 'Loop with an index and `return static_cast<int>(i);`.',
      shows: '1',
      calls: [['find({8, 5}, 7)', -1], ['find({}, 7)', -1], ['find({7}, 7)', 0]],
    }),
    fnTask('medium', 'The largest value', {
      prompt: 'Write `largest`, which returns the largest value of a vector that is never empty. The values may all be negative. This version is wrong for them.',
      starter: fnProgram(cpp`int largest(const std::vector<int>& values) {
    int best = 0;
    for (int n : values) {
        if (n > best) {
            best = n;
        }
    }
    return best;
}`, cpp`std::cout << largest({-5, -2, -9}) << "\n";`, V),
      answer: fnProgram(cpp`int largest(const std::vector<int>& values) {
    int best = values[0];
    for (int n : values) {
        if (n > best) {
            best = n;
        }
    }
    return best;
}`, cpp`std::cout << largest({-5, -2, -9}) << "\n";`, V),
      hint: 'Begin with the first value: `int best = values[0];`',
      shows: '-2',
      calls: [['largest({3, 7, 5})', 7], ['largest({-1})', -1]],
    }),
    fnTask('medium', 'Who won?', {
      prompt: 'Write `winner`, which takes the names and the points of the players (two vectors of the same size, never empty) and returns the name with the most points. If two are equal, the first one wins.',
      headers: VS,
      write: cpp`std::string winner(const std::vector<std::string>& names, const std::vector<int>& points) {
    std::size_t best = 0;
    for (std::size_t i = 1; i < points.size(); i++) {
        if (points[i] > points[best]) {
            best = i;
        }
    }
    return names[best];
}`,
      main: cpp`std::cout << winner({"Ana", "Ben", "Kim"}, {71, 88, 64}) << "\n";`,
      hint: 'Remember the **index** of the best points, and return the name at that index.',
      shows: 'Ben',
      calls: [['winner({"A", "B"}, {5, 5})', '"A"'], ['winner({"A", "B", "C"}, {-3, -2, -1})', '"C"']],
    }),
    fnTask('medium', 'Is it in order?', {
      prompt: 'Write `is_sorted`, which returns whether a vector goes up from start to end. Equal neighbours are fine.',
      headers: V,
      write: cpp`bool is_sorted(const std::vector<int>& values) {
    for (std::size_t i = 1; i < values.size(); i++) {
        if (values[i] < values[i - 1]) {
            return false;
        }
    }
    return true;
}`,
      main: cpp`std::cout << std::boolalpha << is_sorted({1, 3, 3, 8}) << "\n";`,
      hint: 'Compare each value with the one before. One wrong pair is enough for "no".',
      shows: 'true',
      calls: [['is_sorted({1, 3, 2})', false], ['is_sorted({})', true], ['is_sorted({5})', true], ['is_sorted({2, 1})', false]],
    }),
    fnTask('hard', 'Binary search', {
      prompt: 'Write `find_sorted`, which finds the index of a number in a vector that is in order, or returns -1. Look in the middle each time and go on in the right half. All values are different.',
      headers: V,
      write: cpp`int find_sorted(const std::vector<int>& values, int wanted) {
    int low = 0, high = static_cast<int>(values.size()) - 1;
    while (low <= high) {
        int middle = low + (high - low) / 2;
        if (values[middle] == wanted) {
            return middle;
        }
        if (values[middle] < wanted) {
            low = middle + 1;
        } else {
            high = middle - 1;
        }
    }
    return -1;
}`,
      main: cpp`std::cout << find_sorted({2, 5, 8, 12, 16, 23}, 16) << "\n";`,
      hint: 'Keep `low` and `high`, both as `int`. While `low <= high`, look at the middle. If the value there is too small, `low = middle + 1`, if it is too large, `high = middle - 1`.',
      shows: '4',
      calls: [['find_sorted({2, 5, 8}, 2)', 0], ['find_sorted({2, 5, 8}, 8)', 2], ['find_sorted({2, 5, 8}, 6)', -1], ['find_sorted({}, 1)', -1], ['find_sorted({2, 5, 8, 9}, 1)', -1], ['find_sorted({2, 5, 8, 9}, 10)', -1]],
    }),
    fnTask('hard', 'All the places', {
      prompt: 'Write `find_all`, which returns a vector with the indexes of all matches. For {4, 7, 4, 4} and 4 it is {0, 2, 3}.',
      headers: V,
      write: cpp`std::vector<int> find_all(const std::vector<int>& values, int wanted) {
    std::vector<int> places;
    for (std::size_t i = 0; i < values.size(); i++) {
        if (values[i] == wanted) {
            places.push_back(static_cast<int>(i));
        }
    }
    return places;
}`,
      main: cpp`for (int place : find_all({4, 7, 4, 4}, 4)) {
    std::cout << place << " ";
}
std::cout << "\n";`,
      hint: 'Instead of returning at the first match, collect the indexes with `push_back`.',
      shows: '0 2 3',
      calls: [['find_all({1, 2}, 9).empty()', true], ['find_all({9}, 9)', 'std::vector<int>{0}']],
    }),
    fnTask('expert', 'The best pair', {
      prompt: 'Write `best_pair`, which takes prices and a sum of money, and returns the largest total of **two different** items that you can pay. If no pair fits, return -1.',
      headers: V,
      write: cpp`int best_pair(const std::vector<int>& prices, int money) {
    int best = -1;
    for (std::size_t i = 0; i < prices.size(); i++) {
        for (std::size_t j = i + 1; j < prices.size(); j++) {
            int total = prices[i] + prices[j];
            if (total <= money && total > best) {
                best = total;
            }
        }
    }
    return best;
}`,
      main: cpp`std::cout << best_pair({30, 45, 20, 60}, 70) << "\n";`,
      hint: 'Two loops, the inner one starting at `i + 1`, so that no item is taken twice. Keep the best total that still fits.',
      shows: '65',
      calls: [['best_pair({30, 45}, 70)', -1], ['best_pair({50}, 100)', -1], ['best_pair({10, 10, 10}, 100)', 20], ['best_pair({}, 5)', -1]],
    }),
    fnTask('expert', 'The missing number', {
      prompt: 'A vector holds the numbers from 1 to n in any order, but exactly one is missing. Write `missing`, which returns it. {4, 1, 2} gives 3. n is the size plus 1. Try to do it with a single loop.',
      headers: V,
      write: cpp`int missing(const std::vector<int>& values) {
    int n = static_cast<int>(values.size()) + 1;
    int sum = n * (n + 1) / 2;
    for (int value : values) {
        sum -= value;
    }
    return sum;
}`,
      main: cpp`std::cout << missing({4, 1, 2}) << "\n";`,
      hint: 'All numbers from 1 to n add up to `n * (n + 1) / 2`. Take away every value that is there. What is left?',
      shows: '3',
      calls: [['missing({})', 1], ['missing({1})', 2], ['missing({2})', 1], ['missing({5, 4, 3, 2})', 1], ['missing({1, 2, 3, 4, 5, 7})', 6]],
    }),
  ],
  questions: [
    mc('What does -1 mean as the answer of `find`?', ['Not found', 'Found at the end', 'Found at the start', 'An empty text'], 0, 'No real index is negative.'),
    mc('Why remember the index of the largest value instead of the value?', ['From the index you get the value, and matching data too', 'It is shorter', 'Values can\'t be stored', 'It is not better'], 0, 'For example, the name of the player with these points.'),
    mc('What must be true for binary search?', ['The vector is in order', 'The vector has an even size', 'All values are positive', 'Nothing'], 0, 'Only then can you throw away a half.'),
    mc('About how many looks does binary search need for 1000 values?', ['10', '500', '1000', '100'], 0, 'Every look halves what is left: 1000, 500, 250 ...'),
    mc('What happens with `v[find(v, 9)]` if 9 isn\'t in it?', ['An error, since -1 is no index', 'It gives 0', 'It gives the last value', 'It gives 9'], 0, 'Check for -1 first.'),
    mc('What does this give for {5, 9, 9}?\n```\nstd::size_t best = 0;\nfor (std::size_t i = 1; i < v.size(); i++) {\n    if (v[i] > v[best]) { best = i; }\n}\n```', ['1', '2', '0', '9'], 0, 'The second 9 isn\'t larger than the first.', fnGives('1', 'void nothing() {}', cpp`std::vector<int> v = {5, 9, 9};
std::size_t best = 0;
for (std::size_t i = 1; i < v.size(); i++) {
    if (v[i] > v[best]) { best = i; }
}
std::cout << best;`, V)),
    mc('Why can\'t `count_of` return early?', ['More matches may follow', 'It could', 'Counting starts at 0', 'return isn\'t allowed in loops'], 0, 'For "is it there?" one match is enough, for "how often?" it isn\'t.'),
    mc('What is the largest value of {-5, -2} if you start with `best = 0`?', ['0, which isn\'t even in it', '-2', '-5', 'An error'], 0, 'Start with the first value instead.'),
    qShort('What does `find({8, 5, 9}, 5)` return?', '1', 'The index, not the value.'),
  ],
})
