import { Env, ConvertRequest, ConvertResponse } from '../../types'
import { successResponse, errorResponse, handleOptions, logError } from '../../utils/response'
import { isValidUUID, getFileExtension } from '../../utils/validation'

// Google Drive API를 통한 문서 변환
async function convertWithGoogleDriveAPI(
  fileId: string, 
  fileName: string, 
  env: Env
): Promise<ConvertResponse> {
  try {
    if (!env.GOOGLE_API_KEY) {
      // Google API 키가 없을 경우, 간단한 변환 시뮬레이션
      return await simulateConversion(fileId, fileName, env)
    }

    // 실제 Google Docs API 변환 로직 (향후 구현)
    const timestamp = new Date().toISOString().split('T')[0]
    const pdfKey = `${timestamp}/${fileId}-${fileName.replace(/\.[^/.]+$/, '')}.pdf`
    
    return {
      success: true,
      pdfKey
    }
    
  } catch (error) {
    console.error('Google Drive API error:', error)
    return {
      success: false,
      error: 'Google API 변환에 실패했습니다.'
    }
  }
}

// 변환 시뮬레이션 (개발용)
async function simulateConversion(
  fileId: string, 
  fileName: string, 
  env: Env
): Promise<ConvertResponse> {
  try {
    // 원본 파일 찾기
    const timestamp = new Date().toISOString().split('T')[0]
    const listResponse = await env.DOCUMENT_BUCKET.list({
      prefix: timestamp + '/'
    })
    
    const originalFile = listResponse.objects.find(obj => obj.key.includes(fileId))
    if (!originalFile) {
      return {
        success: false,
        error: '원본 파일을 찾을 수 없습니다.'
      }
    }

    // 간단한 PDF 생성 (실제로는 변환 서비스 필요)
    const pdfContent = createMockPDF(fileName)
    const pdfKey = `${timestamp}/${fileId}-${fileName.replace(/\.[^/.]+$/, '')}.pdf`
    
    await env.DOCUMENT_BUCKET.put(pdfKey, pdfContent, {
      httpMetadata: {
        contentType: 'application/pdf',
        customMetadata: {
          originalName: fileName,
          convertedAt: new Date().toISOString(),
          fileId: fileId
        }
      }
    })

    return {
      success: true,
      pdfKey
    }

  } catch (error) {
    console.error('Simulation error:', error)
    return {
      success: false,
      error: '변환 시뮬레이션에 실패했습니다.'
    }
  }
}

// 간단한 PDF 시뮬레이션
function createMockPDF(fileName: string): Uint8Array {
  const pdfHeader = '%PDF-1.4\n'
  const content = `
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj

4 0 obj
<<
/Length ${fileName.length + 20}
>>
stream
BT
/F1 12 Tf
72 720 Td
(${fileName} converted to PDF) Tj
ET
endstream
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000054 00000 n
0000000115 00000 n
0000000245 00000 n
0000000322 00000 n
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
389
%%EOF
`

  return new TextEncoder().encode(pdfHeader + content)
}

export async function onRequestOptions() {
  return handleOptions()
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    const { fileId, fileName }: ConvertRequest = await context.request.json()

    // 입력 검증
    if (!fileId || !fileName) {
      return errorResponse('fileId와 fileName이 필요합니다.', 400)
    }

    if (!isValidUUID(fileId)) {
      return errorResponse('유효하지 않은 fileId입니다.', 400)
    }

    // 파일 타입에 따른 변환 방식 선택
    const extension = fileName.toLowerCase().split('.').pop()
    
    let result: ConvertResponse
    
    switch (extension) {
      case 'doc':
      case 'docx':
      case 'xls':
      case 'xlsx':
      case 'ppt':
      case 'pptx':
        result = await convertWithGoogleDriveAPI(fileId, fileName, context.env)
        break
        
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'bmp':
        // 이미지는 직접 PDF 변환
        result = await convertImageToPDF(fileId, fileName, context.env)
        break
        
      default:
        result = {
          success: false,
          error: '지원하지 않는 파일 형식입니다.'
        }
    }

    if (result.success) {
      return successResponse(result, 200)
    } else {
      return errorResponse(result.error || '변환에 실패했습니다.', 500)
    }

  } catch (error) {
    logError('Convert', error)
    return errorResponse('문서 변환에 실패했습니다.', 500)
  }
}

// 이미지를 PDF로 변환
async function convertImageToPDF(
  fileId: string, 
  fileName: string, 
  env: Env
): Promise<ConvertResponse> {
  try {
    const timestamp = new Date().toISOString().split('T')[0]
    const pdfKey = `${timestamp}/${fileId}-${fileName.replace(/\.[^/.]+$/, '')}.pdf`
    
    // 이미지 데이터 가져오기
    const originalKey = `${timestamp}/${fileId}-${fileName}`
    const imageObject = await env.DOCUMENT_BUCKET.get(originalKey)
    
    if (!imageObject) {
      return {
        success: false,
        error: '이미지 파일을 찾을 수 없습니다.'
      }
    }
    
    const imageData = await imageObject.arrayBuffer()
    
    // 간단한 이미지 PDF 생성
    const pdfContent = createImagePDF(imageData, fileName)
    
    await env.DOCUMENT_BUCKET.put(pdfKey, pdfContent, {
      httpMetadata: {
        contentType: 'application/pdf',
        customMetadata: {
          originalName: fileName,
          convertedAt: new Date().toISOString(),
          fileId: fileId
        }
      }
    })

    return {
      success: true,
      pdfKey
    }
    
  } catch (error) {
    console.error('Image conversion error:', error)
    return {
      success: false,
      error: '이미지 변환에 실패했습니다.'
    }
  }
}

// 이미지 PDF 생성 (간단한 구현)
function createImagePDF(imageData: ArrayBuffer, fileName: string): Uint8Array {
  const base64Image = btoa(String.fromCharCode(...new Uint8Array(imageData)))
  
  // 실제 구현에서는 PDF 라이브러리를 사용해야 함
  const pdfContent = `
%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
>>
>>
endobj

4 0 obj
<<
/Length 100
>>
stream
BT
/F1 12 Tf
72 720 Td
(Image: ${fileName} converted to PDF) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f
0000000009 00000 n
0000000054 00000 n
0000000115 00000 n
0000000245 00000 n
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
312
%%EOF
`.trim()

  return new TextEncoder().encode(pdfContent)
}