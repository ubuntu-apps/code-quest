/** The C course, quest by quest. Hidden (`comingSoon` in public/content/index.json) until it is finished. */
import { arraysTopics } from './arrays.mjs'
import { memoryTopics } from './memory.mjs'
import { biggerTopics } from './bigger.mjs'
import { pointersTopics } from './pointers.mjs'
import { structsTopics } from './structs.mjs'
import { textTopics } from './text.mjs'
import { decisionsLoopsTopics } from './decisions-loops.mjs'
import { firstStepsTopics } from './first-steps.mjs'
import { functionsTopics } from './functions.mjs'
import { projectsTopics } from './projects.mjs'

export const COURSE = [
  { sectionId: 'first_steps', title: 'First steps', filename: 'first_steps.json', topics: firstStepsTopics },
  { sectionId: 'decisions_loops', title: 'Decisions and loops', filename: 'decisions_loops.json', topics: decisionsLoopsTopics },
  { sectionId: 'functions', title: 'Functions', filename: 'functions.json', topics: functionsTopics },
  { sectionId: 'arrays', title: 'Arrays', filename: 'arrays.json', topics: arraysTopics },
  { sectionId: 'text', title: 'Text', filename: 'text.json', topics: textTopics },
  { sectionId: 'pointers', title: 'Pointers', filename: 'pointers.json', topics: pointersTopics },
  { sectionId: 'structs', title: 'Structs', filename: 'structs.json', topics: structsTopics },
  { sectionId: 'memory', title: 'Memory', filename: 'memory.json', topics: memoryTopics },
  { sectionId: 'bigger_programs', title: 'Bigger programs', filename: 'bigger_programs.json', topics: biggerTopics },
  { sectionId: 'projects', title: 'Capstone projects', filename: 'projects.json', topics: projectsTopics },
]
