import { useEffect, useRef } from 'react'
import styles from './Dialog.module.css'

export function Dialog({
  open,
  onClose,
  titleId,
  describedBy,
  role,
  closeOnBackdrop = false,
  className = '',
  children,
}) {
  const dialogRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      triggerRef.current = document.activeElement
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }

    return () => {
      if (open) {
        const trigger = triggerRef.current
        if (trigger && trigger.isConnected && typeof trigger.focus === 'function') {
          trigger.focus()
        } else {
          const mainEl = document.querySelector('main')
          if (mainEl && typeof mainEl.focus === 'function') {
            mainEl.focus()
          }
        }
      }
    }
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      role={role}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      className={`${styles.dialog} ${className}`.trim()}
      onCancel={(event) => {
        event.preventDefault()
        onClose?.()
      }}
      onClick={(event) => {
        if (closeOnBackdrop && event.target === dialogRef.current) {
          onClose?.()
        }
      }}
    >
      {children}
    </dialog>
  )
}
