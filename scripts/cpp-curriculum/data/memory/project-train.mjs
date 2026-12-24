// Memory and smart pointers side quest (easy): A train. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnGives, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const H = ['memory', 'string', 'utility']
const WAGON = cpp`struct Wagon {
    std::string load;
    std::unique_ptr<Wagon> next;
};`
const TEXT = cpp`std::string picture(const Wagon* first) {
    std::string text = "<engine>";
    for (const Wagon* w = first; w; w = w->next.get()) {
        text += "-[" + w->load + "]";
    }
    return text;
}`
const ATTACH = cpp`void attach(std::unique_ptr<Wagon>& first, const std::string& load) {
    std::unique_ptr<Wagon>* at = &first;
    while (*at) {
        at = &(*at)->next;
    }
    *at = std::make_unique<Wagon>(load);
}`
const TWO = `${WAGON}\n\n${TEXT}`
const THREE = `${TWO}\n\n${ATTACH}`

export default makeProject('easy', {
  id: 'proj_train',
  title: 'A train',
  paragraphs: [
    'A train is a linked list you can see. The engine pulls the first wagon, and every wagon pulls the next:',
    '```text\n<engine>-[coal]-[wood]-[milk]\n```',
    'Each wagon owns the one behind it by a `std::unique_ptr`. If you uncouple a wagon, everything behind it comes along. This is `std::move` that you can touch.',
    'Build a train that can be put together, taken apart, and searched.',
  ],
  sandboxCode: fnProgram(TWO, cpp`auto first = std::make_unique<Wagon>("coal");
first->next = std::make_unique<Wagon>("wood");
std::cout << picture(first.get()) << "\n";`, H),
  sandboxSnippets: [
    snippet('Uncoupled', fnProgram(THREE, cpp`std::unique_ptr<Wagon> train;
for (std::string load : {"coal", "wood", "milk"}) {
    attach(train, load);
}
auto rest = std::move(train->next);
std::cout << picture(train.get()) << "\n" << picture(rest.get()) << "\n";`, H)),
  ],
  challenges: [
    fnTask('easy', 'A picture', {
      prompt: 'Write `picture`, which returns the train as a text: `<engine>-[coal]-[wood]`. Without wagons it is just `<engine>`.',
      headers: H,
      above: WAGON,
      write: TEXT,
      main: cpp`auto first = std::make_unique<Wagon>("coal");
first->next = std::make_unique<Wagon>("wood");
std::cout << picture(first.get()) << "\n";`,
      hint: 'Walk along with `const Wagon* w`, and add `"-[" + w->load + "]"` for each one.',
      shows: '<engine>-[coal]-[wood]',
      calls: [['picture(nullptr)', '"<engine>"']],
    }),
    fnTask('easy', 'How many carry this?', {
      prompt: 'Write `count_load`, which returns how many wagons carry a certain load.',
      headers: H,
      above: WAGON,
      write: cpp`int count_load(const Wagon* first, const std::string& load) {
    int count = 0;
    for (const Wagon* w = first; w; w = w->next.get()) {
        if (w->load == load) {
            count++;
        }
    }
    return count;
}`,
      main: cpp`auto t = std::make_unique<Wagon>("milk");
t->next = std::make_unique<Wagon>("wood");
t->next->next = std::make_unique<Wagon>("milk");
std::cout << count_load(t.get(), "milk") << "\n";`,
      hint: 'The same walk, with an `if`.',
      shows: '2',
      calls: [['count_load(nullptr, "x")', 0]],
    }),
    fnTask('medium', 'One more wagon', {
      prompt: 'Write `attach`, which couples a new wagon to the end of the train, even if there isn\'t any wagon yet. `picture` is ready.',
      headers: H,
      above: TWO,
      write: ATTACH,
      main: cpp`std::unique_ptr<Wagon> train;
attach(train, "coal");
attach(train, "wood");
attach(train, "milk");
std::cout << picture(train.get()) << "\n";`,
      hint: 'If `first` is empty, it becomes the new wagon. Otherwise go to the last one, whose `next` is empty.',
      shows: '<engine>-[coal]-[wood]-[milk]',
      again: { swap: [['"wood"', '"sand"']], shows: '<engine>-[coal]-[sand]-[milk]' },
    }),
    fnTask('medium', 'Uncouple', {
      prompt: 'Write `uncouple`, which leaves `n` wagons on the train and returns the rest as a train of its own. If there are no more than `n`, the answer is empty.',
      headers: H,
      above: THREE,
      write: cpp`std::unique_ptr<Wagon> uncouple(std::unique_ptr<Wagon>& first, int n) {
    std::unique_ptr<Wagon>* at = &first;
    for (int i = 0; i < n && *at; i++) {
        at = &(*at)->next;
    }
    return std::move(*at);
}`,
      main: cpp`std::unique_ptr<Wagon> train;
for (std::string load : {"a", "b", "c", "d"}) {
    attach(train, load);
}
auto rest = uncouple(train, 1);
std::cout << picture(train.get()) << " " << picture(rest.get()) << "\n";`,
      hint: 'Walk `n` steps with a pointer to the owner, `std::unique_ptr<Wagon>* at = &first;`. What `*at` owns is the rest: `return std::move(*at);`.',
      shows: '<engine>-[a] <engine>-[b]-[c]-[d]',
      tests: [
        after('std::unique_ptr<Wagon> t; attach(t, "a")', 'auto r = uncouple(t, 0)', '!t && r->load == "a"'),
        after('std::unique_ptr<Wagon> t; attach(t, "a")', 'auto r = uncouple(t, 5)', 't && !r'),
      ],
    }),
    fnTask('hard', 'Unload the milk', {
      prompt: 'Write `sort_out`, which takes all wagons with a certain load out of the train and returns them as a train of their own. The order stays the same, and no new wagons are made.',
      headers: H,
      above: THREE,
      write: cpp`std::unique_ptr<Wagon> sort_out(std::unique_ptr<Wagon>& first, const std::string& load) {
    std::unique_ptr<Wagon> taken;
    std::unique_ptr<Wagon>* end = &taken;
    std::unique_ptr<Wagon>* at = &first;
    while (*at) {
        if ((*at)->load != load) {
            at = &(*at)->next;
            continue;
        }
        auto wagon = std::move(*at);
        *at = std::move(wagon->next);
        *end = std::move(wagon);
        end = &(*end)->next;
    }
    return taken;
}`,
      main: cpp`std::unique_ptr<Wagon> train;
for (std::string load : {"milk", "wood", "milk", "milk", "coal"}) {
    attach(train, load);
}
auto milk = sort_out(train, "milk");
std::cout << picture(train.get()) << "\n" << picture(milk.get()) << "\n";`,
      hint: 'If a wagon fits: take it out, close the gap with what is behind it, and hang it at the end of the other train. Remember that end with a second pointer.',
      shows: '<engine>-[wood]-[coal]\n<engine>-[milk]-[milk]-[milk]',
      tests: [after('std::unique_ptr<Wagon> t; attach(t, "a"); const Wagon* a = t.get()', 'auto r = sort_out(t, "a")', '!t && r.get() == a && !sort_out(r, "b")')],
    }),
    fnTask('expert', 'The shunting yard', {
      prompt: 'Read commands until the input ends. `add coal` couples a wagon to the end. `front coal` puts one right behind the engine. `cut 2` leaves two wagons and throws the rest away. `turn` turns the order of the wagons round. `show` shows the train. The functions from before are ready, `uncouple` isn\'t.',
      headers: H,
      starter: fnProgram(THREE, '', H),
      answer: fnProgram(THREE, cpp`std::unique_ptr<Wagon> train;
std::string command, load;
while (std::cin >> command) {
    if (command == "add") {
        std::cin >> load;
        attach(train, load);
    } else if (command == "front") {
        std::cin >> load;
        train = std::make_unique<Wagon>(load, std::move(train));
    } else if (command == "cut") {
        int n = 0;
        std::cin >> n;
        std::unique_ptr<Wagon>* at = &train;
        for (int i = 0; i < n && *at; i++) {
            at = &(*at)->next;
        }
        at->reset();
    } else if (command == "turn") {
        std::unique_ptr<Wagon> done;
        while (train) {
            auto rest = std::move(train->next);
            train->next = std::move(done);
            done = std::move(train);
            train = std::move(rest);
        }
        train = std::move(done);
    } else {
        std::cout << picture(train.get()) << "\n";
    }
}`, H),
      hint: '`front`: a new wagon that takes over the old first one. `cut`: walk to the owner of the first wagon that goes, and `reset()` it. `turn`: move the wagons one by one to the front of a second train.',
      input: 'add coal add wood add milk show turn show cut 1 front sand show\n',
      shows: '<engine>-[coal]-[wood]-[milk]\n<engine>-[milk]-[wood]-[coal]\n<engine>-[sand]-[milk]',
      again: [{ input: 'turn cut 3 show add a cut 0 show\n', shows: '<engine>\n<engine>' }, { input: 'add a add b cut 5 show\n', shows: '<engine>-[a]-[b]' }],
    }),
  ],
  questions: [
    mc('Who owns the third wagon?', ['The second wagon', 'The engine', 'The main function directly', 'Nobody'], 0, 'By its member `next`.'),
    mc('What happens to the wagons behind one that is thrown away?', ['They go too, since each one owns the next', 'They stay', 'They move up', 'The memory is never given back'], 0, 'Unless you move them away first.'),
    mc('What is `*at` with `std::unique_ptr<Wagon>* at`?', ['The owner of a wagon, which you can change', 'A copy of a wagon', 'The load', 'The number of the wagon'], 0, 'So you can take out a wagon without a special case for the first.'),
    mc('How do you put a wagon right behind the engine?', ['The new wagon takes over the old first one', 'You move all loads one place back', 'You sort the train', 'It isn\'t possible'], 0, 'One step, however long the train is.'),
    mc('What does this show?\n```\nauto t = std::make_unique<Wagon>("a");\nauto r = std::move(t);\nstd::cout << (t ? "yes" : "no");\n```', ['no', 'yes', 'a', 'An error'], 0, 'r owns the wagon now.', fnGives('no', WAGON, 'auto t = std::make_unique<Wagon>("a");\nauto r = std::move(t);\nstd::cout << (t ? "yes" : "no");', H)),
    mc('How do you find the end of the train?', ['The wagon whose next is empty', 'The wagon with the longest name', 'By counting to 10', 'By the engine'], 0, 'You must walk there.'),
  ],
})
