import { formatDate, t } from '../i18n'

export function PostMeta({ locale, date, updated, minutes, tags = [] }: {
  locale: string
  date: Date
  updated?: Date | undefined
  minutes: number
  tags?: string[] | undefined
}) {
  return (
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-sm text-muted tabular-nums">
      <time datetime={date.toISOString()}>{formatDate(date, locale)}</time>
      {updated !== undefined && (
        <span>
          {t(locale, 'post.updated')} <time datetime={updated.toISOString()}>{formatDate(updated, locale)}</time>
        </span>
      )}
      <span>{t(locale, 'post.readingTime', { minutes })}</span>
      {tags.length > 0 && (
        <ul class="flex flex-wrap gap-1.5">
          {tags.map(tag => (
            <li key={tag} class={tag === 'kay' ? 'tag tag-kay' : 'tag'}>{tag}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
