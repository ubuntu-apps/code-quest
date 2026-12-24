/** What Rust stage files import. The builders themselves are in ../builders.mjs. */
import { RustBuilders } from '../builders.mjs'

export { rust } from '../builders.mjs'
export const {
  makeTopic, makeProject, snippet, mc, qShort, code, output, task, inMain, program, programWith, example, exampleWith,
  fnProgram, fnExample, fnGives, fnFails, fnTask, files, filesExample, filesTask, gives, fails, prints, printsFor, printsWith, uses, avoids, matches, isTrue, panics, after,
} = new RustBuilders().exports()

/** A page of the Rust book, which most stages point to. */
export const BOOK = (page, label) => ({ label, url: `https://doc.rust-lang.org/book/${page}.html`, source: 'doc.rust-lang.org' })
/** A page of the standard library's reference. */
export const STD = (page, label) => ({ label, url: `https://doc.rust-lang.org/std/${page}.html`, source: 'doc.rust-lang.org' })
