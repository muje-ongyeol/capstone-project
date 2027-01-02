# 작품 API: 화면에 더 필요한 항목 (프론트엔드 제안)

- 관련 Issue: #15 (1/2 회의에서 합의)
- 작성: 서지현 (프론트엔드), 2026-12-31

작품 등록·목록·상세 화면의 확정 디자인 시안과 Notion API 명세를 비교했습니다.
**필드 이름과 형식은 명세를 그대로 따르고, 화면에 필요한데 명세에 없거나 다른 것만 적었습니다.** 추가하는 필드 이름은 모두 제안이니 편한 이름으로 바꿔도 됩니다.

## 1. 회의에서 정할 것

| # | 질문 | 프론트 제안 |
| --- | --- | --- |
| 1 | 화면의 '작품 ID'(`OG-2024-0012`)를 추가할 수 있나요? | `artworkCode` 추가, 등록할 때 서버가 생성. `managementNumber`는 '소장번호'로 표시 |
| 2 | 작품 상태를 2개에서 5개로 늘릴 수 있나요? | 수장 중, 반출 준비, 대여 중, 반입 확인, 보존처리 중. 대여와 보존처리 진행에 맞춰 서버가 계산 |
| 3 | 목록에 진행 중인 대여, 다음 할 일, 상태별 개수를 넣을 수 있나요? | 추가 (3번 참고) |
| 4 | 재질을 `지본수묵담채`처럼 받을 수 있나요? | `material`을 자유 입력으로 변경. `PAPER`·`SILK` 구분이 필요하면 다른 필드로 분리 |
| 5 | `category`(회화·서예)는 필수인가요? | 시안의 등록 화면에는 없습니다. 필요하면 화면에 추가하겠습니다 |
| 6 | 족자·병풍 같은 형태를 추가할 수 있나요? | `format` 추가 |
| 7 | 기준 사진과 촬영일은 어디에 저장하나요? | 대표 이미지는 `thumbnailFileId`, 촬영일이 있는 기준 사진은 `INTAKE` 리포트로 저장. 등록 화면에서 두 API를 이어서 호출 |
| 8 | 이미지의 가로·세로 픽셀을 받을 수 있나요? | 추가. 긴 족자와 넓은 병풍의 자리를 미리 잡는 데 씁니다 |
| 9 | 이미지 주소는 토큰 없이 열리나요? 만료 시간이 있나요? | `<img>` 태그는 토큰을 보낼 수 없어 S3 presigned URL 같은 방식이 필요합니다 |
| 10 | `LOAN_RETURN_AFTER`를 화면에서 '반입 후'로 불러도 되나요? | 시안은 소장 기관 기준으로 '반출 전 / 반입 후'를 씁니다. 명세의 `LOAN_IN_AFTER`(대여처 반입 후)와 헷갈리지 않게 말을 맞추고 싶습니다 |

## 2. 작품 등록: `POST /api/v1/artworks`

| 시안의 칸 | 명세 | 요청 |
| --- | --- | --- |
| 작품명, 작가, 시대, 가로, 세로 | `title`, `artist`, `era`, `widthCm`, `heightCm` | 그대로 사용 |
| 소장번호 | `managementNumber` | 그대로 사용 |
| 비고 | `description` | 그대로 사용 |
| 재질 | `material` (`PAPER`, `SILK`, `OTHER`) | 자유 입력으로 변경 |
| 형태 | 없음 | `format` 추가 |
| 소장 위치 | 없음 | `location` 추가 (선택) |
| 입고일 | 없음 | `receivedAt` 추가 (선택, `2024-03-12`) |

- 응답에 `artworkCode`를 추가해 주세요. 등록 완료 창에 보여 줍니다.
- 완료 창의 저장 상태와 파일 해시는 `POST /files` 응답의 `storage`와 `sha256`을 쓰겠습니다.
- 소장번호 중복은 명세의 `409 DUPLICATE_MANAGEMENT_NUMBER`로 처리하겠습니다. `docs/api/common-response.md`의 오류 코드 표에는 아직 없습니다.

## 3. 작품 목록·검색: `GET /api/v1/artworks`

**검색 조건**
- `keyword`: 작품명·작가명에 더해 작품 ID와 소장번호에서도 찾기
- `status`: 5번 코드표의 5개 상태

**응답에 추가할 필드**

