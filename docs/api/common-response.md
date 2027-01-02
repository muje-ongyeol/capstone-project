# 공통 응답 형식

모든 백엔드 API는 성공과 실패 모두 아래 형식으로 응답합니다. (`/actuator`, `/v3/api-docs` 제외)

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `success` | boolean | 성공 여부 |
| `data` | object \| array \| 단일 값 \| null | 성공 시 결과. 실패하면 `null` |
| `error` | object \| null | 실패 시 오류 정보. 성공하면 `null` |

## 성공

```json
{
  "success": true,
  "data": { "name": "산수도" },
  "error": null
}
```

## 실패

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "INVALID_INPUT",
    "message": "입력값이 올바르지 않습니다.",
    "fieldErrors": [
      { "field": "name", "message": "공백일 수 없습니다" }
    ]
  }
}
```

- 화면 분기는 `message`가 아니라 `code`로 합니다. `message` 문구는 바뀔 수 있습니다.
- `fieldErrors`에는 검증에 실패한 입력 항목이 들어갑니다. 해당 항목이 없으면 빈 배열입니다.

## 오류 코드

| code | HTTP 상태 | 의미 |
| --- | --- | --- |
| `INVALID_INPUT` | 400 (그 외 4xx 포함) | 잘못된 입력값 |
| `UNAUTHORIZED` | 401 | 로그인 필요 |
| `FORBIDDEN` | 403 | 접근 권한 없음 |
| `RESOURCE_NOT_FOUND` | 404 | 없는 API 경로 |
| `ARTWORK_NOT_FOUND` | 404 | 작품을 찾을 수 없음 |
| `METHOD_NOT_ALLOWED` | 405 | 지원하지 않는 HTTP 메서드 |
| `DUPLICATE_RECORD` | 409 | 중복 기록 |
| `PREVIOUS_HASH_MISMATCH` | 409 | 직전 기록 해시 불일치 |
| `INTERNAL_SERVER_ERROR` | 500 | 서버 내부 오류 |
| `AI_SERVICE_UNAVAILABLE` | 503 | AI 서버 사용 불가 |
| `BLOCKCHAIN_UNAVAILABLE` | 503 | 블록체인 연결 불가 |

기능별 오류 코드는 개발하면서 추가하며, 추가할 때 이 표도 함께 수정합니다.

## TypeScript 타입

```ts
export type ApiResponse<T> =
  | { success: true; data: T; error: null }
  | { success: false; data: null; error: ApiError };

export interface ApiError {
  code: string;
  message: string;
  fieldErrors: { field: string; message: string }[];
}
```
