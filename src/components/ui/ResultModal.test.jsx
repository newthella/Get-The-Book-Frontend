import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ResultModal } from './ResultModal.jsx'

describe('ResultModal', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('auto-closes success variant after 2500ms', () => {
    const onClose = vi.fn()
    render(
      <ResultModal
        open
        variant="success"
        title="Buku berhasil ditambahkan!"
        reason="Data buku berhasil ditambahkan ke katalog."
        onClose={onClose}
      />,
    )

    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(screen.getByText('Buku berhasil ditambahkan!')).toBeInTheDocument()
    expect(screen.getByText('Data buku berhasil ditambahkan ke katalog.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'OK' })).toBeInTheDocument()

    vi.advanceTimersByTime(2500)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not auto-close failure variant and displays reason', () => {
    const onClose = vi.fn()
    render(
      <ResultModal
        open
        variant="failure"
        title="Buku gagal ditambahkan!"
        reason="ID buku sudah terdaftar di katalog"
        onClose={onClose}
      />,
    )

    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(screen.getByText('ID buku sudah terdaftar di katalog')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mengerti' })).toBeInTheDocument()

    vi.advanceTimersByTime(5000)
    expect(onClose).not.toHaveBeenCalled()
  })
})
