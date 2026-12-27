// Memory: Bytes and characters. lb, lbu, sb, texts, and the order of the bytes in a word.
import { avoids, bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
const NAME = '.data\nname: .asciz "ada"\n\n.text\n'
export default makeTopic({
  id: 'bytes',
  title: 'Bytes and characters',
  paragraphs: [
    'The smallest piece of memory with an address of its own is the **byte**: 8 bits. A character of a text takes one byte. For single bytes, there are `lbu` and `sb`:',
    code('.data\nname: .asciz "ada"\n\n.text\nla a0, name\nlbu t0, 0(a0)       # 97, an a\nlbu t1, 1(a0)       # 100, a d\nli t2, \'A\'\nsb t2, 0(a0)        # now the text is Ada'),
    'The characters are only 1 byte apart, so no index has to be multiplied by 4. Behind the last one, there is a 0.',
    '**With a sign or without?** A register has 32 bits, and a byte only fills the last 8. The others have to be something. `lbu` ("unsigned") fills them with zeros, so you get 0 to 255. `lb` repeats the first bit of the byte, so you get -128 to 127:',
    code('.data\nvalue: .byte 200\n\n.text\nla a0, value\nlbu t0, 0(a0)       # 200\nlb t1, 0(a0)        # -56'),
    'For characters and colors, take `lbu`. For small numbers that can be negative, `lb`.',
    '**Between them**, there are half words with 2 bytes: `.half`, `lh`, `lhu` and `sh`.',
    '**The order of the bytes.** A word has four bytes with four addresses. RISC-V puts the **last** part of the number first. This is called **little endian**, and most computers do it like that:',
    code('.data\nnumber: .word 0x11223344\n\n.text\nla a0, number\nlbu t0, 0(a0)       # 0x44\nlbu t1, 3(a0)       # 0x11'),
    'Usually, you don\'t notice. You do when you look at single bytes, or when data comes from the network, which uses the other order.',
  ],
  sandboxCode: `${NAME}la a0, name\nlbu t0, 0(a0)\nli t2, 'A'\nsb t2, 0(a0)\nli a7, 4\necall`,
  sandboxSnippets: [
    snippet('With a sign or without', '.data\nvalue: .byte 200\n\n.text\nla a0, value\nlbu t0, 0(a0)\nlb t1, 0(a0)'),
    snippet('Little endian', '.data\nnumber: .word 0x11223344\n\n.text\nla a0, number\nlbu t0, 0(a0)\nlbu t1, 1(a0)\nlbu t2, 2(a0)\nlbu t3, 3(a0)'),
  ],
  readMore: WIKI('Endianness', 'Little and big endian'),
  challenges: [
    task('easy', 'The first character', { prompt: 'Load the first character of `name` into `t0`.', starter: NAME, hint: '`lbu`, not `lw`.', solution: `${NAME}la a0, name\nlbu t0, 0(a0)`, tests: [['It is an a', register('t0', 97)], ['Works with other names', holding({ name: 'Tim' }, register('t0', 84))]] }),
    task('easy', 'A dot in the middle', { prompt: 'Replace the third character of `time` with a dot, so that it is `12.30`.', starter: '.data\ntime: .asciz "12:30"\n\n.text\n', hint: 'The third character is at offset 2. Use `sb`.', solution: '.data\ntime: .asciz "12:30"\n\n.text\nla a0, time\nli t0, \'.\'\nsb t0, 2(a0)', tests: [['12.30', textAt('time', '12.30')], ['Works with other times', holding({ time: '08:15' }, textAt('time', '08.15'))]] }),
    task('easy', 'Without a sign', { prompt: 'Load the byte `red` into `t0`, as a number from 0 to 255.', starter: '.data\nred: .byte 200\n\n.text\n', hint: 'The one with the `u` at the end.', solution: '.data\nred: .byte 200\n\n.text\nla a0, red\nlbu t0, 0(a0)', tests: [['200', register('t0', 200)], ['255', holding({ red: [255] }, register('t0', 255))], ['A small one', holding({ red: [3] }, register('t0', 3))]] }),
    task('medium', 'A capital at the beginning', { prompt: 'Turn the first character of `name` into a capital letter, and print the whole name. It always begins with a small letter.', starter: NAME, hint: 'Take 32 away. Then 4 in `a7` prints a text.', solution: `${NAME}la a0, name\nlbu t0, 0(a0)\naddi t0, t0, -32\nsb t0, 0(a0)\nli a7, 4\necall`, tests: [['Ada', prints('Ada')], ['In memory, too', textAt('name', 'Ada')], ['Works with other names', holding({ name: 'zoe' }, prints('Zoe'))]] }),
    task('medium', 'Character number n', { prompt: '`t0` holds an index. Put this character of `word` into `a0`.', setup: 'li t0, 3', starter: '# t0 is 3\n.data\nword: .asciz "register"\n\n.text\n', hint: 'No multiplication is needed: each character is one byte.', solution: '.data\nword: .asciz "register"\n\n.text\nla a1, word\nadd a1, a1, t0\nlbu a0, 0(a1)', tests: [['An i', register('a0', 105)], ['The first one', starting({ t0: 0 }, register('a0', 114))], ['The 0 at the end', starting({ t0: 8 }, register('a0', 0))]] }),
    task('medium', 'Cut it off', { prompt: 'Make `text` end after `t0` characters. The rest may stay in memory, but it is no longer part of the text.', setup: 'li t0, 5', starter: '# t0 is 5\n.data\ntext: .asciz "Hello world"\n\n.text\n', hint: 'A text ends where the 0 is. You can store `zero`.', solution: '.data\ntext: .asciz "Hello world"\n\n.text\nla a1, text\nadd a1, a1, t0\nsb zero, 0(a1)', tests: [['Hello', textAt('text', 'Hello')], ['Only two', starting({ t0: 2 }, textAt('text', 'He'))], ['Nothing is left', starting({ t0: 0 }, textAt('text', ''))]] }),
    task('hard', 'Two digits', { prompt: '`digits` is a text with exactly two digits, such as `"42"`. Put the number into `a0`.', starter: '.data\ndigits: .asciz "42"\n\n.text\n', hint: 'Take 48 (`\'0\'`) away from each character. Then: first times 10, plus second.', solution: '.data\ndigits: .asciz "42"\n\n.text\nla a1, digits\nlbu t0, 0(a1)\nlbu t1, 1(a1)\naddi t0, t0, -48\naddi t1, t1, -48\nli t2, 10\nmul a0, t0, t2\nadd a0, a0, t1', tests: [['42', register('a0', 42)], ['07', holding({ digits: '07' }, register('a0', 7))], ['99', holding({ digits: '99' }, register('a0', 99))]] }),
    task('hard', 'Write a number', { prompt: '`t0` holds a number from 0 to 99. Write it as two digits into `box`, so that the text becomes `[42]`.', setup: 'li t0, 42', starter: '# t0 is 42\n.data\nbox: .asciz "[..]"\n\n.text\n', hint: '`div` and `rem` with 10. Add 48 to each, and store them at the offsets 1 and 2.', solution: '.data\nbox: .asciz "[..]"\n\n.text\nla a1, box\nli t1, 10\ndiv t2, t0, t1\naddi t2, t2, 48\nsb t2, 1(a1)\nrem t2, t0, t1\naddi t2, t2, 48\nsb t2, 2(a1)', tests: [['[42]', textAt('box', '[42]')], ['[07]', starting({ t0: 7 }, textAt('box', '[07]'))], ['[90]', starting({ t0: 90 }, textAt('box', '[90]'))]] }),
    task('expert', 'From the network', { prompt: 'Four bytes came over the network, with the **first** part of the number first (big endian). Put the number into `a0`: the bytes 0, 0, 1, 44 are 300.', starter: '.data\npacket: .byte 0, 0, 1, 44\n\n.text\n', hint: 'Load the bytes one by one. The first goes 24 bits to the left, the second 16, the third 8. Put them together with `or`.', solution: '.data\npacket: .byte 0, 0, 1, 44\n\n.text\nla a1, packet\nlbu a0, 0(a1)\nslli a0, a0, 8\nlbu t0, 1(a1)\nor a0, a0, t0\nslli a0, a0, 8\nlbu t0, 2(a1)\nor a0, a0, t0\nslli a0, a0, 8\nlbu t0, 3(a1)\nor a0, a0, t0', tests: [['300', register('a0', 300)], ['A large one', holding({ packet: [1, 2, 3, 4] }, register('a0', 0x01020304))], ['With bytes above 127', holding({ packet: [0, 200, 255, 128] }, register('a0', 0xc8ff80))]] }),
    task('expert', 'Mirror', { prompt: '`word` always has exactly four characters. Turn it around in memory: `drop` becomes `pord`.', starter: '.data\nword: .asciz "drop"\n\n.text\n', hint: 'Swap the bytes 0 and 3, and then the bytes 1 and 2.', solution: '.data\nword: .asciz "drop"\n\n.text\nla a0, word\nlbu t0, 0(a0)\nlbu t1, 3(a0)\nsb t1, 0(a0)\nsb t0, 3(a0)\nlbu t0, 1(a0)\nlbu t1, 2(a0)\nsb t1, 1(a0)\nsb t0, 2(a0)', tests: [['pord', textAt('word', 'pord')], ['Works with other words', holding({ word: 'star' }, textAt('word', 'rats'))]] }),
  ],
  questions: [
    mc('How many bytes does the text made by `.asciz "cat"` take?', ['4', '3', '12', '5'], 0, 'Three characters, and the 0 at the end.'),
    mc('What does `lbu` give for a byte with the value 255?', ['255', '-1', '0', '127'], 0, 'The `u` stands for "unsigned".', { code: '.data\nb: .byte 255\n.text\nla a1, b\nlbu a0, 0(a1)\nli a7, 1\necall', output: '255' }),
    mc('And `lb` for the same byte?', ['-1', '255', '1', '-255'], 0, 'Only ones: that is -1 if there is a sign.', { code: '.data\nb: .byte 255\n.text\nla a1, b\nlb a0, 0(a1)\nli a7, 1\necall', output: '-1' }),
    mc('The word `0x11223344` is in memory. Which byte is at the first address?', ['`0x44`', '`0x11`', '`0x22`', '`0x33`'], 0, 'Little endian: the last part comes first.', { code: '.data\nn: .word 0x11223344\n.text\nla a1, n\nlbu a0, 0(a1)\nli a7, 34\necall', output: '0x00000044' }),
    mc('What happens to the text if you store a 0 in its middle?', ['It ends there', 'It gets a space there', 'The program stops', 'The digit 0 appears'], 0, 'The 0 says where a text ends.', { code: '.data\nt: .asciz "hello"\n.text\nla a0, t\nsb zero, 2(a0)\nli a7, 4\necall', output: 'he' }),
    mc('Why don\'t you multiply the index by 4 for characters?', ['Each character takes only one byte', 'Texts are always short', 'The assembler does it', 'Characters have no index'], 0, 'The address counts bytes.'),
    mc('What does `sb t0, 0(a0)` store if `t0` is 300?', ['Only the last 8 bits: 44', '300', '255', 'Nothing'], 0, '300 is 256 + 44, and 256 doesn\'t fit into a byte.', { code: '.data\nb: .byte 0\n.text\nla a1, b\nli t0, 300\nsb t0, 0(a1)\nlbu a0, 0(a1)\nli a7, 1\necall', output: '44' }),
    mc('Which data has the first part of a number first?', ['Data from the network', 'Data in registers', 'Every `.word`', 'All texts'], 0, 'Big endian is the rule there.'),
    qShort('Which instruction stores one byte? Only its name.', 'sb', '"Store byte".'),
  ],
})
