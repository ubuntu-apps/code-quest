/**
 * Prints the jobs that check the lessons on GitHub (.github/workflows/check-lessons.yml), as JSON.
 * They run at the same time, so the slowest one decides how long the checks take.
 *
 * The jobs come from public/content/index.json, so a new course or section is always checked: a new
 * course gets one job, until it is slow enough for a line in SPLIT.
 *
 * Usage: node scripts/content-check/jobs.mjs
 */
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const CONTENT = resolve(import.meta.dirname, '..', '..', 'public', 'content')

/**
 * How many jobs a slow course is split into (docs: ARCHITECTURE.md, "Content checker"). GitHub runs
 * 20 jobs at a time, for all pull requests and deploys together.
 */
export const SPLIT = { cpp: 5, rust: 10 }

/**
 * @param {{ id: string, sections: string[] }[]} courses
 * @param {Record<string, number>} [split]
 * @returns {{ name: string, language: string, sections: string }[]} `sections` is what --section takes.
 */
export function makeJobs(courses, split = SPLIT) {
  return courses.flatMap(({ id, sections }) => {
    if (!sections.length) throw new Error(`The course "${id}" has no sections to check.`)
    const count = Math.min(split[id] ?? 1, sections.length)
    return Array.from({ length: count }, (_, i) => {
      const from = Math.floor((i * sections.length) / count)
      const to = Math.floor(((i + 1) * sections.length) / count)
      const own = sections.slice(from, to).map((section) => `${id}/${section}`)
      const name = count === 1 ? id : own.length === 1 ? own[0] : `${id} ${i + 1} of ${count}`
      return { name, language: id, sections: own.join(',') }
    })
  })
}

/** Every published course, with its sections. */
export function readCourses(content = CONTENT) {
  const read = (path) => JSON.parse(readFileSync(join(content, path), 'utf8'))
  return read('index.json').languages.map((course) => ({ id: course.id, sections: read(course.path).sections.map((s) => s.id) }))
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) console.log(JSON.stringify(makeJobs(readCourses())))
