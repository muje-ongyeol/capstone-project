# AI 이미지 분석 인터페이스

본 문서는 AI 서버와 백엔드 간 이미지 분석 데이터 전달을
위한 초기 인터페이스 정의입니다.

샘플 데이터는 연동 개발을 위한 예시이며 실제 모델의 추론
결과가 아닙니다. 최종 API 명세 확정 과정에서 변경될 수 있습니다.

## 1. 공통 규칙

| 항목 | 내용 |
|---|---|
| 통신 방식 | HTTP |
| 요청 형식 | multipart/form-data |
| 응답 형식 | application/json |
| 호출 방식 | 동기 요청·응답 |
| 타임아웃 | 120초 (제안) |
| 인증 방식 | 서비스 토큰 (상세 형식 추후 확정) |
| 필드 명명 규칙 | camelCase |
| 결과 이미지 | PNG Base64 인코딩 |

프론트엔드는 백엔드를 통해 분석 결과를 전달받습니다.

AI 서버는 백엔드로부터 이미지를 직접 전달받아 분석하며,
백엔드의 파일 저장소에 직접 접근하지 않습니다.

분석 결과 및 이미지의 영구 저장과 해시 처리는 백엔드가
담당합니다.

## 2. 손상 클래스

| 코드 | 한글명 |
|---|---|
| FLAKING | 박락 |
| TEAR | 찢김 |
| DISCOLORATION | 변색 |
| OTHER | 기타 |

## 3. 좌표 및 면적 기준

### 좌표

- 이미지 좌측 상단을 원점 (0, 0)으로 사용합니다.
- x축은 오른쪽, y축은 아래쪽 방향입니다.
- 좌표 단위는 픽셀(px)입니다.
- 단일 분석은 입력 이미지의 원본 좌표계를 사용합니다.
- 전후 비교는 대여 전 이미지의 좌표계를 사용합니다.
- 모델 입력 과정에서 크기를 변경한 경우 원본 좌표계로
  복원하여 반환합니다.

### Bounding Box

| 필드 | 타입 | 설명 |
|---|---|---|
| x | Integer | 좌측 상단 x 좌표 |
| y | Integer | 좌측 상단 y 좌표 |
| width | Integer | 영역 너비 |
| height | Integer | 영역 높이 |

### 면적 비율

배경을 제외한 문화유산 영역을 기준으로 계산합니다.

```text
손상 면적 비율(%) =
손상 영역 픽셀 수 / 문화유산 영역 픽셀 수 × 100

변화량(%p) =
대여 후 손상 면적 비율 - 대여 전 손상 면적 비율
```

- 면적 비율은 소수점 첫째 자리까지 반환합니다.
- 변화량은 반올림 전 값을 기준으로 계산합니다.
- 동일한 픽셀을 중복 집계하지 않도록 전체 손상 면적은
  손상 마스크의 합집합을 기준으로 계산합니다.
- 전후 비교 시 양쪽 이미지에서 공통으로 관측 가능한
  문화유산 영역을 기준으로 계산합니다.
- 탐지 신뢰도는 0~1 범위의 실수로 반환합니다.

## 4. 단일 이미지 분석

### 요청 (제안)

`POST /screening`

Content-Type: multipart/form-data

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| image | File | O | 분석 대상 문화유산 이미지 |

### 응답

샘플: [ai-screening.sample.json](../../shared/schemas/ai-screening.sample.json)

| 필드 | 타입 | 설명 |
|---|---|---|
| modelVersion | String | 분석 모델 버전 |
| imageWidth | Integer | 원본 이미지 너비 |
| imageHeight | Integer | 원본 이미지 높이 |
| artworkArea | Integer | 문화유산 영역 픽셀 수 |
| regions | Array | 손상 영역 목록 |
| summary | Object | 손상 통계 |

### 손상 영역

| 필드 | 타입 | 설명 |
|---|---|---|
| regionKey | String | 분석 결과 내 영역 식별자 |
| type | String | 손상 클래스 코드 |
| confidence | Number | 탐지 신뢰도 |
| areaPixels | Integer | 손상 영역 픽셀 수 |
| areaRatio | Number | 손상 면적 비율(%) |
| bbox | Object | 손상 영역 위치 |
| maskPngBase64 | String | 손상 영역 마스크 이미지 |

마스크는 원본 이미지와 같은 크기의 단일 채널 PNG를
기준으로 하며 손상 영역은 255, 그 외 영역은 0으로 표현합니다.

손상이 탐지되지 않은 경우 regions는 빈 배열로 반환하며
손상 개수와 면적 비율은 0으로 반환합니다.

### 손상 통계

| 필드 | 타입 | 설명 |
|---|---|---|
| totalRegionCount | Integer | 전체 손상 영역 수 |
| totalDamageRatio | Number | 전체 손상 면적 비율(%) |
| byType | Array | 손상 유형별 개수 및 면적 비율 |

## 5. 대여 전후 이미지 비교

### 요청 (제안)

`POST /comparison`

Content-Type: multipart/form-data

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| beforeImage | File | O | 대여 전 이미지 |
| afterImage | File | O | 대여 후 이미지 |

