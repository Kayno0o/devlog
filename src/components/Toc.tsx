import type { ContentHeading } from '@prunellejs/content'
import { t } from '../i18n'

export function Toc({ locale, headings }: { locale: string, headings: readonly ContentHeading[] }) {
  const sections = headings.filter(h => h.level === 2)

  if (sections.length < 4)
    return null

  return (
    <nav class="toc" aria-labelledby="toc-title">
      <div class="toc-list">
        <h2 id="toc-title" class="label mb-3">{t(locale, 'post.contents')}</h2>
        <ol>
          {sections.map(section => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{section.text}</a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
