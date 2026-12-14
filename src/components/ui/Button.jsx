import styles from './Button.module.css'

export function Button({
  variant = 'outline',
  type = 'button',
  icon: Icon,
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const variantClass = styles[variant] || styles.outline
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading ? 'true' : undefined}
      className={`${styles.button} ${variantClass} ${className}`.trim()}
      {...props}
    >
      {Icon && <Icon aria-hidden="true" className={styles.icon} />}
      <span>{children}</span>
    </button>
  )
}
