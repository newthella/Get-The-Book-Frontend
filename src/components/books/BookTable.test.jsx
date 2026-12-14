import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BookTable } from './BookTable.jsx'

const SAMPLE_BOOKS = [
  {
    id: 'B001',
    title: 'Laskar Pelangi',
    genre: 'Petualangan',
    author: 'Andrea Hirata',
    publisher: 'Bentang Pustaka',
    language: 'Indonesia',
    physicalDescription: 'Dalam kondisi baik',
    publicationYear: 2005,
    isbnIssn: '979-3062-79-7',
    stock: 5,
    status: 'AVAILABLE',
  },
  {
    id: 'B002',
    title: '<script>alert(1)</script>',
    genre: 'Romantis',
    author: 'Pidi Baiq',
    publisher: 'Pastel Books',
    language: 'Indonesia',
    physicalDescription: 'Terdapat noda di cover',
    publicationYear: 2014,
    isbnIssn: '978-602-7870-41-3',
    stock: 0,
    status: 'UNAVAILABLE',
  },
]

const STATUS_LABELS = {
  AVAILABLE: 'Tersedia',
  UNAVAILABLE: 'Tidak Tersedia',
}

describe('BookTable', () => {
  it('renders 11 headers in exact order, combined Status/Stok badges, literal XSS text, and accessible action buttons', async () => {
    const user = userEvent.setup()
    const onView = vi.fn()
    const onEdit = vi.fn()
    const onDelete = vi.fn()

    render(
      <BookTable
        status="success"
        items={SAMPLE_BOOKS}
        statusLabels={STATUS_LABELS}
        hasFilter={false}
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
        onRetry={vi.fn()}
      />,
    )

    const headers = screen.getAllByRole('columnheader').map((el) => el.textContent)
    expect(headers).toEqual([
      'ID Buku',
      'Judul Buku',
      'Genre',
      'Penulis',
      'Penerbit',
      'Bahasa',
      'Deskripsi Fisik',
      'Tahun Terbit',
      'ISBN/ISSN',
      'Status/Stok',
      'Aksi',
    ])

    expect(screen.getByText('<script>alert(1)</script>')).toBeInTheDocument()
    expect(screen.getByText('Tersedia: 5')).toBeInTheDocument()
    expect(screen.getByText('Tidak Tersedia')).toBeInTheDocument()

    const viewBtn = screen.getByRole('button', { name: 'Lihat detail buku Laskar Pelangi' })
    await user.click(viewBtn)
    expect(onView).toHaveBeenCalledWith(SAMPLE_BOOKS[0], viewBtn)

    const editBtn = screen.getByRole('button', { name: 'Edit buku Laskar Pelangi' })
    await user.click(editBtn)
    expect(onEdit).toHaveBeenCalledWith(SAMPLE_BOOKS[0], editBtn)

    const delBtn = screen.getByRole('button', { name: 'Hapus buku Laskar Pelangi' })
    await user.click(delBtn)
    expect(onDelete).toHaveBeenCalledWith(SAMPLE_BOOKS[0], delBtn)
  })

  it('renders loading, empty (with/without filter), and error + retry states', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    const { rerender } = render(
      <BookTable status="loading" items={[]} statusLabels={STATUS_LABELS} hasFilter={false} onRetry={onRetry} />,
    )
    expect(screen.getByText('Memuat data buku…')).toBeInTheDocument()
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true')

    rerender(<BookTable status="empty" items={[]} statusLabels={STATUS_LABELS} hasFilter={false} onRetry={onRetry} />)
    expect(screen.getByText('Belum ada buku di katalog.')).toBeInTheDocument()

    rerender(<BookTable status="empty" items={[]} statusLabels={STATUS_LABELS} hasFilter onRetry={onRetry} />)
    expect(screen.getByText('Tidak ada buku yang cocok dengan pencarian.')).toBeInTheDocument()

    rerender(<BookTable status="error" items={[]} statusLabels={STATUS_LABELS} hasFilter={false} onRetry={onRetry} />)
    expect(screen.getByText('Daftar buku gagal dimuat.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Coba Lagi' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
