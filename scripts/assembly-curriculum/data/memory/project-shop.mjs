// Memory side quest: The little shop. Records, addresses and checks together.
import { avoids, bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
const SHOP = '.data\nshop: .word 101, 250, 3       # number, price in cents, how many\n      .word 205, 99, 10\n      .word 310, 1500, 0\ncash: .word 1000\n\n.text\n'
const PLACE = 'la a1, shop\nli t2, 12\nmul t2, t0, t2\nadd a1, a1, t2\n'
export default makeProject('medium', {
  id: 'proj_shop',
  title: 'The little shop',
  paragraphs: [
    'A small shop keeps its goods in memory. Each article is a record with three words: its number, its price in cents, and how many there are. The records stand one after the other, and `cash` is the money in the till.',
    code(`${SHOP}la a1, shop\nlw t0, 4(a1)      # the price of the first article: 250\nlw t1, 8(a1)      # there are 3 of them`),
    'You build the four things that a shop needs: finding the price, calculating what everything is worth, selling, and saying no when something isn\'t there. In the challenges, `t0` is the index of the article: 0, 1 or 2.',
  ],
  sandboxCode: `${SHOP}li t0, 1\n${PLACE}lw t3, 4(a1)\nlw t4, 8(a1)`,
  sandboxSnippets: [snippet('The whole shop', `${SHOP}la a1, shop\nlw t0, 0(a1)\nlw t1, 12(a1)\nlw t2, 24(a1)`)],
  readMore: WIKI('Record_(computer_science)', 'Records'),
  challenges: [
    task('easy', 'The price', { prompt: 'Put the price of the article with the index `t0` into `a0`.', setup: 'li t0, 1', starter: `# t0 is 1\n${SHOP}`, hint: 'Each record has 12 bytes. The price is at offset 4.', solution: `${SHOP}${PLACE}lw a0, 4(a1)`, tests: [['Article 1', register('a0', 99)], ['Article 2', starting({ t0: 2 }, register('a0', 1500))], ['Article 0', starting({ t0: 0 }, register('a0', 250))]] }),
    task('medium', 'What it is worth', { prompt: 'Put into `a0` what all pieces of the article `t0` are worth together: its price times how many there are.', setup: 'li t0, 0', starter: `# t0 is 0\n${SHOP}`, hint: 'Two times `lw` from the same record, then `mul`.', solution: `${SHOP}${PLACE}lw t3, 4(a1)\nlw t4, 8(a1)\nmul a0, t3, t4`, tests: [['3 times 250', register('a0', 750)], ['10 times 99', starting({ t0: 1 }, register('a0', 990))], ['Nothing there', starting({ t0: 2 }, register('a0', 0))]] }),
    task('hard', 'Sold!', { prompt: 'Sell one piece of the article `t0`: there is one less, and its price goes into `cash`. In this challenge, there is always at least one left.', setup: 'li t0, 0', starter: `# t0 is 0\n${SHOP}`, hint: 'Two changes in memory: the word at offset 8 of the record, and `cash`.', solution: `${SHOP}${PLACE}lw t3, 8(a1)\naddi t3, t3, -1\nsw t3, 8(a1)\nlw t4, 4(a1)\nla a2, cash\nlw t5, 0(a2)\nadd t5, t5, t4\nsw t5, 0(a2)`, tests: [['One less', words('shop', 101, 250, 2, 205, 99, 10, 310, 1500, 0)], ['The money', words('cash', 1250)], ['Another article', starting({ t0: 1 }, words('cash', 1099))]] }),
    task('expert', 'Only if it is there', { prompt: 'Sell `t1` pieces of the article `t0`. If the index isn\'t allowed, or there aren\'t enough pieces, nothing may change, and `a0` is 0. Otherwise, `a0` is what the customer pays. `t1` is always at least 1.', setup: 'li t0, 1\nli t1, 4', starter: `# t0 is 1, and t1 is 4\n${SHOP}`, hint: 'Do all checks first, and change the memory only after them: `bgeu` for the index, and `blt` for the number of pieces.', solution: `${SHOP}li a0, 0\nli t2, 3\nbgeu t0, t2, done\n${PLACE}lw t3, 8(a1)\nblt t3, t1, done\nsub t3, t3, t1\nsw t3, 8(a1)\nlw t4, 4(a1)\nmul a0, t4, t1\nla a2, cash\nlw t5, 0(a2)\nadd t5, t5, a0\nsw t5, 0(a2)\ndone:`, tests: [['4 pieces for 396', register('a0', 396)], ['6 are left', words('shop', 101, 250, 3, 205, 99, 6, 310, 1500, 0)], ['The money', words('cash', 1396)], ['Not enough', starting({ t0: 0, t1: 4 }, words('shop', 101, 250, 3, 205, 99, 10, 310, 1500, 0))], ['All of them', starting({ t0: 0, t1: 3 }, register('a0', 750))], ['No such article', starting({ t0: 3, t1: 1 }, register('a0', 0))], ['Less than 0', starting({ t0: -1, t1: 1 }, words('cash', 1000))]] }),
  ],
  questions: [
    mc('Why do all checks come before the first `sw`?', ['So that a refused sale changes nothing', 'Because `sw` is slow', 'Because jumps are only allowed at the beginning', 'So that the program is shorter'], 0, 'Half a sale would be worse than none.'),
    mc('Where is the number of pieces of the article with the index 2?', ['32 bytes behind `shop`', '8 bytes behind `shop`', '24 bytes behind `shop`', '20 bytes behind `shop`'], 0, '2 times 12, plus 8.', { code: '.data\ns: .word 1, 2, 3, 4, 5, 6, 7, 8, 9\n.text\nla a1, s\nlw a0, 32(a1)\nli a7, 1\necall', output: '9' }),
    mc('Why are the prices in cents?', ['Then whole numbers are enough', 'Cents need less memory', 'Euros don\'t fit into a register', 'It looks better'], 0, 'And nothing is lost by rounding.'),
    mc('How would you find out where `cash` begins?', ['With `la`', 'By counting the articles in the program', 'With `lw`', 'It is always at address 0'], 0, 'The assembler knows the address of each label.'),
    qShort('How many bytes do all three articles take together?', '36', 'Three records with 12 bytes each.'),
  ],
})
