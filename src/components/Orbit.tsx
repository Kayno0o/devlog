const RINGS = [
  { rx: 64, ry: 22, size: 4, period: '15s', start: '-2s' },
  { rx: 99, ry: 38, size: 6, period: '26s', start: '-9s' },
  { rx: 141, ry: 54, size: 5, period: '48s', start: '-31s' },
]

function orbitPath(rx: number, ry: number): string {
  return `M ${160 + rx} 160 A ${rx} ${ry} 0 1 1 ${160 - rx} 160 A ${rx} ${ry} 0 1 1 ${160 + rx} 160`
}

export function Orbit() {
  return (
    <div class="orbit rotate-[-20deg]" aria-hidden="true">
      <svg viewBox="0 0 320 320" fill="none">
        {RINGS.map(ring => (
          <ellipse key={ring.rx} class="stroke-border-strong" cx="160" cy="160" rx={ring.rx} ry={ring.ry} stroke-width="1" />
        ))}
        <circle class="fill-accent-fill" cx="160" cy="160" r="6" />
      </svg>
      {RINGS.map(ring => (
        <span
          key={ring.rx}
          class="orbit-body"
          style={`width: ${ring.size}px; height: ${ring.size}px; margin: -${ring.size / 2}px 0 0 -${ring.size / 2}px; offset-path: path('${orbitPath(ring.rx, ring.ry)}'); --period: ${ring.period}; --start: ${ring.start}`}
        />
      ))}
    </div>
  )
}
