/** The interactive pages course, quest by quest. Hidden (`comingSoon` in public/content/index.json) until it is complete. */
import { firstStepsTopics } from './first-steps.mjs'
import { findingTopics } from './finding.mjs'
import { eventsTopics } from './events.mjs'

export const COURSE = [
  { sectionId: 'first_steps', title: 'First steps', filename: 'first_steps.json', topics: firstStepsTopics },
  { sectionId: 'finding', title: 'Finding and changing things', filename: 'finding.json', topics: findingTopics },
  { sectionId: 'events', title: 'Events', filename: 'events.json', topics: eventsTopics },
]
