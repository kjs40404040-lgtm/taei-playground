# 태이놀이터탐색기 (Taei Playground Explorer)

1-5세 영유아 가정을 위한 위치 기반 맞춤형 놀이 공간 추천 서비스입니다.

## 주요 기능

✨ **스마트 검색** - Gemini AI 기반 맞춤형 장소 추천  
📍 **위치 기반** - GPS를 활용한 내 주변 장소 찾기  
🗺️ **전국 지원** - 17개 광역시도 226+ 시군구 지원  
💾 **저장 기능** - 마음에 드는 장소를 저장하고 관리  
🕐 **검색 히스토리** - 최근 검색 10개 자동 저장  
👶 **연령별 필터** - 1-5세 아이 연령에 맞는 추천  

## 빠른 시작

### 1. 의존성 설치

```bash
npm install
```

### 2. API 키 설정

`.env.local` 파일을 생성하고 Gemini API 키를 입력하세요:

```
API_KEY=여기에_구글_AI_스튜디오에서_발급받은_API_키_입력
```

**API 키 발급 방법:**
1. https://ai.google.dev 방문
2. 로그인 후 "Get API key" 클릭
3. "Create API key" 선택
4. 생성된 키를 복사하여 `.env.local`에 붙여넣기

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

## 프로젝트 구조

```
taei-playground-explorer/
├── components/          # React 컴포넌트
│   ├── Layout.tsx      # 메인 레이아웃 + 네비게이션
│   ├── PlaceCard.tsx   # 장소 정보 카드
│   ├── SavedView.tsx   # 저장된 항목 뷰
│   ├── SearchHistory.tsx # 검색 기록
│   ├── AgeSelector.tsx # 연령 선택기
│   └── RegionSelector.tsx # 지역 선택기
├── services/           # 비즈니스 로직
│   ├── geminiService.ts    # Gemini AI 통신
│   └── storageService.ts   # 로컬 스토리지 관리
├── App.tsx            # 메인 앱
├── types.ts           # TypeScript 타입 정의
└── .env.local         # 환경 변수 (생성 필요)
```

## 기술 스택

- **React 19** - UI 프레임워크
- **TypeScript 5** - 타입 안전성
- **Vite 6** - 빌드 도구
- **Tailwind CSS** - 스타일링
- **Gemini AI** - 추천 엔진
- **Local Storage** - 데이터 저장

## 사용 방법

1. **지역 선택**: 원하는 광역시도와 시군구 선택
2. **연령 선택**: 아이의 연령대 선택 (복수 선택 가능)
3. **검색**: "키즈카페", "놀이터" 등 검색어 입력
4. **결과 확인**: AI가 추천하는 장소와 정보 확인
5. **저장**: 마음에 드는 장소는 북마크 버튼으로 저장

## 배포

```bash
npm run build    # 프로덕션 빌드
npm run preview  # 빌드 결과 미리보기
```

---

Made with ❤️ for parents and children
