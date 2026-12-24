// Inheritance and polymorphism: All kinds in one list. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const H = ['memory', 'string', 'vector']
const SHAPES = cpp`struct Shape {
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

struct Square : public Shape {
    double side;
    explicit Square(double s) : side(s) {}
    double area() const override { return side * side; }
};

struct Rectangle : public Shape {
    double width, height;
    Rectangle(double w, double h) : width(w), height(h) {}
    double area() const override { return width * height; }
};

using Shapes = std::vector<std::unique_ptr<Shape>>;`
const SAMPLE = cpp`Shapes all;
all.push_back(std::make_unique<Square>(3));
all.push_back(std::make_unique<Rectangle>(2, 5));
all.push_back(std::make_unique<Square>(1));`
export default makeTopic({
  id: 'mixed_lists',
  title: 'All kinds in one list',
  paragraphs: [
    'A vector holds only **one** type. How do you put dogs and cats into one list? With pointers to the base class. And since the list should own its animals, take `std::unique_ptr`:',
    fnExample(SHAPES, `${SAMPLE}\ndouble sum = 0;\nfor (const auto& s : all) {\n    sum += s->area();\n}\nstd::cout << all.size() << " shapes, area " << sum << "\\n";`, H),
    'A `std::unique_ptr<Square>` turns into a `std::unique_ptr<Shape>` by itself, for a square is a shape. The loop needs `const auto&`, because owners can\'t be copied.',
    'A `std::vector<Shape>` wouldn\'t work: `Shape` is abstract. And with a base that isn\'t abstract, everything special would be **cut off**.',
    'Now you see why the **virtual destructor** is needed. The list only knows that it has a `Shape`. When it gives the object back, the right destructor must run, and it is found just like any other virtual function. Without `virtual`, the part of the derived class would never be tidied up. The compiler warns you.',
    '`std::shared_ptr` works the same way, if several lists share the objects.',
  ],
  sandboxCode: fnProgram(cpp`struct Animal {
    virtual ~Animal() { std::cout << "bye\n"; }
    virtual std::string sound() const = 0;
};

struct Dog : public Animal {
    ~Dog() override { std::cout << "dog leaves, "; }
    std::string sound() const override { return "woof"; }
};

struct Cat : public Animal {
    ~Cat() override { std::cout << "cat leaves, "; }
    std::string sound() const override { return "meow"; }
};`, cpp`std::vector<std::unique_ptr<Animal>> zoo;
zoo.push_back(std::make_unique<Dog>());
zoo.push_back(std::make_unique<Cat>());
zoo.push_back(std::make_unique<Dog>());
for (const auto& a : zoo) {
    std::cout << a->sound() << "\n";
}`, H),
  sandboxSnippets: [
    snippet('Not without virtual', fnProgram(cpp`struct Base {
    virtual void hello() const { std::cout << "hello\n"; }
};

struct Derived : public Base {
    std::string text = "tidy me up";
};`, cpp`// Shows an error: Base has no virtual destructor.
std::unique_ptr<Base> p = std::make_unique<Derived>();
p->hello();`, H)),
    snippet('Sort by area', fnProgram(SHAPES, `${SAMPLE}\nstd::ranges::sort(all, [](const auto& a, const auto& b) { return a->area() < b->area(); });\nfor (const auto& s : all) {\n    std::cout << s->area() << " ";\n}\nstd::cout << "\\n";`, ['algorithm', ...H])),
  ],
  readMore: CPPREF('language/destructor#Virtual_destructors', 'cppreference: virtual destructors'),
  challenges: [
    fnTask('easy', 'The whole area', {
      prompt: 'Write `total_area`, which adds up the areas of all shapes. The type `Shapes` is ready.',
      headers: H,
      above: SHAPES,
      write: cpp`double total_area(const Shapes& all) {
    double sum = 0;
    for (const auto& s : all) {
        sum += s->area();
    }
    return sum;
}`,
      main: `${SAMPLE}\nstd::cout << total_area(all) << "\\n";`,
      hint: '`for (const auto& s : all)` and `s->area()`.',
      shows: '20',
      again: { swap: [['(2, 5)', '(4, 5)']], shows: '30' },
      calls: [['total_area({})', 0]],
    }),
    fnTask('easy', 'Fill the list', {
      prompt: 'Write `squares`, which returns a list of `Shapes` with the squares of the sides 1 to `n`.',
      headers: H,
      above: SHAPES,
      write: cpp`Shapes squares(int n) {
    Shapes result;
    for (int i = 1; i <= n; i++) {
        result.push_back(std::make_unique<Square>(i));
    }
    return result;
}`,
      main: cpp`for (const auto& s : squares(4)) {
    std::cout << s->area() << " ";
}
std::cout << "\n";`,
      hint: '`result.push_back(std::make_unique<Square>(i));`',
      shows: '1 4 9 16',
      calls: [['squares(0).empty()', true]],
    }),
    fnTask('easy', 'The destructor is missing', {
      prompt: 'The compiler refuses this program, because `Toy` has no virtual destructor. Add it.',
      headers: H,
      starter: fnProgram(cpp`struct Toy {
    virtual std::string name() const { return "toy"; }
};

struct Puzzle : public Toy {
    std::vector<int> pieces = std::vector<int>(500);
    std::string name() const override { return "puzzle"; }
};`, cpp`std::unique_ptr<Toy> t = std::make_unique<Puzzle>();
std::cout << t->name() << "\n";`, [...H, 'type_traits']),
      answer: fnProgram(cpp`struct Toy {
    virtual ~Toy() = default;
    virtual std::string name() const { return "toy"; }
};

struct Puzzle : public Toy {
    std::vector<int> pieces = std::vector<int>(500);
    std::string name() const override { return "puzzle"; }
};`, cpp`std::unique_ptr<Toy> t = std::make_unique<Puzzle>();
std::cout << t->name() << "\n";`, [...H, 'type_traits']),
      hint: '`virtual ~Toy() = default;` in the base is enough.',
      shows: 'puzzle',
      calls: [['std::has_virtual_destructor_v<Toy>', true]],
    }),
    fnTask('medium', 'From words to objects', {
      prompt: 'Write `make_animal`, which returns a dog for `dog`, a cat for `cat`, and otherwise an empty pointer. Then `choir` shows the sounds of a whole list in one line, with a space after each.',
      headers: H,
      above: cpp`struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const = 0;
};

struct Dog : public Animal {
    std::string sound() const override { return "woof"; }
};

struct Cat : public Animal {
    std::string sound() const override { return "meow"; }
};`,
      write: cpp`std::unique_ptr<Animal> make_animal(const std::string& kind) {
    if (kind == "dog") {
        return std::make_unique<Dog>();
    }
    if (kind == "cat") {
        return std::make_unique<Cat>();
    }
    return nullptr;
}

void choir(const std::vector<std::unique_ptr<Animal>>& all) {
    for (const auto& a : all) {
        std::cout << a->sound() << " ";
    }
    std::cout << "\n";
}`,
      main: cpp`std::vector<std::unique_ptr<Animal>> zoo;
std::string kind;
while (std::cin >> kind) {
    if (auto a = make_animal(kind)) {
        zoo.push_back(std::move(a));
    }
}
choir(zoo);`,
      hint: 'The type of the answer is `std::unique_ptr<Animal>`, but you return `std::make_unique<Dog>()`.',
      input: 'dog cat cow dog\n',
      shows: 'woof meow woof',
      again: { input: 'cat\n', shows: 'meow' },
      calls: [['make_animal("cow") == nullptr', true]],
    }),
    fnTask('medium', 'The largest one', {
      prompt: 'Write `largest`, which returns an ordinary pointer to the shape with the largest area, or `nullptr` for an empty list. The first one wins if two are equal.',
      headers: H,
      above: SHAPES,
      write: cpp`const Shape* largest(const Shapes& all) {
    const Shape* best = nullptr;
    for (const auto& s : all) {
        if (!best || s->area() > best->area()) {
            best = s.get();
        }
    }
    return best;
}`,
      main: `${SAMPLE}\nstd::cout << largest(all)->area() << "\\n";`,
      hint: '`s.get()` is the pointer that only looks. The list stays the owner.',
      shows: '10',
      calls: [['largest({}) == nullptr', true]],
    }),
    fnTask('medium', 'Out with the small ones', {
      prompt: 'Write `remove_small`, which removes all shapes with an area below `limit` from the caller\'s list, and returns how many there were. `std::erase_if` returns that number by itself.',
      headers: H,
      above: SHAPES,
      write: cpp`int remove_small(Shapes& all, double limit) {
    return static_cast<int>(std::erase_if(all, [limit](const auto& s) { return s->area() < limit; }));
}`,
      main: `${SAMPLE}\nstd::cout << remove_small(all, 5) << " " << all.size() << "\\n";`,
      hint: 'The lambda takes `const auto& s`, and captures `limit`.',
      shows: '1 2',
      tests: [after('Shapes v', 'remove_small(v, 1)', 'v.empty() && remove_small(v, 9) == 0')],
    }),
    fnTask('hard', 'A copy of any shape', {
      prompt: 'How do you copy a shape if you don\'t know which one it is? Each class copies itself: a virtual `clone()` returns a `std::unique_ptr<Shape>` with a copy. Add it to all three classes, and write `copy_all`, which copies a whole list.',
      headers: H,
      starter: fnProgram(`${SHAPES}\n\n// Add clone() to the classes, and write copy_all here`, cpp`Shapes all;
all.push_back(std::make_unique<Square>(3));
all.push_back(std::make_unique<Rectangle>(2, 5));
Shapes copy = copy_all(all);
all.clear();
std::cout << copy.size() << " " << copy[0]->area() << " " << copy[1]->area() << "\n";`, H),
      answer: fnProgram(cpp`struct Shape {
    virtual ~Shape() = default;
    virtual double area() const = 0;
    virtual std::unique_ptr<Shape> clone() const = 0;
};

struct Square : public Shape {
    double side;
    explicit Square(double s) : side(s) {}
    double area() const override { return side * side; }
    std::unique_ptr<Shape> clone() const override { return std::make_unique<Square>(*this); }
};

struct Rectangle : public Shape {
    double width, height;
    Rectangle(double w, double h) : width(w), height(h) {}
    double area() const override { return width * height; }
    std::unique_ptr<Shape> clone() const override { return std::make_unique<Rectangle>(*this); }
};

using Shapes = std::vector<std::unique_ptr<Shape>>;

Shapes copy_all(const Shapes& all) {
    Shapes result;
    for (const auto& s : all) {
        result.push_back(s->clone());
    }
    return result;
}`, cpp`Shapes all;
all.push_back(std::make_unique<Square>(3));
all.push_back(std::make_unique<Rectangle>(2, 5));
Shapes copy = copy_all(all);
all.clear();
std::cout << copy.size() << " " << copy[0]->area() << " " << copy[1]->area() << "\n";`, H),
      hint: 'In `Square`: `return std::make_unique<Square>(*this);`. `*this` is the object itself, and it is copied.',
      shows: '2 9 10',
      tests: [after('Square s(2)', 'auto c = s.clone(); s.side = 5', 'c->area() == 4')],
    }),
    fnTask('hard', 'Everybody has a turn', {
      prompt: 'In a game, each `Creature` acts in every round. A `Plant` grows by 2, a `Rabbit` loses 3. Write both with a constructor for the size, and `run`, which plays a number of rounds: first everybody acts, then all with a size of 0 or less are removed. It returns the sum of the sizes at the end.',
      headers: H,
      above: cpp`class Creature {
public:
    explicit Creature(int size) : size_(size) {}
    virtual ~Creature() = default;

    virtual void act() = 0;
    int size() const { return size_; }

protected:
    int size_;
};

using World = std::vector<std::unique_ptr<Creature>>;`,
      write: cpp`class Plant : public Creature {
public:
    using Creature::Creature;
    void act() override { size_ += 2; }
};

class Rabbit : public Creature {
public:
    using Creature::Creature;
    void act() override { size_ -= 3; }
};

int run(World& world, int rounds) {
    for (int i = 0; i < rounds; i++) {
        for (const auto& c : world) {
            c->act();
        }
        std::erase_if(world, [](const auto& c) { return c->size() <= 0; });
    }
    int sum = 0;
    for (const auto& c : world) {
        sum += c->size();
    }
    return sum;
}`,
      main: cpp`World world;
world.push_back(std::make_unique<Plant>(1));
world.push_back(std::make_unique<Rabbit>(10));
world.push_back(std::make_unique<Rabbit>(3));
int sum = run(world, 2);
std::cout << sum << " " << world.size() << "\n";`,
      hint: '`using Creature::Creature;` takes over the constructor. In `run`, one loop for the rounds, one for the creatures, and then `std::erase_if`.',
      shows: '9 2',
      tests: [after('World w; w.push_back(std::make_unique<Rabbit>(4))', 'run(w, 2)', 'w.empty() && run(w, 5) == 0')],
    }),
    fnTask('expert', 'A group is a shape too', {
      prompt: 'In a drawing program, you can join shapes to a group, and groups with other groups. Write `Group`, which is a `Shape` itself, and owns a list of shapes. `add(shape)` takes over a `std::unique_ptr<Shape>`, and `area()` is the sum of all in it. Add `count()` to it as well: how many simple shapes it holds at any depth. For that, `Shape` has a virtual `count()`, which gives 1.',
      headers: H,
      above: cpp`struct Shape {
    virtual ~Shape() = default;
    virtual double area() const = 0;
    virtual int count() const { return 1; }
};

struct Square : public Shape {
    double side;
    explicit Square(double s) : side(s) {}
    double area() const override { return side * side; }
};`,
      write: cpp`class Group : public Shape {
public:
    void add(std::unique_ptr<Shape> shape) {
        shapes_.push_back(std::move(shape));
    }

    double area() const override {
        double sum = 0;
        for (const auto& s : shapes_) {
            sum += s->area();
        }
        return sum;
    }

    int count() const override {
        int sum = 0;
        for (const auto& s : shapes_) {
            sum += s->count();
        }
        return sum;
    }

private:
    std::vector<std::unique_ptr<Shape>> shapes_;
};`,
      main: cpp`auto inner = std::make_unique<Group>();
inner->add(std::make_unique<Square>(1));
inner->add(std::make_unique<Square>(2));
Group all;
all.add(std::move(inner));
all.add(std::make_unique<Square>(3));
std::cout << all.count() << " " << all.area() << "\n";`,
      hint: 'A group in a group needs nothing special: `s->area()` does the right thing for both. This idea is called the **composite** pattern.',
      shows: '3 14',
      calls: [['Group{}.count()', 0], ['Group{}.area()', 0]],
    }),
    fnTask('expert', 'Undo', {
      prompt: 'Each change to a text is an object of its own, which can be done and undone: `Command` with `execute(text)` and `undo(text)`. Write `Append(more)`, which adds a text at the end, and `Clear`, which empties the text and remembers it. Write a class `Editor` with `run(command)`, which takes over a command and executes it, with `undo()`, which takes back the last one (or does nothing), and with `text()`.',
      headers: H,
      above: cpp`class Command {
public:
    virtual ~Command() = default;
    virtual void execute(std::string& text) = 0;
    virtual void undo(std::string& text) = 0;
};`,
      write: cpp`class Append : public Command {
public:
    explicit Append(const std::string& more) : more_(more) {}

    void execute(std::string& text) override { text += more_; }
    void undo(std::string& text) override { text.resize(text.size() - more_.size()); }

private:
    std::string more_;
};

class Clear : public Command {
public:
    void execute(std::string& text) override {
        old_ = text;
        text.clear();
    }

    void undo(std::string& text) override { text = old_; }

private:
    std::string old_;
};

class Editor {
public:
    void run(std::unique_ptr<Command> command) {
        command->execute(text_);
        done_.push_back(std::move(command));
    }

    void undo() {
        if (!done_.empty()) {
            done_.back()->undo(text_);
            done_.pop_back();
        }
    }

    const std::string& text() const { return text_; }

private:
    std::string text_;
    std::vector<std::unique_ptr<Command>> done_;
};`,
      main: cpp`Editor e;
e.run(std::make_unique<Append>("hello"));
e.run(std::make_unique<Append>(" you"));
e.run(std::make_unique<Clear>());
std::cout << "[" << e.text() << "] ";
e.undo();
std::cout << "[" << e.text() << "] ";
e.undo();
std::cout << "[" << e.text() << "]\n";`,
      hint: 'The editor keeps the commands that were done in a vector, and always takes back the last one.',
      shows: '[] [hello you] [hello]',
      tests: [after('Editor e', 'e.undo(); e.run(std::make_unique<Append>("a")); e.undo(); e.undo()', 'e.text().empty()')],
    }),
  ],
  questions: [
    mc('How do you put dogs and cats into one vector?', ['std::vector<std::unique_ptr<Animal>>', 'std::vector<Animal>', 'std::vector<Dog, Cat>', 'It isn\'t possible'], 0, 'Pointers to the base, and the vector owns the animals.'),
    mc('What is wrong with a `std::vector<Shape>`, if `Shape` is abstract?', ['There can\'t be any objects of Shape', 'It is too slow', 'Nothing', 'It holds only one'], 0, 'Only pointers or references to it.'),
    mc('Why does the base need a virtual destructor?', ['So that the destructor of the derived class runs too', 'So that nobody can copy it', 'To make it abstract', 'To save memory'], 0, 'The list only knows the base.', fnGives('dog bye', 'struct A { virtual ~A() { std::cout << "bye"; } };\nstruct D : public A { ~D() override { std::cout << "dog "; } };', '{ std::unique_ptr<A> p = std::make_unique<D>(); }', ['memory'])),
    mc('Why `const auto& s` in the loop?', ['A std::unique_ptr can\'t be copied', 'It sorts the list', 'It is shorter', 'Because of the constness of int'], 0, 'With `auto s`, it would have to be copied.', fnFails('deleted', SHAPES, 'Shapes all;\nfor (auto s : all) { std::cout << s->area(); }', H)),
    mc('What does `all.push_back(std::make_unique<Square>(3));` do, if all holds shapes?', ['The square goes in, because it is a shape', 'An error', 'Only a part of the square goes in', 'It makes 3 squares'], 0, 'The pointer to a square turns into a pointer to a shape.'),
    mc('How can an object of an unknown type be copied?', ['By a virtual function clone()', 'With =', 'Not at all', 'By std::move'], 0, 'Each class knows best how to copy itself.'),
    mc('A `Group` of shapes is a `Shape` itself. What is that good for?', ['Groups can contain groups, without any special case', 'It saves the virtual functions', 'It makes them faster', 'Nothing'], 0, 'This is called the composite pattern.'),
    mc('Who owns a shape after `all.push_back(std::move(s));`?', ['The vector', 's', 'Both', 'Nobody'], 0, 's is empty then.'),
    qShort('Which word must stand before the destructor of such a base class?', 'virtual', '`virtual ~Shape() = default;`'),
  ],
})
