import { t } from './i18n'

const synthetic = { date: '2026-10-28' }

// The benchmarks posts cite: a BarChart names one with `bench`, and its source line opens with its name from the messages and ends with the date.
export const benches = {
  synthetic,
  // The same bench, named without kay for a post that leaves kay out.
  syntheticNeutral: synthetic,
  sveltekit: { date: '2026-10-20' },
  astro: { date: '2026-10-18' },
  elysiaSolid: { date: '2026-10-19' },
  llm: { date: '2026-10-17' },
  // Opus's runs beside Sonnet's, dated by Sonnet's.
  llmModels: { date: '2026-10-19' },
} satisfies Record<string, { date?: string }>

export type BenchId = keyof typeof benches

export function benchSource(locale: string, id: BenchId, detail: string | undefined): string {
  const bench: { date?: string } = benches[id]

  return [t(locale, `benches.${id}`), detail, bench.date].filter(Boolean).join(', ')
}
