export default function Logo() {
  return (
    <div className="flex items-center gap-2 p-4">
      <div
        className="flex items-center justify-center px-2 py-1 rounded-full font-mono text-white"
        style={{ background: 'var(--color-bg)', fontSize: '18px' }}
      >
        χν
      </div>
      <div>
        <div
          className="font-bold"
          style={{ fontFamily: "'Inter Tight', sans-serif", fontSize: '16px', color: 'var(--color-text)' }}
        >
          ArXivAgent
        </div>
        <div
          className="font-mono"
          style={{ fontSize: '9px', color: 'var(--color-muted)' }}
        >
          ML Research Digest
        </div>
      </div>
    </div>
  )
}
