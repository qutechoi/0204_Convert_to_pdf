/**
 * API Response Utilities
 * 공통 응답 포맷 및 CORS 헤더 처리
 */

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

/**
 * CORS 헤더 생성
 */
export function getCorsHeaders(origin?: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  }
}

/**
 * 성공 응답 생성
 */
export function successResponse<T>(
  data: T,
  status: number = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify({
    success: true,
    data
  } as ApiResponse<T>), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...getCorsHeaders(),
      ...headers
    }
  })
}

/**
 * 에러 응답 생성
 */
export function errorResponse(
  error: string,
  status: number = 500,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify({
    success: false,
    error
  } as ApiResponse), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...getCorsHeaders(),
      ...headers
    }
  })
}

/**
 * OPTIONS 요청 처리 (CORS preflight)
 */
export function handleOptions(): Response {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders()
  })
}

/**
 * 에러 로깅 유틸리티
 */
export function logError(context: string, error: unknown): void {
  console.error(`[${context}]`, {
    message: error instanceof Error ? error.message : 'Unknown error',
    stack: error instanceof Error ? error.stack : undefined,
    timestamp: new Date().toISOString()
  })
}
