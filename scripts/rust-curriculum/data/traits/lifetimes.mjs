// Traits and generics: Types that only borrow. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnProgram, fnTask, isTrue, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'lifetime_types',
  title: 'Types that only borrow',
  paragraphs: [
    'In quest 4, you gave names such as `\'a` to references in functions. A **struct** that keeps a reference needs such a name as well:',
    fnExample(rust`struct Highlight<'a> {
    text: &'a str,
}

impl<'a> Highlight<'a> {
    fn words(&self) -> usize {
        self.text.split_whitespace().count()
    }
}`, rust`let book = String::from("Once upon a time. There was a crab.");
let first = Highlight { text: &book[..17] };
println!("{} {}", first.text, first.words());`),
    'The first line says: "a `Highlight` points to a text that lives for some time `a`". So Rust can make sure that the struct never lives longer than the text. In C, exactly this mistake has led to countless break-ins.',
    'Why would you want that? Because **nothing is copied**. If you go through a file with a million lines, a million small `String` cost time and memory. A `&str` is only a place and a length.',
    'It looks like a type parameter, and it behaves like one. If both are there, the lifetime comes first: `struct Window<\'a, T>`, and `impl<\'a, T> Window<\'a, T>`.',
    `Pay attention to what a method gives back:\n\n${fnExample(rust`struct Line<'a> {
    text: &'a str,
}

