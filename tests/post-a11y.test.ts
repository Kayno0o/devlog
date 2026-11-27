import { afterAll, expect, it } from 'bun:test'
import { a11y, openSite } from './browser'

const browser = await openSite()

afterAll(async () => browser.close())

const posts = Array.from(new Bun.Glob('*/*.md').scanSync('src/content/posts'), (path) => {
  const [locale, file] = path.split('/') as [string, string]
  const slug = file.replace('.md', '')

  return locale === 'en' ? `/posts/${slug}` : `/${locale}/posts/${slug}`
})

it.each(posts)('%s breaks no axe rule', async (path) => {
  const page = await browser.open(path)
  const articles = await page.evaluate(() => document.querySelectorAll('article').length)
  const broken = (await a11y(page)).flatMap(rule => rule.nodes.map(node => `${rule.id}: ${node.target}`))

  await page.close()

  expect(articles).toBe(1)
  expect(broken).toEqual([])
}, 30_000)
