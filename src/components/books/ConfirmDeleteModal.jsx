import { useEffect, useId, useRef } from 'react'
import warningDeleteIcon from '../../assets/warning-delete.png'
import { Button } from '../ui/Button.jsx'
import { Dialog } from '../ui/Dialog.jsx'
import styles from './ConfirmDeleteModal.module.css'

export function ConfirmDeleteModal({
  open,
  bookId,
  submitting = false,
  onCancel,
  onConfirm,
}) {
  const titleId = useId()
  const questionId = useId()
  const cancelRef = useRef(null)

  useEffect(() => {
    if (open) {
      cancelRef.current?.focus()
    }
  }, [open])

  const handleConfirm = () => {
    if (submitting) return
    onConfirm?.()
  }

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      titleId={titleId}
      describedBy={questionId}
      role="alertdialog"
    >
      <div className={styles.content}>
        <img
          src={warningDeleteIcon}
          alt=""
          aria-hidden="true"
          className={styles.icon}
        />
        <h2 id={titleId} className={styles.title}>
          Konfirmasi Hapus
        </h2>
        <p id={questionId} className={styles.question}>
          Apakah Anda yakin ingin menghapus buku dengan ID {bookId}?
        </p>
        <div className={styles.actions}>
          <Button
            ref={cancelRef}
            variant="neutral"
            className={styles.cancelButton}
            disabled={submitting}
            onClick={onCancel}
          >
            Batal
          </Button>
          <Button
            variant="danger"
            className={styles.deleteButton}
            loading={submitting}
            onClick={handleConfirm}
          >
            Hapus
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
