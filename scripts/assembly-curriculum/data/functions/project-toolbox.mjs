// Functions side quest: Your own library. Small functions for printing and texts that work together.
import { avoids, bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
const END = 'li a7, 10\necall'
const PRINT_TEXT = 'print_text:\nli a7, 4\necall\nret'
const LINE_FN = 'new_line:\nli a0, 10\nli a7, 11\necall\nret'
const LIST_SETUP = '.data\nlist: .word 4, 8, 15\ncomma: .asciz ", "\n\n.text\n'
export default makeProject('medium', {
  id: 'proj_toolbox',
  title: 'Your own library',
  paragraphs: [
    'Every language comes with a library: functions that somebody has written so that you don\'t have to. In this side quest, you build a small one, and each new function uses the ones before.',
    'A good library function does one thing, keeps to the calling convention, and can deal with empty lists and texts.',
    code(`li a0, 7\ncall print_number\ncall new_line\nli a0, 8\ncall print_number\n${END}\n\nprint_number:\nli a7, 1\necall\nret\n\n${LINE_FN}`),
    'In the last challenge, all of them work together, and you see how a few lines in the main part are enough, once the tools are there.',
  ],
  sandboxCode: `li a0, 7\ncall print_number\ncall new_line\nli a0, 8\ncall print_number\n${END}\n\nprint_number:\nli a7, 1\necall\nret\n\n${LINE_FN}`,
  sandboxSnippets: [snippet('A text', `.data\nhello: .asciz "Hello"\n\n.text\nla a0, hello\ncall print_text\n${END}\n\n${PRINT_TEXT}`)],
  readMore: WIKI('C_standard_library', 'The library of C'),
  challenges: [
    task('easy', 'Print a line', { prompt: 'Write `print_line`. It prints the number in `a0`, and then a new line.', starter: 'print_line:\n', hint: 'Two `ecall`. It calls no other function, so nothing has to be saved.', solution: `print_line:\n${PRINT}\n${LINE}\nret`, tests: [['7', calling(['print_line', 7], JSON.stringify({ prints: '7' }))], ['-12', calling(['print_line', -12], prints('-12'))], ['There is a new line', matches('li\\s+a7\\s*,\\s*(11|4)\\b')]] }),
    task('medium', 'Print many times', { prompt: 'Write `repeat`. It gets a character in `a0` and a number in `a1`, and prints the character that many times. For 0 or less, it prints nothing.', starter: 'repeat:\n', hint: '`a0` already holds the character, and `ecall` doesn\'t change it here.', solution: 'repeat:\nli a7, 11\nloop:\nblez a1, done\necall\naddi a1, a1, -1\nj loop\ndone:\nret', tests: [['5 stars', calling(['repeat', 42, 5], prints('*****'))], ['One', calling(['repeat', 35, 1], prints('#'))], ['None', calling(['repeat', 35, 0], prints(''))], ['Less than 0', calling(['repeat', 35, -3], prints(''))]] }),
    task('hard', 'Print a list', { prompt: 'Write `print_list`. It gets the address of a list and its length, and prints it as in Python: `[4, 8, 15]`. An empty list is `[]`. `comma` is already there. It has to bring back everything it uses.', starter: `${LIST_SETUP}print_list:\n`, hint: 'First `[`. In the loop, the comma comes **in front of** each number but the first. Without other functions, `t` registers are enough.', solution: `${LIST_SETUP}print_list:\nmv t0, a0\nmv t1, a1\nli t2, 0\nli a0, '['\nli a7, 11\necall\nloop:\nbge t2, t1, done\nbeqz t2, number\nla a0, comma\nli a7, 4\necall\nnumber:\nlw a0, 0(t0)\n${PRINT}\naddi t0, t0, 4\naddi t2, t2, 1\nj loop\ndone:\nli a0, ']'\nli a7, 11\necall\nret`, tests: [['Three numbers', calling(['print_list', 'list', 3], prints('[4, 8, 15]'))], ['One number', calling(['print_list', 'list', 1], prints('[4]'))], ['An empty list', calling(['print_list', 'list', 0], prints('[]'))], ['Other numbers', calling(['print_list', 'list', 2], prints('[-1, 0]'), { list: [-1, 0, 5] })]] }),
    task('expert', 'A diagram', { prompt: 'Write `diagram`. It gets the address of a list and its length, and draws a line of `#` for each number, as long as the number says. It has to call `repeat` and `new_line` for this, which are ready, and may destroy all `t` and `a` registers.', starter: `.data\nlist: .word 3, 1, 4\n\n.text\nla a0, list\nli a1, 3\ncall diagram\n${END}\n\ndiagram:\n\n\nrepeat:              # the character in a0, how many times in a1\nli a7, 11\nagain:\nblez a1, repeat_done\necall\naddi a1, a1, -1\nj again\nrepeat_done:\nli t0, 0\nli t1, 0\nli a2, 0\nret\n\n${LINE_FN}`, hint: 'Save `ra`, `s0` and `s1`. In the loop: load a number into `a1`, the character into `a0`, call `repeat`, call `new_line`.', solution: `.data\nlist: .word 3, 1, 4\n\n.text\nla a0, list\nli a1, 3\ncall diagram\n${END}\n\ndiagram:\naddi sp, sp, -16\nsw ra, 12(sp)\nsw s0, 8(sp)\nsw s1, 4(sp)\nmv s0, a0\nmv s1, a1\nloop:\nblez s1, done\nli a0, '#'\nlw a1, 0(s0)\ncall repeat\ncall new_line\naddi s0, s0, 4\naddi s1, s1, -1\nj loop\ndone:\nlw s1, 4(sp)\nlw s0, 8(sp)\nlw ra, 12(sp)\naddi sp, sp, 16\nret\n\nrepeat:\nli a7, 11\nagain:\nblez a1, repeat_done\necall\naddi a1, a1, -1\nj again\nrepeat_done:\nli t0, 0\nli t1, 0\nli a2, 0\nret\n\n${LINE_FN}`, tests: [['3, 1, 4', prints('###\n#\n####')], ['Other numbers', holding({ list: [1, 2, 1] }, prints('#\n##\n#'))], ['As a function', calling(['diagram', 'list', 2], prints('###\n#'))], ['An empty list', calling(['diagram', 'list', 0], prints(''))], ['With repeat', matches('\\bcall\\s+repeat\\b')]] }),
  ],
  questions: [
    mc('Why does `new_line` not have to save `ra`?', ['It calls no other function', 'It has no result', 'It is short', 'It uses `ecall`'], 0, '`ecall` isn\'t a call of a function, and leaves `ra` alone.'),
    mc('What may you expect in `t0` after calling a library function?', ['Nothing', 'The same as before', 'The result', '0'], 0, 'Even if you know the function: it can change.'),
    mc('What should `print_list` do with a list of length 0?', ['Print `[]`', 'Stop the program', 'Print `[0]`', 'Read the first number anyway'], 0, 'A good function can deal with the empty case.'),
    mc('Why is it good to build new functions out of old ones?', ['You solve and test each problem only once', 'The stack gets larger', 'It needs more labels', 'It makes every program faster'], 0, 'That is what libraries are for.'),
    qShort('Which register does `print_list` find the length in?', 'a1', 'The address is in `a0`.'),
  ],
})
