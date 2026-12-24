// Capstone: A small language of your own. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, makeTopic, mc, qShort, snippet, throws } from '../_builders.mjs'

const X = ['map', 'stdexcept', 'string']
const M = ['cctype', 'map', 'memory', 'stdexcept', 'string', 'utility', 'vector']
const VARIABLES = cpp`class Variables {
public:
    void set(const std::string& name, int value) { values_[name] = value; }

    int get(const std::string& name) const {
        auto it = values_.find(name);
        if (it == values_.end()) {
            throw std::runtime_error("I don't know " + name);
        }
        return it->second;
    }

private:
    std::map<std::string, int> values_;
};`
const CALCULATE = cpp`int calculate(const std::string& sign, int a, int b) {
    if (sign == "+") return a + b;
    if (sign == "-") return a - b;
    if (sign == "*") return a * b;
    if (sign == "<") return a < b;
    if (sign == ">") return a > b;
    if (sign == "=") return a == b;
    if (sign == "/" || sign == "%") {
        if (b == 0) {
            throw std::runtime_error("division by zero");
        }
        return sign == "/" ? a / b : a % b;
    }
    throw std::runtime_error("I don't know " + sign);
}`
const TOKENS = cpp`std::vector<std::string> tokens(const std::string& line) {
    std::vector<std::string> all;
    std::size_t at = 0;
    while (at < line.size()) {
        if (std::isspace(line[at])) {
            at++;
        } else if (std::isalnum(line[at])) {
            std::size_t start = at;
            while (at < line.size() && std::isalnum(line[at])) {
                at++;
            }
            all.push_back(line.substr(start, at - start));
        } else {
            all.push_back(std::string(1, line[at]));
            at++;
        }
    }
    return all;
}`
const EXPR_BASE = cpp`class Expression {
public:
    virtual ~Expression() = default;
    virtual int value(const Variables& v) const = 0;
};

using Expr = std::unique_ptr<Expression>;`
const EXPR = cpp`class Number : public Expression {
public:
    explicit Number(int n) : n_(n) {}
    int value(const Variables&) const override { return n_; }

private:
    int n_;
};

class Name : public Expression {
public:
    explicit Name(const std::string& name) : name_(name) {}
    int value(const Variables& v) const override { return v.get(name_); }

private:
    std::string name_;
};

class Binary : public Expression {
public:
    Binary(const std::string& sign, Expr left, Expr right) : sign_(sign), left_(std::move(left)), right_(std::move(right)) {}
    int value(const Variables& v) const override { return calculate(sign_, left_->value(v), right_->value(v)); }

private:
    std::string sign_;
    Expr left_, right_;
};`
const STATE_BASE = cpp`class Statement {
public:
    virtual ~Statement() = default;
    virtual void run(Variables& v, std::ostream& out) const = 0;
};

using Block = std::vector<std::unique_ptr<Statement>>;

void run_all(const Block& block, Variables& v, std::ostream& out) {
    for (const auto& s : block) {
        s->run(v, out);
    }
}`
const SIMPLE = cpp`class Let : public Statement {
public:
    Let(const std::string& name, Expr e) : name_(name), e_(std::move(e)) {}
    void run(Variables& v, std::ostream&) const override { v.set(name_, e_->value(v)); }

private:
    std::string name_;
    Expr e_;
};

class Print : public Statement {
public:
    explicit Print(Expr e) : e_(std::move(e)) {}
    void run(Variables& v, std::ostream& out) const override { out << e_->value(v) << "\n"; }

private:
    Expr e_;
};`
const FLOW = cpp`class If : public Statement {
public:
    If(Expr condition, Block block) : condition_(std::move(condition)), block_(std::move(block)) {}

    void run(Variables& v, std::ostream& out) const override {
        if (condition_->value(v) != 0) {
            run_all(block_, v, out);
        }
    }

private:
    Expr condition_;
    Block block_;
};

class While : public Statement {
public:
    While(Expr condition, Block block) : condition_(std::move(condition)), block_(std::move(block)) {}

    void run(Variables& v, std::ostream& out) const override {
        for (int rounds = 0; condition_->value(v) != 0; rounds++) {
            if (rounds == 10000) {
                throw std::runtime_error("this loop never ends");
            }
            run_all(block_, v, out);
        }
    }

private:
    Expr condition_;
    Block block_;
};`
const READER = cpp`// Reads an expression from words. at says where the next one is.
class Reader {
public:
    explicit Reader(const std::vector<std::string>& words) : words_(words) {}

    // The weakest signs first: comparison, then + and -, then *, / and %
    Expr expression() { return level(0); }

    std::string next() const { return at_ < words_.size() ? words_[at_] : ""; }

    std::string take() {
        if (at_ == words_.size()) {
            throw std::runtime_error("something is missing");
        }
        return words_[at_++];
    }

    void expect_end() const {
        if (at_ < words_.size()) {
            throw std::runtime_error("too much: " + words_[at_]);
        }
    }

private:
    Expr level(std::size_t n) {
        static const std::vector<std::string> signs = {"<>=", "+-", "*/%"};
        if (n == signs.size()) {
            return part();
        }
        Expr left = level(n + 1);
        while (!next().empty() && signs[n].find(next()) != std::string::npos) {
            std::string sign = take();
            Expr right = level(n + 1);
            left = std::make_unique<Binary>(sign, std::move(left), std::move(right));
        }
        return left;
    }

    Expr part() {
        std::string word = take();
        if (word == "(") {
            Expr inside = expression();
            if (take() != ")") {
                throw std::runtime_error("a ) is missing");
            }
            return inside;
        }
        if (std::isdigit(word[0])) {
            return std::make_unique<Number>(std::stoi(word));
        }
        if (std::isalpha(word[0])) {
            return std::make_unique<Name>(word);
        }
        throw std::runtime_error("unexpected " + word);
    }

    std::vector<std::string> words_;
    std::size_t at_ = 0;
};`
const PROGRAM = cpp`// Reads statements up to a line "end" or the end of the input.
Block read_block(std::istream& in, bool inside) {
    Block block;
    std::string line;
    while (std::getline(in, line)) {
        Reader r(tokens(line));
        if (r.next().empty()) {
            continue;
        }
        std::string word = r.take();
        if (word == "end" && inside) {
            r.expect_end();
            return block;
        }
        if (word == "let") {
            std::string name = r.take();
            if (r.take() != "=") {
                throw std::runtime_error("a = is missing");
            }
            block.push_back(std::make_unique<Let>(name, r.expression()));
            r.expect_end();
        } else if (word == "print") {
            block.push_back(std::make_unique<Print>(r.expression()));
            r.expect_end();
        } else if (word == "if" || word == "while") {
            Expr condition = r.expression();
            r.expect_end();
            Block body = read_block(in, true);
            if (word == "if") {
                block.push_back(std::make_unique<If>(std::move(condition), std::move(body)));
            } else {
                block.push_back(std::make_unique<While>(std::move(condition), std::move(body)));
            }
        } else {
            throw std::runtime_error("I don't know " + word);
        }
    }
    if (inside) {
        throw std::runtime_error("an end is missing");
    }
    return block;
}`
const join = (...parts) => parts.join('\n\n')
const E1 = join(VARIABLES, CALCULATE, EXPR_BASE)
const E2 = join(E1, EXPR)
const S1 = join(E2, STATE_BASE)
const S2 = join(S1, SIMPLE)
const ALL = join(S2, FLOW, TOKENS, READER, PROGRAM)
const HA = [...M, 'sstream']

