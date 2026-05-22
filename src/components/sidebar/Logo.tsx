export default function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
      <div style={{
        width: 22, height: 22, borderRadius: 5,
        background: 'var(--color-text)',
        display: 'grid', placeItems: 'center', flexShrink: 0,
      }}>
        <span style={{
          color: 'var(--color-surface)',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 11, fontWeight: 700,
          letterSpacing: '-0.04em',
        }}>
          χν
        </span>
      </div>
      <div>
        <div style={{
          fontWeight: 600, fontSize: 13,
          letterSpacing: '-0.01em',
          color: 'var(--color-text)',
          fontFamily: "'Inter Tight', sans-serif",
        }}>
          ArXivAgent
        </div>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 9.5, color: 'var(--color-text3)', marginTop: 1,
        }}>
          ML Research Digest
        </div>
      </div>
    </div>
  )
}
