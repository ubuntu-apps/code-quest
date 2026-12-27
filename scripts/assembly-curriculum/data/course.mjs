/** The assembly course: a short one of four quests. Hidden (`comingSoon` in public/content/index.json). */
import { firstStepsTopics } from './first-steps.mjs'
import { memoryTopics } from './memory.mjs'
import { jumpsTopics } from './jumps.mjs'
import { functionsTopics } from './functions.mjs'

export const COURSE = [
  { sectionId: 'first_steps', title: 'First steps', filename: 'first_steps.json', topics: firstStepsTopics },
  { sectionId: 'memory', title: 'Memory', filename: 'memory.json', topics: memoryTopics },
  { sectionId: 'jumps', title: 'Jumps and loops', filename: 'jumps.json', topics: jumpsTopics },
  { sectionId: 'functions', title: 'Functions, C and Rust', filename: 'functions.json', topics: functionsTopics },
]
