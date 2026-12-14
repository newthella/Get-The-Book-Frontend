import { Fragment, useEffect, useId, useState } from 'react'
import { Book, X } from 'lucide-react'
import { getBook } from '../../api/books-api.js'
import { Button } from '../ui/Button.jsx'
import { Dialog } from '../ui/Dialog.jsx'
import { IconButton } from '../ui/IconButton.jsx'
import styles from './BookDetailModal.module.css'

const COVER_URL_PREFIX = '/uploads/covers/'

const DETAIL_FIELDS = [
  { key: 'id', label: 'ID Buku' },
  { key: 'title', label: 'Judul Buku' },
  { key: 'genre', label: 'Genre' },
  { key: 'author', label: 'Penulis' },
  { key: 'publisher', label: 'Penerbit' },
  { key: 'language', label: 'Bahasa' },
  { key: 'physicalDescription', label: 'Deskripsi Fisik' },
  { key: 'publicationYear', label: 'Tahun Terbit' },
  { key: 'isbnIssn', label: 'ISBN/ISSN' },
  {
    key: 'stock',
    label: 'Status/Stok',
    format: (value) => (Number(value) > 0 ? `Tersedia: ${value}` : 'Tidak Tersedia'),
  },
  { key: 'synopsis', label: 'Sinopsis', multiline: true },
]

function BookCover({ url, title }) {
  const [failedUrl, setFailedUrl] = useState(null)
  const validUrl = typeof url === 'string' && url.startsWith(COVER_URL_PREFIX) ? url : null
  const showImage = Boolean(validUrl) && failedUrl !== validUrl

  return (
    <div className={styles.coverWrap}>
      {showImage ? (
        <img
          src={validUrl}
          alt={`Sampul buku ${title}`}
          className={styles.coverImage}
          onError={() => setFailedUrl(validUrl)}
        />
      ) : (
        <div className={styles.coverPlaceholder}>
          <Book aria-hidden="true" className={styles.placeholderIcon} />
          <span className="visually-hidden">Belum ada sampul</span>
        </div>
      )}
    </div>
  )
}

export function BookDetailModal({
  bookId,
  initialBook,
  onClose,
  onNotFound,
}) {
  const titleId = useId()
  const [fetched, setFetched] = useState({ bookId: null, book: null, error: null })
  const [retryToken, setRetryToken] = useState(0)

  const book = fetched.bookId === bookId && fetched.book ? fetched.book : initialBook
  const errorState = fetched.bookId === bookId ? fetched.error : null

  useEffect(() => {
    if (!bookId) return undefined
    const controller = new AbortController()

    getBook(bookId, { signal: controller.signal })
      .then((freshBook) => {
        setFetched({ bookId, book: freshBook, error: null })
      })
      .catch((error) => {
        if (error?.name === 'AbortError') return
        if (error?.status === 404 || error?.code === 'BOOK_NOT_FOUND') {
          setFetched({
            bookId,
            book: null,
            error: { type: 'not_found', message: 'Buku tidak ditemukan.' },
          })
          onNotFound?.()
          return
        }
        setFetched({
          bookId,
          book: null,
          error: {
            type: 'error',
            message: error?.message || 'Detail buku gagal dimuat.',
          },
        })
      })

    return () => controller.abort()
  }, [bookId, retryToken, onNotFound])

  return (
    <Dialog
      open={Boolean(bookId)}
      onClose={onClose}
      titleId={titleId}
      closeOnBackdrop
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          Detail Buku
        </h2>
        <IconButton
          icon={X}
          label="Tutup detail buku"
          className={styles.closeButton}
          onClick={onClose}
        />
      </div>

      {errorState ? (
        <div className={styles.stateBox}>
          <p>{errorState.message}</p>
          {errorState.type === 'error' && (
            <Button variant="tint" onClick={() => setRetryToken((t) => t + 1)}>
              Coba Lagi
            </Button>
          )}
        </div>
      ) : (
        book && (
          <>
            <BookCover url={book.coverUrl} title={book.title} />
            <dl className={styles.fields}>
              {DETAIL_FIELDS.map(({ key, label, format, multiline }) => {
                const raw = book[key]
                const value = format
                  ? format(raw)
                  : raw === null || raw === undefined || raw === ''
                    ? '—'
                    : raw
                return (
                  <Fragment key={key}>
                    <dt className={styles.term}>{label}</dt>
                    <dd className={`${styles.desc} ${multiline ? styles.synopsis : ''}`.trim()}>
                      {value}
                    </dd>
                  </Fragment>
                )
              })}
            </dl>
          </>
        )
      )}
    </Dialog>
  )
}
