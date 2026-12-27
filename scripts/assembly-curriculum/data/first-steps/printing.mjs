// First steps: Printing. Numbers, characters and texts with ecall.
import { bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
const HELLO = `.data\nhello: .asciz "Hello!"\n\n.text\nla a0, hello\nli a7, 4\necall`
export default makeTopic({
  id: 'printing',
  title: 'Printing',
  paragraphs: [
    'A processor has no idea of screens, files or keyboards. For that, there is the **operating system**. With `ecall`, a program stops for a moment and hands over: the system does what `a7` asks for, and then the program goes on.',
    output('a7 = 1     print the number in a0\na7 = 4     print the text at the address in a0\na7 = 11    print the character in a0\na7 = 34    print a0 in hex\na7 = 10    end the program'),
    'These numbers belong to the simulator (many courses use the same ones). Linux has others, but the idea is the same: a number for the wish, and registers with everything it needs.',
    '**Characters are numbers.** `A` is 65, `a` is 97, and `0` is 48. The new line is 10. You can write them in single quotes:',
    code('li a0, \'A\'\nli a7, 11\necall'),
    '**Texts** are too long for a register. They are in the memory, in the part `.data`. `.asciz` puts all characters there, one after the other, and a 0 at the end. `la` ("load address") says where it begins:',
    code(HELLO),
    'The 0 at the end tells the system where to stop, just as in C.',
    '**Don\'t lose your numbers.** `a0` and `a7` are needed for each `ecall`. What you want to keep has to be somewhere else, for example in `s0` or `t0`:',
    code('li s0, 7\nmv a0, s0\nli a7, 1\necall\nli a0, 10\nli a7, 11\necall\naddi a0, s0, 1\nli a7, 1\necall'),
  ],
  sandboxCode: HELLO,
  sandboxSnippets: [
    snippet('A number', 'li a0, 42\nli a7, 1\necall'),
    snippet('Two lines', '.data\none: .asciz "First\\n"\ntwo: .asciz "Second"\n\n.text\nla a0, one\nli a7, 4\necall\nla a0, two\necall'),
    snippet('In hex', 'li a0, 255\nli a7, 34\necall'),
  ],
  readMore: WIKI('System_call', 'System calls'),
  challenges: [
    task('easy', 'Print a number', { prompt: 'Print the number in `t0`.', setup: 'li t0, 2026', starter: '# t0 is 2026\n', hint: 'It has to be in `a0`, and 1 in `a7`.', solution: 'mv a0, t0\nli a7, 1\necall', tests: [['2026', prints('2026')], ['Works with other numbers', starting({ t0: -4 }, prints('-4'))]] }),
    task('easy', 'Print a text', { prompt: 'Print the text `greeting`.', starter: '.data\ngreeting: .asciz "Good morning"\n\n.text\n', hint: '`la a0, greeting`, and 4 in `a7`.', solution: '.data\ngreeting: .asciz "Good morning"\n\n.text\nla a0, greeting\nli a7, 4\necall', tests: [['The text', prints('Good morning')], ['Whatever the text is', holding({ greeting: 'Hi there' }, prints('Hi there'))]] }),
    task('easy', 'One character', { prompt: 'Print an exclamation mark, as a character.', hint: '`\'!\'` in single quotes, and 11 in `a7`.', solution: 'li a0, \'!\'\nli a7, 11\necall', typedOk: true, tests: [['!', prints('!')]] }),
    task('medium', 'Two lines', { prompt: 'Print the number in `t0`, and the one in `t1` on the next line.', setup: 'li t0, 15\nli t1, 30', starter: '# t0 is 15, and t1 is 30\n', hint: 'Between them, print the character 10.', solution: `mv a0, t0\n${PRINT}\n${LINE}\nmv a0, t1\n${PRINT}`, tests: [['Two lines', prints('15\n30')], ['Works with other numbers', starting({ t0: 1, t1: 2 }, prints('1\n2'))]] }),
    task('medium', 'A sentence with a number', { prompt: 'Print `You are 12 years old`, with the number from `t0`. The two pieces of text are already there.', setup: 'li t0, 12', starter: '# t0 is 12\n.data\nbefore: .asciz "You are "\nbehind: .asciz " years old"\n\n.text\n', hint: 'Three times `ecall`: a text (4), a number (1), and a text (4).', solution: '.data\nbefore: .asciz "You are "\nbehind: .asciz " years old"\n\n.text\nla a0, before\nli a7, 4\necall\nmv a0, t0\nli a7, 1\necall\nla a0, behind\nli a7, 4\necall', tests: [['The sentence', prints('You are 12 years old')], ['Works with other numbers', starting({ t0: 40 }, prints('You are 40 years old'))]] }),
    task('medium', 'From a digit to a character', { prompt: '`t0` holds a digit from 0 to 9. Print it as a **character**, with 11 in `a7`. The digits stand one after the other: `0` is 48, `1` is 49 …', setup: 'li t0, 7', starter: '# t0 is 7\n', hint: 'Add `\'0\'`.', solution: 'addi a0, t0, \'0\'\nli a7, 11\necall', tests: [['7', prints('7')], ['Works with other digits', starting({ t0: 0 }, prints('0'))], ['As a character', matches('li\\s+a7\\s*,\\s*(11|0xb)\\b')]] }),
    task('hard', 'A capital letter', { prompt: '`t0` holds a small letter, such as `m`. Print it as a capital letter.', setup: 'li t0, \'m\'', starter: '# t0 is \'m\'\n', hint: '`a` is 97, and `A` is 65. The distance is the same for all letters.', solution: 'addi a0, t0, -32\nli a7, 11\necall', tests: [['M', prints('M')], ['Works with other letters', starting({ t0: 97 }, prints('A'))], ['And with the last one', starting({ t0: 122 }, prints('Z'))]] }),
    task('hard', 'The time', { prompt: '`t0` holds a number of minutes since midnight. Print the time, such as `13:05`: the minutes always have two digits, the hours only when they need them.', setup: 'li t0, 785', starter: '# t0 is 785\n', hint: 'Divide by 60. Then print the minutes as two digits: divided by 10, and what is left over.', solution: `li t1, 60\ndiv a0, t0, t1\n${PRINT}\nli a0, ':'\nli a7, 11\necall\nrem t2, t0, t1\nli t1, 10\ndiv a0, t2, t1\n${PRINT}\nrem a0, t2, t1\necall`, tests: [['13:05', prints('13:05')], ['Midnight', starting({ t0: 0 }, prints('0:00'))], ['Before noon', starting({ t0: 599 }, prints('9:59'))]] }),
    task('expert', 'The receipt', { prompt: 'Print a receipt. The price of one piece is in `t0`, in cents, and the number of pieces in `t1`. For 250 and 3, it is:\n\n`3 x 250`\n`Total: 750`', setup: 'li t0, 250\nli t1, 3', starter: '# t0 is 250, and t1 is 3\n.data\ntimes: .asciz " x "\ntotal: .asciz "\\nTotal: "\n\n.text\n', hint: '`total` already begins with a new line. Calculate with `mul`.', solution: `.data\ntimes: .asciz " x "\ntotal: .asciz "\\nTotal: "\n\n.text\nmv a0, t1\n${PRINT}\nla a0, times\nli a7, 4\necall\nmv a0, t0\n${PRINT}\nla a0, total\nli a7, 4\necall\nmul a0, t0, t1\n${PRINT}`, tests: [['The receipt', prints('3 x 250\nTotal: 750')], ['Works with other numbers', starting({ t0: 99, t1: 10 }, prints('10 x 99\nTotal: 990'))]] }),
    task('expert', 'Euros and cents', { prompt: 'Print the amount in `t0`, which is in cents, as euros: 1205 becomes `12.05`. There are always two digits behind the dot.', setup: 'li t0, 1205', starter: '# t0 is 1205\n', hint: 'Divide by 100 for the euros. The rest is printed as two digits, one by one.', solution: `li t1, 100\ndiv a0, t0, t1\n${PRINT}\nli a0, '.'\nli a7, 11\necall\nrem t2, t0, t1\nli t1, 10\ndiv a0, t2, t1\n${PRINT}\nrem a0, t2, t1\necall`, tests: [['12.05', prints('12.05')], ['Only cents', starting({ t0: 7 }, prints('0.07'))], ['No cents', starting({ t0: 9900 }, prints('99.00'))]] }),
  ],
  questions: [
    mc('Who really prints when you use `ecall`?', ['The operating system', 'The processor', 'The assembler', 'The register `a7`'], 0, 'The program only asks for it.'),
    mc('What does `a7` say?', ['What you want', 'Where the text is', 'How long it takes', 'Which screen you mean'], 0, '1 for a number, 4 for a text, and so on.'),
    mc('A program prints a text with 4 in `a7`. What is in `a0`?', ['The address of the text', 'The text itself', 'The length of the text', 'The first word'], 0, 'A whole text doesn\'t fit into a register.'),
    mc('How does the system know where a text ends?', ['There is a 0 behind it', 'By the quotes', 'By the full stop', 'It is always 80 characters long'], 0, '`.asciz` puts it there.'),
    mc('What does `li a0, \'A\'` put into `a0`?', ['65', 'A text', '1', 'An address'], 0, 'Every character has a number.', { code: 'li a0, \'A\'\nli a7, 1\necall', output: '65' }),
    mc('Which character has the number 10?', ['A new line', 'The space', 'The digit 1', 'The full stop'], 0, 'In C, it is `\\n`.', { code: 'li a0, \'\\n\'\nli a7, 1\necall', output: '10' }),
    mc('A number is in `a0`, and you print a new line. What is in `a0` then?', ['10', 'Still the number', '0', '11'], 0, 'So keep the number somewhere else.', { code: 'li a0, 5\nli a0, 10\nli a7, 1\necall', output: '10' }),
    mc('What does `la` do?', ['It puts an address into a register', 'It prints a text', 'It loads the text into a register', 'It ends the program'], 0, '"Load address".'),
    qShort('Which number does `\'0\'` have?', '48', 'The digits begin there, so `\'0\'` plus 5 is `\'5\'`.', { code: 'li a0, \'0\'\nli a7, 1\necall', output: '48' }),
  ],
})
