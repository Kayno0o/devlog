import type { PrunelleChild } from 'prunelle'
import { Head } from 'prunelle'
import { Header } from '../components/Header'
import { localize, resolveLocale, richText, t } from '../i18n'

export default function Layout({ children, locals, url }: {
  children: PrunelleChild
  locals?: { locale?: string }
  url: URL
}) {
  const locale = resolveLocale(locals?.locale)

  return (
    <>
      <Head>
        <link rel="alternate" type="application/rss+xml" title="devlog" href={localize('/rss.xml', locale)} />
      </Head>
      <a class="skip-link" href="#main-content">{t(locale, 'site.skipLink')}</a>
      <Header locale={locale} pathname={url.pathname} />
      <main id="main-content" class="w-full grow px-4 py-10 sm:px-8">
        {children}
      </main>
      <footer class="mt-12 border-t border-border px-4 py-5 text-sm text-muted sm:px-8">
        <div class="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-6 gap-y-2">
          <p>
            {richText(locale, 'footer.builtWith', {
              prunelle: text => <a href="https://github.com/Kayno0o/prunelle">{text}</a>,
            })}
            {' '}
            <span class="font-mono" data-page-weight=""></span>
          </p>
          <ul class="flex gap-5">
            <li><a href="mailto:contact@kaynooo.fr">contact@kaynooo.fr</a></li>
            <li><a href="https://github.com/Kayno0o/devlog">{t(locale, 'footer.source')}</a></li>
            <li><a href="/legal">{t(locale, 'footer.legal')}</a></li>
          </ul>
        </div>
      </footer>
    </>
  )
}
