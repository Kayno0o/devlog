import type { PrunellePlugin } from 'prunelle/config'
import type { Page } from './html'
import { testApp } from 'prunelle/test'
import config from '../prunelle.config'
import { readPage } from './html'

// A production build shows drafts only when the collection sets `includeDrafts`, so the browser tests, which run one, add it to src/content.ts as the build reads it.
const withDrafts: PrunellePlugin = {
  name: 'tests-with-drafts',
  transform(code, id) {
    if (!id.endsWith('src/content.ts'))
      return undefined

    const changed = code.replace('headingLinks: true,', 'headingLinks: true, includeDrafts: true,')

    if (changed === code)
      throw new Error('tests/site.ts: src/content.ts no longer has the `headingLinks: true,` line the drafts rewrite hooks onto.')

    return changed
  },
}

/** The site built as published, which leaves out the drafts. */
export const site = await testApp({ root: '.' })

/** The site built for production with its drafts, for the browser tests. */
export const draftsOptions = { root: '.', plugins: [...config.plugins ?? [], withDrafts] }

/** The site as `prunelle dev` shows it, drafts included. */
export const devSite = await testApp({ root: '.', dev: true })

export async function visit(app: typeof site, path: string): Promise<Page> {
  const res = await app.get(path)

  return readPage(res.status, await res.text())
}
