package com.automarket.order_service.presentation.exception;

import com.automarket.order_service.domain.exception.CarNotAvailableException;
import com.automarket.order_service.domain.exception.CarNotFoundException;
import com.automarket.order_service.domain.exception.CarServiceUnavailableException;
import com.automarket.order_service.domain.exception.MissingUserEmailException;
import feign.FeignException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException exception) {
		String message = exception.getBindingResult().getFieldErrors().stream()
				.map(error -> error.getField() + ": " + error.getDefaultMessage())
				.collect(Collectors.joining(", "));
		return build(HttpStatus.BAD_REQUEST, message);
	}

	@ExceptionHandler(MissingUserEmailException.class)
	public ResponseEntity<ApiError> handleMissingEmail(MissingUserEmailException exception) {
		return build(HttpStatus.UNAUTHORIZED, exception.getMessage());
	}

	@ExceptionHandler(CarNotFoundException.class)
	public ResponseEntity<ApiError> handleNotFound(CarNotFoundException exception) {
		return build(HttpStatus.NOT_FOUND, exception.getMessage());
	}

	@ExceptionHandler(CarNotAvailableException.class)
	public ResponseEntity<ApiError> handleNotAvailable(CarNotAvailableException exception) {
		return build(HttpStatus.CONFLICT, exception.getMessage());
	}

	@ExceptionHandler({CarServiceUnavailableException.class, FeignException.class})
	public ResponseEntity<ApiError> handleUnavailable(Exception exception) {
		String message = exception instanceof CarServiceUnavailableException
				? exception.getMessage()
				: "Araba servisine ulaşılamıyor";
		return build(HttpStatus.SERVICE_UNAVAILABLE, message);
	}

	private ResponseEntity<ApiError> build(HttpStatus status, String message) {
		ApiError body = new ApiError(status.value(), status.getReasonPhrase(), message, LocalDateTime.now());
		return ResponseEntity.status(status).body(body);
	}

}
