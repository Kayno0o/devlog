export function Stats({ items }: { items: { value: string, label: string }[] }) {
  return (
    <dl class="stats flex flex-wrap gap-px overflow-hidden rounded border border-border bg-border">
      {items.map(item => (
        <div key={item.label} class="flex flex-[1_1_10rem] flex-col-reverse justify-end gap-1 bg-surface px-4 py-3">
          <dt class="text-sm leading-snug text-subtext">{item.label}</dt>
          <dd class="font-display text-2xl font-semibold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
