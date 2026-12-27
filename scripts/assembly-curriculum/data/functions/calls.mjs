// Functions: Calling. call, ret, and the way back in ra.
import { avoids, bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
const END = 'li a7, 10\necall'
const DOUBLE = `li a0, 21\ncall double\n${PRINT}\n${END}\n\ndouble:\nadd a0, a0, a0\nret`
export default makeTopic({
  id: 'calls',
  title: 'Calling a function',
  paragraphs: [
    'A function is a piece of code that you can use from several places. Jumping there is easy. But how does it find its way **back**, if it can be called from anywhere?',
    '**`call`** does two things: it notes in the register `ra` ("return address") where the program goes on, and then it jumps. **`ret`** jumps to the address in `ra`:',
    code(DOUBLE),
    '**What goes in, what comes out.** By agreement, the values for a function are in `a0`, `a1`, `a2` and so on, and its result is in `a0`. So `double(21)` is: put 21 into `a0`, call, and find 42 in `a0`.',
    '**End your program.** The functions stand below the main part. If the program doesn\'t stop before them, it runs right into the first function. `ecall` with 10 in `a7` ends it.',
    'In C, the same is:',
    output('int twice(int x) { return x + x; }\n\nint main(void) { printf("%d", twice(21)); }'),
    '**Why the agreement?** The processor doesn\'t care which registers you use. But if everybody keeps to the same rules, a function from a C compiler can be called by Rust, or by your assembly. This is the **calling convention**.',
    'In the challenges, the tests call your function by themselves, with several values. You don\'t need a main part there.',
  ],
  sandboxCode: DOUBLE,
  sandboxSnippets: [
    snippet('Called twice', `li a0, 5\ncall double\ncall double\n${PRINT}\n${END}\n\ndouble:\nadd a0, a0, a0\nret`),
    snippet('Without the end', '# This program has a mistake: after printing, it runs into the function.\nli a0, 21\ncall double\nli a7, 1\necall\n\ndouble:\nadd a0, a0, a0\nret'),
  ],
  readMore: WIKI('Calling_convention', 'Calling conventions'),
  challenges: [
    task('easy', 'The first function', { prompt: 'Write the function `triple`. It gets a number in `a0`, and gives back three times that number.', starter: 'triple:\n', hint: 'Calculate in a `t` register or right in `a0`, and end with `ret`.', solution: 'triple:\nadd t0, a0, a0\nadd a0, a0, t0\nret', tests: [returns(['triple', 5], 15), returns(['triple', -2], -6), returns(['triple', 0], 0)] }),
    task('easy', 'Two values', { prompt: 'Write the function `difference`. It gets two numbers in `a0` and `a1`, and gives back the first minus the second.', starter: 'difference:\n', hint: 'One instruction, and `ret`.', solution: 'difference:\nsub a0, a0, a1\nret', tests: [returns(['difference', 9, 4], 5), returns(['difference', 4, 9], -5)] }),
    task('easy', 'Call it', { prompt: 'The function `square` is ready. In the main part, call it with the number from `t0`, and print the result.', setup: 'li t0, 7', starter: `# t0 is 7\n# Your main part:\n\n\n${END}\n\nsquare:\nmul a0, a0, a0\nret`, hint: 'First `mv a0, t0`, then `call square`. After it, the result is already in `a0`.', solution: `mv a0, t0\ncall square\n${PRINT}\n${END}\n\nsquare:\nmul a0, a0, a0\nret`, tests: [['49', prints('49')], ['Another number', starting({ t0: 12 }, prints('144'))], ['It is called', matches('\\bcall\\s+square\\b')]] }),
    task('medium', 'From C', { prompt: 'Translate this function:\n\n`int price(int count, int each) { return count * each + 5; }`', starter: 'price:\n', hint: '`count` is in `a0`, and `each` in `a1`.', solution: 'price:\nmul a0, a0, a1\naddi a0, a0, 5\nret', tests: [returns(['price', 3, 10], 35), returns(['price', 0, 99], 5), returns(['price', 1, 1], 6)] }),
    task('medium', 'The larger one, as a function', { prompt: 'Write `max`. It gives back the larger of its two numbers.', starter: 'max:\n', hint: '`a0` is already the answer if it is larger or equal. Then jump right to `ret`.', solution: 'max:\nbge a0, a1, done\nmv a0, a1\ndone:\nret', tests: [returns(['max', 3, 8], 8), returns(['max', 8, 3], 8), returns(['max', -5, -2], -2), returns(['max', 4, 4], 4)] }),
    task('medium', 'With a loop', { prompt: 'Write `sum_to`. It gets a number, and gives back the sum of all numbers from 1 up to it. For 0, that is 0.', starter: 'sum_to:\n', hint: 'Collect in `t0`, count `a0` down, and copy the sum to `a0` at the end.', solution: 'sum_to:\nli t0, 0\nloop:\nblez a0, done\nadd t0, t0, a0\naddi a0, a0, -1\nj loop\ndone:\nmv a0, t0\nret', tests: [returns(['sum_to', 4], 10), returns(['sum_to', 0], 0), returns(['sum_to', 100], 5050)] }),
    task('hard', 'A list as a value', { prompt: 'Write `sum`. It gets the address of a list of words in `a0`, and how many there are in `a1`. It gives back their sum.', starter: '.data\nnumbers: .word 5, 8, 13, 21\n\n.text\nsum:\n', hint: 'A function doesn\'t get the whole list, only its address. That is why C needs the length as a second value.', solution: '.data\nnumbers: .word 5, 8, 13, 21\n\n.text\nsum:\nli t0, 0\nloop:\nblez a1, done\nlw t1, 0(a0)\nadd t0, t0, t1\naddi a0, a0, 4\naddi a1, a1, -1\nj loop\ndone:\nmv a0, t0\nret', tests: [returns(['sum', 'numbers', 4], 47), returns(['sum', 'numbers', 2], 13), returns(['sum', 'numbers', 0], 0), ['Another list', calling(['sum', 'numbers', 3], register('a0', 6), { numbers: [1, 2, 3, 4] })]] }),
    task('hard', 'The length of a text', { prompt: 'Write `length`. It gets the address of a text, and gives back how many characters it has, without the 0.', starter: '.data\ntext: .asciz "register"\n\n.text\nlength:\n', hint: 'Let one pointer walk to the 0. The length is the distance to where it began.', solution: '.data\ntext: .asciz "register"\n\n.text\nlength:\nmv t0, a0\nloop:\nlbu t1, 0(t0)\nbeqz t1, done\naddi t0, t0, 1\nj loop\ndone:\nsub a0, t0, a0\nret', tests: [returns(['length', 'text'], 8), ['An empty text', calling(['length', 'text'], register('a0', 0), { text: '' })], ['One character', calling(['length', 'text'], register('a0', 1), { text: 'a' })]] }),
    task('expert', 'Two results', { prompt: 'A function can give back two numbers: in `a0` and in `a1`. Write `divide`: it gets two numbers, and gives back the result of dividing them in `a0`, and what is left over in `a1`. If the second number is 0, both results are 0.', starter: 'divide:\n', hint: 'Don\'t overwrite `a0` before you have calculated both. Check for 0 at the beginning.', solution: 'divide:\nbeqz a1, zero_case\ndiv t0, a0, a1\nrem a1, a0, a1\nmv a0, t0\nret\nzero_case:\nli a0, 0\nret', tests: [returns(['divide', 17, 5], 3), ['The rest', calling(['divide', 17, 5], register('a1', 2))], returns(['divide', 7, 0], 0), ['The rest for 0', calling(['divide', 7, 0], register('a1', 0))]] }),
    task('expert', 'A function as a value', { prompt: 'An address of code is also just a number. `jalr ra, t0, 0` calls the function whose address is in `t0`. Write the main part: put the address of the function `twice` into `t0` if `t5` is 0, and that of `square` otherwise. Then call it with 9, using `jalr`, and print the result.', setup: 'li t5, 0', starter: `# t5 is 0\n# Your main part:\n\n\n${END}\n\ntwice:\nadd a0, a0, a0\nret\n\nsquare:\nmul a0, a0, a0\nret`, hint: '`la` also works for a place in the code. Choose the address first, and call only once.', solution: `la t0, twice\nbeqz t5, go\nla t0, square\ngo:\nli a0, 9\njalr ra, t0, 0\n${PRINT}\n${END}\n\ntwice:\nadd a0, a0, a0\nret\n\nsquare:\nmul a0, a0, a0\nret`, tests: [['twice', prints('18')], ['square', starting({ t5: 1 }, prints('81'))], ['With jalr', matches('\\bjalr\\b')]] }),
  ],
  questions: [
    mc('What does `call` do besides jumping?', ['It notes in `ra` where to come back', 'It empties all registers', 'It copies the function', 'It prints the result'], 0, 'That is the difference to `j`.'),
    mc('What does `ret` do?', ['It jumps to the address in `ra`', 'It ends the program', 'It gives back `ra`', 'It goes back to the first line'], 0, 'To the line behind the `call`.'),
    mc('Where does a function find its first value?', ['In `a0`', 'In `t0`', 'In `ra`', 'In `.data`'], 0, 'The next ones are in `a1`, `a2` and so on.'),
    mc('Where is the result?', ['In `a0`', 'In `ra`', 'In `a7`', 'In `t0`'], 0, 'By agreement.', { code: `li a0, 4\ncall f\n${PRINT}\n${END}\nf:\naddi a0, a0, 1\nret`, output: '5' }),
    mc('Why does the main part have to end before the first function?', ['Otherwise, the program runs into the function', 'Functions have to be in another file', 'The assembler demands it', 'Then it is faster'], 0, 'A label doesn\'t stop anything.'),
    mc('What does a function get if it works with a list?', ['The address of the list, and its length', 'All numbers in registers', 'Only the first number', 'The name of the list'], 0, 'So the list isn\'t copied.'),
    mc('What is a calling convention?', ['An agreement about who puts what into which register', 'A list of all functions', 'A rule of the processor', 'A meeting of programmers'], 0, 'That is why languages can call each other\'s functions.'),
    mc('Who decides that results are in `a0`?', ['People, by agreement', 'The processor', 'The memory', 'Each function for itself'], 0, 'Another register would work just as well, if everybody knew it.'),
    qShort('Which register holds the address to come back to?', 'ra', '"Return address".'),
  ],
})
