import { $ } from 'bun'
import { expect, it } from 'bun:test'
import { site, visit } from './site'

// Unique colors in the card's right-hand box, where the banner goes: one means the bare background.
async function colorsAtBanner(post: string): Promise<number> {
  const card = (await visit(site, post)).meta('og:image')
  const png = await site.get(new URL(card ?? '', 'http://localhost').pathname)
  const colors = await $`magick png:- -crop 100x100+1010+225 +repage -format %k info: < ${png}`.text()

  return Number(colors)
}

it('draws a kay post\'s share card on the kay banner', async () => {
  expect(await colorsAtBanner('/posts/introducing-kay')).toBeGreaterThan(1)
  expect(await colorsAtBanner('/posts/five-frameworks')).toBe(1)
})
