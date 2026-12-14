import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Select } from './Select.jsx'

describe('Select', () => {
  it('renders labeled select with options and error state', () => {
    render(
      <Select
        id="genre"
        label="Genre"
        placeholder="Pilih genre"
        options={[
          { value: 'Komedi', label: 'Komedi' },
          { value: 'Petualangan', label: 'Petualangan' },
        ]}
        error="Genre wajib dipilih"
      />,
    )

    const select = screen.getByLabelText('Genre')
    expect(select).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('combobox', { description: 'Genre wajib dipilih' })).toBe(select)
    expect(screen.getByRole('option', { name: 'Komedi' })).toBeInTheDocument()
  })
})
