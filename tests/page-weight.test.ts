import type { ServerPluginAPI } from 'prunelle/config'
import type { RequestContext } from 'prunelle/server'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { brotliCompressSync, constants } from 'node:zlib'
import { afterAll, describe, expect, it } from 'bun:test'
import { pageWeight } from '../src/page-weight'

const dir = mkdtempSync(join(tmpdir(), 'page-weight-'))
const files: Record<string, string> = { '/app.css': 'a { color: red }', '/logo.svg': '<svg></svg>', '/favicon.ico': 'icon'.repeat(500), '/favicon.svg': '<svg viewBox="0 0 32 32"/>', '/charts.js': 'export {}', '/apple-touch-icon.png': 'touch' }

for (const [url, text] of Object.entries(files)) {
  await Bun.write(join(dir, 'public', url), text)
}

afterAll(() => rmSync(dir, { recursive: true, force: true }))

// the plugin compresses at quality 6, which sizes a page a few bytes off the default
const brotli = (text: string): number => brotliCompressSync(text, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }).length
const weight = /This page: ([\d.]+) KB/
const plugin = pageWeight()

await plugin.server?.({ root: dir, outDir: join(dir, 'out'), assetPrefix: '/_pru' } as ServerPluginAPI)

const transformHtml = async (html: string, locale = 'en'): Promise<string> => plugin.transformHtml!(html, { locals: { locale } } as unknown as RequestContext)

async function transform(body: string): Promise<string> {
  const html = `<html><head><link rel="stylesheet" href="/app.css"><link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-touch-icon.png"></head><body>${body}<footer><span data-page-weight></span></footer></body></html>`

  return transformHtml(html)
}

describe('pageWeight', () => {
  it('counts the page and each file a first visit fetches once, as served: text brotli, an icon as it is', async () => {
    const html = await transform('<img src="/logo.svg"><img src="/logo.svg"><iframe src="/elsewhere" loading="lazy"></iframe><script type="speculationrules">{}</script>')
    const linked = brotli(files['/app.css']!) + brotli(files['/logo.svg']!) + files['/favicon.ico']!.length

    expect(html).toContain(', no JavaScript.</span>')
    expect(Number(weight.exec(html)?.[1])).toBe(Number(((brotli(html) + linked) / 1024).toFixed(1)))
  })

  it('counts the SVG icon alone when the page links one, as a browser drawing it fetches no other', async () => {
    const html = await transform('<link rel="icon" href="/favicon.svg" type="image/svg+xml">')
    const linked = brotli(files['/app.css']!) + brotli(files['/favicon.svg']!)

    expect(Number(weight.exec(html)?.[1])).toBe(Number(((brotli(html) + linked) / 1024).toFixed(1)))
  })

  it('claims no JavaScript only on a page loading none', async () => {
    const html = await transform('<script src="/charts.js" type="module"></script>')

    expect(html).toMatch(/This page: [\d.]+ KB\.<\/span>/)
  })

  it('leaves a page without the footer slot as it is', async () => {
    const html = '<p>Nothing here</p>'

    expect(await transformHtml(html)).toBe(html)
  })
})
