/** What C++ stage files import. The builders themselves are in ../builders.mjs. */
import { CppBuilders } from '../builders.mjs'

export { cpp } from '../builders.mjs'
export const {
  makeTopic, makeProject, snippet, mc, qShort, code, output, task, inMain, program, programWith, example, exampleWith,
  fnProgram, fnExample, fnGives, fnFails, fnTask, files, filesExample, filesTask, header, unit, gives, fails, prints, printsFor, printsWith, stopsWith, uses, avoids, matches, isTrue, block, throws, after,
} = new CppBuilders().exports()

/** A page of cppreference's C++ reference, which most stages point to. */
export const CPPREF = (path, label) => ({ label, url: `https://en.cppreference.com/w/cpp/${path}`, source: 'cppreference.com' })
