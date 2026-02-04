import React, { useState } from 'react'
import FileUpload from './components/FileUpload'
import ProgressBar from './components/ProgressBar'
import ErrorMessage from './components/ErrorMessage'
import SupportedFormats from './components/SupportedFormats'

interface UploadState {
  progress: number
  status: 'idle' | 'uploading' | 'converting' | 'downloading' | 'completed'
  fileId?: string
  fileName?: string
}

function App() {
  const [uploadState, setUploadState] = useState<UploadState>({
    progress: 0,
    status: 'idle'
  })
  const [error, setError] = useState<string>('')

  const handleFileSelect = async (files: FileList) => {
    if (files.length === 0) return

    const file = files[0]
    
    // 파일 크기 체크 (25MB)
    if (file.size > 25 * 1024 * 1024) {
      setError('파일 크기는 25MB를 초과할 수 없습니다.')
      return
    }

    // 지원하는 파일 형식 체크
    const supportedTypes = [
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/bmp'
    ]

    if (!supportedTypes.includes(file.type) && !file.name.match(/\.(doc|docx|xls|xlsx|ppt|pptx|jpg|jpeg|png|gif|bmp)$/i)) {
      setError('지원하지 않는 파일 형식입니다.')
      return
    }

    setError('')
    setUploadState({ progress: 0, status: 'uploading', fileName: file.name })

    try {
      // 1. 파일 업로드
      const uploadFormData = new FormData()
      uploadFormData.append('file', file)

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData
      })

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json()
        throw new Error(errorData.error || '파일 업로드에 실패했습니다.')
      }

      const uploadData = await uploadResponse.json()
      const { fileId } = uploadData.success ? uploadData.data : uploadData
      setUploadState(prev => ({ ...prev, progress: 33, status: 'converting', fileId }))

      // 2. 문서 변환 요청
      const convertResponse = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId, fileName: file.name })
      })

      if (!convertResponse.ok) {
        const errorData = await convertResponse.json()
        throw new Error(errorData.error || '문서 변환에 실패했습니다.')
      }

      const convertData = await convertResponse.json()
      if (convertData.success && !convertData.data?.success) {
        throw new Error(convertData.data?.error || '문서 변환에 실패했습니다.')
      }

      setUploadState(prev => ({ ...prev, progress: 66, status: 'downloading' }))

      // 3. PDF 다운로드
      const downloadResponse = await fetch(`/api/download/${fileId}`)
      if (!downloadResponse.ok) {
        const errorText = await downloadResponse.text()
        let errorMessage = 'PDF 다운로드에 실패했습니다.'
        try {
          const errorData = JSON.parse(errorText)
          errorMessage = errorData.error || errorMessage
        } catch {
          // JSON이 아닌 경우 기본 메시지 사용
        }
        throw new Error(errorMessage)
      }

      const blob = await downloadResponse.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${file.name.replace(/\.[^/.]+$/, '')}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      setUploadState(prev => ({ ...prev, progress: 100, status: 'completed' }))

      // 3초 후 상태 초기화
      setTimeout(() => {
        setUploadState({ progress: 0, status: 'idle' })
      }, 3000)

    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.')
      setUploadState({ progress: 0, status: 'idle' })
    }
  }

  const isProcessing = uploadState.status !== 'idle'

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow-lg">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold text-center bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            📄 문서 PDF 변환기
          </h1>
          <p className="text-center text-gray-600 mt-2">
            Word, Excel, PowerPoint, 이미지 파일을 PDF로 변환하세요
          </p>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          {error && <ErrorMessage message={error} onClose={() => setError('')} />}
          
          <FileUpload 
            onFileSelect={handleFileSelect}
            disabled={isProcessing}
            className={isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
          />

          {isProcessing && (
            <ProgressBar
              progress={uploadState.progress}
              status={uploadState.status}
              fileName={uploadState.fileName}
            />
          )}

          <SupportedFormats />
        </div>
      </main>

      <footer className="bg-white shadow-lg mt-12">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <p className="text-center text-gray-500 text-sm">
            ⚠️ HWP 파일은 현재 지원되지 않습니다 | 최대 파일 크기: 25MB
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App