// Memory and smart pointers: Your own vector. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fails, fnExample, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const H = ['memory', 'utility']
const BASE = cpp`class Numbers {
public:
    void push_back(int n) {
        if (size_ == room_) {
            grow();
        }
        values_[size_] = n;
        size_++;
    }

    int size() const { return size_; }
    int room() const { return room_; }
    int& operator[](int i) { return values_[i]; }
    int operator[](int i) const { return values_[i]; }

private:
    void grow() {
        int room = room_ == 0 ? 4 : room_ * 2;
        auto bigger = std::make_unique<int[]>(room);
        for (int i = 0; i < size_; i++) {
            bigger[i] = values_[i];
        }
        values_ = std::move(bigger);
        room_ = room;
    }

    std::unique_ptr<int[]> values_;
    int size_ = 0;
    int room_ = 0;
};`
/** The class with something more in its public part. */
const plus = (text) => BASE.replace('\nprivate:', `\n${text}\n\nprivate:`)
const COPY = cpp`    Numbers() = default;

    Numbers(const Numbers& other) : values_(std::make_unique<int[]>(other.room_)), size_(other.size_), room_(other.room_) {
        for (int i = 0; i < size_; i++) {
            values_[i] = other.values_[i];
        }
    }`
const more = (difficulty, title, { text, main, headers = H, ...rest }) => fnTask(difficulty, title, {
  headers,
  starter: fnProgram(plus('    // Your code here'), main, headers),
  answer: fnProgram(plus(text), main, headers),
  ...rest,
})

