import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Textarea } from './Textarea.jsx'

describe('Textarea', () => {
  it('associates label and error via aria-describedby', () => {
    render(
      <Textarea
        id="synopsis"
        label="Sinopsis"
        error="Sinopsis terlalu panjang"
      />,
    )

    const textarea = screen.getByLabelText('Sinopsis')
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('textbox', { description: 'Sinopsis terlalu panjang' })).toBe(textarea)
  })
})
