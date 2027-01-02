import cv2
import numpy as np


class AlignmentError(Exception):
    """이미지 정합 실패 예외"""
    pass


def preprocess_image(image):
    """특징점 추출을 위한 이미지 전처리"""

    if image is None or image.size == 0:
        raise AlignmentError("유효하지 않은 이미지입니다.")

    if image.ndim == 2:
        gray = image
    else:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    # 국소 대비 개선
    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8)
    )

    return clahe.apply(gray)


def extract_features(image):
    """SIFT 특징점 및 기술자 추출"""

    sift = cv2.SIFT_create(nfeatures=5000)

    keypoints, descriptors = sift.detectAndCompute(
        image, None
    )

    if descriptors is None or len(keypoints) < 4:
        raise AlignmentError("특징점이 부족합니다.")

    return keypoints, descriptors


def match_features(desc_before, desc_after):
    """특징점 매칭 및 부정확한 매칭 제거"""

    matcher = cv2.BFMatcher(cv2.NORM_L2)

    matches = matcher.knnMatch(
        desc_after,
        desc_before,
        k=2
    )

    good_matches = []

    # Lowe's Ratio Test
    for pair in matches:
        if len(pair) < 2:
            continue

        m, n = pair

        if m.distance < 0.75 * n.distance:
            good_matches.append(m)

    if len(good_matches) < 10:
        raise AlignmentError(
            f"유효한 매칭 부족: {len(good_matches)}개"
        )

    return good_matches


def calculate_homography(kp_before, kp_after, matches):
    """대여 후 이미지를 대여 전 좌표계로 변환하는 행렬 계산"""

    src_points = np.float32([
        kp_after[m.queryIdx].pt for m in matches
    ]).reshape(-1, 1, 2)

    dst_points = np.float32([
        kp_before[m.trainIdx].pt for m in matches
    ]).reshape(-1, 1, 2)

    matrix, mask = cv2.findHomography(
        src_points,
        dst_points,
        cv2.RANSAC,
        3.0
    )

    if matrix is None or mask is None:
        raise AlignmentError("변환 행렬 계산에 실패했습니다.")

    if not np.isfinite(matrix).all():
        raise AlignmentError("유효하지 않은 변환 행렬입니다.")

    inliers = mask.ravel().astype(bool)

    inlier_count = int(inliers.sum())
    inlier_ratio = inlier_count / len(matches)

    if inlier_count < 8 or inlier_ratio < 0.4:
        raise AlignmentError(
            f"정합 신뢰도 부족: {inlier_ratio:.2%}"
        )

    # 재투영 오차 계산
    projected_points = cv2.perspectiveTransform(
        src_points[inliers],
        matrix
    )

    errors = np.linalg.norm(
        projected_points - dst_points[inliers],
        axis=2
    )

    reprojection_error = float(np.mean(errors))

    return matrix, inlier_count, inlier_ratio, reprojection_error

def evaluate_alignment(inlier_ratio, reprojection_error, valid_ratio):
    """정합 품질 및 비교 가능 여부 판정"""

    if not np.isfinite(
            [inlier_ratio, reprojection_error, valid_ratio]
    ).all():
        return "FAILED", "정합 품질을 계산할 수 없습니다."

    if inlier_ratio < 0.4:
        return "FAILED", "유효 특징점 비율이 부족합니다."

    if reprojection_error > 3.0:
        return "FAILED", "재투영 오차가 허용 범위를 초과했습니다."

    if valid_ratio < 0.7:
        return "RETAKE", "비교 가능 영역이 부족합니다."

    if valid_ratio < 0.9:
        return "WARNING", "일부 영역만 비교할 수 있습니다."

    return "SUCCESS", "정합이 정상적으로 완료되었습니다."

def align_images(before, after, after_mask=None):
    """대여 전후 이미지 정합 수행"""

    # 1. 이미지 전처리
    gray_before = preprocess_image(before)
    gray_after = preprocess_image(after)

    # 2. 특징점 추출
    kp_before, desc_before = extract_features(gray_before)
    kp_after, desc_after = extract_features(gray_after)

    # 3. 특징점 매칭
    matches = match_features(desc_before, desc_after)

    # 4. 변환 행렬 계산
    matrix, inlier_count, inlier_ratio, error = (
        calculate_homography(
            kp_before,
            kp_after,
            matches
        )
    )

    # 5. 기준 이미지 크기에 맞춰 변환
    height, width = before.shape[:2]

    aligned = cv2.warpPerspective(
        after,
        matrix,
        (width, height),
        flags=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=0
    )

    # 6. 유효 영역 마스크 생성
    if after_mask is None:
        after_mask = np.full(
            after.shape[:2],
            255,
            dtype=np.uint8
        )

    valid_mask = cv2.warpPerspective(
        after_mask,
        matrix,
        (width, height),
        flags=cv2.INTER_NEAREST,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=0
    )

    valid_ratio = cv2.countNonZero(valid_mask) / (width * height)

    # 정합 품질 판정
    status, message = evaluate_alignment(
        inlier_ratio,
        error,
        valid_ratio
    )

    # 7. 결과 반환
    return {
        "status": status,
        "message": message,
        "aligned_image": aligned,
        "homography": matrix,
        "valid_mask": valid_mask,
        "match_count": len(matches),
        "inlier_count": inlier_count,
        "inlier_ratio": inlier_ratio,
        "reprojection_error": error,
        "valid_ratio": valid_ratio
    }