import { Icon } from '@prunellejs/icons'
import rss from '~icons/tabler/rss'
import { localeName, LOCALES, localize, t } from '../i18n'

export function Header({ locale, pathname }: { locale: string, pathname: string }) {
  const others = LOCALES.filter(code => code !== locale)

  return (
    <header class="sticky top-0 z-10 border-b border-border bg-base px-4 sm:px-8">
      <nav
        class="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2"
        aria-label={t(locale, 'nav.label')}
      >
        <a class="inline-flex items-center gap-2.5 font-mono text-lg font-medium no-underline" href="/">
          <span class="brand-mark" aria-hidden="true">K<span>_</span></span>
          devlog
        </a>
        <ul class="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          <li>
            <a class="text-subtext no-underline hover:text-text" href="/about">{t(locale, 'nav.about')}</a>
          </li>
          <li>
            <a class="inline-flex items-center gap-1.5 text-subtext no-underline hover:text-text" href="https://kayjs.kaynooo.fr">
              <img class="size-4" src="/kay-logo.svg" width="16" height="16" alt="" />
              kay
            </a>
          </li>
          <li>
            <a class="inline-flex items-center gap-1.5 text-subtext no-underline hover:text-text" href={localize('/rss.xml', locale)} data-no-localize="">
              <Icon icon={rss} class="size-4" />
              RSS
            </a>
          </li>
          {others.map(code => (
            <li key={code}>
              <a
                class="text-subtext no-underline hover:text-text"
                href={localize(pathname, code)}
                hreflang={code}
                lang={code}
                data-no-localize=""
              >
                {localeName(code)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
