import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { courseGroups } from './courseGroups'
import { rootIndexSchema } from './curriculumSchemas'

const course = (id: string) => ({ id, title: id.toUpperCase(), path: `${id}/index.json` })
const ids = (root: Parameters<typeof courseGroups>[0]) => courseGroups(root).map((group) => [group.title, ...group.courses.map(({ id }) => id)])

describe('courseGroups', () => {
  it('puts the courses under their headings, in the order of the group', () => {
    const groups = [{ id: 'web', title: 'Web', languages: ['b', 'a'] }]
    expect(ids({ groups, languages: [course('a'), course('b')] })).toEqual([['Web', 'b', 'a']])
  })

  it('never loses a course that no group lists, and leaves out unknown ids and empty groups', () => {
    const groups = [
      { id: 'web', title: 'Web', languages: ['a', 'gone'] },
      { id: 'empty', title: 'Empty', languages: [] },
    ]
    expect(ids({ groups, languages: [course('a'), course('b')] })).toEqual([
      ['Web', 'a'],
      ['More courses', 'b'],
    ])
  })

  it('shows one plain list without groups', () => {
    expect(ids({ languages: [course('a'), course('b')] })).toEqual([['Courses', 'a', 'b']])
  })

  it('gives every published course a place in a group', () => {
    const root = rootIndexSchema.parse(JSON.parse(readFileSync('public/content/index.json', 'utf8')))
    expect(courseGroups(root).map(({ id }) => id)).toEqual(['web', 'data', 'systems'])
  })
})
