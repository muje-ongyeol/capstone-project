package com.ongyeol.backend.global.error;

import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import com.ongyeol.backend.global.response.ApiResponse;
import com.ongyeol.backend.global.response.ErrorResponse;
import com.ongyeol.backend.global.response.ErrorResponse.FieldError;

import lombok.extern.slf4j.Slf4j;

/**
 * 모든 예외를 {@link ApiResponse} 형식으로 변환한다.
 * 잘못된 JSON, 없는 경로 같은 Spring MVC 기본 예외는 부모 클래스가 받아 handleExceptionInternal로 넘겨준다.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

	@ExceptionHandler(BusinessException.class)
	public ResponseEntity<Object> handleBusinessException(BusinessException e) {
		ErrorCode errorCode = e.getErrorCode();
		if (errorCode.getStatus().is5xxServerError()) {
			log.error("BusinessException: {}", errorCode, e);
		} else {
			log.warn("BusinessException: {}", errorCode);
		}
		return ResponseEntity.status(errorCode.getStatus())
				.body(ApiResponse.failure(ErrorResponse.of(errorCode)));
	}

	/** 예상하지 못한 예외. 상세 내용은 로그에만 남기고 응답에는 노출하지 않는다. */
	@ExceptionHandler(Exception.class)
	public ResponseEntity<Object> handleUnexpectedException(Exception e) {
		log.error("Unhandled exception", e);
		ErrorCode errorCode = ErrorCode.INTERNAL_SERVER_ERROR;
		return ResponseEntity.status(errorCode.getStatus())
				.body(ApiResponse.failure(ErrorResponse.of(errorCode)));
	}

	/** {@code @Valid @RequestBody} 검증 실패 */
	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(
			MethodArgumentNotValidException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		List<FieldError> fieldErrors = e.getBindingResult().getFieldErrors().stream()
				.map(error -> new FieldError(error.getField(), error.getDefaultMessage()))
				.toList();
		return invalidInput(e, fieldErrors, headers, status, request);
	}

	/** {@code @RequestParam}, {@code @PathVariable} 검증 실패 */
	@Override
	protected ResponseEntity<Object> handleHandlerMethodValidationException(
			HandlerMethodValidationException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		if (status.is5xxServerError()) { // 반환값 검증 실패는 클라이언트 잘못이 아니다
			return handleExceptionInternal(e, null, headers, status, request);
		}
		List<FieldError> fieldErrors = e.getParameterValidationResults().stream()
				.flatMap(result -> result.getResolvableErrors().stream()
						.map(error -> new FieldError(
								error instanceof org.springframework.validation.FieldError fieldError
										? fieldError.getField()
										: result.getMethodParameter().getParameterName(),
								error.getDefaultMessage())))
				.toList();
		return invalidInput(e, fieldErrors, headers, status, request);
	}

	@Override
	protected ResponseEntity<Object> handleExceptionInternal(
			Exception e, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		if (status.is5xxServerError()) {
			log.error("Spring MVC exception", e);
		}
		Object responseBody = body instanceof ApiResponse<?>
				? body
				: ApiResponse.failure(ErrorResponse.of(toErrorCode(status)));
		return super.handleExceptionInternal(e, responseBody, headers, status, request);
	}

	private ResponseEntity<Object> invalidInput(
			Exception e, List<FieldError> fieldErrors, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		ErrorResponse error = ErrorResponse.of(ErrorCode.INVALID_INPUT, fieldErrors);
		return handleExceptionInternal(e, ApiResponse.failure(error), headers, status, request);
	}

	private ErrorCode toErrorCode(HttpStatusCode status) {
		return switch (status.value()) {
			case 401 -> ErrorCode.UNAUTHORIZED;
			case 403 -> ErrorCode.FORBIDDEN;
			case 404 -> ErrorCode.RESOURCE_NOT_FOUND;
			case 405 -> ErrorCode.METHOD_NOT_ALLOWED;
			default -> status.is4xxClientError() ? ErrorCode.INVALID_INPUT : ErrorCode.INTERNAL_SERVER_ERROR;
		};
	}
}
