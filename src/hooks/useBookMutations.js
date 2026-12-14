import { useCallback, useState } from 'react'
import { createBook, deleteBook as deleteBookApi, updateBook, uploadCover } from '../api/books-api.js'

export function toFormOutcome(error, mode) {
  const failedTitle = mode === 'create' ? 'Buku gagal ditambahkan!' : 'Buku gagal diperbarui!'

  switch (error?.code) {
    case 'VALIDATION_ERROR': {
      const details = Array.isArray(error.details) ? error.details : []
      return {
        fieldErrors: Object.fromEntries(details.map(({ field, message }) => [field, message])),
      }
    }
    case 'BOOK_ID_CONFLICT':
      return {
        result: { variant: 'failure', title: failedTitle, reason: error.message },
        fieldErrors: { id: error.message },
        keepForm: true,
      }
    case 'ISBN_CONFLICT':
      return {
        result: { variant: 'failure', title: failedTitle, reason: error.message },
        fieldErrors: { isbnIssn: error.message },
        keepForm: true,
      }
    case 'UNAUTHORIZED':
      return {
        result: {
          variant: 'failure',
          title: failedTitle,
          reason: 'Akses ditolak. Periksa konfigurasi API key.',
        },
        keepForm: true,
      }
    case 'BOOK_NOT_FOUND':
      return {
        result: {
          variant: 'failure',
          title: failedTitle,
          reason: 'Buku tidak ditemukan.',
        },
        closeAndReload: true,
      }
    default:
      return {
        result: {
          variant: 'failure',
          title: failedTitle,
          reason: error?.message || 'Data gagal disimpan. Periksa koneksi lalu tekan Simpan lagi.',
        },
        keepForm: true,
      }
  }
}

export function useBookMutations() {
  const [submitting, setSubmitting] = useState(false)

  const saveBook = useCallback(async ({ mode, id, input, coverFile }) => {
    setSubmitting(true)
    try {
      const savedBook = mode === 'create' ? await createBook(input) : await updateBook(id, input)
      if (!coverFile) {
        return { book: savedBook, coverError: null }
      }
      try {
        const updatedBook = await uploadCover(savedBook.id, coverFile)
        return { book: updatedBook, coverError: null }
      } catch (coverError) {
        return { book: savedBook, coverError }
      }
    } finally {
      setSubmitting(false)
    }
  }, [])

  const removeBook = useCallback(async (id) => {
    setSubmitting(true)
    try {
      await deleteBookApi(id)
    } finally {
      setSubmitting(false)
    }
  }, [])

  return { submitting, saveBook, removeBook }
}
