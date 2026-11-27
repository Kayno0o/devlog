import type { PrunelleChild } from 'prunelle'

export function Tabs({ label, children }: { label: string, children?: PrunelleChild }) {
  return (
    <div class="tabs" role="group" aria-label={label}>
      {children}
    </div>
  )
}
