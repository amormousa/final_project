import { describe, expect, it } from 'vitest'
import { getUploadFileError } from '../fileUploadValidation'

const file = (name: string, type: string, size: number) => ({ name, type, size })

describe('getUploadFileError', () => {
  it('accepts a matching MIME type and wildcard', () => {
    expect(getUploadFileError(file('farm.png', 'image/png', 1024), 'image/*', 2048)).toBeNull()
  })

  it('accepts a matching extension when the browser has no MIME type', () => {
    expect(getUploadFileError(file('license.pdf', '', 1024), '.pdf', 2048)).toBeNull()
  })

  it('rejects a file with an unsupported type', () => {
    expect(getUploadFileError(file('notes.txt', 'text/plain', 1024), 'image/*,.pdf', 2048))
      .toBe('invalid-type')
  })

  it('rejects a file larger than the configured maximum', () => {
    expect(getUploadFileError(file('farm.png', 'image/png', 2049), 'image/*', 2048))
      .toBe('file-too-large')
  })
})