기존 검수 완료 손상 기록의 전달 여부 및 상세 형식은
백엔드와 협의하여 확정합니다.

### 응답

샘플: [ai-comparison.sample.json](../../shared/schemas/ai-comparison.sample.json)

| 필드 | 타입 | 설명 |
|---|---|---|
| modelVersion | String | 분석 모델 버전 |
| referenceImageWidth | Integer | 기준 이미지 너비 |
| referenceImageHeight | Integer | 기준 이미지 높이 |
| alignment | Object | 이미지 정합 결과 |
| regions | Array | 손상 영역별 비교 결과 |
| summary | Object | 손상 변화 통계 |
| comparisonImageBase64 | String | 비교 결과 시각화 이미지 |

### 정합 결과

| 필드 | 타입 | 설명 |
|---|---|---|
| success | Boolean | 기하학적 정합 성공 여부 |
| status | String | 정합 품질 상태 |
| inlierRatio | Number | 유효 특징점 매칭 비율(0~1) |
| reprojectionError | Number | 평균 재투영 오차(px) |
| validRatio | Number | 유효 영역 비율(0~1) |

### 정합 품질 상태 (초기 기준)

| 상태 | 설명 |
|---|---|
| SUCCESS | 유효 영역 90% 이상 |
| WARNING | 유효 영역 70% 이상 90% 미만 |
| RETAKE | 유효 영역 70% 미만 |
| FAILED | 정합 실패 또는 품질 기준 미달 |

WARNING은 공통 유효 영역에 한해 비교를 수행합니다.
RETAKE 및 FAILED는 정상 비교 결과를 생성하지 않습니다.

### 손상 영역별 비교 결과

| 필드 | 타입 | 설명 |
|---|---|---|
| regionKey | String | 현재 손상 영역 식별자 |
| beforeRegionKey | String 또는 null | 대응하는 대여 전 영역 식별자 |
| type | String | 손상 클래스 코드 |
| status | String | 손상 변화 상태 |
| beforeAreaRatio | Number | 대여 전 면적 비율(%) |
| afterAreaRatio | Number | 대여 후 면적 비율(%) |
| deltaAreaRatio | Number | 면적 비율 변화량(%p) |
| bbox | Object | 기준 좌표계에서의 손상 위치 |

### 손상 변화 상태

| 상태 | 설명 |
|---|---|
| NEW | 신규 손상 의심 영역 |
| EXISTING | 기존 손상 영역 |
| EXPANDED | 기존 손상의 확대 의심 영역 |

신규 손상의 beforeRegionKey는 null로 반환합니다.
손상 영역 매칭 및 확대 판정 임계값은 추후 확정합니다.

### 손상 변화 통계

| 필드 | 타입 | 설명 |
|---|---|---|
| newCount | Integer | 신규 손상 수 |
| existingCount | Integer | 기존 손상 수(확대 제외) |
| expandedCount | Integer | 확대 손상 수 |
| beforeTotalDamageRatio | Number | 대여 전 전체 손상 비율(%) |
| afterTotalDamageRatio | Number | 대여 후 전체 손상 비율(%) |
| deltaTotalDamageRatio | Number | 전체 손상 비율 변화량(%p) |
| byType | Array | 손상 유형별 변화 통계 |

## 6. 예외 처리 (제안)

| HTTP 상태 | 에러 코드 | 설명 |
|---|---|---|
| 400 | INVALID_IMAGE | 이미지 파일을 읽을 수 없음 |
| 413 | IMAGE_TOO_LARGE | 허용 이미지 크기 초과 |
| 422 | LOW_QUALITY_IMAGE | 분석하기 어려운 저품질 이미지 |
| 422 | ALIGNMENT_FAILED | 이미지 정합 실패 |
| 422 | INSUFFICIENT_OVERLAP | 비교 가능 영역 부족 |
| 500 | ANALYSIS_FAILED | 분석 처리 중 내부 오류 |

### 실패 응답 예시

```json
{
  "errorCode": "ALIGNMENT_FAILED",
  "message": "이미지 정합에 실패했습니다."
}
```

백엔드는 AI 분석 실패 시 analysisStatus를 FAILED로
처리하고 실패 사유를 화면에 전달합니다.

## 7. 참고 사항

- 샘플 JSON의 모델 버전과 수치는 임의의 예시입니다.
- Base64 이미지 필드는 예시 문자열로 대체하였으며,
  실제 연동 시 유효한 Base64 문자열을 반환합니다.
- AI 서버의 응답은 백엔드 내부 연동용입니다.
- 프론트엔드 전달용 응답은 백엔드에서 별도로 구성합니다.
- AI 분석 결과는 학예사의 검토 및 수정을 위한 보조 자료입니다.

## 8. 추후 확정 사항

- 입력 이미지 최대 해상도 및 파일 크기
- 서비스 인증 헤더 형식
- 기존 검수 완료 손상 기록 전달 방식
- 정합 품질 및 손상 변화 판정 임계값
- 손상 감소 및 미탐지 영역 처리 방식
- 최종 API 경로 및 예외 응답 형식