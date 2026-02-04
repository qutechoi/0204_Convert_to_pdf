import { Env } from '../../types'
import { successResponse, errorResponse, handleOptions, logError } from '../../utils/response'

export async function onRequestOptions() {
  return handleOptions()
}

export async function onRequestGet(context: { request: Request; env: Env }) {
  try {
    const url = new URL(context.request.url)
    const status = url.searchParams.get('status')

    if (status === 'health') {
      // 헬스 체크
      return successResponse({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        environment: context.env.ENVIRONMENT || 'unknown'
      })
    }

    // 기본 정보
    const stats = await getStorageStats(context.env)

    return successResponse({
      status: 'ok',
      service: 'Document to PDF Converter',
      timestamp: new Date().toISOString(),
      environment: context.env.ENVIRONMENT || 'unknown',
      storage: stats
    })

  } catch (error) {
    logError('Status', error)
    return errorResponse('서버 상태 확인에 실패했습니다.', 500)
  }
}

async function getStorageStats(env: Env) {
  try {
    const listResponse = await env.DOCUMENT_BUCKET.list({ maxKeys: 1000 })
    const objects = listResponse.objects
    
    const fileCount = objects.length
    const totalSize = objects.reduce((sum, obj) => sum + obj.size, 0)
    
    // 파일 타입별 통계
    const fileTypeStats: { [key: string]: number } = {}
    objects.forEach(obj => {
      const ext = obj.key.split('.').pop()?.toLowerCase()
      if (ext) {
        fileTypeStats[ext] = (fileTypeStats[ext] || 0) + 1
      }
    })

    return {
      totalFiles: fileCount,
      totalSize: totalSize,
      fileTypes: fileTypeStats
    }
  } catch (error) {
    console.error('Storage stats error:', error)
    return {
      totalFiles: 0,
      totalSize: 0,
      fileTypes: {},
      error: 'Failed to get storage stats'
    }
  }
}