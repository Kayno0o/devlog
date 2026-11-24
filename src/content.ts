import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { defineCollection } from '@kayjs/content'
import { optimizeImageFile } from '@kayjs/images'
import { BarChart } from './components/BarChart'
import { BenchTable } from './components/BenchTable'
import { Embed } from './components/Embed'
import { Note } from './components/Note'
import { Stats } from './components/Stats'
import { Tab } from './components/Tab'
import { Tabs } from './components/Tabs'
import { highlight } from './highlight'
import { type PostMetaData, postSchema, PROJECT_ROOT } from './posts-meta'

export type { PostMetaData } from './posts-meta'
export { PROJECT_ROOT } from './posts-meta'

export const posts = defineCollection<PostMetaData>({
  dir: join(PROJECT_ROOT, 'src/content/posts'),
  localized: true,
  defaultLocale: 'en',
  schema: postSchema,
  components: { BarChart, BenchTable, Embed, Note, Stats, Tab, Tabs },
  highlight,
  headingLinks: true,
  resolveImage(src, file) {
    if (!file || !src.startsWith('.'))
      return undefined
    const abs = resolve(dirname(file), src)
    if (!existsSync(abs))
      return undefined
    const asset = optimizeImageFile(abs, {
      outPublicDir: join(PROJECT_ROOT, 'dist/public'),
      cacheDir: join(PROJECT_ROOT, '.kay-cache/images'),
      widths: [640, 1280],
      formats: ['webp'],
      quality: 82,
    })
    return {
      src: asset.src,
      srcset: asset.webpSrcset,
      sizes: '(min-width: 48rem) 42rem, 100vw',
      width: asset.width,
      height: asset.height,
      loading: 'lazy',
    }
  },
  sort: (a, b) => b.data.date.getTime() - a.data.date.getTime(),
})
