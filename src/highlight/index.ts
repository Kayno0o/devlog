import type { LanguageRegistration, ShikiTransformer, ThemeRegistration } from 'shiki'
import { createHighlighter } from 'shiki'
import kayGrammar from './kay.tmLanguage.json'

const kay: LanguageRegistration = { ...(kayGrammar as unknown as LanguageRegistration), name: 'kay', embeddedLangs: ['typescript'] }

const surface = '#e4e9f1'

function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((at) => {
    const channel = Number.parseInt(hex.slice(at, at + 2), 16) / 255

    return channel <= 0.039_28 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function readable(hex: string): string {
  const channels = [1, 3, 5].map(at => Number.parseInt(hex.slice(at, at + 2), 16))
  let darker = hex

  for (let scale = 1; (luminance(surface) + 0.05) / (luminance(darker) + 0.05) < 4.5; scale -= 0.01) {
    darker = `#${channels.map(channel => Math.round(channel * scale).toString(16).padStart(2, '0')).join('')}${hex.slice(7)}`
  }

  return darker
}

interface Palette {
  text: string
  comment: string
  keyword: string
  string: string
  tag: string
  fn: string
  type: string
}

function orbitTheme(name: string, type: 'light' | 'dark', colors: Palette): ThemeRegistration {
  return {
    name,
    type,
    colors: { 'editor.background': type === 'light' ? surface : '#10141e', 'editor.foreground': colors.text },
    tokenColors: [
      { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: colors.comment } },
      { scope: ['keyword', 'storage', 'keyword.operator.new', 'keyword.control'], settings: { foreground: colors.keyword } },
      { scope: ['string', 'string.template', 'punctuation.definition.string'], settings: { foreground: colors.string } },
      { scope: ['entity.name.tag', 'constant', 'constant.numeric', 'constant.language', 'support.constant'], settings: { foreground: colors.tag } },
      { scope: ['entity.name.function', 'support.function', 'meta.function-call entity.name.function'], settings: { foreground: colors.fn } },
      { scope: ['entity.name.type', 'support.type', 'support.class', 'entity.other.attribute-name', 'meta.attribute entity.other.attribute-name'], settings: { foreground: colors.type } },
      { scope: ['keyword.operator', 'punctuation'], settings: { foreground: colors.text } },
    ],
  }
}

const dark = orbitTheme('orbit-dark', 'dark', {
  text: '#dbe0ea',
  comment: '#7f889c',
  keyword: '#f5b83d',
  string: '#9fc2f2',
  tag: '#e8a6c8',
  fn: '#8fd3c7',
  type: '#f2d29b',
})

const light = orbitTheme(
  'orbit-light',
  'light',
  Object.fromEntries(
    Object.entries({
      text: '#141b2b',
      comment: '#566176',
      keyword: '#95580a',
      string: '#2b5a9a',
      tag: '#9a3a6c',
      fn: '#1f6f62',
      type: '#7a5a12',
    }).map(([key, hex]) => [key, readable(hex)]),
  ) as unknown as Palette,
)

const HL_KEY = Symbol.for('devlog.shiki.highlighter')
const g = globalThis as Record<symbol, Awaited<ReturnType<typeof createHighlighter>> | undefined>
const highlighter = g[HL_KEY] ??= await createHighlighter({
  themes: [light, dark],
  langs: [kay, 'typescript', 'tsx', 'javascript', 'svelte', 'astro', 'vue', 'json', 'yaml', 'bash', 'css', 'html', 'diff', 'dockerfile', 'nginx'],
})

const languages = new Set(highlighter.getLoadedLanguages())

export function highlight(code: string, language: string | undefined): string {
  const lang = language !== undefined && languages.has(language) ? language : 'text'
  const labelled: ShikiTransformer = {
    pre(node) {
      if (lang !== 'text')
        node.properties['data-language'] = lang
    },
  }

  return highlighter.codeToHtml(code, {
    lang,
    themes: { light: light.name!, dark: dark.name! },
    defaultColor: 'light-dark()',
    transformers: [labelled],
  })
}
