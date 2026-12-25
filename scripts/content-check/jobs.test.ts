// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { makeJobs, readCourses, SPLIT } from './jobs.mjs'

const workflow = (name: string) => readFileSync(resolve(import.meta.dirname, '../../.github/workflows', name), 'utf8')

describe('the lesson checks on GitHub', () => {
  it('check every section of every published course once', () => {
    const courses = readCourses()
    const all = courses.flatMap((c) => c.sections.map((s) => `${c.id}/${s}`))
    expect(all.length).toBeGreaterThan(0)
    expect(makeJobs(courses).flatMap((job) => job.sections.split(','))).toEqual(all)
  })

  it('only split courses that exist', () => {
    const ids = readCourses().map((c) => c.id)
    for (const id of Object.keys(SPLIT)) expect(ids).toContain(id)
  })

  it('give a new course a job, and a new section a place', () => {
    expect(makeJobs([{ id: 'new', sections: ['a', 'b'] }], {})).toEqual([{ name: 'new', language: 'new', sections: 'new/a,new/b' }])
    expect(makeJobs([{ id: 'slow', sections: ['a', 'b', 'c'] }], { slow: 2 }).map((job) => job.sections)).toEqual(['slow/a', 'slow/b,slow/c'])
    expect(makeJobs([{ id: 'short', sections: ['a'] }], { short: 5 })).toHaveLength(1)
    expect(() => makeJobs([{ id: 'empty', sections: [] }])).toThrow('no sections')
  })

  it('run for pull requests, and before a deploy', () => {
    const uses = 'uses: ./.github/workflows/check-lessons.yml'
    expect(workflow('ci.yml')).toContain(uses)
    expect(workflow('deploy-pages.yml')).toContain(uses)
    expect(workflow('deploy-pages.yml')).toContain('needs: [build, lessons]')
  })
})
