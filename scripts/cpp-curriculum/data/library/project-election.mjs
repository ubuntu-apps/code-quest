// The standard library side quest (medium): Counting votes. Lesson, Try-it snippets, challenges and quiz.
import { cpp, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const MSV = ['map', 'string', 'vector']
const ALL = ['algorithm', 'map', 'optional', 'set', 'string', 'vector']
export default makeProject('medium', {
  id: 'proj_votes',
  title: 'Counting votes',
  paragraphs: [
    'The school chooses a name for its new cat. Everybody has one vote. Your program counts them, but it must be fair:',
    '```text\nana Mimi\nben Felix\nana Felix\nkim Felix\n\nFelix 2\nMimi 1\n```',
    'Ana voted twice, so only her first vote counts. A set of all who have voted makes that easy.',
    'The counts are in a map, which is sorted by name. The result should be sorted by votes, so the pairs move into a vector first.',
    'And what if two names have equally many votes? Then there is no winner. A `std::optional` can say that.',
  ],
  sandboxCode: fnProgram(cpp`std::map<std::string, int> count_votes(const std::vector<std::string>& votes) {
    std::map<std::string, int> count;
    for (const std::string& v : votes) {
        count[v]++;
    }
    return count;
}`, cpp`for (const auto& [name, n] : count_votes({"Mimi", "Felix", "Felix"})) {
    std::cout << name << " " << n << "\n";
}`, MSV),
  sandboxSnippets: [
    snippet('Pairs in a vector', fnProgram(cpp`using Pair = std::pair<std::string, int>;`, cpp`std::map<std::string, int> count = {{"Felix", 2}, {"Mimi", 7}};
std::vector<Pair> list(count.begin(), count.end());
std::ranges::sort(list, [](const Pair& a, const Pair& b) { return a.second > b.second; });
std::cout << list[0].first << "\n";`, ['algorithm', 'map', 'string', 'utility', 'vector'])),
  ],
  challenges: [
    fnTask('easy', 'Count them', {
      prompt: 'Write `count_votes`, which returns a map with the number of votes for each name.',
      headers: MSV,
      write: cpp`std::map<std::string, int> count_votes(const std::vector<std::string>& votes) {
    std::map<std::string, int> count;
    for (const std::string& v : votes) {
        count[v]++;
    }
    return count;
}`,
      main: cpp`for (const auto& [name, n] : count_votes({"Mimi", "Felix", "Felix"})) {
    std::cout << name << " " << n << "\n";
}`,
      hint: '`count[v]++;`',
      shows: 'Felix 2\nMimi 1',
      calls: [['count_votes({}).size()', 0], ['count_votes({"a", "a", "a"}).at("a")', 3]],
    }),
    fnTask('easy', 'The share', {
      prompt: 'Write `percent`, which returns how many percent of all votes a name has, or 0 if there are no votes or the name has none.',
      headers: ['map', 'string'],
      write: cpp`double percent(const std::map<std::string, int>& count, const std::string& name) {
    int all = 0;
    for (const auto& [who, n] : count) {
        all += n;
    }
    if (!count.contains(name) || all == 0) {
        return 0;
    }
    return 100.0 * count.at(name) / all;
}`,
      main: cpp`std::cout << percent({{"Felix", 3}, {"Mimi", 1}}, "Felix") << "\n";`,
      hint: 'Add up all votes first. `100.0 *` keeps the decimals.',
      shows: '75',
      calls: [['percent({}, "x")', 0], ['percent({{"a", 1}}, "b")', 0], ['percent({{"a", 1}, {"b", 7}}, "a")', 12.5]],
    }),
    fnTask('medium', 'One vote each', {
      prompt: 'Write `valid_votes`, which takes all votes with their voters, and returns the names that were voted for, but only the first vote of each voter counts.',
      headers: ['set', 'string', 'vector'],
      above: cpp`struct Vote {
    std::string voter;
    std::string name;
};`,
      write: cpp`std::vector<std::string> valid_votes(const std::vector<Vote>& votes) {
    std::set<std::string> voted;
    std::vector<std::string> names;
    for (const Vote& v : votes) {
        if (voted.insert(v.voter).second) {
            names.push_back(v.name);
        }
    }
    return names;
}`,
      main: cpp`for (const std::string& name : valid_votes({{"ana", "Mimi"}, {"ben", "Felix"}, {"ana", "Felix"}})) {
    std::cout << name << "\n";
}`,
      hint: '`voted.insert(v.voter).second` is true if this voter is new.',
      shows: 'Mimi\nFelix',
      calls: [['valid_votes({}).empty()', true], ['valid_votes({{"a", "x"}, {"a", "y"}, {"b", "z"}})', 'std::vector<std::string>{"x", "z"}']],
    }),
    fnTask('medium', 'The ranking', {
      prompt: 'Write `ranking`, which returns the names, sorted by their votes from many to few. Equal ones come in the order of the alphabet.',
      headers: ['algorithm', 'map', 'string', 'utility', 'vector'],
      write: cpp`std::vector<std::string> ranking(const std::map<std::string, int>& count) {
    using Pair = std::pair<std::string, int>;
    std::vector<Pair> list(count.begin(), count.end());
    std::ranges::stable_sort(list, [](const Pair& a, const Pair& b) { return a.second > b.second; });
    std::vector<std::string> names;
    for (const Pair& p : list) {
        names.push_back(p.first);
    }
    return names;
}`,
      main: cpp`for (const std::string& name : ranking({{"Mimi", 1}, {"Felix", 2}, {"Luna", 2}})) {
    std::cout << name << "\n";
}`,
      hint: 'Copy the pairs into a vector: `std::vector<std::pair<std::string, int>> list(count.begin(), count.end());`. They are already in the order of the alphabet, and `std::ranges::stable_sort` keeps that for equal votes.',
      shows: 'Felix\nLuna\nMimi',
      calls: [['ranking({}).empty()', true], ['ranking({{"a", 1}, {"b", 3}, {"c", 2}})', 'std::vector<std::string>{"b", "c", "a"}']],
    }),
    fnTask('hard', 'Is there a winner?', {
      prompt: 'Write `winner`, which returns the name with the most votes, or nothing if there are no votes or if two share the first place.',
      headers: ['map', 'optional', 'string'],
      write: cpp`std::optional<std::string> winner(const std::map<std::string, int>& count) {
    std::optional<std::string> best;
    int most = 0;
    for (const auto& [name, n] : count) {
        if (n > most) {
            most = n;
            best = name;
        } else if (n == most) {
            best = std::nullopt;
        }
    }
    return best;
}`,
      main: cpp`std::cout << winner({{"Felix", 2}, {"Mimi", 1}}).value_or("nobody") << "\n";
std::cout << winner({{"Felix", 2}, {"Mimi", 2}}).value_or("nobody") << "\n";`,
      hint: 'A larger number makes a new best one. An equal number takes the best one away again. A later, larger one can still win.',
      shows: 'Felix\nnobody',
      calls: [['winner({}).has_value()', false], ['winner({{"a", 1}, {"b", 1}, {"c", 2}}).value_or("")', '"c"'], ['winner({{"a", 5}, {"b", 1}, {"c", 1}}).value_or("")', '"a"']],
    }),
    fnTask('expert', 'The whole election', {
      prompt: 'Read voters and names (one word each) until the input ends. Only the first vote of each voter counts. Show the ranking like `Felix 2`, the most votes first, equal ones by the alphabet. Then show `winner: Felix`, or `no winner` for a draw or no votes, and `too many: 1` with the number of votes that didn\'t count, if there were any.',
      headers: ALL,
      starter: fnProgram('// Write helpers here if you like', '', ALL),
      answer: fnProgram('// Write helpers here if you like', cpp`std::set<std::string> voted;
std::map<std::string, int> count;
std::string voter, name;
int extra = 0;
while (std::cin >> voter >> name) {
    if (voted.insert(voter).second) {
        count[name]++;
    } else {
        extra++;
    }
}
std::vector<std::pair<std::string, int>> list(count.begin(), count.end());
std::ranges::stable_sort(list, [](const auto& a, const auto& b) { return a.second > b.second; });
for (const auto& [who, n] : list) {
    std::cout << who << " " << n << "\n";
}
if (list.empty() || (list.size() > 1 && list[0].second == list[1].second)) {
    std::cout << "no winner\n";
} else {
    std::cout << "winner: " << list[0].first << "\n";
}
if (extra > 0) {
    std::cout << "too many: " << extra << "\n";
}`, ALL),
      hint: 'After sorting, a look at the first two places tells whether there is a winner.',
      input: 'ana Mimi\nben Felix\nana Felix\nkim Felix\n',
      shows: 'Felix 2\nMimi 1\nwinner: Felix\ntoo many: 1',
      again: [{ input: 'a X\nb Y\n', shows: 'X 1\nY 1\nno winner' }, { input: '', shows: 'no winner' }, { input: 'a X\n', shows: 'X 1\nwinner: X' }],
    }),
  ],
  questions: [
    mc('What keeps people from voting twice?', ['A set with all who have voted', 'A vector with all votes', 'The map of the counts', 'An optional'], 0, '`insert(...).second` tells whether the voter is new.'),
    mc('Why do the counts move into a vector before sorting?', ['A map is always sorted by its keys', 'Vectors are smaller', 'Maps can\'t be read', 'It isn\'t needed'], 0, 'You can\'t give a map another order afterwards.'),
    mc('What does `stable_sort` promise?', ['Equal ones keep their order', 'It never fails', 'It is the fastest', 'It sorts twice'], 0, 'So the order of the alphabet stays for equal votes.'),
    mc('How does `winner` say that there is a draw?', ['With std::nullopt', 'With an empty text', 'With -1', 'With an error'], 0, 'An empty text could, in theory, be a name.'),
    mc('What does `100 * 1 / 8` give in C++, with whole numbers?', ['12', '12.5', '0', '13'], 0, 'That is why the program calculates with `100.0`.'),
    mc('A map holds {"a", 1}, {"b", 1}, {"c", 2}. Who wins?', ['c', 'a', 'Nobody', 'b'], 0, 'The draw between a and b doesn\'t matter any more.'),
  ],
})
