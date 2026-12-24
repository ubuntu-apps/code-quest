// Inheritance and polymorphism: Which one is it? Lesson, Try-it snippets, challenges and quiz.
import { avoids, cpp, CPPREF, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const H = ['memory', 'string', 'vector']
const ANIMALS = cpp`struct Animal {
    std::string name;
    explicit Animal(const std::string& n) : name(n) {}
    virtual ~Animal() = default;
};

struct Dog : public Animal {
    using Animal::Animal;
    int sticks = 0;
};

struct Bird : public Animal {
    using Animal::Animal;
    bool in_the_air = false;
};

using Zoo = std::vector<std::unique_ptr<Animal>>;`
const SAMPLE = cpp`Zoo zoo;
zoo.push_back(std::make_unique<Dog>("Rex"));
zoo.push_back(std::make_unique<Bird>("Tweety"));
zoo.push_back(std::make_unique<Dog>("Bo"));`
export default makeTopic({
  id: 'knowing_types',
  title: 'Which one is it?',
  paragraphs: [
    'You have an `Animal*` and want to throw a stick, but only for a dog. `dynamic_cast` asks while the program runs whether it is one:',
    fnExample(ANIMALS, `${SAMPLE}\nfor (const auto& a : zoo) {\n    if (auto* dog = dynamic_cast<Dog*>(a.get())) {\n        dog->sticks++;\n        std::cout << dog->name << " fetches\\n";\n    }\n}`, H),
    'If it is a dog, you get a `Dog*`. Otherwise you get `nullptr`. So this always goes together with a question. It needs at least one virtual function in the base, or the program couldn\'t know what it is.',
    'If the object only gets looked at, write `dynamic_cast<const Dog*>`.',
    '**But first ask yourself whether you need it.** A long chain of "if it is a dog … else if it is a bird …" is a sign that a virtual function is missing. With each new animal, you would have to find and change all these chains. With a virtual function, the new class brings its own answer along.',
    'It is fine for something that really only one kind can do, and that isn\'t worth a function for all.',
    '`static_cast<Dog&>(animal)` doesn\'t check anything. If you are wrong, you use memory that isn\'t yours. Leave it alone here.',
  ],
  sandboxCode: fnProgram(ANIMALS, `${SAMPLE}\nint birds = 0;\nfor (const auto& a : zoo) {\n    if (dynamic_cast<const Bird*>(a.get())) {\n        birds++;\n    }\n}\nstd::cout << birds << " of " << zoo.size() << "\\n";`, H),
  sandboxSnippets: [
    snippet('A chain that a virtual function replaces', fnProgram(cpp`struct Shape { virtual ~Shape() = default; };
struct Circle : public Shape {};
struct Square : public Shape {};

std::string name_of(const Shape& s) {
    if (dynamic_cast<const Circle*>(&s)) {
        return "circle";
    }
    if (dynamic_cast<const Square*>(&s)) {
        return "square";
    }
    return "?";
}`, cpp`std::cout << name_of(Circle()) << " " << name_of(Square()) << "\n";`, ['string'])),
    snippet('Not without virtual', fnProgram(cpp`struct A { int a = 1; };
struct B : public A { int b = 2; };`, cpp`// Shows an error: A has no virtual function.
B b;
A* p = &b;
std::cout << (dynamic_cast<B*>(p) != nullptr) << "\n";`)),
  ],
  readMore: CPPREF('language/dynamic_cast', 'cppreference: dynamic_cast'),
  challenges: [
    fnTask('easy', 'Count the dogs', {
      prompt: 'Write `count_dogs`, which returns how many dogs there are in a zoo.',
      headers: H,
      above: ANIMALS,
      write: cpp`int count_dogs(const Zoo& zoo) {
    int count = 0;
    for (const auto& a : zoo) {
        if (dynamic_cast<const Dog*>(a.get())) {
            count++;
        }
    }
    return count;
}`,
      main: `${SAMPLE}\nstd::cout << count_dogs(zoo) << "\\n";`,
      hint: '`if (dynamic_cast<const Dog*>(a.get()))`',
      shows: '2',
      calls: [['count_dogs({})', 0]],
    }),
    fnTask('easy', 'Up in the air', {
      prompt: 'Write `let_fly`, which takes an `Animal&`. A bird is then in the air, and the function returns `true`. For all others it does nothing and returns `false`.',
      headers: H,
      above: ANIMALS,
      write: cpp`bool let_fly(Animal& a) {
    auto* bird = dynamic_cast<Bird*>(&a);
    if (!bird) {
        return false;
    }
    bird->in_the_air = true;
    return true;
}`,
      main: cpp`Bird b("Tweety");
Dog d("Rex");
std::cout << std::boolalpha << let_fly(b) << " " << let_fly(d) << " " << b.in_the_air << "\n";`,
      hint: 'You need a pointer, so `dynamic_cast<Bird*>(&a)`.',
      shows: 'true false true',
      typedOk: true,
    }),
    fnTask('easy', 'Ask first', {
      prompt: 'The program assumes that everything is a dog, and stops at the bird. Repair the loop, so that it leaves out all others.',
      headers: H,
      starter: fnProgram(ANIMALS, `${SAMPLE}\nfor (const auto& a : zoo) {\n    auto* dog = dynamic_cast<Dog*>(a.get());\n    dog->sticks += 2;\n    std::cout << dog->name << " " << dog->sticks << "\\n";\n}`, H),
      answer: fnProgram(ANIMALS, `${SAMPLE}\nfor (const auto& a : zoo) {\n    auto* dog = dynamic_cast<Dog*>(a.get());\n    if (!dog) {\n        continue;\n    }\n    dog->sticks += 2;\n    std::cout << dog->name << " " << dog->sticks << "\\n";\n}`, H),
      hint: 'For a bird, `dog` is `nullptr`.',
      shows: 'Rex 2\nBo 2',
      again: { swap: [['"Bo"', '"Max"']], shows: 'Rex 2\nMax 2' },
    }),
    fnTask('medium', 'Better without asking', {
      prompt: 'Here a chain of `dynamic_cast` works out the food. Replace it: `Animal` gets a pure virtual function `int food() const`, a dog eats 500, a bird 30. `total_food` then asks nobody any more. Add a `Cat` with 200 as well.',
      headers: H,
      starter: fnProgram(cpp`struct Animal {
    virtual ~Animal() = default;
};

struct Dog : public Animal {};
struct Bird : public Animal {};

int total_food(const std::vector<std::unique_ptr<Animal>>& zoo) {
    int sum = 0;
    for (const auto& a : zoo) {
        if (dynamic_cast<const Dog*>(a.get())) {
            sum += 500;
        } else if (dynamic_cast<const Bird*>(a.get())) {
            sum += 30;
        }
    }
    return sum;
}`, cpp`std::vector<std::unique_ptr<Animal>> zoo;
zoo.push_back(std::make_unique<Dog>());
zoo.push_back(std::make_unique<Bird>());
zoo.push_back(std::make_unique<Cat>());
std::cout << total_food(zoo) << "\n";`, H),
      answer: fnProgram(cpp`struct Animal {
    virtual ~Animal() = default;
    virtual int food() const = 0;
};

struct Dog : public Animal {
    int food() const override { return 500; }
};

struct Bird : public Animal {
    int food() const override { return 30; }
};

struct Cat : public Animal {
    int food() const override { return 200; }
};

int total_food(const std::vector<std::unique_ptr<Animal>>& zoo) {
    int sum = 0;
    for (const auto& a : zoo) {
        sum += a->food();
    }
    return sum;
}`, cpp`std::vector<std::unique_ptr<Animal>> zoo;
zoo.push_back(std::make_unique<Dog>());
zoo.push_back(std::make_unique<Bird>());
zoo.push_back(std::make_unique<Cat>());
std::cout << total_food(zoo) << "\n";`, H),
      hint: 'In the loop only `sum += a->food();` is left.',
      shows: '730',
      calls: [['Cat().food()', 200]],
      tests: [['Without dynamic_cast', avoids('dynamic_cast')]],
    }),
    fnTask('medium', 'Are they the same?', {
      prompt: 'Two shapes are equal if they are of the same kind **and** have the same size. Write `equals` for `Circle`: it takes any `const Shape&`, and is `true` only for a circle with the same radius. `Square` is ready as an example of the pattern.',
      above: cpp`struct Shape {
    virtual ~Shape() = default;
    virtual bool equals(const Shape& other) const = 0;
};

struct Square : public Shape {
    int side;
    explicit Square(int s) : side(s) {}

    bool equals(const Shape& other) const override {
        auto* square = dynamic_cast<const Square*>(&other);
        return square && square->side == side;
    }
};`,
      write: cpp`struct Circle : public Shape {
    int radius;
    explicit Circle(int r) : radius(r) {}

    bool equals(const Shape& other) const override {
        auto* circle = dynamic_cast<const Circle*>(&other);
        return circle && circle->radius == radius;
    }
};`,
      main: cpp`Circle a(2), b(2), c(3);
std::cout << std::boolalpha << a.equals(b) << " " << a.equals(c) << " " << a.equals(Square(2)) << "\n";`,
      hint: 'First find out whether the other one is a circle at all, and then compare the radius.',
      shows: 'true false false',
      calls: [['Square(2).equals(Circle(2))', false]],
    }),
    fnTask('medium', 'Can it do that?', {
      prompt: '`dynamic_cast` also finds out whether an object has an **interface**. Write `save_all`, which calls `save()` for all widgets that are also `Savable`, and returns how many there were.',
      headers: H,
      above: cpp`struct Widget {
    virtual ~Widget() = default;
};

struct Savable {
    virtual ~Savable() = default;
    virtual void save() = 0;
};

struct Label : public Widget {};

struct TextBox : public Widget, public Savable {
    bool saved = false;
    void save() override { saved = true; }
};`,
      write: cpp`int save_all(const std::vector<Widget*>& widgets) {
    int count = 0;
    for (Widget* w : widgets) {
        if (auto* s = dynamic_cast<Savable*>(w)) {
            s->save();
            count++;
        }
    }
    return count;
}`,
      main: cpp`Label label;
TextBox a, b;
std::cout << save_all({&label, &a, &b}) << " " << std::boolalpha << a.saved << "\n";`,
      hint: '`dynamic_cast<Savable*>(w)`, although `Widget` knows nothing about `Savable`.',
      shows: '2 true',
      calls: [['save_all({})', 0]],
    }),
    fnTask('hard', 'Only this kind', {
      prompt: 'Write `find_all`, a function for any kind: `find_all<Dog>(zoo)` returns a `std::vector<Dog*>` with all dogs. In front of the function stands `template <class T>`, and in it, `T` is the kind that is wanted. You will learn more about templates in the next quest.',
      headers: H,
      above: ANIMALS,
      write: cpp`template <class T>
std::vector<T*> find_all(const Zoo& zoo) {
    std::vector<T*> result;
    for (const auto& a : zoo) {
        if (auto* found = dynamic_cast<T*>(a.get())) {
            result.push_back(found);
        }
    }
    return result;
}`,
      main: `${SAMPLE}\nfor (Dog* d : find_all<Dog>(zoo)) {\n    std::cout << d->name << " ";\n}\nstd::cout << find_all<Bird>(zoo).size() << "\\n";`,
      hint: 'Write `T` wherever `Dog` would stand: `std::vector<T*>` and `dynamic_cast<T*>(a.get())`.',
      shows: 'Rex Bo 1',
      calls: [['find_all<Dog>({}).empty()', true]],
    }),
    fnTask('hard', 'What happens when they meet?', {
      prompt: 'In a game, two things collide. A `Ship` that meets a `Rock` or another ship is destroyed. A rock that meets a rock bounces off, and a ship that meets a `Star` collects it. Write `meet`, which returns `crash`, `bounce`, `collect` or `nothing` for any two things, in any order. Everything else gives `nothing`.',
      headers: ['string', 'utility'],
      above: cpp`struct Thing {
    virtual ~Thing() = default;
};

struct Ship : public Thing {};
struct Rock : public Thing {};
struct Star : public Thing {};`,
      write: cpp`std::string meet(const Thing& a, const Thing& b) {
    bool ship_a = dynamic_cast<const Ship*>(&a), ship_b = dynamic_cast<const Ship*>(&b);
    bool rock_a = dynamic_cast<const Rock*>(&a), rock_b = dynamic_cast<const Rock*>(&b);
    if (rock_a && rock_b) {
        return "bounce";
    }
    if (!ship_a && !ship_b) {
        return "nothing";
    }
    if ((ship_a || rock_a) && (ship_b || rock_b)) {
        return "crash";
    }
    return "collect";
}`,
      main: cpp`Ship ship;
Rock rock;
Star star;
std::cout << meet(ship, rock) << " " << meet(star, ship) << " " << meet(rock, star) << "\n";`,
      hint: 'First find out for both what they are. Here `dynamic_cast` is fair, because the answer depends on **two** kinds at the same time.',
      shows: 'crash collect nothing',
      calls: [['meet(Rock(), Rock())', '"bounce"'], ['meet(Ship(), Ship())', '"crash"'], ['meet(Ship(), Star())', '"collect"'], ['meet(Rock(), Ship())', '"crash"'], ['meet(Star(), Star())', '"nothing"']],
    }),
    fnTask('expert', 'A visitor', {
      prompt: 'How do you add new functions to a family of classes without changing them each time? Every class has just one function `accept(visitor)`, and it calls the function of the visitor for its own kind. `Visitor` and the classes are ready. Write two visitors: `Area`, which adds up the areas in its member `sum` (a circle counts 3 · r · r), and `Names`, which collects, for example, `circle square ` in its member `text`.',
      headers: H,
      above: cpp`struct Circle;
struct Square;

struct Visitor {
    virtual ~Visitor() = default;
    virtual void visit(const Circle& c) = 0;
    virtual void visit(const Square& s) = 0;
};

struct Shape {
    virtual ~Shape() = default;
    virtual void accept(Visitor& v) const = 0;
};

struct Circle : public Shape {
    int radius;
    explicit Circle(int r) : radius(r) {}
    void accept(Visitor& v) const override { v.visit(*this); }
};

struct Square : public Shape {
    int side;
    explicit Square(int s) : side(s) {}
    void accept(Visitor& v) const override { v.visit(*this); }
};`,
      write: cpp`struct Area : public Visitor {
    int sum = 0;
    void visit(const Circle& c) override { sum += 3 * c.radius * c.radius; }
    void visit(const Square& s) override { sum += s.side * s.side; }
};

struct Names : public Visitor {
    std::string text;
    void visit(const Circle&) override { text += "circle "; }
    void visit(const Square&) override { text += "square "; }
};`,
      main: cpp`std::vector<std::unique_ptr<Shape>> all;
all.push_back(std::make_unique<Circle>(2));
all.push_back(std::make_unique<Square>(5));
Area area;
Names names;
for (const auto& s : all) {
    s->accept(area);
    s->accept(names);
}
std::cout << area.sum << " " << names.text << "\n";`,
      hint: 'Each visitor has two functions with the name `visit`, one for each kind. This works without any `dynamic_cast`.',
      shows: '37 circle square',
      again: { swap: [['<Square>(5)', '<Circle>(1)']], shows: '15 circle circle' },
    }),
    fnTask('expert', 'A tidy hierarchy', {
      prompt: 'Write the classes for this task yourself. A `Message` has a sender. A `TextMessage` has a text, and a `PhotoMessage` a file name and a size in kB. `preview()` returns `Ann: hello` for a text, which is cut after 10 characters with `...` behind it, and `Ben: [cat.jpg, 200 kB]` for a photo. Write `photo_size`, which adds up the size of all photos in a list. For that alone, no virtual function is needed.',
      headers: H,
      write: cpp`class Message {
public:
    explicit Message(const std::string& sender) : sender_(sender) {}
    virtual ~Message() = default;

    std::string preview() const { return sender_ + ": " + content(); }

protected:
    virtual std::string content() const = 0;

private:
    std::string sender_;
};

class TextMessage : public Message {
public:
    TextMessage(const std::string& sender, const std::string& text) : Message(sender), text_(text) {}

protected:
    std::string content() const override {
        return text_.size() > 10 ? text_.substr(0, 10) + "..." : text_;
    }

private:
    std::string text_;
};

class PhotoMessage : public Message {
public:
    PhotoMessage(const std::string& sender, const std::string& file, int size) : Message(sender), file_(file), size_(size) {}

    int size() const { return size_; }

protected:
    std::string content() const override {
        return "[" + file_ + ", " + std::to_string(size_) + " kB]";
    }

private:
    std::string file_;
    int size_;
};

int photo_size(const std::vector<std::unique_ptr<Message>>& all) {
    int sum = 0;
    for (const auto& m : all) {
        if (auto* photo = dynamic_cast<const PhotoMessage*>(m.get())) {
            sum += photo->size();
        }
    }
    return sum;
}`,
      main: cpp`std::vector<std::unique_ptr<Message>> all;
all.push_back(std::make_unique<TextMessage>("Ann", "hello everybody"));
all.push_back(std::make_unique<PhotoMessage>("Ben", "cat.jpg", 200));
all.push_back(std::make_unique<PhotoMessage>("Ann", "dog.jpg", 50));
for (const auto& m : all) {
    std::cout << m->preview() << "\n";
}
std::cout << photo_size(all) << "\n";`,
      hint: 'Constructors: `TextMessage(sender, text)` and `PhotoMessage(sender, file, size)`. `Message` puts the sender in front of what a virtual function gives.',
      shows: 'Ann: hello ever...\nBen: [cat.jpg, 200 kB]\nAnn: [dog.jpg, 50 kB]\n250',
      calls: [['TextMessage("a", "0123456789").preview()', '"a: 0123456789"'], ['photo_size({})', 0]],
    }),
  ],
  questions: [
    mc('What does `dynamic_cast<Dog*>(p)` give if p points to a bird?', ['nullptr', 'A dog', 'An error by the compiler', 'The bird as a dog'], 0, 'So always ask before you use it.', fnGives('no', 'struct A { virtual ~A() = default; };\nstruct Dog : public A {};\nstruct Bird : public A {};', 'Bird b;\nA* p = &b;\nstd::cout << (dynamic_cast<Dog*>(p) ? "yes" : "no");')),
    mc('What must the base have for it?', ['At least one virtual function', 'A name', 'A static member', 'Only public members'], 0, 'Otherwise the program can\'t know the kind.', fnFails('polymorphic', 'struct A {};\nstruct B : public A {};', 'B b;\nA* p = &b;\nstd::cout << (dynamic_cast<B*>(p) != nullptr);')),
    mc('What is a long chain of "if it is a dog, else if it is a bird" a sign of?', ['A virtual function is missing', 'Good style', 'Too many animals', 'A missing vector'], 0, 'A new class then brings its own answer.'),
    mc('When is `dynamic_cast` fine?', ['For something that really only one kind can do', 'Everywhere, instead of virtual functions', 'Never', 'Only for numbers'], 0, 'Or if the answer depends on two kinds.'),
    mc('What is dangerous about `static_cast<Dog&>(animal)`?', ['It doesn\'t check whether it is a dog', 'It is slow', 'It copies the dog', 'Nothing'], 0, 'A mistake then uses memory that isn\'t yours.'),
    mc('How do you check for a dog if you have a `const Animal*`?', ['dynamic_cast<const Dog*>(p)', 'dynamic_cast<Dog*>(p)', 'p == Dog', 'p.is_dog()'], 0, 'The `const` must stay.'),
    mc('What does each class do in the visitor pattern?', ['It calls the function of the visitor for its own kind', 'It asks for the kind of the visitor', 'It copies the visitor', 'It counts the visits'], 0, 'So a new task is a new visitor, and the classes stay as they are.'),
    mc('Can `dynamic_cast` find out whether an object has another interface?', ['Yes', 'No', 'Only with static_cast', 'Only in main'], 0, 'Even if the first base knows nothing about it.'),
    qShort('What does `dynamic_cast` to a pointer give if the kind doesn\'t fit?', 'nullptr', 'That is why it goes well into an `if`.'),
  ],
})
