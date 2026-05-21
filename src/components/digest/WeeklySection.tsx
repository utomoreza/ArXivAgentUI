import { useState } from 'react'
import MarkdownRenderer from '../ui/MarkdownRenderer'

interface WeeklySectionProps {
  sections: {
    benchmark_comparisons: string
    trend_synthesis: string
    cross_paper_analysis: string
  }
}

type Tab = 'benchmarks' | 'trends' | 'cross-paper'

export default function WeeklySection({ sections }: WeeklySectionProps) {
  const [activeTab, setActiveTab] = useState<Tab>('benchmarks')

  // Strip a leading markdown heading line (e.g. "## Benchmarks") from content
  // because the tab button already provides that heading context.
  const stripLeadingHeading = (content: string) =>
    content.replace(/^#{1,6}\s+.+(\r?\n|$)/, '')

  const tabs: { id: Tab; label: string; content: string }[] = [
    { id: 'benchmarks', label: 'Benchmarks', content: stripLeadingHeading(sections.benchmark_comparisons) },
    { id: 'trends', label: 'Trends', content: stripLeadingHeading(sections.trend_synthesis) },
    { id: 'cross-paper', label: 'Cross-Paper', content: stripLeadingHeading(sections.cross_paper_analysis) },
  ]

  return (
    <div>
      <div
        className="flex gap-2 border-b mb-4"
        style={{ borderColor: 'var(--color-border)' }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            data-testid={`tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontSize: '13px',
              padding: '8px 16px',
              borderBottom:
                activeTab === tab.id
                  ? '2px solid var(--color-accent)'
                  : '2px solid transparent',
              color:
                activeTab === tab.id ? 'var(--color-text)' : 'var(--color-muted)',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-4">
        <MarkdownRenderer content={tabs.find((t) => t.id === activeTab)!.content} />
      </div>
    </div>
  )
}
