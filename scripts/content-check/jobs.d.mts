export interface Course { id: string; sections: string[] }
export interface Job { name: string; language: string; sections: string }
export const SPLIT: Record<string, number>
export function makeJobs(courses: Course[], split?: Record<string, number>): Job[]
export function readCourses(content?: string): Course[]
