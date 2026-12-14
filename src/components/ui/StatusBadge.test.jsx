import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusBadge } from './StatusBadge.jsx'

describe('StatusBadge', () => {
  it('renders status label', () => {
    render(<StatusBadge variant="success">Tersedia</StatusBadge>)
    expect(screen.getByText('Tersedia')).toBeInTheDocument()
  })
})
