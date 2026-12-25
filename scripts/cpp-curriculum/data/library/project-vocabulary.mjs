// The standard library side quest (easy): A vocabulary trainer. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, gives, makeProject, mc, snippet } from '../_builders.mjs'

const MS = ['map', 'string']
export default makeProject('easy', {
  id: 'proj_vocabulary',
  title: 'A vocabulary trainer',
  paragraphs: [
    'Learning a language? Build a trainer that knows words, asks for them, and remembers which ones you got wrong:',
    '```text\ndog?\nperro\nright\ncat?\ngata\nno, gato\n```',
    'The words live in a map from one language to the other. What you still have to practise is a set: each word belongs in it at most once.',
    'Small and capital letters shouldn\'t matter, so every answer is made small first.',
  ],
  sandboxCode: fnProgram(cpp`void ask(const std::map<std::string, std::string>& words) {
    for (const auto& [word, answer] : words) {
        std::cout << word << "? " << answer << "!\n";
    }
}`, cpp`ask({{"dog", "perro"}, {"cat", "gato"}});`, MS),
  sandboxSnippets: [
    snippet('What is still to practise', fnProgram(cpp`void show(const std::set<std::string>& words) {
    for (const std::string& w : words) {
        std::cout << w << " ";
    }
    std::cout << "\n";
}`, cpp`std::set<std::string> practise = {"dog", "cat"};
practise.insert("dog");
show(practise);
practise.erase("cat");
show(practise);`, ['set', 'string'])),
  ],
  challenges: [
    fnTask('easy', 'Look up a word', {
      prompt: 'Write `translate`, which returns the translation of a word, or the word itself with `?` behind it, if it is unknown.',
      headers: MS,
      write: cpp`std::string translate(const std::map<std::string, std::string>& words, const std::string& word) {
    if (words.contains(word)) {
        return words.at(word);
    }
    return word + "?";
}`,
      main: cpp`std::map<std::string, std::string> words = {{"dog", "perro"}, {"cat", "gato"}};
std::cout << translate(words, "cat") << " " << translate(words, "cow") << "\n";`,
      hint: 'Ask `words.contains(word)`, then use `words.at(word)`.',
      shows: 'gato cow?',
      calls: [['translate({}, "x")', '"x?"']],
    }),
    fnTask('easy', 'In small letters', {
      prompt: 'Write `is_right`, which compares an answer with the right one, without looking at small and capital letters.',
      headers: ['cctype', 'string'],
      write: cpp`std::string lower(std::string text) {
    for (char& c : text) {
        c = static_cast<char>(std::tolower(c));
    }
    return text;
}

bool is_right(const std::string& answer, const std::string& wanted) {
    return lower(answer) == lower(wanted);
}`,
      main: cpp`std::cout << std::boolalpha << is_right("Perro", "perro") << " " << is_right("pero", "perro") << "\n";`,
      hint: 'A helper `lower` for both texts, and then `==`.',
      shows: 'true false',
      calls: [['is_right("GATO", "gato")', true], ['is_right("", "a")', false]],
    }),
    fnTask('medium', 'Read the list', {
      prompt: 'Write `read_words`, which reads pairs of words from the input up to the word `end`, and returns them as a map: `dog perro cat gato end`.',
      headers: MS,
      write: cpp`std::map<std::string, std::string> read_words() {
    std::map<std::string, std::string> words;
    std::string word, translation;
    while (std::cin >> word && word != "end") {
        std::cin >> translation;
        words[word] = translation;
    }
    return words;
}`,
      main: cpp`for (const auto& [word, translation] : read_words()) {
    std::cout << word << " = " << translation << "\n";
}`,
      hint: '`while (std::cin >> word && word != "end")`, and in it the second word.',
      input: 'dog perro\ncat gato\nend\n',
      shows: 'cat = gato\ndog = perro',
      again: { input: 'end\n', shows: '' },
    }),
    fnTask('medium', 'The way back', {
      prompt: 'Write `turned`, which returns a map for the other direction. If two words have the same translation, join them with a slash: `big` and `large` for `grande` become `big/large`.',
      headers: MS,
      write: cpp`std::map<std::string, std::string> turned(const std::map<std::string, std::string>& words) {
    std::map<std::string, std::string> result;
    for (const auto& [word, translation] : words) {
        if (result.contains(translation)) {
            result[translation] += "/" + word;
        } else {
            result[translation] = word;
        }
    }
    return result;
}`,
      main: cpp`for (const auto& [a, b] : turned({{"large", "grande"}, {"dog", "perro"}, {"big", "grande"}})) {
    std::cout << a << " = " << b << "\n";
}`,
      hint: 'Is the translation already a key? Then add `"/" + word`, otherwise write the word.',
      shows: 'grande = big/large\nperro = dog',
      calls: [['turned({}).size()', 0], ['turned({{"a", "x"}, {"b", "x"}, {"c", "x"}}).at("x")', '"a/b/c"']],
    }),
    fnTask('hard', 'What needs practice?', {
      prompt: 'Write a class `Trainer` with a constructor for the map. `answer(word, text)` returns whether the text is right. A wrong answer puts the word on the practice list, a right one takes it off. `practise()` returns that list as a set. Unknown words are always wrong, and never get on the list.',
      headers: ['map', 'set', 'string'],
      write: cpp`class Trainer {
public:
    explicit Trainer(const std::map<std::string, std::string>& words) : words_(words) {}

    bool answer(const std::string& word, const std::string& text) {
        if (!words_.contains(word)) {
            return false;
        }
        if (words_.at(word) == text) {
            practise_.erase(word);
            return true;
        }
        practise_.insert(word);
        return false;
    }

    const std::set<std::string>& practise() const {
        return practise_;
    }

private:
    std::map<std::string, std::string> words_;
    std::set<std::string> practise_;
};`,
      main: cpp`Trainer t({{"dog", "perro"}, {"cat", "gato"}});
std::cout << std::boolalpha << t.answer("dog", "gato") << " " << t.practise().size() << "\n";
std::cout << t.answer("dog", "perro") << " " << t.practise().size() << "\n";`,
      hint: '`insert` and `erase` on a set never hurt: a word that is there twice, or isn\'t there, makes no trouble.',
      shows: 'false 1\ntrue 0',
      tests: [after('Trainer t({{"a", "b"}})', 't.answer("z", "b"); t.answer("a", "x"); t.answer("a", "y")', 't.practise() == std::set<std::string>{"a"}')],
    }),
    fnTask('expert', 'The whole trainer', {
      prompt: 'Read pairs of words up to `end`. Then ask for all words in the order of the alphabet: show `dog?` and read an answer. Show `right` or `no, perro`. After that, ask again for all wrong ones, round by round, until everything is right or the input ends. At the end, show the number of rounds: `rounds: 2`. A round that wasn\'t finished counts too.',
      headers: ['map', 'set', 'string'],
      starter: fnProgram('// Write helpers here if you like', '', ['map', 'set', 'string']),
      answer: fnProgram('// Write helpers here if you like', cpp`std::map<std::string, std::string> words;
std::set<std::string> open;
std::string word, text;
while (std::cin >> word && word != "end") {
    std::cin >> text;
    words[word] = text;
    open.insert(word);
}
int rounds = 0;
bool more = true;
while (more && !open.empty()) {
    rounds++;
    std::set<std::string> wrong;
    for (const std::string& w : open) {
        std::cout << w << "?\n";
        if (!(std::cin >> text)) {
            more = false;
            break;
        }
        if (text == words[w]) {
            std::cout << "right\n";
        } else {
            std::cout << "no, " << words[w] << "\n";
            wrong.insert(w);
        }
    }
    open = wrong;
}
std::cout << "rounds: " << rounds << "\n";`, ['map', 'set', 'string']),
      hint: 'Keep the words that are still open in a set. In each round, collect the wrong ones in a new set, and take that for the next round.',
      input: 'dog perro\ncat gato\nend\ngata\nperro\ngato\n',
      shows: 'cat?\nno, gato\ndog?\nright\ncat?\nright\nrounds: 2',
      again: [{ input: 'a b end b\n', shows: 'a?\nright\nrounds: 1' }, { input: 'end\n', shows: 'rounds: 0' }, { input: 'a b c d end b\n', shows: 'a?\nright\nc?\nrounds: 1' }],
    }),
  ],
  questions: [
    mc('Why is a map right for the words?', ['You look up the translation by the word', 'It keeps the order of adding', 'It holds only texts', 'It is shorter'], 0, 'The word is the key.'),
    mc('Why is the practice list a set?', ['Each word belongs in it at most once', 'Sets are random', 'It has an index', 'So that it stays empty'], 0, 'And taking off a word that isn\'t there does no harm.'),
    mc('Why does `translate` use `at` and not `[]`?', ['The map is const, and [] could make an entry', 'at is shorter', '[] only takes numbers', 'It makes no difference'], 0, 'Looking must not change anything.'),
    mc('In which order does the trainer ask?', ['In the order of the alphabet', 'As the words were typed', 'By chance', 'From long to short'], 0, 'Maps and sets are sorted by themselves.'),
    mc('What happens with `words["dog"] = "can";` if "dog" is already there?', ['The translation is replaced', 'There are two dogs', 'An error', 'Nothing'], 0, 'Every key exists once.', gives('1can', cpp`std::map<std::string, std::string> w = {{"dog", "perro"}};
w["dog"] = "can";
std::cout << w.size() << w["dog"];`, MS)),
    mc('Why can\'t you simply turn a map round?', ['Two words may have the same translation', 'Maps can\'t be copied', 'Texts can\'t be values', 'You can, always'], 0, 'As keys, they would be the same.'),
  ],
})
