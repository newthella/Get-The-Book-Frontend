import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Button } from '../ui/Button.jsx'
import styles from './CoverPicker.module.css'

function AddPictureIcon({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 68 68"
      fill="none"
      className={className}
    >
      <path
        d="M62.3337 34.0003C62.3337 32.4355 61.0652 31.167 59.5003 31.167C57.9355 31.167 56.667 32.4355 56.667 34.0003H62.3337ZM34.0003 11.3337C35.5652 11.3337 36.8337 10.0651 36.8337 8.50033C36.8337 6.93552 35.5652 5.66699 34.0003 5.66699V11.3337ZM55.2503 56.667H12.7503V62.3337H55.2503V56.667ZM11.3337 55.2503V12.7503H5.66699V55.2503H11.3337ZM56.667 34.0003V55.2503H62.3337V34.0003H56.667ZM12.7503 11.3337H34.0003V5.66699H12.7503V11.3337ZM12.7503 56.667C11.9679 56.667 11.3337 56.0328 11.3337 55.2503H5.66699C5.66699 59.1623 8.8383 62.3337 12.7503 62.3337V56.667ZM55.2503 62.3337C59.1623 62.3337 62.3337 59.1623 62.3337 55.2503H56.667C56.667 56.0328 56.0328 56.667 55.2503 56.667V62.3337ZM11.3337 12.7503C11.3337 11.9679 11.9679 11.3337 12.7503 11.3337V5.66699C8.83831 5.66699 5.66699 8.8383 5.66699 12.7503H11.3337Z"
        fill="currentColor"
      />
      <path
        d="M8.5 49.584L23.6486 35.6979C24.7051 34.7293 26.3187 34.7024 27.407 35.6353L45.3333 51.0007"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39.667 43.9174L46.4294 37.155C47.4264 36.1581 49.0048 36.0459 50.1329 36.8919L59.5003 43.9174"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M42.5 17H59.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M51 8.5V25.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const MAX_COVER_BYTES = 2 * 1024 * 1024
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const COVER_URL_PREFIX = '/uploads/covers/'

export function CoverPicker({ file, initialCoverUrl, onChange }) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const inputRef = useRef(null)
  const [error, setError] = useState('')

  const objectUrl = useMemo(() => {
    if (!file) return null
    return URL.createObjectURL(file)
  }, [file])

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [objectUrl])

  const validInitialUrl =
    typeof initialCoverUrl === 'string' && initialCoverUrl.startsWith(COVER_URL_PREFIX)
      ? initialCoverUrl
      : null
  const previewUrl = objectUrl || validInitialUrl

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0]
    if (!selected) return

    if (!ACCEPTED_TYPES.has(selected.type)) {
      setError('Format gambar harus JPG, PNG, atau WebP.')
      event.target.value = ''
      return
    }

    if (selected.size > MAX_COVER_BYTES) {
      setError('Ukuran gambar maksimal 2 MB.')
      event.target.value = ''
      return
    }

    setError('')
    onChange(selected)
  }

  return (
    <div className={styles.row}>
      <label htmlFor={inputId} className={styles.label}>
        Gambar
      </label>
      <div className={styles.controlWrap}>
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-describedby={error ? errorId : undefined}
          className={styles.hiddenInput}
          onChange={handleFileChange}
        />

        {previewUrl ? (
          <div className={styles.previewWrap}>
            <img src={previewUrl} alt="Pratinjau sampul" className={styles.preview} />
            <Button variant="outline" onClick={() => inputRef.current?.click()}>
              Ganti gambar
            </Button>
          </div>
        ) : (
          <button
            type="button"
            aria-label="Pilih gambar sampul"
            className={styles.pickerButton}
            onClick={() => inputRef.current?.click()}
          >
            <AddPictureIcon className={styles.pickerIcon} />
          </button>
        )}

        <p id={errorId} className={styles.error}>
          {error}
        </p>
      </div>
    </div>
  )
}
