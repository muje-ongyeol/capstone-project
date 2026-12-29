# 작품 API 요청·응답 형식 제안 (프론트엔드)

관련 Issue: #15 (1/2 회의에서 합의)
작성: 서지현 (프론트엔드)

작품 등록·목록·상세 화면을 만들 때 프론트에 필요한 정보를 정리했습니다.
**확정안이 아니라 제안입니다.** 필드 이름과 형식은 백엔드가 편한 쪽으로 바꿔도 됩니다.
"✅ 꼭 필요"라고 표시한 항목만 빠지지 않으면 화면을 만들 수 있습니다.

## 1. 공통 규칙 제안

| 항목 | 제안 | 이유 |
| --- | --- | --- |
| 필드 이름 | camelCase (`accessionNumber`) | JS 코드에서 그대로 쓰기 쉬움 |
| 날짜·시각 | ISO 8601, 시간대 포함 (`2026-12-29T10:00:00+09:00`) | 브라우저에서 바로 변환 가능 |
| 코드값 | 영어 대문자 코드 (`ON_LOAN`) | 화면에 보이는 한글은 프론트가 바꿔서 표시 |
| 값이 없을 때 | 필드를 빼지 않고 `null` | 화면에서 "없음" 처리를 한 가지로 통일 |
| ID | 숫자든 문자열이든 상관없음 | 프론트는 받은 값을 그대로 다시 보냄 |

## 2. 작품 등록 — `POST /api/v1/artworks`

### 요청

```json
{
  "accessionNumber": "OG-2026-001",
  "title": "추경산수도",
  "artist": "작자 미상",
  "period": "조선 후기",
  "format": "HANGING_SCROLL",
  "material": "종이에 수묵담채",
  "heightCm": 120,
  "widthCm": 40,
  "location": "수장고 A-3",
  "description": "가을 산과 계곡을 세로로 긴 화면에 담은 산수화.",
  "imageFileId": "file-1024"
}
```

| 필드 | 뜻 | 필수 제안 | 비고 |
| --- | --- | --- | --- |
| `accessionNumber` | 소장품번호 | 필수 | 같은 기관 안에서 중복이면 409 |
| `title` | 작품명 | 필수 | |
| `artist` | 작가 | 선택 | 모르면 "작자 미상" 또는 `null` 중 정하기 |
| `period` | 시대 | 선택 | 자유 입력 (예: 조선 후기) |
| `format` | 형태 | 필수 | 아래 코드표 |
| `material` | 재질 | 선택 | 자유 입력 |
| `heightCm`, `widthCm` | 크기 (cm) | 필수 | 숫자 |
| `location` | 소장 위치 | 선택 | 기획 문서에 있는 항목 |
| `description` | 설명 | 선택 | |
| `imageFileId` | 대표 이미지 | 선택 | `POST /files`로 먼저 올리고 받은 ID |

- 기관은 요청에 넣지 않고, 로그인한 사용자의 기관으로 정한다고 가정했습니다.
- 대표 이미지는 **① `POST /files`로 업로드 → ② 받은 파일 ID를 등록 요청에 넣기** 순서를 가정했습니다. 다른 방식이면 등록 화면 순서를 바꿔야 해서 미리 알려 주세요.

### 응답 (201)
등록 직후 상세 화면으로 이동하므로, **상세 응답(4번)과 같은 모양**을 돌려주면 다시 조회하지 않아도 됩니다.

## 3. 작품 목록·검색 — `GET /api/v1/artworks`

### 요청 (쿼리)

```
GET /api/v1/artworks?keyword=산수&format=HANGING_SCROLL&status=IN_STORAGE&page=0&size=20
```

| 조건 | 뜻 | 비고 |
| --- | --- | --- |
| `keyword` | 검색어 | 작품명·작가·소장품번호에서 찾기 |
| `format` | 형태 필터 | 선택 |
| `status` | 상태 필터 | 선택 |
| `page`, `size` | 쪽 번호, 한 쪽 개수 | 0부터 시작, 기본 20개 제안 (Spring 기본 방식에 맞춤) |

### 응답 (200)

```json
{
  "items": [
    {
      "id": 1,
      "accessionNumber": "OG-2026-001",
      "title": "추경산수도",
      "artist": "작자 미상",
      "period": "조선 후기",
      "format": "HANGING_SCROLL",
      "status": "IN_STORAGE",
      "image": {
        "url": "https://.../thumb/1.jpg",
        "width": 600,
        "height": 1800
      }
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 5,
  "totalPages": 1
}
```

- ✅ **꼭 필요: 이미지의 원본 가로·세로 픽셀(`width`, `height`)**
  족자(세로로 긺)와 두루마리·병풍(가로로 긺)을 잘리거나 찌그러지지 않게 보여 주려면, 이미지를 받기 전에 비율을 알아야 자리를 미리 잡을 수 있습니다.
