import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import VeltaChat from './VeltaChat.jsx'

const renderChat = () => render(<MemoryRouter><VeltaChat /></MemoryRouter>)

describe('VeltaChat accessibility', () => {
  it('opens as a labelled dialog with a live conversation log', async () => {
    renderChat()
    const fab = screen.getByRole('button', { name: /open veltaz assistant/i })
    await userEvent.click(fab)
    expect(screen.getByRole('dialog', { name: /veltaz ai assistant/i })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /ask a question about veltaz/i })).toBeInTheDocument()
    expect(screen.getByRole('log')).toHaveAttribute('aria-live', 'polite')
  })

  it('closes with Escape and returns focus to the launcher', async () => {
    renderChat()
    const fab = screen.getByRole('button', { name: /open veltaz assistant/i })
    await userEvent.click(fab)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /open veltaz assistant/i })).toHaveFocus()
  })
})
