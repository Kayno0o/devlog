import type { PrunelleChild } from 'prunelle'

export function Tab({ group, label, checked, children }: {
  group: string
  label: string
  checked?: boolean | undefined
  children?: PrunelleChild
}) {
  const id = `${group}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  return (
    <>
      <input class="tab-input sr-only" type="radio" name={group} id={id} checked={checked} />
      <label class="tab-label" for={id}>{label}</label>
      <div class="tab-panel">{children}</div>
    </>
  )
}
