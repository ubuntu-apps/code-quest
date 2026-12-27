// Jumps side quest: The secret message. A cipher, letter by letter.
import { avoids, bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
const TEXT = (t) => `.data\ntext: .asciz "${t}"\n\n.text\nla a1, text\n`
const SHIFT = (t) => `${TEXT(t)}li t4, 26\nloop:\nlbu t0, 0(a1)\nbeqz t0, done\nli t1, 'a'\nblt t0, t1, next\nli t2, 'z'\nbgt t0, t2, next\nsub t0, t0, t1\nadd t0, t0, t5\nrem t0, t0, t4\nadd t0, t0, t1\nsb t0, 0(a1)\nnext:\naddi a1, a1, 1\nj loop\ndone:`
export default makeProject('medium', {
  id: 'proj_message',
  title: 'The secret message',
  paragraphs: [
    'Julius Caesar wrote his letters with a trick: he moved each letter three places on in the alphabet, so `a` became `d`. After `z`, it goes on with `a`.',
    'You build this for small letters: first one letter, then a whole text, and then the way back. At the end, you break the code without knowing the key.',
    '**After z comes a.** Take away `a` first, so that the letters are 0 to 25. Then add, and `rem` by 26 brings everything back into the range:',
    code("li t0, 'y'\nli t5, 3\naddi t0, t0, -97   # 24\nadd t0, t0, t5     # 27\nli t1, 26\nrem t0, t0, t1     # 1\naddi t0, t0, 97    # 'b'"),
    'This isn\'t safe, by the way: there are only 25 keys, and a computer tries them all in no time.',
  ],
  sandboxCode: SHIFT('meet me at nine').replace('.text\n', '.text\nli t5, 3\n'),
  sandboxSnippets: [snippet('One letter', "li t0, 'y'\nli t5, 3\naddi t0, t0, -97\nadd t0, t0, t5\nli t1, 26\nrem t0, t0, t1\naddi t0, t0, 97\nmv a0, t0\nli a7, 11\necall")],
  readMore: WIKI('Caesar_cipher', 'The Caesar cipher'),
  challenges: [
    task('easy', 'One letter', { prompt: 'Move the small letter in `t0` on by `t5` places (0 to 25), and print it. After `z` comes `a`.', setup: "li t0, 'b'\nli t5, 3", starter: "# t0 is 'b', and t5 is 3\n", hint: 'Minus 97, plus the key, `rem` 26, plus 97.', solution: 'addi t0, t0, -97\nadd t0, t0, t5\nli t1, 26\nrem t0, t0, t1\naddi a0, t0, 97\nli a7, 11\necall', tests: [['e', prints('e')], ['After z', starting({ t0: 121, t5: 3 }, prints('b'))], ['Not at all', starting({ t0: 113, t5: 0 }, prints('q'))]] }),
    task('medium', 'A whole text', { prompt: 'Move all small letters of the text on by `t5` places, in memory. Spaces and all other characters stay.', setup: 'li t5, 3', starter: `# t5 is 3\n${TEXT('meet me')}`, hint: 'A loop until the 0. Inside, jump over the change if the character is less than `a` or greater than `z`.', solution: SHIFT('meet me'), tests: [['phhw ph', textAt('text', 'phhw ph')], ['Another key', starting({ t5: 1 }, textAt('text', 'nffu nf'))], ['Other characters', starting({ t5: 2 }, textAt('text', 'zab, A!'), { text: 'xyz, A!' })]] }),
    task('hard', 'And back again', { prompt: 'The text was moved on by `t5` places (0 to 25). Bring it back, in memory. If you take away the key, the number can be less than 0, and `rem` would keep the minus. So go on by 26 minus the key instead.', setup: 'li t5, 3', starter: `# t5 is 3\n${TEXT('phhw ph')}`, hint: 'One more `sub` in front of the loop, and the rest is the same as before.', solution: SHIFT('phhw ph').replace('loop:', 'sub t5, t4, t5\nloop:'), tests: [['meet me', textAt('text', 'meet me')], ['Another key', starting({ t5: 25 }, textAt('text', 'b a'), { text: 'a z' })], ['Not moved at all', starting({ t5: 0 }, textAt('text', 'hi'), { text: 'hi' })]] }),
    task('expert', 'Break the code', { prompt: 'You don\'t know the key, but in most English texts, `e` is the most common letter. Count how often each letter is in the text, find the most common one, and put the key into `a0`: how many places it is behind `e`, from 0 to 25. There is always exactly one most common letter. `counts` has room for 26 numbers.', starter: '.data\ntext: .asciz "wkh wuhh lv juhhq"\ncounts: .space 104\n\n.text\nla a1, text\nla a2, counts\n', hint: 'First loop: for each small letter, add 1 at its place in `counts`. Second loop: the index of the largest number. Then: (index - 4 + 26) `rem` 26, because `e` has the index 4.', solution: ".data\ntext: .asciz \"wkh wuhh lv juhhq\"\ncounts: .space 104\n\n.text\nla a1, text\nla a2, counts\nli t6, 26\nloop:\nlbu t0, 0(a1)\nbeqz t0, counted\naddi a1, a1, 1\naddi t0, t0, -97\nbgeu t0, t6, loop\nslli t0, t0, 2\nadd t0, a2, t0\nlw t1, 0(t0)\naddi t1, t1, 1\nsw t1, 0(t0)\nj loop\ncounted:\nli t0, 0\nli t1, -1\nli t2, 0\nfind:\nbge t0, t6, found\nlw t3, 0(a2)\nble t3, t1, next\nmv t1, t3\nmv t2, t0\nnext:\naddi a2, a2, 4\naddi t0, t0, 1\nj find\nfound:\naddi a0, t2, 22\nrem a0, a0, t6", tests: [['The key is 3', register('a0', 3)], ['Not moved', holding({ text: 'here we see' }, register('a0', 0))], ['Around the end', holding({ text: 'gdqd vd rdd' }, register('a0', 25))]] }),
  ],
  questions: [
    mc('Why do you take away 97 before `rem`?', ['So that the letters are 0 to 25', 'Because 97 is a prime number', 'To make capital letters', 'So that the text gets shorter'], 0, 'Only then does the rest of dividing by 26 make sense.'),
    mc('What is `(25 + 3) rem 26`?', ['2', '28', '0', '3'], 0, 'From `z`, three places on: `a`, `b`, `c`.', { code: 'li t0, 28\nli t1, 26\nrem a0, t0, t1\nli a7, 1\necall', output: '2' }),
    mc('A text was moved on by 5. By how much do you move it on to get it back?', ['21', '5', '26', '31'], 0, 'Together, that is 26: once around.'),
    mc('Why isn\'t this cipher safe?', ['There are only 25 keys to try', 'The Romans know it', 'It only works for short texts', 'The spaces are missing'], 0, 'And the common letters give it away, too.'),
    qShort('Which letter does `x` become if you move it on by 4?', 'b', 'y, z, a, b.'),
  ],
})
