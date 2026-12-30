package com.ongyeol.backend.global.response;

import java.util.List;

import com.ongyeol.backend.global.error.ErrorCode;

/**
 * 실패 응답의 error 필드.
 *
 * @param fieldErrors 입력값 검증에 실패한 항목들. 검증 오류가 아니면 빈 배열이다.
 */
public record ErrorResponse(
		String code,
		String message,
		List<FieldError> fieldErrors
) {

	public record FieldError(String field, String message) {
	}

	public static ErrorResponse of(ErrorCode errorCode) {
		return of(errorCode, List.of());
	}

	public static ErrorResponse of(ErrorCode errorCode, List<FieldError> fieldErrors) {
		return new ErrorResponse(errorCode.name(), errorCode.getMessage(), fieldErrors);
	}
}
