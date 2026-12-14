import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TextField } from './TextField.jsx'

describe('TextField', () => {
  it('associates label and error via aria-invalid and aria-describedby', () => {
    render(
      <TextField
        id="book-id"
        label="ID Buku"
        error="ID buku wajib diisi"
      />,
    )

    const input = screen.getByLabelText('ID Buku')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('textbox', { description: 'ID buku wajib diisi' })).toBe(input)
  })

  it('forwards ref to the input element', () => {
    const ref = createRef()
    render(<TextField id="title" label="Judul Buku" ref={ref} />)
    expect(ref.current).toBe(screen.getByLabelText('Judul Buku'))
  })
})
