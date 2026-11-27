import type { ContentEntry } from '@prunellejs/content'
import type { RequestContext } from 'prunelle/server'
import type { PostMetaData } from '../../content'
import { join, relative } from 'node:path'
import { Icon } from '@prunellejs/icons'
import { shareCard } from '@prunellejs/images'
import { Head } from 'prunelle'
import arrowLeft from '~icons/tabler/arrow-left'
import arrowRight from '~icons/tabler/arrow-right'
import pencil from '~icons/tabler/pencil'
import closeIcon from '~icons/tabler/x'
import { PostMeta } from '../../components/PostMeta'
import { Toc } from '../../components/Toc'
import { posts, PROJECT_ROOT } from '../../content'
import { resolveLocale, t } from '../../i18n'

export const prerender = true

export function paths(): string[] {
  return posts.paths('/posts', 'en')
}

interface PostPageData {
  locale: string
  post: ContentEntry<PostMetaData>
  ogImage: string
  relFile: string
}

export async function load(ctx: RequestContext): Promise<PostPageData | Response> {
  const locale = resolveLocale(ctx.locals.locale)
  const post = posts.get(ctx.params.slug ?? '', locale)

  if (!post)
    return new Response('Post not found', { status: 404 })

  await post.render()
  const cardImage = post.data.tags.includes('kay') ? join(PROJECT_ROOT, 'src/kay-card.svg') : undefined
  const ogImage = shareCard({ title: post.data.title, image: cardImage })
  const relFile = relative(PROJECT_ROOT, post.file).replace(/\\/g, '/')

  return { locale, post, ogImage, relFile }
}

export default function PostPage({ data }: { data: PostPageData }) {
  const { locale, post, ogImage, relFile } = data

  return (
    <>
      <Head>
        <title>{post.data.title}</title>
        <meta name="description" content={post.data.description} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={ogImage} />
        <script src="/post.js" type="module"></script>
      </Head>
      <article class="relative mx-auto max-w-2xl">
        <a class="mb-8 inline-flex items-center gap-1 text-sm text-subtext no-underline hover:text-text" href="/">
          <Icon icon={arrowLeft} class="size-4" />
          {t(locale, 'post.all')}
        </a>
        <header class="mb-10 flex flex-col gap-4 border-b border-border pb-8">
          <PostMeta
            locale={locale}
            date={post.data.date}
            updated={post.data.updated}
            minutes={post.readingMinutes}
            tags={post.data.tags}
          />
          <h1 class="font-display text-4xl leading-tight font-semibold sm:text-5xl">{post.data.title}</h1>
          <p class="text-lg text-subtext">{post.data.description}</p>
        </header>
        <Toc locale={locale} headings={post.headings} />
        <div class="prose" innerHTML={post.html} />
        <footer class="mt-12 border-t border-border pt-4 text-sm text-muted">
          <a class="inline-flex items-center gap-1" href={`https://github.com/Kayno0o/devlog/blob/main/${relFile}`}>
            <Icon icon={pencil} class="size-4" />
            {t(locale, 'post.suggestFix')}
          </a>
        </footer>
      </article>
      <dialog class="gallery" aria-label={t(locale, 'post.gallery')}>
        <figure class="gallery-figure" />
        <div class="gallery-bar">
          <button class="gallery-step" type="button" data-step="-1" aria-label={t(locale, 'post.previousImage')}>
            <Icon icon={arrowLeft} class="size-5" />
          </button>
          <span class="gallery-count" />
          <button class="gallery-step" type="button" data-step="1" aria-label={t(locale, 'post.nextImage')}>
            <Icon icon={arrowRight} class="size-5" />
          </button>
          <button class="gallery-close" type="button" aria-label={t(locale, 'post.closeImage')}>
            <Icon icon={closeIcon} class="size-5" />
          </button>
        </div>
      </dialog>
    </>
  )
}
