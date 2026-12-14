import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AppShell } from './AppShell.jsx'

describe('AppShell', () => {
  it('renders header, active Katalog Buku nav item, disabled items, and main landmark', async () => {
    const user = userEvent.setup()
    render(
      <AppShell>
        <h1>Katalog Buku</h1>
      </AppShell>,
    )

    expect(screen.getByRole('link', { name: 'Lewati ke konten utama' })).toHaveAttribute('href', '#konten')
    expect(screen.getByText('Get The Book')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Admin/i })).toHaveAttribute('aria-disabled', 'true')

    const nav = screen.getByRole('navigation', { name: 'Menu utama' })
    expect(nav).toBeInTheDocument()

    const activeLink = screen.getByRole('link', { name: 'Katalog Buku' })
    expect(activeLink).toHaveAttribute('aria-current', 'page')

    const dashboardItem = screen.getByText('Dashboard').closest('a')
    expect(dashboardItem).toHaveAttribute('aria-disabled', 'true')
    await user.click(dashboardItem)

    expect(screen.getByRole('main')).toHaveAttribute('id', 'konten')
    expect(screen.getByRole('heading', { name: 'Katalog Buku' })).toBeInTheDocument()
  })
})
