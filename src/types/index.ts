export interface Env {
  DOCUMENT_BUCKET: R2Bucket
  GOOGLE_API_KEY: string
  ENVIRONMENT: string
}

export interface UploadResponse {
  fileId: string
  fileName: string
  mimeType: string
}

export interface ConvertRequest {
  fileId: string
  fileName: string
}

export interface ConvertResponse {
  success: boolean
  pdfKey?: string
  error?: string
}

export interface FileInfo {
  name: string
  type: string
  size: number
  uploadedAt: string
  pdfKey?: string
}