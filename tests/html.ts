// A small reader for the pages prunelle renders: well-formed HTML, so a tokenizer and a tree are enough, and the tests need no browser or DOM library.

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title'])
const TOKEN = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-z][\w-]*)\s*>|<([a-z][\w-]*)(?=[\s/>])((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/iy
const ATTRIBUTE = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: ' ' }

function decode(text: string): string {
  return text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (whole, hex?: string, dec?: string, name?: string) => {
    if (hex !== undefined)
      return String.fromCodePoint(Number.parseInt(hex, 16))

    return dec !== undefined ? String.fromCodePoint(Number(dec)) : ENTITIES[name ?? ''] ?? whole
  })
}

export interface HtmlElement {
  tag: string
  attributes: Record<string, string>
  /** The element's text, entities decoded and whitespace collapsed. */
  text: string
  /** The element's inner HTML as written. */
  html: string
}

interface Node {
  tag: string
  attributes: Record<string, string>
  parent: Node | undefined
  children: Node[]
  /** Text nodes have an empty tag and a value. */
  value: string
  /** Where the element's inner HTML starts and ends in the source. */
  inner: [number, number]
}

function textNode(parent: Node, value: string, at: number): Node {
  return { tag: '', attributes: {}, parent, children: [], value, inner: [at, at + value.length] }
}

function parse(source: string): Node {
  const root: Node = { tag: '#root', attributes: {}, parent: undefined, children: [], value: '', inner: [0, source.length] }
  const lower = source.toLowerCase()
  let current = root
  let at = 0

  while (at < source.length) {
    const next = source.indexOf('<', at)
    const end = next === -1 ? source.length : next

    if (end > at)
      current.children.push(textNode(current, decode(source.slice(at, end)), at))

    if (next === -1)
      break

    at = next
    TOKEN.lastIndex = at
    const token = TOKEN.exec(source)

    if (token === null) {
      current.children.push(textNode(current, '<', at))
      at++

      continue
    }

    const [, closing, opening, rawAttributes = '', selfClosing] = token
    const start = at

    at = TOKEN.lastIndex

    if (closing !== undefined) {
      let open: Node | undefined = current

      while (open !== undefined && open.tag !== closing.toLowerCase())
        open = open.parent

      if (open?.parent !== undefined) {
        open.inner[1] = start
        current = open.parent
      }

      continue
    }

    if (opening === undefined)
      continue

    const tag = opening.toLowerCase()
    const attributes: Record<string, string> = {}

    for (const [, name = '', quoted, single, bare] of rawAttributes.matchAll(ATTRIBUTE))
      attributes[name.toLowerCase()] = decode(quoted ?? single ?? bare ?? '')
    const node: Node = { tag, attributes, parent: current, children: [], value: '', inner: [at, at] }

    current.children.push(node)

    if (VOID.has(tag) || selfClosing === '/')
      continue

    if (RAW_TEXT.has(tag)) {
      const close = lower.indexOf(`</${tag}`, at)
      const stop = close === -1 ? source.length : close

      node.children.push(textNode(node, source.slice(at, stop), at))
      node.inner[1] = stop
      at = stop

      continue
    }

    current = node
  }

  return root
}

function textOf(node: Node): string {
  if (node.tag === '')
    return node.value

  return node.tag === 'script' || node.tag === 'style' ? '' : node.children.map(textOf).join('')
}

const TAG_PART = /^[\w-]+/
const SIMPLE = /([#.])([\w-]+)|\[([\w-]+)(?:=("[^"]*"|[^\]]*))?\]/g
const QUOTES = /^"|"$/g
const WHITESPACE = /\s+/
const CHAIN_PART = /(?:[^\s[]|\[[^\]]*\])+/g

type Test = (node: Node) => boolean

function compound(part: string): Test {
  const tag = TAG_PART.exec(part)?.[0]
  const rest = part.slice(tag?.length ?? 0)
  const tests: Test[] = tag === undefined ? [] : [node => node.tag === tag.toLowerCase()]

  for (const [, kind, name, attribute, written] of rest.matchAll(SIMPLE) as Iterable<RegExpMatchArray>) {
    const value = written?.replace(QUOTES, '')

    if (kind === '#')
      tests.push(node => node.attributes.id === name)
    else if (kind === '.')
      tests.push(node => (node.attributes.class ?? '').split(WHITESPACE).includes(name ?? ''))
    else
      tests.push(node => attribute !== undefined && attribute in node.attributes && (value === undefined || node.attributes[attribute] === value))
  }

  return node => tests.every(test => test(node))
}

/** The descendant chains a selector (compound parts separated by spaces) asks for; a comma is not supported. */
function matcher(selector: string): Test[] {
  return selector.trim().match(CHAIN_PART)?.map(compound) ?? []
}

function matches(node: Node, chain: Test[]): boolean {
  const last = chain.at(-1)

  if (!last?.(node))
    return false

  let index = chain.length - 2

  for (let up = node.parent; index >= 0 && up !== undefined; up = up.parent) {
    if (chain[index]?.(up))
      index--
  }

  return index < 0
}

export interface Page {
  status: number
  html: string
  find: (selector: string) => HtmlElement[]
  /** The text of the first match of `selector`, or of the whole page. */
  text: (selector?: string) => string
  /** Every `href` of the page's links. */
  links: () => string[]
  /** The content of the `<meta>` named `name` or whose property is `name`. */
  meta: (name: string) => string | undefined
}

export function readPage(status: number, html: string): Page {
  const root = parse(html)
  const body = root

  function find(selector: string): HtmlElement[] {
    const chain = matcher(selector)
    const found: HtmlElement[] = []
    const walk = (node: Node): void => {
      for (const child of node.children) {
        if (child.tag === '')
          continue

        if (matches(child, chain))
          found.push({ tag: child.tag, attributes: child.attributes, text: collapse(textOf(child)), html: html.slice(...child.inner) })

        walk(child)
      }
    }

    walk(body)

    return found
  }

  return {
    status,
    html,
    find,
    text: selector => selector === undefined ? collapse(textOf(root)) : (find(selector)[0]?.text ?? ''),
    links: () => find('a[href]').map(link => link.attributes.href ?? ''),
    meta: name => (find(`meta[name="${name}"]`)[0] ?? find(`meta[property="${name}"]`)[0])?.attributes.content,
  }
}

function collapse(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}
