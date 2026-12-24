// Memory and smart pointers side quest (hard): A memory for answers. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const H = ['functional', 'list', 'map', 'optional', 'string', 'utility', 'vector']
const CACHE = cpp`class Cache {
public:
    explicit Cache(std::size_t room) : room_(room) {}

    std::optional<int> get(const std::string& key) {
        auto it = places_.find(key);
        if (it == places_.end()) {
            return std::nullopt;
        }
        entries_.splice(entries_.begin(), entries_, it->second);
        return it->second->second;
    }

    void put(const std::string& key, int value) {
        if (get(key)) {
            entries_.front().second = value;
            return;
        }
        if (entries_.size() == room_) {
            places_.erase(entries_.back().first);
            entries_.pop_back();
        }
        entries_.push_front({key, value});
        places_[key] = entries_.begin();
    }

    std::string keys() const {
        std::string text;
        for (const auto& [key, value] : entries_) {
            text += key + " ";
        }
        return text;
    }

private:
    std::size_t room_;
    std::list<std::pair<std::string, int>> entries_;
    std::map<std::string, std::list<std::pair<std::string, int>>::iterator> places_;
};`

export default makeProject('hard', {
  id: 'proj_cache',
  title: 'A memory for answers',
  paragraphs: [
    'Some answers take long to work out, or to fetch. So programs remember them: your browser keeps pictures, and a map app keeps the streets around you. Such a store is called a **cache**.',
    'But it must not grow for ever. When it is full, something has to go. A good rule: throw away what has **not been used for the longest time**.',
    '```text\nroom for 3:  use A, B, C      ->  C B A\n             use A again      ->  A C B\n             use D            ->  D A C   (B is gone)\n```',
    'You need two things at the same time: a quick way to find an entry, and an order by the last use. So you take **two containers**. A `std::list` holds the entries, the latest at the front. A `std::map` remembers for each key **where** in the list its entry is.',
    'That works because the entries of a `std::list` never move: a place (an iterator) stays right, even if others come and go. `entries.splice(entries.begin(), entries, it)` hangs the entry at `it` to the front, without copying anything.',
  ],
  sandboxCode: fnProgram('', cpp`std::list<std::string> l = {"C", "B", "A"};
auto a = l.end();
--a;
std::cout << *a << "\n";
l.splice(l.begin(), l, a);
l.push_front("D");
for (const std::string& s : l) {
    std::cout << s << " ";
}
std::cout << "\n" << *a << "\n";`, ['list', 'string']),
  sandboxSnippets: [
    snippet('Remember what was calculated', fnProgram(cpp`long long ways(int n, std::map<int, long long>& known) {
    if (n < 2) {
        return 1;
    }
    if (known.contains(n)) {
        return known[n];
    }
    long long result = ways(n - 1, known) + ways(n - 2, known);
    known[n] = result;
    return result;
}`, cpp`std::map<int, long long> known;
std::cout << ways(80, known) << "\n";`, ['map'])),
  ],
  challenges: [
    fnTask('easy', 'Only once', {
      prompt: 'Write a class `Squares` with `get(n)`, which returns the square of a number. It asks the slow function `slow_square` only the first time, and after that it takes the answer from a map.',
      headers: ['map'],
      above: cpp`int calls = 0;

int slow_square(int n) {
    calls++;
    return n * n;
}`,
      write: cpp`class Squares {
public:
    int get(int n) {
        if (!known_.contains(n)) {
            known_[n] = slow_square(n);
        }
        return known_.at(n);
    }

private:
    std::map<int, int> known_;
};`,
      main: cpp`Squares s;
int a = s.get(9), b = s.get(9), c = s.get(4);
std::cout << a << " " << b << " " << c << ", " << calls << " calls\n";`,
      hint: 'If the number isn\'t in the map yet, calculate and store it. Then return it from the map.',
      shows: '81 81 16, 2 calls',
      tests: [after('Squares s; calls = 0', 's.get(0); s.get(0)', 'calls == 1 && s.get(0) == 0')],
    }),
    fnTask('easy', 'To the front', {
      prompt: 'Write `touch`, which moves an entry of a `std::list` to the front, if it is there. `std::find(list.begin(), list.end(), key)` finds its place, and `splice` moves it.',
      headers: ['algorithm', 'list', 'string'],
      write: cpp`void touch(std::list<std::string>& list, const std::string& key) {
    auto it = std::find(list.begin(), list.end(), key);
    if (it != list.end()) {
        list.splice(list.begin(), list, it);
    }
}`,
      main: cpp`std::list<std::string> l = {"C", "B", "A"};
touch(l, "A");
touch(l, "X");
for (const std::string& s : l) {
    std::cout << s << " ";
}
std::cout << "\n";`,
      hint: 'Only if `it != list.end()`: `list.splice(list.begin(), list, it);`.',
      shows: 'A C B',
      again: { swap: [['touch(l, "A")', 'touch(l, "C")']], shows: 'C B A' },
    }),
    fnTask('medium', 'With an end to it', {
      prompt: 'Write `use`, which returns whether a key is in the list, and moves it to the front if so. If not, it goes in at the front, and if there are then more than `room` entries, the last one goes.',
      headers: ['algorithm', 'list', 'string'],
      write: cpp`bool use(std::list<std::string>& list, const std::string& key, std::size_t room) {
    auto it = std::find(list.begin(), list.end(), key);
    if (it != list.end()) {
        list.splice(list.begin(), list, it);
        return true;
    }
    list.push_front(key);
    if (list.size() > room) {
        list.pop_back();
    }
    return false;
}`,
      main: cpp`std::list<std::string> l;
int hits = 0;
for (std::string key : {"A", "B", "C", "A", "D", "B"}) {
    if (use(l, key, 3)) {
        hits++;
    }
}
std::cout << hits << ":";
for (const std::string& s : l) {
    std::cout << " " << s;
}
std::cout << "\n";`,
      hint: 'Found: `splice` and `true`. Not found: `push_front`, perhaps `pop_back`, and `false`.',
      shows: '1: B D A',
      tests: [after('std::list<std::string> l', 'use(l, "a", 1); use(l, "b", 1)', 'l.size() == 1 && l.front() == "b" && use(l, "b", 1)')],
    }),
    fnTask('medium', 'Where is it?', {
      prompt: 'Write `index_list`, which returns a map from every text in a list to its place (iterator) in the list. Then nobody has to search any more. The texts are all different.',
      headers: ['list', 'map', 'string'],
      above: 'using Place = std::list<std::string>::iterator;',
      write: cpp`std::map<std::string, Place> index_list(std::list<std::string>& list) {
    std::map<std::string, Place> places;
    for (auto it = list.begin(); it != list.end(); ++it) {
        places[*it] = it;
    }
    return places;
}`,
      main: cpp`std::list<std::string> l = {"C", "B", "A"};
auto places = index_list(l);
l.erase(places.at("B"));
l.push_front("Z");
for (const std::string& s : l) {
    std::cout << s << " ";
}
std::cout << "| " << *places.at("A") << "\n";`,
      hint: 'You need the iterator itself, so write the long loop: `for (auto it = list.begin(); it != list.end(); ++it)`.',
      shows: 'Z C A | A',
      tests: [after('std::list<std::string> l', 'index_list(l)', 'index_list(l).empty()')],
    }),
    fnTask('hard', 'The cache', {
      prompt: 'Now put it together. Write a class `Cache` with a constructor for the room (at least 1), with `get(key)`, which returns the value as a `std::optional<int>` and makes the entry the latest, with `put(key, value)`, which stores or changes an entry, makes it the latest, and throws out the oldest if there is no room, and with `keys()`, which returns all keys from the latest to the oldest, with a space after each.',
      headers: H,
      write: CACHE,
      main: cpp`Cache c(2);
c.put("a", 1);
c.put("b", 2);
c.get("a");
c.put("c", 3);
std::cout << c.keys() << "| " << c.get("a").value_or(0) << " " << c.get("b").value_or(0) << "\n";`,
      hint: 'Members: `std::list<std::pair<std::string, int>> entries_` and a map from the key to the iterator. If the last entry goes, its key must also leave the map, and before the entry does.',
      shows: 'c a | 1 0',
      tests: [
        after('Cache c(2)', 'c.put("a", 1); c.put("b", 2); c.put("a", 9); c.put("c", 3)', 'c.get("a") == 9 && !c.get("b") && c.get("c") == 3'),
        after('Cache c(1)', 'c.put("a", 1); c.put("b", 2)', 'c.keys() == "b " && !c.get("a")'),
      ],
    }),
    fnTask('expert', 'Any function, with a memory', {
      prompt: 'Write `remember`, which takes a function `f` (from `const std::string&` to `int`) and a room, and returns a new function that gives the same answers, but asks `f` only if the answer isn\'t in its cache. `Cache` is ready. The function that you return must keep the cache alive: let a lambda capture a `std::shared_ptr<Cache>`.',
      headers: [...H, 'memory'],
      above: `${CACHE}\n\nusing Function = std::function<int(const std::string&)>;`,
      write: cpp`Function remember(const Function& f, std::size_t room) {
    auto cache = std::make_shared<Cache>(room);
    return [f, cache](const std::string& key) {
        if (auto known = cache->get(key)) {
            return *known;
        }
        int value = f(key);
        cache->put(key, value);
        return value;
    };
}`,
      main: cpp`int calls = 0;
Function length = remember([&calls](const std::string& s) {
    calls++;
    return static_cast<int>(s.size());
}, 2);
std::cout << length("tea") << length("tea") << length("milk") << length("tea") << " " << calls << " ";
length("coffee");
length("milk");
std::cout << calls << "\n";`,
      hint: '`auto cache = std::make_shared<Cache>(room);`, and then a lambda with `[f, cache]`. It asks the cache first, and otherwise calls `f` and stores the answer.',
      shows: '3343 2 4',
      tests: [after('int n = 0; Function a = remember([&n](const std::string&) { return ++n; }, 1)', 'Function b = a; a("x"); b("x")', 'n == 1 && a("x") == 1')],
    }),
  ],
  questions: [
    mc('What is a cache?', ['A store for answers that you may need again', 'A faster computer', 'A kind of loop', 'A list of errors'], 0, 'It saves work, but costs memory.'),
    mc('Which entry goes when this cache is full?', ['The one that hasn\'t been used for the longest time', 'The latest', 'A random one', 'The largest'], 0, 'What was used lately is likely to be needed again.'),
    mc('Why two containers?', ['The map finds quickly, and the list keeps the order of use', 'One is a copy for safety', 'A list can\'t hold texts', 'One is enough'], 0, 'Together they can do both.'),
    mc('Why does a `std::list` fit here, and a `std::vector` not?', ['Places in a list stay right when others come and go', 'A list is smaller', 'A vector can\'t hold pairs', 'A list sorts itself'], 0, 'In a vector, the elements move.', fnGives('A', '', 'std::list<std::string> l = {"B", "A"};\nauto it = std::next(l.begin());\nl.push_front("C");\nl.erase(std::next(l.begin()));\nstd::cout << *it;', ['iterator', 'list', 'string'])),
    mc('What does `splice` do here?', ['It hangs an entry to the front without copying it', 'It deletes the entry', 'It cuts a text', 'It sorts the list'], 0, 'Only the links change.'),
    mc('What must happen when an entry is thrown out?', ['It must leave the list and the map', 'It must leave the list only', 'It must leave the map only', 'Nothing'], 0, 'Otherwise the map would hold a place that no longer exists.'),
  ],
})
