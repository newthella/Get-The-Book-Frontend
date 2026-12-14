import { useMemo, useRef, useState } from 'react'
import { CirclePlus } from 'lucide-react'
import { BookDetailModal } from '../components/books/BookDetailModal.jsx'
import { BookFilterBar } from '../components/books/BookFilterBar.jsx'
import { BookFormModal } from '../components/books/BookFormModal.jsx'
import { BookTable } from '../components/books/BookTable.jsx'
import { ConfirmDeleteModal } from '../components/books/ConfirmDeleteModal.jsx'
import { Pagination } from '../components/books/Pagination.jsx'
import { Button } from '../components/ui/Button.jsx'
import { ResultModal } from '../components/ui/ResultModal.jsx'
import { toFormOutcome, useBookMutations } from '../hooks/useBookMutations.js'
import { useBooks } from '../hooks/useBooks.js'
import styles from './BooksPage.module.css'

export function BooksPage() {
  const {
    status,
    items,
    meta,
    options,
    searchText,
    genre,
    page,
    setSearchText,
    setGenre,
    setPage,
    resetFilters,
    reload,
  } = useBooks()

  const { submitting, saveBook, removeBook } = useBookMutations()
  const [modal, setModal] = useState({ type: null, book: null })
  const [formErrors, setFormErrors] = useState({})
  const [result, setResult] = useState(null)
  const triggerRef = useRef(null)

  const statusLabels = useMemo(() => {
    const map = {}
    for (const item of options.statuses || []) {
      map[item.value] = item.label
    }
    return map
  }, [options.statuses])

  const openModal = (type, book, triggerEl) => {
    triggerRef.current = triggerEl || null
    setFormErrors({})
    setModal({ type, book })
  }

  const restoreFocus = () => {
    const trigger = triggerRef.current
    if (trigger && trigger.isConnected) {
      trigger.focus()
    }
  }

  const closeAllModals = () => {
    setModal({ type: null, book: null })
    setFormErrors({})
    restoreFocus()
  }

  const handleFormSubmit = async ({ mode, id, input, coverFile }) => {
    try {
      const { coverError } = await saveBook({ mode, id, input, coverFile })
      setModal({ type: null, book: null })
      setFormErrors({})
      reload()

      if (coverError) {
        setResult({
          variant: 'failure',
          title: 'Buku tersimpan, tetapi gambar gagal diunggah.',
          reason: coverError.message,
        })
        return
      }

      setResult({
        variant: 'success',
        title: mode === 'create' ? 'Buku berhasil ditambahkan!' : 'Buku berhasil diperbarui!',
        reason:
          mode === 'create'
            ? 'Data buku berhasil ditambahkan ke katalog.'
            : 'Data buku berhasil diperbarui di katalog.',
      })
    } catch (error) {
      const outcome = toFormOutcome(error, mode)
      if (outcome.fieldErrors) {
        setFormErrors(outcome.fieldErrors)
      }
      if (outcome.closeAndReload) {
        setModal({ type: null, book: null })
        reload()
      }
      if (outcome.result) {
        setResult(outcome.result)
      }
    }
  }

  const handleResultClose = () => {
    setResult(null)
    if (modal.type === null) {
      restoreFocus()
    }
  }

  const handleConfirmDelete = async () => {
    if (!modal.book) return
    try {
      await removeBook(modal.book.id)
      setModal({ type: null, book: null })
      reload()
      setResult({
        variant: 'success',
        title: 'Buku berhasil dihapus!',
        reason: 'Data buku berhasil dihapus dari katalog.',
      })
    } catch (error) {
      if (error?.status === 404 || error?.code === 'BOOK_NOT_FOUND') {
        setModal({ type: null, book: null })
        reload()
        setResult({
        variant: 'success',
        title: 'Buku berhasil dihapus!',
        reason: 'Data buku berhasil dihapus dari katalog.',
      })
        return
      }
      setModal({ type: null, book: null })
      setResult({
        variant: 'failure',
        title: 'Buku gagal dihapus!',
        reason:
          error?.code === 'UNAUTHORIZED'
            ? 'Akses ditolak. Periksa konfigurasi API key.'
            : error?.message || 'Buku gagal dihapus. Coba lagi.',
      })
    }
  }

  const hasFilter = searchText !== '' || genre !== ''

  return (
    <section aria-labelledby="catalog-heading" className={styles.page}>
      <h1 id="catalog-heading" className={styles.title}>
        Katalog Buku
      </h1>

      <BookFilterBar
        searchText={searchText}
        genre={genre}
        genres={options.genres}
        onSearchChange={setSearchText}
        onGenreChange={setGenre}
        onReset={resetFilters}
      />

      <div className={styles.toolbar}>
        <Button
          variant="primary"
          icon={CirclePlus}
          onClick={(event) => openModal('form', null, event.currentTarget)}
        >
          Tambah Buku
        </Button>
      </div>

      <BookTable
        status={status}
        items={items}
        statusLabels={statusLabels}
        hasFilter={hasFilter}
        onView={(book, triggerEl) => openModal('detail', book, triggerEl)}
        onEdit={(book, triggerEl) => openModal('form', book, triggerEl)}
        onDelete={(book, triggerEl) => openModal('confirmDelete', book, triggerEl)}
        onRetry={reload}
      />

      {meta && meta.totalPages > 0 && (
        <Pagination
          page={meta.page || page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      )}

      {modal.type === 'detail' && modal.book && (
        <BookDetailModal
          bookId={modal.book.id}
          initialBook={modal.book}
          statusLabels={statusLabels}
          onClose={closeAllModals}
          onNotFound={reload}
        />
      )}

      {modal.type === 'form' && (
        <BookFormModal
          open={!result}
          mode={modal.book ? 'edit' : 'create'}
          initialBook={modal.book}
          options={options}
          submitting={submitting}
          externalErrors={formErrors}
          onSubmit={handleFormSubmit}
          onClose={closeAllModals}
        />
      )}

      {modal.type === 'confirmDelete' && modal.book && (
        <ConfirmDeleteModal
          open
          bookId={modal.book.id}
          submitting={submitting}
          onCancel={closeAllModals}
          onConfirm={handleConfirmDelete}
        />
      )}

      {result && (
        <ResultModal
          open
          variant={result.variant}
          title={result.title}
          reason={result.reason}
          onClose={handleResultClose}
        />
      )}
    </section>
  )
}
