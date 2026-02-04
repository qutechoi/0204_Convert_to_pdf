# 개발 가이드

## 프로젝트 구조

```
├── src/
│   ├── components/          # React 컴포넌트
│   │   ├── FileUpload.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── ErrorMessage.tsx
│   │   └── SupportedFormats.tsx
│   ├── functions/api/       # Cloudflare Functions API
│   │   ├── upload.ts        # 파일 업로드
│   │   ├── convert.ts       # PDF 변환
│   │   ├── download/[fileId].ts  # PDF 다운로드
│   │   └── status.ts        # 헬스 체크
│   ├── utils/               # 유틸리티 함수
│   │   ├── response.ts      # API 응답 헬퍼
│   │   └── validation.ts    # 파일 검증
│   ├── types/               # TypeScript 타입
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
│   └── index.html
├── .env.example             # 환경 변수 템플릿
├── .gitignore
├── wrangler.toml            # Cloudflare 설정
├── vite.config.ts
└── package.json
```

## 로컬 개발 환경 설정

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
```bash
# .env 파일 생성
cp .env.example .env

# Google API 키 설정 (선택사항)
# .env 파일에서 GOOGLE_API_KEY 설정
```

### 3. R2 버킷 생성 (로컬 테스트용)
```bash
# Cloudflare 계정 로그인
wrangler login

# R2 버킷 생성
wrangler r2 bucket create document-storage
```

### 4. 개발 서버 실행
```bash
# 프론트엔드 + 백엔드 동시 실행
npm run dev

# 브라우저에서 http://localhost:8788 접속
```

## API 엔드포인트

### 1. 파일 업로드
**POST** `/api/upload`

**Request:**
```
Content-Type: multipart/form-data
Body: file (File)
```

**Response:**
```json
{
  "success": true,
  "data": {
    "fileId": "uuid",
    "fileName": "example.docx",
    "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  }
}
```

### 2. 문서 변환
**POST** `/api/convert`

**Request:**
```json
{
  "fileId": "uuid",
  "fileName": "example.docx"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "pdfKey": "2024-01-01/uuid-example.pdf"
  }
}
```

### 3. PDF 다운로드
**GET** `/api/download/{fileId}`

**Response:** Binary PDF file

### 4. 상태 확인
**GET** `/api/status`

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "Document to PDF Converter",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "environment": "development",
    "storage": {
      "totalFiles": 10,
      "totalSize": 1048576,
      "fileTypes": { "pdf": 5, "docx": 3 }
    }
  }
}
```

**GET** `/api/status?status=health`

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "environment": "development"
  }
}
```

## 보안 기능

### 1. 파일 검증
- **파일 크기**: 최대 25MB
- **파일 타입**: MIME 타입 + 확장자 검증
- **파일명**: Path Traversal 방지
- **UUID**: fileId 형식 검증

### 2. CORS 설정
모든 API 엔드포인트에 CORS 헤더 적용:
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type, Authorization`

### 3. 에러 처리
표준화된 에러 응답:
```json
{
  "success": false,
  "error": "에러 메시지"
}
```

## 빌드 및 배포

### 개발 빌드
```bash
npm run build
```

### 배포
```bash
# Cloudflare Pages에 배포
npm run deploy

# 또는 수동 배포
npm run build
wrangler pages deploy public
```

### 환경별 설정

**Development:**
- `wrangler pages dev` 사용
- 로컬 R2 에뮬레이션

**Production:**
- Cloudflare Pages 자동 배포
- 실제 R2 버킷 사용
- 환경 변수는 Cloudflare Dashboard에서 설정

## 디버깅

### 로그 확인
```bash
# Cloudflare Pages 로그
wrangler pages deployment tail

# 로컬 개발 로그
# 콘솔에 자동으로 출력됨
```

### 일반적인 문제

1. **R2 버킷 연결 실패**
   - `wrangler.toml`에서 버킷 이름 확인
   - Cloudflare Dashboard에서 바인딩 확인

2. **CORS 에러**
   - OPTIONS 핸들러 확인
   - CORS 헤더 설정 확인

3. **파일 업로드 실패**
   - 파일 크기 확인 (25MB 이하)
   - 지원하는 파일 형식 확인
   - 네트워크 타임아웃 설정 확인

## 테스트

### 수동 테스트
```bash
# 파일 업로드 테스트
curl -X POST http://localhost:8788/api/upload \
  -F "file=@test.docx"

# 헬스 체크
curl http://localhost:8788/api/status?status=health
```

## 향후 개선 사항

- [ ] 실제 PDF 변환 라이브러리 통합
- [ ] HWP 파일 지원
- [ ] 배치 변환 기능
- [ ] 사용자 인증 추가
- [ ] 변환 히스토리 관리
- [ ] 파일 자동 삭제 (TTL)
- [ ] 단위 테스트 추가
- [ ] E2E 테스트 추가
