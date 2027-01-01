from pathlib import Path

import cv2
import numpy as np


# 경로 설정
BASE_DIR = Path(__file__).resolve().parents[1]
INPUT_DIR = BASE_DIR / "data" / "before"
OUTPUT_DIR = BASE_DIR / "data" / "after" / "generated"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def load_image(image_path):
    """한글 경로를 지원하는 이미지 불러오기"""
    if not image_path.exists():
        raise FileNotFoundError(f"이미지를 찾을 수 없습니다: {image_path}")

    data = np.fromfile(str(image_path), dtype=np.uint8)
    image = cv2.imdecode(data, cv2.IMREAD_COLOR)

    if image is None:
        raise ValueError(f"이미지를 읽을 수 없습니다: {image_path}")

    return image


def create_rotation_matrix(width, height, angle, scale=1.0):
    """회전 및 크기 변환 행렬 생성"""
    center = ((width - 1) / 2, (height - 1) / 2)

    matrix = cv2.getRotationMatrix2D(center, angle, scale)

    return np.vstack([matrix, [0, 0, 1]])


def create_translation_matrix(dx, dy):
    """위치 이동 행렬 생성"""
    return np.array([
        [1, 0, dx],
        [0, 1, dy],
        [0, 0, 1]
    ], dtype=np.float64)


def create_perspective_matrix(width, height):
    """원근 왜곡 변환 행렬 생성"""
    w = width - 1
    h = height - 1

    src = np.float32([
        [0, 0],
        [w, 0],
        [w, h],
        [0, h]
    ])

    dst = np.float32([
        [w * 0.12, h * 0.08],
        [w * 0.95, h * 0.15],
        [w * 0.88, h * 0.95],
        [w * 0.05, h * 0.85]
    ])

    return cv2.getPerspectiveTransform(src, dst)


def save_transformed_image(image, matrix, name):
    """변형 이미지 및 정답 변환 행렬 저장"""
    height, width = image.shape[:2]

    transformed = cv2.warpPerspective(
        image,
        matrix,
        (width, height),
        flags=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=(0, 0, 0)
    )

    # 이미지 저장
    image_path = OUTPUT_DIR / f"{name}.png"

    success, encoded = cv2.imencode(".png", transformed)

    if not success:
        raise RuntimeError(f"이미지 저장 실패: {name}")

    encoded.tofile(str(image_path))

    # 정답 행렬 저장
    np.save(OUTPUT_DIR / f"{name}_matrix.npy", matrix)

    print(f"[생성 완료] {name}.png")


def generate_test_images(image_path):
    image = load_image(image_path)
    height, width = image.shape[:2]

    print(f"원본 이미지 크기: {width} x {height}")
    print("-" * 40)

    # 1. 회전
    for angle in [15, 30, 45, 90]:
        matrix = create_rotation_matrix(width, height, angle)
        save_transformed_image(image, matrix, f"rotate_{angle}")

    # 2. 확대 및 축소
    for scale in [0.6, 0.8, 1.2, 1.5]:
        matrix = create_rotation_matrix(width, height, 0, scale)
        save_transformed_image(image, matrix, f"scale_{scale}")

    # 3. 위치 이동
    matrix = create_translation_matrix(
        int(width * 0.1),
        int(height * 0.15)
    )

    save_transformed_image(image, matrix, "translation")

    # 4. 원근 왜곡
    perspective = create_perspective_matrix(width, height)

    save_transformed_image(image, perspective, "perspective")

    # 5. 복합 변형
    rotation = create_rotation_matrix(width, height, 20, 0.85)
    translation = create_translation_matrix(20, 15)

    combined = translation @ perspective @ rotation

    save_transformed_image(image, combined, "combined")

    print("-" * 40)
    print("테스트 이미지 생성 완료")
    print(f"저장 경로: {OUTPUT_DIR}")


if __name__ == "__main__":
    generate_test_images(INPUT_DIR / "lena.jpg")