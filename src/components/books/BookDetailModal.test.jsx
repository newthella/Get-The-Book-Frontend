import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as booksApi from '../../api/books-api.js'
import { ApiError } from '../../api/http-client.js'
import { BookDetailModal } from './BookDetailModal.jsx'

const SAMPLE_BOOK = {
  id: 'B001',
  title: 'Laskar Pelangi',
  genre: 'Petualangan',
  author: 'Andrea Hirata',
  publisher: 'Bentang Pustaka',
  language: 'Indonesia',
  physicalDescription: null,
  publicationYear: 2005,
  isbnIssn: '979-3062-79-7',
  stock: 12,
  status: 'AVAILABLE',
  synopsis: 'Baris satu.\nBaris dua.',
  coverUrl: '/uploads/covers/b001.jpg',
}

const STATUS_LABELS = {
  AVAILABLE: 'Tersedia',
  UNAVAILABLE: 'Tidak Tersedia',
}

describe('BookDetailModal', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders 11 fields in order, cover image, multiline synopsis, and dash for empty optional fields', async () => {
    vi.spyOn(booksApi, 'getBook').mockResolvedValue(SAMPLE_BOOK)

    render(
      <BookDetailModal
        bookId="B001"
        initialBook={SAMPLE_BOOK}
        statusLabels={STATUS_LABELS}
        onClose={vi.fn()}
        onNotFound={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Detail Buku' })).toBeInTheDocument()
    expect(screen.getByAltText('Sampul buku Laskar Pelangi')).toHaveAttribute(
      'src',
      '/uploads/covers/b001.jpg',
    )

    const terms = screen.getAllByRole('term').map((el) => el.textContent)
    expect(terms).toEqual([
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
      'Sinopsis',
    ])

    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.getByText('Tersedia: 12')).toBeInTheDocument()
    expect(screen.getByText(/Baris satu\.\s*Baris dua\./)).toBeInTheDocument()
    await waitFor(() => expect(booksApi.getBook).toHaveBeenCalledWith('B001', expect.any(Object)))
  })

  it('shows placeholder when coverUrl is null or fails to load', async () => {
    vi.spyOn(booksApi, 'getBook').mockResolvedValue({ ...SAMPLE_BOOK, coverUrl: null })

    const { rerender } = render(
      <BookDetailModal
        bookId="B001"
        initialBook={{ ...SAMPLE_BOOK, coverUrl: null }}
        statusLabels={STATUS_LABELS}
        onClose={vi.fn()}
        onNotFound={vi.fn()}
      />,
    )
    expect(screen.getByText('Belum ada sampul')).toBeInTheDocument()

    vi.spyOn(booksApi, 'getBook').mockResolvedValue(SAMPLE_BOOK)
    rerender(
      <BookDetailModal
        bookId="B002"
        initialBook={SAMPLE_BOOK}
        statusLabels={STATUS_LABELS}
        onClose={vi.fn()}
        onNotFound={vi.fn()}
      />,
    )
    const img = screen.getByAltText('Sampul buku Laskar Pelangi')
    fireEvent.error(img)
    expect(screen.getByText('Belum ada sampul')).toBeInTheDocument()
  })

  it('shows not found message and calls onNotFound on 404', async () => {
    vi.spyOn(booksApi, 'getBook').mockRejectedValue(
      new ApiError({ status: 404, code: 'BOOK_NOT_FOUND', message: 'Buku tidak ditemukan.' }),
    )
    const onNotFound = vi.fn()

    render(
      <BookDetailModal
        bookId="B999"
        initialBook={SAMPLE_BOOK}
        statusLabels={STATUS_LABELS}
        onClose={vi.fn()}
        onNotFound={onNotFound}
      />,
    )

    await waitFor(() => expect(screen.getByText('Buku tidak ditemukan.')).toBeInTheDocument())
    expect(onNotFound).toHaveBeenCalledTimes(1)
  })

  it('shows error and retries on network failure', async () => {
    const user = userEvent.setup()
    const getBookSpy = vi
      .spyOn(booksApi, 'getBook')
      .mockRejectedValueOnce(new ApiError({ status: 0, code: 'NETWORK_ERROR', message: 'Koneksi terputus.' }))
      .mockResolvedValueOnce(SAMPLE_BOOK)

    render(
      <BookDetailModal
        bookId="B001"
        initialBook={SAMPLE_BOOK}
        statusLabels={STATUS_LABELS}
        onClose={vi.fn()}
        onNotFound={vi.fn()}
      />,
    )

    const retryBtn = await screen.findByRole('button', { name: 'Coba Lagi' })
    await user.click(retryBtn)

    await waitFor(() => expect(getBookSpy).toHaveBeenCalledTimes(2))
    expect(screen.getByText('Laskar Pelangi')).toBeInTheDocument()
  })

  it('closes via close button and aborts in-flight request when closed early', async () => {
    const user = userEvent.setup()
    let capturedSignal
    vi.spyOn(booksApi, 'getBook').mockImplementation((_id, { signal }) => {
      capturedSignal = signal
      return new Promise(() => {})
    })
    const onClose = vi.fn()

    const { unmount } = render(
      <BookDetailModal
        bookId="B001"
        initialBook={SAMPLE_BOOK}
        statusLabels={STATUS_LABELS}
        onClose={onClose}
        onNotFound={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Tutup detail buku' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    unmount()
    expect(capturedSignal.aborted).toBe(true)
  })
})
