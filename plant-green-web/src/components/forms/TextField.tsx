import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import './forms.css'

export type TextFieldType = 'text' | 'email' | 'tel' | 'password' | 'date' | 'number'

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  type?: TextFieldType
  helperText?: string
  error?: string
  leadingAdornment?: ReactNode
}

export function TextField({
  id,
  label,
  type = 'text',
  helperText,
  error,
  leadingAdornment,
  required,
  dir,
  className,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? `pg-text-field-${generatedId}`
  const helperId = helperText ? `${inputId}-helper` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [ariaDescribedBy, helperId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="pg-form-field" dir={dir}>
      <label className="pg-form-label" htmlFor={inputId}>
        {label}
        {required && <span className="pg-form-required" aria-hidden="true">*</span>}
      </label>
      <div className="pg-form-control" data-invalid={Boolean(error) || undefined}>
        {leadingAdornment && <span className="pg-form-adornment">{leadingAdornment}</span>}
        <input
          {...inputProps}
          id={inputId}
          className={['pg-form-control__input', className].filter(Boolean).join(' ')}
          type={type}
          required={required}
          aria-invalid={error ? true : ariaInvalid}
          aria-describedby={describedBy}
        />
      </div>
      {helperText && <p className="pg-form-helper" id={helperId}>{helperText}</p>}
      {error && <p className="pg-form-error" id={errorId} role="alert">{error}</p>}
    </div>
  )
}
