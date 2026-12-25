/** The C++ course, quest by quest. Hidden (`comingSoon` in public/content/index.json) until it is complete. */
import { decisionsLoopsTopics } from './decisions-loops.mjs'
import { firstStepsTopics } from './first-steps.mjs'
import { functionsTopics } from './functions.mjs'
import { vectorsTopics } from './vectors.mjs'
import { classesTopics } from './classes.mjs'
import { libraryTopics } from './library.mjs'
import { memoryTopics } from './memory.mjs'
import { inheritanceTopics } from './inheritance.mjs'
import { biggerTopics } from './bigger.mjs'
import { projectsTopics } from './projects.mjs'

export const COURSE = [
  { sectionId: 'first_steps', title: 'First steps', filename: 'first_steps.json', topics: firstStepsTopics },
  { sectionId: 'decisions_loops', title: 'Decisions and loops', filename: 'decisions_loops.json', topics: decisionsLoopsTopics },
  { sectionId: 'functions', title: 'Functions and references', filename: 'functions.json', topics: functionsTopics },
  { sectionId: 'vectors', title: 'Text and vectors', filename: 'vectors.json', topics: vectorsTopics },
  { sectionId: 'classes', title: 'Structs and classes', filename: 'classes.json', topics: classesTopics },
  { sectionId: 'library', title: 'The standard library', filename: 'library.json', topics: libraryTopics },
  { sectionId: 'memory', title: 'Memory and smart pointers', filename: 'memory.json', topics: memoryTopics },
  { sectionId: 'inheritance', title: 'Inheritance and polymorphism', filename: 'inheritance.json', topics: inheritanceTopics },
  { sectionId: 'bigger', title: 'Templates, exceptions and bigger programs', filename: 'bigger.json', topics: biggerTopics },
  { sectionId: 'projects', title: 'Capstone projects', filename: 'projects.json', topics: projectsTopics },
]
