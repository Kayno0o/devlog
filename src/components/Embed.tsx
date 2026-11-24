export function Embed({ src, title }: { src: string, title: string }) {
  return <iframe class="embed" src={src} title={title} loading="lazy" />
}
