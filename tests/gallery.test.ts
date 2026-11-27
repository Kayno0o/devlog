import type { BrowserPage } from 'prunelle/test'
import { afterAll, expect, it } from 'bun:test'
import { a11y, openSite } from './browser'

// the Herdr post is a draft with three images
const browser = await openSite()

afterAll(async () => browser.close())

async function waitForCount(page: BrowserPage, text: string): Promise<void> {
  const deadline = Date.now() + 5000

  while (await page.text('.gallery-count') !== text) {
    if (Date.now() > deadline)
      throw new Error(`the gallery count never read ${text}`)

    await Bun.sleep(25)
  }
}

it('opens a post\'s image in the gallery and steps through the others', async () => {
  const page = await browser.open('/posts/herdr-review')
  // a page cannot press a key, so the gallery's keydown gets a synthetic event and Escape becomes the requestClose it asks for: kaynooo/prunelle#50
  const pressInGallery = async (key: string) => page.evaluate(`document.querySelector('dialog.gallery').dispatchEvent(new KeyboardEvent('keydown', { key: '${key}', bubbles: true }))`)

  try {
    await page.click('.gallery-open')
    await waitForCount(page, '1 / 3')
    expect(await page.text('dialog.gallery figcaption')).toStartWith('The Review tab')

    await pressInGallery('ArrowRight')
    await waitForCount(page, '2 / 3')
    await page.click('.gallery-step[data-step="-1"]')
    await page.click('.gallery-step[data-step="-1"]')
    await waitForCount(page, '3 / 3')
    expect(await a11y(page, 'dialog.gallery')).toEqual([])

    await page.evaluate(`document.querySelector('dialog.gallery').requestClose()`)
    await page.waitFor(() => !document.querySelector('dialog.gallery[open]'))
    await page.click('.gallery-open')
    await page.click('.gallery-close')
    await page.waitFor(() => !document.querySelector('dialog.gallery[open]'))
    expect(page.errors).toEqual([])
  }
  finally {
    await page.close()
  }
})
