import type { RootIndex } from './types'

export type CourseRef = RootIndex['languages'][number]

export interface CourseGroup {
  id: string
  title: string
  courses: CourseRef[]
}

/** The courses under their headings. A course that no group lists still shows, in a group of its own at the end. */
export function courseGroups({ groups = [], languages }: RootIndex): CourseGroup[] {
  const left = new Map(languages.map((course) => [course.id, course]))
  const named = groups.map(({ id, title, languages: ids }) => ({
    id,
    title,
    courses: ids.flatMap((courseId) => {
      const course = left.get(courseId)
      left.delete(courseId)
      return course ? [course] : []
    }),
  }))
  const rest = { id: 'more', title: groups.length > 0 ? 'More courses' : 'Courses', courses: [...left.values()] }
  return [...named, rest].filter((group) => group.courses.length > 0)
}
