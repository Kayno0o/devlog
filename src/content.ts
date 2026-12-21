import type { StandardSchemaV1 } from 'prunelle/server'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineCollection } from '@prunellejs/content'

export interface PostMetaData {
  title: string
  description: string
  date: Date
  updated?: Date | undefined
  tags: string[]
  draft?: boolean | undefined
}

function findRoot(): string {
  for (const candidate of [
    resolve(import.meta.dir, '..'),
    resolve(import.meta.dir, '../..'),
    resolve(import.meta.dir, '../../..'),
    process.cwd(),
  ]) {
    if (existsSync(join(candidate, 'src/content/posts')))
      return candidate
  }

  return process.cwd()
}

export const PROJECT_ROOT = findRoot()

function toDate(value: unknown, field: string): Date {
  if (value instanceof Date)
    return value

  if (typeof value === 'string' || typeof value === 'number') {
    const d = new Date(value)

    if (!Number.isNaN(d.getTime()))
      return d
  }

  throw new Error(`Invalid date for "${field}": ${String(value)}`)
}

export const postSchema: StandardSchemaV1<unknown, PostMetaData> = {
  '~standard': {
    version: 1,
    vendor: 'devlog',
    validate(raw) {
      if (raw === null || typeof raw !== 'object')
        return { issues: [{ message: 'frontmatter must be an object' }] }

      const obj = raw as Record<string, unknown>

      if (typeof obj.title !== 'string' || !obj.title)
        return { issues: [{ message: 'title is required' }] }

      if (typeof obj.description !== 'string' || !obj.description)
        return { issues: [{ message: 'description is required' }] }

      try {
        const date = toDate(obj.date, 'date')
        const updated = obj.updated !== undefined ? toDate(obj.updated, 'updated') : undefined
        const tags = Array.isArray(obj.tags) ? obj.tags.map(String) : []
        const draft = obj.draft === true

        return {
          value: {
            title: obj.title,
            description: obj.description,
            date,
            ...(updated !== undefined ? { updated } : {}),
            tags,
            draft,
          },
        }
      }
      catch (err) {
        return { issues: [{ message: err instanceof Error ? err.message : String(err) }] }
      }
    },
  },
}

export const posts = defineCollection<PostMetaData>({
  dir: 'src/content/posts',
  linkPrefix: '/posts',
  localized: true,
  defaultLocale: 'en',
  schema: postSchema,
  headingLinks: true,
  sort: (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  render: async () => {
    const [
      { highlight },
      { BarChart },
      { BenchTable },
      { Embed },
      { Note },
      { Stats },
      { Tab },
      { Tabs },
    ] = await Promise.all([
      import('./highlight'),
      import('./components/BarChart'),
      import('./components/BenchTable'),
      import('./components/Embed'),
      import('./components/Note'),
      import('./components/Stats'),
      import('./components/Tab'),
      import('./components/Tabs'),
    ])

    return {
      highlight,
      components: { BarChart, BenchTable, Embed, Note, Stats, Tab, Tabs },
    }
  },
})
