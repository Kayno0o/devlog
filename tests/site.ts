import type { PrunellePlugin } from 'prunelle/config'
import type { Page } from './html'
import { testApp } from 'prunelle/test'
import config from '../prunelle.config'
import { readPage } from './html'

// The collection takes its drafts from `includeDrafts` in src/content.ts, which only the source sets, so a test that needs the drafts rewrites it as the build reads it: kaynooo/prunelle#47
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

/** The site as `prunelle dev` shows it, drafts included. */
export const devOptions = { root: '.', dev: true, plugins: [...config.plugins ?? [], withDrafts] }
export const devSite = await testApp(devOptions)

export async function visit(app: typeof site, path: string): Promise<Page> {
  const res = await app.get(path)

  return readPage(res.status, await res.text())
}
