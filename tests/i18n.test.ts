import { expect, it } from 'bun:test'
import config from '../prunelle.config'
import { benches } from '../src/benches'
import { render } from './components'
import { site, visit } from './site'

it('serves the French copy of a page under /fr, its links staying in French', async () => {
  const home = await visit(site, '/fr')

  expect(home.status).toBe(200)
  expect(home.find('html')[0]?.attributes.lang).toBe('fr')
  expect(home.text('h1')).toBe('Salut, moi c\'est Kévyn')
  expect(home.find('main a[href="/fr/about"]')[0]?.text).toBe('sur moi')
  expect(home.links()).toContain('/fr/rss.xml')
  expect(home.text('footer')).toContain('Fait avec prunelle')
  expect(home.find('footer a[href="https://github.com/Kayno0o/prunelle"]')[0]?.text).toBe('prunelle')
})

it('describes the site in each page\'s language, a page\'s own description replacing it', async () => {
  const home = await visit(site, '/')
  const french = await visit(site, '/fr')
  const about = await visit(site, '/fr/about')

  expect(home.meta('description')).toStartWith('My devlog')
  expect(french.meta('description')).toStartWith('Mon devlog')
  expect(about.find('meta[name="description"]')).toHaveLength(1)
  expect(about.meta('description')).toStartWith('Moi c\'est Kévyn')
})

it('links each page to its copy in the other language', async () => {
  const about = await visit(site, '/about')
  const french = await visit(site, '/fr/about')

  expect(about.find('a[hreflang]').map(({ attributes, text }) => [attributes.href, attributes.lang, text])).toEqual([['/fr/about', 'fr', 'Français']])
  expect(french.find('a[hreflang]').map(({ attributes, text }) => [attributes.href, attributes.lang, text])).toEqual([['/about', 'en', 'English']])
})

it('opens every link of the French about page on its icon', async () => {
  const about = await visit(site, '/fr/about')
  const links = about.find('article a')

  expect(about.text()).toContain('Comment j\'en suis arrivé là')
  expect(links.length).toBeGreaterThan(10)
  expect(links.filter(link => !link.html.startsWith('<svg') && !link.html.startsWith('<img'))).toEqual([])
})

it('writes a feed per language', async () => {
  const emitted = new Map<string, string>()
  const contentPlugin = config.plugins?.find(plugin => plugin.name === '@prunellejs/content')

  // A running server rewrites /fr/rss.xml to /rss.xml before routing, so the French feed is read as the build writes it for the static deploy: kaynooo/prunelle#48
  await contentPlugin?.build?.({ site: 'https://log.kaynooo.fr', emitPublic: (path: string, body: string | Uint8Array) => emitted.set(path, String(body)) } as never)
  const feed = emitted.get('fr/rss.xml') ?? ''

  expect(feed).toContain('<title>devlog</title>')
  expect(feed).toContain('<description>Notes sur la construction de kay')
  expect(feed).toMatch(/<link>https:\/\/log\.kaynooo\.fr\/fr\/posts\/[^<]+<\/link>/)
})

it('writes a post\'s dates, reading time and chart in French', async () => {
  const meta = await render('PostMeta', { date: new Date('2026-10-09'), updated: new Date('2026-10-12'), minutes: 2 }, 'fr')
  const chart = await render('BarChart', { title: 'Rendu', unit: 'ms', better: 'lower', bench: 'astro', rows: [{ label: 'kay', value: 1234.5 }] }, 'fr')

  expect(meta).toContain('mis à jour le <time datetime="2026-10-12T00:00:00.000Z">12 oct. 2026</time>')
  expect(meta).toContain('2 min de lecture')
  expect(chart).toContain('plus bas, c\'est mieux')
  expect(chart).toContain('1\u202F234,5 ms')
  expect(chart).toContain(`Source\u00A0: ports Astro, ${benches.astro.date}`)
})

it('weighs a French page in French', async () => {
  const html = (await visit(site, '/fr')).html

  expect(html).toMatch(/Cette page\u00A0: \d+,\d\u00A0Ko, sans JavaScript\.<\/span>/)
})
