// First steps: Calculating. Multiplying, dividing, the rest, and what 32 bits can hold.
import { bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
export default makeTopic({
  id: 'calculating',
  title: 'Calculating',
  paragraphs: [
    'A processor can add, subtract, multiply and divide. Each of these is one instruction, and each has exactly two numbers to work with.',
    code('li t0, 17\nli t1, 5\nmul t2, t0, t1    # 85\ndiv t3, t0, t1    # 3\nrem t4, t0, t1    # 2'),
    '`div` only gives whole numbers: 17 / 5 is 3. What is left over comes from `rem` ("remainder"), like `%` in C.',
    '**One step at a time.** A longer calculation has to be taken apart. The results in between need registers of their own:',
    output('C:         area = (a + b) * h / 2;\n\nAssembly:  add t3, t0, t1\n           mul t3, t3, t2\n           li t4, 2\n           div t3, t3, t4'),
    'There is no `muli` and no `divi`: a number has to be in a register first. For `add`, there is `addi`, because it is needed all the time.',
    '**The zero register.** `zero` is always 0, whatever you write into it. It is surprisingly useful: `sub t0, zero, t1` gives the negative number, and that is what the short form `neg t0, t1` stands for.',
    '**32 bits.** A register can hold numbers from -2147483648 to 2147483647. What is too large starts again from the other end, without any warning:',
    code('li t0, 2147483647\naddi t0, t0, 1    # -2147483648'),
    '**Dividing by zero** is no error on this processor: `div` gives -1. On x86, the program would crash. In C, it is undefined, and now you know why: C leaves it to the processor.',
  ],
  sandboxCode: 'li t0, 17\nli t1, 5\nmul t2, t0, t1\ndiv t3, t0, t1\nrem t4, t0, t1',
  sandboxSnippets: [
    snippet('Too large', 'li t0, 2147483647\naddi t0, t0, 1'),
    snippet('Divide by zero', 'li t0, 7\ndiv t1, t0, zero\nrem t2, t0, zero'),
    snippet('Less than zero', 'li t0, -17\nli t1, 5\ndiv t2, t0, t1\nrem t3, t0, t1'),
  ],
  readMore: WIKI('Integer_overflow', 'Integer overflow'),
  challenges: [
    task('easy', 'Multiply', {
      prompt: 'A box holds `t0` bottles, and there are `t1` boxes. Put the number of all bottles into `t2`.',
      setup: 'li t0, 6\nli t1, 12', starter: '# t0 is 6, and t1 is 12\n', hint: '`mul`, with the result first.',
      solution: 'mul t2, t0, t1',
      tests: [['6 times 12', register('t2', 72)], ['Works with other numbers', starting({ t0: 24, t1: 3 }, register('t2', 72))], ['And with these', starting({ t0: 5, t1: 5 }, register('t2', 25))]],
    }),
    task('easy', 'Share fairly', {
      prompt: '`t0` sweets are shared between `t1` children. Put into `t2` how many each of them gets, and into `t3` how many are left over.',
      setup: 'li t0, 23\nli t1, 4', starter: '# t0 is 23, and t1 is 4\n', hint: '`div` for the first, `rem` for the second.',
      solution: 'div t2, t0, t1\nrem t3, t0, t1',
      tests: [['Each gets 5', register('t2', 5)], ['3 are left', register('t3', 3)], ['Works with other numbers', starting({ t0: 30, t1: 7 }, register('t3', 2))]],
    }),
    task('easy', 'The other sign', {
      prompt: 'Turn the number in `a0` into its opposite: 8 becomes -8, and -3 becomes 3.',
      setup: 'li a0, 8', starter: '# a0 is 8\n', hint: '`neg a0, a0`, or take it away from `zero`.',
      solution: 'neg a0, a0',
      tests: [['8 becomes -8', register('a0', -8)], ['-3 becomes 3', starting({ a0: -3 }, register('a0', 3))]],
    }),
    task('medium', 'Minutes', {
      prompt: '`t0` holds a number of minutes. Put the full hours into `t1`, and the minutes that are left into `t2`.',
      setup: 'li t0, 135', starter: '# t0 is 135\n', hint: 'Put 60 into a register first, for example into `t3`.',
      solution: 'li t3, 60\ndiv t1, t0, t3\nrem t2, t0, t3',
      tests: [['2 hours', register('t1', 2)], ['15 minutes', register('t2', 15)], ['Less than an hour', starting({ t0: 59 }, register('t1', 0))], ['Works with other numbers', starting({ t0: 200 }, register('t2', 20))]],
    }),
    task('medium', 'The triangle', {
      prompt: 'Translate: `area = width * height / 2;` The width is in `t0`, the height in `t1`. The area goes into `t2`.',
      setup: 'li t0, 10\nli t1, 7', starter: '# t0 is 10, and t1 is 7\n', hint: 'First `mul`, then put 2 into a register, then `div`.',
      solution: 'mul t2, t0, t1\nli t3, 2\ndiv t2, t2, t3',
      tests: [['10 * 7 / 2', register('t2', 35)], ['Multiply before you divide', starting({ t0: 5, t1: 5 }, register('t2', 12))]],
    }),
    task('medium', 'Celsius', {
      prompt: '`a0` holds a temperature in Fahrenheit. Turn it into Celsius, also in `a0`: `(f - 32) * 5 / 9`.',
      setup: 'li a0, 212', starter: '# a0 is 212\n', hint: 'Taking 32 away is `addi` with `-32`.',
      solution: 'addi a0, a0, -32\nli t0, 5\nmul a0, a0, t0\nli t0, 9\ndiv a0, a0, t0',
      tests: [['212 is 100', register('a0', 100)], ['32 is 0', starting({ a0: 32 }, register('a0', 0))], ['14 is -10', starting({ a0: 14 }, register('a0', -10))]],
    }),
    task('hard', 'The last digit, and the others', {
      prompt: 'Put the last digit of the number in `t0` into `t1`, and the number without it into `t2`: 4207 becomes 7 and 420.',
      setup: 'li t0, 4207', starter: '# t0 is 4207\n', hint: 'What is left over when you divide by 10?',
      solution: 'li t3, 10\nrem t1, t0, t3\ndiv t2, t0, t3',
      tests: [['The last digit', register('t1', 7)], ['The others', register('t2', 420)], ['Works with other numbers', starting({ t0: 95 }, register('t1', 5))], ['Only one digit', starting({ t0: 8 }, register('t2', 0))]],
    }),
    task('hard', 'A date as a number', {
      prompt: 'A date is in `t0` (day), `t1` (month) and `t2` (year). Put it into `a0` as one number: 24, 12 and 2026 become `20261224`.',
      setup: 'li t0, 24\nli t1, 12\nli t2, 2026', starter: '# t0 is 24, t1 is 12, and t2 is 2026\n', hint: 'Year times 100, plus the month. All of that times 100, plus the day.',
      solution: 'li t3, 100\nmul a0, t2, t3\nadd a0, a0, t1\nmul a0, a0, t3\nadd a0, a0, t0',
      tests: [['24 December 2026', register('a0', 20261224)], ['1 February 1999', starting({ t0: 1, t1: 2, t2: 1999 }, register('a0', 19990201))]],
    }),
    task('expert', 'Round, and don\'t cut off', {
      prompt: '`div` cuts off: 17 / 5 is 3.4, and gives 3, but 19 / 5 is 3.8, and gives 3 as well. Divide `t0` by `t1` and put the **rounded** result into `t2`: 3 for the first, and 4 for the second. Both numbers are larger than 0.',
      setup: 'li t0, 19\nli t1, 5', starter: '# t0 is 19, and t1 is 5\n', hint: 'Add half of `t1` to `t0` before you divide.',
      solution: 'li t3, 2\ndiv t3, t1, t3\nadd t2, t0, t3\ndiv t2, t2, t1',
      tests: [['19 / 5 gives 4', register('t2', 4)], ['17 / 5 gives 3', starting({ t0: 17, t1: 5 }, register('t2', 3))], ['Exactly half goes up', starting({ t0: 10, t1: 4 }, register('t2', 3))], ['No rest', starting({ t0: 12, t1: 4 }, register('t2', 3))]],
    }),
    task('expert', 'The digit sum', {
      prompt: 'The number in `t0` has exactly three digits. Add them up in `a0`: 527 gives 5 + 2 + 7 = 14. You don\'t need a loop.',
      setup: 'li t0, 527', starter: '# t0 is 527\n', hint: 'The last digit with `rem`, then take it off with `div`. What is left at the end is the first digit.',
      solution: 'li t1, 10\nrem a0, t0, t1\ndiv t0, t0, t1\nrem t2, t0, t1\nadd a0, a0, t2\ndiv t0, t0, t1\nadd a0, a0, t0',
      tests: [['5 + 2 + 7', register('a0', 14)], ['9 + 0 + 4', starting({ t0: 904 }, register('a0', 13))], ['1 + 0 + 0', starting({ t0: 100 }, register('a0', 1))]],
    }),
  ],
  questions: [
    mc('What does `div` give for 17 and 5?', ['3', '3.4', '2', '4'], 0, 'Only whole numbers. The rest comes from `rem`.', { code: 'li t0, 17\nli t1, 5\ndiv a0, t0, t1\nli a7, 1\necall', output: '3' }),
    mc('And `rem`, for the same numbers?', ['2', '3', '0.4', '5'], 0, '3 times 5 is 15, and 2 are left.', { code: 'li t0, 17\nli t1, 5\nrem a0, t0, t1\nli a7, 1\necall', output: '2' }),
    mc('How do you multiply `t0` by 10?', ['Put 10 into a register, and use `mul`', '`muli t0, t0, 10`', '`mul t0, t0, 10`', '`add t0, 10`'], 0, 'There is no `mul` with a number in it.'),
    mc('What is in `zero` after `li zero, 5`?', ['0', '5', 'Nothing', 'An error'], 0, 'It can\'t be changed.', { code: 'li zero, 5\nmv a0, zero\nli a7, 1\necall', output: '0' }),
    mc('What happens when a result is larger than 2147483647?', ['It starts again from the smallest number', 'The program stops', 'It stays at 2147483647', 'The register grows'], 0, 'Without any warning.', { code: 'li t0, 2147483647\naddi a0, t0, 1\nli a7, 1\necall', output: '-2147483648' }),
    mc('What does RISC-V do when you divide by zero?', ['`div` gives -1', 'The program crashes', 'It gives 0', 'The computer turns off'], 0, 'Other processors do something else, so C says that it is undefined.', { code: 'li t0, 7\ndiv a0, t0, zero\nli a7, 1\necall', output: '-1' }),
    mc('Why does `a = b * c + d;` need two instructions?', ['Each one only does a single calculation', 'C is slower', 'Because of the semicolon', 'One is for printing'], 0, 'First `mul`, then `add`.'),
    mc('What does `neg t0, t1` stand for?', ['`sub t0, zero, t1`', '`sub t0, t1, zero`', '`addi t0, t1, -1`', '`not t0, t1`'], 0, '0 minus the number.'),
    qShort('What does `rem` give for 60 and 7?', '4', '8 times 7 is 56, and 4 are left.', { code: 'li t0, 60\nli t1, 7\nrem a0, t0, t1\nli a7, 1\necall', output: '4' }),
  ],
})
