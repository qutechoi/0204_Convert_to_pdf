/**
 * File Validation Utilities
 * 파일 검증 및 보안 체크
 */

export const SUPPORTED_MIME_TYPES = {
  // Documents
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-powerpoint': ['.ppt'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],

  // Images
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/bmp': ['.bmp']
} as const

export const MAX_FILE_SIZE = 25 * 1024 * 1024 // 25MB

/**
 * 파일 확장자 추출
 */
export function getFileExtension(filename: string): string {
  const parts = filename.toLowerCase().split('.')
  return parts.length > 1 ? `.${parts[parts.length - 1]}` : ''
}

/**
 * 파일 타입 검증
 */
export function isValidFileType(mimeType: string, filename: string): boolean {
  // MIME 타입 체크
  if (!Object.keys(SUPPORTED_MIME_TYPES).includes(mimeType)) {
    return false
  }

  // 확장자 체크
  const extension = getFileExtension(filename)
  const allowedExtensions = SUPPORTED_MIME_TYPES[mimeType as keyof typeof SUPPORTED_MIME_TYPES]

  return allowedExtensions.includes(extension as any)
}

/**
 * 파일 크기 검증
 */
export function isValidFileSize(size: number): boolean {
  return size > 0 && size <= MAX_FILE_SIZE
}

/**
 * 파일명 안전성 검증 (Path Traversal 방지)
 */
export function isSafeFilename(filename: string): boolean {
  // 경로 조작 문자 체크
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return false
  }

  // 특수 문자 체크 (기본적인 파일명만 허용)
  const safePattern = /^[a-zA-Z0-9가-힣._\s-]+$/
  return safePattern.test(filename)
}

/**
 * 전체 파일 검증
 */
export interface FileValidationResult {
  valid: boolean
  error?: string
}

export function validateFile(
  file: File | { name: string; type: string; size: number }
): FileValidationResult {
  // 파일명 안전성 체크
  if (!isSafeFilename(file.name)) {
    return {
      valid: false,
      error: '유효하지 않은 파일명입니다. 특수 문자나 경로를 포함할 수 없습니다.'
    }
  }

  // 파일 크기 체크
  if (!isValidFileSize(file.size)) {
    return {
      valid: false,
      error: `파일 크기는 0보다 크고 ${MAX_FILE_SIZE / 1024 / 1024}MB 이하여야 합니다.`
    }
  }

  // 파일 타입 체크
  if (!isValidFileType(file.type, file.name)) {
    return {
      valid: false,
      error: '지원하지 않는 파일 형식입니다.'
    }
  }

  return { valid: true }
}

/**
 * UUID 검증
 */
export function isValidUUID(uuid: string): boolean {
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  return uuidPattern.test(uuid)
}

/**
 * 파일 타입 카테고리 판별
 */
export function getFileCategory(mimeType: string): 'document' | 'image' | 'unknown' {
  if (mimeType.startsWith('image/')) {
    return 'image'
  }

  if (mimeType.includes('word') ||
      mimeType.includes('excel') ||
      mimeType.includes('powerpoint') ||
      mimeType.includes('document') ||
      mimeType.includes('spreadsheet') ||
      mimeType.includes('presentation')) {
    return 'document'
  }

  return 'unknown'
}
