import { useEffect, useId, useRef, useState } from 'react'
import { getBook } from '../../api/books-api.js'
import { toBookInput, validateBook, validateField } from '../../utils/book-validation.js'
import { Button } from '../ui/Button.jsx'
import { Dialog } from '../ui/Dialog.jsx'
import { Select } from '../ui/Select.jsx'
import { Textarea } from '../ui/Textarea.jsx'
import { TextField } from '../ui/TextField.jsx'
import { CoverPicker } from './CoverPicker.jsx'
import styles from './BookFormModal.module.css'

const EMPTY_VALUES = {
  id: '',
  title: '',
  genre: '',
  author: '',
  publisher: '',
  language: '',
  physicalDescription: '',
  publicationYear: '',
  isbnIssn: '',
  stock: '',
  synopsis: '',
}

const BOOK_FORM_FIELDS = [
  { name: 'id', label: 'ID Buku', placeholder: 'Masukkan ID buku', type: 'text' },
  { name: 'title', label: 'Judul Buku', placeholder: 'Masukkan judul buku', type: 'text' },
  { name: 'genre', label: 'Genre', placeholder: 'Pilih genre', type: 'select', optionKey: 'genres' },
  { name: 'author', label: 'Penulis', placeholder: 'Masukkan nama penulis', type: 'text' },
  { name: 'publisher', label: 'Penerbit', placeholder: 'Masukkan nama penerbit', type: 'text' },
  { name: 'language', label: 'Bahasa', placeholder: 'Masukkan bahasa', type: 'text' },
  { name: 'physicalDescription', label: 'Deskripsi fisik', placeholder: 'Masukkan deskripsi fisik', type: 'text' },
  { name: 'publicationYear', label: 'Tahun terbit', placeholder: 'Masukkan tahun terbit', type: 'text', inputMode: 'numeric' },
  { name: 'isbnIssn', label: 'ISBN/ISSN', placeholder: 'Masukkan ISBN/ISSN', type: 'text' },
  { name: 'stock', label: 'Stok', placeholder: 'Masukkan stok', type: 'text', inputMode: 'numeric' },
  { name: 'synopsis', label: 'Sinopsis', placeholder: 'Masukkan sinopsis', type: 'textarea' },
]

function bookToValues(book) {
  if (!book) return EMPTY_VALUES
  return {
    id: book.id ?? '',
    title: book.title ?? '',
    genre: book.genre ?? '',
    author: book.author ?? '',
    publisher: book.publisher ?? '',
    language: book.language ?? '',
    physicalDescription: book.physicalDescription ?? '',
    publicationYear: book.publicationYear != null ? String(book.publicationYear) : '',
    isbnIssn: book.isbnIssn ?? '',
    stock: book.stock != null ? String(book.stock) : '',
    synopsis: book.synopsis ?? '',
  }
}

export function BookFormModal({
  open,
  mode = 'create',
  initialBook = null,
  options = {},
  submitting = false,
  externalErrors = {},
  onSubmit,
  onClose,
}) {
  const titleId = useId()
  const fieldRefs = useRef({})
  const [values, setValues] = useState(() => bookToValues(initialBook))
  const [coverFile, setCoverFile] = useState(null)
  const [coverUrl, setCoverUrl] = useState(initialBook?.coverUrl || null)
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (mode !== 'edit' || !initialBook?.id) return undefined
    const controller = new AbortController()
    getBook(initialBook.id, { signal: controller.signal })
      .then((fresh) => {
        setValues(bookToValues(fresh))
        setCoverUrl(fresh.coverUrl || null)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [mode, initialBook?.id])

  const mergedErrors = { ...errors, ...externalErrors }

  const updateField = (name, nextValue) => {
    const nextValues = { ...values, [name]: nextValue }
    setValues(nextValues)
    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, nextValues, options) }))
    }
  }

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }))
    setErrors((prev) => ({ ...prev, [name]: validateField(name, values, options) }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validateBook(values, options, { mode })
    const allTouched = Object.fromEntries(BOOK_FORM_FIELDS.map((f) => [f.name, true]))
    setTouched(allTouched)
    setErrors(nextErrors)

    const firstInvalid = BOOK_FORM_FIELDS.find((f) => nextErrors[f.name])
    if (firstInvalid) {
      fieldRefs.current[firstInvalid.name]?.focus()
      return
    }

    onSubmit({
      mode,
      id: initialBook?.id,
      input: toBookInput(values, mode),
      coverFile,
    })
  }

  const getSelectOptions = (optionKey) => {
    const list = options[optionKey] || []
    return list.map((item) =>
      typeof item === 'string' ? { value: item, label: item } : item,
    )
  }

  return (
    <Dialog open={open} onClose={onClose} titleId={titleId}>
      <h2 id={titleId} className={styles.title}>
        {mode === 'edit' ? 'Edit Detail Buku' : 'Tambah Detail Buku'}
      </h2>

      <form onSubmit={handleSubmit} noValidate className={styles.form}>
        {BOOK_FORM_FIELDS.map((field) => {
          const isIdEdit = field.name === 'id' && mode === 'edit'
          const commonProps = {
            id: `book-form-${field.name}`,
            label: field.label,
            value: values[field.name],
            error: mergedErrors[field.name],
            layout: 'inline',
            ref: (el) => {
              fieldRefs.current[field.name] = el
            },
            onChange: (event) => updateField(field.name, event.target.value),
            onBlur: () => handleBlur(field.name),
          }

          if (field.type === 'select') {
            return (
              <Select
                key={field.name}
                {...commonProps}
                placeholder={field.placeholder}
                options={getSelectOptions(field.optionKey)}
              />
            )
          }

          if (field.type === 'textarea') {
            return (
              <Textarea
                key={field.name}
                {...commonProps}
                placeholder={field.placeholder}
              />
            )
          }

          return (
            <TextField
              key={field.name}
              {...commonProps}
              placeholder={field.placeholder}
              inputMode={field.inputMode}
              readOnly={isIdEdit}
              aria-readonly={isIdEdit ? 'true' : undefined}
            />
          )
        })}

        <CoverPicker
          file={coverFile}
          initialCoverUrl={coverUrl}
          onChange={setCoverFile}
        />

        <div className={styles.actions}>
          <Button variant="neutral" disabled={submitting} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" className={styles.submitButton} loading={submitting}>
            Simpan
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
