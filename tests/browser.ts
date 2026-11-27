import type { BrowserPage } from 'prunelle/test'
import { testBrowser } from 'prunelle/test'
import { devOptions } from './site'

const axeSource = await Bun.file(Bun.resolveSync('axe-core/axe.min.js', import.meta.dir)).text()

interface Violation {
  id: string
  nodes: { target: string }[]
}

/** The site with its drafts, built for production and served on a port of its own for Chromium. */
export const openSite = async () => testBrowser({ ...devOptions, dev: false })

/** The axe-core rules a page, or the part of it under `scope`, breaks. */
export async function a11y(page: BrowserPage, scope?: string): Promise<Violation[]> {
  await page.evaluate(axeSource)

  return page.evaluate(`axe.run(${scope === undefined ? 'document' : JSON.stringify(scope)}).then(result => result.violations.map(rule => ({ id: rule.id, nodes: rule.nodes.map(node => ({ target: String(node.target) })) })))`)
}
