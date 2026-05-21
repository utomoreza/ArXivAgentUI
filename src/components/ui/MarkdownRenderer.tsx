import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Components } from 'react-markdown'

const headingStyle = {
  fontFamily: "'Source Serif 4', serif",
  color: 'var(--color-text)',
}

const components: Components = {
  h1: ({ children }) => (
    <h1 style={{ ...headingStyle, fontSize: '28px' }}>{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 style={{ ...headingStyle, fontSize: '20px' }}>{children}</h2>
  ),
  h3: ({ children }) => (
    <h4 style={{ ...headingStyle, fontSize: '16px' }}>{children}</h4>
  ),
  p: ({ children }) => (
    <p
      style={{
        fontFamily: "'Source Serif 4', serif",
        fontSize: '14px',
        color: 'var(--color-text)',
        lineHeight: '1.7',
      }}
    >
      {children}
    </p>
  ),
  code: ({ children, className }) => (
    <code
      className={`font-mono ${className ?? ''}`}
      style={{
        fontSize: '13px',
        background: 'var(--color-sidebar)',
        padding: '2px 4px',
        borderRadius: '3px',
      }}
    >
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre
      className="font-mono"
      style={{
        background: 'var(--color-sidebar)',
        padding: '12px',
        borderRadius: '6px',
        overflow: 'auto',
      }}
    >
      {children}
    </pre>
  ),
  hr: () => <hr style={{ borderColor: 'var(--color-border)' }} />,
  strong: ({ children }) => <strong style={{ fontWeight: 700 }}>{children}</strong>,
  table: ({ children }) => (
    <table style={{ borderCollapse: 'collapse', width: '100%' }}>{children}</table>
  ),
  th: ({ children }) => (
    <th
      style={{
        borderBottom: '1px solid var(--color-border)',
        padding: '6px 12px',
        fontFamily: "'Inter Tight', sans-serif",
        fontSize: '13px',
      }}
    >
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td
      style={{
        borderBottom: '1px solid var(--color-border)',
        padding: '6px 12px',
        fontSize: '14px',
      }}
    >
      {children}
    </td>
  ),
}

// Components where every heading level is shifted down by one (h1→h2, h2→h3, h3→h4).
// Used when the surrounding context already provides the top-level heading.
const downgradedComponents: Components = {
  ...components,
  h1: ({ children }) => (
    <h2 style={{ ...headingStyle, fontSize: '28px' }}>{children}</h2>
  ),
  h2: ({ children }) => (
    <h3 style={{ ...headingStyle, fontSize: '20px' }}>{children}</h3>
  ),
  h3: ({ children }) => (
    <h4 style={{ ...headingStyle, fontSize: '16px' }}>{children}</h4>
  ),
}

interface MarkdownRendererProps {
  content: string
  /** When true, heading levels are shifted down by one (h1→h2, h2→h3). */
  downgradeHeadings?: boolean
}

export default function MarkdownRenderer({ content, downgradeHeadings = false }: MarkdownRendererProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={downgradeHeadings ? downgradedComponents : components}
    >
      {content}
    </ReactMarkdown>
  )
}
