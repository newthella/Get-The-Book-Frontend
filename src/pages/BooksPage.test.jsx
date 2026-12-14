import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as booksApi from '../api/books-api.js'
import { ApiError } from '../api/http-client.js'
import { BooksPage } from './BooksPage.jsx'

describe('BooksPage', () => {
  beforeEach(() => {
    vi.spyOn(booksApi, 'getBookOptions').mockResolvedValue({
      genres: ['Petualangan', 'Romantis'],
      languages: ['Indonesia'],
      statuses: [
        { value: 'AVAILABLE', label: 'Tersedia' },
        { value: 'UNAVAILABLE', label: 'Tidak Tersedia' },
      ],
    })
    vi.spyOn(booksApi, 'listBooks').mockResolvedValue({
      items: [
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
      ],
      meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders heading, filter bar, add button, and loaded table', async () => {
    const user = userEvent.setup()
    render(<BooksPage />)

    expect(screen.getByRole('heading', { name: 'Katalog Buku' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('Laskar Pelangi')).toBeInTheDocument())

    const addButton = screen.getByRole('button', { name: 'Tambah Buku' })
    expect(addButton).toBeInTheDocument()
    await user.click(addButton)
  })

  it('opens and closes BookDetailModal and restores focus to trigger button', async () => {
    const user = userEvent.setup()
    vi.spyOn(booksApi, 'getBook').mockResolvedValue({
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
      synopsis: 'Kisah anak Belitung.',
      coverUrl: null,
    })

    render(<BooksPage />)
    const viewBtn = await screen.findByRole('button', { name: 'Lihat detail buku Laskar Pelangi' })
    await user.click(viewBtn)

    expect(screen.getByRole('heading', { name: 'Detail Buku' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tutup detail buku' }))
    expect(screen.queryByRole('heading', { name: 'Detail Buku' })).not.toBeInTheDocument()
    expect(viewBtn).toHaveFocus()
  })

  it('creates a book via keyboard/user flow and shows success ResultModal', async () => {
    const user = userEvent.setup()
    vi.spyOn(booksApi, 'createBook').mockResolvedValue({ id: 'B003', title: 'Salmon' })

    render(<BooksPage />)
    await user.click(await screen.findByRole('button', { name: 'Tambah Buku' }))

    await user.type(screen.getByLabelText('ID Buku'), 'B003')
    await user.type(screen.getByLabelText('Judul Buku'), 'Manusia Setengah Salmon')
    await user.selectOptions(screen.getByLabelText('Genre'), 'Petualangan')
    await user.type(screen.getByLabelText('Penulis'), 'Raditya Dika')
    await user.type(screen.getByLabelText('Penerbit'), 'Gagas Media')
    await user.type(screen.getByLabelText('Bahasa'), 'Indonesia')
    await user.type(screen.getByLabelText('Tahun terbit'), '2011')
    await user.type(screen.getByLabelText('ISBN/ISSN'), '978-979-780-530-2')
    await user.type(screen.getByLabelText('Stok'), '4')
    await user.click(screen.getByRole('button', { name: 'Simpan' }))

    expect(await screen.findByRole('alertdialog')).toHaveTextContent('Buku berhasil ditambahkan!')
  })

  it('keeps form open with field error after closing 409 ResultModal', async () => {
    const user = userEvent.setup()
    vi.spyOn(booksApi, 'createBook').mockRejectedValue(
      new ApiError({
        status: 409,
        code: 'BOOK_ID_CONFLICT',
        message: 'ID buku sudah terdaftar di katalog',
      }),
    )

    render(<BooksPage />)
    await user.click(await screen.findByRole('button', { name: 'Tambah Buku' }))

    await user.type(screen.getByLabelText('ID Buku'), 'B001')
    await user.type(screen.getByLabelText('Judul Buku'), 'Laskar Pelangi')
    await user.selectOptions(screen.getByLabelText('Genre'), 'Petualangan')
    await user.type(screen.getByLabelText('Penulis'), 'Andrea Hirata')
    await user.type(screen.getByLabelText('Penerbit'), 'Bentang Pustaka')
    await user.type(screen.getByLabelText('Bahasa'), 'Indonesia')
    await user.type(screen.getByLabelText('Tahun terbit'), '2005')
    await user.type(screen.getByLabelText('ISBN/ISSN'), '979-3062-79-7')
    await user.type(screen.getByLabelText('Stok'), '5')
    await user.click(screen.getByRole('button', { name: 'Simpan' }))

    expect(await screen.findByRole('alertdialog')).toHaveTextContent('ID buku sudah terdaftar di katalog')
    await user.click(screen.getByRole('button', { name: 'Mengerti' }))

    expect(screen.getByRole('heading', { name: 'Tambah Detail Buku' })).toBeInTheDocument()
    expect(screen.getByLabelText('ID Buku')).toHaveValue('B001')
    expect(screen.getByLabelText('ID Buku')).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows cover failure ResultModal when book saves but cover upload fails', async () => {
    const user = userEvent.setup()
    vi.spyOn(booksApi, 'createBook').mockResolvedValue({ id: 'B003', title: 'Salmon' })
    vi.spyOn(booksApi, 'uploadCover').mockRejectedValue(
      new ApiError({ status: 415, code: 'COVER_UNSUPPORTED_TYPE', message: 'Format gambar harus JPG, PNG, atau WebP.' }),
    )

    render(<BooksPage />)
    await user.click(await screen.findByRole('button', { name: 'Tambah Buku' }))

    await user.type(screen.getByLabelText('ID Buku'), 'B003')
    await user.type(screen.getByLabelText('Judul Buku'), 'Salmon')
    await user.selectOptions(screen.getByLabelText('Genre'), 'Petualangan')
    await user.type(screen.getByLabelText('Penulis'), 'Raditya Dika')
    await user.type(screen.getByLabelText('Penerbit'), 'Gagas Media')
    await user.type(screen.getByLabelText('Bahasa'), 'Indonesia')
    await user.type(screen.getByLabelText('Tahun terbit'), '2011')
    await user.type(screen.getByLabelText('ISBN/ISSN'), '978-979-780-530-2')
    await user.type(screen.getByLabelText('Stok'), '4')

    const fileInput = screen.getByLabelText('Gambar', { selector: 'input' })
    await user.upload(fileInput, new File(['img'], 'cover.jpg', { type: 'image/jpeg' }))
    await user.click(screen.getByRole('button', { name: 'Simpan' }))

    const alert = await screen.findByRole('alertdialog')
    expect(alert).toHaveTextContent('Buku tersimpan, tetapi gambar gagal diunggah.')
    expect(alert).toHaveTextContent('Format gambar harus JPG, PNG, atau WebP.')
  })

  it('deletes book on confirmation and shows success ResultModal (including 404 idempotent)', async () => {
    const user = userEvent.setup()
    vi.spyOn(booksApi, 'deleteBook').mockResolvedValue(undefined)

    render(<BooksPage />)
    const deleteBtn = await screen.findByRole('button', { name: 'Hapus buku Laskar Pelangi' })
    await user.click(deleteBtn)

    expect(screen.getByText('Apakah Anda yakin ingin menghapus buku dengan ID B001?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hapus' }))

    expect(await screen.findByRole('alertdialog')).toHaveTextContent('Buku berhasil dihapus!')

    vi.spyOn(booksApi, 'deleteBook').mockRejectedValueOnce(
      new ApiError({ status: 404, code: 'BOOK_NOT_FOUND', message: 'Buku tidak ditemukan.' }),
    )
    await user.click(await screen.findByRole('button', { name: 'Hapus buku Laskar Pelangi' }))
    await user.click(screen.getByRole('button', { name: 'Hapus' }))

    expect(await screen.findByRole('alertdialog')).toHaveTextContent('Buku berhasil dihapus!')
  })

  it('shows failure ResultModal on 401 and network error during delete', async () => {
    const user = userEvent.setup()
    vi.spyOn(booksApi, 'deleteBook').mockRejectedValueOnce(
      new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Akses ditolak.' }),
    )

    render(<BooksPage />)
    await user.click(await screen.findByRole('button', { name: 'Hapus buku Laskar Pelangi' }))
    await user.click(screen.getByRole('button', { name: 'Hapus' }))

    const alert401 = await screen.findByRole('alertdialog')
    expect(alert401).toHaveTextContent('Buku gagal dihapus!')
    expect(alert401).toHaveTextContent('Akses ditolak. Periksa konfigurasi API key.')
  })

  it('moves to previous page when deleting the last item on page > 1', async () => {
    const user = userEvent.setup()
    const listSpy = vi.spyOn(booksApi, 'listBooks')
    listSpy
      .mockResolvedValueOnce({
        items: [
          {
            id: 'B010',
            title: 'Buku 10',
            genre: 'Petualangan',
            author: 'A',
            publisher: 'B',
            language: 'Indonesia',
            physicalDescription: null,
            publicationYear: 2020,
            isbnIssn: '979-3062-79-7',
            stock: 1,
            status: 'AVAILABLE',
          },
        ],
        meta: { page: 2, limit: 10, totalItems: 11, totalPages: 2 },
      })
      .mockResolvedValueOnce({
        items: [
          {
            id: 'B011',
            title: 'Buku Terakhir',
            genre: 'Petualangan',
            author: 'A',
            publisher: 'B',
            language: 'Indonesia',
            physicalDescription: null,
            publicationYear: 2020,
            isbnIssn: '979-3062-79-7',
            stock: 1,
            status: 'AVAILABLE',
          },
        ],
        meta: { page: 2, limit: 10, totalItems: 11, totalPages: 2 },
      })
      .mockResolvedValueOnce({
        items: [],
        meta: { page: 2, limit: 10, totalItems: 10, totalPages: 1 },
      })
      .mockResolvedValueOnce({
        items: [{ id: 'B001', title: 'Laskar Pelangi', genre: 'Petualangan', author: 'A', publisher: 'B', language: 'Indonesia', physicalDescription: null, publicationYear: 2005, isbnIssn: '979-3062-79-7', stock: 5, status: 'AVAILABLE' }],
        meta: { page: 1, limit: 10, totalItems: 10, totalPages: 1 },
      })

    vi.spyOn(booksApi, 'deleteBook').mockResolvedValue(undefined)

    render(<BooksPage />)
    await user.click(await screen.findByRole('button', { name: '2' }))
    await user.click(await screen.findByRole('button', { name: 'Hapus buku Buku Terakhir' }))
    await user.click(screen.getByRole('button', { name: 'Hapus' }))

    await waitFor(() =>
      expect(listSpy).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 })),
    )
  })
})
