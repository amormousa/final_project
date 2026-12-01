export type UploadFileError = 'invalid-type' | 'file-too-large'

export function getUploadFileError(
  file: Pick<File, 'name' | 'type' | 'size'>,
  accept: string,
  maxSizeBytes: number,
): UploadFileError | null {
  const acceptedTypes = accept
    .split(',')
    .map((type) => type.trim().toLowerCase())
    .filter(Boolean)

  const accepted = acceptedTypes.length === 0 || acceptedTypes.some((type) => {
    if (type.startsWith('.')) return file.name.toLowerCase().endsWith(type)
    if (type.endsWith('/*')) return file.type.toLowerCase().startsWith(type.slice(0, -1))
    return file.type.toLowerCase() === type
  })

  if (!accepted) return 'invalid-type'
  if (file.size > maxSizeBytes) return 'file-too-large'
  return null
}
