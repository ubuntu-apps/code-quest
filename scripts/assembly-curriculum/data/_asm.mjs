/** Pieces of assembly that several lessons use, and the pages they point to. */

/** Prints the number in `a0`. */
export const PRINT = 'li a7, 1\necall'
/** Begins a new line. */
export const LINE = 'li a0, 10\nli a7, 11\necall'

export const RISCV = { label: 'RISC-V on Wikipedia', url: 'https://en.wikipedia.org/wiki/RISC-V', source: 'wikipedia.org' }
export const WIKI = (page, label) => ({ label, url: `https://en.wikipedia.org/wiki/${page}`, source: 'wikipedia.org' })
