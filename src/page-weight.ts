import type { PrunellePlugin } from 'prunelle/config'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync, constants as zlibConstants } from 'node:zlib'

const BROTLI_OPTS = { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 6 } }

const SLOT_RE = /<span\s[^>]*\bdata-page-weight[^>]*><\/span>/
const TAG_RE = /<(img|script|link)\b[^>]*>/g
const SRC_RE = /\bsrc="([^"]+)"/
const HREF_RE = /\bhref="([^"]+)"/
const REL_RE = /\brel="([^"]+)"/
const TYPE_RE = /\btype="([^"]+)"/
const COMPRESSED_RE = /\.(?:css|m?js|svg|json|xml|txt|html)$/
const FETCHED_RELS = new Set(['stylesheet', 'modulepreload'])
const JS_TYPES = new Set(['module', 'text/javascript'])

const ENGLISH = { label: 'This page: ', unit: ' KB', noJavascript: ', no JavaScript' }
const LINES = new Map([
  ['en', ENGLISH],
  ['fr', { label: 'Cette page\u00A0: ', unit: '\u00A0Ko', noJavascript: ', sans JavaScript' }],
])

function linkedUrls(html: string): { urls: Set<string>, javascript: boolean } {
  const urls = new Set<string>()
  const icons: string[] = []
  let svgIcon: string | undefined
  let javascript = false

  for (const [element, name] of html.matchAll(TAG_RE)) {
    if (name === 'link') {
      const url = HREF_RE.exec(element)?.[1]
      const relation = REL_RE.exec(element)?.[1] ?? ''

      if (url !== undefined && relation === 'icon') {
        icons.push(url)
        svgIcon ??= TYPE_RE.exec(element)?.[1] === 'image/svg+xml' ? url : undefined
      }
      else if (url !== undefined && FETCHED_RELS.has(relation)) {
        urls.add(url)
      }

      continue
    }

    if (name === 'script') {
      const scriptType = TYPE_RE.exec(element)?.[1]

      javascript ||= scriptType === undefined || JS_TYPES.has(scriptType)
    }

    const url = SRC_RE.exec(element)?.[1]

    if (url !== undefined)
      urls.add(url)
  }

  for (const icon of svgIcon === undefined ? icons : [svgIcon])
    urls.add(icon)

  return { urls, javascript }
}

function formatLine(bytes: number, javascript: boolean, locale: string): string {
  const text = LINES.get(locale) ?? ENGLISH
  const size = `${(bytes / 1024).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${text.unit}`

  return `<span class="font-mono" data-page-weight>${text.label}${size}${javascript ? '' : text.noJavascript}.</span>`
}

export function pageWeight(): PrunellePlugin {
  let rootDir = ''
  let outDir = ''
  let assetPrefix = '/_pru'
  const sizeCache = new Map<string, number>()

  async function servedSize(path: string): Promise<number> {
    const cached = sizeCache.get(path)

    if (cached !== undefined)
      return cached

    const bytes = await Bun.file(path).bytes()
    const size = COMPRESSED_RE.test(path) ? brotliCompressSync(bytes, BROTLI_OPTS).length : bytes.length

    sizeCache.set(path, size)

    return size
  }

  function resolveUrl(url: string): string | undefined {
    if (!outDir || !url.startsWith('/'))
      return undefined

    if (url.startsWith(`${assetPrefix}/`)) {
      const candidate = join(outDir, 'client', url.slice(assetPrefix.length + 1))

      return existsSync(candidate) ? candidate : undefined
    }

    const pub = join(outDir, 'public', url.slice(1))

    if (existsSync(pub))
      return pub

    if (rootDir) {
      const srcPub = join(rootDir, 'public', url.slice(1))

      if (existsSync(srcPub))
        return srcPub
    }

    return undefined
  }

  return {
    name: 'page-weight',
    server(api) {
      rootDir = api.root
      outDir = api.outDir
      assetPrefix = api.assetPrefix
      sizeCache.clear()
    },
    async transformHtml(html, ctx) {
      if (!SLOT_RE.test(html))
        return html

      const locale = ctx.locals.locale ?? 'en'
      const { urls, javascript } = linkedUrls(html)
      const paths = Array.from(urls, resolveUrl).filter((p): p is string => p !== undefined)
      const sizes = await Promise.all(paths.map(servedSize))
      const linked = sizes.reduce((sum, size) => sum + size, 0)

      const estimate = html.replace(SLOT_RE, () => formatLine(brotliCompressSync(html, BROTLI_OPTS).length + linked, javascript, locale))

      return html.replace(SLOT_RE, () => formatLine(brotliCompressSync(estimate, BROTLI_OPTS).length + linked, javascript, locale))
    },
  }
}
