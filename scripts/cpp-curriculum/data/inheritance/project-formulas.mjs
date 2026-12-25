// Inheritance and polymorphism side quest (hard): Formulas as trees. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const H = ['map', 'memory', 'string', 'utility']
const EXPR = cpp`using Values = std::map<std::string, int>;

class Expression {
public:
    virtual ~Expression() = default;
    virtual int value(const Values& v) const = 0;
    virtual std::string text() const = 0;
};

using Expr = std::unique_ptr<Expression>;`
const NUMBER = cpp`class Number : public Expression {
public:
    explicit Number(int n) : n_(n) {}
    int value(const Values&) const override { return n_; }
    std::string text() const override { return std::to_string(n_); }

private:
    int n_;
};`
const VARIABLE = cpp`class Variable : public Expression {
public:
    explicit Variable(const std::string& name) : name_(name) {}

    int value(const Values& v) const override {
        auto it = v.find(name_);
        return it == v.end() ? 0 : it->second;
    }

    std::string text() const override { return name_; }

private:
    std::string name_;
};`
const BINARY = cpp`class Binary : public Expression {
public:
    Binary(char sign, Expr left, Expr right) : sign_(sign), left_(std::move(left)), right_(std::move(right)) {}

    int value(const Values& v) const override {
        int a = left_->value(v), b = right_->value(v);
        return sign_ == '+' ? a + b : sign_ == '-' ? a - b : a * b;
    }

    std::string text() const override {
        return "(" + left_->text() + " " + sign_ + " " + right_->text() + ")";
    }

private:
    char sign_;
    Expr left_, right_;
};`
const ALL = [EXPR, NUMBER, VARIABLE, BINARY].join('\n\n')
const PARSER = cpp`class Parser {
public:
    explicit Parser(const std::string& text) : text_(text) {}

    // sum: product, then any number of + or - with another product
    Expr sum() {
        Expr left = product();
        while (sees('+') || sees('-')) {
            char sign = text_[at_++];
            Expr right = product();
            left = std::make_unique<Binary>(sign, std::move(left), std::move(right));
        }
        return left;
    }

private:
    // product: part, then any number of * with another part
    Expr product() {
        Expr left = part();
        while (sees('*')) {
            at_++;
            Expr right = part();
            left = std::make_unique<Binary>('*', std::move(left), std::move(right));
        }
        return left;
    }

    // part: a number, a name, or a sum in brackets
    Expr part() {
        if (sees('(')) {
            at_++;
            Expr inside = sum();
            at_++;
            return inside;
        }
        std::string word;
        while (at_ < text_.size() && std::isalnum(text_[at_])) {
            word += text_[at_++];
        }
        if (std::isdigit(word[0])) {
            return std::make_unique<Number>(std::stoi(word));
        }
        return std::make_unique<Variable>(word);
    }

    bool sees(char c) const {
        return at_ < text_.size() && text_[at_] == c;
    }

    std::string text_;
    std::size_t at_ = 0;
};`

