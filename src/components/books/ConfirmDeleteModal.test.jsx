import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDeleteModal } from './ConfirmDeleteModal.jsx'

describe('ConfirmDeleteModal', () => {
  it('renders alertdialog with exact text, focuses Batal initially, and cancels without confirming', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()
    const onConfirm = vi.fn()

    render(
      <ConfirmDeleteModal
        open
        bookId="B003"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    )

    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toHaveAttribute('aria-describedby')
    expect(screen.getByRole('heading', { name: 'Konfirmasi Hapus' })).toBeInTheDocument()
    expect(screen.getByText('Apakah Anda yakin ingin menghapus buku dengan ID B003?')).toBeInTheDocument()

    const cancelBtn = screen.getByRole('button', { name: 'Batal' })
    expect(cancelBtn).toHaveFocus()

    await user.click(cancelBtn)
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()

    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(onCancel).toHaveBeenCalledTimes(2)
  })

  it('disables Hapus and sets aria-busy when submitting, preventing double confirm', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()

    const { rerender } = render(
      <ConfirmDeleteModal
        open
        bookId="B003"
        submitting={false}
        onCancel={vi.fn()}
        onConfirm={onConfirm}
      />,
    )

    const deleteBtn = screen.getByRole('button', { name: 'Hapus' })
    await user.click(deleteBtn)
    expect(onConfirm).toHaveBeenCalledTimes(1)

    rerender(
      <ConfirmDeleteModal
        open
        bookId="B003"
        submitting
        onCancel={vi.fn()}
        onConfirm={onConfirm}
      />,
    )

    const busyBtn = screen.getByRole('button', { name: 'Hapus' })
    expect(busyBtn).toBeDisabled()
    expect(busyBtn).toHaveAttribute('aria-busy', 'true')
    await user.click(busyBtn)
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})
