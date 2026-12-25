// Memory and smart pointers: Handing things over. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, exampleWith, fails, fnExample, fnGives, fnProgram, fnTask, gives, inMain, makeTopic, mc, programWith, qShort, snippet, uses } from '../_builders.mjs'

const MU = ['memory', 'utility']
const SUV = ['string', 'utility', 'vector']
export default makeTopic({
  id: 'moving',
  title: 'Handing things over',
  paragraphs: [
    'If you copy a long text, all its letters are copied. If you give somebody a book, you don\'t copy it first. C++ can do that too: an object can be **moved**.',
    exampleWith(SUV, cpp`std::string a = "a really long text that lies on the heap";
std::string b = std::move(a);
std::cout << b.size() << "\n";`),
    '`std::move(a)` says: "I don\'t need `a` any more, take its insides." `b` simply takes over the memory, and nothing is copied. After that, don\'t read `a`, only give it a new value.',
    'A `std::unique_ptr` can\'t be copied, but it can be moved. So the ownership goes from one to the other, and the old one is `nullptr`:',
    exampleWith(['memory'], cpp`auto a = std::make_unique<int>(5);
auto b = std::move(a);
std::cout << std::boolalpha << (a == nullptr) << " " << *b << "\n";`),
    'If a function takes a `std::unique_ptr` **by value**, that means: "I will own this from now on." The caller sees it at the call, since they must write `std::move`:',
    fnExample(cpp`struct Letter {
    std::string text;
};

void send(std::unique_ptr<Letter> letter) {
    std::cout << "sent: " << letter->text << "\n";
}`, cpp`auto l = std::make_unique<Letter>("hello");
send(std::move(l));
std::cout << std::boolalpha << (l == nullptr) << "\n";`, ['memory', 'string']),
    'In a constructor that wants to keep a text, this is common: `Person(std::string name) : name_(std::move(name)) {}`. The parameter is a copy anyway, and it moves into the member.',
    'When a function returns a local variable, C++ moves it by itself. So write `return result;`, without `std::move`.',
  ],
  sandboxCode: fnProgram(cpp`struct Noisy {
    Noisy() { std::cout << "made\n"; }
    Noisy(const Noisy&) { std::cout << "copied\n"; }
    Noisy(Noisy&&) noexcept { std::cout << "moved\n"; }
};`, cpp`Noisy a;
Noisy b = a;
Noisy c = std::move(a);`, ['utility']),
  sandboxSnippets: [
    snippet('Into a vector', programWith(['memory', 'utility', 'vector'], cpp`std::vector<std::unique_ptr<int>> all;
auto p = std::make_unique<int>(1);
all.push_back(std::move(p));
all.push_back(std::make_unique<int>(2));
for (const auto& n : all) {
    std::cout << *n << " ";
}
std::cout << "\n";`)),
    snippet('Given away', programWith(MU, cpp`// Shows an error: a doesn't have anything any more.
auto a = std::make_unique<int>(5);
auto b = std::move(a);
std::cout << *b << " " << *a << "\n";`)),
  ],
  readMore: CPPREF('utility/move', 'cppreference: std::move'),
  challenges: [
    inMain('easy', 'A new owner', {
      prompt: 'Let `second` take over the object from `first`. The last lines show the result.',
      headers: MU,
      starter: cpp`auto first = std::make_unique<int>(7);
// Make second here

std::cout << *second << "\n";
std::cout << (first ? "still there" : "empty") << "\n";`,
      answer: cpp`auto first = std::make_unique<int>(7);
auto second = std::move(first);

std::cout << *second << "\n";
std::cout << (first ? "still there" : "empty") << "\n";`,
      hint: '`auto second = std::move(first);`',
      shows: '7\nempty',
      again: { swap: [['(7)', '(12)']], shows: '12\nempty' },
    }),
    fnTask('easy', 'Eat it up', {
      prompt: 'Write `eat`, which takes a `std::unique_ptr<Cake>` by value and shows `eating chocolate`. Since it owns the cake, the cake is gone afterwards.',
      headers: ['memory', 'string', 'utility'],
      above: cpp`struct Cake {
    std::string kind;
};`,
      write: cpp`void eat(std::unique_ptr<Cake> cake) {
    std::cout << "eating " << cake->kind << "\n";
}`,
      main: cpp`auto cake = std::make_unique<Cake>("chocolate");
eat(std::move(cake));
std::cout << (cake ? "cake left" : "all gone") << "\n";`,
      hint: 'The parameter is `std::unique_ptr<Cake> cake`, without `&`.',
      shows: 'eating chocolate\nall gone',
      again: { swap: [['"chocolate"', '"lemon"']], shows: 'eating lemon\nall gone' },
    }),
    fnTask('easy', 'Into the member', {
      prompt: 'Write a class `Song` with a constructor for a title and a function `title()`. The constructor takes the text by value and moves it into the member.',
      headers: ['string', 'utility'],
      write: cpp`class Song {
public:
    explicit Song(std::string title) : title_(std::move(title)) {}

    const std::string& title() const {
        return title_;
    }

private:
    std::string title_;
};`,
      main: cpp`Song s("A song about a cat that wanted to fly");
std::cout << s.title() << "\n";`,
      hint: '`explicit Song(std::string title) : title_(std::move(title)) {}`',
      shows: 'A song about a cat that wanted to fly',
      calls: [['Song("x").title()', '"x"']],
      tests: [['Uses std::move', uses('std::move')]],
    }),
    fnTask('medium', 'A shelf that owns', {
      prompt: 'Write a class `Shelf` with `add(book)`, which takes over a `std::unique_ptr<Book>` (an empty one is ignored), and `pages()`, the sum of all pages.',
      headers: ['memory', 'utility', 'vector'],
      above: cpp`struct Book {
    int pages = 0;
};`,
      write: cpp`class Shelf {
public:
    void add(std::unique_ptr<Book> book) {
        if (book) {
            books_.push_back(std::move(book));
        }
    }

    int pages() const {
        int sum = 0;
        for (const auto& b : books_) {
            sum += b->pages;
        }
        return sum;
    }

private:
    std::vector<std::unique_ptr<Book>> books_;
};`,
      main: cpp`Shelf s;
auto b = std::make_unique<Book>(120);
s.add(std::move(b));
s.add(std::make_unique<Book>(80));
s.add(nullptr);
std::cout << s.pages() << "\n";`,
      hint: 'The vector holds `std::unique_ptr<Book>`. Move the parameter into it: `books_.push_back(std::move(book));`. In the loop, use `const auto&`.',
      shows: '200',
      calls: [['Shelf{}.pages()', 0]],
    }),
    fnTask('medium', 'Take one out', {
      prompt: 'Write `take_first`, which removes the first text from the caller\'s vector and returns it, without copying it. For an empty vector, return an empty text.',
      headers: SUV,
      write: cpp`std::string take_first(std::vector<std::string>& list) {
    if (list.empty()) {
        return "";
    }
    std::string first = std::move(list.front());
    list.erase(list.begin());
    return first;
}`,
      main: cpp`std::vector<std::string> v = {"one", "two"};
std::string a = take_first(v);
std::cout << a << " " << v.size() << " " << v[0] << "\n";`,
      hint: 'Move the text out: `std::string first = std::move(list.front());`. Then remove the empty shell with `erase`.',
      shows: 'one 1 two',
      tests: [after('std::vector<std::string> v', 'take_first(v)', 'take_first(v) == "" && v.empty()')],
    }),
    inMain('medium', 'Moved too early', {
      prompt: 'The program looks at the pointer after it was given away. Change the order of the lines, so that it shows `5` and then `1`.',
      headers: ['memory', 'utility', 'vector'],
      starter: cpp`std::vector<std::unique_ptr<int>> all;
auto p = std::make_unique<int>(5);
all.push_back(std::move(p));
std::cout << *p << "\n";
std::cout << all.size() << "\n";`,
      answer: cpp`std::vector<std::unique_ptr<int>> all;
auto p = std::make_unique<int>(5);
std::cout << *p << "\n";
all.push_back(std::move(p));
std::cout << all.size() << "\n";`,
      hint: 'Show the value first, then move the pointer.',
      shows: '5\n1',
      again: { swap: [['(5)', '(8)']], shows: '8\n1' },
    }),
    fnTask('hard', 'Swap two owners', {
      prompt: 'Write `trade`, which swaps what two `std::unique_ptr<int>` own, with `std::move` and a third one, but without `std::swap`. Either of them may be empty.',
      headers: MU,
      write: cpp`void trade(std::unique_ptr<int>& a, std::unique_ptr<int>& b) {
    std::unique_ptr<int> old = std::move(a);
    a = std::move(b);
    b = std::move(old);
}`,
      main: cpp`auto a = std::make_unique<int>(1);
auto b = std::make_unique<int>(2);
trade(a, b);
std::cout << *a << " " << *b << "\n";`,
      hint: 'Both parameters are references. It takes three moves.',
      shows: '2 1',
      tests: [after('auto a = std::make_unique<int>(1); std::unique_ptr<int> b', 'trade(a, b)', 'a == nullptr && *b == 1')],
    }),
    fnTask('hard', 'Sort into two', {
      prompt: 'Write `take_heavy`, which takes all parcels heavier than `limit` out of the caller\'s vector and returns them in a new one. The order stays the same in both, and none is lost.',
      headers: ['memory', 'utility', 'vector'],
      above: cpp`struct Parcel {
    int weight = 0;
};

using Parcels = std::vector<std::unique_ptr<Parcel>>;`,
      write: cpp`Parcels take_heavy(Parcels& all, int limit) {
    Parcels heavy, light;
    for (auto& p : all) {
        if (p->weight > limit) {
            heavy.push_back(std::move(p));
        } else {
            light.push_back(std::move(p));
        }
    }
    all = std::move(light);
    return heavy;
}`,
      main: cpp`Parcels all;
for (int w : {5, 30, 8, 22}) {
    all.push_back(std::make_unique<Parcel>(w));
}
Parcels heavy = take_heavy(all, 10);
std::cout << heavy.size() << " " << heavy[0]->weight << " | " << all.size() << " " << all[1]->weight << "\n";`,
      hint: 'Move every parcel into one of two new vectors. Then move the light ones back: `all = std::move(light);`.',
      shows: '2 30 | 2 8',
      tests: [after('Parcels v', 'take_heavy(v, 1)', 'take_heavy(v, 1).empty() && v.empty()')],
    }),
    fnTask('expert', 'What moves?', {
      prompt: 'Write a class `Ticket` with a number that can be moved, but not copied. After moving, the old one has the number 0. The move constructor is `Ticket(Ticket&& other) noexcept`, and the assignment `Ticket& operator=(Ticket&& other) noexcept`. `std::exchange(other.number_, 0)` returns the old value and sets the new one. A `number()` returns it.',
      headers: ['type_traits', 'utility'],
      write: cpp`class Ticket {
public:
    explicit Ticket(int number) : number_(number) {}

    Ticket(Ticket&& other) noexcept : number_(std::exchange(other.number_, 0)) {}

    Ticket& operator=(Ticket&& other) noexcept {
        if (this != &other) {
            number_ = std::exchange(other.number_, 0);
        }
        return *this;
    }

    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;

    int number() const {
        return number_;
    }

private:
    int number_;
};`,
      main: cpp`Ticket a(17);
Ticket b = std::move(a);
Ticket c(5);
c = std::move(b);
std::cout << c.number() << "\n";`,
      hint: 'Two signs `&&` in the parameter mean: something that may be emptied. Forbid the copies with `= delete`.',
      shows: '17',
      calls: [['std::is_copy_constructible_v<Ticket>', false], ['std::is_move_constructible_v<Ticket>', true]],
      tests: [after('Ticket a(3), b(4)', 'b = std::move(a)', 'a.number() == 0 && b.number() == 3')],
    }),
    fnTask('expert', 'A chain of hands', {
      prompt: 'Children stand in a row and pass on a ball. Write a class `Child` with `give(ball)`, which takes over a `std::unique_ptr<Ball>`, and `pass_to(other)`, which gives the ball to another child and returns whether there was one to give. A child who gets a second ball gives it back: `give` returns a `std::unique_ptr<Ball>`, which is empty if the child took it. In `pass_to`, a ball that comes back stays with the first child, and the answer is `false`. `has_ball()` tells whether there is one.',
      headers: MU,
      above: cpp`struct Ball {
    int size = 1;
};`,
      write: cpp`class Child {
public:
    std::unique_ptr<Ball> give(std::unique_ptr<Ball> ball) {
        if (ball_) {
            return ball;
        }
        ball_ = std::move(ball);
        return nullptr;
    }

    bool pass_to(Child& other) {
        if (!ball_) {
            return false;
        }
        ball_ = other.give(std::move(ball_));
        return !ball_;
    }

    bool has_ball() const {
        return ball_ != nullptr;
    }

private:
    std::unique_ptr<Ball> ball_;
};`,
      main: cpp`Child ann, ben;
ann.give(std::make_unique<Ball>());
std::cout << std::boolalpha << ann.pass_to(ben) << " " << ann.has_ball() << " " << ben.has_ball() << "\n";`,
      hint: '`ball_ = other.give(std::move(ball_));` does both: the ball goes away, and comes back if the other one has their hands full.',
      shows: 'true false true',
      tests: [
        after('Child a, b', 'a.give(std::make_unique<Ball>()); b.give(std::make_unique<Ball>())', '!a.pass_to(b) && a.has_ball() && b.has_ball()'),
        after('Child a, b', 'a.give(nullptr)', '!a.pass_to(b) && !b.has_ball()'),
      ],
    }),
  ],
  questions: [
    mc('What does moving do to a long text?', ['The new one takes over the memory, and nothing is copied', 'It copies all letters', 'It deletes both', 'It changes the letters'], 0, 'Like handing over a book.'),
    mc('What may you do with `a` after `std::move(a)`?', ['Give it a new value', 'Read its old value', 'Nothing at all', 'Move it twice for safety'], 0, 'Don\'t count on what is in it.'),
    mc('What is a `std::unique_ptr` after it was moved away?', ['nullptr', 'The same as before', 'A copy', 'An error'], 0, 'The other one owns the object now.', gives('1 5', 'auto a = std::make_unique<int>(5);\nauto b = std::move(a);\nstd::cout << (a == nullptr) << " " << *b;', MU)),
    mc('A function takes `std::unique_ptr<Cake> cake`. What does that say?', ['It will own the cake', 'It only looks at the cake', 'It copies the cake', 'It needs no cake'], 0, 'The caller must write `std::move`.'),
    mc('What happens here?\n```\nauto a = std::make_unique<int>(5);\nauto b = std::move(a);\nstd::cout << *a;\n```', ['An error: a is empty', '5', '0', 'It shows an address'], 0, 'CodeQuest stops the program.', fails('pointer', 'auto a = std::make_unique<int>(5);\nauto b = std::move(a);\nstd::cout << *a;', MU)),
    mc('Do you need `std::move` in `return result;` for a local variable?', ['No, C++ moves it by itself', 'Yes, always', 'Only for texts', 'Only for vectors'], 0, 'Without it, C++ can do even better.'),
    mc('How do you put a `std::unique_ptr` p into a vector v?', ['v.push_back(std::move(p));', 'v.push_back(p);', 'v = p;', 'p.push_back(v);'], 0, 'Copying is forbidden.', fnGives('5', '', 'std::vector<std::unique_ptr<int>> v;\nauto p = std::make_unique<int>(5);\nv.push_back(std::move(p));\nstd::cout << *v[0];', ['memory', 'utility', 'vector'])),
    mc('Why `const auto& p` in a loop over `std::unique_ptr`s?', ['auto p would be a copy, and that is forbidden', 'It sorts them', 'To move them', 'It is required for ints'], 0, 'You only want to look at them.'),
    qShort('Which function of `std::` says that something may be taken over?', 'move', '`std::move(a)`'),
  ],
})
