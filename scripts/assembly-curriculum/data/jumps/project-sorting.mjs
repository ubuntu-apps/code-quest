// Jumps side quest: Sorting. Swap neighbors until the list is in order.
import { avoids, bytes, calling, code, holding, makeProject, makeTopic, matches, mc, output, prints, qShort, register, returns, snippet, starting, task, textAt, words } from '../_builders.mjs'
import { LINE, PRINT, RISCV, WIKI } from '../_asm.mjs'
const LIST = '.data\nlist: .word 5, 2, 8, 1, 4\n\n.text\nla a1, list\nli t0, 5           # how many\n'
const SORT = `mv t1, t0\nround:\naddi t1, t1, -1\nblez t1, done\nmv a2, a1\nmv t2, t1\npair:\nlw t3, 0(a2)\nlw t4, 4(a2)\nble t3, t4, next\nsw t4, 0(a2)\nsw t3, 4(a2)\nnext:\naddi a2, a2, 4\naddi t2, t2, -1\nbnez t2, pair\nj round\ndone:`
export default makeProject('hard', {
  id: 'proj_sorting',
  title: 'Sorting',
  paragraphs: [
    'Sorting is one of the oldest tasks for computers. The simplest way: walk through the list, and compare each number with its neighbor. If they are in the wrong order, swap them.',
    'After one walk, the largest number is at the end, because it was carried along all the way. After the next walk, the second largest is in front of it. After four walks, a list of five is sorted. This is called **bubble sort**, because large numbers rise like bubbles.',
    output('5 2 8 1 4\n2 5 1 4 8    after the first walk\n2 1 4 5 8    after the second\n1 2 4 5 8    after the third'),
    'You build it from the inside out: two neighbors, one walk, all walks. At the end, you use the sorted list to search very fast.',
    'For large lists, there are better ways: 10,000 numbers would need about 50 million comparisons here.',
  ],
  sandboxCode: `${LIST}${SORT}`,
  sandboxSnippets: [snippet('Two neighbors', '.data\npair: .word 9, 3\n\n.text\nla a1, pair\nlw t0, 0(a1)\nlw t1, 4(a1)\nble t0, t1, done\nsw t1, 0(a1)\nsw t0, 4(a1)\ndone:')],
  readMore: WIKI('Bubble_sort', 'Bubble sort'),
  challenges: [
    task('easy', 'Two neighbors', { prompt: 'Swap the two numbers of `pair` in memory if the first is larger than the second. Otherwise, they stay.', starter: '.data\npair: .word 9, 3\n\n.text\nla a1, pair\n', hint: 'Load both. `ble` jumps over the two `sw`.', solution: '.data\npair: .word 9, 3\n\n.text\nla a1, pair\nlw t0, 0(a1)\nlw t1, 4(a1)\nble t0, t1, done\nsw t1, 0(a1)\nsw t0, 4(a1)\ndone:', tests: [['3, 9', words('pair', 3, 9)], ['Already right', holding({ pair: [1, 2] }, words('pair', 1, 2))], ['Less than zero', holding({ pair: [4, -4] }, words('pair', -4, 4))]] }),
    task('medium', 'One walk', { prompt: 'Walk through the list **once**, and swap each pair of neighbors that is in the wrong order. After this, the largest number is at the end.', starter: LIST, hint: 'Five numbers have four pairs. After each pair, move on by one word.', solution: `${LIST}addi t0, t0, -1\npair:\nlw t3, 0(a1)\nlw t4, 4(a1)\nble t3, t4, next\nsw t4, 0(a1)\nsw t3, 4(a1)\nnext:\naddi a1, a1, 4\naddi t0, t0, -1\nbnez t0, pair`, tests: [['The list after it', words('list', 2, 5, 1, 4, 8)], ['Another list', holding({ list: [9, 1, 2, 3, 4] }, words('list', 1, 2, 3, 4, 9))], ['Turned around', holding({ list: [5, 4, 3, 2, 1] }, words('list', 4, 3, 2, 1, 5))]] }),
    task('hard', 'Sort the list', { prompt: 'Sort the whole list in memory, from the smallest to the largest number.', starter: LIST, hint: 'Put your walk into an outer loop that does it four times. Set the pointer and the counter of the pairs again each time.', solution: `${LIST}${SORT}`, tests: [['Sorted', words('list', 1, 2, 4, 5, 8)], ['Turned around', holding({ list: [5, 4, 3, 2, 1] }, words('list', 1, 2, 3, 4, 5))], ['Some twice', holding({ list: [3, 1, 3, 1, 2] }, words('list', 1, 1, 2, 3, 3))], ['Less than zero', holding({ list: [0, -5, 7, -9, 1] }, words('list', -9, -5, 0, 1, 7))]] }),
    task('expert', 'Always the middle', { prompt: '`list` is sorted. Find the index of the number in `t5`, or -1 if it isn\'t there. Look at the middle first: if the number there is too small, go on in the right half, otherwise in the left one. Put the index into `a0`, and count in `a1` how many numbers you have looked at. That may never be more than 4.', setup: 'li t5, 31', starter: '# t5 is 31\n.data\nlist: .word 2, 5, 8, 12, 16, 23, 31, 38, 45, 56, 72, 91\n\n.text\nla a2, list\nli t0, 0           # the left end\nli t1, 11          # the right end\n', hint: 'The middle is (left + right) shifted right by 1. If its number is less than `t5`, the left end becomes middle + 1. If it is greater, the right end becomes middle - 1. If left is greater than right, it isn\'t there.', solution: '.data\nlist: .word 2, 5, 8, 12, 16, 23, 31, 38, 45, 56, 72, 91\n\n.text\nla a2, list\nli t0, 0\nli t1, 11\nli a0, -1\nli a1, 0\nloop:\nbgt t0, t1, done\nadd t2, t0, t1\nsrli t2, t2, 1\nslli t3, t2, 2\nadd t3, a2, t3\nlw t3, 0(t3)\naddi a1, a1, 1\nbeq t3, t5, found\nblt t3, t5, right\naddi t1, t2, -1\nj loop\nright:\naddi t0, t2, 1\nj loop\nfound:\nmv a0, t2\ndone:', tests: [['31 is at index 6', register('a0', 6)], ['After 3 looks', register('a1', 3)], ['38 needs 4', starting({ t5: 38 }, register('a1', 4))], ['The first one', starting({ t5: 2 }, register('a0', 0))], ['The last one', starting({ t5: 91 }, register('a0', 11))], ['The middle at once', starting({ t5: 23 }, register('a1', 1))], ['It isn\'t there', starting({ t5: 24 }, register('a0', -1))], ['Too large', starting({ t5: 100 }, register('a0', -1))]] }),
  ],
  questions: [
    mc('What is sure after the first walk of bubble sort?', ['The largest number is at the end', 'The smallest number is at the beginning', 'The whole list is sorted', 'Nothing has changed'], 0, 'It is carried along all the way.'),
    mc('How many pairs of neighbors does a list with 8 numbers have?', ['7', '8', '16', '4'], 0, 'The last one has none behind it.'),
    mc('How often do you have to look at most, to find a number among 1000 sorted ones, if you always take the middle?', ['10 times', '500 times', '1000 times', '100 times'], 0, 'Each look halves the rest: 1000, 500, 250 …'),
    mc('What does the list have to be, so that you can always take the middle?', ['Sorted', 'Short', 'Without negative numbers', 'Even in length'], 0, 'Otherwise, you don\'t know in which half to go on.'),
    qShort('How many walks does bubble sort need at most for 5 numbers?', '4', 'If four are at their place, the fifth is, too.'),
  ],
})
