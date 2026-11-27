import type { PrunelleChild } from 'prunelle'
import { formatDate as formatLocaleDate, formatNumber as formatLocaleNumber, localizePath } from '@prunellejs/i18n'
import en from './messages/en'
import fr from './messages/fr'

export const LOCALES = ['en', 'fr'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

function flatten(obj: Record<string, unknown>, prefix = '', out: Record<string, string> = {}): Record<string, string> {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string')
      out[path] = value
    else if (value && typeof value === 'object')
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
  if (code === 'en')
    return 'English'
  return code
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

/** Splits an i18n string containing `<tag>text</tag>` placeholders into Kay JSX children. */
export function richText(
  locale: string,
  key: string,
  tags: Record<string, (text: string) => PrunelleChild>,
): PrunelleChild[] {
  const text = t(locale, key)
  const out: PrunelleChild[] = []
  const re = /<(\w+)>([\s\S]*?)<\/\1>/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    if (m.index > last)
      out.push(text.slice(last, m.index))
    const render = tags[m[1]!]
    out.push(render ? render(m[2]!) : m[2]!)
    last = m.index + m[0].length
  }
  if (last < text.length)
    out.push(text.slice(last))
  return out
}
