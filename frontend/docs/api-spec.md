# API 명세 v0 (공통 앞부분: /api/v1)

[인증]
- POST /auth/login : 로그인 (인증 No)
- GET /users/me : 내 정보 조회

[작품]
- GET /artworks : 작품 목록·검색
- POST /artworks : 작품 등록
- GET /artworks/{artworkId} : 작품 상세
- GET /artworks/{artworkId}/history : 작품 이력 타임라인

[파일]
- POST /files : 파일 업로드

[컨디션 리포트]
- POST /artworks/{artworkId}/condition-reports : 컨디션 리포트 생성
- GET /condition-reports/{reportId} : 컨디션 리포트 상세
- POST /condition-reports/{reportId}/screening : AI 스크리닝 요청
- PATCH /condition-reports/{reportId} : 컨디션 리포트 수정 (검토)
- POST /condition-reports/{reportId}/confirm : 컨디션 리포트 확정
- POST /condition-reports/{reportId}/comparison : 대여 전·후 비교

[정밀조사·보존처리]
- POST /artworks/{artworkId}/investigations : 정밀조사 등록
- POST /artworks/{artworkId}/treatments : 보존처리 등록

[대여]
- POST /artworks/{artworkId}/loans : 대여 등록
- GET /loans/{loanId} : 대여 상세
- POST /loans/{loanId}/condition-draft : 대여 조건 AI 초안 생성
- POST /loans/{loanId}/confirm : 대여 조건 확정

[검증] (인증 No)
- POST /verifications : 기록 검증 (체인 대조)
- GET /artworks/{artworkId}/verification : 작품 이력 연속성 검증

[권한]
- POST /institutions/{institutionId}/permissions : 작성 권한 부여
- DELETE /institutions/{institutionId}/permissions/{userId} : 작성 권한 회수

참고: 요청/응답 형식, 인증 방식(JWT 예상), 이미지 URL 방식은 아직 미정이라 백엔드 팀원에게 확인 중이야.
