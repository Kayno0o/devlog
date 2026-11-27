import type { KayChild } from '@kayjs/kay'
import { Icon } from '@kayjs/icons'
import chevronRight from '~icons/tabler/chevron-right'

export function Note({ title, children }: { title: string, children?: KayChild }) {
  return (
    <details class="note group rounded border border-border-strong px-4 py-3">
      <summary class="flex cursor-pointer items-center gap-1.5 font-semibold [&::-webkit-details-marker]:hidden">
        <Icon icon={chevronRight} class="size-4 shrink-0 text-accent transition-transform group-open:rotate-90" />
        <span>{title}</span>
      </summary>
      {children}
    </details>
  )
}
