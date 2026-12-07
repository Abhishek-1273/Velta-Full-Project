import { describe, it, expect } from 'vitest'
import { render, screen, within, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../../context/ThemeContext.jsx'
import Navbar from './Navbar.jsx'

const renderNav = (path = '/') =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <Navbar />
      </MemoryRouter>
    </ThemeProvider>
  )

describe('Navbar accessibility', () => {
  it('labels the landmark and marks the current page', () => {
    renderNav('/about')
    const nav = screen.getByRole('navigation', { name: 'Primary' })
    expect(within(nav).getByRole('link', { name: 'About Us' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Contact' })).not.toHaveAttribute('aria-current')
  })

  it('exposes the burger state and closes the drawer with Escape, returning focus to the burger', async () => {
    renderNav()
    const burger = screen.getByRole('button', { name: /toggle navigation menu/i })
    expect(burger).toHaveAttribute('aria-expanded', 'false')
    expect(burger).toHaveAttribute('aria-controls', 'primary-navigation')
    await userEvent.click(burger)
    expect(burger).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard('{Escape}')
    expect(burger).toHaveAttribute('aria-expanded', 'false')
    expect(burger).toHaveFocus()
  })

  it('opens the Services dropdown from the keyboard (focus) and closes it with Escape', async () => {
    renderNav()
    const trigger = screen.getAllByRole('link', { name: /services/i }).find((el) => el.getAttribute('aria-haspopup'))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    act(() => trigger.focus())
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
})
