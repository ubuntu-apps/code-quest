/**
 * Generates the C course's JSON files (public/content/c) from data/.
 * Run: node scripts/c-curriculum/generate.mjs
 * Then check every answer: npm run check:content -- --language c
 */
import language from '../../src/features/languages/c/language.json' with { type: 'json' }
import { CourseGenerator } from '../course-kit/CourseGenerator.mjs'
import { COURSE } from './data/course.mjs'

await new CourseGenerator({ language, course: COURSE }).run()
