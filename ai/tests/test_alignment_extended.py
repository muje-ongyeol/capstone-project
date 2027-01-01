import sys
from pathlib import Path

import cv2
import numpy as np


BASE_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE_DIR))

from app.alignment.alignment import align_images, AlignmentError
from generate_test_images import (
    create_rotation_matrix,
    create_perspective_matrix
)
from test_alignment import (
    load_image,
    save_image,
    calculate_alignment_error
)


BEFORE_DIR = BASE_DIR / "data" / "before"
AFTER_DIR = BASE_DIR / "data" / "after"
RESULT_DIR = BASE_DIR / "data" / "results" / "extended"

RESULT_DIR.mkdir(parents=True, exist_ok=True)


def change_brightness(image, factor):
    """밝기 변경"""

    return np.clip(
        image.astype(np.float32) * factor,
        0,
        255
    ).astype(np.uint8)


def add_noise(image):
    """가우시안 노이즈 추가"""

    rng = np.random.default_rng(42)

    noise = rng.normal(0, 20, image.shape)

    return np.clip(
        image.astype(np.float32) + noise,
        0,
        255
    ).astype(np.uint8)


def add_tear(image):
    """인위적인 찢김 생성"""

    result = image.copy()
    h, w = result.shape[:2]

    points = np.array([
        [int(w * 0.4), 0],
        [int(w * 0.43), int(h * 0.1)],
        [int(w * 0.39), int(h * 0.2)],
        [int(w * 0.45), int(h * 0.3)],
        [int(w * 0.42), int(h * 0.4)],
        [int(w * 0.48), int(h * 0.5)]
    ], dtype=np.int32)

    cv2.polylines(
        result,
        [points],
        False,
        (240, 240, 240),
        thickness=5
    )

    return result


def add_stain(image):
    """인위적인 오염 생성"""

    overlay = image.copy()
    h, w = image.shape[:2]

    cv2.ellipse(
        overlay,
        (int(w * 0.65), int(h * 0.55)),
        (int(w * 0.14), int(h * 0.1)),
        30,
        0,
        360,
        (30, 60, 110),
        -1
    )

    return cv2.addWeighted(
        overlay, 0.6,
        image, 0.4,
        0
    )


def add_loss(image):
    """인위적인 결손 생성"""

    result = image.copy()
    h, w = result.shape[:2]

    points = np.array([
        [0, 0],
        [int(w * 0.3), 0],
        [int(w * 0.25), int(h * 0.12)],
        [int(w * 0.15), int(h * 0.18)],
        [0, int(h * 0.35)]
    ], dtype=np.int32)

    cv2.fillPoly(
        result,
        [points],
        (255, 255, 255)
    )

    return result


def create_complex_damage(image):
    """복합 손상 및 촬영 각도 변화 생성"""

    damaged = add_tear(image)
    damaged = add_stain(damaged)
    damaged = add_loss(damaged)

    h, w = damaged.shape[:2]

    rotation = create_rotation_matrix(w, h, 20, 0.85)
    perspective = create_perspective_matrix(w, h)

    matrix = perspective @ rotation

    transformed = cv2.warpPerspective(
        damaged,
        matrix,
        (w, h)
    )

    return transformed, matrix


