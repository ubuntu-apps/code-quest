// Functions and references: const references. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const byConstRef = (name) => ['Takes the text by const reference', matches(`\\b${name}\\s*\\(\\s*(?:const\\s+std::string|std::string\\s+const)\\s*&`)]

export default makeTopic({
  id: 'const_references',
  title: 'Look, but don\'t copy',
  paragraphs: [
    'A number is copied in no time. A text can have a million letters, and copying all of them for every call is a waste. A reference avoids the copy. But then the function could change the text, and nobody wants that by accident.',
    'The answer is `const std::string&`: **look at it without copying, and never change it**.',
    fnExample(cpp`int count_spaces(const std::string& text) {
    int count = 0;
    for (char c : text) {
        if (c == ' ') {
            count++;
        }
    }
    return count;
}`, cpp`std::string line = "the old man and the sea";
std::cout << count_spaces(line) << "\n";
std::cout << count_spaces("a b") << "\n";`, S),
    'If the function tries to change `text`, the compiler stops you. And unlike a plain `&`, a `const` reference also takes fixed values, such as `"a b"`.',
    'So there are three ways to take a parameter:',
    '- `int n`: a copy. For numbers, `char` and `bool`.\n- `const std::string& text`: only looking. For texts and everything else that may be large.\n- `std::string& text`: the function changes the caller\'s variable.',
    'You will see `const ...&` everywhere in C++ code. From now on, we use it for every text that is only read.',
    'If you need a changed version, make it yourself: copy the text into a new variable, change that and return it.',
    fnExample(cpp`std::string excited(const std::string& text) {
    std::string result = text;
    result += "!";
    return result;
}`, cpp`std::cout << excited("Hi") << "\n";`, S),
    'One rule for your safety: never **return** a reference to a variable that was made inside the function. It is gone when the function ends, and the reference leads nowhere. CodeQuest shows an error for this.',
  ],
  sandboxCode: fnProgram(cpp`char last_letter(const std::string& text) {
    return text.back();
}`, cpp`std::string word = "planet";
std::cout << last_letter(word) << last_letter("sun") << "\n";`, S),
  sandboxSnippets: [
    snippet('No changes', fnProgram(cpp`// Shows an error: text is const.
void shout(const std::string& text) {
    text += "!";
}`, 'shout("Hi");', S)),
    snippet('Two texts', fnProgram(cpp`bool longer(const std::string& a, const std::string& b) {
    return a.size() > b.size();
}`, cpp`std::cout << std::boolalpha << longer("elephant", "ant") << "\n";`, S)),
    snippet('Gone already', fnProgram(cpp`// Shows an error: word is gone when the function ends.
const std::string& make_word() {
    std::string word = "hello";
    return word;
}`, cpp`std::cout << make_word() << "\n";`, S)),
  ],
  readMore: CPPREF('language/reference', 'cppreference: reference declaration'),
  challenges: [
    fnTask('easy', 'Without a copy', {
      prompt: 'This function copies the text for nothing. Change its parameter to a `const` reference. The output stays the same.',
      starter: fnProgram(cpp`void show_size(std::string text) {
    std::cout << text.size() << "\n";
}`, 'show_size("a long story");', S),
      answer: fnProgram(cpp`void show_size(const std::string& text) {
    std::cout << text.size() << "\n";
}`, 'show_size("a long story");', S),
      hint: '`const std::string& text`',
      shows: '12',
      again: { swap: [['"a long story"', '"short"']], shows: '5' },
      tests: [byConstRef('show_size')],
    }),
    fnTask('easy', 'First and last', {
      prompt: 'Write `ends`, which takes a text by `const` reference and returns a text of its first and last letter. The text is never empty.',
      headers: S,
      write: cpp`std::string ends(const std::string& text) {
    std::string result;
    result += text.front();
    result += text.back();
    return result;
}`,
      main: cpp`std::cout << ends("planet") << "\n";`,
      hint: 'Start with an empty string and add `text.front()` and `text.back()` with `+=`.',
      shows: 'pt',
      calls: [['ends("a")', '"aa"'], ['ends("sun")', '"sn"']],
      tests: [byConstRef('ends')],
    }),
    fnTask('easy', 'The compiler helps', {
      prompt: '`count_a` should only look at the text, but one `=` is missing. Thanks to `const`, the compiler finds the mistake. Repair it.',
      starter: fnProgram(cpp`int count_a(const std::string& text) {
    int count = 0;
    for (const char& c : text) {
        if (c = 'a') {
            count++;
        }
    }
    return count;
}`, cpp`std::cout << count_a("banana") << "\n";`, S),
      answer: fnProgram(cpp`int count_a(const std::string& text) {
    int count = 0;
    for (const char& c : text) {
        if (c == 'a') {
            count++;
        }
    }
    return count;
}`, cpp`std::cout << count_a("banana") << "\n";`, S),
      hint: 'Comparing needs `==`.',
      shows: '3',
      calls: [['count_a("sun")', 0], ['count_a("")', 0]],
    }),
    fnTask('medium', 'The longer one', {
      prompt: 'Write `longer`, which takes two texts by `const` reference and returns the longer one. If both have the same length, return the first.',
      headers: S,
      write: cpp`std::string longer(const std::string& a, const std::string& b) {
    if (b.size() > a.size()) {
        return b;
    }
    return a;
}`,
      main: cpp`std::cout << longer("ant", "elephant") << "\n";`,
      hint: 'Compare `a.size()` and `b.size()`.',
      shows: 'elephant',
      calls: [['longer("cat", "dog")', '"cat"'], ['longer("horse", "cow")', '"horse"']],
      tests: [byConstRef('longer')],
    }),
    fnTask('medium', 'A changed copy', {
      prompt: 'Write `with_dashes`, which takes a text by `const` reference and returns a new one with `-` instead of every space. The text of the caller stays as it is.',
      headers: S,
      write: cpp`std::string with_dashes(const std::string& text) {
    std::string result = text;
    for (char& c : result) {
        if (c == ' ') {
            c = '-';
        }
    }
    return result;
}`,
      main: cpp`std::string title = "my first page";
std::cout << with_dashes(title) << "\n";
std::cout << title << "\n";`,
      hint: 'Copy the text into `result`, change that with `for (char& c : result)`, and return it.',
      shows: 'my-first-page\nmy first page',
      calls: [['with_dashes("a  b")', '"a--b"'], ['with_dashes("")', '""']],
      tests: [byConstRef('with_dashes')],
    }),
    fnTask('medium', 'Copy, look or change?', {
      prompt: 'Give each of the three functions the right kind of parameter: `twice` works with a number, `is_short` only looks at the text, and `add_dot` changes the variable of the caller.',
      starter: fnProgram(cpp`int twice(int& n) {
    return n * 2;
}

bool is_short(std::string text) {
    return text.size() < 5;
}

void add_dot(std::string text) {
    text += ".";
}`, cpp`std::string line = "The end";
add_dot(line);
std::cout << line << " " << twice(21) << " " << is_short("tea") << "\n";`, S),
      answer: fnProgram(cpp`int twice(int n) {
    return n * 2;
}

bool is_short(const std::string& text) {
    return text.size() < 5;
}

void add_dot(std::string& text) {
    text += ".";
}`, cpp`std::string line = "The end";
add_dot(line);
std::cout << line << " " << twice(21) << " " << is_short("tea") << "\n";`, S),
      hint: '`int n`, `const std::string& text` and `std::string& text`.',
      shows: 'The end. 42 1',
      calls: [['twice(5)', 10], ['is_short("tiger")', false]],
      tests: [byConstRef('is_short'), after('std::string t = "a"', 'add_dot(t)', 't == "a."')],
    }),
    fnTask('hard', 'How many words?', {
      prompt: 'Write `count_words`, which takes a line by `const` reference and returns the number of its words. There can be several spaces between them, and also at the start and the end.',
      headers: S,
      write: cpp`int count_words(const std::string& line) {
    int count = 0;
    bool in_word = false;
    for (char c : line) {
        if (c == ' ') {
            in_word = false;
        } else if (!in_word) {
            in_word = true;
            count++;
        }
    }
    return count;
}`,
      main: cpp`std::cout << count_words("the old man and the sea") << "\n";`,
      hint: 'A word begins at a letter when you weren\'t in a word before. Remember that with a `bool in_word`.',
      shows: '6',
      calls: [['count_words("  two   words ")', 2], ['count_words("")', 0], ['count_words("   ")', 0], ['count_words("one")', 1]],
      tests: [byConstRef('count_words')],
    }),
    fnTask('hard', 'Begins with', {
      prompt: 'Write `begins_with`, which takes a text and a beginning, both by `const` reference, and returns whether the text begins with it. Compare letter by letter. An empty beginning always fits.',
      headers: S,
      write: cpp`bool begins_with(const std::string& text, const std::string& start) {
    if (start.size() > text.size()) {
        return false;
    }
    for (std::size_t i = 0; i < start.size(); i++) {
        if (text[i] != start[i]) {
            return false;
        }
    }
    return true;
}`,
      main: cpp`std::cout << std::boolalpha << begins_with("football", "foot") << "\n";`,
      hint: 'If the beginning is longer than the text, the answer is no. Check that first, so that you never look outside the text. (The library has `text.starts_with(start)`.)',
      shows: 'true',
      calls: [['begins_with("foot", "football")', false], ['begins_with("tea", "")', true], ['begins_with("tea", "te")', true], ['begins_with("tea", "ea")', false]],
      tests: [byConstRef('begins_with')],
    }),
    fnTask('expert', 'Gone already', {
      prompt: 'This returns a reference to a variable that no longer exists when the function has ended. Repair the function so that it safely gives back the text.',
      starter: fnProgram(cpp`const std::string& full_name(const std::string& first, const std::string& last) {
    std::string name = first + " " + last;
    return name;
}`, cpp`std::cout << full_name("Ana", "Lima") << "\n";`, S),
      answer: fnProgram(cpp`std::string full_name(const std::string& first, const std::string& last) {
    std::string name = first + " " + last;
    return name;
}`, cpp`std::cout << full_name("Ana", "Lima") << "\n";`, S),
      hint: 'Return the text itself: `std::string full_name(...)`, without `const` and `&` in front. C++ hands it over without an expensive copy.',
      shows: 'Ana Lima',
      calls: [['full_name("J", "K")', '"J K"']],
    }),
    fnTask('expert', 'Replace all', {
      prompt: 'Write `replace_all`, which takes a text, a searched text and a new one, all by `const` reference, and returns a text in which every match is replaced. `text.substr(i, n)` gives `n` characters from index `i` on. The searched text is never empty.',
      headers: S,
      write: cpp`std::string replace_all(const std::string& text, const std::string& from, const std::string& to) {
    std::string result;
    std::size_t i = 0;
    while (i < text.size()) {
        if (text.substr(i, from.size()) == from) {
            result += to;
            i += from.size();
        } else {
            result += text[i];
            i++;
        }
    }
    return result;
}`,
      main: cpp`std::cout << replace_all("the cat and the dog", "the", "a") << "\n";`,
      hint: 'Go through with `while` and an index. If `text.substr(i, from.size()) == from`, add the new text and jump over the match. Otherwise add one letter and go one on.',
      shows: 'a cat and a dog',
      calls: [['replace_all("aaa", "aa", "b")', '"ba"'], ['replace_all("tea", "x", "y")', '"tea"'], ['replace_all("a.b.c", ".", "")', '"abc"'], ['replace_all("aa", "a", "aa")', '"aaaa"']],
      tests: [byConstRef('replace_all')],
    }),
  ],
  questions: [
    mc('What does `const std::string& text` mean?', ['Look at the text without copying or changing it', 'A copy that can change', 'A text that is always the same', 'The function changes the text'], 0, 'Fast and safe.'),
    mc('Why not simply `std::string text`?', ['Every call would copy the whole text', 'It doesn\'t work', 'The function would change the original', 'It is longer to type'], 0, 'For a long text, that takes time and memory.'),
    mc('Which kind of parameter suits an `int` that is only read?', ['int n', 'const int& n', 'int& n', 'void n'], 0, 'Copying a number costs nothing.'),
    mc('What happens when a function changes a `const` reference?', ['The program doesn\'t compile', 'The original changes', 'Only the copy changes', 'Nothing'], 0, 'The compiler protects it.', fnFails('no viable overloaded', 'void f(const std::string& t) { t += "!"; }', 'f("a");', S)),
    mc('Can `void f(const std::string& t)` be called as `f("tea")`?', ['Yes', 'No, only with a variable', 'Only with two texts', 'Only in main'], 0, 'With a plain `&` it wouldn\'t work.', fnGives('3', 'void f(const std::string& t) { std::cout << t.size(); }', 'f("tea");', S)),
    mc('Which parameter lets the function change the caller\'s text?', ['std::string& text', 'const std::string& text', 'std::string text', 'const std::string text'], 0, 'A reference without `const`.'),
    mc('What is dangerous?', ['Returning a reference to a variable made in the function', 'Returning a std::string', 'Taking a const reference', 'Returning an int'], 0, 'The variable is gone when the function ends.'),
    mc('What does this show?\n```\nstd::string f(const std::string& t) { std::string r = t; r += "s"; return r; }\nint main() { std::string w = "cat"; f(w); std::cout << w; }\n```', ['cat', 'cats', 's', 'Nothing'], 0, 'Only the copy got longer, and the answer was never used.', fnGives('cat', 'std::string f(const std::string& t) { std::string r = t; r += "s"; return r; }', cpp`std::string w = "cat";
f(w);
std::cout << w;`, S)),
    qShort('Which word in front of the type forbids changes?', 'const', 'The compiler checks it for you.'),
  ],
})
