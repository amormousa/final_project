import { useId, type SelectHTMLAttributes } from 'react'
import './forms.css'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label: string
  options: SelectOption[]
  placeholder?: string
  helperText?: string
  error?: string
}

export function Select({
  id,
  label,
  options,
  placeholder,
  helperText,
  error,
  required,
  dir,
  className,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...selectProps
}: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? `pg-select-${generatedId}`
  const helperId = helperText ? `${selectId}-helper` : undefined
  const errorId = error ? `${selectId}-error` : undefined
  const describedBy = [ariaDescribedBy, helperId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="pg-form-field" dir={dir}>
      <label className="pg-form-label" htmlFor={selectId}>
        {label}
        {required && <span className="pg-form-required" aria-hidden="true">*</span>}
      </label>
      <div className="pg-form-select-wrap">
        <select
          {...selectProps}
          id={selectId}
          className={['pg-form-control__input', 'pg-form-select', className].filter(Boolean).join(' ')}
          required={required}
          aria-invalid={error ? true : ariaInvalid}
          aria-describedby={describedBy}
        >
          {placeholder && <option value="" disabled={required}>{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="pg-form-select-chevron" aria-hidden="true" />
      </div>
      {helperText && <p className="pg-form-helper" id={helperId}>{helperText}</p>}
      {error && <p className="pg-form-error" id={errorId} role="alert">{error}</p>}
    </div>
  )
}
