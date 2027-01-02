package com.ongyeol.backend.global.error;

import org.springframework.http.HttpStatus;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/** 프론트엔드는 메시지가 아니라 이 enum의 이름(code)으로 오류를 구분한다. */
@Getter
@RequiredArgsConstructor
public enum ErrorCode {

	// 공통
	INVALID_INPUT(HttpStatus.BAD_REQUEST, "입력값이 올바르지 않습니다."),
	UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다."),
	FORBIDDEN(HttpStatus.FORBIDDEN, "접근 권한이 없습니다."),
	RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND, "요청한 경로를 찾을 수 없습니다."),
	METHOD_NOT_ALLOWED(HttpStatus.METHOD_NOT_ALLOWED, "지원하지 않는 HTTP 메서드입니다."),
	INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "서버 내부 오류가 발생했습니다."),

	// 작품 및 기록
	ARTWORK_NOT_FOUND(HttpStatus.NOT_FOUND, "작품을 찾을 수 없습니다."),
	DUPLICATE_RECORD(HttpStatus.CONFLICT, "이미 등록된 기록입니다."),
	PREVIOUS_HASH_MISMATCH(HttpStatus.CONFLICT, "직전 기록의 해시가 일치하지 않습니다."),

	// 외부 연동
	AI_SERVICE_UNAVAILABLE(HttpStatus.SERVICE_UNAVAILABLE, "AI 서버를 사용할 수 없습니다."),
	BLOCKCHAIN_UNAVAILABLE(HttpStatus.SERVICE_UNAVAILABLE, "블록체인에 연결할 수 없습니다.");

	private final HttpStatus status;
	private final String message;
}