| 필드 | 화면에서 쓰는 곳 |
| --- | --- |
| `artworkCode` | '작품 ID' 칸 |
| `material`, `widthCm`, `heightCm` | '재질' 칸과 고른 작품의 크기. 상세에 있는 필드를 목록에도 추가 |
| `loan` | 고른 작품의 대여처와 대여 기간. 진행 중인 대여가 없으면 `null` |
| `nextTask` | '다음 할 일'. 없으면 `null` |
| `chainValid` | `false`면 상태 대신 빨간 '해시 불일치' 표시. 이력 연속성 검증 API와 같은 값 |
| `thumbnailWidth`, `thumbnailHeight` | 사진 자리 잡기 |
| `statusCounts` | '대여 중 4' 같은 분류 버튼. 검색어는 반영하고, 고른 상태는 반영하지 않은 개수 |

```json
{
  "items": [
    {
      "artworkId": 1,
      "artworkCode": "OG-2024-0012",
      "title": "광포도",
      "artist": "미상",
      "era": "조선 19세기",
      "material": "지본수묵담채",
      "widthCm": 56.1,
      "heightCm": 112.9,
      "thumbnailUrl": "https://...",
      "thumbnailWidth": 669,
      "thumbnailHeight": 1557,
      "status": "CHECKING_RETURN",
      "chainValid": true,
      "lastRecordAt": "2026-11-02T10:00:00+09:00",
      "loan": {
        "loanId": 4,
        "borrowerInstitution": { "institutionId": 2, "name": "가온미술관" },
        "startDate": "2026-11-02",
        "endDate": "2026-12-18"
      },
      "nextTask": { "type": "UPLOAD_RETURN_PHOTO", "loanId": 4, "reportId": null }
    }
  ],
  "page": 0,
  "size": 10,
  "totalElements": 128,
  "totalPages": 13,
  "statusCounts": {
    "IN_STORAGE": 117,
    "PREPARING_LOAN": 3,
    "ON_LOAN": 4,
    "CHECKING_RETURN": 2,
    "IN_TREATMENT": 2
  }
}
```

## 4. 작품 상세와 이력

**`GET /api/v1/artworks/{artworkId}`에 추가할 필드**

| 필드 | 화면에서 쓰는 곳 |
| --- | --- |
| `artworkCode`, `format`, `location`, `receivedAt` | 기본 정보 |
| `nextTask` | '반입 후 점검 필요' 같은 안내 |
| `latestConditionReport.inspectedAt` | '최근 점검' 날짜 |
| `photos` | 기준 사진, 반출 전, 반입 후 사진. 항목마다 `reportType`, `inspectedAt`, `url`, `width`, `height` |

- 손상 비율은 `damageSummary`의 `areaRatio`를 더해 `4.1%`처럼 보여 주겠습니다. 전체 비율을 따로 주시면 그 값을 쓰겠습니다.

**`GET /api/v1/artworks/{artworkId}/history`에 추가할 필드**

| 필드 | 화면에서 쓰는 곳 |
| --- | --- |
| `summary` | 기록마다 한 줄 설명 (예: `박락 2곳 신규, 손상 3.2% → 4.1%`) |

- 확정된 기록만 받는 것은 시안과 같습니다. 확정 전 일은 `nextTask`로 보여 줍니다.
- '검증됨' 표시는 `GET /artworks/{artworkId}/verification`의 `onChain`과 `linkValid`를 쓰겠습니다.

## 5. 코드표 제안

**작품 상태 (`status`)**

| 코드 | 화면 표시 | 명세 |
| --- | --- | --- |
| `IN_STORAGE` | 수장 중 | 있음 |
| `PREPARING_LOAN` | 반출 준비 | 추가 |
| `ON_LOAN` | 대여 중 | 있음 |
| `CHECKING_RETURN` | 반입 확인 (돌아왔지만 점검이 끝나지 않음) | 추가 |
| `IN_TREATMENT` | 보존처리 중 | 추가 |

**형태 (`format`)**

`HANGING_SCROLL` 족자, `HANDSCROLL` 두루마리, `FOLDING_SCREEN` 병풍, `ALBUM` 화첩, `OTHER` 기타

**다음 할 일 (`nextTask.type`)**

| 코드 | 화면 표시 |
| --- | --- |
| `CONFIRM_CONDITIONS` | 대여 조건 확정 |
| `WRITE_REPORT` | 리포트 작성 |
| `REVIEW_REPORT` | 리포트 검토 |
| `UPLOAD_RETURN_PHOTO` | 반입 후 사진 등록 |
| `CONFIRM_REPORT` | 리포트 서명 |
| `VERIFY_RECORD` | 기록 검증 |

합의가 끝나면 프론트의 `src/types/`와 `src/api/client.ts`를 명세와 이 문서에 맞춰 고치겠습니다.
