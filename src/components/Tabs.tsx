import type { KayChild } from 'kay'

export function Tabs({ label, children }: { label: string, children?: KayChild }) {
  return (
    <div class="tabs" role="group" aria-label={label}>
      {children}
    </div>
  )
}
