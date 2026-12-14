import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CoverPicker } from './CoverPicker.jsx'

describe('CoverPicker', () => {
  beforeEach(() => {
    let counter = 0
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => `blob:cover-${++counter}`),
      revokeObjectURL: vi.fn(),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('rejects files larger than 2 MB and unsupported mime types', () => {
    const onChange = vi.fn()
    render(<CoverPicker file={null} onChange={onChange} />)

    const input = screen.getByLabelText('Gambar', { selector: 'input' })

    const bigFile = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'big.jpg', { type: 'image/jpeg' })
    fireEvent.change(input, { target: { files: [bigFile] } })
    expect(screen.getByText('Ukuran gambar maksimal 2 MB.')).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()

    const gifFile = new File(['gif'], 'anim.gif', { type: 'image/gif' })
    fireEvent.change(input, { target: { files: [gifFile] } })
    expect(screen.getByText('Format gambar harus JPG, PNG, atau WebP.')).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('previews valid image and revokes object URL when replaced or unmounted', () => {
    const onChange = vi.fn()
    const file1 = new File(['img1'], 'a.jpg', { type: 'image/jpeg' })
    const file2 = new File(['img2'], 'b.png', { type: 'image/png' })

    const { rerender, unmount } = render(<CoverPicker file={null} onChange={onChange} />)
    const input = screen.getByLabelText('Gambar', { selector: 'input' })

    fireEvent.change(input, { target: { files: [file1] } })
    expect(onChange).toHaveBeenCalledWith(file1)

    rerender(<CoverPicker file={file1} onChange={onChange} />)
    expect(screen.getByAltText('Pratinjau sampul')).toHaveAttribute('src', 'blob:cover-1')
    expect(screen.getByRole('button', { name: 'Ganti gambar' })).toBeInTheDocument()

    rerender(<CoverPicker file={file2} onChange={onChange} />)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:cover-1')
    expect(screen.getByAltText('Pratinjau sampul')).toHaveAttribute('src', 'blob:cover-2')

    unmount()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:cover-2')
  })

  it('shows initialCoverUrl preview when no new file is selected', () => {
    render(<CoverPicker file={null} initialCoverUrl="/uploads/covers/old.jpg" onChange={vi.fn()} />)
    expect(screen.getByAltText('Pratinjau sampul')).toHaveAttribute('src', '/uploads/covers/old.jpg')
  })
})
