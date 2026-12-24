// Text and vectors: More about texts. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, exampleWith, fnGives, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const S = ['string']
export default makeTopic({
  id: 'text_functions',
  title: 'More about texts',
  paragraphs: [
    'A `std::string` can do much more than you have seen. Nearly all of these functions work with an index.',
    '`text.find("cat")` gives the index where something begins, or `std::string::npos` ("no position") if it isn\'t in there. Always check for that before you use the answer.',
    exampleWith(S, cpp`std::string mail = "ana@school.org";
std::size_t at = mail.find('@');
if (at != std::string::npos) {
    std::cout << "name: " << mail.substr(0, at) << "\n";
    std::cout << "host: " << mail.substr(at + 1) << "\n";
}`),
    '`substr(start, count)` cuts out a part, and without `count` everything up to the end. `rfind` searches from the end. `find(what, start)` begins at an index, which lets you find one match after the other.',
    'These functions **change** the text: `text.insert(3, "abc")`, `text.erase(3, 2)` (from index 3, two characters) and `text.replace(3, 2, "abc")`.',
    exampleWith(S, cpp`std::string text = "I like tea";
text.replace(7, 3, "coffee");
text.insert(2, "really ");
std::cout << text << "\n";`),
    'Two short questions: `text.starts_with("I ")` and `text.ends_with(".txt")`.',
    'Texts are compared letter by letter: `"apple" < "banana"` is true. Capital letters come before all small ones, so `"Zoe" < "ana"` is true too. Turn both into small letters first if that bothers you.',
    'CodeQuest\'s compiler works with the simple letters of English in a `char`. Letters such as é or ш take up two or more characters, so `size()` counts them more than once.',
  ],
  sandboxCode: programWith(S, cpp`std::string file = "holiday.photo.jpg";
std::size_t dot = file.rfind('.');
std::cout << file.substr(0, dot) << "\n";
std::cout << file.substr(dot + 1) << "\n";`),
  sandboxSnippets: [
    snippet('Every match', programWith(S, cpp`std::string text = "to be or not to be";
std::size_t place = text.find("be");
while (place != std::string::npos) {
    std::cout << "at " << place << "\n";
    place = text.find("be", place + 1);
}`)),
    snippet('In the alphabet', programWith(S, cpp`std::string a = "apple", b = "banana";
std::cout << std::boolalpha << (a < b) << " " << ("Zoe" < a) << "\n";`)),
    snippet('Not checked', programWith(S, cpp`// Shows an error: there is no @, and npos is no index.
std::string mail = "ana";
std::size_t at = mail.find('@');
std::cout << mail[at] << "\n";`)),
  ],
  readMore: CPPREF('string/basic_string/find', 'cppreference: string::find'),
  challenges: [
    inMain('easy', 'Before the @', {
      prompt: 'Show the part of the address before the `@`. There always is one.',
      headers: S,
      given: cpp`std::string mail = "kim@code.org";`,
      add: cpp`std::cout << mail.substr(0, mail.find('@')) << "\n";`,
      hint: '`mail.find(\'@\')` gives the index, which is also the number of characters before it.',
      shows: 'kim',
      again: { swap: [['kim@code.org', 'a.lima@x.y']], shows: 'a.lima' },
    }),
    inMain('easy', 'Is it mentioned?', {
      prompt: 'Read a line. Show `yes` if it contains the word `sale` somewhere, otherwise `no`.',
      headers: S,
      given: cpp`std::string line;
std::getline(std::cin, line);`,
      add: cpp`if (line.find("sale") != std::string::npos) {
    std::cout << "yes\n";
} else {
    std::cout << "no\n";
}`,
      hint: 'Compare with `std::string::npos`. Index 0 is a match too!',
      input: 'big sale today\n',
      shows: 'yes',
      again: [{ input: 'nothing new\n', shows: 'no' }, { input: 'sale!\n', shows: 'yes' }],
    }),
    inMain('easy', 'A better word', {
      prompt: 'Replace `good` by `great` in the text, and show it.',
      headers: S,
      given: cpp`std::string text = "a good day";`,
      add: cpp`text.replace(text.find("good"), 4, "great");
std::cout << text << "\n";`,
      hint: '`text.replace(start, 4, "great")`, with the start from `find`. The 4 is the length of "good".',
      shows: 'a great day',
      again: { swap: [['"a good day"', '"good idea"']], shows: 'great idea' },
    }),
    fnTask('medium', 'The kind of file', {
      prompt: 'Write `extension`, which returns what stands after the last dot of a file name, or an empty text if there is no dot: `"photo.old.jpg"` gives `"jpg"`.',
      headers: S,
      write: cpp`std::string extension(const std::string& file) {
    std::size_t dot = file.rfind('.');
    if (dot == std::string::npos) {
        return "";
    }
    return file.substr(dot + 1);
}`,
      main: cpp`std::cout << extension("photo.old.jpg") << "\n";`,
      hint: '`rfind` finds the last one. Check for `npos` first.',
      shows: 'jpg',
      calls: [['extension("README")', '""'], ['extension("a.")', '""'], ['extension(".env")', '"env"']],
    }),
    fnTask('medium', 'How often?', {
      prompt: 'Write `count_matches`, which returns how often a text contains another one. Matches may overlap: `"aaa"` contains `"aa"` twice. The searched text is never empty.',
      headers: S,
      write: cpp`int count_matches(const std::string& text, const std::string& wanted) {
    int count = 0;
    std::size_t place = text.find(wanted);
    while (place != std::string::npos) {
        count++;
        place = text.find(wanted, place + 1);
    }
    return count;
}`,
      main: cpp`std::cout << count_matches("to be or not to be", "to") << "\n";`,
      hint: 'Find the first one. While it isn\'t `npos`, count, and search on from `place + 1`.',
      shows: '2',
      calls: [['count_matches("aaa", "aa")', 2], ['count_matches("tea", "x")', 0], ['count_matches("", "x")', 0]],
    }),
    fnTask('medium', 'Hide the middle', {
      prompt: 'Write `mask`, which shows only the last four characters of a text and puts `*` for all others: `"12345678"` gives `"****5678"`. Texts of four or fewer characters stay as they are.',
      headers: S,
      write: cpp`std::string mask(const std::string& text) {
    if (text.size() <= 4) {
        return text;
    }
    return std::string(text.size() - 4, '*') + text.substr(text.size() - 4);
}`,
      main: cpp`std::cout << mask("12345678") << "\n";`,
      hint: '`std::string(text.size() - 4, \'*\')` and the last four from `substr`. Deal with short texts first: `size() - 4` can\'t be negative.',
      shows: '****5678',
      calls: [['mask("1234")', '"1234"'], ['mask("")', '""'], ['mask("12345")', '"*2345"']],
    }),
    fnTask('hard', 'Between the brackets', {
      prompt: 'Write `inside`, which returns the text between the first `(` and the first `)` after it. If one of them is missing, return an empty text.',
      headers: S,
      write: cpp`std::string inside(const std::string& text) {
    std::size_t open = text.find('(');
    if (open == std::string::npos) {
        return "";
    }
    std::size_t close = text.find(')', open);
    if (close == std::string::npos) {
        return "";
    }
    return text.substr(open + 1, close - open - 1);
}`,
      main: cpp`std::cout << inside("Lima (Peru) is large") << "\n";`,
      hint: 'Search for `)` from the `(` on: `text.find(\')\', open)`. The part between has `close - open - 1` characters.',
      shows: 'Peru',
      calls: [['inside("no brackets")', '""'], ['inside(") (a)")', '"a"'], ['inside("(open")', '""'], ['inside("()")', '""']],
    }),
    fnTask('hard', 'Commas in large numbers', {
      prompt: 'Write `with_commas`, which returns a whole number (0 or more) with a comma after every three digits from the right: 1234567 gives `"1,234,567"`.',
      headers: S,
      write: cpp`std::string with_commas(long long number) {
    std::string text = std::to_string(number);
    for (std::size_t left = text.size(); left > 3; left -= 3) {
        text.insert(left - 3, ",");
    }
    return text;
}`,
      main: cpp`std::cout << with_commas(1234567) << "\n";`,
      hint: 'Make a text of the number. Insert the commas from the right to the left, so that the indexes further left stay right: at `size - 3`, `size - 6` and so on, but never at 0.',
      shows: '1,234,567',
      calls: [['with_commas(0)', '"0"'], ['with_commas(999)', '"999"'], ['with_commas(1000)', '"1,000"'], ['with_commas(123456)', '"123,456"']],
    }),
    fnTask('expert', 'Fill in the letter', {
      prompt: 'Write `fill_in`, which replaces every `{name}` in the caller\'s text by a given name. The new name may itself contain `{name}`, and that must not lead to an endless loop.',
      headers: S,
      write: cpp`void fill_in(std::string& text, const std::string& name) {
    const std::string mark = "{name}";
    std::size_t place = text.find(mark);
    while (place != std::string::npos) {
        text.replace(place, mark.size(), name);
        place = text.find(mark, place + name.size());
    }
}`,
      main: cpp`std::string letter = "Dear {name}, happy birthday, {name}!";
fill_in(letter, "Ana");
std::cout << letter << "\n";`,
      hint: 'After replacing, search on **behind** the new name: `text.find(mark, place + name.size())`.',
      shows: 'Dear Ana, happy birthday, Ana!',
      tests: [after('std::string t = "{name}{name}"', 'fill_in(t, "x")', 't == "xx"'), after('std::string t = "{name}"', 'fill_in(t, "a{name}b")', 't == "a{name}b"'), after('std::string t = "hello"', 'fill_in(t, "x")', 't == "hello"')],
    }),
    fnTask('expert', 'In the order of the alphabet', {
      prompt: 'Write `comes_before`, which returns whether the first text comes before the second in the alphabet, no matter if letters are small or capital: `"apple"` comes before `"Banana"`, and `"Tea"` before `"teapot"`. Equal texts give `false`.',
      headers: ['cctype', 'string'],
      write: cpp`std::string lower(std::string text) {
    for (char& c : text) {
        c = static_cast<char>(std::tolower(c));
    }
    return text;
}

bool comes_before(const std::string& a, const std::string& b) {
    return lower(a) < lower(b);
}`,
      main: cpp`std::cout << std::boolalpha << comes_before("apple", "Banana") << "\n";`,
      hint: 'A helper makes small letters. Here a parameter **by copy** is handy, since you want a changed copy anyway. Then compare with `<`.',
      shows: 'true',
      calls: [['comes_before("Banana", "apple")', false], ['comes_before("Tea", "teapot")', true], ['comes_before("TEA", "tea")', false], ['comes_before("", "a")', true], ['comes_before("Zoe", "ana")', false]],
    }),
  ],
  questions: [
    mc('What does `text.find("x")` give if there is no x?', ['std::string::npos', '0', '-1', 'false'], 0, 'Compare with it before you use the index.', gives('yes', cpp`std::string text = "tea";
std::cout << (text.find("x") == std::string::npos ? "yes" : "no");`, S)),
    mc('What does `std::string("football").substr(4)` give?', ['ball', 'foot', 'b', 'tball'], 0, 'From index 4 to the end.', gives('ball', 'std::cout << std::string("football").substr(4);', S)),
    mc('What does `text.erase(1, 2)` do to "plane"?', ['It becomes pne', 'It becomes pl', 'It becomes ane', 'It becomes plan'], 0, 'From index 1, two characters go: l and a.', gives('pne', cpp`std::string text = "plane";
text.erase(1, 2);
std::cout << text;`, S)),
    mc('Why is `if (text.find("a"))` wrong?', ['A match at index 0 counts as false', 'find gives a bool', 'It needs quotes', 'It is right'], 0, 'And `npos` would count as true. Compare with `npos` instead.'),
    mc('Which finds the **last** dot?', ['text.rfind(\'.\')', 'text.find(\'.\')', 'text.back(\'.\')', 'text.last(\'.\')'], 0, 'The r stands for "reverse".', gives('3', cpp`std::string text = "a.b.c";
std::cout << text.rfind('.');`, S)),
    mc('Is `"Zebra" < "ant"` true for two strings?', ['Yes, capital letters come first', 'No, z comes after a', 'Only for short texts', 'It doesn\'t compile'], 0, 'All capital letters have smaller numbers than the small ones.', gives('1', cpp`std::string a = "Zebra", b = "ant";
std::cout << (a < b);`, S)),
    mc('What does `file.ends_with(".txt")` answer?', ['Whether the name ends like that', 'The index of the dot', 'The name without .txt', 'The size'], 0, 'A `bool`, just like `starts_with`.', gives('1', 'std::cout << std::string("a.txt").ends_with(".txt");', S)),
    mc('How do you find the second match?', ['text.find(wanted, first + 1)', 'text.find(wanted) twice', 'text.find2(wanted)', 'text.rfind(wanted)'], 0, 'The second argument says where to begin.', fnGives('4', 'void nothing() {}', cpp`std::string t = "bananas";
std::cout << t.find("as", t.find("an") + 1) - 1;`, S)),
    qShort('What does `std::string("teapot").find("pot")` give?', '3', 'The index where the match begins.', gives('3', 'std::cout << std::string("teapot").find("pot");', S)),
  ],
})
