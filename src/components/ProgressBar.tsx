import React from 'react'

interface ProgressBarProps {
  progress: number
  status: 'uploading' | 'converting' | 'downloading' | 'completed'
  fileName?: string
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, status, fileName }) => {
  const getStatusText = () => {
    switch (status) {
      case 'uploading':
        return `${fileName || '파일'} 업로드 중...`
      case 'converting':
        return '문서를 PDF로 변환 중...'
      case 'downloading':
        return 'PDF 생성 완료! 다운로드 중...'
      case 'completed':
        return '✅ 변환 완료!'
      default:
        return ''
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'uploading':
        return 'bg-blue-500'
      case 'converting':
        return 'bg-yellow-500'
      case 'downloading':
        return 'bg-green-500'
      case 'completed':
        return 'bg-green-600'
      default:
        return 'bg-blue-500'
    }
  }

  return (
    <div className="mt-8 bg-white rounded-xl shadow-xl p-6">
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">진행 상황</span>
          <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full ${getStatusColor()} transition-all duration-500 ease-out rounded-full`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      
      <div className="text-center">
        <p className="text-gray-700 font-medium">{getStatusText()}</p>
        {status === 'completed' && (
          <p className="text-sm text-gray-500 mt-2">3초 후 초기화됩니다...</p>
        )}
      </div>
    </div>
  )
}

export default ProgressBar