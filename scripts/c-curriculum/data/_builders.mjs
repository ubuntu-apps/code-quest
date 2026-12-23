/** What C stage files import. The builders themselves are in ../builders.mjs. */
import { CBuilders } from '../builders.mjs'

export { c } from '../builders.mjs'
export const {
  makeTopic, makeProject, snippet, mc, qShort, code, output, task, inMain, program, programWith, example, exampleWith,
  fnProgram, fnExample, fnGives, fnFails, fnTask, files, filesExample, filesTask, header, unit, gives, fails, prints, printsFor, printsWith, stopsWith, uses, avoids, matches, isTrue, leaves, changes, after,
} = new CBuilders().exports()

/** A page of cppreference's C reference, which most stages point to. */
export const CPPREF = (path, label) => ({ label, url: `https://en.cppreference.com/w/c/${path}`, source: 'cppreference.com' })
