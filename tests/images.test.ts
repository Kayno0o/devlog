import { expect, it } from 'bun:test'
import { devSite, site, visit } from './site'

async function unsized(app: typeof site, path: string): Promise<{ images: number, missing: unknown[] }> {
  const images = (await visit(app, path)).find('img')

  return { images: images.length, missing: images.filter(image => image.attributes.width === undefined || image.attributes.height === undefined) }
}

it.each(['/', '/posts/introducing-kay'])('%s sizes every image, so it does not shift as they load', async (path) => {
  const { images, missing } = await unsized(site, path)

  expect(images).toBeGreaterThan(0)
  expect(missing).toEqual([])
})

it('sizes the images of a draft post too', async () => {
  const { images, missing } = await unsized(devSite, '/posts/herdr-review')

  expect(images).toBeGreaterThan(1)
  expect(missing).toEqual([])
})
