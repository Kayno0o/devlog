import type { BenchId } from '../benches'
import { benchSource } from '../benches'
import { formatNumberOpts, t } from '../i18n'
import { FrameworkLogo } from './FrameworkLogo'

interface Row {
  label: string
  values: number[]
}

export function BenchTable({
  title,
  unit,
  columns,
  rows,
  better = 'lower',
  bench,
  source,
  digits = 1,
  locale = 'en',
}: {
  title: string
  unit: string
  columns: string[]
  rows: Row[]
  better?: 'lower' | 'higher' | undefined
  bench?: BenchId | undefined
  source?: string | undefined
  digits?: number | undefined
  locale?: string | undefined
}) {
  const caption = bench === undefined ? source : benchSource(locale, bench, source)
  const format = (row: Row, value: number) =>
    row.values.every(Number.isInteger)
      ? formatNumberOpts(value, locale, { maximumFractionDigits: 0 })
      : formatNumberOpts(value, locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  const best = (row: Row) => (better === 'lower' ? Math.min : Math.max)(...row.values)
  const gap = (row: Row, value: number) =>
    formatNumberOpts(value / best(row) - 1, locale, { style: 'percent', maximumFractionDigits: 0, signDisplay: 'always' })

  return (
    <figure class="chart rounded border border-border bg-surface p-4">
      <figcaption class="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <span class="font-semibold">{title}</span>
        <span class="label">{t(locale, 'table.legend', { unit, better: t(locale, `chart.better.${better}`) })}</span>
      </figcaption>
      <div class="overflow-x-auto">
        <table class="w-full text-sm tabular-nums">
          <caption class="sr-only">{title}</caption>
          <thead>
            <tr>
              <th class="sticky left-0 bg-surface" scope="col">
                <span class="sr-only">{t(locale, 'chart.name')}</span>
              </th>
              {columns.map(column => (
                <th
                  key={column}
                  class={`px-2 pb-2 text-right align-bottom ${column === 'kay' ? 'font-semibold' : 'font-normal text-subtext'}`}
                  scope="col"
                >
                  <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
                    {column}
                    <FrameworkLogo label={column} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.label} class="border-t border-border">
                <th class="sticky left-0 bg-surface py-1.5 pr-3 text-left font-normal text-subtext" scope="row">
                  {row.label}
                </th>
                {row.values.map((value, i) => {
                  const isBest = value === best(row)

                  return (
                    <td key={i} class={`px-2 py-1.5 text-right ${isBest ? 'bg-accent/20' : ''}`}>
                      <span class={`block ${isBest ? 'font-semibold' : ''}`}>{format(row, value)}</span>
                      <span class={`block text-xs ${isBest ? '' : 'text-muted'}`}>
                        {isBest ? t(locale, 'table.best') : gap(row, value)}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption !== undefined && (
        <p class="mt-4 border-t border-border pt-3 font-mono text-xs text-muted">
          {t(locale, 'chart.source', { source: caption })}
        </p>
      )}
    </figure>
  )
}
