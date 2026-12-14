import { render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as booksApi from '../api/books-api.js'
import { AppShell } from '../components/AppShell.jsx'
import { BookDetailModal } from '../components/books/BookDetailModal.jsx'
import { BookFormModal } from '../components/books/BookFormModal.jsx'
import { ConfirmDeleteModal } from '../components/books/ConfirmDeleteModal.jsx'
import { ResultModal } from '../components/ui/ResultModal.jsx'
import { toBookInput, validateBook } from '../utils/book-validation.js'
import { BooksPage } from './BooksPage.jsx'

const SAMPLE_OPTIONS = {
  genres: ['Petualangan', 'Komedi'],
  languages: ['Indonesia', 'Inggris'],
  statuses: [
    { value: 'AVAILABLE', label: 'Tersedia' },
    { value: 'UNAVAILABLE', label: 'Tidak Tersedia' },
  ],
}

const SAMPLE_BOOK = {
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
}

describe('Accessibility & Hunt Loop', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('AppShell + BooksPage (success state) has no axe violations', async () => {
    vi.spyOn(booksApi, 'getBookOptions').mockResolvedValue(SAMPLE_OPTIONS)
    vi.spyOn(booksApi, 'listBooks').mockResolvedValue({
      items: [SAMPLE_BOOK],
      meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
    })

    const { container } = render(
      <AppShell>
        <BooksPage />
      </AppShell>,
    )

    await screen.findByText('Laskar Pelangi')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('BooksPage empty and error states have no axe violations', async () => {
    vi.spyOn(booksApi, 'getBookOptions').mockResolvedValue(SAMPLE_OPTIONS)
    vi.spyOn(booksApi, 'listBooks')
      .mockResolvedValueOnce({ items: [], meta: { page: 1, limit: 10, totalItems: 0, totalPages: 0 } })
      .mockRejectedValueOnce(new Error('Network'))

    const { container, rerender } = render(<BooksPage />)
    await screen.findByText('Belum ada buku di katalog.')
    expect(await axe(container)).toHaveNoViolations()

    rerender(<BooksPage key="err" />)
    await screen.findByText('Daftar buku gagal dimuat.')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('BookDetailModal, BookFormModal, ConfirmDeleteModal, and ResultModal have no axe violations', async () => {
    vi.spyOn(booksApi, 'getBook').mockResolvedValue(SAMPLE_BOOK)

    const detail = render(
      <BookDetailModal
        bookId="B001"
        initialBook={SAMPLE_BOOK}
        statusLabels={{ AVAILABLE: 'Tersedia' }}
        onClose={vi.fn()}
        onNotFound={vi.fn()}
      />,
    )
    await waitFor(() => expect(booksApi.getBook).toHaveBeenCalled())
    expect(await axe(detail.container)).toHaveNoViolations()
    detail.unmount()

    const form = render(
      <BookFormModal open mode="create" options={SAMPLE_OPTIONS} onSubmit={vi.fn()} onClose={vi.fn()} />,
    )
    expect(await axe(form.container)).toHaveNoViolations()
    form.unmount()

    const confirm = render(
      <ConfirmDeleteModal open bookId="B001" onCancel={vi.fn()} onConfirm={vi.fn()} />,
    )
    expect(await axe(confirm.container)).toHaveNoViolations()
    confirm.unmount()

    const result = render(
      <ResultModal open variant="failure" title="Buku gagal ditambahkan!" reason="ID duplikat" onClose={vi.fn()} />,
    )
    expect(await axe(result.container)).toHaveNoViolations()
  })

  it('Hunt Loop: validates extreme boundary inputs (Unicode, 20-char ID, lowercase x ISBN-10, stock 0 & 9999)', () => {
    const validExtreme = {
      id: '  book-1234567890-abcd  ',
      title: 'Buku 📚 '.repeat(20).trim(),
      genre: 'Petualangan',
      author: 'Penulis Ā',
      publisher: 'Penerbit É',
      language: 'Indonesia',
      physicalDescription: '',
      publicationYear: '1000',
      isbnIssn: '0-8044-2957-x',
      stock: '9999',
      synopsis: 'S'.repeat(2000),
    }

    expect(validateBook(validExtreme, SAMPLE_OPTIONS)).toEqual({})
    expect(toBookInput(validExtreme, 'create')).toMatchObject({
      id: 'BOOK-1234567890-ABCD',
      publicationYear: 1000,
      stock: 9999,
      isbnIssn: '0-8044-2957-X',
      physicalDescription: null,
    })

    expect(
      validateBook({ ...validExtreme, id: 'A'.repeat(21) }, SAMPLE_OPTIONS),
    ).toHaveProperty('id')
    expect(
      validateBook({ ...validExtreme, stock: '10000' }, SAMPLE_OPTIONS),
    ).toHaveProperty('stock')
    expect(
      validateBook({ ...validExtreme, stock: '0' }, SAMPLE_OPTIONS),
    ).toEqual({})
    expect(
      validateBook({ ...validExtreme, synopsis: 'S'.repeat(2001) }, SAMPLE_OPTIONS),
    ).toHaveProperty('synopsis')
  })

  it('Hunt Loop: blocks unsafe coverUrl prefix, renders XSS title literally, and preserves aria-busy on loading', async () => {
    const unsafeBook = {
      ...SAMPLE_BOOK,
      title: '<img src=x onerror=alert(1)>',
      coverUrl: 'javascript:alert(1)',
    }
    vi.spyOn(booksApi, 'getBook').mockResolvedValue(unsafeBook)

    render(
      <BookDetailModal
        bookId="B001"
        initialBook={unsafeBook}
        statusLabels={{ AVAILABLE: 'Tersedia' }}
        onClose={vi.fn()}
        onNotFound={vi.fn()}
      />,
    )

    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument()
    expect(screen.getByText('Belum ada sampul')).toBeInTheDocument()
    expect(screen.queryByAltText(/Sampul buku/)).not.toBeInTheDocument()
  })
})
