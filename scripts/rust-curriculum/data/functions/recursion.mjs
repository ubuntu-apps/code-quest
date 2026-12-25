// Functions: Functions that call themselves. Lesson, Try-it snippets, challenges and quiz.
import { avoids, BOOK, fnExample, fnGives, fnProgram, fnTask, makeTopic, matches, mc, qShort, rust, snippet } from '../_builders.mjs'

export default makeTopic({
  id: 'recursion',
  title: 'Functions that call themselves',
  paragraphs: [
    'A function may call itself. That is called **recursion**. It sounds odd, but some problems become very short with it.',
    fnExample(rust`fn countdown(n: i32) {
    if n == 0 {
        println!("Lift-off!");
        return;
    }
    println!("{n}");
    countdown(n - 1);
}`, 'countdown(3);'),
    'Two things are needed. First, a case that is settled **without** another call, here `n == 0`. And second, every call must come closer to it.',
    `Many problems can be told that way: "the factorial of 5 is 5 times the factorial of 4":\n\n${fnExample(rust`fn factorial(n: u64) -> u64 {
    if n == 0 { 1 } else { n * factorial(n - 1) }
}`, 'println!("{}", factorial(5));')}`,
    'Every call waits until the one inside is done. So `factorial(5)` waits for `factorial(4)`, and so on, until 1 comes back. Then the results are multiplied on the way back.',
    'If the case that ends it is missing, the calls pile up until the memory for them is used up, and the program stops. Often, Rust warns you beforehand.',
    'What stands **after** the call happens on the way back, in the opposite order. That is a nice trick for turning something round.',
    'A loop can do most of this, too, and often better. Recursion is strong when something splits into **several** smaller parts of the same kind.',
  ],
  sandboxCode: fnProgram(rust`fn there_and_back(n: i32) {
    if n > 3 {
        return;
    }
    println!("there {n}");
    there_and_back(n + 1);
    println!("back {n}");
}`, 'there_and_back(1);'),
  sandboxSnippets: [
    snippet('Digits', fnProgram(rust`fn show_digits(n: u32) {
    if n >= 10 {
        show_digits(n / 10);
    }
    print!("{} ", n % 10);
}`, 'show_digits(2026);\nprintln!();')),
    snippet('Without an end', fnProgram(rust`// Shows an error: n never becomes 0.
fn down(n: i32) -> i32 {
    if n == 0 { 0 } else { 1 + down(n - 2) }
}`, 'println!("{}", down(5));')),
    snippet('Two calls', fnProgram(rust`fn fibonacci(n: u32) -> u64 {
    if n < 2 { n as u64 } else { fibonacci(n - 1) + fibonacci(n - 2) }
}`, 'for n in 0..10 {\n    print!("{} ", fibonacci(n));\n}\nprintln!();')),
  ],
  readMore: BOOK('ch03-03-how-functions-work', 'The Rust Book: Functions'),
  challenges: [
    fnTask('easy', 'Count up', {
      prompt: 'Write `count_up(n: i32)`, which shows the numbers from 1 to `n`, each in its own line, without a loop. The call stands **before** the `println!`.',
      write: 'fn count_up(n: i32) {\n    if n == 0 {\n        return;\n    }\n    count_up(n - 1);\n    println!("{n}");\n}',
      main: 'count_up(3);',
      hint: 'If `n` is 0, there is nothing to do. Otherwise count up to `n - 1` first, and then show `n`.',
      shows: '1\n2\n3',
      again: { swap: [['count_up(3)', 'count_up(5)']], shows: '1\n2\n3\n4\n5' },
      tests: [['Works without a loop', matches('^(?![\\s\\S]*\\b(for|while|loop)\\b)')]],
    }),
    fnTask('easy', 'It never ends', {
      prompt: 'This function calls itself for ever. Add the case that ends it: the sum from 1 to 0 is 0. Then it shows `10`.',
      starter: fnProgram('fn sum_to(n: i32) -> i32 {\n    n + sum_to(n - 1)\n}', 'println!("{}", sum_to(4));'),
      answer: fnProgram('fn sum_to(n: i32) -> i32 {\n    if n == 0 {\n        return 0;\n    }\n    n + sum_to(n - 1)\n}', 'println!("{}", sum_to(4));'),
      hint: 'At the beginning: `if n == 0 { return 0; }`.',
      shows: '10',
      calls: [['sum_to(0)', 0], ['sum_to(100)', 5050]],
    }),
    fnTask('easy', 'Doubled again and again', {
      prompt: 'Write `folded(times: u32) -> u64`: a sheet of paper has 1 layer. Each time it is folded, there are twice as many. Do it without a loop.',
      write: 'fn folded(times: u32) -> u64 {\n    if times == 0 { 1 } else { 2 * folded(times - 1) }\n}',
      main: 'println!("{}", folded(5));',
      hint: 'Folded 0 times, there is 1 layer. Otherwise there are twice as many as with one time less.',
      shows: '32',
      calls: [['folded(0)', 1], ['folded(10)', 1024], ['folded(40)', '1_099_511_627_776']],
      tests: [['Works without a loop', matches('^(?![\\s\\S]*\\b(for|while|loop)\\b)')]],
    }),
    fnTask('medium', 'Sum of the digits', {
      prompt: 'Write `digit_sum(n: u32) -> u32` with recursion: 4709 gives 20.',
      write: 'fn digit_sum(n: u32) -> u32 {\n    if n < 10 { n } else { n % 10 + digit_sum(n / 10) }\n}',
      main: 'println!("{}", digit_sum(4709));',
      hint: 'A single digit is its own sum. Otherwise it is the last digit plus the sum of the rest.',
      shows: '20',
      calls: [['digit_sum(7)', 7], ['digit_sum(0)', 0], ['digit_sum(99999)', 45]],
      tests: [['Works without a loop', matches('^(?![\\s\\S]*\\b(for|while|loop)\\b)')]],
    }),
    fnTask('medium', 'In binary', {
      prompt: 'Write `binary(n: u32) -> String`, which gives the number with 0 and 1: 13 is `1101`. Use recursion, not `{:b}`.',
      write: 'fn binary(n: u32) -> String {\n    if n < 2 {\n        return n.to_string();\n    }\n    format!("{}{}", binary(n / 2), n % 2)\n}',
      main: 'println!("{}", binary(13));',
      hint: '0 and 1 are themselves. Otherwise it is the half in binary, followed by the rest.',
      shows: '1101',
      calls: [['binary(0)', '"0"'], ['binary(8)', '"1000"'], ['binary(255)', '"11111111"']],
      tests: [['Works without {:b}', avoids(':b}')]],
    }),
    fnTask('medium', 'Euclid again', {
      prompt: 'Write `divisor(a: u32, b: u32) -> u32`, the largest common divisor, without a loop: if `b` is 0, it is `a`. Otherwise it is the same as for `b` and `a % b`.',
      write: 'fn divisor(a: u32, b: u32) -> u32 {\n    if b == 0 { a } else { divisor(b, a % b) }\n}',
      main: 'println!("{}", divisor(84, 36));',
      hint: 'The task is already the program, almost word for word.',
      shows: '12',
      calls: [['divisor(17, 5)', 1], ['divisor(5, 0)', 5], ['divisor(36, 84)', 12]],
      tests: [['Works without a loop', matches('^(?![\\s\\S]*\\b(for|while|loop)\\b)')]],
    }),
    fnTask('hard', 'Climbing stairs', {
      prompt: 'You take one or two steps at a time. In how many ways can you climb stairs with `n` steps? Write `ways(n: u32) -> u64`. For 3 steps there are 3: 1+1+1, 1+2, 2+1.',
      write: 'fn ways(n: u32) -> u64 {\n    if n < 2 { 1 } else { ways(n - 1) + ways(n - 2) }\n}',
      main: 'println!("{}", ways(3));',
      hint: 'The first move is one step or two. So add the ways for `n - 1` and for `n - 2`. For 0 steps and for 1, there is one way.',
      shows: '3',
      calls: [['ways(1)', 1], ['ways(2)', 2], ['ways(10)', 89]],
    }),
    fnTask('hard', 'A fast power', {
      prompt: 'Write `power(base: u64, n: u32) -> u64` that needs only a few calls: if `n` is even, work out the power for `n / 2` **once**, and multiply it by itself. If `n` is odd, it is `base` times the power for `n - 1`.',
      write: 'fn power(base: u64, n: u32) -> u64 {\n    if n == 0 {\n        1\n    } else if n % 2 == 0 {\n        let half = power(base, n / 2);\n        half * half\n    } else {\n        base * power(base, n - 1)\n    }\n}',
      main: 'println!("{}", power(3, 13));',
      hint: 'Keep the half in a variable: `let half = power(base, n / 2);`. Calling it twice would spoil everything.',
      shows: '1594323',
      calls: [['power(2, 0)', 1], ['power(2, 60)', '1_152_921_504_606_846_976'], ['power(1, 4_000_000_000)', 1], ['power(7, 3)', 343]],
      tests: [['Works without pow', matches('^(?![\\s\\S]*\\.pow)')]],
    }),
    fnTask('expert', 'The tower of Hanoi', {
      prompt: 'Discs lie on pole A, the largest at the bottom. Move them all to pole C, one at a time, and never a larger one on a smaller one. Write `hanoi(n: u32, from: char, over: char, to: char)`, which shows every move, such as `A -> C`.',
      write: 'fn hanoi(n: u32, from: char, over: char, to: char) {\n    if n == 0 {\n        return;\n    }\n    hanoi(n - 1, from, to, over);\n    println!("{from} -> {to}");\n    hanoi(n - 1, over, from, to);\n}',
      main: 'hanoi(2, \'A\', \'B\', \'C\');',
      hint: 'Move all but the largest to the pole in between, then the largest to its goal, and then the others on top of it.',
      shows: 'A -> B\nA -> C\nB -> C',
      again: { swap: [['hanoi(2,', 'hanoi(3,']], shows: 'A -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C' },
    }),
    fnTask('expert', 'All the words', {
      prompt: 'Write `words(start: &str, length: usize)`, which shows all words with `length` letters made of `a` and `b`, in the order of a dictionary. `start` is what is already there.',
      write: 'fn words(start: &str, length: usize) {\n    if start.len() == length {\n        println!("{start}");\n        return;\n    }\n    words(&format!("{start}a"), length);\n    words(&format!("{start}b"), length);\n}',
      main: 'words("", 2);',
      hint: 'If `start` is long enough, show it. Otherwise go on twice, once with an `a` behind it and once with a `b`: `words(&format!("{start}a"), length);`.',
      shows: 'aa\nab\nba\nbb',
      again: { swap: [['words("", 2)', 'words("b", 3)']], shows: 'baa\nbab\nbba\nbbb' },
    }),
  ],
  questions: [
    mc('What does every recursion need?', ['A case that ends it', 'A loop', 'Two parameters', 'The word recursive'], 0, 'And every call must come closer to it.'),
    mc('What does this show?\n```\nfn f(n: i32) {\n    if n > 0 {\n        print!("{n}");\n        f(n - 1);\n    }\n}\n\nfn main() {\n    f(3);\n}\n```', ['321', '123', '3', '3210'], 0, 'Each call shows its number before it calls the next one.', fnGives('321', 'fn f(n: i32) {\n    if n > 0 {\n        print!("{n}");\n        f(n - 1);\n    }\n}', 'f(3);')),
    mc('The same function, but `f(n - 1);` stands **before** the `print!`. What does `f(3)` show?', ['123', '321', '3', '111'], 0, 'Now the numbers are shown on the way back.', fnGives('123', 'fn f(n: i32) {\n    if n > 0 {\n        f(n - 1);\n        print!("{n}");\n    }\n}', 'f(3);')),
    mc('What happens when a recursion never ends?', ['The memory for calls is used up, and the program stops', 'It gives 0', 'Rust turns it into a loop', 'It goes on in the background'], 0, 'Every call that waits needs a little memory.'),
    mc('What does `f(4)` give, if `fn f(n: i32) -> i32 { if n == 0 { 0 } else { 2 + f(n - 1) } }`?', ['8', '4', '6', '2'], 0, 'Four times 2.', fnGives('8', 'fn f(n: i32) -> i32 {\n    if n == 0 { 0 } else { 2 + f(n - 1) }\n}', 'println!("{}", f(4));')),
    mc('The end is at `n == 0`, and each call goes on with `n - 2`. What happens with an odd number?', ['0 is jumped over, and it never ends', 'It ends at 1', 'It works', 'Rust rounds it'], 0, 'Better write `n <= 0`.'),
    mc('When is recursion especially useful?', ['When something splits into smaller parts of the same kind', 'When you count to 10', 'When it has to be fast', 'Always'], 0, 'Such as folders inside folders.'),
    mc('Why is `fibonacci(50)` with two calls very slow?', ['The same numbers are worked out again and again', 'The number is too large', 'Rust is slow', 'Addition takes long'], 0, 'With each step, the work nearly doubles.'),
    qShort('What do you call it when a function calls itself?', 'recursion', 'Such a function is called recursive.'),
  ],
})
