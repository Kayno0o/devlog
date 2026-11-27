import type { PrunelleChild } from 'prunelle'
import { formatDate as formatLocaleDate, formatNumber as formatLocaleNumber, localizePath } from '@prunellejs/i18n'
import en from './messages/en'
import fr from './messages/fr'

export const LOCALES = ['en', 'fr'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

const RICH_TAG_RE = /<(\w+)>([\s\S]*?)<\/\1>/g

function flatten(obj: Record<string, unknown>, prefix = '', out: Record<string, string> = {}): Record<string, string> {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key

    if (typeof value === 'string')
      out[path] = value
    else if (value !== null && typeof value === 'object')
      flatten(value as Record<string, unknown>, path, out)
  }

  return out
}

export const MESSAGES: Record<Locale, Record<string, string>> = {
  en: flatten(en),
  fr: flatten(fr),
}

export function resolveLocale(value: unknown): Locale {
  return value === 'fr' ? 'fr' : 'en'
}

export function t(locale: string, key: string, params?: Record<string, string | number>): string {
  const loc = resolveLocale(locale)
  let text = MESSAGES[loc][key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? key

  if (params !== undefined) {
    for (const [k, v] of Object.entries(params))
      text = text.replaceAll(`{${k}}`, String(v))
  }

  return text
}

export function localeName(code: string): string {
  if (code === 'fr')
    return 'Français'

  return code === 'en' ? 'English' : code
}

export function localize(path: string, locale: string): string {
  return localizePath(path, locale, DEFAULT_LOCALE, LOCALES, false)
}

export function formatDate(date: Date, locale: string): string {
  return formatLocaleDate(date, locale, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
}

export function formatNumber(value: number, locale: string, digits = 1): string {
  return formatLocaleNumber(value, locale, { maximumFractionDigits: digits })
}

export function formatNumberOpts(value: number, locale: string, opts?: Intl.NumberFormatOptions): string {
  return formatLocaleNumber(value, locale, opts)
}

/** Splits an i18n string containing `<tag>text</tag>` placeholders into prunelle JSX children. */
export function richText(
  locale: string,
  key: string,
  tags: Record<string, (text: string) => PrunelleChild>,
): PrunelleChild[] {
  const text = t(locale, key)
  const out: PrunelleChild[] = []
  let last = 0

  for (const match of text.matchAll(RICH_TAG_RE)) {
    const [whole, tag = '', inner = ''] = match

    if (match.index > last)
      out.push(text.slice(last, match.index))

    const render = tags[tag]

    out.push(render === undefined ? inner : render(inner))
    last = match.index + whole.length
  }

  if (last < text.length)
    out.push(text.slice(last))

  return out
}