export default makeTopic({
  id: 'own_container',
  title: 'Your own vector',
  paragraphs: [
    'How does a vector grow? You will build one yourself, and see that there is no magic in it.',
    'It has a piece of memory on the heap with some **room**, and it counts how many places are used, the **size**. As long as there is room, `push_back` is quick. When it is full, it gets a piece that is **twice as large**, moves everything over, and gives the old one back.',
    fnExample('', cpp`std::vector<int> v;
std::size_t old = 0;
for (int i = 0; i < 100; i++) {
    v.push_back(i);
    if (v.capacity() != old) {
        old = v.capacity();
        std::cout << old << " ";
    }
}
std::cout << "\n";`, ['vector']),
    'Why twice as large, and not just one more? With one more, every single `push_back` would have to move everything. This way it happens more and more rarely.',
    'Our class keeps its memory in a `std::unique_ptr<int[]>`, so it is given back by itself. That is why it needs **no destructor**. This is called the **rule of zero**: if all members look after themselves, you don\'t have to write anything.',
    'But a `std::unique_ptr` can\'t be copied, so our class can\'t either, until you say what a copy should be: a new piece of memory with the same values. That needs a **copy constructor** and a **copy assignment**. In the challenges, the class `Numbers` grows step by step.',
  ],
  sandboxCode: fnProgram(BASE, cpp`Numbers v;
for (int i = 1; i <= 10; i++) {
    v.push_back(i * i);
    std::cout << v.size() << " of " << v.room() << "\n";
}
v[0] = 100;
std::cout << v[0] << " " << v[9] << "\n";`, H),
  sandboxSnippets: [
    snippet('Get the room in advance', fnProgram('', cpp`std::vector<int> v;
v.reserve(1000);
std::cout << v.size() << " " << (v.capacity() >= 1000 ? "enough room" : "too small") << "\n";`, ['vector'])),
    snippet('Not copied yet', fnProgram(BASE, cpp`// Shows an error: nobody has said what a copy is.
Numbers a;
a.push_back(1);
Numbers b = a;
std::cout << b[0] << "\n";`, H)),
  ],
  readMore: CPPREF('language/rule_of_three', 'cppreference: the rule of three, five and zero'),
  challenges: [
    more('easy', 'The last one', {
      prompt: 'Add two functions to `Numbers`: `empty()`, which tells whether there is nothing in it, and `back()`, which returns the last value (it is only called if there is one). Both don\'t change anything.',
      text: cpp`    bool empty() const { return size_ == 0; }
    int back() const { return values_[size_ - 1]; }`,
      main: cpp`Numbers v;
std::cout << std::boolalpha << v.empty() << " ";
v.push_back(3);
v.push_back(8);
std::cout << v.empty() << " " << v.back() << "\n";`,
      hint: 'The last value has the index `size_ - 1`. `const` stands after the brackets.',
      shows: 'true false 8',
      again: { swap: [['push_back(8)', 'push_back(-1)']], shows: 'true false -1' },
    }),
    more('easy', 'Take one off', {
      prompt: 'Add `pop_back()`, which removes the last value, and `clear()`, which removes all of them. No memory has to be given back for that. For an empty one, `pop_back()` does nothing.',
      text: cpp`    void pop_back() {
        if (size_ > 0) {
            size_--;
        }
    }

    void clear() { size_ = 0; }`,
      main: cpp`Numbers v;
for (int i = 0; i < 5; i++) {
    v.push_back(i);
}
v.pop_back();
std::cout << v.size() << " " << v.room() << " ";
v.clear();
std::cout << v.size() << "\n";`,
      hint: 'Only `size_` changes. The room stays.',
      shows: '4 8 0',
      tests: [after('Numbers v', 'v.pop_back()', 'v.size() == 0')],
    }),
    more('easy', 'Is it in there?', {
      prompt: 'Add `find(n)`, which returns the first index of a value, or -1.',
      text: cpp`    int find(int n) const {
        for (int i = 0; i < size_; i++) {
            if (values_[i] == n) {
                return i;
            }
        }
        return -1;
    }`,
      main: cpp`Numbers v;
v.push_back(5);
v.push_back(9);
std::cout << v.find(9) << " " << v.find(0) << "\n";`,
      hint: 'Only go up to `size_`, not up to `room_`. Behind it are places that aren\'t used.',
      shows: '1 -1',
      again: { swap: [['push_back(9)', 'push_back(0)']], shows: '-1 1' },
    }),
    more('medium', 'With a warning', {
      prompt: 'Add `at(i)`, which returns the value at an index, but throws an error for a wrong one: `throw std::out_of_range("no such index");`. You will learn all about it in quest 9. It needs the header `<stdexcept>`.',
      headers: [...H, 'stdexcept'],
      text: cpp`    int at(int i) const {
        if (i < 0 || i >= size_) {
            throw std::out_of_range("no such index");
        }
        return values_[i];
    }`,
      main: cpp`Numbers v;
v.push_back(5);
std::cout << v.at(0) << "\n";
try {
    std::cout << v.at(1) << "\n";
} catch (const std::out_of_range& e) {
    std::cout << e.what() << "\n";
}`,
      hint: 'Check for both sides: `i < 0 || i >= size_`.',
      shows: '5\nno such index',
    }),
    more('medium', 'Room in advance', {
      prompt: 'Add `reserve(room)`, which makes sure that there is room for at least that many values. If there is enough already, it does nothing. The values and the size stay the same.',
      text: cpp`    void reserve(int room) {
        if (room <= room_) {
            return;
        }
        auto bigger = std::make_unique<int[]>(room);
        for (int i = 0; i < size_; i++) {
            bigger[i] = values_[i];
        }
        values_ = std::move(bigger);
        room_ = room;
    }`,
      main: cpp`Numbers v;
v.push_back(7);
v.reserve(100);
std::cout << v.size() << " " << v.room() << " " << v[0] << " ";
v.reserve(10);
std::cout << v.room() << "\n";`,
      hint: 'Almost the same as `grow`, but with the room that is wanted.',
      shows: '1 100 7 100',
      tests: [after('Numbers v', 'v.reserve(2); v.push_back(1); v.push_back(2); v.push_back(3)', 'v.size() == 3 && v[2] == 3')],
    }),
    more('medium', 'Walk through it', {
      prompt: 'A loop `for (int n : v)` only needs two functions: `begin()`, a pointer to the first value, and `end()`, a pointer behind the last one. Add both, so that they work for reading.',
      text: cpp`    const int* begin() const { return values_.get(); }
    const int* end() const { return values_.get() + size_; }`,
      main: cpp`Numbers v;
v.push_back(4);
v.push_back(8);
v.push_back(15);
int sum = 0;
for (int n : v) {
    sum += n;
}
std::cout << sum << "\n";`,
      hint: '`values_.get()` is the address of the first value. The end is `size_` steps further.',
      shows: '27',
      tests: [after('Numbers v', '(void)v.size()', 'v.begin() == v.end()')],
    }),
    more('hard', 'In the middle', {
      prompt: 'Add `insert(i, n)`, which puts a value in at index `i` and moves all the others one place back, and `erase(i)`, which removes the one at `i` and closes the gap. Both ignore a wrong index. For `insert`, the place behind the last one is allowed.',
      text: cpp`    void insert(int i, int n) {
        if (i < 0 || i > size_) {
            return;
        }
        push_back(n);
        for (int k = size_ - 1; k > i; k--) {
            values_[k] = values_[k - 1];
        }
        values_[i] = n;
    }

    void erase(int i) {
        if (i < 0 || i >= size_) {
            return;
        }
        for (int k = i; k + 1 < size_; k++) {
            values_[k] = values_[k + 1];
        }
        size_--;
    }`,
      main: cpp`Numbers v;
for (int n : {1, 2, 4}) {
    v.push_back(n);
}
v.insert(2, 3);
v.erase(0);
for (int i = 0; i < v.size(); i++) {
    std::cout << v[i] << " ";
}
std::cout << "\n";`,
      hint: 'For `insert`, `push_back(n)` first gets the room. Then move from the back, or you overwrite values. For `erase`, move from the front.',
      shows: '2 3 4',
      tests: [
        after('Numbers v; for (int i = 0; i < 4; i++) { v.push_back(i); }', 'v.insert(0, 9); v.insert(5, 8); v.insert(7, 1); v.insert(-1, 1)', 'v.size() == 6 && v[0] == 9 && v[1] == 0 && v[5] == 8'),
        after('Numbers v; v.push_back(1)', 'v.erase(1); v.erase(-1); v.erase(0); v.erase(0)', 'v.size() == 0'),
      ],
    }),
    more('hard', 'A real copy', {
      prompt: 'Make `Numbers b = a;` possible. Write a copy constructor `Numbers(const Numbers& other)`, which gets its own memory and copies the values. As soon as there is any constructor, the one without arguments is missing, so bring it back with `Numbers() = default;`.',
      text: COPY,
      main: cpp`Numbers a;
a.push_back(1);
a.push_back(2);
Numbers b = a;
b[0] = 99;
b.push_back(3);
std::cout << a[0] << " " << a.size() << " " << b[0] << " " << b.size() << "\n";`,
      hint: 'Set the members in the list after the colon: new memory with `other.room_` places, the size and the room of the other one. Then copy in a loop.',
      shows: '1 2 99 3',
      tests: [after('Numbers a', 'Numbers b = a; b.push_back(5)', 'a.size() == 0 && b[0] == 5')],
    }),
    more('expert', 'Assign it too', {
      prompt: 'Now `b = a;` for a `Numbers` that already exists. The elegant way: `Numbers& operator=(Numbers other)` takes its argument **by value**, so that the copy constructor makes a copy (or a moved one). Then swap your members with those of `other`, which takes the old ones along when it ends. Add a move constructor as well, `Numbers(Numbers&& other) noexcept`, after which the other one is empty. The copy constructor is ready.',
      starter: fnProgram(plus(`${COPY}\n\n    // Your code here`), cpp`Numbers a, b;
a.push_back(1);
b.push_back(7);
b.push_back(8);
b = a;
b.push_back(5);
std::cout << a.size() << " " << b.size() << " ";
Numbers c = std::move(b);
std::cout << b.size() << " " << c[1] << "\n";`, H),
      answer: fnProgram(plus(`${COPY}\n\n${cpp`    Numbers(Numbers&& other) noexcept
        : values_(std::move(other.values_)), size_(std::exchange(other.size_, 0)), room_(std::exchange(other.room_, 0)) {}

    Numbers& operator=(Numbers other) {
        std::swap(values_, other.values_);
        std::swap(size_, other.size_);
        std::swap(room_, other.room_);
        return *this;
    }`}`), cpp`Numbers a, b;
a.push_back(1);
b.push_back(7);
b.push_back(8);
b = a;
b.push_back(5);
std::cout << a.size() << " " << b.size() << " ";
Numbers c = std::move(b);
std::cout << b.size() << " " << c[1] << "\n";`, H),
      text: '',
      main: '',
      hint: '`std::exchange(other.size_, 0)` returns the old value and sets a new one. In the assignment, three `std::swap` and `return *this;` are enough.',
      shows: '1 2 0 5',
      tests: [
        after('Numbers a; a.push_back(4)', 'Numbers& r = a; a = r', 'a.size() == 1 && a[0] == 4'),
        after('Numbers a; a.push_back(4)', 'Numbers b = std::move(a); a.push_back(6)', 'b[0] == 4 && a.size() == 1 && a[0] == 6'),
      ],
    }),
    fnTask('expert', 'A ring', {
      prompt: 'A ring buffer keeps the last few values, in a fixed piece of memory that never grows. When it is full, the newest value takes the place of the oldest. Write a class `Ring` with a constructor for the room (at least 1), with `push(n)`, `size()`, and `get(i)`, where 0 is the **oldest** value that is still there. Only calls with an index that exists are made.',
      headers: ['memory'],
      write: cpp`class Ring {
public:
    explicit Ring(int room) : values_(std::make_unique<int[]>(room)), room_(room) {}

    void push(int n) {
        values_[(start_ + size_) % room_] = n;
        if (size_ < room_) {
            size_++;
        } else {
            start_ = (start_ + 1) % room_;
        }
    }

    int size() const { return size_; }
    int get(int i) const { return values_[(start_ + i) % room_]; }

private:
    std::unique_ptr<int[]> values_;
    int room_;
    int start_ = 0;
    int size_ = 0;
};`,
      main: cpp`Ring r(3);
for (int n : {1, 2, 3, 4, 5}) {
    r.push(n);
}
for (int i = 0; i < r.size(); i++) {
    std::cout << r.get(i) << " ";
}
std::cout << "\n";`,
      hint: 'Remember where the oldest one is (`start_`) and how many there are. With `% room_`, the index goes back to the front after the last place.',
      shows: '3 4 5',
      tests: [after('Ring r(1)', 'r.push(1); r.push(2)', 'r.size() == 1 && r.get(0) == 2'), after('Ring r(4)', 'r.push(7)', 'r.size() == 1 && r.get(0) == 7')],
    }),
  ],
  questions: [
    mc('What does a vector do when its room is full?', ['It gets a larger piece of memory and moves everything over', 'It forgets the first value', 'It stops the program', 'It makes a linked list'], 0, 'And it gives the old piece back.'),
    mc('Why does it grow to twice the room, and not by one?', ['So that it rarely has to move everything', 'Memory comes only in pairs', 'It looks better', 'To waste memory'], 0, 'Otherwise every `push_back` would be slow.'),
    mc('What is the difference between size and capacity?', ['Size is what is in it, capacity what there is room for', 'None', 'Capacity is always smaller', 'Size counts bytes'], 0, '`capacity()` is never smaller than `size()`.'),
    mc('What does the rule of zero say?', ['If all members look after themselves, you need no destructor and no copy functions', 'Every class needs zero members', 'Set all numbers to 0', 'Never write classes'], 0, 'So build on `std::vector`, `std::string` and smart pointers.'),
    mc('Why can\'t the class with a `std::unique_ptr` member be copied by itself?', ['A std::unique_ptr can\'t be copied', 'It is too large', 'It has private members', 'It can be'], 0, 'You must say what a copy is.', fails('deleted', 'auto a = std::make_unique<int[]>(3);\nauto b = a;', ['memory'])),
    mc('What does a good copy constructor of such a class do?', ['It gets its own memory and copies the values', 'It copies the address', 'It empties the other one', 'Nothing'], 0, 'Otherwise both would share the same memory.'),
    mc('What does `for (int n : v)` need from your class?', ['begin() and end()', 'size() and room()', 'operator[]', 'push_back()'], 0, 'Pointers are enough for it.', fnGives('12', 'struct Two { int v[2] = {1, 2}; const int* begin() const { return v; } const int* end() const { return v + 2; } };', 'for (int n : Two{}) { std::cout << n; }')),
    mc('Should you use your own vector in your programs?', ['No, std::vector is tested and can do more', 'Yes, always', 'Only for numbers', 'Only on Mondays'], 0, 'Building one is for understanding.'),
    qShort('Which function of a `std::vector` gets the room in advance? Write only its name.', 'reserve', '`v.reserve(1000);`'),
  ],
})
