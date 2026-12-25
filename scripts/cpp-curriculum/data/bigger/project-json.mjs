// Templates, exceptions and bigger programs side quest (hard): Reading JSON. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, makeProject, mc, snippet, throws } from '../_builders.mjs'

const H = ['cctype', 'map', 'stdexcept', 'string', 'variant', 'vector']
const VALUE = cpp`struct Value;
using List = std::vector<Value>;
using Object = std::map<std::string, Value>;

// Exactly one of: null, true or false, a number, a text, a list, an object
struct Value {
    std::variant<std::nullptr_t, bool, double, std::string, List, Object> data = nullptr;
};

class JsonError : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};`
const SHOW = cpp`void write(std::ostream& out, const Value& v) {
    if (std::holds_alternative<std::nullptr_t>(v.data)) {
        out << "null";
    } else if (auto* b = std::get_if<bool>(&v.data)) {
        out << (*b ? "true" : "false");
    } else if (auto* n = std::get_if<double>(&v.data)) {
        out << *n;
    } else if (auto* s = std::get_if<std::string>(&v.data)) {
        out << '"' << *s << '"';
    } else if (auto* list = std::get_if<List>(&v.data)) {
        out << '[';
        for (std::size_t i = 0; i < list->size(); i++) {
            out << (i > 0 ? "," : "");
            write(out, (*list)[i]);
        }
        out << ']';
    } else {
        bool first = true;
        out << '{';
        for (const auto& [key, value] : std::get<Object>(v.data)) {
            out << (first ? "" : ",") << '"' << key << "\":";
            write(out, value);
            first = false;
        }
        out << '}';
    }
}`
const PARSER = cpp`class Parser {
public:
    explicit Parser(const std::string& text) : text_(text) {}

    Value parse() {
        Value v = value();
        skip_spaces();
        if (at_ < text_.size()) {
            fail("something follows");
        }
        return v;
    }

private:
    [[noreturn]] void fail(const std::string& reason) const {
        throw JsonError(reason + " at " + std::to_string(at_));
    }

    void skip_spaces() {
        while (at_ < text_.size() && std::isspace(text_[at_])) {
            at_++;
        }
    }

    // The next character that isn't a space, or 0 at the end
    char next() {
        skip_spaces();
        return at_ < text_.size() ? text_[at_] : '\0';
    }

    void expect(char c) {
        if (next() != c) {
            fail(std::string("expected ") + c);
        }
        at_++;
    }

    bool word(const std::string& w) {
        if (text_.compare(at_, w.size(), w) != 0) {
            return false;
        }
        at_ += w.size();
        return true;
    }

    Value value() {
        char c = next();
        if (c == '"') return {string()};
        if (c == '[') return {list()};
        if (c == '{') return {object()};
        if (c == '-' || std::isdigit(c)) return {number()};
        if (word("true")) return {true};
        if (word("false")) return {false};
        if (word("null")) return {nullptr};
        fail("unexpected");
    }

    double number() {
        std::size_t used = 0;
        double n = 0;
        try {
            n = std::stod(text_.substr(at_), &used);
        } catch (const std::exception&) {
            fail("bad number");
        }
        at_ += used;
        return n;
    }

    std::string string() {
        expect('"');
        std::size_t end = text_.find('"', at_);
        if (end == std::string::npos) {
            fail("no end of the text");
        }
        std::string s = text_.substr(at_, end - at_);
        at_ = end + 1;
        return s;
    }

    List list() {
        List all;
        expect('[');
        if (next() != ']') {
            all.push_back(value());
            while (next() == ',') {
                at_++;
                all.push_back(value());
            }
        }
        expect(']');
        return all;
    }

    Object object() {
        Object all;
        expect('{');
        if (next() != '}') {
            entry(all);
            while (next() == ',') {
                at_++;
                entry(all);
            }
        }
        expect('}');
        return all;
    }

    void entry(Object& all) {
        skip_spaces();
        std::string key = string();
        expect(':');
        all[key] = value();
    }

    std::string text_;
    std::size_t at_ = 0;
};`
const BASE = `${VALUE}\n\n${SHOW}`
const FULL = `${BASE}\n\n${PARSER}`

