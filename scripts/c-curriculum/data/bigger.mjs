// Bigger programs: stages in order, then the easy, medium and hard side quests. Each lives in its own file under bigger/.
import constants from './bigger/constants.mjs'
import macros from './bigger/macros.mjs'
import conditional from './bigger/conditional.mjs'
import headers from './bigger/headers.mjs'
import guards from './bigger/guards.mjs'
import privateParts from './bigger/private.mjs'
import modules from './bigger/modules.mjs'
import asserts from './bigger/asserts.mjs'
import testing from './bigger/testing.mjs'
import debugging from './bigger/debugging.mjs'
import converter from './bigger/project-converter.mjs'
import garage from './bigger/project-garage.mjs'
import robot from './bigger/project-robot.mjs'

export const biggerTopics = [constants, macros, conditional, headers, guards, privateParts, modules, asserts, testing, debugging, converter, garage, robot]