- 목록에서는 작은 이미지(썸네일) 주소가 있으면 좋습니다. 없으면 원본 주소도 괜찮습니다.
- 이미지가 없는 작품은 `"image": null`.

## 4. 작품 상세 — `GET /api/v1/artworks/{artworkId}`

### 응답 (200)

```json
{
  "id": 1,
  "accessionNumber": "OG-2026-001",
  "title": "추경산수도",
  "artist": "작자 미상",
  "period": "조선 후기",
  "format": "HANGING_SCROLL",
  "status": "IN_STORAGE",
  "material": "종이에 수묵담채",
  "heightCm": 120,
  "widthCm": 40,
  "location": "수장고 A-3",
  "description": "가을 산과 계곡을 세로로 긴 화면에 담은 산수화.",
  "image": {
    "url": "https://.../original/1.jpg",
    "width": 600,
    "height": 1800
  },
  "institution": {
    "id": 1,
    "name": "온결미술관"
  },
  "artworkIdOnchain": "0x3f...a1",
  "createdAt": "2026-12-29T10:00:00+09:00",
  "updatedAt": "2026-12-29T10:00:00+09:00"
}
```

- `artworkIdOnchain`은 나중에 검증 화면에서 체인을 조회할 때 쓰려고 넣었습니다.
- 이력 타임라인은 `GET /artworks/{artworkId}/history`에서 따로 받는다고 가정했습니다. (이번 합의 범위 밖)

## 5. 코드표 제안

**형태 (`format`)**

| 코드 | 화면 표시 |
| --- | --- |
| `HANGING_SCROLL` | 족자 |
| `HANDSCROLL` | 두루마리 |
| `FOLDING_SCREEN` | 병풍 |
| `ALBUM` | 화첩 |
| `FRAMED` | 액자 |
| `OTHER` | 기타 |

**상태 (`status`)** — 기획 문서의 "전시, 보존처리 중, 반출·대여"에 보관을 더했습니다.

| 코드 | 화면 표시 |
| --- | --- |
| `IN_STORAGE` | 보관 |
| `ON_DISPLAY` | 전시 |
| `IN_TREATMENT` | 보존처리 중 |
| `ON_LOAN` | 반출·대여 |

## 6. 에러 응답 제안

모든 에러를 같은 모양으로 주면, 프론트는 에러 처리 코드를 하나만 만들면 됩니다.

```json
{
  "code": "VALIDATION_FAILED",
  "message": "입력값을 확인해 주세요.",
  "fieldErrors": [
    { "field": "title", "message": "작품명은 필수입니다." }
  ]
}
```

| HTTP | `code` 예시 | 화면에서 하는 일 |
| --- | --- | --- |
| 400 | `VALIDATION_FAILED` | `fieldErrors`의 칸 아래에 메시지 표시 |
| 401 | `UNAUTHENTICATED` | 로그인 화면으로 이동 |
| 403 | `FORBIDDEN` | "권한이 없습니다" 안내 (다른 기관 작품 등) |
| 404 | `ARTWORK_NOT_FOUND` | "작품을 찾을 수 없습니다" 화면 |
| 409 | `DUPLICATE_ACCESSION_NUMBER` | 소장품번호 칸 아래에 "이미 등록된 번호" 표시 |

- `fieldErrors`는 400일 때만 있고, 나머지는 `null`이어도 됩니다.
- 409도 `fieldErrors`에 `accessionNumber`를 넣어 주면 해당 칸에 바로 표시할 수 있습니다.

## 7. 회의에서 정하고 싶은 것

1. **이미지 주소 방식**: `<img src="...">` 태그는 로그인 토큰(Authorization 헤더)을 보낼 수 없습니다. 이미지 주소가 로그인이 필요한 API라면, 미리 서명된 주소(S3 presigned URL)처럼 토큰 없이 열리는 주소가 필요합니다.
2. **대표 이미지 등록 순서**: `POST /files` → 파일 ID를 등록 요청에 넣기, 이 방식이 맞는지.
3. **형태·상태 코드표**: 위 코드로 괜찮은지, 더 필요한 값이 있는지.
4. **작가 미상 처리**: "작자 미상" 문자열로 둘지 `null`로 둘지.
5. **페이지 나누기**: `page`를 0부터 시작하는 Spring 방식으로 할지.
6. **에러 모양**: 6번 형식으로 통일해도 되는지.
7. **기능 번호**: GitHub Issue 기준(작품 관리 = F1)으로 통일해도 되는지. 기획 문서에는 작품 등록이 F3로 되어 있습니다.

## 참고: 지금 프론트 mock과 다른 점
합의가 끝나면 프론트의 가정(`frontend/src/types/`)을 이 문서 기준으로 고칩니다.
- `managementNumber` → `accessionNumber` (소장품번호)
- 상태에 `ON_DISPLAY`(전시) 추가, 소장 위치(`location`) 추가
- 목록 응답에 페이지 정보(`page`, `size`, `totalElements`, `totalPages`) 추가
