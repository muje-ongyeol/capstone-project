# 온결 AI

문화유산 손상 분석 및 대여 전후 상태 비교를 위한 AI 모듈입니다.

## 1. 개발 환경

- Python 3.12.10
- OpenCV
- NumPy
- Matplotlib

### 가상환경 생성 및 실행

레포지토리 최상위 폴더에서 실행합니다.

```powershell
cd ai
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

## 2. 폴더 구조

```text
ai/
├── app/
│   └── alignment/
│       ├── __init__.py
│       └── alignment.py
├── data/
│   ├── before/
│   ├── after/
│   └── results/
├── tests/
│   ├── generate_test_images.py
│   ├── test_alignment.py
│   └── test_alignment_extended.py
├── requirements.txt
└── README.md
```

테스트 이미지 및 실행 결과는 Git 관리 대상에서 제외합니다.

## 3. 이미지 정합

대여 전후 촬영 과정에서 발생하는 위치, 크기, 회전 및 원근
차이를 보정하여 동일한 좌표계에서 손상 영역을 비교할 수
있도록 합니다.

대여 전 이미지를 기준으로 대여 후 이미지를 변환하며,
원본 이미지는 변경하지 않습니다.

### 처리 과정

1. Grayscale 변환 및 CLAHE 기반 대비 개선
2. SIFT 특징점 및 기술자 추출
3. BFMatcher 기반 특징점 매칭
4. Lowe's Ratio Test를 통한 매칭 필터링
5. RANSAC 기반 Homography 계산
6. Perspective Transformation 적용
7. 유효 영역 마스크 생성
8. 정합 품질 평가

### 사용 예시

```python
import cv2

from app.alignment.alignment import align_images, AlignmentError

before = cv2.imread("data/before/before.jpg")
after = cv2.imread("data/after/after.jpg")

try:
    result = align_images(before, after)

    print(result["status"])
    print(result["message"])

    aligned_image = result["aligned_image"]
    homography = result["homography"]
    valid_mask = result["valid_mask"]

except AlignmentError as e:
    print(f"정합 실패: {e}")
```

### 입력

| 항목 | 설명 |
|---|---|
| before | 대여 전 기준 이미지 |
| after | 대여 후 비교 이미지 |
| after_mask | 대여 후 이미지의 유효 영역 마스크 (선택) |

### 반환값

| 항목 | 설명 |
|---|---|
| status | 정합 품질 상태 |
| message | 품질 판정 사유 |
| aligned_image | 정합 완료 이미지 |
| homography | 대여 후 좌표를 대여 전 좌표로 변환하는 3×3 행렬 |
| valid_mask | 비교 가능 영역 마스크 |
| match_count | 필터링된 특징점 매칭 수 |
| inlier_count | 유효 매칭 수 |
| inlier_ratio | 유효 매칭 비율 |
| reprojection_error | 평균 재투영 오차(px) |
| valid_ratio | 기준 이미지 대비 유효 영역 비율 |

### 품질 판정 기준

| 상태 | 조건 |
|---|---|
| SUCCESS | 유효 영역 90% 이상 |
| WARNING | 유효 영역 70% 이상 90% 미만 |
| RETAKE | 유효 영역 70% 미만 |
| FAILED | 품질 지표가 유효하지 않거나 재투영 오차가 3px 초과하는 경우 등 |

품질 지표 검사를 유효 영역 비율 검사보다 우선 적용합니다.

특징점 부족, 유효 매칭 10개 미만, 인라이어 8개 미만,
인라이어 비율 40% 미만, 변환 행렬 계산 실패 등의 경우
AlignmentError 예외를 발생시킵니다.

현재 임계값은 초기 실험 기준이며 실제 문화유산 이미지
검증 결과에 따라 조정할 수 있습니다.

## 4. 테스트

### 테스트 데이터 준비

다음 경로에 테스트 이미지를 준비합니다.

```text
data/
├── before/
│   ├── lena.jpg
│   ├── input.jpg
│   ├── input1.jpg
│   ├── checkerboard.png
│   └── checkerboard2.jpg
└── after/
    └── input2.jpg
```

- lena.jpg: 합성 변형 테스트용 기준 이미지
- input.jpg: 기준 이미지와 다른 이미지
- input1.jpg, input2.jpg: 일부 영역이 겹치는 이미지
- checkerboard.png, checkerboard2.jpg: 반복 패턴 이미지

### 실행 방법

ai 폴더에서 다음 순서로 실행합니다.

```powershell
python tests/generate_test_images.py
python tests/test_alignment.py
python tests/test_alignment_extended.py
```

### 기본 테스트

회전, 확대·축소, 위치 이동, 원근 왜곡 및 복합 변형
11개 조건에 대해 정합을 수행합니다.

합성 변형에 사용한 정답 행렬과 추정 행렬을 이용하여
유효 영역 내 격자 좌표의 평균 복원 오차를 계산합니다.

| 평가 항목 | 측정 결과 |
|---|---:|
| 변환 행렬 추정 성공 | 11/11 |
| 평균 정합 오차 | 0.1641px |
| 최소 정합 오차 | 0.0185px |
| 최대 정합 오차 | 0.5005px |

### 확장 테스트

- 부분 중첩 이미지
- 서로 다른 이미지
- 반복 패턴 이미지
- 밝기 변화
- 흐림 및 노이즈
- 인위적인 찢김, 오염, 결손
- 복합 손상 및 기하학적 변형
- 특징점이 없는 이미지

총 12건 중 기대 결과가 지정된 10건이 통과했으며,
부분 중첩 이미지와 반복 패턴 이미지 2건은 별도 확인
대상으로 분류했습니다.

복합 손상 및 기하학적 변형 조건에서 평균 정합 오차는
0.2122px로 측정되었습니다.

### 결과물

테스트 결과는 data/results/에 저장됩니다.

| 파일명 | 내용 |
|---|---|
| *_aligned.png | 정합 이미지 |
| *_overlay.png | 기준 이미지와 정합 이미지의 중첩 결과 |
| *_difference.png | 유효 영역 내 픽셀 차이 |
| *_mask.png | 유효 영역 마스크 |

## 5. 제한 사항 및 향후 개선

- 평면에 가까운 문화유산을 대상으로 합니다.
- 현재 유효 영역 비율은 전체 기준 이미지 면적을 사용합니다.
- 문화유산 영역 추출 기능과 연동하여 배경의 영향을 줄일 예정입니다.
- 반복 패턴 또는 특징점이 부족한 이미지에서 정합에 실패할 수 있습니다.
- 픽셀 차이에는 조명 변화 및 보간 오차가 포함될 수 있습니다.
- 현재 성능 수치는 합성 테스트 데이터 기준이며 실제 문화유산
  촬영 데이터에 대한 추가 검증이 필요합니다.