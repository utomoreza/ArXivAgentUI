import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

// ---------------------------------------------------------------------------
// These imports intentionally reference files that do not exist yet.
// Every test in this file is expected to FAIL (red phase) until the
// corresponding source files are implemented.
// ---------------------------------------------------------------------------
import SuggestedPrompts from '../components/qa/SuggestedPrompts'
import MessageBubble from '../components/qa/MessageBubble'
import SourceList from '../components/qa/SourceList'
import QAPanel from '../components/qa/QAPanel'

// ---------------------------------------------------------------------------
// Mock useQA hook for QAPanel tests
// ---------------------------------------------------------------------------
vi.mock('../hooks/useQA', () => ({
  useQA: vi.fn(() => ({
    ask: vi.fn(),
    isLoading: false,
    error: null,
  })),
}))

// ---------------------------------------------------------------------------
// SuggestedPrompts
// ---------------------------------------------------------------------------

describe('SuggestedPrompts', () => {
  it('renders all 4 suggestion buttons', () => {
    const onSelect = vi.fn()
    render(<SuggestedPrompts onSelect={onSelect} hasConversation={false} />)

    expect(
      screen.getByText("What's the most surprising result this week?"),
    ).toBeTruthy()
    expect(
      screen.getByText('Summarize trends in efficient inference.'),
    ).toBeTruthy()
    expect(
      screen.getByText('Which papers introduced novel architectures?'),
    ).toBeTruthy()
    expect(
      screen.getByText('Compare benchmark improvements across papers.'),
    ).toBeTruthy()
  })

  it('clicking a suggestion calls onSelect with the suggestion text', () => {
    const onSelect = vi.fn()
    render(<SuggestedPrompts onSelect={onSelect} hasConversation={false} />)

    const btn = screen.getByText("What's the most surprising result this week?")
    fireEvent.click(btn)

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith("What's the most surprising result this week?")
  })

  it('each suggestion button calls onSelect with its own text', () => {
    const onSelect = vi.fn()
    render(<SuggestedPrompts onSelect={onSelect} hasConversation={false} />)

    const suggestions = [
      "What's the most surprising result this week?",
      'Summarize trends in efficient inference.',
      'Which papers introduced novel architectures?',
      'Compare benchmark improvements across papers.',
    ]

    suggestions.forEach((text, i) => {
      fireEvent.click(screen.getByText(text))
      expect(onSelect).toHaveBeenNthCalledWith(i + 1, text)
    })
  })

  it('is hidden when hasConversation is true', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <SuggestedPrompts onSelect={onSelect} hasConversation={true} />,
    )

    // Should render null or an empty container
    const suggestion = screen.queryByText("What's the most surprising result this week?")
    expect(
      suggestion,
      'Expected SuggestedPrompts to be hidden when hasConversation=true',
    ).toBeFalsy()

    // Also accept a completely empty render
    const buttons = container.querySelectorAll('button')
    expect(
      buttons.length,
      'Expected no buttons when hasConversation=true',
    ).toBe(0)
  })
})

// ---------------------------------------------------------------------------
// MessageBubble
// ---------------------------------------------------------------------------

describe('MessageBubble', () => {
  it('renders user message text for role="user"', () => {
    render(<MessageBubble role="user" text="Hello, what is this paper about?" />)
    expect(screen.getByText('Hello, what is this paper about?')).toBeTruthy()
  })

  it('user bubble has right-aligned style or text-right class', () => {
    const { container } = render(
      <MessageBubble role="user" text="Hello from user" />,
    )

    const hasRightAlign =
      container.querySelector('[class*="text-right"]') !== null ||
      container.querySelector('[class*="justify-end"]') !== null ||
      container.innerHTML.includes('text-right') ||
      container.innerHTML.includes('justify-end') ||
      container.innerHTML.includes('ml-auto') ||
      // inline style check
      container.innerHTML.includes('right') ||
      container.innerHTML.includes('flex-end')

    expect(
      hasRightAlign,
      'Expected user bubble to have right-aligned styling',
    ).toBe(true)
  })

  it('renders agent message text for role="agent"', () => {
    render(<MessageBubble role="agent" text="Here is what the paper says." />)
    expect(screen.getByText('Here is what the paper says.')).toBeTruthy()
  })

  it('agent bubble has left-aligned style', () => {
    const { container } = render(
      <MessageBubble role="agent" text="Agent response" />,
    )

    // Agent bubbles should NOT have the right-align / justify-end classes
    // Instead they should sit on the left (default flow or explicit left align)
    const hasLeftAlign =
      container.querySelector('[class*="text-left"]') !== null ||
      container.querySelector('[class*="justify-start"]') !== null ||
      container.querySelector('[class*="mr-auto"]') !== null ||
      container.innerHTML.includes('text-left') ||
      container.innerHTML.includes('justify-start') ||
      container.innerHTML.includes('mr-auto') ||
      // Not right-aligned is also acceptable if user bubble IS right-aligned
      (!container.innerHTML.includes('text-right') &&
        !container.innerHTML.includes('justify-end') &&
        !container.innerHTML.includes('ml-auto'))

    expect(
      hasLeftAlign,
      'Expected agent bubble to have left-aligned styling',
    ).toBe(true)
  })

  it('role="agent" with status="rejected" shows italic rejection message', () => {
    render(<MessageBubble role="agent" status="rejected" text="" />)

    const msg = screen.getByText(
      'This question is outside the scope of the research digests.',
    )
    expect(msg, 'Expected rejection message text').toBeTruthy()

    // Should be italic
    const { container } = render(
      <MessageBubble role="agent" status="rejected" text="" />,
    )
    const hasItalic =
      container.querySelector('em') !== null ||
      container.querySelector('i') !== null ||
      container.querySelector('[class*="italic"]') !== null ||
      container.innerHTML.includes('italic') ||
      container.innerHTML.includes('font-style: italic')

    expect(hasItalic, 'Expected the rejection message to be displayed in italic').toBe(true)
  })

  it('role="agent" with status="empty" shows italic empty knowledge base message', () => {
    render(<MessageBubble role="agent" status="empty" text="" />)

    const msg = screen.getByText(
      'The knowledge base is empty — no digests available yet.',
    )
    expect(msg, 'Expected empty knowledge base message text').toBeTruthy()

    // Should be italic
    const { container } = render(
      <MessageBubble role="agent" status="empty" text="" />,
    )
    const hasItalic =
      container.querySelector('em') !== null ||
      container.querySelector('i') !== null ||
      container.querySelector('[class*="italic"]') !== null ||
      container.innerHTML.includes('italic') ||
      container.innerHTML.includes('font-style: italic')

    expect(hasItalic, 'Expected the empty KB message to be displayed in italic').toBe(true)
  })
})

