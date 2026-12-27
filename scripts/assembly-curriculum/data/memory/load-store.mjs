// Memory: Load and store. Variables in memory, with lw and sw.
import { avoids, bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
const COINS = (body) => `.data\ncoins: .word 40\n\n.text\n${body}`
export default makeTopic({
  id: 'load_store',
  title: 'Load and store',
  paragraphs: [
    'There are only 32 registers, but a computer has billions of bytes of memory. Everything that is large, or has to stay for longer, is there. A program gets it into a register, works with it, and puts it back.',
    '**Making room.** The part `.data` describes what is in memory at the start. `.word` stands for a number with 4 bytes, and the name in front of it is a **label**: it stands for the address.',
    code('.data\ncoins: .word 40\nlives: .word 3\n\n.text\nla a0, coins      # the address\nlw t0, 0(a0)      # the number there: 40'),
    '**Loading.** `lw t0, 0(a0)` ("load word") reads the number at the address in `a0`. The brackets mean "the memory at this place", like `*p` in C.',
    '**Storing.** `sw t0, 0(a0)` ("store word") writes the number from `t0` there. Careful: this is one of the few instructions where the target is at the **end**.',
    code(COINS('la a0, coins\nlw t0, 0(a0)\naddi t0, t0, 5\nsw t0, 0(a0)      # now 45 is in memory')),
    'These are three steps for what C writes as `coins += 5;`: load, calculate, store. RISC-V can\'t calculate in memory directly. That\'s why it is called a **load/store** architecture.',
    '**A register is only a copy.** After `lw`, you can change `t0` as much as you like: the memory stays the same until you store something. Forgetting `sw` is a common mistake.',
    '**Room for later.** `.space 8` makes room for 8 bytes, which are 0 at the start.',
    'Below the code, you see the memory next to the registers. What has just changed is marked.',
  ],
  sandboxCode: COINS('la a0, coins\nlw t0, 0(a0)\naddi t0, t0, 5\nsw t0, 0(a0)'),
  sandboxSnippets: [
    snippet('Forgotten to store', COINS('la a0, coins\nlw t0, 0(a0)\naddi t0, t0, 5\n# In memory, there are still 40 coins.')),
    snippet('Copy', '.data\nfrom: .word 77\nto: .word 0\n\n.text\nla a0, from\nla a1, to\nlw t0, 0(a0)\nsw t0, 0(a1)'),
  ],
  readMore: WIKI('Load%E2%80%93store_architecture', 'Load and store'),
  challenges: [
    task('easy', 'Get it', { prompt: 'Load the number `age` from memory into `t0`.', starter: '.data\nage: .word 12\n\n.text\n', hint: 'First its address with `la`, then the number with `lw`.', solution: '.data\nage: .word 12\n\n.text\nla a0, age\nlw t0, 0(a0)', tests: [['t0 is 12', register('t0', 12)], ['Works with other numbers', holding({ age: [70] }, register('t0', 70))]] }),
    task('easy', 'Put it there', { prompt: 'Store the number in `t0` at `score`.', setup: 'li t0, 250', starter: '# t0 is 250\n.data\nscore: .word 0\n\n.text\n', hint: '`sw t0, 0(…)`, with the register that holds the address.', solution: '.data\nscore: .word 0\n\n.text\nla a0, score\nsw t0, 0(a0)', tests: [['250 is in memory', words('score', 250)], ['Works with other numbers', starting({ t0: -8 }, words('score', -8))]] }),
    task('easy', 'One life less', { prompt: 'Take 1 away from `lives`, in memory.', starter: '.data\nlives: .word 3\n\n.text\n', hint: 'Load, calculate, store.', solution: '.data\nlives: .word 3\n\n.text\nla a0, lives\nlw t0, 0(a0)\naddi t0, t0, -1\nsw t0, 0(a0)', tests: [['2 lives', words('lives', 2)], ['Works with other numbers', holding({ lives: [9] }, words('lives', 8))]] }),
    task('medium', 'What is missing?', { prompt: 'This program should double the number at `price`, but in memory, nothing changes. Repair it.', starter: '.data\nprice: .word 15\n\n.text\nla a0, price\nlw t0, 0(a0)\nadd t0, t0, t0\n', hint: 'The register is only a copy.', solution: '.data\nprice: .word 15\n\n.text\nla a0, price\nlw t0, 0(a0)\nadd t0, t0, t0\nsw t0, 0(a0)', tests: [['30', words('price', 30)], ['Works with other numbers', holding({ price: [4] }, words('price', 8))]] }),
    task('medium', 'Copy', { prompt: 'Copy the number at `from` to `to`. `from` stays as it is.', starter: '.data\nfrom: .word 77\nto: .word 0\n\n.text\n', hint: 'There is no instruction from memory to memory. The number has to go through a register.', solution: '.data\nfrom: .word 77\nto: .word 0\n\n.text\nla a0, from\nla a1, to\nlw t0, 0(a0)\nsw t0, 0(a1)', tests: [['to is 77', words('to', 77)], ['from is still there', words('from', 77)], ['Works with other numbers', holding({ from: [5] }, words('to', 5))]] }),
    task('medium', 'From C, with memory', { prompt: 'Translate: `total = price * count;` All three are in memory.', starter: '.data\nprice: .word 250\ncount: .word 4\ntotal: .word 0\n\n.text\n', hint: 'Load two numbers into two registers, `mul`, and store the result at `total`.', solution: '.data\nprice: .word 250\ncount: .word 4\ntotal: .word 0\n\n.text\nla a0, price\nlw t0, 0(a0)\nla a0, count\nlw t1, 0(a0)\nmul t0, t0, t1\nla a0, total\nsw t0, 0(a0)', tests: [['1000', words('total', 1000)], ['Works with other numbers', holding({ price: [3], count: [7] }, words('total', 21))]] }),
    task('hard', 'Swap in memory', { prompt: 'Swap the numbers at `left` and `right`.', starter: '.data\nleft: .word 1\nright: .word 2\n\n.text\n', hint: 'Load both of them first, into two registers. Then you don\'t need a third one.', solution: '.data\nleft: .word 1\nright: .word 2\n\n.text\nla a0, left\nla a1, right\nlw t0, 0(a0)\nlw t1, 0(a1)\nsw t1, 0(a0)\nsw t0, 0(a1)', tests: [['left', words('left', 2)], ['right', words('right', 1)], ['Works with other numbers', holding({ left: [-6], right: [40] }, words('right', -6))]] }),
    task('hard', 'Pay', { prompt: 'Move the amount in `t0` from the account `ada` to the account `tim`. Then print the new balance of `tim`.', setup: 'li t0, 30', starter: '# t0 is 30\n.data\nada: .word 100\ntim: .word 5\n\n.text\n', hint: 'Load, calculate and store, twice. After that, the number for `ecall` has to be in `a0`.', solution: `.data\nada: .word 100\ntim: .word 5\n\n.text\nla a1, ada\nlw t1, 0(a1)\nsub t1, t1, t0\nsw t1, 0(a1)\nla a1, tim\nlw t1, 0(a1)\nadd t1, t1, t0\nsw t1, 0(a1)\nmv a0, t1\n${PRINT}`, tests: [['Ada has 70', words('ada', 70)], ['Tim has 35', words('tim', 35)], ['It is printed', prints('35')], ['Works with other numbers', starting({ t0: 99 }, words('ada', 1))]] }),
    task('expert', 'Move them around', { prompt: 'Three numbers move one place on: what is at `a` goes to `b`, what is at `b` goes to `c`, and what is at `c` goes to `a`.', starter: '.data\na: .word 1\nb: .word 2\nc: .word 3\n\n.text\n', hint: 'If you load all three before you store anything, nothing can get lost.', solution: '.data\na: .word 1\nb: .word 2\nc: .word 3\n\n.text\nla a0, a\nla a1, b\nla a2, c\nlw t0, 0(a0)\nlw t1, 0(a1)\nlw t2, 0(a2)\nsw t2, 0(a0)\nsw t0, 0(a1)\nsw t1, 0(a2)', tests: [['a', words('a', 3)], ['b', words('b', 1)], ['c', words('c', 2)], ['Works with other numbers', holding({ a: [10], b: [20], c: [30] }, words('a', 30))]] }),
    task('expert', 'The next ticket', { prompt: 'A machine gives out numbers. `next` holds the number of the next ticket. Put this number into `a0`, and count `next` up. After ticket 99, it starts again with 0. Try it with `rem`, and without a jump.', starter: '.data\nnext: .word 41\n\n.text\n', hint: 'The new number is (old + 1) `rem` 100.', solution: '.data\nnext: .word 41\n\n.text\nla a1, next\nlw a0, 0(a1)\naddi t0, a0, 1\nli t1, 100\nrem t0, t0, t1\nsw t0, 0(a1)', tests: [['The ticket is 41', register('a0', 41)], ['The next one is 42', words('next', 42)], ['Ticket 99', holding({ next: [99] }, register('a0', 99))], ['Then 0 again', holding({ next: [99] }, words('next', 0))]] }),
  ],
  questions: [
    mc('What does `la a0, coins` put into `a0`?', ['The address of `coins`', 'The number at `coins`', 'The name of `coins`', 'Always 0'], 0, 'For the number, you need `lw` as well.', { code: '.data\ncoins: .word 40\n.text\nla a0, coins\nli a7, 34\necall', output: '0x10010000' }),
    mc('Which instruction writes to memory?', ['`sw`', '`lw`', '`la`', '`mv`'], 0, '"Store word".'),
    mc('In `sw t0, 0(a0)`, where does the number go?', ['To the address in `a0`', 'Into `t0`', 'Into `a0`', 'To the screen'], 0, 'The target is at the end here.'),
    mc('Why does `coins += 5;` need three steps?', ['RISC-V only calculates in registers', 'C is old', '5 is a large number', 'The memory is full'], 0, 'Load, calculate, store.'),
    mc('You load a number into `t0`, and add 1 to `t0`. What is in memory?', ['Still the old number', 'The new number', '0', 'Both numbers'], 0, 'The register is a copy.', { code: '.data\nn: .word 7\n.text\nla a1, n\nlw t0, 0(a1)\naddi t0, t0, 1\nlw a0, 0(a1)\nli a7, 1\necall', output: '7' }),
    mc('How many bytes does a `.word` take?', ['4', '1', '2', '32'], 0, '4 times 8 bits are 32 bits, as much as a register.'),
    mc('What is in the memory made by `.space 8`?', ['Only zeros', 'Eight spaces', 'Nothing can be read there', 'The number 8'], 0, 'Eight bytes that you can fill later.', { code: '.data\nroom: .space 8\n.text\nla a1, room\nlw a0, 4(a1)\nli a7, 1\necall', output: '0' }),
    mc('What is like `lw t0, 0(a0)` in C?', ['`t0 = *a0;`', '`t0 = a0;`', '`*t0 = a0;`', '`t0 = &a0;`'], 0, 'It follows the address.'),
    qShort('Which instruction loads a word from memory? Only its name.', 'lw', '"Load word".'),
  ],
})
