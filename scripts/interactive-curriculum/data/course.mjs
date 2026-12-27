/** The interactive pages course, quest by quest. Hidden (`comingSoon` in public/content/index.json) until it is complete. */
import { firstStepsTopics } from './first-steps.mjs'
import { findingTopics } from './finding.mjs'
import { eventsTopics } from './events.mjs'
import { growingTopics } from './growing.mjs'
import { formsTopics } from './forms.mjs'
import { timeTopics } from './time.mjs'
import { fromDataTopics } from './from-data.mjs'
import { rememberingTopics } from './remembering.mjs'
import { everyoneTopics } from './everyone.mjs'
import { projectsTopics } from './projects.mjs'

export const COURSE = [
  { sectionId: 'first_steps', title: 'First steps', filename: 'first_steps.json', topics: firstStepsTopics },
  { sectionId: 'finding', title: 'Finding and changing things', filename: 'finding.json', topics: findingTopics },
  { sectionId: 'events', title: 'Events', filename: 'events.json', topics: eventsTopics },
  { sectionId: 'growing', title: 'Lists that grow', filename: 'growing.json', topics: growingTopics },
  { sectionId: 'forms', title: 'Forms', filename: 'forms.json', topics: formsTopics },
  { sectionId: 'time', title: 'Time and movement', filename: 'time.json', topics: timeTopics },
  { sectionId: 'from_data', title: 'Pages from data', filename: 'from-data.json', topics: fromDataTopics },
  { sectionId: 'remembering', title: 'Remembering things', filename: 'remembering.json', topics: rememberingTopics },
  { sectionId: 'everyone', title: 'Pages for everyone', filename: 'everyone.json', topics: everyoneTopics },
  { sectionId: 'projects', title: 'Capstone projects', filename: 'projects.json', topics: projectsTopics },
]
