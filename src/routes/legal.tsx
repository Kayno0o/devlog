import type { PageProps } from 'prunelle'
import { shareCard } from '@prunellejs/images/plugin'
import { Head } from 'prunelle'
import { resolveLocale, richText, t } from '../i18n'

export const prerender = true

export default function LegalPage({ locals }: PageProps) {
  const locale = resolveLocale(locals.locale)

  return (
    <article class="mx-auto max-w-2xl">
      <Head>
        <title>{t(locale, 'legal.title')}</title>
        <meta name="description" content={t(locale, 'legal.description')} />
        <meta property="og:image" content={shareCard({ title: t(locale, 'legal.title') })} />
      </Head>
      <h1 class="mb-10 border-b border-border pb-8 font-display text-4xl leading-tight font-semibold sm:text-5xl">
        {t(locale, 'legal.title')}
      </h1>
      <div class="prose">
        <h2>{t(locale, 'legal.publisher.title')}</h2>
        <p>
          {richText(locale, 'legal.publisher.body', {
            mail: text => <a href={`mailto:${text}`}>{text}</a>,
          })}
        </p>
        <h2>{t(locale, 'legal.hosting.title')}</h2>
        <p>{t(locale, 'legal.hosting.body')}</p>
        <h2>{t(locale, 'legal.data.title')}</h2>
        <p>{t(locale, 'legal.data.body')}</p>
      </div>
    </article>
  )
}
