/**
 * Generates the interactive pages course's JSON files (public/content/interactive) from data/.
 * Run: node scripts/interactive-curriculum/generate.mjs
 * Then check every answer: npm run check:content -- --language interactive
 */
import language from '../../src/features/languages/interactive/language.json' with { type: 'json' }
import { CourseGenerator } from '../course-kit/CourseGenerator.mjs'
import { COURSE } from './data/course.mjs'

await new CourseGenerator({ language, course: COURSE }).run()
