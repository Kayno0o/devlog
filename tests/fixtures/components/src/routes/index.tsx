import type { PrunelleChild } from 'prunelle'
import type { RequestContext } from 'prunelle/server'
import { BarChart } from '../../../../../src/components/BarChart'
import { BenchTable } from '../../../../../src/components/BenchTable'
import { Embed } from '../../../../../src/components/Embed'
import { Note } from '../../../../../src/components/Note'
import { PostMeta } from '../../../../../src/components/PostMeta'
import { Tab } from '../../../../../src/components/Tab'
import { Toc } from '../../../../../src/components/Toc'

// Renders one component of the site for tests/components.ts: `?c=<name>&p=<props as JSON>`.
const components: Record<string, (props: never) => PrunelleChild> = { BarChart, BenchTable, Embed, Note, PostMeta, Tab, Toc }
const DATE_KEYS = new Set(['date', 'updated'])

export const prerender = false

export function load(ctx: RequestContext): { name: string, props: Record<string, unknown> } {
  const url = new URL(ctx.request.url)
  const props = JSON.parse(url.searchParams.get('p') ?? '{}', (key: string, value: unknown) => DATE_KEYS.has(key) && typeof value === 'string' ? new Date(value) : value) as Record<string, unknown>

  return { name: url.searchParams.get('c') ?? '', props }
}

export default function Page({ data }: { data: { name: string, props: Record<string, unknown> } }) {
  const Component = components[data.name] as (props: Record<string, unknown>) => PrunelleChild

  return <div id="out">{Component(data.props)}</div>
}
