export default function SkeletonDigest() {
  return (
    <div className="p-6 space-y-6">
      {[0, 1, 2].map((i) => (
        <div key={i} className="animate-pulse space-y-3">
          <div className="h-6 rounded w-1/3" style={{ background: 'var(--color-border)' }} />
          <div className="h-4 rounded w-full" style={{ background: 'var(--color-border)' }} />
          <div className="h-4 rounded w-5/6" style={{ background: 'var(--color-border)' }} />
        </div>
      ))}
    </div>
  )
}