export default makeTopic({
  id: 'capstone_language',
  title: 'A small language of your own',
  paragraphs: [
    'The third project is the most remarkable: you write a **programming language**. Its programs look like this:\n\n```text\nlet n = 5\nlet product = 1\nwhile n > 0\n  let product = product * n\n  let n = n - 1\nend\nprint product\n```',
    'There are only whole numbers, and five kinds of lines: `let`, `print`, `if`, `while` and `end`. That is enough to calculate everything that a computer can calculate at all, if only it has enough memory.',
    'It works in three steps, just as in real languages:',
    '1. Each line is cut into **tokens**: the words, numbers and signs. `let n = 5` becomes `let`, `n`, `=`, `5`.\n2. From them grows a **tree** of objects. An `Expression` has a value, and a `Statement` does something.\n3. The tree is **run**. Every object knows what to do, and hands the rest on to its parts.',
    'You know expressions as trees from the quest on inheritance. What is new are the statements: a `While` contains a condition and a whole block of statements, which may contain further loops.',
    'A comparison gives 1 for true and 0 for false. For `if` and `while`, everything counts as true that isn\'t 0.',
    'Everything that goes wrong is thrown as a `std::runtime_error`: an unknown name, a missing `end`, a division by zero. A learner of your language should be told clearly what is wrong. You know how much that helps.',
  ],
  sandboxCode: fnProgram(ALL, cpp`std::istringstream program(R"(
let n = 1
while n < 6
  if n % 2 = 1
    print n * n
  end
  let n = n + 1
end
)");
Variables v;
try {
    run_all(read_block(program, false), v, std::cout);
} catch (const std::runtime_error& e) {
    std::cout << "Sorry: " << e.what() << "\n";
}`, HA),
  sandboxSnippets: [
    snippet('Only the tokens', fnProgram(TOKENS, cpp`for (const std::string& t : tokens("let x=(12+y1) * 3")) {
    std::cout << "[" << t << "]";
}
std::cout << "\n";`, ['cctype', 'string', 'vector'])),
    snippet('A program with a mistake', fnProgram(ALL, cpp`std::istringstream program("let a = 5\nprint a + b\n");
Variables v;
try {
    run_all(read_block(program, false), v, std::cout);
} catch (const std::runtime_error& e) {
    std::cout << "Sorry: " << e.what() << "\n";
}`, HA)),
  ],
  readMore: { label: 'Crafting Interpreters, a free book', url: 'https://craftinginterpreters.com/contents.html', source: 'craftinginterpreters.com' },
  challenges: [
    fnTask('easy', 'The memory of the language', {
      prompt: 'Write a class `Variables` with `set(name, value)` and `get(name)`. An unknown name throws a `std::runtime_error` with the text `I don\'t know x`.',
      headers: X,
      write: VARIABLES,
      main: cpp`Variables v;
v.set("n", 5);
v.set("n", 6);
std::cout << v.get("n") << "\n";
try {
    v.get("x");
} catch (const std::runtime_error& e) {
    std::cout << e.what() << "\n";
}`,
      hint: 'A `std::map<std::string, int>` as a member. Look up with `find`, so that nothing new comes in.',
      shows: '6\nI don\'t know x',
      tests: [throws('Variables().get("a")', 'std::runtime_error'), after('Variables v', 'v.set("a", -1); v.set("b", 2)', 'v.get("a") == -1 && v.get("b") == 2')],
    }),
    fnTask('easy', 'What the signs do', {
      prompt: 'Write `calculate(sign, a, b)` for the signs `+ - * / %` and the comparisons `< > =`, which give 1 or 0. Division by 0 throws a `std::runtime_error` with the text `division by zero` (also for `%`), and another sign one with any text.',
      headers: X,
      write: CALCULATE,
      main: 'std::cout << calculate("*", 6, 7) << " " << calculate("<", 1, 2) << " " << calculate("=", 1, 2) << "\\n";',
      hint: 'A chain of `if`. A comparison can be returned directly as an `int`: `true` becomes 1.',
      shows: '42 1 0',
      calls: [['calculate("-", 3, 5)', -2], ['calculate("/", 7, 2)', 3], ['calculate("%", 7, 2)', 1], ['calculate(">", 2, 2)', 0], ['calculate("+", 1, 2)', 3]],
      tests: [throws('calculate("%", 1, 0)', 'std::runtime_error'), throws('calculate("/", 1, 0)', 'std::runtime_error'), throws('calculate("?", 1, 1)', 'std::runtime_error')],
    }),
    fnTask('easy', 'Numbers and names', {
      prompt: 'Write two kinds of expressions: `Number` with a fixed value, and `Name`, which looks up its value in the variables.',
      headers: M,
      above: E1,
      write: EXPR.slice(0, EXPR.indexOf('\n\nclass Binary')),
      main: cpp`Variables v;
v.set("age", 9);
std::vector<Expr> all;
all.push_back(std::make_unique<Number>(5));
all.push_back(std::make_unique<Name>("age"));
for (const Expr& e : all) {
    std::cout << e->value(v) << "\n";
}`,
      hint: 'Both are derived from `Expression`, with `int value(const Variables& v) const override`.',
      shows: '5\n9',
      calls: [['Number(-3).value(Variables{})', -3]],
      tests: [throws('Name("x").value(Variables{})', 'std::runtime_error')],
    }),
    fnTask('medium', 'Two parts and a sign', {
      prompt: 'Write `Binary`, an expression from a sign (a text) and two other expressions, which it takes over. `calculate` does the work.',
      headers: M,
      above: join(E1, EXPR.slice(0, EXPR.indexOf('\n\nclass Binary'))),
      write: EXPR.slice(EXPR.indexOf('class Binary')),
      main: cpp`Variables v;
v.set("x", 4);
Expr sum = std::make_unique<Binary>("+", std::make_unique<Number>(1), std::make_unique<Name>("x"));
Binary all("*", std::move(sum), std::make_unique<Number>(10));
std::cout << all.value(v) << "\n";`,
      hint: 'The constructor: `Binary(const std::string& sign, Expr left, Expr right)`. Move both into the members.',
      shows: '50',
      again: { swap: [['Binary>("+"', 'Binary>("-"']], shows: '-30' },
      tests: [throws('Binary("/", std::make_unique<Number>(1), std::make_unique<Number>(0)).value(Variables{})', 'std::runtime_error')],
    }),
    fnTask('medium', 'Cut into pieces', {
      prompt: 'Write `tokens`, which cuts a line into pieces: letters and digits that stand together form one piece, spaces separate and are left out, and each other character is a piece of its own.',
      headers: ['cctype', 'string', 'vector'],
      write: TOKENS,
      main: cpp`std::string line;
while (std::getline(std::cin, line)) {
    for (const std::string& t : tokens(line)) {
        std::cout << "[" << t << "]";
    }
    std::cout << "\n";
}`,
      hint: 'Keep the position. If a letter or digit stands there, move on as long as there are more, and cut that part out with `substr`.',
      input: 'let n1 = 12\n  print (a+b)*3\n',
      shows: '[let][n1][=][12]\n[print][(][a][+][b][)][*][3]',
      again: { input: 'x\n<>5a\n', shows: '[x]\n[<][>][5a]' },
      calls: [['tokens("   ").size()', 0]],
    }),
    fnTask('medium', 'The first statements', {
      prompt: 'Write two kinds of statements: `Let`, which sets a variable to the value of an expression, and `Print`, which writes the value of an expression with a line break to `out`.',
      headers: M,
      above: S1,
      write: SIMPLE,
      main: cpp`Block program;
program.push_back(std::make_unique<Let>("x", std::make_unique<Number>(20)));
program.push_back(std::make_unique<Let>("x", std::make_unique<Binary>("+", std::make_unique<Name>("x"), std::make_unique<Number>(1))));
program.push_back(std::make_unique<Print>(std::make_unique<Name>("x")));
Variables v;
run_all(program, v, std::cout);`,
      hint: 'The constructors are `Let(name, expression)` and `Print(expression)`. Calculate the value first, and then store or show it.',
      shows: '21',
      again: { swap: [['Number>(20)', 'Number>(-1)']], shows: '0' },
      tests: [after('Variables v', 'Let("a", std::make_unique<Number>(7)).run(v, std::cout)', 'v.get("a") == 7')],
    }),
    fnTask('hard', 'If and while', {
      prompt: 'Write `If` and `While`, each from a condition and a block. `If` runs the block once if the condition isn\'t 0. `While` repeats it as long as this holds. So that nobody has to wait forever, `While` throws a `std::runtime_error` with `this loop never ends` when the block has run 10000 times and the condition still isn\'t 0.',
      headers: M,
      above: S2,
      write: FLOW,
      main: cpp`auto number = [](int n) { return std::make_unique<Number>(n); };
auto name = [](const std::string& s) { return std::make_unique<Name>(s); };
Block body;
body.push_back(std::make_unique<Print>(name("n")));
body.push_back(std::make_unique<Let>("n", std::make_unique<Binary>("-", name("n"), number(1))));
Variables v;
v.set("n", 3);
While(name("n"), std::move(body)).run(v, std::cout);
Block never;
never.push_back(std::make_unique<Print>(number(99)));
If(name("n"), std::move(never)).run(v, std::cout);`,
      hint: 'Both take the condition as an `Expr` and the block as a `Block`, and move them into members. `run_all` runs a block.',
      shows: '3\n2\n1',
      again: { swap: [['v.set("n", 3)', 'v.set("n", 1)']], shows: '1' },
      tests: [throws('[] { Variables v; While(std::make_unique<Number>(1), Block{}).run(v, std::cout); return 0; }()', 'std::runtime_error'), after('Variables v; v.set("n", 0); Block b; b.push_back(std::make_unique<Let>("n", std::make_unique<Binary>("+", std::make_unique<Name>("n"), std::make_unique<Number>(1))))', 'While(std::make_unique<Binary>("<", std::make_unique<Name>("n"), std::make_unique<Number>(10000)), std::move(b)).run(v, std::cout)', 'v.get("n") == 10000')],
    }),
    fnTask('hard', 'From words to a tree', {
      prompt: 'Write a class `Reader` with a constructor for a vector of tokens. `next()` returns the next one without taking it, or an empty text at the end. `take()` returns it and moves on, or throws. `expect_end()` throws if something is left. `expression()` reads an expression: `* / %` hold together most strongly, then `+ -`, then `< > =`, and signs of equal strength are calculated from left to right. Brackets are possible. All errors are `std::runtime_error`s with any text. A part that begins with a digit is a number, and one that begins with a letter is a name.',
      headers: [...M],
      above: join(E2, TOKENS),
      write: READER,
      main: cpp`Variables v;
v.set("x", 5);
std::string line;
while (std::getline(std::cin, line)) {
    try {
        Reader r(tokens(line));
        Expr e = r.expression();
        r.expect_end();
        std::cout << e->value(v) << "\n";
    } catch (const std::runtime_error&) {
        std::cout << "broken\n";
    }
}`,
      hint: 'Three functions that call each other, one for each strength, and one for a single part. Or one function `level(n)` with a table of the signs.',
      input: '1 + 2 * x\n(1 + 2) * x\n10 - 3 - 2\nx > 4 + 1\n2 +\n(1\n1 2\n',
      shows: '11\n15\n5\n0\nbroken\nbroken\nbroken',
      again: { input: '7 % 4 * 2\n2 * 3 = 6\n((x))\n*\n\n) 1\n', shows: '6\n1\n5\nbroken\nbroken\nbroken' },
      tests: [after('Reader r({"a", "b"})', 'std::string t = r.next() + r.take() + r.take()', 't == "aab" && r.next() == ""'), throws('Reader(std::vector<std::string>{}).take()', 'std::runtime_error')],
    }),
    fnTask('expert', 'The language lives', {
      prompt: 'Write `read_block(in, inside)`, which reads statements from lines: `let name = expression`, `print expression`, and `if` or `while` with an expression, whose block goes up to a line `end`. For that block, the function calls itself with `inside` as `true`. Empty lines don\'t count. It returns the `Block`. These throw a `std::runtime_error`: an unknown first word (also an `end` outside of a block) with `I don\'t know abc`, a `let` without `=` with `a = is missing`, a missing `end` with `an end is missing`, and something left over in the line.',
      headers: HA,
      above: join(S2, FLOW, TOKENS, READER),
      write: PROGRAM,
      main: cpp`try {
    Block program = read_block(std::cin, false);
    Variables v;
    run_all(program, v, std::cout);
} catch (const std::runtime_error& e) {
    std::cout << "Sorry: " << e.what() << "\n";
}`,
      hint: 'Make a `Reader` for each line, and take the first word. After `if` or `while`, first read the condition, and then the block with `read_block(in, true)`.',
      input: 'let n = 5\nlet product = 1\n\nwhile n > 0\n  let product = product * n\n  if n = 3\n    print 333\n  end\n  let n = n - 1\nend\nprint product\n',
      shows: '333\n120',
      again: [{ input: 'print 1\nif 1\nprint 2\n', shows: 'Sorry: an end is missing' }, { input: 'let a 5\n', shows: 'Sorry: a = is missing' }, { input: 'print 1\nend\n', shows: 'Sorry: I don\'t know end' }, { input: 'print 7\nprint 1 / 0\n', shows: '7\nSorry: division by zero' }, { input: 'let b = 1\nwhile b\nend\n', shows: 'Sorry: this loop never ends' }],
      tests: [throws('[] { std::istringstream in("print 1 2"); return read_block(in, false).size(); }()', 'std::runtime_error')],
    }),
    fnTask('expert', 'Now you program in it', {
      prompt: 'Your language is finished, so write something in it! The text `program` should show all prime numbers from 2 to the variable `limit`, which is set from outside, each in a line of its own. There is `let`, `print`, `if`, `while`, `end`, the signs `+ - * / %`, and the comparisons `< > =`. There is no `else`, and no "not", but `x = 0` turns true into false. All the rest is ready. The number of rounds is limited to 10000 for each loop.',
      headers: HA,
      starter: fnProgram(ALL, cpp`std::string program = R"(
let n = 2
print n
)";
int limit = 0;
std::cin >> limit;
Variables v;
v.set("limit", limit);
std::istringstream in(program);
run_all(read_block(in, false), v, std::cout);`, HA),
      answer: fnProgram(ALL, cpp`std::string program = R"(
let n = 2
while n < limit + 1
  let prime = 1
  let d = 2
  while d * d < n + 1
    if n % d = 0
      let prime = 0
    end
    let d = d + 1
  end
  if prime
    print n
  end
  let n = n + 1
end
)";
int limit = 0;
std::cin >> limit;
Variables v;
v.set("limit", limit);
std::istringstream in(program);
run_all(read_block(in, false), v, std::cout);`, HA),
      hint: 'An outer loop over all numbers. In it, set `prime` to 1, try all divisors from 2, and set it to 0 if one fits. After the inner loop, print the number if `prime` is still 1.',
      input: '20\n',
      shows: '2\n3\n5\n7\n11\n13\n17\n19',
      again: [{ input: '2\n', shows: '2' }, { input: '30\n', shows: '2\n3\n5\n7\n11\n13\n17\n19\n23\n29' }],
    }),
  ],
  questions: [
    mc('What are tokens?', ['The smallest pieces of a line: words, numbers and signs', 'Coins', 'The lines of a program', 'Mistakes'], 0, '`let n = 5` has four.'),
    mc('What is the difference between an expression and a statement here?', ['An expression has a value, and a statement does something', 'There is none', 'Statements are shorter', 'Expressions have no classes'], 0, '`n + 1` is a value, and `print n` is an action.'),
    mc('Why can a `While` contain further loops?', ['Its block consists of any statements', 'It has a special function for it', 'It can\'t', 'Because of the number 10000'], 0, 'It doesn\'t need to know which ones.'),
    mc('How does `read_block` deal with an `if` inside a `while`?', ['It calls itself for the inner block', 'With a second program', 'It counts the spaces', 'Not at all'], 0, 'The first `end` closes the innermost block.'),
    mc('Who owns the condition of a `While`?', ['The While itself, by a std::unique_ptr', 'The variables', 'main', 'Nobody'], 0, 'If the program ends, the whole tree ends with it.'),
    mc('Why does `run` write to a `std::ostream&`?', ['The output can also go into a text, for tests', 'It is faster', 'std::cout isn\'t allowed', 'It saves a line'], 0, 'With a `std::ostringstream`, for example.'),
    mc('What does your language count as true?', ['Everything that isn\'t 0', 'Only 1', 'Only texts', 'Everything'], 0, 'As in C++ for whole numbers.'),
    mc('You want to add a `repeat 3 ... end`. What do you need?', ['A new class, derived from Statement, and a few lines in read_block', 'A new language', 'Changes in all classes', 'A new Variables'], 0, 'What is there already stays as it is.'),
    qShort('What is the word for the shape into which expressions and statements grow, with parts that have parts?', 'tree', 'Its leaves are numbers and names.'),
  ],
})
