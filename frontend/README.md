# 온결 프론트엔드

React + TypeScript + Vite로 만든 온결 웹 화면입니다.

## 실행 방법

Node.js `22.24.0` / npm `10.9.9` 기준입니다. (레포 루트의 `.nvmrc`)

```sh
cd frontend
npm install   # 처음 한 번, 또는 package.json이 바뀌었을 때
npm run dev   # 개발 서버 실행 → http://localhost:5173
```

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 (저장하면 화면이 바로 바뀜) |
| `npm run build` | 타입 검사 후 배포용 파일 생성 (`dist/`) |
| `npm run lint` | 코드 검사 |

## 폴더 구조

| 위치 | 내용 |
| --- | --- |
| `src/router.tsx` | 주소(URL)와 화면 연결 |
| `src/components/layout/` | 공통 레이아웃 (상단 메뉴) |
| `src/pages/` | 화면 (작품 관리, 대여 이관, 기록 작성, 검증) |
| `src/api/` | API 함수. 지금은 mock 데이터 사용 (`client.ts`의 `USE_MOCK`) |
| `src/api/mock/` | 가짜 작품·이력 데이터 (모두 지어낸 값) |
| `src/types/` | 데이터 모양(타입). 응답 형식 확정 전이라 가정한 부분이 있음 |
| `src/styles/tokens.css` | 색·폰트·간격 디자인 토큰. Tailwind 클래스로 연결됨 (디자인 확정 시 여기만 수정) |
| `public/mock-images/` | 비율이 다른 자리 표시용 이미지 |
| `docs/api-spec.md` | API 명세 v0 (경로 목록) |
