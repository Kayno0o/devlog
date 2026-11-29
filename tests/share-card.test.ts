import { $ } from 'bun'
import { expect, it } from 'bun:test'
import { site, visit } from './site'

// @prunellejs/images draws the banner in a 260 px box at x 860, y 175 of the 1200x630 card
const BANNER_CROP = '100x100+1010+225'
const SVG_BANNER = '<image href="data:'

// The card is a PNG when rsvg-convert or magick can rasterize it, else its SVG source; reading a PNG back takes magick.
const unreadable = Bun.which('rsvg-convert') !== null && Bun.which('magick') === null

async function hasBanner(post: string): Promise<boolean> {
  const card = (await visit(site, post)).meta('og:image')

  if (card === undefined)
    throw new Error(`${post} has no og:image`)

  const res = await site.get(new URL(card, 'http://localhost').pathname)

  expect(res.status).toBe(200)
  const bytes = await res.bytes()

  if (res.headers.get('content-type')?.startsWith('image/svg') === true)
    return new TextDecoder().decode(bytes).includes(SVG_BANNER)

  // one colour in the box is the bare background
  const colors = await $`magick png:- -crop ${BANNER_CROP} +repage -format %k info: < ${bytes}`.text()

  return Number(colors) > 1
}

it.skipIf(unreadable)('draws a kay post\'s share card on the kay banner', async () => {
  expect(await hasBanner('/posts/introducing-kay')).toBe(true)
  expect(await hasBanner('/posts/five-frameworks')).toBe(false)
})

it('gives every page outside the posts a share card of its own, served by the site', async () => {
  const cards = new Set<string>()

  for (const path of ['/', '/about', '/legal', '/fr', '/fr/about', '/fr/legal']) {
    const card = (await visit(site, path)).meta('og:image')

    expect(card, path).toBeString()
    expect((await site.get(new URL(card ?? '', 'http://localhost').pathname)).status, path).toBe(200)
    cards.add(card ?? '')
  }

  expect(cards.size).toBe(6)
})
