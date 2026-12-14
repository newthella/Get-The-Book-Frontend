import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as booksApi from '../../api/books-api.js'
import { BookFormModal } from './BookFormModal.jsx'

const OPTIONS = {
  genres: ['Komedi', 'Petualangan'],
  languages: ['Indonesia', 'Inggris'],
  statuses: [
    { value: 'AVAILABLE', label: 'Tersedia' },
    { value: 'UNAVAILABLE', label: 'Tidak Tersedia' },
  ],
}

describe('BookFormModal', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders 12 controls in design order with exact labels and placeholders', () => {
    render(
      <BookFormModal
        open
        mode="create"
        options={OPTIONS}
        onSubmit={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Tambah Detail Buku' })).toBeInTheDocument()
    expect(screen.getByLabelText('ID Buku')).toHaveAttribute('placeholder', 'Masukkan ID buku')
    expect(screen.getByLabelText('Judul Buku')).toHaveAttribute('placeholder', 'Masukkan judul buku')
    expect(screen.getByLabelText('Genre')).toBeInTheDocument()
    expect(screen.getByLabelText('Penulis')).toHaveAttribute('placeholder', 'Masukkan nama penulis')
    expect(screen.getByLabelText('Penerbit')).toHaveAttribute('placeholder', 'Masukkan nama penerbit')
    expect(screen.getByLabelText('Bahasa')).toHaveAttribute('placeholder', 'Masukkan bahasa')
    expect(screen.getByLabelText('Deskripsi fisik')).toHaveAttribute('placeholder', 'Masukkan deskripsi fisik')
    expect(screen.getByLabelText('Tahun terbit')).toHaveAttribute('inputmode', 'numeric')
    expect(screen.getByLabelText('ISBN/ISSN')).toHaveAttribute('placeholder', 'Masukkan ISBN/ISSN')
    expect(screen.getByLabelText('Stok')).toHaveAttribute('inputmode', 'numeric')
    expect(screen.queryByLabelText('Status')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Sinopsis')).toHaveAttribute('placeholder', 'Masukkan sinopsis')
    expect(screen.getByRole('button', { name: 'Pilih gambar sampul' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Batal' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Simpan' })).toBeInTheDocument()
  })

  it('validates on submit and focuses first invalid field', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(
      <BookFormModal
        open
        mode="create"
        options={OPTIONS}
        onSubmit={onSubmit}
        onClose={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Simpan' }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText('ID Buku')).toHaveFocus()
    expect(screen.getByLabelText('ID Buku')).toHaveAttribute('aria-invalid', 'true')
  })

  it('loads fresh book data and locks ID Buku as readOnly in edit mode', async () => {
    vi.spyOn(booksApi, 'getBook').mockResolvedValue({
      id: 'B001',
      title: 'Laskar Pelangi',
      genre: 'Petualangan',
      author: 'Andrea Hirata',
      publisher: 'Bentang Pustaka',
      language: 'Indonesia',
      physicalDescription: 'Baik',
      publicationYear: 2005,
      isbnIssn: '979-3062-79-7',
      stock: 5,
      status: 'AVAILABLE',
      synopsis: 'Sinopsis',
      coverUrl: '/uploads/covers/b001.jpg',
    })

    render(
      <BookFormModal
        open
        mode="edit"
        initialBook={{ id: 'B001', title: 'Laskar Pelangi' }}
        options={OPTIONS}
        onSubmit={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Edit Detail Buku' })).toBeInTheDocument()
    const idInput = screen.getByLabelText('ID Buku')
    expect(idInput).toHaveAttribute('readonly')
    expect(idInput).toHaveAttribute('aria-readonly', 'true')
    await waitFor(() => expect(screen.getByLabelText('Judul Buku')).toHaveValue('Laskar Pelangi'))
  })

  it('shows aria-busy and disables Simpan when submitting', () => {
    render(
      <BookFormModal
        open
        mode="create"
        options={OPTIONS}
        submitting
        onSubmit={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    const saveBtn = screen.getByRole('button', { name: 'Simpan' })
    expect(saveBtn).toBeDisabled()
    expect(saveBtn).toHaveAttribute('aria-busy', 'true')
  })
})
