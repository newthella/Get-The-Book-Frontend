import { useEffect, useId } from 'react'
import alertFailedIcon from '../../assets/alert-failed.png'
import alertSuccessIcon from '../../assets/alert-success.png'
import { Button } from './Button.jsx'
import { Dialog } from './Dialog.jsx'
import styles from './ResultModal.module.css'

const DEFAULT_SUCCESS_CLOSE_MS = 2500

export function ResultModal({
  open,
  variant = 'success',
  title,
  reason,
  autoCloseMs,
  onClose,
}) {
  const titleId = useId()
  const isSuccess = variant === 'success'
  const effectiveAutoClose = autoCloseMs ?? (isSuccess ? DEFAULT_SUCCESS_CLOSE_MS : 0)

  useEffect(() => {
    if (!open || !effectiveAutoClose) return undefined
    const timer = setTimeout(() => {
      onClose?.()
    }, effectiveAutoClose)
    return () => clearTimeout(timer)
  }, [open, effectiveAutoClose, onClose])

  return (
    <Dialog
      open={open}
      onClose={onClose}
      titleId={titleId}
      role="alertdialog"
      closeOnBackdrop
    >
      <div className={styles.content}>
        <img
          src={isSuccess ? alertSuccessIcon : alertFailedIcon}
          alt=""
          aria-hidden="true"
          className={styles.icon}
        />
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {reason && <p className={styles.reason}>{reason}</p>}
        <div className={styles.actions}>
          <Button
            variant={isSuccess ? 'primary' : 'danger'}
            className={styles.actionButton}
            onClick={onClose}
          >
            {isSuccess ? 'OK' : 'Mengerti'}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
