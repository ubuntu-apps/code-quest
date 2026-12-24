// Decisions and loops: stages in order, then the easy, medium and hard side quests. Each lives in its own file under decisions-loops/.
import ifElse from './decisions-loops/if-else.mjs'
import elseIf from './decisions-loops/else-if.mjs'
import combining from './decisions-loops/combining.mjs'
import matchValues from './decisions-loops/match-values.mjs'
import whileLoops from './decisions-loops/while-loops.mjs'
import forLoops from './decisions-loops/for-loops.mjs'
import loopPatterns from './decisions-loops/loop-patterns.mjs'
import textLoops from './decisions-loops/text-loops.mjs'
import loopBreak from './decisions-loops/loop-break.mjs'
import nestedLoops from './decisions-loops/nested-loops.mjs'
import vending from './decisions-loops/project-vending.mjs'
import steps from './decisions-loops/project-steps.mjs'
import calendar from './decisions-loops/project-calendar.mjs'

export const decisionsLoopsTopics = [ifElse, elseIf, combining, matchValues, whileLoops, forLoops, loopPatterns, textLoops, loopBreak, nestedLoops, vending, steps, calendar]
