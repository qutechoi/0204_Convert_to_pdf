# 문서 PDF 변환기

Cloudflare Pages를 이용한 문서 PDF 변환 웹 애플리케이션입니다. Word, Excel, PowerPoint, 이미지 파일을 PDF로 변환할 수 있습니다.

## 기능

- 📄 문서 파일 PDF 변환 (Word, Excel, PowerPoint)
- 🖼️ 이미지 파일 PDF 변환 (JPEG, PNG, GIF, BMP)
- 📁 드래그 앤 드롭 파일 업로드
- 🚀 실시간 변환 진행 상황 표시
- 📥 자동 PDF 다운로드
- 🌐 Cloudflare Pages 서버리스 배포

## 기술 스택

- **프론트엔드**: React 18 + TypeScript + Tailwind CSS
- **백엔드**: Cloudflare Pages Functions
- **저장소**: Cloudflare R2
- **배포**: Cloudflare Pages

## 시작하기

### 사전 요구사항

1. Node.js 18+
2. Wrangler CLI (`npm install -g wrangler`)
3. Cloudflare 계정

### 설치

```bash
# 저장소 복제
git clone <repository-url>
cd doc-to-pdf-converter

# 의존성 설치
npm install

# R2 버킷 생성
wrangler r2 bucket create document-storage
```

### 환경 설정

1. `wrangler.toml` 파일에서 R2 버킷 설정 확인:
```toml
[[r2_buckets]]
binding = "DOCUMENT_BUCKET"
bucket_name = "document-storage"
```

2. Google API 키 설정 (선택사항):
```bash
# 환경 변수 설정
wrangler secret put GOOGLE_API_KEY
```

### 로컬 개발

```bash
# 개발 서버 시작
npm run dev

# 또는 wrangler 직접 사용
wrangler pages dev public --r2=DOCUMENT_BUCKET
```

애플리케이션은 `http://localhost:8788`에서 실행됩니다.

### 배포

```bash
# 빌드 및 배포
npm run deploy

# 또는 수동 빌드 후 배포
npm run build
wrangler pages deploy public
```

## API 엔드포인트

### 파일 업로드
```
POST /api/upload
Content-Type: multipart/form-data

Response:
{
  "fileId": "uuid",
  "fileName": "example.docx",
  "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
}
```

### 문서 변환
```
POST /api/convert
Content-Type: application/json

{
  "fileId": "uuid",
  "fileName": "example.docx"
}

Response:
{
  "success": true,
  "pdfKey": "2024-01-01/uuid-example.pdf"
}
```

### PDF 다운로드
```
GET /api/download/{fileId}

Response: Binary PDF file
```

### 상태 확인
```
GET /api/status

Response:
{
  "status": "ok",
  "service": "Document to PDF Converter",
  "storage": {
    "totalFiles": 10,
    "totalSize": 1048576,
    "fileTypes": { "pdf": 5, "docx": 3, "jpg": 2 }
  }
}
```

## 지원 파일 형식

### 문서
- Microsoft Word (.doc, .docx)
- Microsoft Excel (.xls, .xlsx)
- Microsoft PowerPoint (.ppt, .pptx)

### 이미지
- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- BMP (.bmp)

### 제한사항
- 최대 파일 크기: 25MB
- HWP 파일 현재 지원 안됨 (향후 추가 예정)

## 프로젝트 구조

```
├── src/
│   ├── components/          # React 컴포넌트
│   │   ├── FileUpload.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── ErrorMessage.tsx
│   │   └── SupportedFormats.tsx
│   ├── functions/api/       # Cloudflare Functions
│   │   ├── upload.ts
│   │   ├── convert.ts
│   │   ├── download/[fileId].ts
│   │   └── status.ts
│   ├── utils/              # 유틸리티
│   │   ├── response.ts     # API 응답 헬퍼
│   │   └── validation.ts   # 파일 검증
│   ├── types/              # TypeScript 타입
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
│   └── index.html
├── .env.example            # 환경 변수 템플릿
├── .gitignore
├── wrangler.toml
├── package.json
├── DEVELOPMENT.md          # 개발 가이드
├── CHANGELOG.md            # 변경 사항
└── README.md
```

## 보안 기능

### 파일 검증
- ✅ 파일 크기 검증 (최대 25MB)
- ✅ MIME 타입 + 확장자 이중 검증
- ✅ 파일명 안전성 검증 (Path Traversal 방지)
- ✅ UUID 형식 검증

### CORS 지원
- ✅ 모든 API 엔드포인트에 CORS 헤더 적용
- ✅ Preflight 요청 처리

### 에러 처리
- ✅ 표준화된 에러 응답 포맷
- ✅ 상세한 에러 로깅
- ✅ 사용자 친화적 에러 메시지

## 배포 시 참고사항

1. **R2 버킷 바인딩**: Cloudflare Dashboard에서 R2 버킷을 Pages 프로젝트에 바인딩해야 합니다.
2. **환경 변수**: `GOOGLE_API_KEY`를 Secrets에 추가하여 보안을 강화할 수 있습니다.
3. **도메인 설정**: 커스텀 도메인을 사용할 경우 Dashboard에서 설정합니다.

## 개발 가이드

자세한 개발 가이드는 [DEVELOPMENT.md](./DEVELOPMENT.md)를 참고하세요.

## 변경 사항

프로젝트 변경 이력은 [CHANGELOG.md](./CHANGELOG.md)를 참고하세요.

## 라이선스

MIT License

## 기여

버그 리포트나 기능 요청은 Issues를 통해 제출해 주세요.