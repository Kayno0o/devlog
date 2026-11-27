import { expect, it } from 'bun:test'
import { site, visit } from './site'

it('lists the posts, newest first', async () => {
  const home = await visit(site, '/')
  const dates = home.find('.timeline time').map(time => time.attributes.datetime ?? '')

  expect(home.status).toBe(200)
  expect(home.links()).toContain('/posts/five-frameworks')
  expect(dates.length).toBeGreaterThan(1)
  expect(dates).toEqual(dates.toSorted().toReversed())
})

it('names its author, and gives contact links in the footer', async () => {
  const home = await visit(site, '/')

  const code = home.find('a[href="https://github.com/Kayno0o"]')[0]

  expect(home.text('h1')).toBe('Hi, I\'m Kévyn')
  expect(code?.text).toBe('my code')
  expect(code?.html).toStartWith('<svg')
  expect(home.links()).toContain('mailto:contact@kaynooo.fr')
  expect(home.links()).toContain('https://github.com/Kayno0o/devlog')
})

it('links kay\'s docs site from the header, on kay\'s mark', async () => {
  const home = await visit(site, '/')

  expect(home.find('header a[href="https://kayjs.kaynooo.fr"] img')[0]?.attributes.src).toContain('kay-logo')
})

it('links the about page from the intro and from the header on every page', async () => {
  const home = await visit(site, '/')
  const about = await visit(site, '/about')

  expect(home.links().filter(link => link === '/about')).toHaveLength(2)
  expect(about.status).toBe(200)
  expect(about.links()).toContain('/about')
  expect(about.text()).toContain('How I got here')
})

it('opens every link of the about page on its icon', async () => {
  const about = await visit(site, '/about')
  const links = about.find('article a')

  expect(links.length).toBeGreaterThan(10)
  expect(links.filter(link => !link.html.startsWith('<svg') && !link.html.startsWith('<img'))).toEqual([])
})

it('serves the feed', async () => {
  const feed = await visit(site, '/rss.xml')

  expect(feed.status).toBe(200)
  expect(feed.html).toContain('<title>devlog</title>')
})

it('serves the favicon and links it from every page', async () => {
  const icon = await visit(site, '/favicon.svg')
  const home = await visit(site, '/')

  expect(icon.status).toBe(200)
  expect(home.find('link[rel="icon"][href="/favicon.svg"]')).toHaveLength(1)
})

it('gives a legal notice naming its publisher and host, linked from every page\'s footer', async () => {
  const about = await visit(site, '/about')
  const legal = await visit(site, '/legal')
  const french = await visit(site, '/fr/legal')

  expect(about.find('footer a[href="/legal"]')).toHaveLength(1)
  expect(legal.status).toBe(200)
  expect(legal.text('h1')).toBe('Legal notice')
  expect(legal.links()).toContain('mailto:contact@kaynooo.fr')
  expect(legal.text()).toContain('I host this blog myself')
  expect(french.text('h1')).toBe('Mentions légales')
  expect(french.find('footer a[href="/fr/legal"]')).toHaveLength(1)
})
