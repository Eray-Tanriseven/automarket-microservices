package com.automarket.order_service.domain.exception;

public class CarNotAvailableException extends RuntimeException {

	public CarNotAvailableException() {
		super("Araba satışa uygun değil");
	}

}
