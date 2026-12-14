import styles from './IconButton.module.css'

export function IconButton({
  label,
  icon: Icon,
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={label}
      disabled={disabled}
      className={`${styles.iconButton} ${className}`.trim()}
      {...props}
    >
      {Icon && <Icon aria-hidden="true" className={styles.icon} />}
    </button>
  )
}
