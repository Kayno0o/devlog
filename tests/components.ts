import { testApp } from 'prunelle/test'

const OUTPUT = /<div id="out">([\s\S]*)<\/div><\/body>/

const app = await testApp({ root: 'tests/fixtures/components' })

type Props = Record<string, unknown>

/** The HTML of one of the site's components, rendered by a fixture app that imports it from src/components. */
export async function render(name: string, props: Props, locale = 'en'): Promise<string> {
  const query = new URLSearchParams({ c: name, p: JSON.stringify({ locale, ...props }) })
  const res = await app.get(`/?${query}`)
  const html = await res.text()

  if (res.status !== 200)
    throw new Error(`${name} rendered ${res.status}: ${html.slice(0, 300)}`)

  // prunelle escapes an apostrophe as an entity, which the assertions would otherwise spell
  const output = html.match(OUTPUT)?.[1]

  if (output === undefined)
    throw new Error(`${name} rendered no #out wrapper: ${html.slice(0, 300)}`)

  return output.replaceAll('&#x27;', '\'')
}
