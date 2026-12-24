// Collections: Stacks and queues. Lesson, Try-it snippets, challenges and quiz.
import { after, exampleWith, fnTask, gives, inMain, makeTopic, mc, program, programWith, qShort, rust, snippet, STD, uses } from '../_builders.mjs'

export default makeTopic({
  id: 'stacks_queues',
  title: 'Stacks and queues',
  paragraphs: [
    'Two simple rules for taking things out make a big difference:',
    '- A **stack** is like a pile of plates: what came last goes first. The "undo" of your editor works like this.\n- A **queue** is like the line at the bakery: who came first goes first.',
    `A \`Vec\` is a perfect stack, with \`push\` and \`pop\`. As a queue, it is slow, because with \`remove(0)\` all others must move forward. For that, there is **VecDeque**, which is quick at both ends:\n\n${exampleWith(['std::collections::VecDeque'], rust`let mut line = VecDeque::new();
line.push_back("Ana");
line.push_back("Ben");
line.push_front("Mia, with a baby");
while let Some(name) = line.pop_front() {
    println!("Next: {name}");
}`)}`,
    'The name means "double-ended queue". `push_back` and `pop_front` make a queue, and `len()`, `is_empty()`, `line[0]` and loops work as you know them.',
    `And if the **most important** one should come first? That is a **BinaryHeap**. \`pop\` always gives the largest value, no matter when it came:\n\n${exampleWith(['std::collections::BinaryHeap'], rust`let mut tasks = BinaryHeap::new();
tasks.push((2, "water the plants"));
tasks.push((9, "put out the fire"));
tasks.push((5, "eat"));
while let Some((_, task)) = tasks.pop() {
    println!("{task}");
}`)}`,
    'Tuples are compared by their first value, so it says how important something is. For "smallest first", wrap it in `std::cmp::Reverse`.',
  ],
  sandboxCode: program(rust`let mut pages = vec!["start"];
pages.push("news");
pages.push("crabs");
println!("now on {}", pages[pages.len() - 1]);
pages.pop();
println!("back to {}", pages[pages.len() - 1]);`),
  sandboxSnippets: [
    snippet('Only the last five', programWith(['std::collections::VecDeque'], rust`let mut last = VecDeque::new();
for n in 1..=8 {
    last.push_back(n);
    if last.len() > 5 {
        last.pop_front();
    }
}
println!("{last:?}");`)),
    snippet('Smallest first', programWith(['std::collections::BinaryHeap', 'std::cmp::Reverse'], rust`let mut heap = BinaryHeap::new();
for n in [5, 1, 4] {
    heap.push(Reverse(n));
}
while let Some(Reverse(n)) = heap.pop() {
    print!("{n} ");
}
println!();`)),
  ],
  readMore: STD('collections/struct.VecDeque', 'Rust reference: VecDeque'),
  challenges: [
    fnTask('easy', 'Turned round with a pile', {
      prompt: 'Write `turned(text: &str) -> String`, which turns a text round: put all letters onto a stack, and take them off again.',
      write: 'fn turned(text: &str) -> String {\n    let mut stack = Vec::new();\n    for letter in text.chars() {\n        stack.push(letter);\n    }\n    let mut result = String::new();\n    while let Some(letter) = stack.pop() {\n        result.push(letter);\n    }\n    result\n}',
      main: 'println!("{}", turned("crab"));',
      hint: 'What came last comes off first. `while let Some(letter) = stack.pop()`.',
      shows: 'barc',
      calls: [['turned("")', '""'], ['turned("né")', '"én"']],
      tests: [['Uses pop', uses('.pop()')]],
    }),
    inMain('easy', 'At the bakery', {
      prompt: 'Ana, Ben and Mia join the queue in this order. Two of them are served: show `Served: Ana` and `Served: Ben`, and then `1 waiting`. Use a `VecDeque`.',
      headers: ['std::collections::VecDeque'],
      given: 'let people = ["Ana", "Ben", "Mia"];',
      add: 'let mut line = VecDeque::new();\nfor person in people {\n    line.push_back(person);\n}\nfor _ in 0..2 {\n    if let Some(person) = line.pop_front() {\n        println!("Served: {person}");\n    }\n}\nprintln!("{} waiting", line.len());',
      hint: '`push_back` for joining, and `pop_front` for being served.',
      shows: 'Served: Ana\nServed: Ben\n1 waiting',
      again: { swap: [['["Ana", "Ben", "Mia"]', '["Leo"]']], shows: 'Served: Leo\n0 waiting' },
      tests: [['Uses a VecDeque', uses('VecDeque::')]],
    }),
    fnTask('easy', 'The last three', {
      prompt: 'Write `remember(recent: &mut VecDeque<String>, song: &str)`, which adds a song at the back. Only the last three are kept, so the oldest one goes when there are more.',
      headers: ['std::collections::VecDeque'],
      write: 'fn remember(recent: &mut VecDeque<String>, song: &str) {\n    recent.push_back(song.to_string());\n    if recent.len() > 3 {\n        recent.pop_front();\n    }\n}',
      main: 'let mut recent = VecDeque::new();\nfor song in ["A", "B", "C", "D"] {\n    remember(&mut recent, song);\n}\nprintln!("{recent:?}");',
      hint: 'First `push_back`, and if there are more than 3, `pop_front`.',
      shows: '["B", "C", "D"]',
      again: { swap: [['["A", "B", "C", "D"]', '["A", "B"]']], shows: '["A", "B"]' },
    }),
    fnTask('medium', 'Are the brackets right?', {
      prompt: 'Write `balanced(text: &str) -> bool`: is every bracket `(`, `[` and `{` closed by the right one, in the right order? Other characters don\'t matter.',
      write: "fn balanced(text: &str) -> bool {\n    let mut open = Vec::new();\n    for sign in text.chars() {\n        match sign {\n            '(' => open.push(')'),\n            '[' => open.push(']'),\n            '{' => open.push('}'),\n            ')' | ']' | '}' => {\n                if open.pop() != Some(sign) {\n                    return false;\n                }\n            }\n            _ => {}\n        }\n    }\n    open.is_empty()\n}",
      main: 'println!("{} {}", balanced("fn f() { [1, (2)] }"), balanced("(]"));',
      hint: 'For each opening bracket, push the closing one that you expect. When one closes, `open.pop()` must give exactly that. At the end, nothing may be left.',
      shows: 'true false',
      calls: [['balanced("")', true], ['balanced("(")', false], ['balanced(")(")', false], ['balanced("([)]")', false], ['balanced("{[()()]}")', true]],
    }),
    fnTask('medium', 'Back and forward', {
      prompt: 'Write `Browser` with the methods `new(page: &str) -> Self`, `visit(&mut self, page: &str)`, `back(&mut self) -> &str` and `forward(&mut self) -> &str`. Back and forward give the page on which you are then. If there is none, you stay where you are. A new visit forgets what was "forward".',
      write: 'struct Browser {\n    before: Vec<String>,\n    now: String,\n    after: Vec<String>,\n}\n\nimpl Browser {\n    fn new(page: &str) -> Self {\n        Self { before: Vec::new(), now: page.to_string(), after: Vec::new() }\n    }\n\n    fn visit(&mut self, page: &str) {\n        self.before.push(std::mem::replace(&mut self.now, page.to_string()));\n        self.after.clear();\n    }\n\n    fn back(&mut self) -> &str {\n        if let Some(page) = self.before.pop() {\n            self.after.push(std::mem::replace(&mut self.now, page));\n        }\n        &self.now\n    }\n\n    fn forward(&mut self) -> &str {\n        if let Some(page) = self.after.pop() {\n            self.before.push(std::mem::replace(&mut self.now, page));\n        }\n        &self.now\n    }\n}',
      main: 'let mut b = Browser::new("start");\nb.visit("news");\nb.visit("crabs");\nprintln!("{}", b.back());\nprintln!("{}", b.back());\nprintln!("{}", b.forward());\nb.visit("sea");\nprintln!("{}", b.forward());',
      hint: 'Two stacks, one for "before" and one for "after", and the page in between. `std::mem::replace(&mut self.now, page)` puts in a new value and gives you the old one. A list and a place in it work, too.',
      shows: 'news\nstart\nnews\nsea',
      tests: [after('let mut b = Browser::new("a")', '{ b.back(); b.back(); b.visit("b") }', 'b.back() == "a" && b.back() == "a" && b.forward() == "b" && b.forward() == "b"')],
    }),
    fnTask('medium', 'The most urgent first', {
      prompt: 'Write `treat(patients: &[(i32, &str)]) -> Vec<String>`, which gives the names in the order in which they are treated: the highest number first. All numbers are different. Use a `BinaryHeap`.',
      headers: ['std::collections::BinaryHeap'],
      write: 'fn treat(patients: &[(i32, &str)]) -> Vec<String> {\n    let mut heap = BinaryHeap::new();\n    for patient in patients {\n        heap.push(patient);\n    }\n    let mut order = Vec::new();\n    while let Some((_, name)) = heap.pop() {\n        order.push(name.to_string());\n    }\n    order\n}',
      main: 'println!("{:?}", treat(&[(2, "Ana"), (9, "Ben"), (5, "Mia")]));',
      hint: 'Push the pairs. `heap.pop()` always gives the one with the largest first value.',
      shows: '["Ben", "Mia", "Ana"]',
      calls: [['treat(&[]).len()', 0], ['treat(&[(1, "a"), (2, "b")])', 'vec!["b".to_string(), "a".to_string()]']],
      tests: [['Uses a BinaryHeap', uses('BinaryHeap::')]],
    }),
    fnTask('hard', 'A calculator with a stack', {
      prompt: 'Some calculators write the sign **after** the numbers: `3 4 + 2 *` means (3 + 4) * 2. Write `calculate(text: &str) -> Option<i32>`: numbers go onto a stack, and a `+`, `-` or `*` takes two off and puts the result back. If numbers are missing, something is left over, or a word is unknown, it is `None`.',
      write: 'fn calculate(text: &str) -> Option<i32> {\n    let mut stack = Vec::new();\n    for word in text.split_whitespace() {\n        if let Ok(n) = word.parse::<i32>() {\n            stack.push(n);\n            continue;\n        }\n        let b = stack.pop()?;\n        let a = stack.pop()?;\n        stack.push(match word {\n            "+" => a + b,\n            "-" => a - b,\n            "*" => a * b,\n            _ => return None,\n        });\n    }\n    let result = stack.pop()?;\n    if stack.is_empty() { Some(result) } else { None }\n}',
      main: 'println!("{:?} {:?}", calculate("3 4 + 2 *"), calculate("1 +"));',
      hint: 'The first one that you take off is the **second** number. `stack.pop()?` leaves with `None` if nothing is there.',
      shows: 'Some(14) None',
      calls: [['calculate("10 3 -")', 'Some(7)'], ['calculate("1 2")', 'None'], ['calculate("")', 'None'], ['calculate("1 2 x")', 'None'], ['calculate("-5")', 'Some(-5)']],
    }),
    fnTask('hard', 'Hot potato', {
      prompt: 'Children stand in a circle and pass on a potato. After `passes` times, whoever has it is out, and it goes on with the next one. Write `hot_potato(names: &[&str], passes: usize) -> Vec<String>`, which gives the order in which they leave, with the winner at the end. With a `VecDeque`, passing on means: from the front to the back.',
      headers: ['std::collections::VecDeque'],
      write: 'fn hot_potato(names: &[&str], passes: usize) -> Vec<String> {\n    let mut circle = VecDeque::new();\n    for name in names {\n        circle.push_back(name.to_string());\n    }\n    let mut order = Vec::new();\n    while !circle.is_empty() {\n        for _ in 0..passes {\n            if let Some(name) = circle.pop_front() {\n                circle.push_back(name);\n            }\n        }\n        if let Some(name) = circle.pop_front() {\n            order.push(name);\n        }\n    }\n    order\n}',
      main: 'println!("{:?}", hot_potato(&["Ana", "Ben", "Mia", "Leo"], 2));',
      hint: 'In each round: `passes` times from the front to the back, and then the one at the front is out.',
      shows: '["Mia", "Ben", "Leo", "Ana"]',
      calls: [['hot_potato(&[], 3).len()', 0], ['hot_potato(&["a", "b"], 0)', 'vec!["a".to_string(), "b".to_string()]'], ['hot_potato(&["a", "b", "c"], 1)', 'vec!["b".to_string(), "a".to_string(), "c".to_string()]']],
    }),
    fnTask('expert', 'The next warmer day', {
      prompt: 'Write `days_until_warmer(temps: &[i32]) -> Vec<usize>`, which says for each day how many days you must wait for a warmer one, or 0 if none comes: 20, 18, 21 gives 2, 1, 0. It must be fast for 200,000 days, so don\'t use a loop in a loop over all days: keep a stack of the days that are still waiting.',
      write: 'fn days_until_warmer(temps: &[i32]) -> Vec<usize> {\n    let mut result = vec![0; temps.len()];\n    let mut waiting: Vec<usize> = Vec::new();\n    for (day, &temp) in temps.iter().enumerate() {\n        while let Some(&last) = waiting.last() {\n            if temps[last] >= temp {\n                break;\n            }\n            result[last] = day - last;\n            waiting.pop();\n        }\n        waiting.push(day);\n    }\n    result\n}',
      main: 'println!("{:?}", days_until_warmer(&[20, 18, 21, 19, 25]));',
      hint: 'Each new day settles all waiting days at the top of the stack that were colder. Then it waits itself.',
      shows: '[2, 1, 2, 1, 0]',
      calls: [['days_until_warmer(&[])', 'Vec::<usize>::new()'], ['days_until_warmer(&[5, 5, 6])', 'vec![2, 1, 0]'], ['days_until_warmer(&[3, 2, 1])', 'vec![0, 0, 0]'], ['days_until_warmer(&vec![7; 200_000]).len()', 200000]],
    }),
    fnTask('expert', 'Two counters', {
      prompt: 'In a shop, `counters` tills are open. The next customer always goes to the till that is free first. Write `closing_time(minutes: &[u32], counters: usize) -> u32`, which gets the minutes that each customer needs, in their order, and says after how many minutes the last one is done. Use a `BinaryHeap` with `Reverse`.',
      headers: ['std::cmp::Reverse', 'std::collections::BinaryHeap'],
      write: 'fn closing_time(minutes: &[u32], counters: usize) -> u32 {\n    let mut free_at = BinaryHeap::new();\n    for _ in 0..counters {\n        free_at.push(Reverse(0));\n    }\n    let mut last = 0;\n    for m in minutes {\n        if let Some(Reverse(start)) = free_at.pop() {\n            let end = start + m;\n            last = last.max(end);\n            free_at.push(Reverse(end));\n        }\n    }\n    last\n}',
      main: 'println!("{}", closing_time(&[5, 3, 4, 2], 2));',
      hint: 'The heap holds the times at which the tills are free, at first 0 for all. Take the smallest one, `Some(Reverse(start))`, and put back the new time.',
      shows: '7',
      calls: [['closing_time(&[], 3)', 0], ['closing_time(&[5, 5], 1)', 10], ['closing_time(&[5, 5, 1], 3)', 5], ['closing_time(&[10, 1, 1, 1], 2)', 10]],
    }),
  ],
  questions: [
    mc('What comes off a stack first?', ['What came last', 'What came first', 'The largest', 'Something random'], 0, 'As with a pile of plates.'),
    mc('Which two methods make a `VecDeque` a queue?', ['push_back and pop_front', 'push_back and pop_back', 'push_front and pop_front', 'insert and remove'], 0, 'Join at the back, and leave at the front.', gives('Some(1)', 'let mut q = VecDeque::new();\nq.push_back(1);\nq.push_back(2);\nprintln!("{:?}", q.pop_front());', ['std::collections::VecDeque'])),
    mc('Why isn\'t `Vec::remove(0)` good for a long queue?', ['All others must move forward each time', 'It gives the wrong value', 'It isn\'t allowed', 'It sorts the list'], 0, 'With 100,000 values, that takes a lot of time.'),
    mc('What does `BinaryHeap::pop` give?', ['The largest value', 'The last value', 'The first value', 'The smallest value'], 0, 'For the smallest one, use `Reverse`.', gives('Some(9)', 'println!("{:?}", BinaryHeap::from([3, 9, 5]).pop());', ['std::collections::BinaryHeap'])),
    mc('Which one suits an "undo" button?', ['A stack', 'A queue', 'A set', 'A heap'], 0, 'The last change is taken back first.'),
    mc('And the jobs of a printer?', ['A queue', 'A stack', 'A set', 'A map'], 0, 'Who came first is printed first.'),
    mc('When does `while let Some(x) = stack.pop()` end?', ['When the stack is empty', 'After one round', 'When x is 0', 'Never'], 0, 'Then `pop` gives `None`.', gives('2 1', 'let mut stack = vec![1, 2];\nwhile let Some(x) = stack.pop() {\n    print!("{x} ");\n}')),
    mc('How are the tuples `(5, "a")` and `(2, "z")` compared?', ['By their first value, so (5, "a") is larger', 'By the text, so (2, "z") is larger', 'By their length', 'They can\'t be compared'], 0, 'Only if the first ones are equal does the second one count.', gives('true', 'println!("{}", (5, "a") > (2, "z"));')),
    qShort('Which collection is quick at both ends?', 'VecDeque', 'A double-ended queue.'),
  ],
})
