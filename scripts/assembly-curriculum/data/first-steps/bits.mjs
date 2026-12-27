// First steps: Bits and hex. The same 32 bits, written in three ways.
import { bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
export default makeTopic({
  id: 'bits',
  title: 'Bits and hex',
  paragraphs: [
    'A register has 32 **bits**, and each is 0 or 1. A number is only one way to read them. Above the registers, you can choose between **Numbers**, **Hex** and **Bits**: it is always the same content, only written in another way.',
    '**Binary.** From the right, the bits are worth 1, 2, 4, 8, 16 … So `1101` is 8 + 4 + 1 = 13. In code, you write `0b` in front of it:',
    code('li t0, 0b1101    # 13'),
    '**Hex.** Long rows of 0 and 1 are hard to read. In hex, one character stands for exactly four bits: 0 to 9, and then `a` to `f` for 10 to 15. It begins with `0x`:',
    code('li t0, 0xff      # 255: 1111 1111\nli t1, 0x10      # 16:  0001 0000'),
    '**Shifting.** `slli` ("shift left") moves all bits to the left, and zeros come in from the right. Each step doubles the number. `srli` moves them to the right, which halves it:',
    code('li t0, 5         # 101\nslli t1, t0, 1   # 1010 is 10\nslli t2, t0, 3   # 101000 is 40\nsrli t3, t0, 1   # 10 is 2'),
    'Shifting is faster than multiplying. That is why compilers turn `x * 8` into a shift by 3.',
    '**Less than zero.** If the first of the 32 bits is 1, the number is negative. -1 consists of ones only. To halve negative numbers, there is `srai` ("arithmetic"), which keeps the sign. `srli` would put a 0 in front, and make a large positive number of it:',
    code('li t0, -8\nsrai t1, t0, 1   # -4\nsrli t2, t0, 1   # 2147483644'),
    'The number doesn\'t know whether it is meant to have a sign. The **instruction** decides.',
  ],
  sandboxCode: 'li t0, 0b1101\nli t1, 0xff\nslli t2, t0, 4\nadd t3, t1, t2',
  sandboxSnippets: [
    snippet('Doubling', 'li t0, 1\nslli t0, t0, 1\nslli t0, t0, 1\nslli t0, t0, 1\nslli t0, t0, 1'),
    snippet('Minus one', 'li t0, -1\nsrli t1, t0, 28\nsrai t2, t0, 28'),
  ],
  readMore: WIKI('Hexadecimal', 'Hexadecimal numbers'),
  challenges: [
    task('easy', 'Written in bits', { prompt: 'Put the number with the bits `10110` into `t0`, and write it in binary.', hint: 'It begins with `0b`.', solution: 'li t0, 0b10110', typedOk: true, tests: [['t0 is 22', register('t0', 22)], ['Written in binary', matches('0b0*10110\\b')]] }),
    task('easy', 'Written in hex', { prompt: 'Put 255 into `t0`, and write it in hex.', hint: 'Eight ones are two characters in hex.', solution: 'li t0, 0xff', typedOk: true, tests: [['t0 is 255', register('t0', 255)], ['Written in hex', matches('0x0*ff\\b')]] }),
    task('easy', 'Times eight', { prompt: 'Multiply the number in `t0` by 8, with a single shift. The result goes into `t1`.', setup: 'li t0, 5', starter: '# t0 is 5\n', hint: 'Each step to the left doubles it. 8 is 2 * 2 * 2.', solution: 'slli t1, t0, 3', tests: [['5 times 8', register('t1', 40)], ['Works with other numbers', starting({ t0: -3 }, register('t1', -24))], ['With a shift', matches('\\bslli?\\b')]] }),
    task('medium', 'A quarter', { prompt: 'Divide the number in `t0` by 4, with a shift. The result goes into `t1`. It can be negative, too: -20 gives -5.', setup: 'li t0, 48', starter: '# t0 is 48\n', hint: 'Two steps to the right, and the sign has to stay: `srai`.', solution: 'srai t1, t0, 2', tests: [['A quarter of 48', register('t1', 12)], ['Less than zero', starting({ t0: -20 }, register('t1', -5))], ['With a shift', matches('\\bsrai?\\b')]] }),
    task('medium', 'Times ten, without mul', { prompt: 'Multiply the number in `t0` by 10, only with shifts and `add`: that is 8 times the number, plus 2 times the number. The result goes into `t1`.', setup: 'li t0, 7', starter: '# t0 is 7\n', hint: 'One shift by 3 into `t1`, another one by 1 into `t2`, and add them.', solution: 'slli t1, t0, 3\nslli t2, t0, 1\nadd t1, t1, t2', tests: [['10 times 7', register('t1', 70)], ['Works with other numbers', starting({ t0: 123 }, register('t1', 1230))], ['With a shift', matches('\\bslli?\\b')]] }),
    task('medium', 'Two in the power of', { prompt: '`t0` holds a number `n` from 0 to 30. Put 2 to the power of `n` into `t1`: for 5, that is 32. The instruction `sll t1, t2, t0` shifts by the number in a register.', setup: 'li t0, 5', starter: '# t0 is 5\n', hint: 'Shift a 1 to the left, `n` times.', solution: 'li t2, 1\nsll t1, t2, t0', tests: [['2 to the power of 5', register('t1', 32)], ['To the power of 0', starting({ t0: 0 }, register('t1', 1))], ['To the power of 20', starting({ t0: 20 }, register('t1', 1048576))]] }),
    task('hard', 'The upper half', { prompt: 'A register can hold two smaller numbers: one in its upper 16 bits, and one in its lower 16 bits. Get both out of `t0`: the upper one into `t1`, and the lower one into `t2`.', setup: 'li t0, 0x00070003', starter: '# t0 is 0x00070003: 7 and 3\n', hint: 'The upper one: shift right by 16. The lower one: shift left by 16, so that the upper one falls out, and back again.', solution: 'srli t1, t0, 16\nslli t2, t0, 16\nsrli t2, t2, 16', tests: [['The upper one', register('t1', 7)], ['The lower one', register('t2', 3)], ['Works with other numbers', starting({ t0: 0x01f40bb8 }, register('t2', 3000))], ['Large ones', starting({ t0: -65535 }, register('t1', 65535))]] }),
    task('hard', 'Pack a color', { prompt: 'A color consists of red (`t0`), green (`t1`) and blue (`t2`), each from 0 to 255. On web pages, it is one number: `0xRRGGBB`. Put it into `a0`.', setup: 'li t0, 0xff\nli t1, 0x80\nli t2, 0x10', starter: '# t0 is 0xff, t1 is 0x80, and t2 is 0x10\n', hint: 'Red goes 16 bits to the left, green 8. Then add up all three.', solution: 'slli a0, t0, 16\nslli t3, t1, 8\nadd a0, a0, t3\nadd a0, a0, t2', tests: [['0xff8010', register('a0', 0xff8010)], ['Another color', starting({ t0: 1, t1: 2, t2: 3 }, register('a0', 0x010203))]] }),
    task('expert', 'Even or odd', { prompt: 'Put 1 into `t1` if the number in `t0` is odd, and 0 if it is even. It also has to work for negative numbers. Use only shifts.', setup: 'li t0, 13', starter: '# t0 is 13\n', hint: 'The last bit decides. Shift left by 31, so that only this bit is left, and then all the way back.', solution: 'slli t1, t0, 31\nsrli t1, t1, 31', tests: [['13 is odd', register('t1', 1)], ['8 is even', starting({ t0: 8 }, register('t1', 0))], ['-3 is odd', starting({ t0: -3 }, register('t1', 1))], ['-4 is even', starting({ t0: -4 }, register('t1', 0))]] }),
    task('expert', 'Always positive', { prompt: 'Put the number in `t0` into `a0` without its sign: -9 becomes 9, and 9 stays 9. There is a trick without a jump: `srai t1, t0, 31` gives 0 for positive numbers, and -1 for negative ones. If you add this to the number, and then turn over all bits with `xor` and the same register, you are done.', setup: 'li t0, -9', starter: '# t0 is -9\n', hint: 'Three instructions: `srai`, `add` and `xor a0, a0, t1`.', solution: 'srai t1, t0, 31\nadd a0, t0, t1\nxor a0, a0, t1', tests: [['-9 becomes 9', register('a0', 9)], ['9 stays 9', starting({ t0: 9 }, register('a0', 9))], ['0 stays 0', starting({ t0: 0 }, register('a0', 0))], ['A large one', starting({ t0: -1000000 }, register('a0', 1000000))]] }),
  ],
  questions: [
    mc('Which number has the bits `1010`?', ['10', '1010', '5', '12'], 0, '8 + 2.', { code: 'li a0, 0b1010\nli a7, 1\necall', output: '10' }),
    mc('How many bits does one hex character stand for?', ['4', '1', '8', '16'], 0, 'That is why it fits so well.'),
    mc('What is `0x20`?', ['32', '20', '2', '200'], 0, '2 times 16.', { code: 'li a0, 0x20\nli a7, 1\necall', output: '32' }),
    mc('What does shifting to the left by 1 do to a number?', ['It doubles it', 'It halves it', 'It adds 1', 'It changes the sign'], 0, 'Every bit moves to a place that is worth twice as much.'),
    mc('How would a compiler write `x * 16`?', ['As a shift to the left by 4', 'As a shift to the left by 16', 'As 16 additions', 'As a loop'], 0, '2 to the power of 4 is 16.', { code: 'li t0, 3\nslli a0, t0, 4\nli a7, 1\necall', output: '48' }),
    mc('Which bits does -1 have?', ['Only ones', 'Only zeros', 'A one at the end', 'A one at the beginning'], 0, 'In hex, it is `0xffffffff`.', { code: 'li t0, -1\naddi a0, t0, 0\nli a7, 34\necall', output: '0xffffffff' }),
    mc('Why is there `srai` besides `srli`?', ['So that negative numbers stay negative', 'It is faster', 'It shifts to the left', 'For very small numbers'], 0, 'It fills up with the sign, and not with zeros.', { code: 'li t0, -8\nsrai a0, t0, 1\nli a7, 1\necall', output: '-4' }),
    mc('How does the processor know whether a register holds a number with a sign?', ['It doesn\'t know: the instruction decides', 'There is a mark on it', 'From its name', 'From the comment'], 0, 'The same bits can be read in both ways.'),
    qShort('Which number is `0b1111`? Write it as a normal number.', '15', '8 + 4 + 2 + 1.', { code: 'li a0, 0b1111\nli a7, 1\necall', output: '15' }),
  ],
})
