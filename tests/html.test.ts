import { expect, it } from 'bun:test'
import { readPage } from './html'

const page = readPage(200, `<html><head><meta name="description" content="Notes"><meta property="og:image" content="/og/a.png"></head>
<body><header><a href="/about">About</a></header><article class="post wide" data-x="1"><h1>Hi <em>there</em></h1><img src="/a.png" alt="A"><a href="/posts/b">B</a></article></body></html>`)

it('finds elements by tag, class, attribute and descendant', () => {
  expect(page.find('article.post.wide').map(el => el.tag)).toEqual(['article'])
  expect(page.find('article[data-x="1"] img')[0]?.attributes.alt).toBe('A')
  expect(page.find('header a')).toHaveLength(1)
  expect(page.find('footer')).toEqual([])
})

it('reads an element\'s text with its children, and its inner HTML', () => {
  expect(page.text('h1')).toBe('Hi there')
  expect(page.find('h1')[0]?.html).toBe('Hi <em>there</em>')
})

it('reads meta by name or property, and every link', () => {
  expect(page.meta('description')).toBe('Notes')
  expect(page.meta('og:image')).toBe('/og/a.png')
  expect(page.meta('missing')).toBeUndefined()
  expect(page.links()).toEqual(['/about', '/posts/b'])
})
