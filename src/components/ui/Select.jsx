import { ChevronDown } from 'lucide-react'
import fieldStyles from './Field.module.css'
import selectStyles from './Select.module.css'

export function Select({
  id,
  label,
  options = [],
  placeholder,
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
        <div className={selectStyles.selectWrap}>
          <select
            id={id}
            ref={ref}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            className={`${fieldStyles.control} ${selectStyles.select}`}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className={selectStyles.chevron} />
        </div>
        <p id={messageId} className={`${fieldStyles.message} ${error ? fieldStyles.errorMessage : ''}`.trim()}>
          {message || ''}
        </p>
      </div>
    </div>
  )
}