export default makeProject('hard', {
  id: 'proj_formulas',
  title: 'Formulas as trees',
  paragraphs: [
    'How does a computer calculate `2 + 3 * x`? It builds a tree. Numbers and names are the leaves, and the signs are the nodes:',
    '```text\n    +\n   / \\\n  2   *\n     / \\\n    3   x\n```',
    'Every part is an `Expression` that knows its value. A number is simple. A sign asks its left and its right side, which may be large trees themselves, and joins the two values.',
    'Compilers work like this inside. And once you have the tree, you can do more with it than calculate: show it, simplify it, or change it.',
    'The hard part is getting from the text to the tree, so that `*` comes before `+`. Three functions that call each other do it: a **sum** consists of products, a **product** of parts, and a **part** is a number, a name, or a sum in brackets.',
  ],
  sandboxCode: fnProgram(ALL, cpp`Expr e = std::make_unique<Binary>('+', std::make_unique<Number>(2),
    std::make_unique<Binary>('*', std::make_unique<Number>(3), std::make_unique<Variable>("x")));
std::cout << e->text() << "\n";
for (int x = 0; x < 3; x++) {
    std::cout << "x = " << x << ": " << e->value({{"x", x}}) << "\n";
}`, H),
  sandboxSnippets: [
    snippet('From a text', fnProgram(`${ALL}\n\n${PARSER}`, cpp`Expr e = Parser("2+3*(x-1)").sum();
std::cout << e->text() << " = " << e->value({{"x", 5}}) << "\n";`, ['cctype', ...H])),
  ],
  challenges: [
    fnTask('easy', 'The leaves', {
      prompt: 'Write `Number`, which has a fixed value, and `Variable`, which has a name and looks up its value in `Values`, a map. If the name isn\'t there, its value is 0. `text()` gives the number or the name.',
      headers: H,
      above: EXPR,
      write: `${NUMBER}\n\n${VARIABLE}`,
      main: cpp`Number n(42);
Variable x("x"), y("y");
std::cout << n.text() << " " << n.value({}) << " " << x.text() << " " << x.value({{"x", 7}}) << " " << y.value({{"x", 7}}) << "\n";`,
      hint: 'In `Variable::value`, use `v.find(name_)`. The map is `const`, so `[]` isn\'t possible.',
      shows: '42 42 x 7 0',
      calls: [['Number(-3).text()', '"-3"']],
    }),
    fnTask('easy', 'The nodes', {
      prompt: 'Write `Binary` with a constructor for the sign (`+`, `-` or `*`) and both sides, which it takes over. `text()` puts brackets around: `(2 + x)`.',
      headers: H,
      above: [EXPR, NUMBER, VARIABLE].join('\n\n'),
      write: BINARY,
      main: cpp`Binary e('-', std::make_unique<Number>(10), std::make_unique<Variable>("x"));
std::cout << e.text() << " = " << e.value({{"x", 4}}) << "\n";`,
      hint: 'Get the values of both sides first, then look at the sign.',
      shows: '(10 - x) = 6',
      calls: [["Binary('*', std::make_unique<Number>(6), std::make_unique<Number>(7)).value({})", 42], ["Binary('+', std::make_unique<Number>(1), std::make_unique<Number>(2)).text()", '"(1 + 2)"']],
    }),
    fnTask('medium', 'Choose one of two', {
      prompt: 'Write `Choice` with three sides: if the first isn\'t 0, its value is that of the second, otherwise that of the third. Only the side that is needed is calculated. Its text is `(a ? b : c)`.',
      headers: H,
      above: ALL,
      write: cpp`class Choice : public Expression {
public:
    Choice(Expr question, Expr yes, Expr no) : question_(std::move(question)), yes_(std::move(yes)), no_(std::move(no)) {}

    int value(const Values& v) const override {
        return question_->value(v) != 0 ? yes_->value(v) : no_->value(v);
    }

    std::string text() const override {
        return "(" + question_->text() + " ? " + yes_->text() + " : " + no_->text() + ")";
    }

private:
    Expr question_, yes_, no_;
};`,
      main: cpp`Choice c(std::make_unique<Variable>("x"), std::make_unique<Number>(1), std::make_unique<Number>(2));
std::cout << c.text() << " " << c.value({{"x", 5}}) << " " << c.value({}) << "\n";`,
      hint: 'Three members of the type `Expr`.',
      shows: '(x ? 1 : 2) 1 2',
      calls: [['Choice(std::make_unique<Number>(0), std::make_unique<Number>(8), std::make_unique<Number>(9)).value({})', 9]],
    }),
    fnTask('medium', 'Only sums', {
      prompt: 'Start with an easy parser: `parse_sum` turns a text such as `10-x+3` into a tree. There are only numbers, names, `+` and `-`, without spaces. It goes from left to right: `((10 - x) + 3)`.',
      headers: ['cctype', ...H],
      above: ALL,
      write: cpp`Expr read_part(const std::string& text, std::size_t& at) {
    std::string word;
    while (at < text.size() && std::isalnum(text[at])) {
        word += text[at++];
    }
    if (std::isdigit(word[0])) {
        return std::make_unique<Number>(std::stoi(word));
    }
    return std::make_unique<Variable>(word);
}

Expr parse_sum(const std::string& text) {
    std::size_t at = 0;
    Expr left = read_part(text, at);
    while (at < text.size()) {
        char sign = text[at++];
        Expr right = read_part(text, at);
        left = std::make_unique<Binary>(sign, std::move(left), std::move(right));
    }
    return left;
}`,
      main: cpp`Expr e = parse_sum("10-x+3");
std::cout << e->text() << " = " << e->value({{"x", 4}}) << "\n";`,
      hint: 'A helper reads a number or a name, and moves the position on: `std::size_t& at`. What you have so far always becomes the left side of the next sign.',
      shows: '((10 - x) + 3) = 9',
      calls: [['parse_sum("7")->text()', '"7"'], ['parse_sum("1-2-3")->value({})', -4], ['parse_sum("abc+1")->text()', '"(abc + 1)"']],
    }),
    fnTask('hard', 'First times, then plus', {
      prompt: 'Now the real one. Write a class `Parser` with a constructor for the text, and `sum()`, which returns the whole tree. `*` comes before `+` and `-`, and brackets are possible at any depth. All texts are right and have no spaces. Three functions call each other: `sum` consists of products, `product` of parts, and `part` is a number, a name, or a sum in brackets.',
      headers: ['cctype', ...H],
      above: ALL,
      write: PARSER,
      main: cpp`Expr e = Parser("2+3*(x-1)*2").sum();
std::cout << e->text() << " = " << e->value({{"x", 5}}) << "\n";`,
      hint: '`sum()`: get a `product()`, and as long as there is a `+` or `-`, get another one. `product()` does the same with `part()` and `*`. `part()` calls `sum()` again after a `(`, and then skips the `)`.',
      shows: '(2 + ((3 * (x - 1)) * 2)) = 26',
      calls: [['Parser("((7))").sum()->value({})', 7], ['Parser("2*3-4*5").sum()->value({})', -14], ['Parser("a*b").sum()->text()', '"(a * b)"'], ['Parser("10-2-3").sum()->value({})', 5]],
    }),
    fnTask('expert', 'Make it simpler', {
      prompt: 'Give every expression a function `simplify()`, which returns a new, simpler tree. Add it to the classes: numbers and names stay as they are. For a sign, both sides are simplified first. Then: two numbers become one number, `x + 0`, `0 + x`, `x - 0`, `x * 1` and `1 * x` become `x`, and `x * 0` and `0 * x` become `0`. To find out whether a side is a number, `dynamic_cast` helps. The parser is ready and stays below your classes.',
      headers: ['cctype', 'optional', ...H],
      starter: fnProgram(`${ALL}\n\n${PARSER}`, cpp`std::string line;
while (std::cin >> line) {
    std::cout << Parser(line).sum()->simplify()->text() << "\n";
}`, ['cctype', 'optional', ...H]),
      answer: fnProgram(`${[
        EXPR.replace('    virtual std::string text() const = 0;\n};\n\nusing Expr = std::unique_ptr<Expression>;', '    virtual std::string text() const = 0;\n    virtual std::unique_ptr<Expression> simplify() const = 0;\n};\n\nusing Expr = std::unique_ptr<Expression>;'),
        NUMBER.replace('\n\nprivate:', '\n    Expr simplify() const override { return std::make_unique<Number>(n_); }\n\nprivate:'),
        VARIABLE.replace('\n\nprivate:', '\n    Expr simplify() const override { return std::make_unique<Variable>(name_); }\n\nprivate:'),
        BINARY.replace('\nprivate:', `\n${cpp`    Expr simplify() const override {
        Expr a = left_->simplify(), b = right_->simplify();
        auto x = number(*a), y = number(*b);
        if (x && y) {
            return std::make_unique<Number>(Binary(sign_, std::move(a), std::move(b)).value({}));
        }
        if (sign_ == '*' && (x == 0 || y == 0)) {
            return std::make_unique<Number>(0);
        }
        if (y == (sign_ == '*' ? 1 : 0)) {
            return a;
        }
        if (sign_ != '-' && x == (sign_ == '*' ? 1 : 0)) {
            return b;
        }
        return std::make_unique<Binary>(sign_, std::move(a), std::move(b));
    }`}\n\nprivate:\n${cpp`    static std::optional<int> number(const Expression& e) {
        if (dynamic_cast<const Number*>(&e)) {
            return e.value({});
        }
        return std::nullopt;
    }`}\n`),
      ].join('\n\n')}\n\n${PARSER}`, cpp`std::string line;
while (std::cin >> line) {
    std::cout << Parser(line).sum()->simplify()->text() << "\n";
}`, ['cctype', 'optional', ...H]),
      hint: 'Add `simplify()` to the base as a promise. A helper that returns a `std::optional<int>` (the number, or nothing) makes the rules short. A `std::optional` can be compared directly: `y == 0`.',
      input: '2+3*4\nx*1+0\n(x+2*0)*(3-2)\nx-0*y\n0-x\n',
      shows: '14\nx\nx\nx\n(0 - x)',
      again: { input: '1*x+x*0\n(1+1)*x\n0+(y-(2-2))\nx*y\n', shows: 'x\n(2 * x)\ny\n(x * y)' },
    }),
  ],
  questions: [
    mc('What are the leaves of such a tree?', ['Numbers and names', 'The signs', 'The brackets', 'The spaces'], 0, 'The signs are the nodes.'),
    mc('What is at the top of the tree for `2+3*x`?', ['The +', 'The *', '2', 'x'], 0, 'It is calculated last.'),
    mc('Where do the brackets go in the tree?', ['They aren\'t needed any more, since the shape of the tree says it all', 'They become leaves', 'They become nodes', 'To the end'], 0, 'They only decide how the tree is built.'),
    mc('Why does `sum` call `product`, and not the other way round?', ['So that * holds together more strongly than +', 'It is shorter', 'Because of the alphabet', 'It doesn\'t matter'], 0, 'A product is finished before the sum goes on.'),
    mc('How does `part` deal with a bracket?', ['It calls sum again for what is inside', 'It leaves it out', 'It reports an error', 'It counts them'], 0, 'So brackets work at any depth.'),
    mc('What does the tree let you do besides calculating?', ['Show it, simplify it, or change it', 'Nothing', 'Only print it', 'Make it faster'], 0, 'Compilers do just that.'),
  ],
})
