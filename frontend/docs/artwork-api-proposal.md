# 작품 API: 화면에 더 필요한 항목 (프론트엔드 제안)

- 관련 Issue: #15 (1/2 회의에서 합의)
- 작성: 서지현 (프론트엔드), 2026-12-31 / 2027-01-02 새 시안에 맞춰 수정

작품 등록·목록·상세 화면의 시안을 새로 고치면서 **API 명세의 값을 그대로 쓰기로 했습니다.** 아래에는 그래도 화면에 모자란 것만 적었습니다. 추가하는 필드 이름은 제안이니 편한 이름으로 바꿔도 됩니다.

## 1. 회의에서 정할 것

| # | 요청 또는 질문 | 왜 필요한가요 | API |
| --- | --- | --- | --- |
| 1 | `keyword`로 작품명과 소장품 번호(`managementNumber`)를 찾게 해 주세요 | 작가는 대부분 미상이라 검색에 잘 쓰이지 않습니다 | `GET /artworks` |
| 2 | 목록 응답에 `managementNumber`를 넣어 주세요 | 소장품 번호로 찾은 결과가 맞는지 확인합니다 | `GET /artworks` |
| 3 | 상세 응답에 `description`을 넣어 주세요 | 등록할 때 입력한 설명을 상세 화면에 보여 줍니다. 지금은 등록 요청에만 있습니다 | `GET /artworks/{artworkId}` |
| 4 | 이력의 컨디션 리포트에 `reportType`을 넣어 주세요 | '반출 전', '인수 확인' 같은 리포트 이름을 화면 용어로 보여 줍니다 | `GET /artworks/{artworkId}/history` |
| 5 | 탭에 보여 줄 개수를 함께 받을 수 있나요? | '대여 중 6', '정밀조사 1' 같은 탭의 숫자입니다. 어려우면 탭마다 API를 불러 `totalElements`를 쓰겠습니다 | 목록, 이력 |
| 6 | 외부 저장소 저장이 끝난 것은 어떻게 확인하나요? | 업로드 응답의 `storage.backup`이 `PENDING`이면 나중에 다시 확인할 방법이 필요합니다 | `POST /files` |
| 7 | 이미지 주소는 토큰 없이 열리나요? 만료 시간이 있나요? | `<img>` 태그는 `Authorization` 헤더를 보낼 수 없습니다 | `thumbnailUrl`, `url` |

## 2. 응답 예시

예시의 값은 모두 가짜입니다.

**목록 `GET /api/v1/artworks`**: `managementNumber`와 `statusCounts`를 추가했습니다.

```json
{
  "items": [
    {
      "artworkId": 1,
      "managementNumber": "OG-2024-0012",
      "title": "광포도",
      "artist": "미상",
      "era": "조선 19세기",
      "thumbnailUrl": "https://...",
      "status": "ON_LOAN",
      "lastRecordAt": "2026-12-17T10:00:00+09:00"
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 128,
  "totalPages": 13,
  "statusCounts": { "IN_STORAGE": 122, "ON_LOAN": 6 }
}
```

`statusCounts`는 검색어는 반영하고, 고른 상태 탭은 반영하지 않은 개수입니다.

**이력 `GET /api/v1/artworks/{artworkId}/history`**: `reportType`과 `recordTypeCounts`를 추가했습니다.

```json
{
  "items": [
    {
      "recordId": 335,
      "recordType": "CONDITION_REPORT",
      "reportType": "LOAN_IN_AFTER",
      "targetId": 12,
      "title": "인수 확인 리포트",
      "authorName": "이대여",
      "recordedAt": "2026-11-02T10:00:00+09:00",
      "recordHash": "0x3ad7...",
      "prevRecordHash": "0x5b2f...",
      "anchor": { "status": "ANCHORED", "txHash": "0xabc..." }
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 10,
  "totalPages": 1,
  "recordTypeCounts": { "CONDITION_REPORT": 6, "INVESTIGATION": 1, "TREATMENT": 2, "LOAN": 1 }
}
```

컨디션 리포트가 아닌 기록의 `reportType`은 `null`입니다. `recordTypeCounts`는 고른 기록 유형을 반영하지 않은 개수입니다.

## 3. 명세 그대로 쓰는 것

- **작품 등록**: `POST /artworks`의 요청 필드를 모두 그대로 씁니다. 필수 항목도 같습니다(작품명, 소장품 번호, 분류).
- **대표 사진**: `POST /files`로 올리고 `thumbnailFileId`로 연결합니다. 파일 해시는 응답의 `sha256`을 보여 줍니다.
- **목록에서 고른 작품의 요약**: 목록에 필드를 더하지 않고 상세 API를 불러서 채웁니다.
- **사슬 연결 확인**: `GET /artworks/{artworkId}/verification`의 `chainValid`를 씁니다.
- **소장품 번호 중복**: `409 DUPLICATE_MANAGEMENT_NUMBER`로 처리합니다. `docs/api/common-response.md`의 오류 코드 표에는 아직 없어서 추가가 필요합니다.

## 4. 화면 용어

명세의 코드는 그대로 두고 화면에서만 아래처럼 보여 줍니다.

| 코드 | 화면 표시 |
| --- | --- |
| `IN_STORAGE` / `ON_LOAN` | 보관 중 / 대여 중 |
| `LOAN_OUT_BEFORE` | 반출 전 리포트 |
| `LOAN_IN_AFTER` | 인수 확인 리포트 |
| `LOAN_RETURN_BEFORE` | 반납 전 리포트 |
| `LOAN_RETURN_AFTER` | 반납 후 리포트 |

## 5. 이전 제안에서 뺀 것

2026-12-31에 제안했던 아래 항목은 새 시안에 필요하지 않으니 **만들지 않아도 됩니다.**

- 별도의 작품 ID(`artworkCode`), 형태(`format`), 소장 위치(`location`), 입고일(`receivedAt`)
- 작품 상태 5개. 명세의 2개(`IN_STORAGE`, `ON_LOAN`)를 그대로 씁니다
- 재질 자유 입력. 명세의 `PAPER`, `SILK`, `OTHER`를 그대로 씁니다
- 목록의 `loan`, `nextTask`, `chainValid`, 이미지 크기
- 상세의 `nextTask`, `photos`, `inspectedAt`, 이력의 `summary`

합의가 끝나면 프론트의 `src/types/`와 `src/api/client.ts`를 명세와 이 문서에 맞춰 고치겠습니다.
