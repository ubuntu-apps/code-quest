// Memory and smart pointers: Looking without copying. Lesson, Try-it snippets, challenges and quiz.
import { cpp, CPPREF, exampleWith, fnExample, fnFails, fnGives, fnProgram, fnTask, gives, makeTopic, mc, programWith, qShort, snippet } from '../_builders.mjs'

const SV = ['string', 'string_view']
const SP = ['span', 'vector']
export default makeTopic({
  id: 'borrowing',
  title: 'Looking without copying',
  paragraphs: [
    'Often a function only wants to look at a part of a text or of a vector. `substr` makes a new text for that. A `std::string_view` only looks: it holds an address and a length, and copies nothing.',
    exampleWith(SV, cpp`std::string text = "colour=blue";
std::string_view all = text;
std::string_view value = all.substr(7);
std::cout << value << " " << value.size() << "\n";`),
    'It can do most of what a `std::string` can: `size()`, `[i]`, `find`, `substr`, `starts_with`, `==`. It can\'t change the text. As a parameter it takes everything: a `std::string`, a part of one, or a text in quotes.',
    '`remove_prefix(n)` and `remove_suffix(n)` move its start and its end. The text itself stays as it is.',
    'A `std::span<int>` is the same for numbers and all other things that lie side by side: a vector, an array, or a part of them. With `std::span<const int>`, it may only read.',
    fnExample(cpp`int sum(std::span<const int> values) {
    int total = 0;
    for (int n : values) {
        total += n;
    }
    return total;
}`, cpp`std::vector<int> v = {1, 2, 3, 4};
int a[] = {10, 20};
std::cout << sum(v) << " " << sum(a) << " " << sum(std::span(v).subspan(1, 2)) << "\n";`, SP),
    '**Both own nothing.** They are good as parameters, because the caller\'s text lives longer than the call. It is dangerous to keep them, or to return them from a text of your own function. If something should stay, make a `std::string` or a `std::vector` out of it: `std::string(value)`.',
  ],
  sandboxCode: fnProgram(cpp`std::string_view first_word(std::string_view text) {
    return text.substr(0, text.find(' '));
}`, cpp`std::string line = "hello big world";
std::cout << first_word(line) << "\n";
std::cout << first_word("one") << "\n";
std::string_view rest = line;
rest.remove_prefix(6);
std::cout << rest << "\n";`, SV),
  sandboxSnippets: [
    snippet('Change through a span', fnProgram(cpp`void clear(std::span<int> values) {
    for (int& n : values) {
        n = 0;
    }
}`, cpp`std::vector<int> v = {1, 2, 3, 4, 5};
clear(std::span(v).first(2));
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`, SP)),
    snippet('The text is gone', programWith(SV, cpp`// Shows an error: the text has ended, and the view still looks at it.
std::string_view view;
{
    std::string text = "a text that is long enough for the heap";
    view = text;
}
std::cout << view << "\n";`)),
  ],
  readMore: CPPREF('string/basic_string_view', 'cppreference: std::string_view'),
  challenges: [
    fnTask('easy', 'How many of these?', {
      prompt: 'Write `count_char`, which takes a `std::string_view` and a character, and returns how often it occurs.',
      headers: SV,
      write: cpp`int count_char(std::string_view text, char wanted) {
    int count = 0;
    for (char c : text) {
        if (c == wanted) {
            count++;
        }
    }
    return count;
}`,
      main: cpp`std::string s = "banana";
std::cout << count_char(s, 'a') << " " << count_char("tree", 'e') << "\n";`,
      hint: 'A `std::string_view` is taken by value, without `const &`. It is as small as two numbers.',
      shows: '3 2',
      calls: [['count_char("", \'x\')', 0]],
    }),
    fnTask('easy', 'The largest of a part', {
      prompt: 'Write `largest`, which takes a `std::span<const int>` that is never empty, and returns the largest value.',
      headers: SP,
      write: cpp`int largest(std::span<const int> values) {
    int best = values[0];
    for (int n : values) {
        if (n > best) {
            best = n;
        }
    }
    return best;
}`,
      main: cpp`std::vector<int> v = {5, 90, 7, 12};
std::cout << largest(v) << " " << largest(std::span(v).subspan(2)) << "\n";`,
      hint: 'You use a span just like a vector.',
      shows: '90 12',
      calls: [['largest(std::vector<int>{-5, -9})', -5]],
    }),
    fnTask('easy', 'Without the ending', {
      prompt: 'Write `without_extension`, which returns the name of a file without its ending: `photo.jpg` becomes `photo`. Everything up to the last dot stays, and a name without a dot stays as it is.',
      headers: SV,
      write: cpp`std::string_view without_extension(std::string_view name) {
    return name.substr(0, name.rfind('.'));
}`,
      main: cpp`std::cout << without_extension("photo.jpg") << " " << without_extension("a.b.txt") << "\n";`,
      hint: '`rfind` looks from the back. If there is no dot, it gives a huge number, and `substr` then simply takes everything.',
      shows: 'photo a.b',
      calls: [['without_extension("README")', '"README"']],
    }),
    fnTask('medium', 'Cut off the spaces', {
      prompt: 'Write `trim`, which returns a text without the spaces at its start and end, and copies nothing. Use `remove_prefix` and `remove_suffix`.',
      headers: SV,
      write: cpp`std::string_view trim(std::string_view text) {
    while (text.starts_with(' ')) {
        text.remove_prefix(1);
    }
    while (text.ends_with(' ')) {
        text.remove_suffix(1);
    }
    return text;
}`,
      main: cpp`std::cout << "[" << trim("   hello you ") << "]\n";`,
      hint: '`while (text.starts_with(\' \'))`, and then the same for the end.',
      shows: '[hello you]',
      calls: [['trim("")', '""'], ['trim("   ")', '""'], ['trim("a")', '"a"']],
    }),
    fnTask('medium', 'The average of the window', {
      prompt: 'Write `averages`, which returns the average of every `width` neighbouring values. {1, 2, 3, 4} with 2 gives {1.5, 2.5, 3.5}. Use `subspan(i, width)` and a helper for the average. If there are too few values, the answer is empty.',
      headers: SP,
      write: cpp`double average(std::span<const double> values) {
    double sum = 0;
    for (double v : values) {
        sum += v;
    }
    return sum / values.size();
}

std::vector<double> averages(std::span<const double> values, std::size_t width) {
    std::vector<double> result;
    for (std::size_t i = 0; i + width <= values.size(); i++) {
        result.push_back(average(values.subspan(i, width)));
    }
    return result;
}`,
      main: cpp`std::vector<double> v = {1, 2, 3, 4};
for (double a : averages(v, 2)) {
    std::cout << a << " ";
}
std::cout << "\n";`,
      hint: 'The last window begins where `i + width` is exactly the size.',
      shows: '1.5 2.5 3.5',
      calls: [['averages(std::vector<double>{1}, 2).empty()', true], ['averages(std::vector<double>{2, 4}, 2)[0]', 3]],
    }),
    fnTask('medium', 'Name and value', {
      prompt: 'Write `split_at`, which cuts a text at the first `=` and returns both parts in a `Setting`. Without a `=`, everything is the name. Then write `keep`, which returns a `Kept` with real copies, which can be stored.',
      headers: SV,
      above: cpp`struct Setting {
    std::string_view name, value;
};

struct Kept {
    std::string name, value;
};`,
      write: cpp`Setting split_at(std::string_view text) {
    std::size_t at = text.find('=');
    if (at == std::string_view::npos) {
        return {text, ""};
    }
    return {text.substr(0, at), text.substr(at + 1)};
}

Kept keep(const Setting& s) {
    return {std::string(s.name), std::string(s.value)};
}`,
      main: cpp`Kept k;
{
    std::string line = "favourite colour=a very light blue";
    k = keep(split_at(line));
}
std::cout << k.name << " -> " << k.value << "\n";`,
      hint: 'A copy of a view is `std::string(s.name)`. A `std::string_view` doesn\'t turn into a `std::string` by itself.',
      shows: 'favourite colour -> a very light blue',
      calls: [['split_at("a=b=c").value', '"b=c"'], ['split_at("abc").name', '"abc"'], ['split_at("abc").value', '""'], ['split_at("=x").name', '""']],
    }),
    fnTask('hard', 'All words, no copies', {
      prompt: 'Write `words`, which returns the words of a text as a vector of `std::string_view`. Between them there may be several spaces.',
      headers: ['string', 'string_view', 'vector'],
      write: cpp`std::vector<std::string_view> words(std::string_view text) {
    std::vector<std::string_view> result;
    while (true) {
        std::size_t start = text.find_first_not_of(' ');
        if (start == std::string_view::npos) {
            return result;
        }
        text.remove_prefix(start);
        std::size_t length = std::min(text.find(' '), text.size());
        result.push_back(text.substr(0, length));
        text.remove_prefix(length);
    }
}`,
      main: cpp`std::string line = "  the quick  brown fox ";
for (std::string_view w : words(line)) {
    std::cout << w << "\n";
}`,
      hint: '`find_first_not_of(\' \')` finds the start of a word. Cut off what is before it, then take everything up to the next space.',
      shows: 'the\nquick\nbrown\nfox',
      calls: [['words("").empty()', true], ['words("   ").empty()', true], ['words("one").size()', 1]],
    }),
    fnTask('hard', 'The dangerous one', {
      prompt: '`shout` returns a view of a text that ends together with the function. Repair it, so that it is safe. Think about which type fits for the parameter, and which for the answer.',
      headers: ['cctype', 'string', 'string_view'],
      starter: fnProgram(cpp`std::string_view shout(std::string_view text) {
    std::string result;
    for (char c : text) {
        result += static_cast<char>(std::toupper(c));
    }
    result += "!";
    return result;
}`, cpp`std::cout << shout("a long sentence that lies on the heap") << "\n";`, ['cctype', 'string', 'string_view']),
      answer: fnProgram(cpp`std::string shout(std::string_view text) {
    std::string result;
    for (char c : text) {
        result += static_cast<char>(std::toupper(c));
    }
    result += "!";
    return result;
}`, cpp`std::cout << shout("a long sentence that lies on the heap") << "\n";`, ['cctype', 'string', 'string_view']),
      hint: 'The parameter may stay a view, for the caller\'s text lives long enough. The answer must own its text.',
      shows: 'A LONG SENTENCE THAT LIES ON THE HEAP!',
      again: { swap: [['a long sentence that lies on the heap', 'hi']], shows: 'HI!' },
    }),
    fnTask('expert', 'Divide and search', {
      prompt: 'Write `contains_sorted`, which looks for a value in a sorted span by halving: look at the middle, and go on with only one half, using `first(n)` and `subspan(n)`.',
      headers: SP,
      write: cpp`bool contains_sorted(std::span<const int> values, int wanted) {
    while (!values.empty()) {
        std::size_t middle = values.size() / 2;
        if (values[middle] == wanted) {
            return true;
        }
        values = wanted < values[middle] ? values.first(middle) : values.subspan(middle + 1);
    }
    return false;
}`,
      main: cpp`std::vector<int> v = {2, 5, 8, 13, 21, 34};
std::cout << std::boolalpha << contains_sorted(v, 13) << " " << contains_sorted(v, 14) << "\n";`,
      hint: 'If the wanted value is smaller, the rest is `values.first(middle)`, otherwise `values.subspan(middle + 1)`. The one in the middle is left out in both cases.',
      shows: 'true false',
      calls: [['contains_sorted({}, 1)', false], ['contains_sorted(std::vector<int>{1, 3}, 3)', true], ['contains_sorted(std::vector<int>{1, 3}, 1)', true], ['contains_sorted(std::vector<int>{1, 3}, 4)', false]],
    }),
    fnTask('expert', 'A tiny calculator', {
      prompt: 'Write `add_up`, which calculates texts such as `"12+30-2"`: whole numbers without a sign in front, joined by `+` and `-`, without spaces. All texts are right. Eat the text from the front: a helper `take_number(std::string_view& text)` reads the digits at the start and cuts them off, since it changes the caller\'s view.',
      headers: ['cctype', 'string_view'],
      write: cpp`int take_number(std::string_view& text) {
    int n = 0;
    while (!text.empty() && std::isdigit(text[0])) {
        n = n * 10 + (text[0] - '0');
        text.remove_prefix(1);
    }
    return n;
}

int add_up(std::string_view text) {
    int sum = take_number(text);
    while (!text.empty()) {
        char sign = text[0];
        text.remove_prefix(1);
        int n = take_number(text);
        sum += sign == '+' ? n : -n;
    }
    return sum;
}`,
      main: cpp`std::cout << add_up("12+30-2") << "\n";`,
      hint: 'The digit `\'7\'` minus `\'0\'` is the number 7. After the first number, there is always a sign and then a number, until the text is empty.',
      shows: '40',
      calls: [['add_up("7")', 7], ['add_up("1-2-3")', -4], ['add_up("0+100")', 100]],
    }),
  ],
  questions: [
    mc('What does a `std::string_view` hold?', ['An address and a length', 'A copy of the text', 'Only one character', 'A list of words'], 0, 'It only looks.'),
    mc('What is it good for?', ['As a parameter that only reads a text', 'To store a text for a long time', 'To change a text', 'To add up numbers'], 0, 'It takes strings, parts and texts in quotes.'),
    mc('What does this show?\n```\nstd::string_view v = "hello";\nv.remove_prefix(2);\nstd::cout << v;\n```', ['llo', 'hello', 'he', 'hel'], 0, 'The view begins two characters later.', gives('llo', 'std::string_view v = "hello";\nv.remove_prefix(2);\nstd::cout << v;', ['string_view'])),
    mc('What is dangerous?', ['Returning a view of a text made in the function', 'Taking a view as a parameter', 'Comparing two views', 'Asking for its size'], 0, 'The text ends together with the function.', fnFails('', 'std::string_view f() { std::string s = "a text that is long enough"; return s; }', 'std::cout << f();', SV)),
    mc('How do you make a real copy out of the view `v`?', ['std::string(v)', 'v.copy', '&v', 'v'], 0, 'Then you own the text.'),
    mc('What can be given to a parameter `std::span<const int>`?', ['A vector, an array, or a part of them', 'Only a vector', 'Only an array', 'A map'], 0, 'Everything that lies side by side.'),
    mc('What is `std::span(v).subspan(1, 2)` for {5, 6, 7, 8}?', ['6 7', '5 6', '6 7 8', '7 8'], 0, 'From index 1, two values.', fnGives('67', '', 'std::vector<int> v = {5, 6, 7, 8};\nfor (int n : std::span(v).subspan(1, 2)) { std::cout << n; }', SP)),
    mc('What is the difference between `std::span<int>` and `std::span<const int>`?', ['The first may change the values', 'The second is a copy', 'None', 'The first is shorter'], 0, 'Take the one with `const` if you only read.'),
    qShort('Which type looks at a text without owning it? Write it without `std::`.', 'string_view', 'For numbers, there is `span`.'),
  ],
})
