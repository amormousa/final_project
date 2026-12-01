import { useId, type InputHTMLAttributes } from 'react'
import './forms.css'

export interface ToggleProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'checked' | 'defaultChecked' | 'onChange'
> {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  helperText?: string
  error?: string
}

export function Toggle({
  id,
  label,
  checked,
  onChange,
  helperText,
  error,
  dir,
  className,
  'aria-describedby': ariaDescribedBy,
  ...inputProps
}: ToggleProps) {
  const generatedId = useId()
  const inputId = id ?? `pg-toggle-${generatedId}`
  const helperId = helperText ? `${inputId}-helper` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [ariaDescribedBy, helperId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="pg-form-field" dir={dir}>
      <label className="pg-form-toggle" htmlFor={inputId}>
        <span className="pg-form-toggle__label">{label}</span>
        <span className="pg-form-toggle__control">
          <input
            {...inputProps}
            id={inputId}
            className={['pg-form-toggle__input', className].filter(Boolean).join(' ')}
            type="checkbox"
            role="switch"
            checked={checked}
            aria-checked={checked}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
          <span className="pg-form-toggle__track" aria-hidden="true">
            <span className="pg-form-toggle__thumb" />
          </span>
        </span>
      </label>
      {helperText && <p className="pg-form-helper" id={helperId}>{helperText}</p>}
      {error && <p className="pg-form-error" id={errorId} role="alert">{error}</p>}
    </div>
  )
}
