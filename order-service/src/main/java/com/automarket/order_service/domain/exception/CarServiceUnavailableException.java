package com.automarket.order_service.domain.exception;

public class CarServiceUnavailableException extends RuntimeException {

	public CarServiceUnavailableException() {
		super("Araba servisine ulaşılamıyor");
	}

}