impl<'a> Line<'a> {
    fn first(&self) -> &'a str {
        self.text.split(' ').next().unwrap_or("")
    }
}`, rust`let page = String::from("safe and sound");
let word = Line { text: &page }.first();
println!("{word}");`)}`,
    'With `-> &\'a str`, the result belongs to the **page**. So it may go on living when the `Line` is gone already. With `-> &str`, it would belong to the `Line`, and `main` wouldn\'t compile.',
    '**When should a struct borrow, and when should it own?** Borrow if it is only a short view of something: a reader, a window, an iterator. Own the data (`String`, `Vec`) if the thing should be stored or passed around. If the names get complicated, owning is nearly always the better choice.',
  ],
  sandboxCode: fnProgram(rust`struct Contact<'a> {
    name: &'a str,
    phone: &'a str,
}

fn read<'a>(line: &'a str) -> Option<Contact<'a>> {
    let (name, phone) = line.split_once(": ")?;
    Some(Contact { name, phone })
}`, rust`let file = String::from("Ana: 555-0101\nBen: 555-0102");
for line in file.lines() {
    if let Some(contact) = read(line) {
        println!("{} has {}", contact.name, contact.phone);
    }
}`),
  sandboxSnippets: [
    snippet('The name is missing', fnProgram(rust`// Shows an error: how long does the text live?
struct Highlight {
    text: &str,
}`, 'println!("{}", Highlight { text: "hi" }.text);')),
    snippet('The text is gone', fnProgram(rust`// Shows an error: the struct would live longer than its text.
struct Highlight<'a> {
    text: &'a str,
}`, rust`let mark;
{
    let page = String::from("a short life");
    mark = Highlight { text: &page };
}
println!("{}", mark.text);`)),
    snippet('Own it instead', fnProgram(rust`struct Note {
    text: String,
}

fn make() -> Note {
    let page = String::from("a long life");
    Note { text: page[2..].to_string() }
}`, 'println!("{}", make().text);')),
  ],
  readMore: BOOK('ch10-03-lifetime-syntax', 'The Rust Book: Lifetimes'),
  challenges: [
    fnTask('easy', 'Give it a name', {
      prompt: 'This struct doesn\'t compile, because its reference needs a lifetime. Add `\'a` in both places of the struct.',
      starter: fnProgram('struct Song {\n    title: &str,\n    seconds: u32,\n}', 'let list = String::from("Low Tide, Reef");\nlet song = Song { title: &list[..8], seconds: 200 };\nprintln!("{} {}", song.title, song.seconds);'),
      answer: fnProgram('struct Song<\'a> {\n    title: &\'a str,\n    seconds: u32,\n}', 'let list = String::from("Low Tide, Reef");\nlet song = Song { title: &list[..8], seconds: 200 };\nprintln!("{} {}", song.title, song.seconds);'),
      hint: '`struct Song<\'a> { title: &\'a str, … }`',
      shows: 'Low Tide 200',
      again: { swap: [['Low Tide, Reef', 'Big Wave, Reef']], shows: 'Big Wave 200' },
      tests: [['Still a reference', matches("title:\\s*&\\s*'")]],
    }),
    fnTask('easy', 'No name needed', {
      prompt: 'Write `extension(name: &str) -> &str`, which gives the part behind the last point: `photo.png` gives `png`. Without a point, it is an empty text. Is a lifetime necessary here?',
      write: "fn extension(name: &str) -> &str {\n    match name.rsplit_once('.') {\n        Some((_, end)) => end,\n        None => \"\",\n    }\n}",
      main: 'println!("{} {} {:?}", extension("photo.png"), extension("a.tar.gz"), extension("notes"));',
      hint: 'With only one reference going in, no lifetime is needed. `rsplit_once(\'.\')` cuts at the last point.',
      shows: 'png gz ""',
      calls: [['extension(".x")', '"x"'], ['extension("a.")', '""']],
    }),
    fnTask('easy', 'A struct that points', {
      prompt: 'Write the struct `Quote<\'a>` with `text: &\'a str` and `author: &\'a str`, so that `main` works.',
      write: "struct Quote<'a> {\n    text: &'a str,\n    author: &'a str,\n}",
      main: 'let page = String::from("Stay curious - Ferris");\nlet (text, author) = page.split_once(" - ").unwrap();\nlet quote = Quote { text, author };\nprintln!("{} said: {}", quote.author, quote.text);',
      hint: '`struct Quote<\'a> { text: &\'a str, author: &\'a str }`',
      shows: 'Ferris said: Stay curious',
      again: { swap: [['Stay curious - Ferris', 'Hi - Ana']], shows: 'Ana said: Hi' },
      tests: [['Points and doesn\'t own', matches("struct\\s+Quote\\s*<\\s*'")]],
    }),
    fnTask('medium', 'Only the first one counts', {
      prompt: 'Write `after<\'a>(text: &\'a str, sign: &str) -> &\'a str`, which gives everything behind the first `sign`, or the whole text if it isn\'t in it. The result comes only from `text`. So `sign` gets no name, and may live shorter.',
      write: "fn after<'a>(text: &'a str, sign: &str) -> &'a str {\n    match text.split_once(sign) {\n        Some((_, rest)) => rest,\n        None => text,\n    }\n}",
      main: 'let line = String::from("name = crab");\nlet value;\n{\n    let sign = String::from(" = ");\n    value = after(&line, &sign);\n}\nprintln!("{value}");',
      hint: 'If `sign` had the same `\'a`, `main` wouldn\'t compile, because `sign` is gone already.',
      shows: 'crab',
      calls: [['after("a-b-c", "-")', '"b-c"'], ['after("abc", "x")', '"abc"'], ['after("a-", "-")', '""']],
    }),
    fnTask('medium', 'The longest word', {
      prompt: 'Write `longest<\'a>(words: &[&\'a str]) -> Option<&\'a str>`, which gives the longest word of a list (with a tie, the first). The result points to the text, not to the list.',
      write: "fn longest<'a>(words: &[&'a str]) -> Option<&'a str> {\n    let mut best: Option<&'a str> = None;\n    for word in words {\n        if best.is_none_or(|b| word.len() > b.len()) {\n            best = Some(word);\n        }\n    }\n    best\n}",
      main: 'let text = String::from("a crab on the beach");\nlet found;\n{\n    let words: Vec<&str> = text.split(\' \').collect();\n    found = longest(&words);\n}\nprintln!("{found:?}");',
      hint: 'A loop with the best one so far as an `Option<&str>`. The list may be gone afterwards, but the text is still there.',
      shows: 'Some("beach")',
      calls: [['longest(&[])', 'None'], ['longest(&["aa", "bb"])', 'Some("aa")']],
    }),
    fnTask('medium', 'Look without copying', {
      prompt: 'Write `Reader<\'a>` with `new(text: &\'a str) -> Self` and `next_word(&mut self) -> Option<&\'a str>`, which gives one word after the other, without making a `String`.',
      write: "struct Reader<'a> {\n    rest: &'a str,\n}\n\nimpl<'a> Reader<'a> {\n    fn new(text: &'a str) -> Self {\n        Self { rest: text }\n    }\n\n    fn next_word(&mut self) -> Option<&'a str> {\n        let rest = self.rest.trim_start();\n        if rest.is_empty() {\n            return None;\n        }\n        let end = rest.find(' ').unwrap_or(rest.len());\n        self.rest = &rest[end..];\n        Some(&rest[..end])\n    }\n}",
      main: 'let text = String::from("  safe and  sound");\nlet mut reader = Reader::new(&text);\nwhile let Some(word) = reader.next_word() {\n    println!("{word}");\n}',
      hint: 'Keep the rest of the text. `rest.find(\' \')` gives the end of the word. Then cut into word and rest.',
      shows: 'safe\nand\nsound',
      tests: [after('let mut r = Reader::new("a b")', '{ r.next_word(); r.next_word() }', 'r.next_word().is_none()'), ['Makes no String', matches('^(?![\\s\\S]*(to_string|to_owned|String::from\\([^"]))')]],
    }),
    fnTask('hard', 'Take the line apart', {
      prompt: 'Write `Entry<\'a>` with `level: &\'a str`, `place: &\'a str` and `message: &\'a str`, and `parse<\'a>(line: &\'a str) -> Option<Entry<\'a>>` for lines such as `[WARN] engine: too hot: 99`. Then `messages<\'a>(log: &\'a str, level: &str) -> Vec<&\'a str>`, the messages of all lines with this level. Lines that don\'t fit are skipped.',
      write: "#[derive(Debug, PartialEq)]\nstruct Entry<'a> {\n    level: &'a str,\n    place: &'a str,\n    message: &'a str,\n}\n\nfn parse<'a>(line: &'a str) -> Option<Entry<'a>> {\n    let (level, rest) = line.strip_prefix('[')?.split_once(\"] \")?;\n    let (place, message) = rest.split_once(\": \")?;\n    Some(Entry { level, place, message })\n}\n\nfn messages<'a>(log: &'a str, level: &str) -> Vec<&'a str> {\n    let mut result = Vec::new();\n    for line in log.lines() {\n        if let Some(entry) = parse(line) {\n            if entry.level == level {\n                result.push(entry.message);\n            }\n        }\n    }\n    result\n}",
      main: 'let log = String::from("[WARN] engine: too hot: 99\\nnoise\\n[INFO] door: open\\n[WARN] fuel: low");\nprintln!("{:?}", parse("[INFO] door: open"));\nprintln!("{:?}", messages(&log, "WARN"));',
      hint: '`line.strip_prefix(\'[\')?.split_once("] ")?`, and the rest at the first `": "`.',
      shows: 'Some(Entry { level: "INFO", place: "door", message: "open" })\n["too hot: 99", "low"]',
      calls: [['parse("[WARN] engine")', 'None'], ['parse("")', 'None'], ['messages("", "x").len()', 0], ['messages("[A] b: c", &String::from("A"))', 'vec!["c"]']],
    }),
    fnTask('hard', 'A view of a list', {
      prompt: 'Write `Window<\'a, T>` over a `&\'a [T]`, which shows a part: `new(data: &\'a [T], size: usize) -> Self`, `view(&self) -> &\'a [T]`, and `right(&mut self) -> bool` and `left(&mut self) -> bool`, which move it by one place, if there is still room. If the list is shorter than `size`, the window shows everything.',
      write: "struct Window<'a, T> {\n    data: &'a [T],\n    size: usize,\n    start: usize,\n}\n\nimpl<'a, T> Window<'a, T> {\n    fn new(data: &'a [T], size: usize) -> Self {\n        Self { data, size: size.min(data.len()), start: 0 }\n    }\n\n    fn view(&self) -> &'a [T] {\n        &self.data[self.start..self.start + self.size]\n    }\n\n    fn right(&mut self) -> bool {\n        let room = self.start + self.size < self.data.len();\n        if room {\n            self.start += 1;\n        }\n        room\n    }\n\n    fn left(&mut self) -> bool {\n        let room = self.start > 0;\n        if room {\n            self.start -= 1;\n        }\n        room\n    }\n}",
      main: 'let days = ["Mon", "Tue", "Wed", "Thu"];\nlet mut w = Window::new(&days, 2);\nprintln!("{:?} {}", w.view(), w.left());\nwhile w.right() {\n    println!("{:?}", w.view());\n}',
      hint: 'First the lifetime, then the type: `struct Window<\'a, T>`, and `impl<\'a, T> Window<\'a, T>`.',
      shows: '["Mon", "Tue"] false\n["Tue", "Wed"]\n["Wed", "Thu"]',
      calls: [['Window::new(&[1], 5).view()', '&[1]'], ['Window::new(&[1], 5).right()', false], ['Window::<i32>::new(&[], 3).view().len()', 0]],
      tests: [['A view outlives the window', isTrue('{ let d = [1, 2, 3]; let v = { let mut w = Window::new(&d, 2); w.right(); w.view() }; v == [2, 3] }')]],
    }),
    fnTask('expert', 'Pieces without a copy', {
      prompt: 'Write the iterator `Tokens<\'a>` with `new(text: &\'a str) -> Self`, whose `Item` is `&\'a str`. It takes a line of code apart: digits next to each other are one piece, letters next to each other are one piece, and every other character is one of its own. Spaces are skipped. Nothing is copied.',
      write: "struct Tokens<'a> {\n    rest: &'a str,\n}\n\nimpl<'a> Tokens<'a> {\n    fn new(text: &'a str) -> Self {\n        Self { rest: text }\n    }\n}\n\nimpl<'a> Iterator for Tokens<'a> {\n    type Item = &'a str;\n\n    fn next(&mut self) -> Option<&'a str> {\n        let rest = self.rest.trim_start();\n        let first = rest.chars().next()?;\n        let end = if first.is_ascii_digit() {\n            rest.find(|c: char| !c.is_ascii_digit()).unwrap_or(rest.len())\n        } else if first.is_alphabetic() {\n            rest.find(|c: char| !c.is_alphabetic()).unwrap_or(rest.len())\n        } else {\n            first.len_utf8()\n        };\n        let (token, rest) = rest.split_at(end);\n        self.rest = rest;\n        Some(token)\n    }\n}",
      main: 'let line = String::from("size1 = (x+42)*3;");\nlet tokens: Vec<&str> = Tokens::new(&line).collect();\nprintln!("{tokens:?}");',
      hint: 'Look at the first character of the rest. `rest.find(|c: char| !c.is_ascii_digit())` gives the end of a number. `first.len_utf8()` says how many bytes a character has.',
      shows: '["size", "1", "=", "(", "x", "+", "42", ")", "*", "3", ";"]',
      calls: [['Tokens::new("  ").count()', 0], ['Tokens::new("é→1").collect::<Vec<_>>()', 'vec!["é", "→", "1"]'], ['Tokens::new("==").count()', 2]],
    }),
    fnTask('expert', 'The index of a book', {
      prompt: 'Write `Index<\'a>`, which finds words of a text quickly: `new(text: &\'a str) -> Self` goes through it once, and `lines(&self, word: &str) -> &[usize]` gives the numbers of the lines (from 1, each only once) with this word. Capital letters matter, and words are separated by spaces. And `most_common(&self) -> Option<&\'a str>`: the word that is in the most lines, and with a tie, the first in the alphabet. The keys should be `&\'a str`, so no words are copied.',
      headers: ['std::collections::BTreeMap'],
      write: "struct Index<'a> {\n    places: BTreeMap<&'a str, Vec<usize>>,\n}\n\nimpl<'a> Index<'a> {\n    fn new(text: &'a str) -> Self {\n        let mut places: BTreeMap<&'a str, Vec<usize>> = BTreeMap::new();\n        for (i, line) in text.lines().enumerate() {\n            for word in line.split_whitespace() {\n                let list = places.entry(word).or_default();\n                if list.last() != Some(&(i + 1)) {\n                    list.push(i + 1);\n                }\n            }\n        }\n        Self { places }\n    }\n\n    fn lines(&self, word: &str) -> &[usize] {\n        match self.places.get(word) {\n            Some(list) => list,\n            None => &[],\n        }\n    }\n\n    fn most_common(&self) -> Option<&'a str> {\n        let mut best: Option<(&'a str, usize)> = None;\n        for (word, list) in &self.places {\n            if best.is_none_or(|b| list.len() > b.1) {\n                best = Some((word, list.len()));\n            }\n        }\n        best.map(|b| b.0)\n    }\n}",
      main: 'let text = String::from("the crab and the sea\\na big sea\\nthe end");\nlet index = Index::new(&text);\nprintln!("{:?} {:?} {:?}", index.lines("the"), index.lines("sea"), index.lines("fish"));\nprintln!("{:?}", index.most_common());',
      hint: '`places.entry(word).or_default()` gives the list. Only push if the last number isn\'t the same line. For an unknown word, `&[]` is a reference to an empty list, which is always valid.',
      shows: '[1, 3] [1, 2] []\nSome("sea")',
      calls: [['Index::new("").most_common()', 'None'], ['Index::new("b a\\na b").most_common()', 'Some("a")'], ['Index::new("x x\\n\\nx").lines("x")', '&[1, 3]']],
    }),
  ],
  questions: [
    mc('What does a lifetime such as `\'a` do?', ['It describes how long references are valid', 'It makes values live longer', 'It frees memory', 'It measures the time'], 0, 'It changes nothing. It only helps Rust to check.'),
    mc('What does `fn f<\'a>(a: &\'a str, b: &\'a str) -> &\'a str` tell the caller?', ['The result may be used as long as both texts exist', 'Both texts are equally long', 'The result is a copy', 'Both texts are deleted afterwards'], 0, 'It could come from either of them.', fnFails('E0597', 'fn f<\'a>(a: &\'a str, b: &\'a str) -> &\'a str {\n    a\n}', 'let a = String::from("a");\nlet r;\n{\n    let b = String::from("b");\n    r = f(&a, &b);\n}\nprintln!("{r}");')),
    mc('Why would a struct keep a `&str` instead of a `String`?', ['So that nothing is copied', 'So that it lives longer', 'So that the text can be changed', 'It is always better'], 0, 'That matters if there are very many of them, or very long ones.'),
    mc('What does a struct with a field `text: &str` need?', ['A lifetime: struct S<\'a> { text: &\'a str }', 'A clone', 'A Box', 'Nothing'], 0, 'So that it can\'t live longer than the text.', fnFails('E0106', 'struct S {\n    text: &str,\n}', '')),
    mc('A method in `impl<\'a> Line<\'a>` gives back `&\'a str`. How long may the result be used?', ['As long as the text that the Line points to', 'Only as long as the Line', 'For ever', 'Only in the same line of code'], 0, 'With a plain `&str`, it would belong to the `Line`.'),
    mc('The lifetimes in your struct get more and more complicated. What often helps?', ['Let the struct own the data: String instead of &str', 'unsafe', 'More lifetimes', 'Make everything static'], 0, 'A copy is often better than an hour of thinking.'),
    mc('What does Rust prevent with that?', ['A reference to something that is gone already', 'Programs that are too long', 'Texts that are too long', 'Slow loops'], 0, 'In C, such a reference is one of the most dangerous mistakes.'),
    mc('In which order do you write both placeholders?', ['First the lifetime: <\'a, T>', 'First the type, then the lifetime', 'The lifetime at the end of the struct', 'They can\'t stand together'], 0, '`struct Window<\'a, T>`'),
    qShort('How do you write a reference to a `str` with the lifetime `a`?', "&'a str", 'The name stands directly behind the `&`.'),
  ],
})
