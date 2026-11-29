import type { ContentEntry } from '@prunellejs/content'
import type { RequestContext } from 'prunelle/server'
import type { PostMetaData } from '../content'
import { shareCard } from '@prunellejs/images'
import { Head } from 'prunelle'
import github from '~icons/simple-icons/github'
import { IconLink } from '../components/IconLink'
import { Orbit } from '../components/Orbit'
import { posts } from '../content'
import { formatDate, resolveLocale, richText, t } from '../i18n'

export const prerender = true

export function load(ctx: RequestContext): { locale: string, entries: ContentEntry<PostMetaData>[] } {
  const locale = resolveLocale(ctx.locals.locale)

  return { locale, entries: posts.all(locale) }
}

export default function HomePage({ data }: { data: { locale: string, entries: ContentEntry<PostMetaData>[] } }) {
  const { locale, entries } = data

  return (
    <div class="mx-auto max-w-6xl">
      <Head>
        <title>{t(locale, 'home.title')}</title>
        <meta property="og:image" content={shareCard({ title: t(locale, 'home.title') })} />
      </Head>
      <section class="mb-14 flex items-center justify-between gap-10">
        <div class="flex max-w-2xl flex-col gap-4">
          <h1 class="font-display text-4xl leading-tight font-semibold sm:text-5xl">
            {t(locale, 'home.greeting')}
          </h1>
          <p class="text-subtext">
            {richText(locale, 'home.who', {
              about: text => <a href="/about">{text}</a>,
              code: text => <IconLink href="https://github.com/Kayno0o" icon={github}>{text}</IconLink>,
            })}
          </p>
          <p class="text-lg text-subtext">
            {richText(locale, 'home.notes', {
              kay: text => <IconLink href="https://kayjs.kaynooo.fr" image="/kay-logo.svg">{text}</IconLink>,
            })}
          </p>
        </div>
        <div class="hidden shrink-0 lg:block lg:pr-4">
          <Orbit />
        </div>
      </section>

      <section aria-labelledby="posts-title">
        <h2 id="posts-title" class="label border-b border-border pb-4">
          {t(locale, 'home.posts')} · {entries.length}
        </h2>
        <ol class="timeline">
          {entries.length === 0
            ? <li class="py-6 text-subtext">{t(locale, 'home.empty')}</li>
            : entries.map(post => (
              <li key={post.slug} class="timeline-entry">
                <p class="timeline-when">
                  <time datetime={post.data.date.toISOString()}>{formatDate(post.data.date, locale)}</time>
                  <span>{t(locale, 'post.readingTime', { minutes: post.readingMinutes })}</span>
                </p>
                <span class="timeline-rail">
                  <span class={post.data.tags.includes('kay') ? 'timeline-node timeline-node-kay' : 'timeline-node'} />
                </span>
                <a class="timeline-post group" href={`/posts/${post.slug}`}>
                  <h3 class="font-display text-2xl leading-tight font-semibold group-hover:underline group-hover:decoration-accent">
                    {post.data.title}
                  </h3>
                  <p class="mt-1 text-subtext">{post.data.description}</p>
                  <ul class="mt-3 flex flex-wrap gap-1.5">
                    {post.data.tags.map(tag => (
                      <li key={tag} class={tag === 'kay' ? 'tag tag-kay' : 'tag'}>{tag}</li>
                    ))}
                  </ul>
                </a>
              </li>
            ))}
        </ol>
      </section>
    </div>
  )
}
