import type { StandardSchemaV1 } from 'kay/server'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineCollection } from '@kayjs/content'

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
      if (!raw || typeof raw !== 'object')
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

/** Fast metadata-only collection for RSS, sitemap, and post index (no Shiki/TSX overhead). */
export const postsMeta = defineCollection<PostMetaData>({
  dir: join(PROJECT_ROOT, 'src/content/posts'),
  localized: true,
  defaultLocale: 'en',
  schema: postSchema,
  sort: (a, b) => b.data.date.getTime() - a.data.date.getTime(),
})
