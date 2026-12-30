package com.ongyeol.backend.global.response;

/** 모든 API가 공통으로 사용하는 응답 형식. */
public record ApiResponse<T>(
		boolean success,
		T data,
		ErrorResponse error
) {

	public static <T> ApiResponse<T> success(T data) {
		return new ApiResponse<>(true, data, null);
	}

	public static ApiResponse<Void> failure(ErrorResponse error) {
		return new ApiResponse<>(false, null, error);
	}
}