// ---------------------------------------------------------------------------
// SourceList
// ---------------------------------------------------------------------------

const mockSources = [
  {
    arxiv_id: '2401.00001',
    title: 'Attention Is All You Need Revisited',
    date: '2024-01-15',
    chunk_type: 'abstract',
  },
  {
    arxiv_id: '2401.00002',
    title: 'Efficient Transformers: A Survey',
    date: '2024-01-16',
    chunk_type: 'body',
  },
]

describe('SourceList', () => {
  it('renders arxiv_id for each source', () => {
    render(<SourceList sources={mockSources} />)
    expect(screen.getByText(/2401\.00001/)).toBeTruthy()
    expect(screen.getByText(/2401\.00002/)).toBeTruthy()
  })

  it('renders title for each source', () => {
    render(<SourceList sources={mockSources} />)
    expect(screen.getByText('Attention Is All You Need Revisited')).toBeTruthy()
    expect(screen.getByText('Efficient Transformers: A Survey')).toBeTruthy()
  })

  it('renders date for each source', () => {
    render(<SourceList sources={mockSources} />)
    expect(screen.getByText(/2024-01-15/)).toBeTruthy()
    expect(screen.getByText(/2024-01-16/)).toBeTruthy()
  })

  it('renders chunk_type for each source', () => {
    render(<SourceList sources={mockSources} />)
    expect(screen.getByText(/abstract/i)).toBeTruthy()
    expect(screen.getByText(/body/i)).toBeTruthy()
  })

  it('renders nothing or empty when sources array is empty', () => {
    const { container } = render(<SourceList sources={[]} />)

    // Should either render null/nothing or at most an empty wrapper with no
    // source chips/items inside
    const text = container.textContent?.trim() ?? ''
    expect(
      text,
      'Expected no content when sources array is empty',
    ).toBe('')
  })
})

// ---------------------------------------------------------------------------
// QAPanel
// ---------------------------------------------------------------------------

describe('QAPanel', () => {
  it('renders the text input with correct placeholder', () => {
    render(<QAPanel />)
    const input =
      screen.queryByPlaceholderText('Ask about a paper, topic, or trend…') ??
      screen.queryByRole('textbox')

    expect(input, 'Expected a text input with the correct placeholder').toBeTruthy()

    if (input) {
      const placeholder = input.getAttribute('placeholder')
      expect(placeholder).toBe('Ask about a paper, topic, or trend…')
    }
  })

  it('renders a send button', () => {
    render(<QAPanel />)
    const sendBtn =
      screen.queryByRole('button', { name: /send/i }) ??
      screen.queryByTitle(/send/i) ??
      screen.queryByLabelText(/send/i)

    expect(sendBtn, 'Expected a send button').toBeTruthy()
  })

  it('SuggestedPrompts are visible when there are no messages', () => {
    render(<QAPanel />)

    // At least one of the suggestion texts should be visible
    const suggestion =
      screen.queryByText("What's the most surprising result this week?") ??
      screen.queryByText('Summarize trends in efficient inference.') ??
      screen.queryByText('Which papers introduced novel architectures?') ??
      screen.queryByText('Compare benchmark improvements across papers.')

    expect(
      suggestion,
      'Expected SuggestedPrompts to be visible when there are no messages',
    ).toBeTruthy()
  })

  it('pressing Enter in the input calls the submit handler', () => {
    const mockAsk = vi.fn().mockResolvedValue(null)

    // Re-import and override the mock for this test
    const { useQA } = require('../hooks/useQA')
    useQA.mockReturnValue({ ask: mockAsk, isLoading: false, error: null })

    render(<QAPanel />)

    const input =
      screen.queryByPlaceholderText('Ask about a paper, topic, or trend…') ??
      screen.queryByRole('textbox')

    expect(input, 'Expected a text input').toBeTruthy()

    fireEvent.change(input!, { target: { value: 'Tell me about transformers' } })
    fireEvent.keyDown(input!, { key: 'Enter', code: 'Enter', charCode: 13 })

    expect(
      mockAsk,
      'Expected ask() to be called when Enter is pressed',
    ).toHaveBeenCalled()
  })

  it('send button is disabled when isLoading is true', () => {
    const { useQA } = require('../hooks/useQA')
    useQA.mockReturnValue({ ask: vi.fn(), isLoading: true, error: null })

    render(<QAPanel />)

    const sendBtn =
      screen.queryByRole('button', { name: /send/i }) ??
      screen.queryByTitle(/send/i) ??
      screen.queryByLabelText(/send/i)

    expect(sendBtn, 'Expected a send button to exist').toBeTruthy()
    expect(
      (sendBtn as HTMLButtonElement).disabled,
      'Expected send button to be disabled when isLoading=true',
    ).toBe(true)
  })
})