def run_test(name, before, after, expected, matrix=None):
    """개별 정합 테스트 수행"""

    print("=" * 60)
    print(f"테스트: {name}")
    print(f"기대 결과: {expected}")

    save_image(
        RESULT_DIR / f"{name}_input.png",
        after
    )

    try:
        h, w = before.shape[:2]

        after_mask = None

        if matrix is not None:
            source_mask = np.full(
                (h, w),
                255,
                dtype=np.uint8
            )

            after_mask = cv2.warpPerspective(
                source_mask,
                matrix,
                (after.shape[1], after.shape[0]),
                flags=cv2.INTER_NEAREST
            )

        result = align_images(before, after, after_mask)

        aligned = result["aligned_image"]
        valid_mask = result["valid_mask"]

        overlay = cv2.addWeighted(
            before, 0.5,
            aligned, 0.5,
            0
        )

        overlay[valid_mask == 0] = before[valid_mask == 0]

        difference = cv2.absdiff(before, aligned)
        difference[valid_mask == 0] = 0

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

        print("정합 결과: 성공")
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

        error = None

        if matrix is not None:
            error = calculate_alignment_error(
                matrix,
                result["homography"],
                w,
                h
            )

            print(f"실제 정합 오차: {error:.4f} px")

        if expected == "REJECT":
            return "FAIL - 잘못된 정합 허용"

        if expected == "CHECK":
            return "CHECK - 육안 검증 필요"

        if error is not None and (
                not np.isfinite(error) or error > 3.0
        ):
            return "FAIL - 정합 오차 초과"

        return "PASS"

    except AlignmentError as e:
        print(f"정합 결과: 실패 ({e})")

        if expected == "REJECT":
            return "PASS - 정상 거부"

        if expected == "CHECK":
            return "CHECK - 정합 실패"

        return "FAIL - 정합 실패"


def main():
    lena = load_image(BEFORE_DIR / "lena.jpg")
    fox = load_image(BEFORE_DIR / "input.jpg")

    mountain1 = load_image(BEFORE_DIR / "input1.jpg")
    mountain2 = load_image(AFTER_DIR / "input2.jpg")

    checkerboard = load_image(
        BEFORE_DIR / "checkerboard.png"
    )

    checkerboard2 = load_image(
        BEFORE_DIR / "checkerboard2.jpg"
    )

    identity = np.eye(3, dtype=np.float64)

    complex_image, complex_matrix = (
        create_complex_damage(lena)
    )

    tests = [
        (
            "01_mountain",
            mountain1,
            mountain2,
            "CHECK",
            None
        ),
        (
            "02_different",
            lena,
            fox,
            "REJECT",
            None
        ),
        (
            "03_checkerboard",
            checkerboard,
            checkerboard2,
            "CHECK",
            None
        ),
        (
            "04_bright",
            lena,
            change_brightness(lena, 1.4),
            "SUCCESS",
            identity
        ),
        (
            "05_dark",
            lena,
            change_brightness(lena, 0.5),
            "SUCCESS",
            identity
        ),
        (
            "06_blur",
            lena,
            cv2.GaussianBlur(lena, (9, 9), 0),
            "SUCCESS",
            identity
        ),
        (
            "07_noise",
            lena,
            add_noise(lena),
            "SUCCESS",
            identity
        ),
        (
            "08_tear",
            lena,
            add_tear(lena),
            "SUCCESS",
            identity
        ),
        (
            "09_stain",
            lena,
            add_stain(lena),
            "SUCCESS",
            identity
        ),
        (
            "10_loss",
            lena,
            add_loss(lena),
            "SUCCESS",
            identity
        ),
        (
            "11_complex_damage",
            lena,
            complex_image,
            "SUCCESS",
            complex_matrix
        ),
        (
            "12_blank",
            lena,
            np.full_like(lena, 255),
            "REJECT",
            None
        )
    ]

    results = {}

    for name, before, after, expected, matrix in tests:
        results[name] = run_test(
            name,
            before,
            after,
            expected,
            matrix
        )

    print("\n")
    print("=" * 60)
    print("최종 테스트 결과")
    print("=" * 60)

    for name, status in results.items():
        print(f"{name:<25} {status}")

    passed = sum(
        status.startswith("PASS")
        for status in results.values()
    )

    failed = sum(
        status.startswith("FAIL")
        for status in results.values()
    )

    checked = sum(
        status.startswith("CHECK")
        for status in results.values()
    )

    print("=" * 60)
    print(f"통과: {passed}")
    print(f"실패: {failed}")
    print(f"추가 확인: {checked}")


if __name__ == "__main__":
    main()