import styles from './StatusBadge.module.css'

export function StatusBadge({ variant = 'success', className = '', children }) {
  const variantClass = variant === 'danger' ? styles.danger : styles.success
  return (
    <span className={`${styles.badge} ${variantClass} ${className}`.trim()}>
      {children}
    </span>
  )
}
