import MarkdownRenderer from '../ui/MarkdownRenderer'

interface TopicSectionProps {
  topic: {
    name: string
    paper_count: number
    body: string
  }
}

export default function TopicSection({ topic }: TopicSectionProps) {
  return (
    <div className="py-6">
      <h2
        style={{
          fontFamily: "'Source Serif 4', serif",
          fontSize: '20px',
          color: 'var(--color-text)',
        }}
      >
        {topic.name}
      </h2>
      <p
        className="font-mono"
        style={{ fontSize: '12px', color: 'var(--color-muted)' }}
      >
        {topic.paper_count} papers
      </p>
      <MarkdownRenderer content={topic.body} downgradeHeadings />
    </div>
  )
}
