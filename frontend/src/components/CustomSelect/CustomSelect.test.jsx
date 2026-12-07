import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CustomSelect from './CustomSelect.jsx'

const setup = (props = {}) => {
  const onChange = vi.fn()
  render(<CustomSelect aria-label="Budget" options={['$1k', '$5k']} value="" onChange={onChange} required error {...props} />)
  return onChange
}

describe('CustomSelect', () => {
  it('opens a listbox that carries required/invalid state (not the button)', async () => {
    setup()
    const trigger = screen.getByRole('button', { name: 'Budget' })
    expect(trigger).not.toHaveAttribute('aria-required')
    await userEvent.click(trigger)
    const list = screen.getByRole('listbox')
    expect(list).toHaveAttribute('aria-required', 'true')
    expect(list).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getAllByRole('option')).toHaveLength(3) // placeholder + 2
  })

  it('selects an option with the keyboard', async () => {
    const onChange = setup()
    await userEvent.click(screen.getByRole('button', { name: 'Budget' }))
    const option = screen.getByRole('option', { name: '$5k' })
    option.focus()
    await userEvent.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledWith({ target: { name: undefined, value: '$5k' } })
  })
})
