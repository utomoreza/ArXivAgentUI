interface BadgeProps {
  count: number
}

export default function Badge({ count }: BadgeProps) {
  return (
    <span
      className="font-mono px-1.5 py-0.5 rounded text-xs"
      style={{ background: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
    >
      {count}
    </span>
  )
}
