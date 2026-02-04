import { Env, UploadResponse } from '../../types'
import { successResponse, errorResponse, handleOptions, logError } from '../../utils/response'
import { validateFile, isValidFileSize } from '../../utils/validation'

export async function onRequestOptions() {
  return handleOptions()
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    const formData = await context.request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return errorResponse('파일이 필요합니다.', 400)
    }

    // 파일 검증
    const validation = validateFile(file)
    if (!validation.valid) {
      return errorResponse(validation.error || '유효하지 않은 파일입니다.', 400)
    }

    // 고유 파일 ID 생성
    const fileId = crypto.randomUUID()
    const timestamp = new Date().toISOString().split('T')[0]
    const fileName = `${timestamp}/${fileId}-${file.name}`

    // R2에 파일 업로드
    await context.env.DOCUMENT_BUCKET.put(fileName, file.stream(), {
      httpMetadata: {
        contentType: file.type
      },
      customMetadata: {
        originalName: file.name,
        uploadedAt: new Date().toISOString(),
        fileId: fileId,
        size: file.size.toString()
      }
    })

    const response: UploadResponse = {
      fileId: fileId,
      fileName: file.name,
      mimeType: file.type
    }

    return successResponse(response, 200)

  } catch (error) {
    logError('Upload', error)
    return errorResponse('파일 업로드에 실패했습니다.', 500)
  }
}