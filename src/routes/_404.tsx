import type { PageProps } from 'prunelle'
import { Head } from 'prunelle'
import { resolveLocale, t } from '../i18n'

export default function NotFoundPage({ locals }: PageProps) {
  const locale = resolveLocale(locals.locale)

  return (
    <div class="mx-auto max-w-2xl">
      <Head>
        <title>{t(locale, 'notFound.title')}</title>
      </Head>
      <h1 class="mb-4 font-display text-4xl leading-tight font-semibold">{t(locale, 'notFound.title')}</h1>
      <a href="/">{t(locale, 'notFound.back')}</a>
    </div>
  )
}
