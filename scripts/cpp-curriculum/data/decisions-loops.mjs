// Decisions and loops: stages in order, then the easy, medium and hard side quests. Each lives in its own file under decisions-loops/.
import ifElse from './decisions-loops/if-else.mjs'
import elseIf from './decisions-loops/else-if.mjs'
import combining from './decisions-loops/combining.mjs'
import switchStage from './decisions-loops/switch.mjs'
import whileLoops from './decisions-loops/while-loops.mjs'
import forLoops from './decisions-loops/for-loops.mjs'
import loopPatterns from './decisions-loops/loop-patterns.mjs'
import textLoops from './decisions-loops/text-loops.mjs'
import breakContinue from './decisions-loops/break-continue.mjs'
import nestedLoops from './decisions-loops/nested-loops.mjs'
import parking from './decisions-loops/project-parking.mjs'
import password from './decisions-loops/project-password.mjs'
import calendar from './decisions-loops/project-calendar.mjs'

export const decisionsLoopsTopics = [ifElse, elseIf, combining, switchStage, whileLoops, forLoops, loopPatterns, textLoops, breakContinue, nestedLoops, parking, password, calendar]
