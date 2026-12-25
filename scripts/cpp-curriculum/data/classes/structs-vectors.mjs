// Structs and classes: Lists of objects. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, CPPREF, fnExample, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, snippet } from '../_builders.mjs'

const VS = ['string', 'vector']
const AVS = ['algorithm', 'string', 'vector']
const STUDENT = cpp`struct Student {
    std::string name;
    int points = 0;
};`
const ITEM = cpp`struct Item {
    std::string name;
    int count = 0;
    double price = 0;
};`
export default makeTopic({
  id: 'structs_vectors',
  title: 'Lists of objects',
  paragraphs: [
    'In the last quest, names and points stood in two vectors, and you had to keep them in step. With a struct, one vector is enough:',
    fnExample(STUDENT, cpp`std::vector<Student> group = {{"Ana", 71}, {"Ben", 88}};
group.push_back({"Kim", 64});
for (const Student& s : group) {
    std::cout << s.name << ": " << s.points << "\n";
}`, VS),
    '`group[1].name` is the name of the second one. Read it from the left: the list, the place in it, the member.',
    'In the loop, `const Student& s` looks without copying. To change the objects in the list, use `Student& s`.',
    '**Sorting** needs a little help: C++ can\'t know whether you want to sort by name or by points. Tell it which member counts:',
    fnExample(STUDENT, cpp`std::vector<Student> group = {{"Ana", 71}, {"Ben", 88}, {"Kim", 64}};
std::ranges::sort(group, {}, &Student::points);
std::cout << group[0].name << "\n";
std::ranges::sort(group, std::greater{}, &Student::points);
std::cout << group[0].name << "\n";`, ['algorithm', 'functional', 'string', 'vector']),
    '`&Student::points` means "the member `points` of a `Student`". The brackets `{}` before it stand for the usual order, and `std::greater{}` for the opposite one. It needs `<algorithm>` and `<functional>`.',
    'All patterns you know still work: adding up, searching, finding the largest, filtering. You only compare a member instead of the value itself.',
  ],
  sandboxCode: fnProgram(ITEM, cpp`std::vector<Item> basket = {{"tea", 2, 2.5}, {"cake", 1, 3.5}};
double total = 0;
for (const Item& item : basket) {
    total += item.count * item.price;
}
std::cout << "Total: " << total << "\n";`, VS),
  sandboxSnippets: [
    snippet('Bonus for all', fnProgram(STUDENT, cpp`std::vector<Student> group = {{"Ana", 71}, {"Ben", 88}};
for (Student& s : group) {
    s.points += 5;
}
std::cout << group[0].points << " " << group[1].points << "\n";`, VS)),
    snippet('Sort by name', fnProgram(STUDENT, cpp`std::vector<Student> group = {{"Kim", 64}, {"Ana", 71}};
std::ranges::sort(group, {}, &Student::name);
std::cout << group[0].name << "\n";`, AVS)),
    snippet('Sort by what?', fnProgram(`// Shows an error: C++ can't tell which student is "smaller".\n${STUDENT}`, cpp`std::vector<Student> group = {{"Kim", 64}, {"Ana", 71}};
std::sort(group.begin(), group.end());`, AVS)),
  ],
  readMore: CPPREF('algorithm/ranges/sort', 'cppreference: std::ranges::sort'),
  challenges: [
    fnTask('easy', 'The list on the screen', {
      prompt: 'Write `show`, which shows every student on a line of their own: `Ana: 71`.',
      headers: VS,
      above: STUDENT,
      write: cpp`void show(const std::vector<Student>& group) {
    for (const Student& s : group) {
        std::cout << s.name << ": " << s.points << "\n";
    }
}`,
      main: cpp`show({{"Ana", 71}, {"Ben", 88}});`,
      hint: 'The parameter is `const std::vector<Student>& group`, and the loop takes a `const Student& s`.',
      shows: 'Ana: 71\nBen: 88',
      again: { swap: [['{"Ben", 88}', '{"Eva", 5}']], shows: 'Ana: 71\nEva: 5' },
    }),
    fnTask('easy', 'The bill', {
      prompt: 'Write `total`, which returns what all items cost together: count times price.',
      headers: VS,
      above: ITEM,
      write: cpp`double total(const std::vector<Item>& items) {
    double sum = 0;
    for (const Item& item : items) {
        sum += item.count * item.price;
    }
    return sum;
}`,
      main: cpp`std::cout << total({{"tea", 2, 2.5}, {"cake", 1, 3.5}}) << "\n";`,
      hint: 'Add up `item.count * item.price`.',
      shows: '8.5',
      calls: [['total({})', 0], ['total({{"x", 3, 1.5}})', 4.5]],
    }),
    fnTask('easy', 'Points for everybody', {
      prompt: 'Write `add_bonus`, which gives every student of the caller\'s list some more points, but nobody gets above 100.',
      headers: VS,
      above: STUDENT,
      write: cpp`void add_bonus(std::vector<Student>& group, int bonus) {
    for (Student& s : group) {
        s.points += bonus;
        if (s.points > 100) {
            s.points = 100;
        }
    }
}`,
      main: cpp`std::vector<Student> group = {{"Ana", 71}, {"Ben", 98}};
add_bonus(group, 5);
std::cout << group[0].points << " " << group[1].points << "\n";`,
      hint: 'You need `&` twice: `std::vector<Student>& group` and `Student& s`.',
      shows: '76 100',
      tests: [after('std::vector<Student> g = {{"a", 0}}', 'add_bonus(g, 100)', 'g[0].points == 100')],
    }),
    fnTask('medium', 'The best one', {
      prompt: 'Write `best`, which returns the student with the most points, or the first of several equal ones. The list is never empty.',
      headers: VS,
      above: STUDENT,
      write: cpp`Student best(const std::vector<Student>& group) {
    Student top = group[0];
    for (const Student& s : group) {
        if (s.points > top.points) {
            top = s;
        }
    }
    return top;
}`,
      main: cpp`Student s = best({{"Ana", 71}, {"Ben", 88}, {"Kim", 64}});
std::cout << s.name << " with " << s.points << "\n";`,
      hint: 'Start with the first one. The answer is a whole `Student`, so you get name and points.',
      shows: 'Ben with 88',
      calls: [['best({{"A", 5}, {"B", 5}}).name', '"A"'], ['best({{"A", -5}, {"B", -1}}).name', '"B"']],
    }),
    fnTask('medium', 'Who passed?', {
      prompt: 'Write `who_passed`, which returns a vector with the **names** of all students that have at least a certain number of points.',
      headers: VS,
      above: STUDENT,
      write: cpp`std::vector<std::string> who_passed(const std::vector<Student>& group, int limit) {
    std::vector<std::string> names;
    for (const Student& s : group) {
        if (s.points >= limit) {
            names.push_back(s.name);
        }
    }
    return names;
}`,
      main: cpp`for (const std::string& name : who_passed({{"Ana", 71}, {"Ben", 49}, {"Kim", 50}}, 50)) {
    std::cout << name << "\n";
}`,
      hint: 'The answer is a `std::vector<std::string>`. Add `s.name` if the points are enough.',
      shows: 'Ana\nKim',
      calls: [['who_passed({}, 0).empty()', true], ['who_passed({{"a", 1}, {"b", 2}}, 0).size()', 2]],
    }),
    fnTask('medium', 'The high scores', {
      prompt: 'Read names and points until the input ends, and show the list from the most points to the fewest: `1. Ben 88`. Use `std::ranges::sort`.',
      starter: fnProgram(STUDENT, cpp`std::vector<Student> group;
`, ['algorithm', 'functional', 'string', 'vector']),
      answer: fnProgram(STUDENT, cpp`std::vector<Student> group;
Student s;
while (std::cin >> s.name >> s.points) {
    group.push_back(s);
}
std::ranges::sort(group, std::greater{}, &Student::points);
for (std::size_t i = 0; i < group.size(); i++) {
    std::cout << i + 1 << ". " << group[i].name << " " << group[i].points << "\n";
}`, ['algorithm', 'functional', 'string', 'vector']),
      hint: 'Read into one `Student s;` and add it with `push_back(s)`. Then `std::ranges::sort(group, std::greater{}, &Student::points);`.',
      input: 'Ana 71\nBen 88\nKim 64\n',
      shows: '1. Ben 88\n2. Ana 71\n3. Kim 64',
      again: { input: 'X 1\n', shows: '1. X 1' },
    }),
    fnTask('hard', 'Stock keeping', {
      prompt: 'Write `add_stock`, which raises the count of an item in the caller\'s list. If there is no item with that name, it adds a new one at the end, with the price 0.',
      headers: VS,
      above: ITEM,
      write: cpp`void add_stock(std::vector<Item>& items, const std::string& name, int count) {
    for (Item& item : items) {
        if (item.name == name) {
            item.count += count;
            return;
        }
    }
    items.push_back({name, count, 0});
}`,
      main: cpp`std::vector<Item> items = {{"tea", 2, 2.5}};
add_stock(items, "tea", 3);
add_stock(items, "milk", 1);
std::cout << items.size() << " " << items[0].count << " " << items[1].name << "\n";`,
      hint: 'Look for the item with a loop over `Item& item`. When it is found, change it and `return`. After the loop, you know that it is missing.',
      shows: '2 5 milk',
      tests: [after('std::vector<Item> v', 'add_stock(v, "a", 1); add_stock(v, "a", 1)', 'v.size() == 1 && v[0].count == 2')],
    }),
    fnTask('hard', 'Oldest first', {
      prompt: 'Write `by_age`, which takes a list of people by copy and returns it sorted by age, the oldest first. People of the same age are sorted by name. Tip: sort by name first, then use `std::ranges::stable_sort`, which keeps the order of equal ones.',
      headers: ['algorithm', 'functional', 'string', 'vector'],
      above: cpp`struct Person {
    std::string name;
    int age = 0;
};`,
      write: cpp`std::vector<Person> by_age(std::vector<Person> people) {
    std::ranges::sort(people, {}, &Person::name);
    std::ranges::stable_sort(people, std::greater{}, &Person::age);
    return people;
}`,
      main: cpp`for (const Person& p : by_age({{"Zoe", 12}, {"Ben", 40}, {"Ana", 12}})) {
    std::cout << p.name << " " << p.age << "\n";
}`,
      hint: 'Two lines: `std::ranges::sort(people, {}, &Person::name);` and then `std::ranges::stable_sort(people, std::greater{}, &Person::age);`.',
      shows: 'Ben 40\nAna 12\nZoe 12',
      calls: [['by_age({}).empty()', true], ['by_age({{"b", 1}, {"a", 1}, {"c", 2}})[1].name', '"a"']],
    }),
    fnTask('expert', 'A class with subjects', {
      prompt: 'Members can be vectors. Each student has a name and a list of `marks`. Write `average` for one student (0 without marks), and `best_average`, which returns the name of the student with the highest average, or an empty text for an empty list. The first one wins if two are equal.',
      headers: VS,
      above: cpp`struct Student {
    std::string name;
    std::vector<int> marks;
};`,
      write: cpp`double average(const Student& s) {
    if (s.marks.empty()) {
        return 0;
    }
    double sum = 0;
    for (int mark : s.marks) {
        sum += mark;
    }
    return sum / s.marks.size();
}

std::string best_average(const std::vector<Student>& group) {
    std::string name;
    double best = -1;
    for (const Student& s : group) {
        if (average(s) > best) {
            best = average(s);
            name = s.name;
        }
    }
    return name;
}`,
      main: cpp`std::vector<Student> group = {{"Ana", {8, 9}}, {"Ben", {10, 6, 5}}, {"Kim", {}}};
std::cout << average(group[0]) << " " << best_average(group) << "\n";`,
      hint: '`average` loops over `s.marks`. `best_average` compares `average(s)` with the best so far, which begins below 0, so that even an average of 0 can win.',
      shows: '8.5 Ana',
      calls: [['average({"x", {}})', 0], ['best_average({})', '""'], ['best_average({{"x", {}}})', '"x"'], ['best_average({{"a", {5}}, {"b", {5, 5}}})', '"a"']],
    }),
    fnTask('expert', 'The busiest hour', {
      prompt: 'Visitors come and go: each `Visit` has a `from` and a `to` hour (from 0 to 24, `to` is no longer there). Write `busiest_hour`, which returns the first hour with the most visitors. Without visits, it is 0.',
      headers: ['vector'],
      above: cpp`struct Visit {
    int from = 0;
    int to = 0;
};`,
      write: cpp`int busiest_hour(const std::vector<Visit>& visits) {
    std::vector<int> count(24, 0);
    for (const Visit& v : visits) {
        for (int hour = v.from; hour < v.to; hour++) {
            count[hour]++;
        }
    }
    int best = 0;
    for (int hour = 1; hour < 24; hour++) {
        if (count[hour] > count[best]) {
            best = hour;
        }
    }
    return best;
}`,
      main: cpp`std::cout << busiest_hour({{9, 12}, {11, 15}, {14, 16}, {11, 12}}) << "\n";`,
      hint: 'Make a vector with 24 counts. Every visit raises the count of each of its hours. Then look for the largest count.',
      shows: '11',
      calls: [['busiest_hour({})', 0], ['busiest_hour({{23, 24}})', 23], ['busiest_hour({{5, 7}, {6, 8}})', 6], ['busiest_hour({{0, 24}})', 0]],
    }),
  ],
  questions: [
    mc('What is better about one `std::vector<Student>` than two vectors?', ['Names and points can\'t get out of step', 'It has fewer students', 'It is always sorted', 'Nothing'], 0, 'What belongs together moves together.'),
    mc('What is `group[2].name`?', ['The name of the third student', 'The second letter of the name', 'The third name of a student', 'A mistake'], 0, 'The list, the place, the member.', fnGives('c', 'struct S { std::string name; };', 'std::vector<S> group = {{"a"}, {"b"}, {"c"}}; std::cout << group[2].name;', VS)),
    mc('How do you add a student?', ['group.push_back({"Kim", 64});', 'group.push_back("Kim", 64);', 'group.name = "Kim";', 'group + Kim;'], 0, 'In curly brackets, all members of one object.'),
    mc('Which loop changes the students in the list?', ['for (Student& s : group)', 'for (Student s : group)', 'for (const Student& s : group)', 'for (int s : group)'], 0, 'Without `&` you would change copies.'),
    mc('What does `&Student::points` say in `std::ranges::sort`?', ['Which member to sort by', 'How many points there are', 'Where the list begins', 'The largest value'], 0, 'C++ can\'t guess it.'),
    mc('What does `std::greater{}` change?', ['The largest comes first', 'Only large values are sorted', 'It sorts twice', 'Nothing'], 0, 'The usual order goes from small to large.', fnGives('9', 'struct P { int x = 0; };', 'std::vector<P> v = {{3}, {9}, {5}}; std::ranges::sort(v, std::greater{}, &P::x); std::cout << v[0].x;', ['algorithm', 'functional', 'vector'])),
    mc('What does `best(group).name` do if `best` returns a `Student`?', ['It takes the name from the answer', 'It is a mistake', 'It changes the name', 'It calls two functions'], 0, 'The answer is an object, so it has members.'),
    mc('Why does `best` start with `group[0]`?', ['So that it works with negative points too', 'It is the best one', 'To save time', 'Because lists start at 1'], 0, 'The same trick as with plain numbers.'),
    qShort('What do you write for the points of the first student in `group`?', 'group[0].points', 'The first place is 0.'),
  ],
})
