package com.ongyeol.backend.global.error;

import lombok.Getter;

/** 서비스 로직에서 던지는 예외. 예: {@code throw new BusinessException(ErrorCode.ARTWORK_NOT_FOUND)} */
@Getter
public class BusinessException extends RuntimeException {

	private final ErrorCode errorCode;

	public BusinessException(ErrorCode errorCode) {
		this(errorCode, null);
	}

	/** 외부 연동 실패처럼 원인 예외를 로그에 남겨야 할 때 사용한다. */
	public BusinessException(ErrorCode errorCode, Throwable cause) {
		super(errorCode.getMessage(), cause);
		this.errorCode = errorCode;
	}
}
