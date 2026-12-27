// First steps side quest: The clock. Seconds become hours, minutes and seconds, packed into one register.
import { bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
const TWO = (r) => `div a0, ${r}, t6\n${PRINT}\nrem a0, ${r}, t6\necall`
export default makeProject('easy', {
  id: 'proj_clock',
  title: 'The clock',
  paragraphs: [
    'Many small devices have very little memory, so they pack several numbers into one register. A clock needs an hour (0 to 23), a minute and a second (0 to 59). 6 bits are enough for a number up to 63, so the whole time fits into 17 bits:',
    output('hhhhh mmmmmm ssssss'),
    'The seconds are in the last 6 bits, the minutes in the 6 bits before, and the hours in front of them.',
    'In this side quest, you build such a clock: from seconds to a time, into a packed number, out of it again, and on to the screen.',
    code('li t0, 13        # hours\nli t1, 5         # minutes\nli t2, 9         # seconds\nslli a0, t0, 12\nslli t3, t1, 6\nor a0, a0, t3\nor a0, a0, t2'),
  ],
  sandboxCode: 'li t0, 13\nli t1, 5\nli t2, 9\nslli a0, t0, 12\nslli t3, t1, 6\nor a0, a0, t3\nor a0, a0, t2',
  sandboxSnippets: [snippet('The seconds', 'li a0, 53577\nandi t2, a0, 63')],
  readMore: WIKI('Bit_field', 'Bit fields'),
  challenges: [
    task('easy', 'Hours, minutes, seconds', { prompt: '`a0` holds the seconds since midnight. Put the hours into `t0`, the minutes into `t1`, and the seconds into `t2`.', setup: 'li a0, 47109', starter: '# a0 is 47109: 13:05:09\n', hint: 'Hours: divided by 3600. Take what is left over, and divide it by 60.', solution: 'li t3, 3600\ndiv t0, a0, t3\nrem t4, a0, t3\nli t3, 60\ndiv t1, t4, t3\nrem t2, t4, t3', tests: [['13 hours', register('t0', 13)], ['5 minutes', register('t1', 5)], ['9 seconds', register('t2', 9)], ['The last second of the day', starting({ a0: 86399 }, register('t1', 59))]] }),
    task('medium', 'Pack it', { prompt: 'Pack the hours (`t0`), minutes (`t1`) and seconds (`t2`) into `a0`, as in the lesson.', setup: 'li t0, 13\nli t1, 5\nli t2, 9', starter: '# t0 is 13, t1 is 5, and t2 is 9\n', hint: 'The hours go 12 bits to the left, the minutes 6.', solution: 'slli a0, t0, 12\nslli t3, t1, 6\nor a0, a0, t3\nor a0, a0, t2', tests: [['13:05:09', register('a0', 13 * 4096 + 5 * 64 + 9)], ['23:59:58', starting({ t0: 23, t1: 59, t2: 58 }, register('a0', 23 * 4096 + 59 * 64 + 58))]] }),
    task('hard', 'Unpack it', { prompt: '`a0` holds a packed time. Put the hours into `t0`, the minutes into `t1`, and the seconds into `t2`.', setup: `li a0, ${13 * 4096 + 5 * 64 + 9}`, starter: '# a0 is a packed 13:05:09\n', hint: 'Shift to the right, and keep only the last 6 bits with `andi` and 63.', solution: 'srli t0, a0, 12\nsrli t1, a0, 6\nandi t1, t1, 63\nandi t2, a0, 63', tests: [['The hours', register('t0', 13)], ['The minutes', register('t1', 5)], ['The seconds', register('t2', 9)], ['Another time', starting({ a0: 23 * 4096 + 59 * 64 + 58 }, register('t1', 59))]] }),
    task('expert', 'On the screen', { prompt: '`a0` holds a packed time. Print it with two digits for each part: `13:05:09`.', setup: `li a0, ${13 * 4096 + 5 * 64 + 9}`, starter: '# a0 is a packed 13:05:09\n', hint: 'Unpack it first, because `a0` is needed for printing. Two digits are `div` and `rem` with 10.', solution: `srli t0, a0, 12\nsrli t1, a0, 6\nandi t1, t1, 63\nandi t2, a0, 63\nli t6, 10\n${TWO('t0')}\nli a0, ':'\nli a7, 11\necall\n${TWO('t1')}\nli a0, ':'\nli a7, 11\necall\n${TWO('t2')}`, tests: [['13:05:09', prints('13:05:09')], ['Early in the morning', starting({ a0: 6 * 4096 + 7 }, prints('06:00:07'))], ['Late', starting({ a0: 23 * 4096 + 59 * 64 + 58 }, prints('23:59:58'))]] }),
  ],
  questions: [
    mc('Why are 6 bits enough for the minutes?', ['They can hold numbers up to 63', 'A minute has 6 seconds', 'There are 6 digits', 'They can hold numbers up to 100'], 0, '2 to the power of 6 is 64 numbers: 0 to 63.'),
    mc('Why pack several numbers into one register?', ['It needs less room', 'It is easier to read', 'The processor demands it', 'So that nobody can change it'], 0, 'Small devices and network packets do it.'),
    mc('What does `andi t2, a0, 63` keep?', ['The last 6 bits', 'The first 6 bits', '63 bits', 'Only bit 63'], 0, '63 is `111111`.', { code: 'li t0, 0b1010000101\nandi a0, t0, 63\nli a7, 1\necall', output: '5' }),
    mc('How do you get the hours out?', ['Shift to the right by 12', 'Shift to the left by 12', 'Divide by 24', '`andi` with 12'], 0, 'Then the minutes and seconds fall out.', { code: 'li t0, 53577\nsrli a0, t0, 12\nli a7, 1\necall', output: '13' }),
    qShort('How many seconds does an hour have?', '3600', '60 times 60.'),
  ],
})
