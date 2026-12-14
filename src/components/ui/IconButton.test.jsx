import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { X } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { IconButton } from './IconButton.jsx'

describe('IconButton', () => {
  it('renders with accessible label and handles click', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<IconButton label="Tutup" icon={X} onClick={onClick} />)

    const btn = screen.getByRole('button', { name: 'Tutup' })
    await user.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('respects disabled state', () => {
    render(<IconButton label="Tutup" icon={X} disabled />)
    expect(screen.getByRole('button', { name: 'Tutup' })).toBeDisabled()
  })
})
