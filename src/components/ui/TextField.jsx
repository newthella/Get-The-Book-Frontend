import styles from './Field.module.css'

export function TextField({
  id,
  label,
  error,
  helperText,
  layout = 'stacked',
  className = '',
  ref,
  ...props
}) {
  const messageId = `${id}-message`
  const message = error || helperText
  const describedBy = message ? messageId : undefined

  return (
    <div className={`${styles.field} ${layout === 'inline' ? styles.inline : ''} ${className}`.trim()}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.controlWrap}>
        <input
          id={id}
          ref={ref}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={styles.control}
          {...props}
        />
        <p id={messageId} className={`${styles.message} ${error ? styles.errorMessage : ''}`.trim()}>
          {message || ''}
        </p>
      </div>
    </div>
  )
}
