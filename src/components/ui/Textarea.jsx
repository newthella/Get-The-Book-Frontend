import fieldStyles from './Field.module.css'
import textareaStyles from './Textarea.module.css'

export function Textarea({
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
    <div className={`${fieldStyles.field} ${layout === 'inline' ? fieldStyles.inline : ''} ${className}`.trim()}>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>
      <div className={fieldStyles.controlWrap}>
        <textarea
          id={id}
          ref={ref}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`${fieldStyles.control} ${textareaStyles.textarea}`}
          {...props}
        />
        <p id={messageId} className={`${fieldStyles.message} ${error ? fieldStyles.errorMessage : ''}`.trim()}>
          {message || ''}
        </p>
      </div>
    </div>
  )
}
