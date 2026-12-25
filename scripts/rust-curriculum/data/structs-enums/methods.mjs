// Structs and enums: Methods. Lesson, Try-it snippets, challenges and quiz.
import { after, BOOK, fnExample, fnFails, fnGives, fnProgram, fnTask, makeTopic, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'methods',
  title: 'Methods',
  paragraphs: [
    'You have used many methods, such as `text.len()`. Now you write your own. They stand in an `impl` block that belongs to the struct:',
    fnExample(rust`struct Rect {
    width: i32,
    height: i32,
}

impl Rect {
    fn area(&self) -> i32 {
        self.width * self.height
    }
}`, rust`let r = Rect { width: 4, height: 3 };
println!("{}", r.area());`),
    'The first parameter is `self`: the value before the point. `r.area()` hands `r` to the method, and Rust adds the `&` for you.',
    'You choose how `self` is handed over, just as for every parameter:',
    '| First parameter | The method |\n| --- | --- |\n| `&self` | looks |\n| `&mut self` | changes the value |\n| `self` | uses it up |',
    `Here is one that changes something. The variable must be \`mut\`, of course:\n\n${fnExample(rust`struct Counter {
    value: i32,
}

impl Counter {
    fn add(&mut self, amount: i32) {
        self.value += amount;
    }
}`, rust`let mut c = Counter { value: 0 };
c.add(5);
c.add(2);
println!("{}", c.value);`)}`,
    'Methods may call each other, with `self.area()`. And after the point, your editor can show you everything a value is able to do. That is the great advantage over loose functions.',
  ],
  sandboxCode: fnProgram(rust`struct Lamp {
    on: bool,
}

impl Lamp {
    fn press(&mut self) {
        self.on = !self.on;
    }

    fn state(&self) -> &str {
        if self.on { "on" } else { "off" }
    }
}`, rust`let mut lamp = Lamp { on: false };
lamp.press();
println!("{}", lamp.state());
lamp.press();
println!("{}", lamp.state());`),
  sandboxSnippets: [
    snippet('self forgotten', fnProgram(rust`// Shows an error: without self, there is no width.
struct Rect {
    width: i32,
}

impl Rect {
    fn double(&self) -> i32 {
        width * 2
    }
}`, 'println!("{}", Rect { width: 4 }.double());')),
    snippet('A method that uses it up', fnProgram(rust`struct Letter {
    text: String,
}

impl Letter {
    fn send(self) {
        println!("Sent: {}", self.text);
    }
}`, rust`let letter = Letter { text: String::from("Hello") };
letter.send();
// From here on, the letter is gone.`)),
  ],
  readMore: BOOK('ch05-03-method-syntax', 'The Rust Book: Methods'),
  challenges: [
    fnTask('easy', 'The area as a method', {
      prompt: 'Write an `impl` block for `Rect` with the method `area(&self) -> i32`.',
      above: 'struct Rect {\n    width: i32,\n    height: i32,\n}',
      write: 'impl Rect {\n    fn area(&self) -> i32 {\n        self.width * self.height\n    }\n}',
      main: 'let r = Rect { width: 4, height: 3 };\nprintln!("{}", r.area());',
      hint: '`impl Rect { fn area(&self) -> i32 { … } }`, with `self.width` and `self.height`.',
      shows: '12',
      calls: [['Rect { width: 7, height: 7 }.area()', 49], ['Rect { width: 0, height: 5 }.area()', 0]],
    }),
    fnTask('easy', 'Say hello', {
      prompt: 'Write the method `greeting(&self) -> String`, which gives `Hi, I am Ana and 12 years old`.',
      above: 'struct Person {\n    name: String,\n    age: i32,\n}',
      write: 'impl Person {\n    fn greeting(&self) -> String {\n        format!("Hi, I am {} and {} years old", self.name, self.age)\n    }\n}',
      main: 'let ana = Person { name: String::from("Ana"), age: 12 };\nprintln!("{}", ana.greeting());',
      hint: '`format!` with `self.name` and `self.age` after the text.',
      shows: 'Hi, I am Ana and 12 years old',
      again: { swap: [['"Ana"', '"Ben"'], ['age: 12', 'age: 40']], shows: 'Hi, I am Ben and 40 years old' },
    }),
    fnTask('easy', 'Count along', {
      prompt: 'Write the methods `add(&mut self)`, which makes the counter greater by 1, and `reset(&mut self)`, which sets it back to 0.',
      above: 'struct Counter {\n    value: i32,\n}',
      write: 'impl Counter {\n    fn add(&mut self) {\n        self.value += 1;\n    }\n\n    fn reset(&mut self) {\n        self.value = 0;\n    }\n}',
      main: 'let mut c = Counter { value: 7 };\nc.add();\nc.add();\nprintln!("{}", c.value);\nc.reset();\nprintln!("{}", c.value);',
      hint: 'Both change the value, so both need `&mut self`.',
      shows: '9\n0',
      tests: [after('let mut c = Counter { value: -1 }', 'c.add()', 'c.value == 0'), after('let mut c = Counter { value: 5 }', 'c.reset()', 'c.value == 0')],
    }),
    fnTask('medium', 'A bank account', {
      prompt: 'Write the methods `pay_in(&mut self, amount: i32)` and `take_out(&mut self, amount: i32) -> bool`. If there isn\'t enough money, nothing changes, and the answer is `false`.',
      above: 'struct Account {\n    balance: i32,\n}',
      write: 'impl Account {\n    fn pay_in(&mut self, amount: i32) {\n        self.balance += amount;\n    }\n\n    fn take_out(&mut self, amount: i32) -> bool {\n        if amount > self.balance {\n            return false;\n        }\n        self.balance -= amount;\n        true\n    }\n}',
      main: 'let mut account = Account { balance: 0 };\naccount.pay_in(50);\nprintln!("{} {}", account.take_out(30), account.take_out(30));\nprintln!("{}", account.balance);',
      hint: 'Ask first whether `amount > self.balance`.',
      shows: 'true false\n20',
      tests: [after('let mut a = Account { balance: 5 }', 'a.take_out(5)', 'a.balance == 0'), after('let mut a = Account { balance: 5 }', 'a.take_out(6)', 'a.balance == 5')],
    }),
    fnTask('medium', 'The missing mut', {
      prompt: 'One method should change the tank, but it only looks. And `main` can\'t change it, either. Repair both, so that it shows `45 litres`.',
      starter: fnProgram('struct Tank {\n    litres: i32,\n}\n\nimpl Tank {\n    fn fill(&self, more: i32) {\n        self.litres += more;\n    }\n}', 'let tank = Tank { litres: 15 };\ntank.fill(30);\nprintln!("{} litres", tank.litres);'),
      answer: fnProgram('struct Tank {\n    litres: i32,\n}\n\nimpl Tank {\n    fn fill(&mut self, more: i32) {\n        self.litres += more;\n    }\n}', 'let mut tank = Tank { litres: 15 };\ntank.fill(30);\nprintln!("{} litres", tank.litres);'),
      hint: 'The method needs `&mut self`, and the variable `let mut tank`.',
      shows: '45 litres',
      again: { swap: [['litres: 15', 'litres: 1']], shows: '31 litres' },
    }),
    fnTask('medium', 'Methods that use each other', {
      prompt: 'Write three methods for `Rect`: `area(&self) -> i32`, `is_square(&self) -> bool`, and `describe(&self) -> String`, which uses the other two: `square of 9` or `rectangle of 12`.',
      above: 'struct Rect {\n    width: i32,\n    height: i32,\n}',
      write: 'impl Rect {\n    fn area(&self) -> i32 {\n        self.width * self.height\n    }\n\n    fn is_square(&self) -> bool {\n        self.width == self.height\n    }\n\n    fn describe(&self) -> String {\n        let kind = if self.is_square() { "square" } else { "rectangle" };\n        format!("{kind} of {}", self.area())\n    }\n}',
      main: 'println!("{}", Rect { width: 3, height: 3 }.describe());\nprintln!("{}", Rect { width: 3, height: 4 }.describe());',
      hint: 'Inside a method, you call another one with `self.area()`.',
      shows: 'square of 9\nrectangle of 12',
      calls: [['Rect { width: 1, height: 1 }.describe()', '"square of 1"'], ['Rect { width: 2, height: 1 }.is_square()', false]],
    }),
    fnTask('hard', 'Which one is larger?', {
      prompt: 'Methods can take another value of the same type. Write `fits_into(&self, other: &Rect) -> bool`: it fits if it isn\'t wider and not higher than the other, or if it does so after it is turned by a quarter.',
      above: 'struct Rect {\n    width: i32,\n    height: i32,\n}',
      write: 'impl Rect {\n    fn fits_into(&self, other: &Rect) -> bool {\n        let straight = self.width <= other.width && self.height <= other.height;\n        let turned = self.height <= other.width && self.width <= other.height;\n        straight || turned\n    }\n}',
      main: 'let photo = Rect { width: 10, height: 15 };\nlet frame = Rect { width: 18, height: 13 };\nprintln!("{} {}", photo.fits_into(&frame), frame.fits_into(&photo));',
      hint: 'Two conditions: straight, and turned, where width and height are swapped. One of them is enough.',
      shows: 'true false',
      calls: [['Rect { width: 5, height: 5 }.fits_into(&Rect { width: 5, height: 5 })', true], ['Rect { width: 20, height: 1 }.fits_into(&Rect { width: 15, height: 15 })', false]],
    }),
    fnTask('hard', 'A traffic counter', {
      prompt: 'Write three methods for `Counter`: `pass(&mut self, speed: i32)` counts a car, adds its speed to `total`, and keeps the highest one in `fastest`. `average(&self) -> f64` gives the average, or 0.0 without cars. `report(self) -> String` uses the counter up and gives `3 cars, average 50.0, fastest 62`.',
      above: 'struct Counter {\n    cars: i32,\n    total: i32,\n    fastest: i32,\n}',
      write: 'impl Counter {\n    fn pass(&mut self, speed: i32) {\n        self.cars += 1;\n        self.total += speed;\n        self.fastest = self.fastest.max(speed);\n    }\n\n    fn average(&self) -> f64 {\n        if self.cars == 0 {\n            return 0.0;\n        }\n        self.total as f64 / self.cars as f64\n    }\n\n    fn report(self) -> String {\n        format!("{} cars, average {:.1}, fastest {}", self.cars, self.average(), self.fastest)\n    }\n}',
      main: 'let mut c = Counter { cars: 0, total: 0, fastest: 0 };\nfor speed in [48, 62, 40] {\n    c.pass(speed);\n}\nprintln!("{}", c.report());',
      hint: '`&mut self` for the first, `&self` for the second, and `self` for the last. `report` can call `self.average()`.',
      shows: '3 cars, average 50.0, fastest 62',
      calls: [['Counter { cars: 0, total: 0, fastest: 0 }.average()', '0.0'], ['Counter { cars: 2, total: 5, fastest: 3 }.report()', '"2 cars, average 2.5, fastest 3"']],
    }),
    fnTask('expert', 'One call after the other', {
      prompt: 'If a method gives back `&mut Self`, the next one can follow with a point. Write `text(&mut self, words: &str) -> &mut Self`, which adds words, and `line(&mut self) -> &mut Self`, which adds a line break, so that `main` works as it is.',
      above: 'struct Page {\n    content: String,\n}',
      write: 'impl Page {\n    fn text(&mut self, words: &str) -> &mut Self {\n        self.content.push_str(words);\n        self\n    }\n\n    fn line(&mut self) -> &mut Self {\n        self.content.push(\'\\n\');\n        self\n    }\n}',
      main: 'let mut page = Page { content: String::new() };\npage.text("Dear Ana,").line().text("see you ").text("soon!");\nprintln!("{}", page.content);',
      hint: 'Both change `self.content`, and their last line is simply `self`. `Self` with a capital letter is the type, here `Page`.',
      shows: 'Dear Ana,\nsee you soon!',
      tests: [after('let mut p = Page { content: String::from("a") }', 'p.line().line().text("b")', 'p.content == "a\\n\\nb"')],
    }),
    fnTask('expert', 'A water jug', {
      prompt: 'Write for `Jug`: `fill(&mut self)`, `empty(&mut self)`, and `pour_into(&mut self, other: &mut Jug)`, which pours until one is empty or the other full. `main` measures 4 litres with jugs of 5 and 3.',
      above: 'struct Jug {\n    size: i32,\n    water: i32,\n}',
      write: 'impl Jug {\n    fn fill(&mut self) {\n        self.water = self.size;\n    }\n\n    fn empty(&mut self) {\n        self.water = 0;\n    }\n\n    fn pour_into(&mut self, other: &mut Jug) {\n        let amount = self.water.min(other.size - other.water);\n        self.water -= amount;\n        other.water += amount;\n    }\n}',
      main: 'let mut large = Jug { size: 5, water: 0 };\nlet mut small = Jug { size: 3, water: 0 };\nlarge.fill();\nlarge.pour_into(&mut small);\nsmall.empty();\nlarge.pour_into(&mut small);\nlarge.fill();\nlarge.pour_into(&mut small);\nprintln!("{} {}", large.water, small.water);',
      hint: 'What can be poured is the smaller one of `self.water` and the room that is left in the other.',
      shows: '4 3',
      tests: [after('let (mut a, mut b) = (Jug { size: 9, water: 2 }, Jug { size: 5, water: 0 })', 'a.pour_into(&mut b)', 'a.water == 0 && b.water == 2')],
    }),
  ],
  questions: [
    mc('Where do the methods of a struct stand?', ['In an impl block', 'In the struct itself', 'In main', 'Anywhere, without a block'], 0, '`impl Rect { … }`'),
    mc('What is `self`?', ['The value before the point', 'The name of the struct', 'A copy of main', 'The first field'], 0, 'In `r.area()`, it is `r`.', fnGives('8', 'struct N {\n    v: i32,\n}\n\nimpl N {\n    fn double(&self) -> i32 {\n        self.v * 2\n    }\n}', 'let n = N { v: 4 };\nprintln!("{}", n.double());')),
    mc('A method should change a field. What is its first parameter?', ['&mut self', '&self', 'mut field', 'self.field'], 0, 'With `&self`, it may only look.', fnFails('E0594', 'struct N {\n    v: i32,\n}\n\nimpl N {\n    fn up(&self) {\n        self.v += 1;\n    }\n}', 'let mut n = N { v: 4 };\nn.up();')),
    mc('How do you reach the field `width` inside a method?', ['self.width', 'width', 'Rect.width', '&width'], 0, 'The field belongs to a value, so you must say to which.', fnFails('E0425', 'struct R {\n    width: i32,\n}\n\nimpl R {\n    fn w(&self) -> i32 {\n        width\n    }\n}', 'println!("{}", R { width: 1 }.w());')),
    mc('What happens with a method that takes `self`, without a `&`?', ['The value is used up by the call', 'It works on a copy', 'It isn\'t allowed', 'It changes the type'], 0, 'After that, you can\'t use it any more.', fnFails('E0382', 'struct L {\n    t: i32,\n}\n\nimpl L {\n    fn send(self) {}\n}', 'let l = L { t: 1 };\nl.send();\nl.send();')),
    mc('What does this show?\n```\nstruct C { n: i32 }\n\nimpl C {\n    fn up(&mut self) {\n        self.n += 2;\n    }\n}\n\nfn main() {\n    let mut c = C { n: 1 };\n    c.up();\n    c.up();\n    println!("{}", c.n);\n}\n```', ['5', '1', '3', '4'], 0, '1 plus 2, plus 2 again.', fnGives('5', 'struct C { n: i32 }\n\nimpl C {\n    fn up(&mut self) {\n        self.n += 2;\n    }\n}', 'let mut c = C { n: 1 };\nc.up();\nc.up();\nprintln!("{}", c.n);')),
    mc('Do you have to write `(&r).area()`?', ['No, Rust adds the & for you', 'Yes, always', 'Only for mut', 'Only for large structs'], 0, '`r.area()` is enough.'),
    mc('What is the advantage of a method over a function `area(r: &Rect)`?', ['It belongs visibly to the type', 'It runs twice as fast', 'It needs no types', 'It can change constants'], 0, 'After the point, you find everything that the value can do.'),
    qShort('Which word begins the block with the methods of a struct?', 'impl', 'Short for "implementation".'),
  ],
})
