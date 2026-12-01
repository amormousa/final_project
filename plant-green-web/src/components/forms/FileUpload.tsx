import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Upload } from 'lucide-react'
import { getUploadFileError } from './fileUploadValidation'
import './forms.css'

export interface FileUploadProps {
  label: string
  file: File | null
  onFileChange: (file: File | null) => void
  accept: string
  acceptedTypesLabel: string
  maxSizeBytes: number
  maxSizeLabel: string
  dropPrompt: string
  browseLabel: string
  replaceLabel: string
  removeLabel: string
  invalidTypeMessage: string
  fileTooLargeMessage: string
  helperText?: string
  error?: string
  required?: boolean
  disabled?: boolean
  name?: string
  dir?: 'ltr' | 'rtl' | 'auto'
}

export function FileUpload({
  label,
  file,
  onFileChange,
  accept,
  acceptedTypesLabel,
  maxSizeBytes,
  maxSizeLabel,
  dropPrompt,
  browseLabel,
  replaceLabel,
  removeLabel,
  invalidTypeMessage,
  fileTooLargeMessage,
  helperText,
  error,
  required = false,
  disabled = false,
  name,
  dir,
}: FileUploadProps) {
  const generatedId = useId()
  const inputId = `pg-file-upload-${generatedId}`
  const labelId = `${inputId}-label`
  const helperId = `${inputId}-helper`
  const errorId = `${inputId}-error`
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null)
  const previewUrl = preview?.file === file ? preview.url : null
  const visibleError = validationError ?? error
  const describedBy = [helperId, visibleError ? errorId : undefined].filter(Boolean).join(' ')

  useEffect(() => {
    if (!file?.type.startsWith('image/')) return

    let active = true
    const reader = new FileReader()
    reader.onload = () => {
      if (active && typeof reader.result === 'string') setPreview({ file, url: reader.result })
    }
    reader.readAsDataURL(file)

    return () => {
      active = false
      if (reader.readyState === FileReader.LOADING) reader.abort()
    }
  }, [file])

  const acceptFile = (candidate: File) => {
    const failure = getUploadFileError(candidate, accept, maxSizeBytes)
    if (failure === 'invalid-type') {
      setValidationError(invalidTypeMessage)
      return
    }
    if (failure === 'file-too-large') {
      setValidationError(fileTooLargeMessage)
      return
    }

    setValidationError(null)
    onFileChange(candidate)
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const candidate = event.currentTarget.files?.[0]
    if (candidate) acceptFile(candidate)
    event.currentTarget.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (!disabled) {
      const candidate = event.dataTransfer.files[0]
      if (candidate) acceptFile(candidate)
    }
  }

  const removeFile = () => {
    setValidationError(null)
    setPreview(null)
    onFileChange(null)
  }

  return (
    <div className="pg-form-field" dir={dir}>
      <span className="pg-form-label" id={labelId}>
        {label}
        {required && <span className="pg-form-required" aria-hidden="true">*</span>}
      </span>
      <div
        className="pg-file-upload"
        data-dragging={isDragging || undefined}
        data-invalid={Boolean(visibleError) || undefined}
        data-disabled={disabled || undefined}
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id={inputId}
          className="pg-visually-hidden"
          type="file"
          name={name}
          accept={accept}
          required={required && !file}
          disabled={disabled}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-invalid={visibleError ? true : undefined}
          onChange={handleInputChange}
        />
        {file ? (
          <div className="pg-file-upload__selected">
            {previewUrl && <img className="pg-file-upload__preview" src={previewUrl} alt="" />}
            <span className="pg-file-upload__filename">{file.name}</span>
            <div className="pg-file-upload__actions">
              <label className="pg-form-button pg-form-button--secondary" htmlFor={inputId}>
                {replaceLabel}
              </label>
              <button className="pg-form-button pg-form-button--secondary" type="button" disabled={disabled} onClick={removeFile}>
                {removeLabel}
              </button>
            </div>
          </div>
        ) : (
          <div className="pg-file-upload__empty">
            <Upload size={20} aria-hidden="true" />
            <span>{dropPrompt}</span>
            <label className="pg-form-button" htmlFor={inputId}>{browseLabel}</label>
          </div>
        )}
      </div>
      <div className="pg-form-helper" id={helperId}>
        {helperText && <span>{helperText}</span>}
        <span>{acceptedTypesLabel}</span>
        <span>{maxSizeLabel}</span>
      </div>
      {visibleError && <p className="pg-form-error" id={errorId} role="alert">{visibleError}</p>}
    </div>
  )
}
