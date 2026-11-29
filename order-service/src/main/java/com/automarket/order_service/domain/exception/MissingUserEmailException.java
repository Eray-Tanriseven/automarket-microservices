package com.automarket.order_service.domain.exception;

public class MissingUserEmailException extends RuntimeException {

	public MissingUserEmailException() {
		super("Alıcı bilgisi eksik");
	}

}
