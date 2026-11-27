import process from 'node:process'
import { content } from '@prunellejs/content'
import { i18n } from '@prunellejs/i18n'
import { icons } from '@prunellejs/icons/plugin'
import { images } from '@prunellejs/images'
import { seo } from '@prunellejs/seo'
import { tailwind } from '@prunellejs/tailwind'
import { defineConfig } from 'prunelle/config'
import { posts } from './src/content'
import { DEFAULT_LOCALE, LOCALES, MESSAGES } from './src/i18n'
import { pageWeight } from './src/page-weight'

const SITE = process.env.SITE_URL ?? 'https://log.kaynooo.fr'

export default defineConfig({
  lang: 'en',
  plugins: [
    tailwind({ css: 'src/app.css' }),
    icons(),
    images({
      widths: [640, 1280],
      formats: ['webp'],
      quality: 82,
      card: {
        site: SITE,
        background: '#090c13',
        color: '#dbe0ea',
        accent: '#f5b83d',
        fontFamily: 'Chakra Petch, system-ui, sans-serif',
      },
    }),
    i18n({
      locales: [...LOCALES],
      defaultLocale: DEFAULT_LOCALE,
      messages: MESSAGES,
      site: SITE,
    }),
    content({
      feeds: [
        {
          path: '/rss.xml',
          title: 'devlog',
          description: 'Notes on building kay, a Bun web framework.',
          site: SITE,
          collection: posts,
          locale: 'en',
          linkPrefix: '/posts',
        },
        {
          path: '/fr/rss.xml',
          title: 'devlog',
          description: 'Notes sur la construction de kay, un framework web Bun.',
          site: SITE,
          collection: posts,
          locale: 'fr',
          linkPrefix: '/fr/posts',
        },
      ],
    }),
    seo({
      site: SITE,
      name: 'devlog',
      titleTemplate: '%s | devlog',
      description: {
        en: 'My devlog: notes on the software I build, how it works, what it costs, and the benchmarks I ran to find out.',
        fr: 'Mon devlog\u00A0: des notes sur les logiciels que je construis, comment ils marchent, ce qu\'ils coûtent, et les benchmarks lancés pour le savoir.',
      },
      favicon: ['src/favicon.svg', 'src/favicon.png'],
      fonts: [
        { family: 'Chakra Petch', src: '@fontsource/chakra-petch/files/chakra-petch-latin-600-normal.woff2', weight: 600 },
        { family: 'IBM Plex Sans', src: '@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2', weight: 400 },
        { family: 'IBM Plex Sans', src: '@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2', weight: 600 },
        { family: 'JetBrains Mono', src: '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2', weight: 400 },
      ],
      extraUrls: () => [
        '/fr',
        '/fr/about',
        ...posts.paths('/posts', 'en'),
        ...posts.paths('/fr/posts', 'fr'),
      ],
    }),
    // Must run last so <link rel="stylesheet">, fonts, and icons are already in the HTML
    pageWeight(),
  ],
})
