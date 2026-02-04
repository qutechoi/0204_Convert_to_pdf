import React, { useCallback, useState } from 'react'

interface FileUploadProps {
  onFileSelect: (files: FileList) => void
  disabled?: boolean
  className?: string
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled = false, className = '' }) => {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) {
      setIsDragOver(true)
    }
  }, [disabled])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    
    if (disabled || !e.dataTransfer.files) return
    
    onFileSelect(e.dataTransfer.files)
  }, [disabled, onFileSelect])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return
    onFileSelect(e.target.files)
  }, [onFileSelect])

  const handleClick = useCallback(() => {
    if (disabled) return
    document.getElementById('file-input')?.click()
  }, [disabled])

  return (
    <div
      className={`
        bg-white rounded-xl shadow-xl p-12 border-4 border-dashed transition-all duration-300 cursor-pointer
        ${isDragOver 
          ? 'border-purple-500 bg-purple-50 transform scale-105' 
          : 'border-gray-300 hover:border-purple-400'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-2xl'}
        ${className}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        id="file-input"
        type="file"
        className="hidden"
        accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.bmp"
        multiple={false}
        onChange={handleFileChange}
        disabled={disabled}
      />
      
      <div className="text-center">
        <div className="mb-6">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
        </div>
        
        <div className="space-y-2">
          <h3 className="text-2xl font-semibold text-gray-800">
            {disabled ? '처리 중...' : '파일을 드래그하거나 클릭하여 업로드하세요'}
          </h3>
          <p className="text-gray-500">
            최대 파일 크기: 25MB
          </p>
        </div>
        
        {!disabled && (
          <button className="mt-6 px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-indigo-700 transform hover:-translate-y-1 transition-all duration-200 shadow-lg">
            파일 선택
          </button>
        )}
      </div>
    </div>
  )
}

export default FileUpload