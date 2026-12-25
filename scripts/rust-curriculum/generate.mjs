/**
 * Generates the Rust course's JSON files (public/content/rust) from data/.
 * Run: node scripts/rust-curriculum/generate.mjs
 * Then check every answer: npm run check:content -- --language rust
 */
import language from '../../src/features/languages/rust/language.json' with { type: 'json' }
import { CourseGenerator } from '../course-kit/CourseGenerator.mjs'
import { COURSE } from './data/course.mjs'

// Progress is saved by stage id, so two stages with the same one would share it. check-lesson-ids.mjs
// finds that only in published courses.
const ids = COURSE.flatMap((section) => section.topics.map((topic) => topic.id))
const repeated = ids.filter((id, i) => ids.indexOf(id) !== i)
if (repeated.length) throw new Error(`Two stages use the same id: ${repeated.join(', ')}`)

await new CourseGenerator({ language, course: COURSE }).run()
