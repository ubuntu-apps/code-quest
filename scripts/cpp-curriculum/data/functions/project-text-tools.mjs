// Functions and references side quest (medium): Text tools. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const S = ['string']
const CS = ['cctype', 'string']
export default makeProject('medium', {
  id: 'proj_text_tools',
  title: 'Text tools',
  paragraphs: [
    'Write a small toolbox for texts, all with functions: tidy up spaces, make titles, shorten long lines, and turn a headline into a web address.',
    '```text\nslug Hello World, again!\nhello-world-again\ntitle the old man\nThe Old Man\n```',
    'Think about each parameter. Does the function only look at the text (`const std::string&`), or does it change the text of the caller (`std::string&`)?',
    'Some tools are made of others. The one for web addresses, for example, first makes small letters.',
    'At the end, the program reads commands: the first word is the tool, the rest of the line is the text.',
  ],
  sandboxCode: fnProgram(cpp`std::string lower(const std::string& text) {
    std::string result;
    for (char c : text) {
        result += static_cast<char>(std::tolower(c));
    }
    return result;
}`, cpp`std::cout << lower("Hello World") << "\n";`, CS),
  sandboxSnippets: [
    snippet('First word and rest', fnProgram(cpp`void show(const std::string& tool, const std::string& text) {
    std::cout << "[" << tool << "] [" << text << "]\n";
}`, cpp`std::string tool, text;
while (std::cin >> tool && std::getline(std::cin >> std::ws, text)) {
    show(tool, text);
}`, S)),
  ],
  challenges: [
    fnTask('easy', 'Small letters', {
      prompt: 'Write `lower`, which only looks at a text and returns it in small letters.',
      headers: CS,
      write: cpp`std::string lower(const std::string& text) {
    std::string result;
    for (char c : text) {
        result += static_cast<char>(std::tolower(c));
    }
    return result;
}`,
      main: cpp`std::cout << lower("Hello World") << "\n";`,
      hint: 'Start with an empty string and add `static_cast<char>(std::tolower(c))` for each letter.',
      shows: 'hello world',
      calls: [['lower("ABC 1!")', '"abc 1!"'], ['lower("")', '""']],
    }),
    fnTask('easy', 'Shorten', {
      prompt: 'Write `shorten`, which takes a text and a length. If the text is longer, return its first `length` characters followed by `...`, otherwise the text itself.',
      headers: S,
      write: cpp`std::string shorten(const std::string& text, std::size_t length) {
    if (text.size() <= length) {
        return text;
    }
    return text.substr(0, length) + "...";
}`,
      main: cpp`std::cout << shorten("A very long headline", 6) << "\n";`,
      hint: '`text.substr(0, length)` gives the beginning.',
      shows: 'A very...',
      calls: [['shorten("tea", 3)', '"tea"'], ['shorten("teas", 3)', '"tea..."'], ['shorten("", 0)', '""']],
    }),
    fnTask('medium', 'Single spaces', {
      prompt: 'Write `squeeze`, which changes the text of the caller: several spaces in a row become one.',
      headers: S,
      write: cpp`void squeeze(std::string& text) {
    std::string result;
    for (char c : text) {
        if (c != ' ' || result.empty() || result.back() != ' ') {
            result += c;
        }
    }
    text = result;
}`,
      main: cpp`std::string line = "the   old  man";
squeeze(line);
std::cout << line << "\n";`,
      hint: 'Build a new text. Leave a space out if the last character of the new text already is one. At the end, `text = result;`.',
      shows: 'the old man',
      tests: [after('std::string t = "    "', 'squeeze(t)', 't == " "'), after('std::string t = "a b"', 'squeeze(t)', 't == "a b"'), after('std::string t = " a  "', 'squeeze(t)', 't == " a "')],
    }),
    fnTask('medium', 'A title', {
      prompt: 'Write `title`, which returns a text with a capital letter at the start of each word and small ones in the rest: `the OLD man` becomes `The Old Man`.',
      headers: CS,
      write: cpp`std::string title(const std::string& text) {
    std::string result;
    for (char c : text) {
        bool start = result.empty() || result.back() == ' ';
        result += static_cast<char>(start ? std::toupper(c) : std::tolower(c));
    }
    return result;
}`,
      main: cpp`std::cout << title("the OLD man") << "\n";`,
      hint: 'A word begins if the new text is still empty, or its last character is a space.',
      shows: 'The Old Man',
      calls: [['title("a  b")', '"A  B"'], ['title("")', '""'], ['title("x1 y")', '"X1 Y"']],
    }),
    fnTask('hard', 'A web address', {
      prompt: 'Write `slug`, which makes the end of a web address: small letters, digits stay, and everything else becomes a single `-`, but never at the start or the end. `Hello World, again!` becomes `hello-world-again`.',
      headers: CS,
      write: cpp`std::string slug(const std::string& text) {
    std::string result;
    for (char c : text) {
        if (std::isalnum(c)) {
            result += static_cast<char>(std::tolower(c));
        } else if (!result.empty() && result.back() != '-') {
            result += '-';
        }
    }
    if (!result.empty() && result.back() == '-') {
        result.pop_back();
    }
    return result;
}`,
      main: cpp`std::cout << slug("Hello World, again!") << "\n";`,
      hint: 'Add a `-` only if the new text isn\'t empty and doesn\'t already end with one. After the loop, take away a `-` at the end.',
      shows: 'hello-world-again',
      calls: [['slug("  C++ in 10 steps ")', '"c-in-10-steps"'], ['slug("!!!")', '""'], ['slug("a--b")', '"a-b"']],
    }),
    fnTask('expert', 'The toolbox', {
      prompt: 'Read commands until the input ends. The first word is the tool, the rest of the line the text. `upper` shows it in capital letters, `size` shows its number of characters, and `reverse` shows it backwards. Any other tool gives `? name`. Write a function for each tool that returns its answer, and `run`, which takes the tool and the text and returns the text to show. `main` is ready.',
      headers: CS,
      write: cpp`std::string upper(const std::string& text) {
    std::string result;
    for (char c : text) {
        result += static_cast<char>(std::toupper(c));
    }
    return result;
}

std::string reverse(const std::string& text) {
    std::string result;
    for (char c : text) {
        result = c + result;
    }
    return result;
}

std::string run(const std::string& tool, const std::string& text) {
    if (tool == "upper") {
        return upper(text);
    }
    if (tool == "size") {
        return std::to_string(text.size());
    }
    if (tool == "reverse") {
        return reverse(text);
    }
    return "? " + tool;
}`,
      main: cpp`std::string tool, text;
while (std::cin >> tool && std::getline(std::cin >> std::ws, text)) {
    std::cout << run(tool, text) << "\n";
}`,
      hint: '`run` has one `if` with a `return` for each tool. The size is a number: `std::to_string(text.size())`.',
      input: 'upper hello there\nsize hello there\ndance now\nreverse abc\n',
      shows: 'HELLO THERE\n11\n? dance\ncba',
      calls: [['run("upper", "a1")', '"A1"'], ['run("reverse", "")', '""'], ['run("size", "")', '"0"'], ['run("", "x")', '"? "']],
    }),
  ],
  questions: [
    mc('Which parameter suits a tool that only looks at the text?', ['const std::string& text', 'std::string& text', 'int text', 'std::string* text'], 0, 'No copy, and no danger of changing it.'),
    mc('`squeeze(line);` stands alone on a line and still does something. Why?', ['It changes line through a reference', 'It shows the text', 'It returns the text', 'It doesn\'t do anything'], 0, 'Its parameter is `std::string& text`.'),
    mc('Why check `!result.empty()` before `result.back()`?', ['An empty text has no last character', 'It is faster', 'back() needs two characters', 'It looks better'], 0, 'CodeQuest would stop with an error.'),
    mc('What does `std::string("abcdef").substr(0, 3)` give?', ['abc', 'abcd', 'def', 'c'], 0, 'Three characters from index 0.', fnGives('abc', 'void nothing() {}', 'std::cout << std::string("abcdef").substr(0, 3);', S)),
    mc('Why does `run` return a text instead of showing it?', ['It is easier to test and to use elsewhere', 'It couldn\'t show it', 'It is shorter', 'std::cout works only in main'], 0, 'Showing is left to `main`.'),
    mc('What does `std::cin >> std::ws` do before `std::getline`?', ['It skips the space between the tool and the text', 'It reads one word', 'It ends the line', 'It waits'], 0, 'Otherwise the text would begin with a space.'),
  ],
})
