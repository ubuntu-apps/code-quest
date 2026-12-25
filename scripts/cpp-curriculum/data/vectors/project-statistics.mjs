// Text and vectors side quest (medium): Text statistics. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const CSV = ['cctype', 'string', 'vector']
const ALL = ['algorithm', 'cctype', 'sstream', 'string', 'vector']
const CLEAN = cpp`std::string clean(const std::string& word) {
    std::string result;
    for (char c : word) {
        if (std::isalpha(c)) {
            result += static_cast<char>(std::tolower(c));
        }
    }
    return result;
}`
const WORDS = cpp`std::vector<std::string> words_of(const std::string& line) {
    std::vector<std::string> words;
    std::istringstream in(line);
    std::string word;
    while (in >> word) {
        word = clean(word);
        if (!word.empty()) {
            words.push_back(word);
        }
    }
    return words;
}`
export default makeProject('medium', {
  id: 'proj_statistics',
  title: 'Text statistics',
  paragraphs: [
    'What can a program find out about a text? How many words it has, how long they are, and which one comes most often:',
    '```text\nThe tea is hot. Drink the tea!\nwords: 7\ndifferent: 5\nmost common: tea (2)\n```',
    'Before counting, the words must be **cleaned**: `The` and `the` are the same word, and in `tea!` the exclamation mark doesn\'t belong to it.',
    'To count equal words you use a trick from the sorting stage: after sorting, equal words stand side by side.',
    'Every piece is a function that works on a vector of words, so the pieces fit together in any way you like.',
  ],
  sandboxCode: fnProgram(CLEAN, cpp`std::cout << clean("Hello!") << "\n";
std::cout << clean("don't") << "\n";
std::cout << "[" << clean("--") << "]\n";`, CSV),
  sandboxSnippets: [
    snippet('Equal ones side by side', fnProgram(cpp`void show(const std::vector<std::string>& words) {
    for (const std::string& word : words) {
        std::cout << word << " ";
    }
    std::cout << "\n";
}`, cpp`std::vector<std::string> words = {"the", "tea", "is", "the", "best", "tea"};
std::sort(words.begin(), words.end());
show(words);`, ['algorithm', 'string', 'vector'])),
  ],
  challenges: [
    fnTask('easy', 'Clean a word', {
      prompt: 'Write `clean`, which returns only the letters of a word, all small: `"Tea!"` gives `"tea"`.',
      headers: ['cctype', 'string'],
      write: CLEAN,
      main: cpp`std::cout << clean("Tea!") << "\n";`,
      hint: 'Add a letter only if `std::isalpha(c)`, and add it as a small one.',
      shows: 'tea',
      calls: [['clean("--")', '""'], ['clean("X-ray")', '"xray"'], ['clean("42nd")', '"nd"']],
    }),
    fnTask('easy', 'The average length', {
      prompt: 'Write `average_length`, which returns the average length of the words as a `double`, or 0 without words.',
      headers: ['string', 'vector'],
      write: cpp`double average_length(const std::vector<std::string>& words) {
    if (words.empty()) {
        return 0;
    }
    double letters = 0;
    for (const std::string& word : words) {
        letters += word.size();
    }
    return letters / words.size();
}`,
      main: cpp`std::cout << average_length({"tea", "is", "good"}) << "\n";`,
      hint: 'Add up `word.size()` in a `double`, and divide by the number of words.',
      shows: '3',
      calls: [['average_length({"a", "ab"})', 1.5], ['average_length({})', 0]],
    }),
    fnTask('medium', 'The words of a line', {
      prompt: 'Write `words_of`, which returns all words of a line, cleaned. What has no letters at all, such as `--`, is left out. `clean` is ready.',
      headers: ['cctype', 'sstream', 'string', 'vector'],
      above: CLEAN,
      write: WORDS,
      main: cpp`for (const std::string& word : words_of("The tea -- it is HOT!")) {
    std::cout << word << "\n";
}`,
      hint: 'Read word by word from a `std::istringstream`. Clean each, and keep it if it isn\'t empty.',
      shows: 'the\ntea\nit\nis\nhot',
      calls: [['words_of("").empty()', true], ['words_of("... 42").empty()', true], ['words_of(" a  b ").size()', 2]],
    }),
    fnTask('medium', 'How many different ones?', {
      prompt: 'Write `count_different`, which returns how many different words there are. Sort a copy, and count the places where a new word begins.',
      headers: ['algorithm', 'string', 'vector'],
      write: cpp`int count_different(std::vector<std::string> words) {
    std::sort(words.begin(), words.end());
    int count = 0;
    for (std::size_t i = 0; i < words.size(); i++) {
        if (i == 0 || words[i] != words[i - 1]) {
            count++;
        }
    }
    return count;
}`,
      main: cpp`std::cout << count_different({"the", "tea", "the", "cup"}) << "\n";`,
      hint: 'A new word begins at index 0, and wherever `words[i] != words[i - 1]`.',
      shows: '3',
      calls: [['count_different({})', 0], ['count_different({"a", "a", "a"})', 1], ['count_different({"a", "b"})', 2]],
    }),
    fnTask('hard', 'The most common word', {
      prompt: 'Write `most_common`, which returns the word that comes most often and tells its count through a reference. If several are equal, take the first in the alphabet. Without words, return an empty text and 0.',
      headers: ['algorithm', 'string', 'vector'],
      write: cpp`std::string most_common(std::vector<std::string> words, int& count) {
    std::sort(words.begin(), words.end());
    std::string best;
    count = 0;
    int run = 0;
    for (std::size_t i = 0; i < words.size(); i++) {
        run = i > 0 && words[i] == words[i - 1] ? run + 1 : 1;
        if (run > count) {
            count = run;
            best = words[i];
        }
    }
    return best;
}`,
      main: cpp`int count = 0;
std::string word = most_common({"the", "tea", "is", "the", "best"}, count);
std::cout << word << " " << count << "\n";`,
      hint: 'Sort the copy, and count the runs of equal words. A run that is longer than `count` is the new best.',
      shows: 'the 2',
      tests: [after('int n = 0', 'std::string w = most_common({"b", "a", "b", "a"}, n)', 'w == "a" && n == 2'), after('int n = 5', 'std::string w = most_common({}, n)', 'w.empty() && n == 0')],
    }),
    fnTask('expert', 'The report', {
      prompt: 'Read lines until the input ends and show the report from above: the number of words, of different words, and the most common one with its count (the first in the alphabet if several are equal). Without any words, show only `no words`. `clean` and `words_of` are ready.',
      headers: ALL,
      starter: fnProgram(`${CLEAN}\n\n${WORDS}`, '', ALL),
      answer: fnProgram(`${CLEAN}\n\n${WORDS}`, cpp`std::vector<std::string> words;
std::string line;
while (std::getline(std::cin, line)) {
    for (const std::string& word : words_of(line)) {
        words.push_back(word);
    }
}
if (words.empty()) {
    std::cout << "no words\n";
    return 0;
}
std::sort(words.begin(), words.end());
int different = 0, run = 0, most = 0;
std::string best;
for (std::size_t i = 0; i < words.size(); i++) {
    if (i == 0 || words[i] != words[i - 1]) {
        different++;
        run = 0;
    }
    run++;
    if (run > most) {
        most = run;
        best = words[i];
    }
}
std::cout << "words: " << words.size() << "\n";
std::cout << "different: " << different << "\n";
std::cout << "most common: " << best << " (" << most << ")\n";`, ALL),
      hint: 'Collect the words of all lines in one vector. After sorting, a single loop can find both the number of different words and the longest run.',
      input: 'The tea is hot.\nDrink the tea!\n',
      shows: 'words: 7\ndifferent: 5\nmost common: tea (2)',
      again: [{ input: '...\n', shows: 'no words' }, { input: 'No, no, NO!\n', shows: 'words: 3\ndifferent: 1\nmost common: no (3)' }],
    }),
  ],
  questions: [
    mc('Why are the words cleaned first?', ['So that The, the and the! count as one word', 'To make the program faster', 'To sort them', 'So that they fit in a vector'], 0, 'To the computer, these would be three different texts.'),
    mc('Why does sorting help with counting?', ['Equal words then stand side by side', 'Sorted words are shorter', 'std::sort counts them', 'It doesn\'t'], 0, 'You only compare each word with its neighbour.'),
    mc('Why does `count_different` take the vector by copy?', ['It sorts it, and the caller\'s order should stay', 'References don\'t work with texts', 'It is a mistake', 'Copies are faster'], 0, 'Here you need a copy anyway.'),
    mc('Which places begin a new word in a sorted vector?', ['Index 0, and where words[i] != words[i - 1]', 'Every second one', 'Where words[i] == words[i - 1]', 'Only index 0'], 0, 'That is how you count the different ones.'),
    mc('How many words does `words_of("a -- b")` return?', ['2', '3', '1', '0'], 0, 'After cleaning, nothing is left of `--`.'),
    mc('What does this show?\n```\nstd::vector<std::string> w = {"b", "a", "b"};\nstd::sort(w.begin(), w.end());\nstd::cout << w[0] << w[1] << w[2];\n```', ['abb', 'bab', 'bba', 'ab'], 0, 'In order, with the two b side by side.', fnGives('abb', 'void nothing() {}', cpp`std::vector<std::string> w = {"b", "a", "b"};
std::sort(w.begin(), w.end());
std::cout << w[0] << w[1] << w[2];`, ['algorithm', 'string', 'vector'])),
  ],
})
