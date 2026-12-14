import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Dialog } from './Dialog.jsx'

function DialogHarness({ closeOnBackdrop = false }) {
  const [open, setOpen] = useState(false)
  return (
    <main>
      <button type="button" onClick={() => setOpen(true)}>Buka Modal</button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        titleId="dlg-title"
        closeOnBackdrop={closeOnBackdrop}
      >
        <h2 id="dlg-title">Konfirmasi Hapus</h2>
        <button type="button" onClick={() => setOpen(false)}>Tutup</button>
      </Dialog>
    </main>
  )
}

describe('Dialog', () => {
  it('opens modal, closes on cancel (Esc), and restores focus to trigger', async () => {
    const user = userEvent.setup()
    render(<DialogHarness />)

    const trigger = screen.getByRole('button', { name: 'Buka Modal' })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('open')

    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes on backdrop click only when closeOnBackdrop is true', async () => {
    const user = userEvent.setup()
    render(<DialogHarness closeOnBackdrop />)

    await user.click(screen.getByRole('button', { name: 'Buka Modal' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(dialog, { target: dialog })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