export default makeProject('hard', {
  id: 'proj_json',
  title: 'Reading JSON',
  paragraphs: [
    'Almost all programs that talk to each other over the internet use the same form for their data. It is called **JSON**:',
    '```json\n{"name": "Ann", "age": 9, "pets": ["Rex", "Mia"], "member": true, "car": null}\n```',
    'There are only six kinds of values: `null`, `true` or `false`, a number, a text in quotation marks, a **list** in `[ ]`, and an **object** in `{ }` with a name for each value. Lists and objects may contain any values, also further lists and objects.',
    'In C++, `std::variant` fits exactly. Because a list contains values and a value may be a list, `Value` is promised first: `struct Value;`.',
    'Reading works as with the formulas: one function for each kind, and they call each other. If something is wrong, a `JsonError` flies, and says at which place. This is the hardest part, so you build it in several steps.',
  ],
  sandboxCode: fnProgram(FULL, cpp`Value v = Parser(R"({"name": "Ann", "pets": ["Rex", "Mia"], "age": 9})").parse();
write(std::cout, v);
std::cout << "\n";
const Object& ann = std::get<Object>(v.data);
std::cout << std::get<List>(ann.at("pets").data).size() << " pets\n";
try {
    Parser("[1, 2").parse();
} catch (const JsonError& e) {
    std::cout << e.what() << "\n";
}`, H),
  sandboxSnippets: [
    snippet('Made by hand', fnProgram(BASE, cpp`Value v = {List{{1.0}, {std::string("two")}, {true}, {nullptr}}};
write(std::cout, v);
std::cout << "\n";`, H)),
    snippet('Texts with quotation marks', fnProgram('', cpp`// Between R"( and )" everything stands as it is, so \ and " need nothing special.
std::cout << R"({"a": 1})" << "\n";`, ['string'])),
  ],
  challenges: [
    fnTask('easy', 'What is it?', {
      prompt: 'Write `kind`, which returns the kind of a value: `null`, `bool`, `number`, `text`, `list` or `object`.',
      headers: H,
      above: VALUE,
      write: cpp`std::string kind(const Value& v) {
    const std::vector<std::string> names = {"null", "bool", "number", "text", "list", "object"};
    return names[v.data.index()];
}`,
      main: 'std::cout << kind({5.0}) << " " << kind({nullptr}) << " " << kind({List{}}) << " " << kind({std::string("a")}) << "\\n";',
      hint: '`v.data.index()` gives the number of the type in the variant, from 0. Or ask with `std::holds_alternative` for each.',
      shows: 'number null list text',
      calls: [['kind({true})', '"bool"'], ['kind({Object{}})', '"object"']],
    }),
    fnTask('easy', 'How many values?', {
      prompt: 'Write `count_values`, which returns how many values there are in all: 1 for the value itself, plus all that are in lists and objects, at any depth.',
      headers: H,
      above: VALUE,
      write: cpp`int count_values(const Value& v) {
    int count = 1;
    if (auto* list = std::get_if<List>(&v.data)) {
        for (const Value& inner : *list) {
            count += count_values(inner);
        }
    } else if (auto* object = std::get_if<Object>(&v.data)) {
        for (const auto& [key, inner] : *object) {
            count += count_values(inner);
        }
    }
    return count;
}`,
      main: cpp`Value v = {List{{1.0}, {List{{true}, {nullptr}}}}};
std::cout << count_values(v) << " " << count_values({5.0}) << "\n";`,
      hint: 'The function calls itself for each inner value. The keys of an object don\'t count.',
      shows: '5 1',
      calls: [['count_values({Object{{"a", {1.0}}, {"b", {List{}}}}})', 3]],
    }),
    fnTask('medium', 'Write it as JSON', {
      prompt: 'Write `write(out, v)`, which writes a value as JSON to a `std::ostream&`, without spaces: `{"a":[1,true,null],"b":"tea"}`. Texts contain nothing special here.',
      headers: H,
      above: VALUE,
      write: SHOW,
      main: cpp`Value v = {Object{{"b", {std::string("tea")}}, {"a", {List{{1.0}, {true}, {nullptr}}}}}};
write(std::cout, v);
std::cout << "\n";
write(std::cout, {List{}});
std::cout << "\n";`,
      hint: 'A chain of `std::get_if` for all kinds. For lists and objects, call yourself for each value, and put a comma in front of all but the first.',
      shows: '{"a":[1,true,null],"b":"tea"}\n[]',
      again: { swap: [['{1.0}', '{2.5}'], ['{List{}}', '{Object{}}']], shows: '{"a":[2.5,true,null],"b":"tea"}\n{}' },
    }),
    fnTask('medium', 'Along a path', {
      prompt: 'Write `find(v, path)`, which follows a path of texts into nested values. In an object, each part is a key, and in a list a number from 0. It returns a pointer to the value found, or `nullptr` if there is nothing. An empty path gives the value itself.',
      headers: H,
      above: BASE,
      write: cpp`const Value* find(const Value& v, const std::vector<std::string>& path) {
    const Value* now = &v;
    for (const std::string& part : path) {
        if (auto* object = std::get_if<Object>(&now->data)) {
            auto it = object->find(part);
            if (it == object->end()) {
                return nullptr;
            }
            now = &it->second;
        } else if (auto* list = std::get_if<List>(&now->data)) {
            std::size_t i = 0;
            try {
                i = std::stoul(part);
            } catch (const std::exception&) {
                return nullptr;
            }
            if (i >= list->size()) {
                return nullptr;
            }
            now = &(*list)[i];
        } else {
            return nullptr;
        }
    }
    return now;
}`,
      main: cpp`Value v = {Object{{"pets", {List{{std::string("Rex")}, {std::string("Mia")}}}}}};
write(std::cout, *find(v, {"pets", "1"}));
std::cout << " " << std::boolalpha << (find(v, {"pets", "2"}) == nullptr) << (find(v, {"cars"}) == nullptr) << "\n";`,
      hint: 'A pointer `now` moves on with each part. `std::stoul` makes a number that isn\'t negative, and throws if there is none.',
      shows: '"Mia" truetrue',
      calls: [['find({List{}}, {"x"}) == nullptr', true], ['find({5.0}, {"0"}) == nullptr', true]],
      tests: [after('Value v = {5.0}', '(void)v', 'find(v, {}) == &v')],
    }),
    fnTask('hard', 'Read simple values', {
      prompt: 'Now reading begins. Write a class `Parser` with a constructor for the text, and `parse()`, which reads **one** value: `null`, `true`, `false`, a number (`std::stod`), a text in quotation marks, or a list of these in `[ ]`, also nested. Spaces may stand anywhere between the parts. Objects come in the next challenge. Everything that is wrong throws a `JsonError` with any text, also if something follows after the value.',
      headers: H,
      above: BASE,
      write: PARSER,
      main: cpp`std::string line;
while (std::getline(std::cin, line)) {
    try {
        write(std::cout, Parser(line).parse());
        std::cout << "\n";
    } catch (const JsonError&) {
        std::cout << "broken\n";
    }
}`,
      hint: 'Keep the position in a member. One function for each kind: `value()` looks at the next character, and calls the right one. For a list: after `[`, read values as long as a `,` follows, and then a `]` must come. Think of the empty list.',
      input: '42\n [1, [ ], "tea" ,true]\nnull\n[1, 2\n[1,]\n5 6\nmaybe\n',
      shows: '42\n[1,[],"tea",true]\nnull\nbroken\nbroken\nbroken\nbroken',
      again: { input: '-2.5\n"open\n\n[[[]]]\n[,]\n"a b"\n', shows: '-2.5\nbroken\nbroken\n[[[]]]\nbroken\n"a b"' },
      tests: [throws('Parser("").parse()', 'JsonError'), throws('Parser("]").parse()', 'JsonError')],
    }),
    fnTask('expert', 'All of JSON, with the place', {
      prompt: 'Now add objects: `{ "name" : value , ... }`, also empty ones. If a key appears twice, the last one counts. The text of the `JsonError` should now end with the place, counted from 0, at which the reader noticed the mistake: `... at 6`. Mistakes are noticed at the first character that doesn\'t fit (or at the end of the text). For a text without an end, it is the character after the opening quotation mark. The part in front of `at` is up to you. The main program shows only the number.',
      headers: H,
      above: BASE,
      write: PARSER,
      main: cpp`std::string line;
while (std::getline(std::cin, line)) {
    try {
        write(std::cout, Parser(line).parse());
        std::cout << "\n";
    } catch (const JsonError& e) {
        std::string text = e.what();
        std::cout << "broken" << text.substr(text.rfind(" at ")) << "\n";
    }
}`,
      hint: 'One private function `fail(reason)`, which puts the position behind it and throws, is used everywhere. Skip spaces before you look at the next character.',
      input: '{"b": [1, {"c": null}], "a" : "tea"}\n{ }\n{"a": 1, "a": 2}\n{"a" 1}\n[1, 2\n{"a": }\n[1 2]\n',
      shows: '{"a":"tea","b":[1,{"c":null}]}\n{}\n{"a":2}\nbroken at 5\nbroken at 5\nbroken at 6\nbroken at 3\n'.trim(),
      again: { input: '{a: 1}\n{"a": 1,}\n"tea\n{"x": {"y": {}}}\n{} {}\n', shows: 'broken at 1\nbroken at 8\nbroken at 1\n{"x":{"y":{}}}\nbroken at 3' },
      tests: [throws('Parser("{").parse()', 'JsonError')],
    }),
  ],
  questions: [
    mc('How many kinds of values does JSON have?', ['Six', 'Two', 'As many as you like', 'One'], 0, 'null, true or false, number, text, list, and object.'),
    mc('Which type of C++ fits "one of six kinds"?', ['std::variant', 'std::vector', 'std::pair', 'std::optional'], 0, 'It always holds exactly one of its types.'),
    mc('Why does `struct Value;` stand at the very top?', ['List and Object need the name before Value is finished', 'It is prettier', 'For the error messages', 'It isn\'t needed'], 0, 'A value contains lists, and lists contain values.'),
    mc('How are lists in lists read?', ['The function for values calls the one for lists, and that calls the one for values', 'With two loops', 'Not at all', 'With a second parser'], 0, 'This way, any depth works.'),
    mc('Why are exceptions practical in such a reader?', ['From any depth, the error flies straight to the caller', 'They are faster', 'They repair the text', 'They need no text'], 0, 'No function in between has to pass anything on.'),
    mc('What should an error say when reading?', ['What is wrong, and at which place', 'Only "wrong"', 'The whole text', 'The name of the program'], 0, 'In a long text, nobody would find it otherwise.'),
  ],
})
