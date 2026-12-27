/** What assembly stage files import. The builders themselves are in ../builders.mjs. */
import { AssemblyBuilders } from '../builders.mjs'

export const { makeTopic, makeProject, snippet, mc, qShort, code, output, task, register, words, prints, matches, avoids, starting, holding } = new AssemblyBuilders().exports()
