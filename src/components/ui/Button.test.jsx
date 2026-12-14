import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button.jsx'

describe('Button', () => {
  it('renders label and triggers onClick', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button variant="primary" onClick={onClick}>Tambah Buku</Button>)

    const btn = screen.getByRole('button', { name: 'Tambah Buku' })
    await user.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not trigger onClick when disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>Reset Filter</Button>)

    const btn = screen.getByRole('button', { name: 'Reset Filter' })
    expect(btn).toBeDisabled()
    await user.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('sets aria-busy and prevents click when loading', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button loading onClick={onClick}>Simpan</Button>)

    const btn = screen.getByRole('button', { name: 'Simpan' })
    expect(btn).toHaveAttribute('aria-busy', 'true')
    expect(btn).toBeDisabled()
    await user.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })
})
