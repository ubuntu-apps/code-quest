// Handling errors side quest (hard): A calculator that explains. Lesson, Try-it snippets, challenges and quiz.
import { fnExample, fnProgram, fnTask, gives, makeProject, mc, program, rust, snippet } from '../_builders.mjs'

export default makeProject('hard', {
  id: 'proj_calculator',
  title: 'A calculator that explains',
  paragraphs: [
    'You type `2 + 3 * (4 - 1)`, and it shows 11. And if you type nonsense, it says what is wrong, and where. This is how programming languages read their code, Rust included.',
    '**Step 1: from characters to pieces.** A text becomes a list of tokens: numbers, signs and brackets.',
    fnExample(rust`#[derive(Debug, Clone, Copy, PartialEq)]
enum Token {
    Number(i64),
    Sign(char),
}`, 'println!("{:?}", [Token::Number(12), Token::Sign(\'+\'), Token::Number(3)]);'),
    '**Step 2: from pieces to a result.** Multiplication comes before addition. A nice trick is to have a function for each level:',
    '- `sum` adds and subtracts what `product` gives,\n- `product` multiplies and divides what `value` gives,\n- `value` is a number, or a bracket, and in it, a whole `sum`.',
    'So the functions call each other in a circle, and the order comes out right by itself.',
    'Every step can fail, and each function gives a `Result`. With `?`, the error comes up from the deepest level, without any extra work.',
  ],
  sandboxCode: fnProgram(rust`// Only + and -, from left to right, to warm up
fn calculate(text: &str) -> Result<i64, String> {
    let mut words = text.split_whitespace();
    let number = |word: Option<&str>| -> Result<i64, String> {
        let word = word.ok_or("something is missing at the end")?;
        word.parse().map_err(|_| format!("{word} isn't a number"))
    };
    let mut result = number(words.next())?;
    while let Some(sign) = words.next() {
        let n = number(words.next())?;
        match sign {
            "+" => result += n,
            "-" => result -= n,
            _ => return Err(format!("{sign} isn't a sign")),
        }
    }
    Ok(result)
}`, rust`for text in ["1 + 2 - 5", "1 + x", "1 +", "1 ? 2"] {
    println!("{:?}", calculate(text));
}`),
  sandboxSnippets: [
    snippet('Peek at the next one', program(rust`let mut signs = "12ab".chars().peekable();
let mut number = String::new();
while let Some(sign) = signs.peek() {
    if !sign.is_ascii_digit() {
        break;
    }
    number.push(*sign);
    signs.next();
}
println!("{number}, and the rest is {}", signs.collect::<String>());`)),
  ],
  challenges: [
    fnTask('easy', 'One sign', {
      prompt: 'Write `apply(a: i64, sign: char, b: i64) -> Result<i64, String>` for `+ - * /`. The reasons: `can\'t divide by 0`, and `? isn\'t a sign`.',
      write: "fn apply(a: i64, sign: char, b: i64) -> Result<i64, String> {\n    match sign {\n        '+' => Ok(a + b),\n        '-' => Ok(a - b),\n        '*' => Ok(a * b),\n        '/' if b == 0 => Err(\"can't divide by 0\".to_string()),\n        '/' => Ok(a / b),\n        _ => Err(format!(\"{sign} isn't a sign\")),\n    }\n}",
      main: "println!(\"{:?} {:?} {:?}\", apply(7, '/', 2), apply(7, '/', 0), apply(7, '?', 2));",
      hint: 'A `match` on the sign. For the 0, an arm with a guard: `\'/\' if b == 0 => …`.',
      shows: 'Ok(3) Err("can\'t divide by 0") Err("? isn\'t a sign")',
      calls: [["apply(2, '+', 3)", 'Ok(5)'], ["apply(2, '-', 3)", 'Ok(-1)'], ["apply(-2, '*', 3)", 'Ok(-6)'], ["apply(0, '/', 3)", 'Ok(0)']],
    }),
    fnTask('easy', 'Are the brackets closed?', {
      prompt: 'Write `check_brackets(text: &str) -> Result<(), String>` for `(` and `)`. The reasons: `too many )`, as soon as one closes that was never opened, and `2 ( not closed`, with the right number, at the end.',
      write: "fn check_brackets(text: &str) -> Result<(), String> {\n    let mut open = 0;\n    for sign in text.chars() {\n        if sign == '(' {\n            open += 1;\n        }\n        if sign == ')' {\n            if open == 0 {\n                return Err(\"too many )\".to_string());\n            }\n            open -= 1;\n        }\n    }\n    if open > 0 {\n        return Err(format!(\"{open} ( not closed\"));\n    }\n    Ok(())\n}",
      main: 'for text in ["(1 + 2) * (3)", "1 + 2)", "((1 + 2"] {\n    println!("{:?}", check_brackets(text));\n}',
      hint: 'Count the open ones: up for `(`, and down for `)`.',
      shows: 'Ok(())\nErr("too many )")\nErr("2 ( not closed")',
      calls: [['check_brackets("")', 'Ok(())'], ['check_brackets(")(")', 'Err("too many )".to_string())']],
    }),
    fnTask('medium', 'Into pieces', {
      prompt: 'Write `tokens(text: &str) -> Result<Vec<Token>, String>`. Digits next to each other are one number. `+ - * / ( )` are signs. Spaces are skipped. Everything else: `unexpected x at 4`, with the place counted from 0. A number that is too large for an `i64` gives `the number at 0 is too large`, with the place where it begins.',
      above: '#[derive(Debug, Clone, Copy, PartialEq)]\nenum Token {\n    Number(i64),\n    Sign(char),\n}',
      write: "fn tokens(text: &str) -> Result<Vec<Token>, String> {\n    let signs: Vec<char> = text.chars().collect();\n    let mut result = Vec::new();\n    let mut i = 0;\n    while i < signs.len() {\n        match signs[i] {\n            ' ' => i += 1,\n            '+' | '-' | '*' | '/' | '(' | ')' => {\n                result.push(Token::Sign(signs[i]));\n                i += 1;\n            }\n            '0'..='9' => {\n                let start = i;\n                let mut digits = String::new();\n                while i < signs.len() && signs[i].is_ascii_digit() {\n                    digits.push(signs[i]);\n                    i += 1;\n                }\n                let n = digits.parse().map_err(|_| format!(\"the number at {start} is too large\"))?;\n                result.push(Token::Number(n));\n            }\n            other => return Err(format!(\"unexpected {other} at {i}\")),\n        }\n    }\n    Ok(result)\n}",
      main: 'println!("{:?}", tokens("12 + (3"));\nprintln!("{:?}", tokens("1 + x"));\nprintln!("{:?}", tokens("99999999999999999999"));',
      hint: 'Collect the characters in a `Vec<char>`, and go through it with a place `i` of your own. At a digit, an inner loop collects all digits that follow.',
      shows: 'Ok([Number(12), Sign(\'+\'), Sign(\'(\'), Number(3)])\nErr("unexpected x at 4")\nErr("the number at 0 is too large")',
      calls: [['tokens("")', 'Ok(vec![])'], ["tokens(\"7*8\")", "Ok(vec![Token::Number(7), Token::Sign('*'), Token::Number(8)])"], ['tokens("é")', 'Err("unexpected é at 0".to_string())']],
    }),
    fnTask('medium', 'First times, then plus', {
      prompt: 'Without brackets for now: write `calculate(text: &str) -> Result<i64, String>` for numbers, `+` and `*`, such as `2 + 3 * 4`. First cut at every `+`, then each part at every `*`. What is left must be a number: otherwise `\'x\' isn\'t a number`, with single quotes, and without spaces around.',
      write: "fn product(text: &str) -> Result<i64, String> {\n    let mut result = 1;\n    for part in text.split('*') {\n        let part = part.trim();\n        let n: i64 = part.parse().map_err(|_| format!(\"'{part}' isn't a number\"))?;\n        result *= n;\n    }\n    Ok(result)\n}\n\nfn calculate(text: &str) -> Result<i64, String> {\n    let mut sum = 0;\n    for part in text.split('+') {\n        sum += product(part)?;\n    }\n    Ok(sum)\n}",
      main: 'for text in ["2 + 3 * 4", "5", "2 * x + 1", "2 +"] {\n    println!("{:?}", calculate(text));\n}',
      hint: 'Two functions: `calculate` cuts at `+` and adds what `product` gives, and `product` cuts at `*`.',
      shows: 'Ok(14)\nOk(5)\nErr("\'x\' isn\'t a number")\nErr("\'\' isn\'t a number")',
      calls: [['calculate("2*2*2+1")', 'Ok(9)'], ['calculate("1+1+1*0")', 'Ok(2)'], ['calculate("")', 'Err("\'\' isn\'t a number".to_string())']],
    }),
    fnTask('hard', 'The whole order', {
      prompt: 'The pieces are ready: `tokens` is given as a list. Write the struct `Parser` with a list and a place, and the methods `sum`, `product` and `value`, each `(&mut self) -> Result<i64, String>`. `main` calls `calculate(tokens: Vec<Token>) -> Result<i64, String>`. A `value` is a number, a `-` before another value, or a bracket. The reasons: `something is missing at the end`, `unexpected )` for a sign in the wrong place, `a ) is missing`, `can\'t divide by 0`, and `the end was expected` if something is left over.',
      above: "#[derive(Debug, Clone, Copy, PartialEq)]\nenum Token {\n    Number(i64),\n    Sign(char),\n}\n\n// A simple helper for the tests: words with spaces in between\nfn list(text: &str) -> Vec<Token> {\n    let mut result = Vec::new();\n    for word in text.split_whitespace() {\n        result.push(match word.parse() {\n            Ok(n) => Token::Number(n),\n            Err(_) => Token::Sign(word.chars().next().unwrap_or(' ')),\n        });\n    }\n    result\n}",
      write: "struct Parser {\n    tokens: Vec<Token>,\n    place: usize,\n}\n\nimpl Parser {\n    fn peek(&self) -> Option<Token> {\n        self.tokens.get(self.place).copied()\n    }\n\n    fn sum(&mut self) -> Result<i64, String> {\n        let mut result = self.product()?;\n        while let Some(Token::Sign(sign @ ('+' | '-'))) = self.peek() {\n            self.place += 1;\n            let n = self.product()?;\n            if sign == '+' {\n                result += n;\n            } else {\n                result -= n;\n            }\n        }\n        Ok(result)\n    }\n\n    fn product(&mut self) -> Result<i64, String> {\n        let mut result = self.value()?;\n        while let Some(Token::Sign(sign @ ('*' | '/'))) = self.peek() {\n            self.place += 1;\n            let n = self.value()?;\n            if sign == '*' {\n                result *= n;\n            } else {\n                result = result.checked_div(n).ok_or(\"can't divide by 0\")?;\n            }\n        }\n        Ok(result)\n    }\n\n    fn value(&mut self) -> Result<i64, String> {\n        let token = self.peek().ok_or(\"something is missing at the end\")?;\n        self.place += 1;\n        match token {\n            Token::Number(n) => Ok(n),\n            Token::Sign('-') => Ok(-self.value()?),\n            Token::Sign('(') => {\n                let result = self.sum()?;\n                if self.peek() != Some(Token::Sign(')')) {\n                    return Err(\"a ) is missing\".to_string());\n                }\n                self.place += 1;\n                Ok(result)\n            }\n            Token::Sign(sign) => Err(format!(\"unexpected {sign}\")),\n        }\n    }\n}\n\nfn calculate(tokens: Vec<Token>) -> Result<i64, String> {\n    let mut parser = Parser { tokens, place: 0 };\n    let result = parser.sum()?;\n    if parser.peek().is_some() {\n        return Err(\"the end was expected\".to_string());\n    }\n    Ok(result)\n}",
      main: 'for text in ["2 + 3 * ( 4 - 1 )", "10 - 4 - 3", "- ( 2 + 1 ) * 2", "2 +", "2 * )", "( 1 + 2", "1 / 0", "1 2"] {\n    println!("{:?}", calculate(list(text)));\n}',
      hint: 'A helper `peek(&self) -> Option<Token>` looks at the next piece without taking it. `sum`: first a `product`, and as long as `+` or `-` follows, take it and one more `product`. `value` calls `sum` for a bracket.',
      shows: 'Ok(11)\nOk(3)\nOk(-6)\nErr("something is missing at the end")\nErr("unexpected )")\nErr("a ) is missing")\nErr("can\'t divide by 0")\nErr("the end was expected")',
      calls: [['calculate(vec![])', 'Err("something is missing at the end".to_string())'], ['calculate(list("7"))', 'Ok(7)'], ['calculate(list("12 / 2 / 3"))', 'Ok(2)'], ['calculate(list("( ( 5 ) )"))', 'Ok(5)'], ['calculate(list("2 - - 3"))', 'Ok(5)']],
    }),
    fnTask('expert', 'The calculator', {
      prompt: 'Now everything, from the typed line to the answer. Each line of the input is a formula with whole numbers, `+ - * /`, brackets, a `-` before a value, and spaces anywhere. Show the result, or two lines that point at the problem: a `^` under the place, and the reason. The formula itself isn\'t repeated.\n\n```text\n    ^ unexpected x\n```\n\nSo that is one line: as many spaces as the place says, `^`, a space, and the reason. The reasons: `unexpected x` (a character or sign that doesn\'t fit there), `too large` (a number or a result that doesn\'t fit into an `i64`, at the number or the sign), `can\'t divide by 0` (at the `/`), and, at the end of the line, `something is missing` or `a ) is missing`. Empty lines are skipped.',
      headers: ['std::io'],
      write: "struct Problem {\n    place: usize,\n    reason: String,\n}\n\nfn problem<T>(place: usize, reason: &str) -> Result<T, Problem> {\n    Err(Problem { place, reason: reason.to_string() })\n}\n\nstruct Parser {\n    signs: Vec<char>,\n    place: usize,\n}\n\nimpl Parser {\n    /// The next character that isn't a space\n    fn peek(&mut self) -> Option<char> {\n        while self.signs.get(self.place) == Some(&' ') {\n            self.place += 1;\n        }\n        self.signs.get(self.place).copied()\n    }\n\n    fn sum(&mut self) -> Result<i64, Problem> {\n        let mut result = self.product()?;\n        while let Some(sign @ ('+' | '-')) = self.peek() {\n            let place = self.place;\n            self.place += 1;\n            let n = self.product()?;\n            let next = if sign == '+' { result.checked_add(n) } else { result.checked_sub(n) };\n            let Some(next) = next else {\n                return problem(place, \"too large\");\n            };\n            result = next;\n        }\n        Ok(result)\n    }\n\n    fn product(&mut self) -> Result<i64, Problem> {\n        let mut result = self.value()?;\n        while let Some(sign @ ('*' | '/')) = self.peek() {\n            let place = self.place;\n            self.place += 1;\n            let n = self.value()?;\n            if sign == '/' && n == 0 {\n                return problem(place, \"can't divide by 0\");\n            }\n            let next = if sign == '*' { result.checked_mul(n) } else { result.checked_div(n) };\n            let Some(next) = next else {\n                return problem(place, \"too large\");\n            };\n            result = next;\n        }\n        Ok(result)\n    }\n\n    fn value(&mut self) -> Result<i64, Problem> {\n        let next = self.peek();\n        let place = self.place;\n        match next {\n            None => problem(place, \"something is missing\"),\n            Some('-') => {\n                self.place += 1;\n                match self.value()?.checked_neg() {\n                    Some(n) => Ok(n),\n                    None => problem(place, \"too large\"),\n                }\n            }\n            Some('(') => {\n                self.place += 1;\n                let result = self.sum()?;\n                match self.peek() {\n                    Some(')') => {\n                        self.place += 1;\n                        Ok(result)\n                    }\n                    Some(other) => problem(self.place, &format!(\"unexpected {other}\")),\n                    None => problem(self.place, \"a ) is missing\"),\n                }\n            }\n            Some('0'..='9') => {\n                while self.signs.get(self.place).is_some_and(|sign| sign.is_ascii_digit()) {\n                    self.place += 1;\n                }\n                let digits: String = self.signs[place..self.place].iter().collect();\n                digits.parse().or_else(|_| problem(place, \"too large\"))\n            }\n            Some(other) => problem(place, &format!(\"unexpected {other}\")),\n        }\n    }\n}\n\nfn answer(line: &str) -> String {\n    let mut parser = Parser { signs: line.trim_end().chars().collect(), place: 0 };\n    let result = match parser.sum() {\n        Ok(n) => match parser.peek() {\n            Some(other) => problem(parser.place, &format!(\"unexpected {other}\")),\n            None => Ok(n),\n        },\n        Err(e) => Err(e),\n    };\n    match result {\n        Ok(n) => n.to_string(),\n        Err(e) => format!(\"{}^ {}\", \" \".repeat(e.place), e.reason),\n    }\n}",
      main: 'for line in io::stdin().lines() {\n    let line = line.unwrap();\n    if !line.trim().is_empty() {\n        println!("{}", answer(&line));\n    }\n}',
      hint: '`main` calls `answer(line: &str) -> String`. Take the parser from the last challenge, but let it walk over the characters directly, so that it always knows its place. The error is a small struct with the place and the reason. Use `checked_add` and its friends. Remove the spaces at the end of the line first.',
      input: '2 + 3 * (4 - 1)\n2 + x\n10 / (5 - 5)\n(1 + 2\n7 +\n1 2\n',
      shows: "11\n    ^ unexpected x\n   ^ can't divide by 0\n      ^ a ) is missing\n   ^ something is missing\n  ^ unexpected 2",
      again: [{ input: '-(2+1)*2\n\n9223372036854775807 + 1\n99999999999999999999\n', shows: '-6\n                    ^ too large\n^ too large' }, { input: ')\n2 * * 3\n((7))\n', shows: '^ unexpected )\n    ^ unexpected *\n7' }],
    }),
  ],
  questions: [
    mc('What is a token?', ['One piece of the text, such as a number or a sign', 'A mistake', 'A line', 'The result'], 0, '`12 + 3` has three of them.'),
    mc('Why does `sum` call `product`, and not the other way round?', ['So multiplication is done before addition', 'It is shorter', 'product is faster', 'It doesn\'t matter'], 0, 'What is deeper is worked out first.'),
    mc('Why does `value` call `sum` for a bracket?', ['In brackets, there can be a whole formula again', 'To count the brackets', 'It is a mistake', 'Because sum is public'], 0, 'So brackets can go into each other as deep as you like.'),
    mc('A problem appears deep inside. How does it get to the top?', ['Each function hands it on with ?', 'With a panic', 'It is stored in a file', 'It is shown at once'], 0, 'Without any `match` on the way.'),
    mc('What does `peek` do?', ['It looks at the next piece without taking it', 'It takes the next piece', 'It goes one back', 'It counts the pieces'], 0, 'So a function can see whether the next sign is for it.', gives('Some(1) Some(1)', 'let mut it = [1, 2].into_iter().peekable();\nlet a = it.peek().copied();\nprintln!("{a:?} {:?}", it.next());')),
    mc('What is `10 - 4 - 3`, and what must the loop do for that?', ['3, it works from left to right', '9, it works from right to left', '3, it doesn\'t matter how', '9, minus comes last'], 0, 'First 10 - 4, and then minus 3.'),
  ],
})
