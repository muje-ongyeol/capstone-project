import sys
from pathlib import Path

import cv2
import numpy as np


BASE_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE_DIR))

from app.alignment.alignment import align_images, AlignmentError


BEFORE_PATH = BASE_DIR / "data" / "before" / "lena.jpg"
AFTER_DIR = BASE_DIR / "data" / "after" / "generated"
RESULT_DIR = BASE_DIR / "data" / "results"

RESULT_DIR.mkdir(parents=True, exist_ok=True)


def load_image(path):
    data = np.fromfile(str(path), dtype=np.uint8)
    image = cv2.imdecode(data, cv2.IMREAD_COLOR)

    if image is None:
        raise ValueError(f"이미지 읽기 실패: {path}")

    return image


def save_image(path, image):
    success, encoded = cv2.imencode(".png", image)

    if not success:
        raise RuntimeError("이미지 저장 실패")

    encoded.tofile(str(path))


def calculate_alignment_error(original_matrix, estimated_matrix,
                              width, height):
    """정답 행렬을 이용한 좌표 복원 오차 계산"""

    x, y = np.meshgrid(
        np.linspace(0, width - 1, 30),
        np.linspace(0, height - 1, 30)
    )

    points = np.float32(
        np.stack([x.ravel(), y.ravel()], axis=1)
    ).reshape(-1, 1, 2)

    transformed = cv2.perspectiveTransform(
        points,
        original_matrix
    )

    # 변형 이미지 안에 남아 있는 좌표만 평가
    tx = transformed[:, 0, 0]
    ty = transformed[:, 0, 1]

    valid = (
            (tx >= 0) & (tx <= width - 1) &
            (ty >= 0) & (ty <= height - 1)
    )

    if not valid.any():
        raise ValueError("평가 가능한 좌표가 없습니다.")

    restored = cv2.perspectiveTransform(
        transformed[valid],
        estimated_matrix
    )

    errors = np.linalg.norm(
        restored - points[valid],
        axis=2
    )

    return float(np.mean(errors))


def run_alignment_test():
    before = load_image(BEFORE_PATH)

    height, width = before.shape[:2]

    image_files = sorted(AFTER_DIR.glob("*.png"))

    if not image_files:
        raise FileNotFoundError("테스트 이미지가 없습니다.")

    success_count = 0
    all_errors = []

    for image_path in image_files:

        name = image_path.stem

        print("=" * 55)
        print(f"테스트: {name}")

        after = load_image(image_path)

        original_matrix = np.load(
            AFTER_DIR / f"{name}_matrix.npy"
        )

        # 합성 이미지 생성 시 생긴 여백 제외
        source_mask = np.full(
            (height, width),
            255,
            dtype=np.uint8
        )

        after_mask = cv2.warpPerspective(
            source_mask,
            original_matrix,
            (width, height),
            flags=cv2.INTER_NEAREST
        )

        try:
            result = align_images(before, after, after_mask)

            aligned = result["aligned_image"]
            valid_mask = result["valid_mask"]

            alignment_error = calculate_alignment_error(
                original_matrix,
                result["homography"],
                width,
                height
            )

            # 원본과 정합 결과 반투명 중첩
            overlay = cv2.addWeighted(
                before, 0.5,
                aligned, 0.5,
                0
            )

            overlay[valid_mask == 0] = before[valid_mask == 0]

            # 픽셀 차이 시각화
            difference = cv2.absdiff(before, aligned)
            difference[valid_mask == 0] = 0

            # 결과 저장
            save_image(
                RESULT_DIR / f"{name}_aligned.png",
                aligned
            )

            save_image(
                RESULT_DIR / f"{name}_overlay.png",
                overlay
            )

            save_image(
                RESULT_DIR / f"{name}_difference.png",
                difference
            )

            save_image(
                RESULT_DIR / f"{name}_mask.png",
                valid_mask
            )

            print(f"정합 상태: {result['status']}")
            print(f"판정 사유: {result['message']}")
            print(f"매칭 수: {result['match_count']}")
            print(f"인라이어 수: {result['inlier_count']}")
            print(f"인라이어 비율: {result['inlier_ratio']:.2%}")
            print(
                f"재투영 오차: "
                f"{result['reprojection_error']:.4f} px"
            )
            print(f"유효 영역 비율: {result['valid_ratio']:.2%}")
            print(f"실제 정합 오차: {alignment_error:.4f} px")

            success_count += 1
            all_errors.append(alignment_error)

        except AlignmentError as e:
            print(f"정합 실패: {e}")

    print("=" * 55)
    print(f"정합 처리 성공: {success_count}/{len(image_files)}")

    if all_errors:
        print(f"평균 정합 오차: {np.mean(all_errors):.4f} px")


if __name__ == "__main__":
    run_alignment_test()