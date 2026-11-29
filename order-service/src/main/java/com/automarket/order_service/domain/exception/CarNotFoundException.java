package com.automarket.order_service.domain.exception;

public class CarNotFoundException extends RuntimeException {

	public CarNotFoundException() {
		super("Araba ilanı bulunamadı");
	}

}
