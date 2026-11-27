import type { KayChild } from '@kayjs/kay'

export function Tabs({ label, children }: { label: string, children?: KayChild }) {
  return (
    <div class="tabs" role="group" aria-label={label}>
      {children}
    </div>
  )
}
