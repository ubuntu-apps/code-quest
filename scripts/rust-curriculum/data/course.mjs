/** The Rust course, quest by quest. Hidden (`comingSoon` in public/content/index.json) until it is complete. */
import { decisionsLoopsTopics } from './decisions-loops.mjs'
import { firstStepsTopics } from './first-steps.mjs'
import { functionsTopics } from './functions.mjs'
import { ownershipTopics } from './ownership.mjs'
import { structsEnumsTopics } from './structs-enums.mjs'
import { collectionsTopics } from './collections.mjs'
import { errorsTopics } from './errors.mjs'
import { traitsTopics } from './traits.mjs'
import { iteratorsTopics } from './iterators.mjs'
import { projectsTopics } from './projects.mjs'

export const COURSE = [
  { sectionId: 'first_steps', title: 'First steps', filename: 'first_steps.json', topics: firstStepsTopics },
  { sectionId: 'decisions_loops', title: 'Decisions and loops', filename: 'decisions_loops.json', topics: decisionsLoopsTopics },
  { sectionId: 'functions', title: 'Functions', filename: 'functions.json', topics: functionsTopics },
  { sectionId: 'ownership', title: 'Ownership and borrowing', filename: 'ownership.json', topics: ownershipTopics },
  { sectionId: 'structs_enums', title: 'Structs and enums', filename: 'structs_enums.json', topics: structsEnumsTopics },
  { sectionId: 'collections', title: 'Collections', filename: 'collections.json', topics: collectionsTopics },
  { sectionId: 'errors', title: 'Handling errors', filename: 'errors.json', topics: errorsTopics },
  { sectionId: 'traits', title: 'Traits and generics', filename: 'traits.json', topics: traitsTopics },
  { sectionId: 'iterators', title: 'Closures, iterators and tests', filename: 'iterators.json', topics: iteratorsTopics },
  { sectionId: 'projects', title: 'Capstone projects', filename: 'projects.json', topics: projectsTopics },
]
