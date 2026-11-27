import { expect, it } from 'bun:test'
import { highlight } from '../src/highlight'
import { render } from './components'
import { devSite, visit } from './site'

const heading = (depth: number, text: string) => ({ level: depth, id: text.toLowerCase(), text })
const code = /<(pre|code)\b[\s\S]*?<\/\1>/g
// a capitalized tag left in the HTML, raw or escaped
const componentLeft = /<[A-Z]|&lt;[A-Z]/
// a chart spreads one attribute per line, and its rows one per line
const chart = /^<BarChart\n([\s\S]*?)\n\/>$/gm
const chartTitle = /^ {2}title="([^"]*)"$/m
const chartBetter = /^ {2}better="(lower|higher)"$/m
const chartRows = /^ {2}rows=\{(\[[\s\S]*?\n {2}\])\}$/m
const oneLineComponent = /^<[A-Z]\w* .{100,}\/>$/m

it('lists a long post\'s sections, and nothing for a short one', async () => {
  const long = await render('Toc', { headings: [heading(2, 'One'), heading(3, 'Inner'), heading(2, 'Two'), heading(2, 'Three'), heading(2, 'Four')] })
  const short = await render('Toc', { headings: [heading(2, 'One'), heading(2, 'Two'), heading(2, 'Three')] })

  expect(long).toContain('<a href="#four">Four</a>')
  expect(long).not.toContain('Inner')
  expect(short).not.toContain('Contents')
})

it('shows a post\'s date, its update, its reading time and its tags', async () => {
  const meta = await render('PostMeta', { date: new Date('2026-10-09'), updated: new Date('2026-10-12'), minutes: 2, tags: ['kay'] })
  const plain = await render('PostMeta', { date: new Date('2026-10-09'), minutes: 2 })

  expect(meta).toContain('updated <time datetime="2026-10-12T00:00:00.000Z">Oct 12, 2026</time>')
  expect(meta).toContain('2 min read')
  expect(meta).toContain('<li class="tag tag-kay">kay</li>')
  expect(plain).not.toContain('updated')
})

it('labels a code block with its language, and a plain one with none', () => {
  expect(highlight('const a = 1', 'ts')).toContain('data-language="ts"')
  expect(highlight('plain', undefined)).not.toContain('data-language')
})

it('ties a tab\'s label to its radio, checked only when asked', async () => {
  const first = await render('Tab', { group: 'component', label: 'SvelteKit', checked: true })
  const other = await render('Tab', { group: 'component', label: 'Astro' })

  expect(first).toContain('name="component" id="component-sveltekit" checked')
  expect(first).toContain('<label class="tab-label" for="component-sveltekit">SvelteKit</label>')
  expect(other).not.toContain('checked')
})

it('folds a note under its title, closed until opened', async () => {
  const html = await render('Note', { title: 'How it was measured' })

  expect(html).toMatch(/<details class="note [^"]*">/)
  expect(html).toContain('<span>How it was measured</span></summary>')
})

it('frames a page lazily, named for screen readers', async () => {
  const html = await render('Embed', { src: '/llm-bench/bookshelf/books', title: 'The bookshelf' })

  expect(html).toContain('src="/llm-bench/bookshelf/books" title="The bookshelf" loading="lazy"')
})

// a component tag the markdown renderer cannot read stays in the post as text, which prunelle check does not report
it('leaves no component of the posts as text', async () => {
  const left: string[] = []

  for (const path of new Bun.Glob('src/content/posts/*/*.md').scanSync()) {
    const [locale, file] = path.split('/').slice(-2) as [string, string]
    const page = await visit(devSite, `${locale === 'en' ? '' : `/${locale}`}/posts/${file.replace('.md', '')}`)
    const article = page.find('article')[0]

    if (page.status !== 200 || article === undefined) {
      left.push(`${path}: no article (status ${page.status})`)

      continue
    }

    const html = article.html.replace(code, '')
    const at = html.search(componentLeft)

    if (at !== -1) {
      left.push(`${path}: ${html.slice(at, at + 60)}`)
    }
  }

  expect(left).toEqual([])
})

it('ranks each group of a post\'s charts from best to worst', async () => {
  const unranked: string[] = []
  let ranked = 0

  for (const path of new Bun.Glob('src/content/posts/*/*.md').scanSync()) {
    for (const [, body = ''] of (await Bun.file(path).text()).matchAll(chart)) {
      const better = body.match(chartBetter)?.[1]

      if (better === undefined) {
        continue
      }

      const title = body.match(chartTitle)?.[1]
      const rows: { group?: string, value: number }[] = JSON.parse(body.match(chartRows)?.[1] ?? '[]')
      const sign = better === 'lower' ? 1 : -1

      ranked++

      if (rows.some((row, i) => i > 0 && row.group === rows[i - 1]?.group && sign * (row.value - (rows[i - 1]?.value ?? 0)) < 0)) {
        unranked.push(`${path}: ${title}`)
      }
    }
  }

  expect(ranked).toBeGreaterThan(50)
  expect(unranked).toEqual([])
})

it('spreads a long component over one attribute per line', async () => {
  const long: string[] = []

  for (const path of new Bun.Glob('src/content/posts/*/*.md').scanSync()) {
    const line = (await Bun.file(path).text()).match(oneLineComponent)?.[0]

    if (line !== undefined) {
      long.push(`${path}: ${line.slice(0, 60)}`)
    }
  }

  expect(long).toEqual([])
})
