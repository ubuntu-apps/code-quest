// Memory and smart pointers side quest (medium): Folders and files. Lesson, Try-it snippets, challenges and quiz.
import { after, cpp, fnProgram, fnTask, makeProject, mc, snippet } from '../_builders.mjs'

const H = ['algorithm', 'memory', 'sstream', 'string', 'vector']
const ENTRY = cpp`struct Entry {
    std::string name;
    int size = 0;
    bool is_folder = false;
    std::vector<std::unique_ptr<Entry>> children;
};`
const CHILD = cpp`Entry* child(const Entry& folder, const std::string& name) {
    for (const auto& c : folder.children) {
        if (c->name == name) {
            return c.get();
        }
    }
    return nullptr;
}`
const ADDERS = cpp`Entry& add_folder(Entry& folder, const std::string& name) {
    folder.children.push_back(std::make_unique<Entry>(name, 0, true));
    return *folder.children.back();
}

Entry& add_file(Entry& folder, const std::string& name, int size) {
    folder.children.push_back(std::make_unique<Entry>(name, size, false));
    return *folder.children.back();
}`
const TOTAL = cpp`int total(const Entry& e) {
    int sum = e.size;
    for (const auto& c : e.children) {
        sum += total(*c);
    }
    return sum;
}`
const BASE = `${ENTRY}\n\n${ADDERS}`
const SAMPLE = cpp`Entry root = {"root", 0, true, {}};
Entry& photos = add_folder(root, "photos");
add_file(photos, "cat.jpg", 300);
add_file(photos, "dog.jpg", 200);
add_file(root, "notes.txt", 10);`

