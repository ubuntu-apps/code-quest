/** What C stage files import. The builders themselves are in ../builders.mjs. */
import { CBuilders } from '../builders.mjs'

export const { makeTopic, snippet, mc, qShort, code, output, task, program, prints, printsFor, printsWith, uses, avoids, matches, isTrue } = new CBuilders().exports()
