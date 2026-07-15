# EAR TOON Frontend

환경과 이야기를 웹툰으로 전달하고, 각 컷에 맞춘 오디오를 함께 감상할 수 있는 **EAR TOON**의 프론트엔드입니다.

홈과 작품 상세 페이지에서 콘텐츠를 탐색할 수 있으며, 세로형 웹툰 뷰어에서는 현재 화면에 보이는 컷을 인식해 해당 컷의 오디오를 자동으로 재생합니다. 백엔드 API가 연결되지 않은 환경에서도 저장된 샘플 이미지와 오디오로 데모를 실행할 수 있습니다.

## 주요 기능

- 홈 화면의 추천·인기 웹툰 콘텐츠 제공
- 작품 정보와 전체 회차를 확인할 수 있는 상세 화면
- 모바일 감상에 최적화된 세로 스와이프 웹툰 뷰어
- 현재 노출된 컷을 감지해 컷별 오디오 자동 재생
- 오디오 재생 및 일시 정지 컨트롤
- 다음 컷 오디오 사전 로딩
- 백엔드 타임라인 API 연동 및 로컬 샘플 오디오 폴백
- 이미지 지연 로딩과 대체 텍스트 제공

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| UI | React 19, TypeScript |
| 빌드 도구 | Vite 8 |
| 스타일 | CSS |
| 코드 품질 | ESLint |
| 주요 Web API | Fetch API, Intersection Observer, HTML Audio |

## 시작하기

### 사전 준비

- Node.js
- npm
- API 연동 시 실행 중인 EARTH TOON 백엔드 서버

### 설치 및 실행

```bash
cd eartoon_fe
npm install
npm run dev
```

터미널에 표시되는 Vite 개발 서버 주소(기본값 `http://localhost:5173`)로 접속합니다.

## 환경 변수

프로젝트 루트의 `eartoon_fe` 폴더에 `.env` 파일을 생성합니다.

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_EPISODE_ID=ep_xxxx
```

| 변수 | 필수 여부 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | 선택 | `http://localhost:8000` | 백엔드 API의 기본 주소 |
| `VITE_EPISODE_ID` | 선택 | 빈 문자열 | 타임라인과 오디오를 불러올 에피소드 ID |

`VITE_EPISODE_ID`가 비어 있거나 API 요청에 실패하면 `public/webtoon/yumi`에 포함된 샘플 이미지와 오디오를 사용합니다. 환경 변수를 변경한 뒤에는 개발 서버를 다시 시작해야 합니다.

## 백엔드 연동

뷰어는 설정된 에피소드 ID를 사용해 다음 API를 호출합니다.

```http
GET /api/episodes/{episode_id}/timeline
GET /api/episodes/{episode_id}/audio/{filename}
```

타임라인 응답의 `cuts[].cut_index`를 화면의 컷 순서와 연결하고, `cuts[].mixed_audio` 파일을 재생합니다. 현재 구현은 컷 전체가 믹싱된 `mixed_audio`를 기준으로 동작합니다.

## 화면 흐름

```text
홈
 └─ 작품 상세
     └─ 웹툰 뷰어
         ├─ 컷 스크롤 감지
         ├─ 컷별 오디오 재생
         └─ 홈 / 작품 상세로 이동
```

현재 화면 전환은 별도의 라우팅 라이브러리 없이 `App.tsx`의 React 상태로 관리합니다.

## 프로젝트 구조

```text
eartoon_fe/
├─ public/
│  ├─ webtoon/yumi/       # 데모용 웹툰 이미지 및 오디오
│  ├─ favicon.svg
│  └─ icons.svg
├─ src/
│  ├─ assets/             # 화면 이미지 에셋
│  ├─ api.ts              # 환경 변수, 타임라인 및 오디오 API
│  ├─ App.tsx             # 화면 구성, 전환, 뷰어 재생 로직
│  ├─ App.css             # 컴포넌트 및 화면 스타일
│  ├─ index.css           # 전역 스타일
│  └─ main.tsx            # React 애플리케이션 진입점
├─ openapi/openapi.yaml   # API 명세
├─ package.json
└─ vite.config.ts
```

## npm 스크립트

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | TypeScript 검사 후 프로덕션 빌드 생성 |
| `npm run lint` | ESLint 정적 검사 실행 |
| `npm run preview` | 프로덕션 빌드 로컬 미리보기 |

## 프로덕션 빌드

```bash
npm run build
npm run preview
```

빌드 결과물은 `dist` 폴더에 생성됩니다.
