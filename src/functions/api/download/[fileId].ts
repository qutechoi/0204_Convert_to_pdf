import { Env } from '../../../types'
import { errorResponse, handleOptions, logError, getCorsHeaders } from '../../../utils/response'
import { isValidUUID } from '../../../utils/validation'

export async function onRequestOptions() {
  return handleOptions()
}

export async function onRequestGet(context: { 
  request: Request; 
  env: Env; 
  params: { fileId: string } 
}) {
  try {
    const fileId = context.params.fileId

    if (!fileId || !isValidUUID(fileId)) {
      return errorResponse('유효하지 않은 fileId입니다.', 400)
    }

    // PDF 파일 찾기
    const timestamp = new Date().toISOString().split('T')[0]
    const listResponse = await context.env.DOCUMENT_BUCKET.list({
      prefix: timestamp + '/'
    })
    
    // PDF 파일 찾기 (fileId로 검색하고 .pdf로 끝나는 파일)
    const pdfFile = listResponse.objects.find(obj => 
      obj.key.includes(fileId) && obj.key.endsWith('.pdf')
    )
    
    if (!pdfFile) {
      return errorResponse('PDF 파일을 찾을 수 없습니다.', 404)
    }

    // R2에서 PDF 파일 가져오기
    const pdfObject = await context.env.DOCUMENT_BUCKET.get(pdfFile.key)

    if (!pdfObject) {
      return errorResponse('PDF 파일을 불러올 수 없습니다.', 500)
    }

    // 원본 파일 이름 추출
    const metadata = pdfObject.customMetadata
    const originalName = metadata?.originalName || 'document'
    const pdfName = originalName.replace(/\.[^/.]+$/, '') + '.pdf'

    // 파일 다운로드 응답
    return new Response(pdfObject.body, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(pdfName)}"`,
        'Content-Length': pdfObject.size.toString(),
        'Cache-Control': 'no-cache',
        ...getCorsHeaders()
      }
    })

  } catch (error) {
    logError('Download', error)
    return errorResponse('파일 다운로드에 실패했습니다.', 500)
  }
}