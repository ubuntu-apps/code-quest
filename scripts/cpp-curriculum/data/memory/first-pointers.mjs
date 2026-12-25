// Memory and smart pointers: Addresses and pointers. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, example, fails, fnTask, gives, inMain, makeTopic, matches, mc, program, qShort, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'first_pointers',
  title: 'Addresses and pointers',
  paragraphs: [
    'Every variable lies somewhere in memory, and that place has a number: its **address**. A **pointer** is a variable that holds an address. It says where something is.',
    example(cpp`int age = 9;
int* p = &age;
std::cout << *p << "\n";
*p = 10;
std::cout << age << "\n";`),
    '`&age` is "the address of `age`". `int*` is the type "pointer to an `int`". And `*p` is "what `p` points to", which you can read and change.',
    'You know references already. A pointer is similar, but it can do two more things: it can later point to **something else**, and it can point to **nothing**. "Nothing" is written `nullptr`.',
    example(cpp`int a = 1, b = 2;
int* p = &a;
p = &b;
std::cout << *p << "\n";
p = nullptr;
if (p == nullptr) {
    std::cout << "points to nothing\n";
}`),
    '`*p` with `nullptr` is a mistake, since there is nothing there. On many computers, the program simply crashes. CodeQuest stops it and shows you the line. So ask first: `if (p)` means "if `p` points to something".',
    '**Always give a pointer a value** when you make it, `nullptr` if you have nothing yet. Otherwise it holds some leftover number, and points anywhere.',
    'Which one should you take? A reference, whenever you can. A pointer, if there may be nothing, or if it must change its target.',
  ],
  sandboxCode: program(cpp`int red = 3, blue = 8;
int* larger = red > blue ? &red : &blue;
*larger = 0;
std::cout << red << " " << blue << "\n";`),
  sandboxSnippets: [
    snippet('A real address', program(cpp`int n = 5;
int* p = &n;
std::cout << p << " holds " << *p << "\n";`)),
    snippet('Two pointers, one variable', program(cpp`int n = 5;
int* p = &n;
int* q = p;
*q = 77;
std::cout << *p << " " << n << " " << std::boolalpha << (p == q) << "\n";`)),
    snippet('Nothing there', program(cpp`// Shows an error: p points to nothing.
int* p = nullptr;
std::cout << *p << "\n";`)),
  ],
  readMore: CPPREF('language/pointer', 'cppreference: pointers'),
  challenges: [
    inMain('easy', 'Point to it', {
      prompt: 'Make a pointer `p` that points to `lives`, and use it to take one life away. The last line shows the result.',
      starter: cpp`int lives = 3;
// Your pointer here

std::cout << lives << "\n";`,
      answer: cpp`int lives = 3;
int* p = &lives;
*p = *p - 1;

std::cout << lives << "\n";`,
      hint: '`int* p = &lives;`, and then `*p = *p - 1;`.',
      shows: '2',
      again: { swap: [['lives = 3', 'lives = 10']], shows: '9' },
      tests: [['Uses a pointer', matches('int\\s*\\*\\s*p')]],
    }),
    inMain('easy', 'What is missing?', {
      prompt: 'This should show the value 42, but it shows an address. Repair the last line.',
      starter: cpp`int secret = 42;
int* p = &secret;
std::cout << p << "\n";`,
      answer: cpp`int secret = 42;
int* p = &secret;
std::cout << *p << "\n";`,
      hint: 'A star before the pointer leads to the value.',
      shows: '42',
      again: { swap: [['42', '7']], shows: '7' },
    }),
    fnTask('easy', 'Something or nothing', {
      prompt: 'Write `show`, which shows the number a pointer points to, or `nothing` for `nullptr`.',
      write: cpp`void show(const int* p) {
    if (p) {
        std::cout << *p << "\n";
    } else {
        std::cout << "nothing\n";
    }
}`,
      main: cpp`int n = 5;
show(&n);
show(nullptr);`,
      hint: '`const int*` promises only to read. `if (p)` asks whether it points to something.',
      shows: '5\nnothing',
      again: { swap: [['n = 5', 'n = 0']], shows: '0\nnothing' },
    }),
    fnTask('medium', 'The larger one', {
      prompt: 'Write `larger`, which takes two pointers and returns the one that points to the larger number (the first, if both are equal). The caller can then change that very variable.',
      write: cpp`int* larger(int* a, int* b) {
    return *b > *a ? b : a;
}`,
      main: cpp`int x = 3, y = 8;
*larger(&x, &y) = 0;
std::cout << x << " " << y << "\n";`,
      hint: 'Compare `*a` and `*b`, but return `a` or `b`.',
      shows: '3 0',
      again: { swap: [['x = 3', 'x = 9']], shows: '0 8' },
    }),
    fnTask('medium', 'Swap two pointers', {
      prompt: 'Write `swap_targets`, which swaps what two pointers point to, without changing the numbers. The function must change the pointers themselves, so take them by reference: `int*& a`.',
      write: cpp`void swap_targets(int*& a, int*& b) {
    int* old = a;
    a = b;
    b = old;
}`,
      main: cpp`int x = 1, y = 2;
int* p = &x;
int* q = &y;
swap_targets(p, q);
std::cout << *p << " " << *q << " " << x << " " << y << "\n";`,
      hint: 'As with numbers, you need a third variable: `int* old = a;`.',
      shows: '2 1 1 2',
      tests: [after('int m = 5; int* p = &m; int* q = nullptr', 'swap_targets(p, q)', 'p == nullptr && q == &m')],
    }),
    inMain('medium', 'First check, then use', {
      prompt: 'The program should add up what the three pointers point to. One of them is empty, and the program stops there. Repair the loop, so that it leaves out empty pointers.',
      headers: ['vector'],
      starter: cpp`int a = 10, b = 5;
std::vector<int*> all = {&a, nullptr, &b};
int sum = 0;
for (int* p : all) {
    sum += *p;
}
std::cout << sum << "\n";`,
      answer: cpp`int a = 10, b = 5;
std::vector<int*> all = {&a, nullptr, &b};
int sum = 0;
for (int* p : all) {
    if (p) {
        sum += *p;
    }
}
std::cout << sum << "\n";`,
      hint: 'An `if (p)` around the addition.',
      shows: '15',
      again: { swap: [['&a, nullptr, &b', 'nullptr, &b, &b']], shows: '10' },
    }),
    fnTask('hard', 'If you want to know', {
      prompt: 'Write `divide`, which returns the quotient of two whole numbers. If the third argument isn\'t `nullptr`, the remainder is stored there. Whoever doesn\'t need it leaves it out: the default value is `nullptr`.',
      write: cpp`int divide(int a, int b, int* rest = nullptr) {
    if (rest) {
        *rest = a % b;
    }
    return a / b;
}`,
      main: cpp`int r = 0;
std::cout << divide(17, 5, &r);
std::cout << " rest " << r << ", " << divide(9, 2) << "\n";`,
      hint: '`int* rest = nullptr` as the last parameter. Write to `*rest` only if there is something.',
      shows: '3 rest 2, 4',
      calls: [['divide(8, 4)', 2]],
      tests: [after('int r = 9', 'divide(8, 4, &r)', 'r == 0')],
    }),
    fnTask('hard', 'Walk through an array', {
      prompt: 'The elements of a vector lie side by side. If `p` points to one, `p + 1` points to the next. Write `sum_range`, which adds up all numbers from `first` up to, but not including, `last`.',
      headers: ['vector'],
      write: cpp`int sum_range(const int* first, const int* last) {
    int sum = 0;
    for (const int* p = first; p != last; ++p) {
        sum += *p;
    }
    return sum;
}`,
      main: cpp`std::vector<int> v = {4, 8, 15, 16};
std::cout << sum_range(v.data(), v.data() + v.size()) << " ";
std::cout << sum_range(v.data() + 1, v.data() + 3) << "\n";`,
      hint: '`for (const int* p = first; p != last; ++p)`. `v.data()` is the address of the first element.',
      shows: '43 23',
      calls: [['sum_range(nullptr, nullptr)', 0]],
    }),
    fnTask('expert', 'Where is it?', {
      prompt: 'Write `find_in`, which looks for a number from `first` up to, but not including, `last`. Return a pointer to it, or `last` if it isn\'t there. This is exactly how `std::find` works.',
      headers: ['vector'],
      write: cpp`int* find_in(int* first, int* last, int wanted) {
    while (first != last && *first != wanted) {
        ++first;
    }
    return first;
}`,
      main: cpp`std::vector<int> v = {5, 8, 5, 9};
int* end = v.data() + v.size();
int* p = find_in(v.data(), end, 5);
int* q = find_in(p + 1, end, 5);
std::cout << p - v.data() << " " << q - v.data() << " " << std::boolalpha << (find_in(v.data(), end, 7) == end) << "\n";`,
      hint: 'Ask `first != last` before you look at `*first`. The difference of two pointers is the number of steps between them.',
      shows: '0 2 true',
      tests: [after('int a[3] = {1, 2, 3}', '*find_in(a, a + 3, 2) = 20', 'a[1] == 20 && find_in(a, a, 1) == a')],
    }),
    fnTask('expert', 'From both ends', {
      prompt: 'Write `reverse_range`, which turns round the order of the numbers from `first` up to, but not including, `last`. Use two pointers that walk towards each other, and no second array.',
      headers: ['utility', 'vector'],
      write: cpp`void reverse_range(int* first, int* last) {
    while (first < last) {
        --last;
        if (first < last) {
            std::swap(*first, *last);
            ++first;
        }
    }
}`,
      main: cpp`std::vector<int> v = {1, 2, 3, 4, 5};
reverse_range(v.data(), v.data() + v.size());
reverse_range(v.data(), v.data() + 2);
for (int n : v) {
    std::cout << n << " ";
}
std::cout << "\n";`,
      hint: '`last` begins after the end, so take one step back first. Stop when the two meet.',
      shows: '4 5 3 2 1',
      tests: [after('int a[2] = {1, 2}', 'reverse_range(a, a); reverse_range(a, a + 1); reverse_range(a, a + 2)', 'a[0] == 2 && a[1] == 1')],
    }),
  ],
  questions: [
    mc('What does a pointer hold?', ['An address', 'A copy of the value', 'A name', 'The size'], 0, 'The place where something lies.'),
    mc('What is `&age`?', ['The address of age', 'The value of age', 'A copy of age', 'Always true'], 0, 'With `*` you go the other way.'),
    mc('What does this show?\n```\nint n = 4;\nint* p = &n;\n*p = 9;\nstd::cout << n;\n```', ['9', '4', 'An address', 'An error'], 0, 'p points to n, so n changes.', gives('9', 'int n = 4;\nint* p = &n;\n*p = 9;\nstd::cout << n;')),
    mc('What does `nullptr` mean?', ['The pointer points to nothing', 'The number 0 is stored there', 'An error', 'The end of the program'], 0, 'You must not use `*p` then.', fails('pointer', 'int* p = nullptr;\nstd::cout << *p;')),
    mc('What can a pointer do that a reference can\'t?', ['Point to nothing, or later to something else', 'Change the value', 'Save a copy', 'Be handed to a function'], 0, 'Otherwise, take a reference.'),
    mc('What does `if (p)` ask?', ['Whether p points to something', 'Whether the value is 0', 'Whether p is a number', 'Whether p is new'], 0, 'It is short for `p != nullptr`.', gives('yes', 'int n = 0;\nint* p = &n;\nif (p) { std::cout << "yes"; }')),
    mc('p points to an element of a vector. What is `p + 1`?', ['The address of the next element', 'The value plus 1', 'The second vector', 'An error'], 0, 'The elements lie side by side.', gives('2', 'int a[] = {1, 2, 3};\nint* p = a;\nstd::cout << *(p + 1);')),
    mc('What is wrong with `int* p;` followed by `*p = 5;`?', ['p was never given an address', 'Nothing', 'It must be p = 5', 'The star is too much'], 0, 'It would write anywhere. Always give it a value.', fails('uninitialized', 'int* p;\n*p = 5;')),
    qShort('How do you write a pointer that points to nothing?', 'nullptr', '`int* p = nullptr;`'),
  ],
})