export default makeProject('medium', {
  id: 'proj_folders',
  title: 'Folders and files',
  paragraphs: [
    'The folders on a computer are a tree: a folder contains files and more folders. Build such a tree, and tools that work with it:',
    '```text\nroot/\n  photos/\n    cat.jpg 300\n    dog.jpg 200\n  notes.txt 10\n```',
    'Every entry has a name. A file has a size, and a folder has children, which it owns by `std::unique_ptr`. If you delete a folder, everything in it goes too.',
    'Almost all functions call themselves: whatever holds for a folder holds for the folders in it.',
  ],
  sandboxCode: fnProgram(`${BASE}\n\n${TOTAL}`, `${SAMPLE}\nstd::cout << total(root) << " " << total(photos) << "\\n";`, H),
  sandboxSnippets: [
    snippet('Everything goes', fnProgram(BASE, `${SAMPLE}\nstd::cout << root.children.size() << "\\n";\nroot.children.erase(root.children.begin());\nstd::cout << root.children.size() << " " << root.children[0]->name << "\\n";`, H)),
  ],
  challenges: [
    fnTask('easy', 'How large?', {
      prompt: 'Write `total`, which returns the size of an entry: for a file its own, for a folder the sum of everything in it, at any depth.',
      headers: H,
      above: BASE,
      write: TOTAL,
      main: `${SAMPLE}\nstd::cout << total(photos) << " " << total(root) << "\\n";`,
      hint: 'Start with `e.size` (0 for a folder), and add `total(*c)` for each child.',
      shows: '500 510',
      calls: [['total(Entry{"x", 7, false, {}})', 7], ['total(Entry{"x", 0, true, {}})', 0]],
    }),
    fnTask('easy', 'Find the child', {
      prompt: 'Write `child`, which returns a pointer to the direct child with a certain name, or `nullptr`.',
      headers: H,
      above: BASE,
      write: CHILD,
      main: `${SAMPLE}\nstd::cout << child(root, "photos")->children.size() << " " << std::boolalpha << (child(root, "cat.jpg") == nullptr) << "\\n";`,
      hint: 'The loop needs `const auto& c`, and `c.get()` is the ordinary pointer.',
      shows: '2 true',
      calls: [['child(Entry{"x", 0, true, {}}, "a") == nullptr', true]],
    }),
    fnTask('medium', 'Draw the tree', {
      prompt: 'Write `draw`, which shows the tree as in the lesson: two more spaces for each level, folders with `/` behind the name, files with their size. The second parameter is the depth, 0 at first.',
      headers: H,
      above: BASE,
      write: cpp`void draw(const Entry& e, int depth = 0) {
    std::cout << std::string(2 * depth, ' ') << e.name;
    if (e.is_folder) {
        std::cout << "/\n";
    } else {
        std::cout << " " << e.size << "\n";
    }
    for (const auto& c : e.children) {
        draw(*c, depth + 1);
    }
}`,
      main: `${SAMPLE}\ndraw(root);`,
      hint: '`std::string(2 * depth, \' \')` is a text of spaces. For every child, call `draw(*c, depth + 1)`.',
      shows: 'root/\n  photos/\n    cat.jpg 300\n    dog.jpg 200\n  notes.txt 10',
      again: { swap: [['"dog.jpg", 200', '"fox.jpg", 1']], shows: 'root/\n  photos/\n    cat.jpg 300\n    fox.jpg 1\n  notes.txt 10' },
    }),
    fnTask('medium', 'Follow the path', {
      prompt: 'Write `find_path`, which finds an entry by a path such as `photos/cat.jpg`, seen from a folder, and returns a pointer to it or `nullptr`. `std::getline(in, part, \'/\')` on a string stream takes the path apart. `child` is ready. An empty path leads to the folder itself.',
      headers: H,
      above: `${BASE}\n\n${CHILD}`,
      write: cpp`const Entry* find_path(const Entry& folder, const std::string& path) {
    const Entry* at = &folder;
    std::istringstream in(path);
    std::string part;
    while (at && std::getline(in, part, '/')) {
        at = child(*at, part);
    }
    return at;
}`,
      main: `${SAMPLE}\nstd::cout << find_path(root, "photos/cat.jpg")->size << " " << std::boolalpha << (find_path(root, "music/a.mp3") == nullptr) << "\\n";`,
      hint: 'Start at `&folder`. For each part, go to the child with that name. As soon as there is none, stop.',
      shows: '300 true',
      tests: [after(SAMPLE.replaceAll('\n', ' ').slice(0, -1), '(void)photos.size', 'find_path(root, "") == &root && find_path(root, "photos") == &photos && find_path(root, "notes.txt/x") == nullptr')],
    }),
    fnTask('hard', 'Clean up', {
      prompt: 'Write `remove_small`, which deletes all files smaller than `limit`, at any depth, and then all folders that are empty. The entry it is called for always stays. It returns how many files were deleted.',
      headers: H,
      above: BASE,
      write: cpp`int remove_small(Entry& folder, int limit) {
    int count = 0;
    for (const auto& c : folder.children) {
        if (c->is_folder) {
            count += remove_small(*c, limit);
        } else if (c->size < limit) {
            count++;
        }
    }
    std::erase_if(folder.children, [limit](const auto& c) {
        return c->is_folder ? c->children.empty() : c->size < limit;
    });
    return count;
}`,
      main: `${SAMPLE}\nadd_file(add_folder(photos, "old"), "tiny.jpg", 1);\nstd::cout << remove_small(root, 250) << " " << root.children.size() << " " << photos.children.size() << "\\n";`,
      hint: 'First let the function work on all folders inside. Then `std::erase_if` can remove the small files and the folders that are empty by now.',
      shows: '3 1 1',
      tests: [after('Entry r = {"r", 0, true, {}}; add_folder(add_folder(r, "a"), "b")', 'remove_small(r, 1)', 'r.children.empty()')],
    }),
    fnTask('expert', 'A tiny command line', {
      prompt: 'Read commands until the input ends. `mkdir docs` makes a folder, and `file a.txt 5` a file in the current folder. If the name is taken, show `exists`. `cd docs` goes into a folder, `cd ..` one back up (at the top, nothing happens), and for anything that isn\'t a folder, show `no such folder`. `size` shows the size of the current folder with everything in it, and `ls` its names in one line, in the order of the alphabet, with `/` behind folders, or `empty`. Keep the way from the top to the current folder in a vector of pointers. The functions from before are ready.',
      headers: H,
      starter: fnProgram(`${BASE}\n\n${CHILD}\n\n${TOTAL}`, '', H),
      answer: fnProgram(`${BASE}\n\n${CHILD}\n\n${TOTAL}`, cpp`Entry root = {"root", 0, true, {}};
std::vector<Entry*> way = {&root};
std::string command, name;
while (std::cin >> command) {
    Entry& here = *way.back();
    if (command == "size") {
        std::cout << total(here) << "\n";
    } else if (command == "ls") {
        std::vector<std::string> names;
        for (const auto& c : here.children) {
            names.push_back(c->is_folder ? c->name + "/" : c->name);
        }
        std::ranges::sort(names);
        std::string line;
        for (const std::string& n : names) {
            line += (line.empty() ? "" : " ") + n;
        }
        std::cout << (line.empty() ? "empty" : line) << "\n";
    } else if (command == "cd") {
        std::cin >> name;
        Entry* next = child(here, name);
        if (name == "..") {
            if (way.size() > 1) {
                way.pop_back();
            }
        } else if (next && next->is_folder) {
            way.push_back(next);
        } else {
            std::cout << "no such folder\n";
        }
    } else {
        int size = 0;
        std::cin >> name;
        if (command == "file") {
            std::cin >> size;
        }
        if (child(here, name)) {
            std::cout << "exists\n";
        } else if (command == "file") {
            add_file(here, name, size);
        } else {
            add_folder(here, name);
        }
    }
}`, H),
      hint: '`std::vector<Entry*> way = {&root};`. The current folder is `*way.back()`, `cd name` is a `push_back`, and `cd ..` a `pop_back`.',
      input: 'mkdir docs file b.txt 5 cd docs file a.txt 7 size mkdir a.txt cd .. ls size cd b.txt\n',
      shows: '7\nexists\nb.txt docs/\n12\nno such folder',
      again: [{ input: 'cd .. ls size cd x\n', shows: 'empty\n0\nno such folder' }, { input: 'mkdir a cd a mkdir b cd b file c 3 cd .. cd .. size ls\n', shows: '3\na/' }],
    }),
  ],
  questions: [
    mc('Why does a folder hold its children by `std::unique_ptr`?', ['It owns them, and they go when it goes', 'So that two folders can share a file', 'To count them', 'Files are too small'], 0, 'One clear owner.'),
    mc('Why does `child` return an ordinary pointer?', ['The caller only looks, and there may be none', 'To give the child away', 'To delete it', 'Because of the name'], 0, 'The folder stays the owner.'),
    mc('What does `total` do for a folder in a folder?', ['It calls itself for it', 'It leaves it out', 'It counts it as 1', 'It opens a loop for each level'], 0, 'So it works for any depth.'),
    mc('Do the pointers in `way` stay right if a folder gets more children?', ['Yes, the entries lie on the heap, and only their owners move', 'No, never', 'Only for files', 'Only at the top'], 0, 'The vector moves the `unique_ptr`s, but not the entries themselves.'),
    mc('Why must `remove_small` first work on the inner folders?', ['Only then you know which of them are empty', 'It is shorter', 'To sort them', 'It doesn\'t matter'], 0, 'From the bottom to the top.'),
    mc('What does deleting a folder from `children` do?', ['Everything in it is given back too', 'Its files move up', 'The memory stays used', 'The tree is sorted anew'], 0, 'The destructors do it.'),
  ],
})
