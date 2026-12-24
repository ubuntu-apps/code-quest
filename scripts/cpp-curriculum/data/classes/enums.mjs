// Structs and classes: A choice of names. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const S = ['string']
const LIGHT = 'enum class Light { Red, Yellow, Green };'
const SUIT = 'enum class Size { Small, Medium, Large };'
export default makeTopic({
  id: 'enums',
  title: 'A choice of names',
  paragraphs: [
    'A traffic light is red, yellow or green, and nothing else. You could write 0, 1 and 2, but who remembers what 1 was? You could use texts, but `"gren"` would compile happily. An **enum class** is a type with exactly the values you list:',
    fnExample(`${LIGHT}\n\n${cpp`bool may_drive(Light light) {
    return light == Light::Green;
}`}`, cpp`Light now = Light::Red;
std::cout << std::boolalpha << may_drive(now) << "\n";
now = Light::Green;
std::cout << may_drive(now) << "\n";`),
    'The values are written with the type and two colons: `Light::Red`. If you mistype one, the compiler tells you.',
    'An enum goes very well with `switch`. If you leave out `default` and forget a value, the compiler can even warn you.',
    fnExample(`${LIGHT}\n\n${cpp`std::string text(Light light) {
    switch (light) {
        case Light::Red: return "stop";
        case Light::Yellow: return "careful";
        case Light::Green: return "go";
    }
    return "?";
}`}`, cpp`std::cout << text(Light::Yellow) << "\n";`, S),
    'C++ can\'t show the names by itself: `std::cout << now` doesn\'t compile. Write a function such as `text` above.',
    'Behind each value is a number, starting at 0. `static_cast<int>(Light::Green)` gives 2, and `static_cast<Light>(1)` is `Light::Yellow`. That helps when you want to go on to the next value.',
  ],
  sandboxCode: fnProgram(`${LIGHT}\n\n${cpp`Light next(Light light) {
    return static_cast<Light>((static_cast<int>(light) + 1) % 3);
}`}`, cpp`Light light = Light::Red;
for (int i = 0; i < 5; i++) {
    std::cout << static_cast<int>(light) << " ";
    light = next(light);
}
std::cout << "\n";`),
  sandboxSnippets: [
    snippet('In a struct', fnProgram(`${SUIT}\n\n${cpp`struct Shirt {
    std::string colour;
    Size size = Size::Medium;
};`}`, cpp`Shirt s = {"blue"};
std::cout << std::boolalpha << (s.size == Size::Medium) << "\n";`, S)),
    snippet('A mistyped name', fnProgram(`// Shows an error: there is no Gren.\n${LIGHT}`, cpp`Light l = Light::Gren;`)),
    snippet('Not a number', fnProgram(`// Shows an error: a Light isn't an int.\n${LIGHT}`, cpp`int n = Light::Red;
std::cout << n << "\n";`)),
  ],
  readMore: CPPREF('language/enum', 'cppreference: enumerations'),
  challenges: [
    fnTask('easy', 'Three sizes', {
      prompt: 'Write an `enum class Size` with `Small`, `Medium` and `Large`.',
      write: SUIT,
      main: cpp`Size mine = Size::Medium;
std::cout << std::boolalpha << (mine == Size::Medium) << " " << (mine == Size::Large) << "\n";`,
      hint: '`enum class Size { ... };` with commas between the names, and a semicolon at the end.',
      shows: 'true false',
      calls: [['static_cast<int>(Size::Large)', 2]],
    }),
    fnTask('easy', 'What does it cost?', {
      prompt: 'Write `price`, which returns the price of a coffee: small 2, medium 3, large 4.',
      above: SUIT,
      write: cpp`int price(Size size) {
    switch (size) {
        case Size::Small: return 2;
        case Size::Medium: return 3;
        case Size::Large: return 4;
    }
    return 0;
}`,
      main: cpp`std::cout << price(Size::Large) << "\n";`,
      hint: 'A `switch (size)` with `case Size::Small:` and so on.',
      shows: '4',
      calls: [['price(Size::Small)', 2], ['price(Size::Medium)', 3]],
    }),
    fnTask('easy', 'Texts are too loose', {
      prompt: 'A mistyped text makes the door stay shut. Change `is_open` and `main` so that they use the enum `Door`. Then the mistake can\'t happen any more, and the program shows `true`.',
      starter: fnProgram(cpp`enum class Door { Open, Closed };

bool is_open(const std::string& door) {
    return door == "open";
}`, cpp`std::cout << std::boolalpha << is_open("opne") << "\n";`, S),
      answer: fnProgram(cpp`enum class Door { Open, Closed };

bool is_open(Door door) {
    return door == Door::Open;
}`, cpp`std::cout << std::boolalpha << is_open(Door::Open) << "\n";`, S),
      hint: 'The parameter becomes `Door door`, and the call `is_open(Door::Open)`.',
      shows: 'true',
      calls: [['is_open(Door::Closed)', false], ['is_open(Door::Open)', true]],
    }),
    fnTask('medium', 'The next light', {
      prompt: 'Write `next`, which returns the light that follows: red, green, yellow, and then red again.',
      above: LIGHT,
      write: cpp`Light next(Light light) {
    switch (light) {
        case Light::Red: return Light::Green;
        case Light::Green: return Light::Yellow;
        case Light::Yellow: return Light::Red;
    }
    return Light::Red;
}`,
      main: cpp`std::cout << std::boolalpha << (next(Light::Red) == Light::Green) << "\n";`,
      hint: 'The order isn\'t the one in the enum, so write a `switch`.',
      shows: 'true',
      calls: [['next(Light::Green) == Light::Yellow', true], ['next(Light::Yellow) == Light::Red', true]],
    }),
    fnTask('medium', 'From text to value', {
      prompt: 'Write an `enum class Direction` with `North`, `East`, `South`, `West` and `Unknown`, and `to_direction`, which turns a letter `N`, `E`, `S` or `W` (small or capital) into one of them.',
      headers: ['cctype'],
      write: cpp`enum class Direction { North, East, South, West, Unknown };

Direction to_direction(char letter) {
    switch (std::toupper(letter)) {
        case 'N': return Direction::North;
        case 'E': return Direction::East;
        case 'S': return Direction::South;
        case 'W': return Direction::West;
        default: return Direction::Unknown;
    }
}`,
      main: cpp`std::cout << std::boolalpha << (to_direction('s') == Direction::South) << "\n";`,
      hint: '`switch (std::toupper(letter))` with a `default` for everything else.',
      shows: 'true',
      calls: [["to_direction('N') == Direction::North", true], ["to_direction('w') == Direction::West", true], ["to_direction('x') == Direction::Unknown", true], ["to_direction('E') == Direction::East", true]],
    }),
    fnTask('medium', 'Turn right', {
      prompt: 'Write `right_of` and `opposite`. The four directions stand in the enum in clockwise order, so you can calculate with their numbers.',
      above: 'enum class Direction { North, East, South, West };',
      write: cpp`Direction right_of(Direction d) {
    return static_cast<Direction>((static_cast<int>(d) + 1) % 4);
}

Direction opposite(Direction d) {
    return static_cast<Direction>((static_cast<int>(d) + 2) % 4);
}`,
      main: cpp`std::cout << std::boolalpha << (right_of(Direction::West) == Direction::North) << " " << (opposite(Direction::East) == Direction::West) << "\n";`,
      hint: 'Turn it into an `int`, add 1 or 2, take `% 4`, and turn it back with `static_cast<Direction>(...)`.',
      shows: 'true true',
      calls: [['right_of(Direction::North) == Direction::East', true], ['opposite(Direction::South) == Direction::North', true], ['opposite(Direction::West) == Direction::East', true]],
    }),
    fnTask('hard', 'Orders on their way', {
      prompt: 'An order is `New`, `Paid`, `Sent` or `Cancelled`. Write a class `Order` that begins as `New`. `pay()` works only for new orders, `send()` only for paid ones, `cancel()` only for new and paid ones. Each returns whether it worked. `status()` returns the status.',
      above: 'enum class Status { New, Paid, Sent, Cancelled };',
      write: cpp`class Order {
public:
    bool pay() {
        return change(status_ == Status::New, Status::Paid);
    }

    bool send() {
        return change(status_ == Status::Paid, Status::Sent);
    }

    bool cancel() {
        return change(status_ == Status::New || status_ == Status::Paid, Status::Cancelled);
    }

    Status status() const {
        return status_;
    }

private:
    bool change(bool allowed, Status next) {
        if (allowed) {
            status_ = next;
        }
        return allowed;
    }

    Status status_ = Status::New;
};`,
      main: cpp`Order o;
std::cout << std::boolalpha << o.send() << " " << o.pay() << " " << o.send() << " " << o.cancel() << "\n";`,
      hint: 'Each function asks for the present status, changes it if that is allowed, and returns whether it was. A private helper saves you repeating it.',
      shows: 'false true true false',
      calls: [['Order{}.status() == Status::New', true]],
      tests: [after('Order o', 'o.pay(); bool ok = o.cancel(); bool again = o.pay()', 'ok && !again && o.status() == Status::Cancelled'), after('Order o', 'o.pay(); o.pay()', 'o.status() == Status::Paid')],
    }),
    fnTask('hard', 'Counting colours', {
      prompt: 'Write `count_colours`, which returns a vector of three counts for red, green and blue. The number of a value can be the index.',
      headers: ['vector'],
      above: 'enum class Colour { Red, Green, Blue };',
      write: cpp`std::vector<int> count_colours(const std::vector<Colour>& balls) {
    std::vector<int> count(3, 0);
    for (Colour c : balls) {
        count[static_cast<int>(c)]++;
    }
    return count;
}`,
      main: cpp`std::vector<int> count = count_colours({Colour::Blue, Colour::Red, Colour::Blue});
std::cout << count[0] << " " << count[1] << " " << count[2] << "\n";`,
      hint: '`count[static_cast<int>(c)]++;`',
      shows: '1 0 2',
      calls: [['count_colours({})', 'std::vector<int>{0, 0, 0}'], ['count_colours({Colour::Green})', 'std::vector<int>{0, 1, 0}']],
    }),
    fnTask('expert', 'Rock, paper, scissors', {
      prompt: 'Write an `enum class Hand` with `Rock`, `Paper` and `Scissors`, and `result(a, b)`, which returns 1 if a wins, 2 if b wins, and 0 for a draw. Rock beats scissors, scissors beat paper, paper beats rock. With the numbers of the values, one calculation is enough.',
      write: cpp`enum class Hand { Rock, Paper, Scissors };

int result(Hand a, Hand b) {
    return (static_cast<int>(a) - static_cast<int>(b) + 3) % 3;
}`,
      main: cpp`std::cout << result(Hand::Rock, Hand::Scissors) << " " << result(Hand::Rock, Hand::Paper) << " " << result(Hand::Paper, Hand::Paper) << "\n";`,
      hint: 'Each hand beats the one before it. So if a is one further than b (counted in a circle), a wins: `(a - b + 3) % 3`. Several `if` are fine too.',
      shows: '1 2 0',
      calls: [['result(Hand::Paper, Hand::Rock)', 1], ['result(Hand::Scissors, Hand::Paper)', 1], ['result(Hand::Scissors, Hand::Rock)', 2], ['result(Hand::Paper, Hand::Scissors)', 2], ['result(Hand::Rock, Hand::Rock)', 0]],
    }),
    fnTask('expert', 'A text in three states', {
      prompt: 'Write `without_comments`, which removes all comments of the form `(...)` from a text, and also everything in them, but not inside quotes `"`: `a (b) "c (d)" e` becomes `a  "c (d)" e`. Go through the text once and remember the state in an `enum class State { Normal, Comment, Quote }`.',
      headers: S,
      write: cpp`enum class State { Normal, Comment, Quote };

std::string without_comments(const std::string& text) {
    std::string result;
    State state = State::Normal;
    for (char c : text) {
        switch (state) {
            case State::Normal:
                if (c == '(') {
                    state = State::Comment;
                } else {
                    result += c;
                    if (c == '"') {
                        state = State::Quote;
                    }
                }
                break;
            case State::Comment:
                if (c == ')') {
                    state = State::Normal;
                }
                break;
            case State::Quote:
                result += c;
                if (c == '"') {
                    state = State::Normal;
                }
                break;
        }
    }
    return result;
}`,
      main: cpp`std::cout << without_comments("a (b) \"c (d)\" e") << "\n";`,
      hint: 'For each character, look at the state first (`switch (state)`), then decide: keep it or not, and does the state change?',
      shows: 'a  "c (d)" e',
      calls: [['without_comments("(x)")', '""'], ['without_comments("a(b")', '"a"'], ['without_comments("a)b")', '"a)b"'], ['without_comments("(\\")\\"(")', '"\\"("']],
    }),
  ],
  questions: [
    mc('What is an `enum class`?', ['A type with a fixed list of named values', 'A class with functions', 'A list of texts', 'A number'], 0, 'Only the values you list exist.'),
    mc('How do you write the value `Red` of `enum class Light { Red, Green };`?', ['Light::Red', 'Red', '"Red"', 'Light.Red'], 0, 'With two colons, like names from `std`.', fnFails('undeclared', 'enum class Light { Red, Green };', 'Light l = Red;')),
    mc('What is better than with texts?', ['A mistyped value doesn\'t compile', 'Texts can\'t be compared', 'It has more values', 'It shows its names by itself'], 0, 'The compiler finds the mistake, not your user.'),
    mc('What does `static_cast<int>(Light::Green)` give in `enum class Light { Red, Yellow, Green };`?', ['2', '3', 'Green', '1'], 0, 'Counting starts at 0.', fnGives('2', 'enum class Light { Red, Yellow, Green };', 'std::cout << static_cast<int>(Light::Green);')),
    mc('Does `std::cout << Light::Red;` work?', ['No, write a function that returns a text', 'Yes, it shows Red', 'Yes, it shows 0', 'Only in main'], 0, 'C++ doesn\'t show the names by itself.', fnFails('invalid operands', 'enum class Light { Red, Green };', 'std::cout << Light::Red;')),
    mc('Which statement goes well with an enum?', ['switch', 'while', 'push_back', 'std::sort'], 0, 'One `case` for each value.'),
    mc('What does `static_cast<Light>((static_cast<int>(l) + 1) % 3)` do?', ['It gives the next value, and after the last the first', 'It adds 1 to a text', 'It counts the lights', 'It is a mistake'], 0, 'The `% 3` leads back to the start.'),
    mc('Which is a good case for an enum class?', ['The days of the week', 'The names of all pupils', 'Prices', 'The numbers from 1 to 1000'], 0, 'A small, fixed choice.'),
    qShort('Which number stands behind the first value of an enum?', '0', 'Then 1, 2 and so on.'),
  ],
})
