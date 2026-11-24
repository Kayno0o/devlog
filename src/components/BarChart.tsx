import type { BenchId } from '../benches'
import { benchSource } from '../benches'
import { frameworkOf } from '../frameworks'
import { formatNumber, t } from '../i18n'
import { FrameworkLogo } from './FrameworkLogo'

interface Row {
  label: string
  value: number
  range?: [number, number] | undefined
  note?: string | undefined
  group?: string | undefined
}

export function BarChart({
  title,
  unit,
  rows,
  highlight,
  better,
  bench,
  source,
  digits = 1,
  locale = 'en',
}: {
  title: string
  unit: string
  rows: Row[]
  highlight?: string | string[] | undefined
  better?: 'lower' | 'higher' | undefined
  bench?: BenchId | undefined
  source?: string | undefined
  digits?: number | undefined
  locale?: string | undefined
}) {
  const highlighted = new Set(
    highlight === undefined
      ? rows.map(row => row.label).filter(label => label === 'kay' || label.startsWith('kay, '))
      : [highlight].flat(),
  )
  const caption = bench === undefined ? source : benchSource(locale, bench, source)
  const ranged = rows.some(row => row.range !== undefined)
  const rowName = (row: Row) => {
    const label = row.group === undefined ? row.label : `${row.label}, ${row.group}`
    return row.note === undefined ? label : `${label} (${row.note})`
  }
  const opensGroup = (i: number) => rows[i]?.group !== undefined && rows[i]?.group !== rows[i - 1]?.group
  const high = (row: Row) => row.range?.[1] ?? row.value
  const max = Math.max(...rows.map(high))
  const tint = (row: Row) => {
    const framework = frameworkOf(row.label)
    return framework === undefined ? '' : `--tint: var(--framework-${framework}); `
  }
  const share = (part: number, whole: number) => (whole === 0 ? 0 : (part / whole) * 100)

  return (
    <figure class="chart rounded border border-border bg-surface p-4">
      <figcaption class="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <span class="font-semibold">{title}</span>
        {better !== undefined && <span class="label">{t(locale, `chart.better.${better}`)}</span>}
      </figcaption>
      <div class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-1.5 gap-y-1" aria-hidden="true">
        {rows.map((row, i) => (
          <>
            {opensGroup(i) && (
              <span class={`col-span-2 text-xs text-muted ${i === 0 ? '' : 'mt-2 border-t border-muted/40 pt-2'}`}>
                {row.group}
              </span>
            )}
            <span class={`flex items-center justify-end gap-2 text-sm ${highlighted.has(row.label) ? 'font-semibold' : 'text-subtext'}`}>
              {row.label}
              <FrameworkLogo label={row.label} />
            </span>
            <div class="flex min-w-0 items-center gap-2">
              {row.range !== undefined
                ? (
                    <>
                      <div class="chart-range" style={`width: calc((100% - 6rem) * ${high(row) / max}); --row: ${i}`}>
                        <div
                          class={highlighted.has(row.label) ? 'chart-bar chart-bar-highlight' : 'chart-bar'}
                          style={`${tint(row)}width: ${share(row.value, high(row))}%`}
                        />
                        <div class="chart-range-tick" style={`left: ${share(row.range[0], high(row))}%`} />
                      </div>
                      <span class="flex flex-col text-sm leading-tight whitespace-nowrap tabular-nums">
                        <span>
                          {formatNumber(row.value, locale, digits)} {unit}
                          {row.note !== undefined && <span class="ml-1 text-muted">({row.note})</span>}
                        </span>
                        <span class="text-xs text-muted">
                          {t(locale, 'chart.range', { low: formatNumber(row.range[0], locale, digits), high: formatNumber(row.range[1], locale, digits) })}
                        </span>
                      </span>
                    </>
                  )
                : (
                    <>
                      <div
                        class={highlighted.has(row.label) ? 'chart-bar chart-bar-highlight' : 'chart-bar'}
                        style={`${tint(row)}width: calc((100% - 6rem) * ${row.value / max}); --row: ${i}`}
                      />
                      <span class="text-sm whitespace-nowrap tabular-nums">
                        {formatNumber(row.value, locale, digits)} {unit}
                        {row.note !== undefined && <span class="ml-1 text-muted">({row.note})</span>}
                      </span>
                    </>
                  )}
            </div>
          </>
        ))}
      </div>
      <div class="sr-only">
        <table>
          <thead>
            <tr>
              <th scope="col">{t(locale, 'chart.name')}</th>
              <th scope="col">{t(locale, 'chart.value')}</th>
              {ranged && <th scope="col">{t(locale, 'chart.runs')}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={rowName(row)}>
                <th scope="row">{rowName(row)}</th>
                <td>{formatNumber(row.value, locale, digits)} {unit}</td>
                {ranged && (
                  <td>
                    {row.range !== undefined
                      ? `${t(locale, 'chart.range', { low: formatNumber(row.range[0], locale, digits), high: formatNumber(row.range[1], locale, digits) })} ${unit}`
                      : ''}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {ranged && (
        <p class="mt-4 border-t border-border pt-3 text-xs text-muted">
          {t(locale, `chart.legend.${better ?? 'none'}`)}
        </p>
      )}
      {caption !== undefined && (
        <p class={`font-mono text-xs text-muted ${ranged ? 'mt-1' : 'mt-4 border-t border-border pt-3'}`}>
          {t(locale, 'chart.source', { source: caption })}
        </p>
      )}
    </figure>
  )
}
