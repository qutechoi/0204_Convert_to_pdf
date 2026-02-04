import React from 'react'

const SupportedFormats: React.FC = () => {
  const formats = [
    { icon: '📝', name: 'Word', extensions: '.doc, .docx' },
    { icon: '📊', name: 'Excel', extensions: '.xls, .xlsx' },
    { icon: '📈', name: 'PowerPoint', extensions: '.ppt, .pptx' },
    { icon: '🖼️', name: '이미지', extensions: '.jpg, .png, .gif, .bmp' }
  ]

  return (
    <div className="mt-8 bg-white rounded-xl shadow-xl p-6">
      <h4 className="text-xl font-bold text-gray-800 mb-6">지원하는 파일 형식</h4>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {formats.map((format) => (
          <div key={format.name} className="bg-gray-50 rounded-lg p-4 text-center hover:bg-gray-100 transition-colors">
            <div className="text-3xl mb-2">{format.icon}</div>
            <h5 className="font-semibold text-gray-800">{format.name}</h5>
            <p className="text-sm text-gray-600 mt-1">{format.extensions}</p>
          </div>
        ))}
      </div>
      
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center">
          <svg className="w-5 h-5 text-yellow-600 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="text-yellow-800 font-medium">주의사항</p>
            <p className="text-yellow-700 text-sm mt-1">
              HWP 파일은 현재 지원되지 않으며, 향후 추가될 예정입니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SupportedFormats